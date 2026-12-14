"""Run with python -m unittest discover -s tests. No network or production data."""
import io
import os
import unittest
from datetime import datetime, timedelta
from unittest.mock import patch

from sqlalchemy import event

with patch.dict(os.environ, DATABASE_URL='sqlite:///:memory:', SECRET_KEY='test-only', GROQ_API_KEY=''):
    import App as site


class NavigationTests(unittest.TestCase):
    def setUp(self):
        self.client = site.app.test_client()
        with site.app.app_context():
            self.assertEqual(site.db.engine.url.database, ':memory:')
            site.db.drop_all()
            site.db.create_all()
            site.db.session.add_all([
                site.Student(id=1, username='learner', name='Student', password_hash='unused'),
                site.Student(id=2, username='staff', name='Staff', role='admin', password_hash='unused'),
                site.UserProfile(student_id=1), site.UserProfile(student_id=2),
            ])
            for sid, college in enumerate(('Engineering', 'Medicine'), 1):
                site.db.session.add(site.College(name=college))
                site.db.session.add(site.Subject(id=sid, name='Science', college=college, year='Y1', term='T1'))
                fields = dict(subject_id=sid, subject_name='Science', college=college, year='Y1',
                              term='T1', chapter_name='Intro')
                site.db.session.add(site.CustomLesson(id=sid, title='Notes ' + college, content_type='files',
                                                      url=f'https://example.org/{sid}.pdf', notes='Extra ' + college, **fields))
                site.db.session.add(site.QuizQuestion(id=sid, question_text='Question ' + college, option_a='Yes',
                                                      option_b='No', correct_answer='A', **fields))
            site.db.session.commit()
        self.login(1)
        self.fragment = {'X-Academy-Fragment': '1', 'X-Academy-Student': '1'}
        self.chapter = '/?subject=2&type=files&chapter=Intro'

    def login(self, uid):
        with self.client.session_transaction() as session:
            session.clear()
            session['student_id'] = uid

    def measured(self, path, **kwargs):
        queries = []
        def capture(conn, cursor, sql, *args):
            queries.append(sql)
        with site.app.app_context():
            engine = site.db.engine
        event.listen(engine, 'before_cursor_execute', capture)
        try:
            result = self.client.get(path, **kwargs)
            self.assertEqual(result.status_code, 200)
            return result, len(queries)
        finally:
            event.remove(engine, 'before_cursor_execute', capture)

    def test_fragment_matches_direct_link_and_excludes_other_college(self):
        full = self.client.get(self.chapter)
        fragment, count = self.measured(self.chapter, headers=self.fragment)
        self.assertIn(fragment.data.strip(), full.data)
        self.assertIn(b'Notes Medicine', fragment.data)
        self.assertNotIn(b'Engineering', fragment.data)
        self.assertNotIn(b'CATALOG_DATA', fragment.data)
        self.assertIn('no-store', fragment.headers['Cache-Control'])
        self.assertLessEqual(count, 5)
        self.assertEqual(self.client.get(self.chapter, headers={**self.fragment, 'X-Academy-Student': '2'}).status_code, 409)
        by_term = self.client.get('/?college=Medicine&year=Y1&term=T1')
        self.assertIn(b'href="/?subject=2"', by_term.data)
        old = self.client.get('/?subject=Y1_T1_Science&college=Medicine&type=files&chapter=Intro')
        self.assertIn(b'Extra Medicine', old.data)
        self.assertNotIn(b'Extra Engineering', old.data)

    def test_catalogue_scales_and_grants_are_request_scoped(self):
        with site.app.app_context():
            for i in range(50):
                site.db.session.add(site.CustomLesson(id=10+i, content_type='files', subject_id=2, year='Y1',
                    term='T1', college='Medicine', subject_name='Science', chapter_name='Intro',
                    is_vip=True, title=str(i), url='https://example.org/subscriber', notes='Paid notes'))
            site.db.session.add(site.Favorite(student_id=1, lesson_id=10))
            site.db.session.commit()
        page, count = self.measured('/')
        self.assertLessEqual(count, 12)
        self.assertNotIn(b'example.org', page.data)
        self.assertNotIn(b'Extra Medicine', page.data)
        for path in [self.chapter, '/api/favorites']:
            result, count = self.measured(path)
            self.assertNotIn(b'subscriber', result.data)
            self.assertNotIn(b'Paid notes', result.data)
            self.assertLessEqual(count, 16)
        with site.app.app_context():
            site.db.session.add(site.VipGrant(student_id=1, scope_type='subject', scope_key='2'))
            site.db.session.commit()
        result, count = self.measured(self.chapter, headers=self.fragment)
        self.assertIn(b'subscriber', result.data)
        self.assertLessEqual(count, 8)
        with site.app.app_context():
            site.VipGrant.query.one().expires_at = datetime.utcnow() - timedelta(minutes=1)
            site.db.session.commit()
        self.assertNotIn(b'subscriber', self.client.get(self.chapter, headers=self.fragment).data)

    def test_lightweight_services_and_versioned_assets(self):
        result, count = self.measured('/?page=services', headers=self.fragment)
        self.assertIn(b'services_hub', result.data)
        self.assertLessEqual(count, 3)
        for name in site._ASSET_NAMES:
            asset = self.client.get('/static/' + name + '?v=' + site._ASSET_VERSION)
            self.assertIn('immutable', asset.headers['Cache-Control'])
            asset.close()

    def test_progress_favorite_report_and_planner(self):
        self.client.post('/api/favorites', json={'lesson_id': 2})
        self.client.post('/api/progress', json={'lesson_id': 2, 'progress_percent': 100})
        self.client.post('/api/progress', json={'lesson_id': 2, 'opened': True})
        self.assertEqual(self.client.get('/api/progress').json[0]['progress_percent'], 100)
        self.assertIn(b'#lesson-2', self.client.get('/').data)
        html = self.client.get(self.chapter, headers=self.fragment).data
        self.assertIn(b'fav-active', html)
        self.assertIn(b'checked', html)
        self.assertIn(b'/planner?lesson=2', html)
        self.assertIn(b'Notes Medicine', self.client.get('/planner?lesson=2').data)
        task = self.client.post('/api/tasks', json=dict(lesson_id=2, title='Study', planned_date='2026-12-13'))
        self.assertEqual(task.json['task']['lesson_id'], 2)
        self.assertIn('#lesson-2', self.client.get('/lesson/2').location)
        for _ in range(2):
            self.assertEqual(self.client.post('/api/lessons/2/report').status_code, 200)
        self.login(2)
        self.assertEqual(len(self.client.get('/admin/questions').json), 1)
        self.assertEqual(self.client.get('/api/tasks').json, [])

    def test_practice_is_isolated_and_does_not_award_extra_xp(self):
        fields = dict(subject_id=2, subject='Science', chapter='Intro', college='Medicine', year='Y1', term='T1')
        questions = self.client.get('/api/quiz', query_string=fields).json
        self.assertEqual([q['id'] for q in questions], [2])
        wrong = self.client.post('/api/quiz/attempt', json=dict(fields, answers={'2': 1}))
        self.assertEqual(wrong.json['remaining'], 1)
        practice = dict(fields, practice=1)
        self.login(2)
        self.assertEqual(self.client.get('/api/quiz', query_string=practice).json, [])
        self.login(1)
        self.assertEqual(self.client.get('/api/quiz', query_string=practice).json, questions)
        result = self.client.post('/api/quiz/attempt', json=dict(fields, practice=True, answers={'2': 0}))
        self.assertEqual(result.json['remaining'], 0)
        self.assertFalse(result.json['xp_awarded'])
        self.assertEqual(self.client.get('/api/quiz/attempts').json['attempts_count'], 1)
        self.assertEqual(self.client.get('/api/quiz', query_string=practice).json, [])

    def test_account_summary_has_no_enrolment_side_effect(self):
        result = self.client.get('/api/profile?summary=1')
        self.assertEqual(result.json['stats']['mastered'], 0)
        self.assertEqual(self.client.get('/api/language/plans').json['plans'], [])
        with site.app.app_context():
            self.assertEqual(site.UserLanguageProfile.query.count(), 0)

    def test_bulk_lists_keep_counts_and_anonymity(self):
        with site.app.app_context():
            for i in range(1, 8):
                site.db.session.add(site.Store(id=i, manager_id=2, name='Store', whatsapp_number='123'))
                site.db.session.add(site.Product(store_id=i, name='Book', price=10))
                site.db.session.add(site.DoctorOpinion(id=i, student_id=2, doctor_name='Teacher',
                    subject='Science', comment='Helpful', college='Medicine', status='approved', anonymous=True))
                site.db.session.add(site.DoctorOpinionVote(student_id=1, opinion_id=i, value=-1))
            site.db.session.commit()
        for path in ['/api/stores', '/api/doctor-opinions', '/api/leaderboard']:
            result, count = self.measured(path)
            self.assertLessEqual(count, 4)
            if path == '/api/stores':
                self.assertEqual(result.json[0]['product_count'], 1)
            elif path == '/api/doctor-opinions':
                self.assertEqual(result.json[0]['user_vote'], -1)
                self.assertNotIn(b'Staff', result.data)
                self.assertNotIn('student_name', result.json[0])
            else:
                self.assertEqual(result.json['status'], 'success')
        self.login(2)
        result, count = self.measured('/admin/subjects')
        self.assertLessEqual(count, 6)
        self.assertEqual(result.json[0]['question_count'], 1)
        self.assertEqual(result.json[0]['lesson_count'], 1)

    def test_student_templates_and_staff_assets(self):
        page, count = self.measured('/')
        self.assertLessEqual(count, 9)
        self.assertIn(b'<template id="shell-services_hub">', page.data)
        self.assertIn(b'<template id="shell-profile">', page.data)
        self.assertNotIn(b'id="adminBox"', page.data)
        self.assertNotIn(b'academy-admin.js', page.data)
        self.assertIn('no-store', page.headers['Cache-Control'])
        self.login(2)
        staff = self.client.get('/')
        self.assertIn(b'id="adminBox"', staff.data)
        self.assertIn(b'academy-admin.js?v=', staff.data)
        with self.client.session_transaction() as session:
            session.clear()
        guest = self.client.get('/')
        self.assertNotIn(b'academy-profile-avatars.js', guest.data)
        self.assertNotIn(b'id="profilePageRoot"', guest.data)

    def test_quiz_fragment_has_its_own_subject_and_checks_account(self):
        path = '/?subject=2&type=quiz&chapter=Intro'
        fragment, count = self.measured(path, headers=self.fragment)
        self.assertLessEqual(count, 5)
        self.assertIn(fragment.data.strip(), self.client.get(path).data)
        self.assertIn(b'id="startQuizBtn"', fragment.data)
        self.assertIn(b'"subject_id": 2', fragment.data)
        self.assertNotIn(b'CATALOG_DATA', fragment.data)
        self.assertNotIn(b'Question Medicine', fragment.data)
        self.login(2)
        self.assertEqual(self.client.get(path, headers=self.fragment).status_code, 409)

    def test_lesson_marks_belong_to_current_student(self):
        with site.app.app_context():
            for sid in (1, 2):
                site.db.session.add(site.Favorite(student_id=sid, lesson_id=2))
            site.db.session.add(site.Progress(student_id=2, lesson_id=2, status='completed',
                                              progress_percent=100))
            site.db.session.commit()
        page = self.client.get(self.chapter, headers=self.fragment)
        self.assertIn(b'fav-active', page.data)
        self.assertNotIn(b' checked', page.data)
        with site.app.app_context():
            site.Favorite.query.filter_by(student_id=1).delete()
            site.db.session.commit()
        self.assertNotIn(b'fav-active', self.client.get(self.chapter, headers=self.fragment).data)
        self.login(2)
        staff = self.client.get(self.chapter, headers={**self.fragment, 'X-Academy-Student': '2'})
        self.assertIn(b' checked', staff.data)
        self.assertIn(b'fav-active', staff.data)

    def test_summary_independent_totals_and_lightweight_planner_badge(self):
        with site.app.app_context():
            for done in (True, False, False):
                site.db.session.add(site.UnifiedTask(student_id=1, title='Plan', completed=done,
                                                     planned_date=datetime.now().date()))
            for lid, pct in [(1, 100), (2, 30)]:
                site.db.session.add(site.Progress(student_id=1, lesson_id=lid, progress_percent=pct))
            site.db.session.add(site.Progress(student_id=2, lesson_id=1, progress_percent=100))
            site.db.session.commit()
        summary, count = self.measured('/api/profile?summary=1')
        self.assertLessEqual(count, 4)
        stats = summary.json['stats']
        self.assertEqual((stats['total_tasks'], stats['completed_tasks'], stats['completed_lessons']),
                         (5, 2, 1))
        self.assertEqual(stats['completion_rate'], 40)
        badge, count = self.measured('/api/profile?badge=1')
        self.assertLessEqual(count, 1)
        self.assertEqual(badge.json['profile'], summary.json['profile'])
        self.assertNotIn('recent_transactions', badge.json)
        self.assertIn(b'"started_subjects": 2', self.client.get('/').data)

    def test_language_page_combines_data_only_after_enrolment(self):
        path = '/api/language/plans?lesson=1'
        first = self.client.get(path).json
        self.assertEqual(first['plans'], [])
        self.assertNotIn('lesson', first)
        with site.app.app_context():
            self.assertEqual(site.UserLanguageProfile.query.count(), 0)
            site.db.session.add(site.UserLanguageProfile(student_id=1, track='medical', daily_target=5))
            site.db.session.add(site.LanguagePlan(student_id=1, track='medical', daily_target=5, is_current=True))
            for i in range(5):
                site.db.session.add(site.LanguageWord(id=i+1, word=str(i), translation='word',
                                                       track='medical' if i < 4 else 'general'))
            site.db.session.add(site.UserLanguageWord(student_id=1, word_id=1, state='mastered'))
            site.db.session.add(site.UserLanguageWord(student_id=1, word_id=2, state='seen'))
            site.db.session.commit()
        combined, count = self.measured(path)
        self.assertLessEqual(count, 8)
        self.assertEqual(combined.json['lesson'], self.client.get('/api/language/today').json)
        self.assertEqual(combined.json['mastered_by_track'], self.client.get('/api/language/progress').json['mastered_by_track'])
        self.assertEqual([w['id'] for w in combined.json['lesson']['new']], [3, 4])
        self.assertEqual([w['id'] for w in combined.json['lesson']['review']], [2])
        self.assertEqual(combined.json['counts']['medical'], 4)
        self.assertNotIn('lesson', self.client.get('/api/language/plans').json)

    def test_seed_reuses_existing_words_and_keeps_new_words(self):
        with site.app.app_context():
            known = site._language_word_keys()
            rows = b'word,translation,track\nbook,test,general\nbook,test,general\nmissing,,general\n'
            first = site.import_language_words_csv(io.BytesIO(rows), existing=known)
            self.assertEqual(first, dict(imported=1, skipped=1, skipped_invalid=1))
            second = site.import_language_words_csv(io.BytesIO(rows + b'book,test,medical\n'), existing=known)
            self.assertEqual(second, dict(imported=1, skipped=2, skipped_invalid=1))
            self.assertEqual(site._language_word_keys(), known)
            self.assertEqual(site.LanguageWord.query.count(), 2)

    def test_page_smoke(self):
        for page in ['/', '/?page=profile', '/?page=services', '/language', '/guide',
                     '/planner', '/services', '/simulators', '/?subject=1&type=quiz&chapter=Intro']:
            with self.subTest(page=page):
                self.assertEqual(self.client.get(page).status_code, 200)


if __name__ == '__main__':
    unittest.main()
