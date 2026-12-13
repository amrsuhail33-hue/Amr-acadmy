const scriptRequests = new Map();
function loadTool(src) {
    if (!scriptRequests.has(src)) {
        scriptRequests.set(src, new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = () => { scriptRequests.delete(src); script.remove(); reject(new Error('Tool unavailable')); };
            document.head.appendChild(script);
        }));
    }
    return scriptRequests.get(src);
}
function showToast(msg, type='info', duration=3000) {
    const c = document.getElementById('toastContainer');
    if (!c) return;
    const t = document.createElement('div');
    t.className = 'toast ' + type;
    t.textContent = msg;
    c.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => t.classList.add('show'), 100); // احتياط: إظهار التوست حتى لو لم يُنتج أي إطار رسم (rAF) — مسار الرفض لا يعيد رسم الصفحة فيبقى التوست مخفياً
    setTimeout(() => {
        t.classList.remove('show');
        setTimeout(() => t.remove(), 500);
    }, duration);
}

// رسالة خطأ ثابتة داخل نافذة الاختبار (بدل alert) — تظهر مع التوست وتبقى حتى المحاولة التالية
function showQuizStartError(msg) {
    const m = document.getElementById('quizStartMsg');
    if (m) { m.textContent = msg; m.className = 'form-msg error show'; }
    showToast(msg, 'error', 5000);
}

function isStudentLoggedIn() { return STUDENT_ID !== null; }

// 2. التحكم في القوائم والنوافذ
function togglePopup(boxId) {
    const target = document.getElementById(boxId);
    if (!target) return;
    const isActive = target.classList.contains('active');
    closeAllPopups();
    if (!isActive) {
        target.classList.add('active');
        const overlay = document.getElementById('chatOverlay');
        if (overlay) overlay.classList.add('active');
        if (boxId === 'favBox') renderFavLists();
    }
}

function closeAllPopups() {
    if (typeof closeMoreMenu === 'function') closeMoreMenu();
    document.querySelectorAll('.popup-box').forEach(el => el.classList.remove('active'));
    const overlay = document.getElementById('chatOverlay');
    if (overlay) overlay.classList.remove('active');
}

// 3. المظهر وتصفح المواد
function updateThemeIcon() {
    const isDark = document.documentElement.classList.contains('dark-mode');
    // أيقونة تبديل المظهر داخل قائمة النقاط الثلاث (وبطاقة «المظهر» في الرئيسية):
    // هلال في الوضع الفاتح، وشمس في الوضع الليلي.
    document.querySelectorAll('.theme-toggle-icon').forEach(function (el) {
        el.classList.toggle('fa-moon', !isDark);
        el.classList.toggle('fa-sun', isDark);
    });
    const m = document.getElementById('moon-icon');
    const s = document.getElementById('sun-icon');
    if (m) m.style.display = isDark ? 'none' : 'block';
    if (s) s.style.display = isDark ? 'block' : 'none';
}

function toggleTheme() {
    document.documentElement.classList.toggle('dark-mode');
    localStorage.setItem('theme', document.documentElement.classList.contains('dark-mode') ? 'dark' : 'light');
    updateThemeIcon();
}
// قائمة النقاط الثلاث بجانب البروفايل (المظهر + التنبيهات)
function toggleMoreMenu(e) {
    if (e) e.stopPropagation();
    var m = document.getElementById('moreMenu');
    if (!m) return;
    var wasOpen = m.classList.contains('open');
    document.querySelectorAll('.more-menu.open').forEach(function (el) { el.classList.remove('open'); });
    if (!wasOpen) m.classList.add('open');
}
function closeMoreMenu() {
    document.querySelectorAll('.more-menu.open').forEach(function (el) { el.classList.remove('open'); });
}
document.addEventListener('click', function (e) {
    if (!e.target.closest('.more-menu-wrap')) closeMoreMenu();
});

// 3b. تنقّل سلس داخل الصفحة — منتقي متتالي من بيانات الصفحة + PJAX بلا شاشة بيضاء (جولة 4)
// القاعدة: المحتوى القديم يبقى ظاهراً أو يظهر هيكل تحميل في مكانه حتى يصل الجديد — شاشة بيضاء فارغة ممنوعة.
// خطوات المنتقي (كلية ← سنة ← ترم ← مواد ← صفحة المادة ← فصول) تُعرض من CATALOG_DATA المضمّنة أصلاً في الصفحة، بلا أي طلب جديد.
// صفحة محتوى الفصل فقط (دروس/أسئلة) تُجلب من السيرفر عبر PJAX مع ستار تحميل — وتُجلَب مسبقاً (prefetch) عند عرض الفصول.
// الصفحات المنفصلة (/simulators و/planner و/guide و/services و?tool= و?page=) تبقى تحميلاً كاملاً،
// وصفحات الاختبار (type=quiz مع فصل محدد) تُحمّل كاملاً لأن بدء الاختبار يعتمد على ثوابت معرّضة من القالب.

var CATALOG_PARAMS = ['college', 'year', 'term', 'subject', 'type', 'chapter'];

// ---------- أدوات نصية نقية (بلا DOM — قابلة للاختبار في node) ----------
function escHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
/* اسم مادة/فصل للعرض فقط: يزيل نقطة زائدة في النهاية (مثل «Electronic.») دون
   تغيير القيم المستخدمة في الروابط والاستعلامات — مطابقة لفلتر display_name في App.py */
function displayName(s) {
    var t = String(s == null ? '' : s).trim();
    while (t.length && (t.charAt(t.length - 1) === '.' || t.charAt(t.length - 1) === '。')) t = t.slice(0, -1).trim();
    return t;
}
/* بطاقة معطّلة لعنصر فارغ (كلية/سنة/فصل بلا مواد، أو نوع محتوى بلا فصول): div باهت بلا رابط وبلا زر فعّال */
function disabledCardHTML(icon, title, emptyText, extraCls) {
    return '<div class="card ' + (extraCls || 'year-card') + ' card-disabled" aria-disabled="true" title="' + escHtml(emptyText) + '">' +
        '<div class="card-icon-wrapper">' + icon + '</div>' +
        '<h3 class="card-title year-card-title">' + escHtml(title) + '</h3>' +
        '<div class="card-subtitle">' + escHtml(emptyText) + '</div>' +
        '<div class="card-btn card-btn-disabled">' + escHtml(emptyText) + '</div></div>';
}
function pluralSubjects(n) {
    n = n || 0;
    if (n === 0) return 'لا توجد مواد بعد';
    if (n === 1) return 'مادة واحدة';
    if (n === 2) return 'مادتان';
    return n + ' مواد';
}
function subjectSubtitle(s) {
    var t = (s.video_count || 0) + ' فيديو · ' + (s.file_count || 0) + ' ملفات · ' + (s.question_count || 0) + ' سؤال';
    var tc = s.test_count || 0;
    if (tc === 1) t += ' · اختبار واحد';
    else if (tc === 2) t += ' · اختباران';
    else if (tc > 2) t += ' · ' + tc + ' اختبارات';
    return t;
}
function collegeSubjectCount(data, name) {
    var c = data ? data[name] : null;
    if (!c || !c.years) return 0;
    var n = 0;
    Object.keys(c.years).forEach(function (yk) {
        var y = c.years[yk];
        if (y && y.terms) Object.keys(y.terms).forEach(function (tk) { n += ((y.terms[tk] || {}).subjects || []).length; });
    });
    return n;
}
function findSubjectInData(data, sid) {
    if (!data || !sid) return null;
    var names = Object.keys(data);
    for (var i = 0; i < names.length; i++) {
        var c = data[names[i]];
        if (!c.years) continue;
        var yks = Object.keys(c.years);
        for (var j = 0; j < yks.length; j++) {
            var y = c.years[yks[j]];
            if (!y.terms) continue;
            var tks = Object.keys(y.terms);
            for (var k = 0; k < tks.length; k++) {
                var subs = y.terms[tks[k]].subjects || [];
                for (var m = 0; m < subs.length; m++) {
                    if (subs[m].id === sid || subs[m].legacy_id === sid) return { subject: subs[m], college: names[i], year: yks[j], term: tks[k] };
                }
            }
        }
    }
    return null;
}
function findYearCollege(data, yearName) {
    if (!data || !yearName) return null;
    var names = Object.keys(data);
    for (var i = 0; i < names.length; i++) {
        var c = data[names[i]];
        if (c.years && Object.prototype.hasOwnProperty.call(c.years, yearName)) return names[i];
    }
    return null;
}
function cascadeNavBtnsHTML() {
    return '<div class="nav-buttons-container">' +
        '<a href="/" class="nav-btn" title="الرئيسية"><i class="fa-solid fa-house"></i></a>' +
        '<a href="javascript:cascadeBack()" class="nav-btn nav-back-btn" title="العودة"><i class="fa-solid fa-arrow-right"></i> رجوع</a>' +
        '</div>';
}
function cascadeMarketingHeroHTML() {
    var h = '<section class="hero-section anim-fade-up">' +
        '<div class="hero-bg-blob-1"></div><div class="hero-bg-blob-2"></div>' +
        '<h1 class="hero-title">من لا شيء إلى <span>شيء</span></h1>' +
        '<h2 class="hero-subtitle">From Nothing to Something</h2>' +
        '<p class="hero-desc">منصة تعليمية حديثة تساعدك في الوصول إلى محاضراتك وملفاتك وشروحاتك الجامعية بسهولة وفي مكان واحد منظم واحترافي.</p>' +
        '<button onclick="scrollToYears()" class="hero-btn-primary"><i class="fa-solid fa-rocket"></i> ابدأ التعلم الآن</button>';
    if (typeof STUDENT_ID !== 'undefined' && STUDENT_ID === null) {
        h += '<div class="welcome-actions">' +
            '<button onclick="togglePopup(\'loginBox\'); showRegisterForm()" class="hero-btn-primary"><i class="fa-solid fa-user-plus"></i> إنشاء حساب</button>' +
            '<button onclick="togglePopup(\'loginBox\')" class="btn-ghost"><i class="fa-regular fa-user"></i> دخول</button>' +
            '</div>';
    }
    return h + '</section>';
}
/* لوحة الرئيسية للمسجل دخوله (من DASH_DATA المضمّنة في الصفحة — نفس بيانات Jinja) */
function dashboardHeroHTML() {
    var d = (typeof DASH_DATA !== 'undefined' && DASH_DATA) ? DASH_DATA : null;
    if (!d) return cascadeMarketingHeroHTML();
    var h = '<section class="dash-hello anim-fade-up"><h2>أهلاً بعودتك، ' + escHtml(STUDENT_NAME || '') + '</h2><p>' + escHtml(d.subtitle || '') + '</p></section>' +
        '<div class="glass-card hero-card">' +
        '<div class="hero-flex"><div class="ring-wrap">' +
        '<svg width="86" height="86" viewBox="0 0 86 86"><circle class="ring-bg" cx="43" cy="43" r="37" fill="none" stroke-width="7"/><circle class="ring-fg" cx="43" cy="43" r="37" fill="none" stroke-width="7" stroke-dasharray="232.5" stroke-dashoffset="' + d.ring_offset + '"/></svg>' +
        '<div class="ring-center"><div><b class="en">' + d.level + '</b><small>المستوى</small></div></div></div>' +
        '<div class="hero-info"><div class="lvl">أنت على الطريق الصحيح</div>' +
        '<p>أكملت <b class="en">' + d.points + '</b> نقطة خبرة — تبقّى <b class="en">' + d.remaining + '</b> نقطة للمستوى ' + (d.level + 1) + '.</p></div></div>' +
        '<div class="hero-stats">' +
        '<div class="st"><b class="en">' + d.points + '</b><span>نقاط XP</span></div>' +
        '<div class="st"><b class="en">' + d.started_subjects + '</b><span>مواد بدأتها</span></div>' +
        '<div class="st"><b class="en">' + d.streak + '</b><span>أيام متتالية</span></div>' +
        '</div></div>';
    return h + quickToolsHTML();
}
function quickToolsHTML() {
    return '<div class="sec-title"><h3>أدوات سريعة</h3></div>' +
        '<div class="quick-grid">' +
        '<button class="quick" type="button" onclick="guardVipPopup(\'bot\', \'المساعد الذكي\', \'aiChatBox\')"><span class="qicon"><i class="fa-solid fa-robot"></i></span>البوت</button>' +
        '<button class="quick" type="button" onclick="guardVipPopup(\'calculator\', \'حاسبة المعدل\', \'calcBox\')"><span class="qicon"><i class="fa-solid fa-calculator"></i></span>الحاسبة</button>' +
        '<a class="quick" href="/planner" target="_blank" onclick="return guardVipService(\'planner\', \'الخطة الدراسية\', event)"><span class="qicon"><i class="fa-solid fa-calendar-check"></i></span>المخطط</a>' +
        '<a class="quick" href="/simulators" onclick="return guardVipService(\'simulator\', \'المختبر\', event)"><span class="qicon"><i class="fa-solid fa-flask"></i></span>المحاكيات</a>' +
        '</div>';
}
/* «تابع من حيث توقفت» — نفس بيانات Jinja (أحدث 3: دروس + محاولات اختبار) */
function continueHTML() {
    var d = (typeof DASH_DATA !== 'undefined' && DASH_DATA) ? DASH_DATA : null;
    var items = (d && d['continue']) ? d['continue'] : [];
    var h = '<div class="sec-title"><h3>تابع من حيث توقفت</h3></div><div class="glass-card dash-continue" id="dashContinue" style="padding:6px 16px">';
    if (!items.length) {
        h += '<p role="status">لم تبدأ أي درس بعد — تصفّح الكليات وابدأ أول درس.</p>';
    } else {
        items.forEach(function (it) {
            var icon = it.kind === 'quiz' ? 'fa-trophy' : 'fa-circle-play';
            var row = '<span class="licon"><i class="fa-solid ' + icon + '"></i></span>' +
                '<div class="linfo"><b>' + escHtml(it.title) + '</b><span>' + escHtml(it.sub) + '</span></div>' +
                '<span class="pct en">' + it.pct + '%</span>';
            h += it.url ? '<a href="' + escHtml(it.url) + '" class="lesson-row">' + row + '</a>'
                        : '<div class="lesson-row">' + row + '</div>';
        });
    }
    return h + '</div>';
}
function cascadeHeroHTML() {
    if (typeof STUDENT_ID !== 'undefined' && STUDENT_ID !== null) return dashboardHeroHTML();
    return cascadeMarketingHeroHTML();
}
function cascadeSearchHTML(placeholder) {
    return '<div class="search-box">' +
        '<input type="text" id="searchInput" oninput="searchItems()" aria-label="بحث" placeholder="' + escHtml(placeholder) + '">' +
        '<i class="fa-solid fa-magnifying-glass"></i>' +
        '</div>';
}
// ترتيب عرض ثابت للسنوات/الفصول/الكليات في كل قوائم جافاسكربت:
// مفاتيح CATALOG_DATA كانت تأتي بترتيب tojson الأبجدي (يونيكود) فيعرض
// المنتقي داخل الصفحة السنوات 1، 3، 2 والكليات «الطب» قبل «الهندسة»،
// بينما التحميل الكامل يعرض 1، 2، 3 — لذلك يُفرز هنا عند كل عرض،
// ولا يعتمد أي عارض على ترتيب مفاتيح القاموس كما وصل من السيرفر.
const YEAR_NAME_FIX_JS = { 'السنة الاولئ': 'السنة الأولى' };
const YEAR_ORDER_JS = { 'السنة الأولى': 1, 'السنة الثانية': 2, 'السنة الثالثة': 3, 'السنة الرابعة': 4, 'السنة الخامسة': 5, 'السنة السادسة': 6 };
const TERM_ORDER_JS = { 'الترم الأول': 1, 'الترم الثاني': 2 };
function fixYearNameJS(y) { const v = (y || '').trim(); return YEAR_NAME_FIX_JS[v] || y; }
function _sortYearsJS(years) { years.sort((a, b) => ((YEAR_ORDER_JS[fixYearNameJS(a)] || 99) - (YEAR_ORDER_JS[fixYearNameJS(b)] || 99)) || String(a).localeCompare(String(b), 'ar')); return years; }
function _sortTermsJS(terms) { terms.sort((a, b) => ((TERM_ORDER_JS[a] || 99) - (TERM_ORDER_JS[b] || 99)) || String(a).localeCompare(String(b), 'ar')); return terms; }
function _sortCollegeNamesJS(names) {
    var order = (typeof COLLEGE_ORDER_JS !== 'undefined' && COLLEGE_ORDER_JS) ? COLLEGE_ORDER_JS : [];
    names.sort(function (a, b) {
        var ia = order.indexOf(a), ib = order.indexOf(b);
        if (ia === -1) ia = 900 + order.length;
        if (ib === -1) ib = 900 + order.length;
        return (ia - ib) || String(a).localeCompare(String(b), 'ar');
    });
    return names;
}
function cascadeCollegesHTML(data) {
    var names = _sortCollegeNamesJS(data ? Object.keys(data) : []);
    var h = cascadeHeroHTML() +
        cascadeSearchHTML('ابحث عن أي مادة أو درس أو ملف...') +
        '<div id="catalogResults" class="grid-container grid-2col" aria-live="polite"></div>' +
        '<div class="section-header" id="years-grid"><h2>اختر الكلية</h2><p>حدد كليتك لاستعراض السنوات والمواد</p></div>' +
        '<div class="grid-container grid-2col dash-colleges" id="subjects">';
    var loggedIn = (typeof STUDENT_ID !== 'undefined' && STUDENT_ID !== null);
    if (!names.length) {
        h += '</div><p role="status">ستظهر الكليات هنا عند إضافة أول كلية.</p>';
        if (loggedIn) h += continueHTML();
        return h;
    }
    names.forEach(function (name) {
        var n = collegeSubjectCount(data, name);
        if (n === 0) {
            h += disabledCardHTML(collegeIconSVG(name), name, 'لا توجد مواد بعد');
        } else {
            h += '<a href="/?college=' + encodeURIComponent(name) + '" class="card year-card">' +
                '<div class="card-icon-wrapper">' + collegeIconSVG(name) + '</div>' +
                '<h3 class="card-title year-card-title">' + escHtml(name) + '</h3>' +
                '<div class="card-subtitle">' + escHtml(pluralSubjects(n)) + '</div>' +
                '<div class="card-btn">استعرض الكلية</div></a>';
        }
    });
    h += '</div>';
    if (loggedIn) h += continueHTML();
    return h;
}
function cascadeYearsHTML(data, college) {
    var c = data ? data[college] : null;
    var years = (c && c.years) ? c.years : {};
    var keys = _sortYearsJS(Object.keys(years));
    var h = cascadeNavBtnsHTML() +
        cascadeSearchHTML('ابحث عن أي مادة أو درس أو ملف...') +
        '<div id="catalogResults" class="grid-container grid-2col" aria-live="polite"></div>' +
        '<div class="section-header" id="years-grid"><h2>اختر السنة الدراسية — ' + escHtml(college) + '</h2><p>حدد مسارك الأكاديمي لاستعراض المواد والمحتوى</p></div>' +
        '<div class="grid-container grid-2col" id="subjects">';
    if (!keys.length) {
        h += '</div><p role="status">لا توجد سنوات بعد في ' + escHtml(college) + '. سيتم إضافة المقررات قريباً.</p>';
        return h;
    }
    keys.forEach(function (yk) {
        var y = years[yk];
        var n = (y && typeof y.subject_count === 'number') ? y.subject_count : 0;
        if (n === 0) {
            h += disabledCardHTML('<i class="fa-solid fa-layer-group"></i>', (y && y.name) || yk, 'لا توجد مواد بعد');
        } else {
            h += '<a href="/?college=' + encodeURIComponent(college) + '&year=' + encodeURIComponent(yk) + '" class="card year-card">' +
                '<div class="card-icon-wrapper"><i class="fa-solid fa-layer-group"></i></div>' +
                '<h3 class="card-title year-card-title">' + escHtml((y && y.name) || yk) + '</h3>' +
                '<div class="card-subtitle">' + escHtml(pluralSubjects(n)) + '</div>' +
                '<div class="card-btn">استعرض المواد</div></a>';
        }
    });
    return h + '</div>';
}
function cascadeTermsHTML(data, college, year) {
    var c = data ? data[college] : null;
    var y = (c && c.years) ? c.years[year] : null;
    var terms = (y && y.terms) ? y.terms : {};
    var keys = _sortTermsJS(Object.keys(terms));
    var h = cascadeNavBtnsHTML() +
        '<div class="section-header"><h2>اختر الفصل الدراسي</h2><p>' + escHtml(college) + '</p></div>' +
        '<div class="grid-container grid-2col">';
    keys.forEach(function (tk) {
        var t = terms[tk];
        var n = (t && typeof t.subject_count === 'number') ? t.subject_count : ((t && t.subjects) || []).length;
        if (n === 0) {
            h += disabledCardHTML('<i class="fa-solid fa-calendar-days"></i>', (t && t.name) || tk, 'لا توجد مواد بعد', '');
        } else {
            h += '<a href="/?college=' + encodeURIComponent(college) + '&year=' + encodeURIComponent(year) + '&term=' + encodeURIComponent(tk) + '" class="card">' +
                '<div class="card-icon-wrapper"><i class="fa-solid fa-calendar-days"></i></div>' +
                '<h3 class="card-title">' + escHtml((t && t.name) || tk) + '</h3>' +
                '<div class="card-subtitle">' + escHtml(pluralSubjects(n)) + '</div>' +
                '<div class="card-btn">تصفح الفصل</div></a>';
        }
    });
    return h + '</div>';
}
function cascadeSubjectsShellHTML() {
    return cascadeNavBtnsHTML() +
        cascadeSearchHTML('ابحث عن مادة محددة...') +
        '<div class="section-header" id="subjects"><h2>المقررات الدراسية</h2></div>' +
        '<div id="subjectsSlot"></div>';
}
function cascadeSubjectsGridHTML(data, college, year, term) {
    var c = data ? data[college] : null;
    var y = (c && c.years) ? c.years[year] : null;
    var t = (y && y.terms) ? y.terms[term] : null;
    var subs = (t && t.subjects) ? t.subjects : [];
    var h = '<div class="grid-container grid-2col cascade-step">';
    subs.forEach(function (s) {
        h += '<a href="/?subject=' + encodeURIComponent(s.id) + '" class="card">' +
            '<div class="card-icon-wrapper"><i class="fa-solid fa-book-open"></i></div>' +
            '<h3 class="card-title">' + escHtml(displayName(s.name)) + '</h3>' +
            '<div class="card-subtitle">' + escHtml(subjectSubtitle(s)) + '</div>';
        if (s.has_vip) h += '<span class="vip-badge-inline"><i class="fa-solid fa-crown"></i> VIP</span>';
        var quizCh = (s.types && s.types.quiz && s.types.quiz.chapters) ? s.types.quiz.chapters.length : 0;
        if ((s.lesson_count || 0) === 0 && !quizCh) {
            h += '<div class="card-btn card-btn-disabled" style="margin-top:15px;">لا توجد دروس بعد في هذه المادة</div>';
        } else {
            h += '<div class="card-btn">دخول للمادة</div>';
        }
        h += '</a>';
    });
    return h + '</div>';
}
function cascadeSelectTypeHTML(found) {
    var s = found.subject;
    var vCh = (s.types && s.types.videos && s.types.videos.chapters) ? s.types.videos.chapters.length : 0;
    var fCh = (s.types && s.types.files && s.types.files.chapters) ? s.types.files.chapters.length : 0;
    var qCh = (s.types && s.types.quiz && s.types.quiz.chapters) ? s.types.quiz.chapters.length : 0;
    var h = cascadeNavBtnsHTML() +
        '<div class="section-header"><h2>' + escHtml(displayName(s.name)) + '</h2><p>اختر نوع المحتوى</p></div>' +
        '<div class="grid-container grid-2col">';
    if (vCh === 0) {
        h += '<div class="card card-disabled" aria-disabled="true" title="لا توجد محاضرات بعد في هذه المادة">' +
            '<div class="card-icon-wrapper" style="background:rgba(37,99,235,0.1); color:var(--primary);"><i class="fa-solid fa-circle-play"></i></div>' +
            '<h3 class="card-title">المحاضرات</h3><div class="card-btn card-btn-disabled">لا توجد محاضرات بعد</div></div>';
    } else {
        h += '<a href="/?subject=' + encodeURIComponent(s.id) + '&type=videos" class="card">' +
            '<div class="card-icon-wrapper" style="background:rgba(37,99,235,0.1); color:var(--primary);"><i class="fa-solid fa-circle-play"></i></div>' +
            '<h3 class="card-title">المحاضرات</h3><div class="card-btn">تصفح الفيديوهات</div></a>';
    }
    if (fCh === 0) {
        h += '<div class="card green card-disabled" aria-disabled="true" title="لا توجد ملفات بعد في هذه المادة">' +
            '<div class="card-icon-wrapper"><i class="fa-solid fa-file-pdf"></i></div>' +
            '<h3 class="card-title">الملفات</h3><div class="card-btn card-btn-disabled">لا توجد ملفات بعد</div></div>';
    } else {
        h += '<a href="/?subject=' + encodeURIComponent(s.id) + '&type=files" class="card green">' +
            '<div class="card-icon-wrapper"><i class="fa-solid fa-file-pdf"></i></div>' +
            '<h3 class="card-title">الملفات</h3><div class="card-btn">تصفح الملفات</div></a>';
    }
    if (qCh === 0) {
        h += '<div class="card card-disabled" aria-disabled="true" title="لا توجد اختبارات بعد في هذه المادة">' +
            '<div class="card-icon-wrapper" style="background:rgba(245,158,11,0.1); color:var(--warning);"><i class="fa-solid fa-trophy"></i></div>' +
            '<h3 class="card-title">اختبار</h3><div class="card-btn card-btn-disabled">لا توجد اختبارات بعد</div></div>';
    } else {
        h += '<a href="/?subject=' + encodeURIComponent(s.id) + '&type=quiz" class="card" style="border-color:transparent;">' +
            '<div class="card-icon-wrapper" style="background:rgba(245,158,11,0.1); color:var(--warning);"><i class="fa-solid fa-trophy"></i></div>' +
            '<h3 class="card-title">اختبار</h3><div class="card-btn btn-warning">بدء الاختبار</div></a>';
    }
    return h + '</div>';
}
function cascadeChaptersHTML(found, type) {
    var s = found.subject;
    var chs = (s.types && s.types[type] && s.types[type].chapters) ? s.types[type].chapters : [];
    var h = cascadeNavBtnsHTML() +
        '<div class="section-header"><h2>الفصول والمواضيع</h2></div>' +
        '<div class="grid-container grid-2col">';
    if (!chs.length) {
        h += '<p style="text-align:center; color:var(--text-muted); font-weight:700; padding:30px 20px; grid-column:1 / -1;">لا توجد فصول متاحة لهذا النوع بعد.</p>';
    }
    chs.forEach(function (ch) {
        h += '<a href="/?subject=' + encodeURIComponent(s.id) + '&type=' + encodeURIComponent(type) + '&chapter=' + encodeURIComponent(ch.name) + '" class="card" style="flex-direction:row; justify-content:space-between; padding:16px 20px; position:relative;">' +
            '<span style="font-size:1.1rem; font-weight:800; color:var(--text-main);"><i class="fa-solid fa-bookmark" style="color:var(--primary); margin-left:10px;"></i> ' + escHtml(displayName(ch.name));
        if (ch.vip_locked) h += ' <span class="vip-badge-inline"><i class="fa-solid fa-crown"></i> VIP</span>';
        h += '</span><i class="fa-solid fa-chevron-left" style="color:var(--text-muted);"></i></a>';
    });
    return h + '</div>';
}
function cascadeLoaderHTML(text) {
    var sk = '';
    for (var i = 0; i < 4; i++) {
        sk += '<div class="card cl-sk"><div class="card-icon-wrapper skeleton" style="width:48px;height:48px;"></div>' +
            '<div class="skeleton" style="height:14px;width:70%;margin-bottom:10px;"></div>' +
            '<div class="skeleton" style="height:12px;width:45%;margin-bottom:16px;"></div></div>';
    }
    return '<div class="cascade-loader" role="status" aria-live="polite">' +
        '<div class="cl-spinner" aria-hidden="true"></div>' +
        '<div class="cl-text">' + escHtml(text || 'جارٍ التحميل...') + '</div>' +
        '<div class="cl-count"><span class="cl-num">0</span>%</div>' +
        '<div class="cl-bar"><div class="cl-fill"></div></div>' +
        '<div class="grid-container grid-2col">' + sk + '</div></div>';
}
/* ===== أنيميشن التحميل الأنيق المصغّر (قوائم الإدارة والنوافذ المنبثقة) ===== */
function elegantLoaderMiniHTML(text) {
    return '<div class="cl-mini" role="status"><div class="cl-spinner"></div><div class="cl-text">' + (text || 'جارٍ التحميل...') + '</div><div class="cl-count"><span class="cl-num">0</span>%</div><div class="cl-bar"><div class="cl-fill"></div></div></div>';
}
(function miniLoaderTicker() {
    if (window.__miniLoaderTicker) return; window.__miniLoaderTicker = true;
    setInterval(function () {
        document.querySelectorAll('.cl-mini .cl-num').forEach(function (num) {
            var root = num.closest('.cl-mini');
            if (!root || !root.isConnected) return;
            var v = parseInt(num.textContent || '0', 10) || 0;
            if (v >= 90) return;
            v = Math.min(90, v + Math.floor(Math.random() * 4) + 1);
            num.textContent = String(v);
            var f = root.querySelector('.cl-fill');
            if (f) f.style.width = v + '%';
        });
    }, 300);
})();

/* فقاعة البوت (جولة 5.1): تظهر في صفحات الرئيسية (الكتالوج) فقط، وتُخفى في مركز الخدمات وأي ?tool= وأثناء فتح الاختبار؛ وتختفي أثناء التمرير للأسفل حتى لا تغطي أزرار البطاقات */
var __botBubbleLastScrollY = 0, __botBubbleScrollHidden = false, __botBubbleRaf = false;
function __botBubbleInQuiz() {
    var qv = document.getElementById('quiz-view'), rv = document.getElementById('result-view');
    return !!((qv && !qv.classList.contains('hidden')) || (rv && !rv.classList.contains('hidden')));
}
/* جولة 5.2: الفقاعة لا تغطي أي زر بطاقة أبداً — فحص هندسي حي: إن تداخل مستطيل الفقاعة (يسار 20px، عرض 57px، أسفل 106px على الجوال / 20px على اللابتوب) مع أي زر بطاقة ظاهر في الشاشة تُخفى حتى يزول التداخل */
function __botBubbleOverlapsCardBtn() {
    var b = document.getElementById('botBubble');
    if (!b || b.style.display === 'none') return false;
    var mobile = window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
    var bottom = mobile ? 106 : 20;
    var br = { left: 20, right: 77, top: window.innerHeight - bottom - 57, bottom: window.innerHeight - bottom };
    var btns = document.querySelectorAll('.card-btn');
    for (var i = 0; i < btns.length; i++) {
        var r = btns[i].getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (r.bottom <= 0 || r.top >= window.innerHeight) continue;
        if (r.left < br.right && r.right > br.left && r.top < br.bottom && r.bottom > br.top) return true;
    }
    return false;
}
function syncBotBubble() {
    var b = document.getElementById('botBubble');
    if (!b) return;
    var show = true;
    try {
        var u = new URL(location.href);
        if (u.pathname !== '/' || u.searchParams.get('page') || u.searchParams.get('tool')) show = false;
    } catch (e) { /* keep visible */ }
    if (show && __botBubbleInQuiz()) show = false;
    b.style.display = show ? '' : 'none';
    b.classList.toggle('bubble-hidden', (__botBubbleScrollHidden || __botBubbleOverlapsCardBtn()) && show);
}
function __botBubbleOnScroll() {
    if (__botBubbleRaf) return; __botBubbleRaf = true;
    requestAnimationFrame(function () {
        __botBubbleRaf = false;
        var y = window.scrollY || document.documentElement.scrollTop || 0;
        __botBubbleScrollHidden = (y > 140 && y > __botBubbleLastScrollY);
        __botBubbleLastScrollY = y;
        syncBotBubble();
    });
}
window.addEventListener('scroll', __botBubbleOnScroll, { passive: true });
window.addEventListener('resize', syncBotBubble);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncBotBubble);
else syncBotBubble();

/* جولة 5.2: زر الرجوع لا يخرج من الموقع أبداً — إن كان هناك سجل داخل الموقع (حالة PJAX) نرجع إليه؛ وإلا نصعد خطوة في المنتقي بدل history.back() */
function cascadeParentUrl() {
    var u;
    try { u = new URL(location.href); } catch (e) { return '/'; }
    if (u.origin !== location.origin || u.pathname !== '/') return '/';
    var sp = u.searchParams;
    var subject = sp.get('subject'), type = sp.get('type'), chapter = sp.get('chapter');
    var college = sp.get('college'), year = sp.get('year'), term = sp.get('term');
    if (subject && chapter) return '/?subject=' + encodeURIComponent(subject) + (type ? '&type=' + encodeURIComponent(type) : '');
    if (subject && type) return '/?subject=' + encodeURIComponent(subject);
    if (subject) {
        var f = null;
        try { f = (typeof findSubjectInData === 'function' && typeof CATALOG_DATA !== 'undefined') ? findSubjectInData(CATALOG_DATA, subject) : null; } catch (err) { f = null; }
        if (f) return '/?college=' + encodeURIComponent(f.college) + '&year=' + encodeURIComponent(f.year) + '&term=' + encodeURIComponent(f.term);
        return '/';
    }
    if (term) return '/?college=' + encodeURIComponent(college || '') + '&year=' + encodeURIComponent(year || '');
    if (year) return college ? '/?college=' + encodeURIComponent(college) : '/';
    if (college) return '/';
    return '/';
}
function cascadeBack() {
    if (window.history.state) { history.back(); return; }
    var url = cascadeParentUrl();
    if (url === location.pathname + location.search) { location.href = '/'; return; }
    try {
        var u = new URL(url, location.origin);
        if (cascadeStateFromUrl(u)) {
            history.pushState({ pjax: true }, '', url);
            window.dispatchEvent(new PopStateEvent('popstate'));
            return;
        }
    } catch (e) { /* fall through to full navigation */ }
    location.href = url;
}
function cascadeStateFromUrl(u) {
    if (!u || u.origin !== location.origin || u.pathname !== '/') return null;
    var keys = Array.from(u.searchParams.keys());
    for (var i = 0; i < keys.length; i++) {
        if (keys[i] === 'tool' || keys[i] === 'page') return null;
        if (CATALOG_PARAMS.indexOf(keys[i]) === -1) return null;
    }
    if (u.searchParams.get('chapter')) return null;
    var college = u.searchParams.get('college');
    var year = u.searchParams.get('year');
    var term = u.searchParams.get('term');
    var subject = u.searchParams.get('subject');
    var type = u.searchParams.get('type');
    if (subject) return { step: type ? 'chapters' : 'select_type', subject: subject, type: type };
    if (term) return { step: 'subjects', college: college, year: year, term: term };
    if (year) return { step: 'terms', college: college, year: year };
    if (college) return { step: 'years', college: college };
    if (!college && !year && !term && !subject && !type) return { step: 'colleges' };
    return null;
}
function resolveCascadeState(st) {
    if (!st) return null;
    var data = (typeof CATALOG_DATA !== 'undefined') ? CATALOG_DATA : null;
    if (!data) return null;
    if (st.step === 'years' || st.step === 'terms' || st.step === 'subjects') {
        if (!st.college && st.year) st.college = findYearCollege(data, st.year);
        if (!st.college) return null;
        var c = data[st.college];
        if (!c) return null;
        if (st.step !== 'years' && (!c.years || !c.years[st.year])) return null;
        if (st.step === 'subjects' && (!c.years[st.year].terms || !c.years[st.year].terms[st.term])) return null;
    }
    if (st.step === 'select_type' || st.step === 'chapters') {
        var f = findSubjectInData(data, st.subject);
        if (!f) return null;
        st.found = f;
        if (st.step === 'chapters' && (!f.subject.types || !f.subject.types[st.type])) return null;
    }
    return st;
}
function cascadeUrlFor(st) {
    if (st.step === 'colleges') return '/';
    if (st.step === 'years') return '/?college=' + encodeURIComponent(st.college);
    if (st.step === 'terms') return '/?college=' + encodeURIComponent(st.college) + '&year=' + encodeURIComponent(st.year);
    if (st.step === 'subjects') return '/?college=' + encodeURIComponent(st.college) + '&year=' + encodeURIComponent(st.year) + '&term=' + encodeURIComponent(st.term);
    if (st.step === 'select_type') return '/?subject=' + encodeURIComponent(st.subject);
    if (st.step === 'chapters') return '/?subject=' + encodeURIComponent(st.subject) + '&type=' + encodeURIComponent(st.type);
    return '/';
}
function cascadeStepHTML(st) {
    var data = (typeof CATALOG_DATA !== 'undefined') ? CATALOG_DATA : null;
    if (st.step === 'colleges') return cascadeCollegesHTML(data);
    if (st.step === 'years') return cascadeYearsHTML(data, st.college);
    if (st.step === 'terms') return cascadeTermsHTML(data, st.college, st.year);
    if (st.step === 'subjects') return cascadeSubjectsShellHTML();
    if (st.step === 'select_type') return cascadeSelectTypeHTML(st.found);
    if (st.step === 'chapters') return cascadeChaptersHTML(st.found, st.type);
    return '';
}

/* شريط التنقل السفلي (إعادة بناء V22): الحالة النشطة + المؤشر المنزلق من الـ URL
   مباشرة (لا من Jinja) حتى لا يتعفّن بعد PJAX — رياضيات RTL كالنموذج. */
function currentNavKey() {
    try {
        var u = new URL(location.href);
        if (u.pathname === '/language') return 'language';
        if (u.pathname !== '/') return null;
        var pg = u.searchParams.get('page');
        if (pg === 'services') return 'services';
        if (pg === 'profile') return 'profile';
        if (pg) return null;
        return 'home';
    } catch (e) { return 'home'; }
}
function syncBottomNav() {
    var nav = document.querySelector('.mobile-bottom-nav');
    if (!nav) return;
    var key = currentNavKey();
    var active = null;
    nav.querySelectorAll('a[data-nav]').forEach(function (a) {
        var on = (a.getAttribute('data-nav') === key);
        a.classList.toggle('active', on);
        if (on) active = a;
    });
    var ind = document.getElementById('navInd');
    if (!ind) return;
    if (!active || (window.innerWidth || 0) > 768) { ind.style.display = 'none'; return; }
    ind.style.display = 'block';
    var navRect = nav.getBoundingClientRect();
    var r = active.getBoundingClientRect();
    ind.style.width = r.width + 'px';
    ind.style.right = (navRect.right - r.right) + 'px';
    ind.style.left = 'auto';
}
window.addEventListener('resize', syncBottomNav);

(function () {
    var main = document.querySelector('.main-content');
    if (!main || !window.fetch || !window.DOMParser) return;
    var lastPjaxUrl = location.origin + location.pathname + location.search;
    var navigation = 0;
    var pending = new Map();
    var veilTimer = null;

    function isCatalogUrl(u) {
        if (u.origin !== location.origin || u.pathname !== '/') return false;
        var keys = Array.from(u.searchParams.keys());
        for (var i = 0; i < keys.length; i++) {
            if (keys[i] === 'tool') return false;
            if (keys[i] === 'page') {
                if (u.searchParams.get('page') !== 'services') return false;
                continue;
            }
            if (CATALOG_PARAMS.indexOf(keys[i]) === -1) return false;
        }
        if (u.searchParams.get('type') === 'quiz') return false;
        return true;
    }
    function syncNavActive() {
        document.querySelectorAll('.nav-links a').forEach(function (a) {
            a.classList.toggle('active', new URL(a.href).search === location.search);
        });
    }
    function syncCascadeNav(step) {
        document.querySelectorAll('.nav-links a').forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '/' && (step === 'colleges' || step === 'years'));
        });
    }
    function afterSwap() {
        const favItem = document.getElementById('moreFavorites');
        if (favItem) favItem.style.display = main.dataset.view === 'services_hub' ? 'none' : '';
        applyYearBadges();
        refreshVipBadges();
        updateProgressUI();
        updateThemeIcon();
        syncBottomNav();
        if (typeof syncBotBubble === 'function') syncBotBubble();

    }
    function scrollToHash(hash) {
        var el = document.getElementById(hash.slice(1));
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' });
    }
    function scrollTopNow() {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
    }
    function animateMainIn() {
        main.classList.remove('cascade-step');
        void main.offsetWidth;
        main.classList.add('cascade-step');
    }

    // ---------- ستار التحميل (veil) — المحتوى القديم يبقى ظاهراً خلفه، بلا شاشة بيضاء ----------
    function veilEl() {
        var v = document.getElementById('pjaxVeil');
        if (v) return v;
        v = document.createElement('div');
        v.className = 'pjax-veil';
        v.id = 'pjaxVeil';
        v.hidden = true;
        v.innerHTML = '<div class="pjax-veil-card">' +
            '<div class="cl-spinner" aria-hidden="true"></div>' +
            '<div class="cl-text">جارٍ تحميل المحتوى...</div>' +
            '<div class="cl-count"><span class="cl-num">0</span>%</div>' +
            '<div class="cl-bar"><div class="cl-fill"></div></div></div>';
        document.body.appendChild(v);
        return v;
    }
    function setVeilNum(n) {
        var v = document.getElementById('pjaxVeil');
        if (!v) return;
        var num = v.querySelector('.cl-num');
        var fill = v.querySelector('.cl-fill');
        if (num) num.textContent = String(n);
        if (fill) fill.style.width = n + '%';
    }
    function showVeil() {
        var v = veilEl();
        v.hidden = false;
        var n = 0;
        setVeilNum(0);
        clearInterval(veilTimer);
        veilTimer = setInterval(function () {
            if (n < 90) { n += Math.floor(Math.random() * 4) + 1; if (n > 90) n = 90; setVeilNum(n); }
        }, 300);
    }
    function hideVeil() {
        clearInterval(veilTimer);
        var v = document.getElementById('pjaxVeil');
        if (!v) return;
        setVeilNum(100);
        v.hidden = true;
    }

    // Share in-flight requests only. Never replay a stored account page.
    function fragment(url) {
        if (pending.has(url)) return pending.get(url);
        var controller = window.AbortController ? new AbortController() : null;
        var timer = controller && setTimeout(function () { controller.abort(); }, 10000);
        var job = fetch(url, {
            credentials: 'same-origin',
            headers: { 'X-Academy-Fragment': '1', 'X-Academy-Student': String(STUDENT_ID || '') },
            signal: controller ? controller.signal : undefined
        }).then(function (res) {
            if (!res.ok || res.redirected) throw new Error('Reload page');
            return res.text();
        }).finally(function () {
            clearTimeout(timer);
            pending.delete(url);
        });
        pending.set(url, job);
        return job;
    }

    async function swapTo(url, push, hash, opts) {
        var token = ++navigation;
        hideVeil();
        var timer = setTimeout(function () {
            if (token === navigation) showVeil();
        }, opts && opts.noVeil ? 500 : 160);
        try {
            var html = await fragment(url);
            if (token !== navigation) return;
            var doc = new DOMParser().parseFromString(html, 'text/html');
            var next = doc.querySelector('.main-content');
            if (!next || !['content', 'services_hub'].includes(next.dataset.view)) throw new Error('Invalid fragment');
            main.replaceChildren(...next.childNodes);
            main.dataset.view = next.dataset.view;
            lastPjaxUrl = url;
            if (push) history.pushState({ pjax: true }, '', url + (hash || ''));
            syncNavActive();
            animateMainIn();
            afterSwap();
            if (hash) scrollToHash(hash); else scrollTopNow();
        } catch (err) {
            if (token === navigation) window.location.assign(url + (hash || ''));
        } finally {
            clearTimeout(timer);
            if (token === navigation) hideVeil();
        }
    }

    function renderCascade(st, opts) {
        opts = opts || {};
        st = resolveCascadeState(st);
        if (!st) return false;
        navigation++;
        hideVeil();
        main.dataset.view = st.step;
        main.innerHTML = cascadeStepHTML(st);
        animateMainIn();
        syncCascadeNav(st.step);
        if (opts.push) {
            history.pushState({ pjax: true }, '', cascadeUrlFor(st));
            lastPjaxUrl = location.origin + location.pathname + location.search;
        }
        scrollTopNow();
        afterSwap();
        if (st.step === 'subjects') {
            var slot = document.getElementById('subjectsSlot');
            if (slot) slot.innerHTML = cascadeSubjectsGridHTML(CATALOG_DATA, st.college, st.year, st.term);
        }
        return true;
    }
    // اعتراض مبكر (capture) لروابط المنتقي — قبل مستمع PJAX، حتى لا تُجلب صفحة جديدة.
    document.addEventListener('click', function (e) {

        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        var a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
        if (a.closest('.popup-box, .more-menu, [data-no-pjax]')) return;
        var rawHref = a.getAttribute('href') || '';
        // رابط «المواد» (/#subjects) من صفحة عميقة: يعيد للمنتقي بدل أن لا يفعل شيئاً.
        if (rawHref === '/#subjects' || rawHref === '#subjects') {
            var cur = null;
            try { cur = cascadeStateFromUrl(new URL(location.href)); } catch (err) { cur = null; }
            if (!cur || (cur.step !== 'colleges' && cur.step !== 'years')) {
                e.preventDefault();
                e.stopPropagation();
                closeAllPopups();
                renderCascade({ step: 'colleges' }, { push: true });
            }
            return;
        }
        var u;
        try { u = new URL(rawHref, location.href); } catch (err) { return; }
        var samePage = (u.pathname === location.pathname && u.search === location.search);
        if (samePage) return;
        var st = cascadeStateFromUrl(u);
        if (!resolveCascadeState(st)) return;
        e.preventDefault();
        e.stopPropagation();
        closeAllPopups();
        renderCascade(st, { push: true });
    }, true);
    document.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        var a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
        if (a.closest('.popup-box, .more-menu, [data-no-pjax]')) return;
        var u;
        try { u = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
        var samePage = (u.pathname === location.pathname && u.search === location.search);
        if (samePage) return;
        if (!isCatalogUrl(u)) return;
        e.preventDefault();
        closeAllPopups();
        // جولة 5.3: أزرار الشريطين (الرئيسية/خدمات) تنتقل فوراً بلا ستار/لودر — مع تبديل فوري للحالة النشطة كإيحاء بصري
        var isNavLink = !!(a.closest && a.closest('.nav-links, .mobile-bottom-nav'));
        if (isNavLink) {
            document.querySelectorAll('.nav-links a, .mobile-bottom-nav a').forEach(function (x) { x.classList.remove('active'); });
            a.classList.add('active');
            syncBottomNav();
        }
        // جولة 5.4: أي خطأ متزامن أو وعد مرفوض في التبديل يرجع للتنقّل العادي — لا نقرة مبتلعة.
        var _swapUrl = u.origin + u.pathname + u.search;
        try {
            var _p = swapTo(_swapUrl, true, u.hash || '', { noVeil: isNavLink });
            if (_p && typeof _p.catch === 'function') _p.catch(function () { window.location.href = _swapUrl + (u.hash || ''); });
        } catch (e) { window.location.href = _swapUrl + (u.hash || ''); }
    });
    /* ——— ستار مغادرة أنيق عند التنقّل لصفحة منفصلة (بدل الشاشة البيضاء) ——— */
    document.addEventListener('click', function (e) {
        if (e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        var a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
        if (a.closest('.popup-box, [data-no-pjax]')) return;
        var href = a.getAttribute('href') || '';
        if (!href || href.charAt(0) === '#' || href.indexOf('javascript:') === 0) return;
        var u;
        try { u = new URL(href, location.href); } catch (err) { return; }
        if (u.origin !== location.origin) return;
        if (u.pathname === location.pathname && u.search === location.search) return;
        if (isCatalogUrl(u)) return;
        showVeil();
        setTimeout(hideVeil, 12000);
    });
    window.addEventListener('pageshow', hideVeil);

    window.addEventListener('popstate', function () {
        var u;
        try { u = new URL(location.href); } catch (e) { return; }
        var base = u.origin + u.pathname + u.search;
        if (base === lastPjaxUrl && u.hash) { navigation++; hideVeil(); scrollToHash(u.hash); return; }
        var st = cascadeStateFromUrl(u);
        if (st && renderCascade(st, { push: false })) {
            lastPjaxUrl = base;
            return;
        }
        if (isCatalogUrl(u)) { swapTo(base, false, u.hash || ''); return; }
        window.location.href = location.href;
    });
})();


function applyYearBadges() {
    document.querySelectorAll('.year-card-title').forEach(el => {
        let text = el.innerText, badge = '';
        if(text.match(/أولى|اولى|الاولى|الأولى/)) badge = '1st';
        else if(text.match(/ثانية|ثانيه/)) badge = '2nd';
        else if(text.match(/ثالثة|ثالثه/)) badge = '3rd';
        else if(text.match(/رابعة|رابعه/)) badge = '4th';
        else if(text.match(/خامسة|خامسه/)) badge = '5th';
        if(badge) {
            const card = el.closest('.card');
            if (card) {
                card.setAttribute('data-badge', badge);
                const iconWrapper = card.querySelector('.card-icon-wrapper');
                if(iconWrapper) iconWrapper.innerHTML = `<span style="font-family:'Outfit', sans-serif; font-weight:900; font-size:1.6rem; letter-spacing:1px;">${badge}</span>`;
            }
        }
    });
}

function scrollToYears() {
    const sec = document.getElementById('years-grid');
    if(sec) window.scrollTo({top: sec.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth'});
}

function escapeText(value) {
    const span = document.createElement('span');
    span.textContent = value ?? '';
    return span.innerHTML;
}
function searchKey(value) {
    return String(value || '').normalize('NFKD').toLowerCase()
        .replace(/[\u0300-\u036f\u0640\u064b-\u065f\u0670]/g, '')
        .replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
}
function searchItems() {
    const f = (document.getElementById("searchInput")?.value || "").toUpperCase();
    const results = document.getElementById('catalogResults');
    if (results) {
        const term = searchKey(f);
        results.replaceChildren();
        if (!term) return;
        const catalog = CATALOG_DATA;
        const add = (label, params, anchor) => {
            const link = document.createElement('a');
            link.className = 'card';
            link.textContent = label;
            link.href = '/?' + new URLSearchParams(params) + (anchor || '');
            results.append(link);
        };
        // نتائج البحث بترتيب العرض الثابت (كلية حسب id، سنة رقمياً، ترم رقمياً)
        // — مفاتيح CATALOG_DATA وحدها بترتيب أبجدي (يونيكود) يعرض 1، 3، 2.
        var _collegeNames = _sortCollegeNamesJS(Object.keys(catalog || {}));
        for (var _ci = 0; _ci < _collegeNames.length; _ci++) {
            var college = catalog[_collegeNames[_ci]];
            var _yearNames = _sortYearsJS(Object.keys((college && college.years) || {}));
            for (var _yi = 0; _yi < _yearNames.length; _yi++) {
                var year = college.years[_yearNames[_yi]];
                var _termNames = _sortTermsJS(Object.keys((year && year.terms) || {}));
                for (var _ti = 0; _ti < _termNames.length; _ti++) {
                    var semester = year.terms[_termNames[_ti]];
                    for (const subject of semester.subjects) {
                    const label = [subject.name, year.name, semester.name, college.name].join(' · ');
                    if (searchKey(label).includes(term)) add(label, {subject:subject.id});
                    for (const [type, content] of Object.entries(subject.types))
                        for (const chapter of content.chapters) {
                            const params = {subject:subject.id, type, chapter:chapter.name};
                            if (searchKey(chapter.name).includes(term)) add(chapter.name + ' · ' + label, params);
                            for (const lesson of chapter.lessons) {
                                if (searchKey(lesson.title).includes(term))
                                    add(lesson.title + ' · ' + subject.name + ' · ' + college.name, params, '#lesson-' + lesson.id);
                            }
                        }
                    }
                }
            }
        }
        if (!results.childElementCount) results.innerHTML = '<p role="status">لا توجد نتائج مطابقة</p>';
        return;
    }
    document.querySelectorAll(".grid-container .card, .content-list .list-item").forEach(c => {
        c.style.display = searchKey(c.textContent).includes(searchKey(f)) ? "" : "none";
    });
}

// 4. حاسبة المعدل التراكمي
function addRow() {
    const list = document.getElementById('subjectsList');
    if (!list) return;
    const div = document.createElement('div');
    div.className = "calc-row";
    div.style.display = "flex";
    div.style.gap = "10px";
    div.style.marginTop = "12px";
    div.innerHTML = `<input type="number" placeholder="الساعات المعتمدة" class="qa-input-field s-hours" style="margin:0;" min="0" step="1"><input type="number" placeholder="الدرجة من 100" class="qa-input-field s-grade" style="margin:0;" min="0" max="100" step="0.5"><button type="button" class="calc-row-del" onclick="deleteCalcRow(this)" title="حذف المادة" aria-label="حذف المادة"><i class="fa-solid fa-trash"></i></button>`;
    list.appendChild(div);
}

function deleteCalcRow(btn) {
    const row = btn ? btn.closest('.calc-row') : null;
    if (row) row.remove();
}

function calcFinalGPA() {
    const scaleEl = document.getElementById('gpaScale');
    const scale = (scaleEl && (scaleEl.value === '4' || scaleEl.value === '5')) ? parseFloat(scaleEl.value) : 5;
    let totalWeighted = 0;
    let totalHours = 0;
    document.querySelectorAll('#subjectsList .calc-row').forEach(r => {
        const h = parseFloat(r.querySelector('.s-hours')?.value);
        const g = parseFloat(r.querySelector('.s-grade')?.value);
        if(!isNaN(h) && !isNaN(g) && h > 0 && g >= 0 && g <= 100) {
            totalWeighted += (h * g);
            totalHours += h;
        }
    });

    const resBox = document.getElementById('calcResultBox');
    const resGrade = document.getElementById('resGrade');
    const resDet = document.getElementById('resDetails');
    if (!resBox || !resGrade || !resDet) return;

    const showError = (msg) => {
        resGrade.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> خطأ';
        resGrade.style.color = "var(--danger)";
        resDet.innerText = msg;
        resBox.style.display = 'block';
    };

    // المعدل السابق + ساعاته المنجزة: اختياريان، لكن يُدخلان معاً
    const prevGpaRaw = document.getElementById('prevGpa')?.value;
    const prevHoursRaw = document.getElementById('prevHours')?.value;
    const prevGpa = (prevGpaRaw === '' || prevGpaRaw == null) ? NaN : parseFloat(prevGpaRaw);
    const prevHours = (prevHoursRaw === '' || prevHoursRaw == null) ? NaN : parseFloat(prevHoursRaw);
    const hasPrev = !isNaN(prevGpa) || !isNaN(prevHours);
    if (hasPrev && (isNaN(prevGpa) || isNaN(prevHours) || prevGpa < 0 || prevGpa > scale || prevHours <= 0)) {
        showError('أدخل معدلك السابق (من 0 إلى ' + scale + ') وعدد ساعاته المنجزة معاً، أو اتركهما فارغين.');
        return;
    }

    if (totalHours === 0) {
        showError("يرجى إدخال ساعات ودرجات صالحة لحساب المعدل.");
        return;
    }

    const avg = totalWeighted / totalHours;
    const termGpa = (avg / 100) * scale;
    let letter = '', color = '';
    if (avg >= 90) { letter = 'A (ممتاز)'; color = 'var(--accent)'; }
    else if (avg >= 80) { letter = 'B (جيد جداً)'; color = 'var(--primary)'; }
    else if (avg >= 65) { letter = 'C (جيد)'; color = 'var(--warning)'; }
    else if (avg >= 50) { letter = 'D (مقبول)'; color = '#f97316'; }
    else { letter = 'F (راسب)'; color = 'var(--danger)'; }

    resGrade.innerText = letter;
    resGrade.style.color = color;
    let details = `النسبة المئوية لهذا الفصل: <b style="color:${color}">${avg.toFixed(2)}%</b><br>معدل الفصل: <b style="color:${color}; font-size:1.3rem;">${termGpa.toFixed(2)} / ${scale}</b>`;
    if (hasPrev) {
        // المعدل التراكمي = (المعدل السابق × ساعاته + معدل الفصل × ساعاته) ÷ مجموع الساعات
        const cumGpa = (prevGpa * prevHours + termGpa * totalHours) / (prevHours + totalHours);
        details += `<br>المعدل التراكمي: <b style="color:${color}; font-size:1.3rem;">${cumGpa.toFixed(2)} / ${scale}</b><br><span style="font-size:0.9rem; color:var(--text-muted);">(${prevHours} ساعة سابقة + ${totalHours} ساعة هذا الفصل)</span>`;
    }
    resDet.innerHTML = details;
    resBox.style.display = 'block';
}

// إظهار/إخفاء كلمة المرور في حقول الدخول والتسجيل (زر العين)
function togglePwVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input || !btn) return;
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.innerHTML = show ? '<i class="fa-regular fa-eye-slash"></i>' : '<i class="fa-regular fa-eye"></i>';
    btn.title = show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور';
    btn.setAttribute('aria-label', btn.title);
    input.focus();
}
// 5. تسجيل الدخول والتسجيل الموحد
// رسالة خطأ الدخول: توست + عنصر ثابت داخل نافذة الدخول يبقى ظاهراً
// حتى المحاولة التالية — alert() كانت تُبتلع فلا تظهر رسالة الحظر/الحذف.
function showLoginError(msg) {
    showToast(msg, 'error', 5000);
    const m = document.getElementById('loginError');
    if (m) { m.textContent = msg; m.style.display = 'block'; }
}
function showRegError(msg) {
    showToast(msg, 'error', 5000);
    const m = document.getElementById('regError');
    if (m) { m.textContent = msg; m.style.display = 'block'; }
}
async function studentLogin() {
    const errEl = document.getElementById('loginError');
    if (errEl) errEl.style.display = 'none';
    const username = document.getElementById('login_username').value.trim();
    const password = document.getElementById('login_password').value.trim();
    if (!username || !password) return showLoginError('يرجى ملء جميع الحقول.');
    try {
        const res = await fetch('/student/login', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password })
        });
        let data = null;
        try { data = await res.json(); } catch(e) { data = null; }
        if (data && data.status === 'success') {
            showToast('تم تسجيل الدخول بنجاح!', 'success');
            setTimeout(() => location.reload(), 600);
        } else showLoginError((data && data.message) || 'بيانات الدخول غير صحيحة');
    } catch(e) { showLoginError('خطأ في الاتصال بالسيرفر.'); }
}

async function studentRegister() {
    const errEl = document.getElementById('regError');
    if (errEl) errEl.style.display = 'none';
    const username = document.getElementById('reg_username').value.trim();
    const password = document.getElementById('reg_password').value.trim();
    const name = document.getElementById('reg_name').value.trim();
    if (!username || !password || !name) return showRegError('يرجى ملء جميع الحقول.');
    try {
        const res = await fetch('/student/register', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password, name })
        });
        let data = null;
        try { data = await res.json(); } catch(e) { data = null; }
        if (data && data.status === 'success') { showToast('تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.', 'success', 5000); showLoginForm(); }
        else showRegError((data && data.message) || 'تعذر إنشاء الحساب.');
    } catch(e) { showRegError('خطأ في الاتصال.'); }
}

let pendingLogoutTimer = null;
async function logoutStudent(btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — النافذة كانت تُبتلع فلا يظهر تأكيد ولا يتم الخروج
    if (btn && !btn.dataset.armed) {
        btn.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i> تأكيد تسجيل الخروج؟';
        btn.dataset.armed = '1';
        clearTimeout(pendingLogoutTimer);
        pendingLogoutTimer = setTimeout(() => { btn.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i> تسجيل الخروج'; delete btn.dataset.armed; }, 15000); // 15 ثانية بدل 6 — نفس السبب
        return;
    }
    clearTimeout(pendingLogoutTimer);
    if (btn) delete btn.dataset.armed;
    try {
        const res = await fetch('/student/logout', { method: 'POST' });
        if (res.ok) { sessionStorage.clear(); location.href = '/'; }
    } catch(e) { showToast('خطأ بالاتصال', 'error'); }
}

function showRegisterForm() { document.getElementById('loginForm').style.display='none'; document.getElementById('registerForm').style.display='block'; }
function showLoginForm() { document.getElementById('loginForm').style.display='block'; document.getElementById('registerForm').style.display='none'; }

// 6. لوحة التحكم للمشرفين
function openAdminDashboard() {
    if (IS_ADMIN || IS_ASSISTANT || IS_SUPERVISOR || IS_STORE_MANAGER) {
        togglePopup('adminBox');
        if (IS_ADMIN) { switchAdminTab('review', null); loadReviewQueue(); }
        else if (IS_STORE_MANAGER) { switchAdminTab('my_stores', null); }
        else { switchAdminTab('content', null); }
    } else {
        togglePopup('loginBox');
    }
}

function switchAdminTab(tab, evt) {
    document.querySelectorAll('#adminBox .admin-tab-btn').forEach(b => { b.style.color=''; b.style.borderColor=''; });
    if(evt && evt.currentTarget) { evt.currentTarget.style.color='var(--primary)'; evt.currentTarget.style.borderColor='var(--primary)'; }
    ['qa', 'content', 'quiz_import', 'review', 'updates', 'supervisors', 'subjects', 'opinions', 'stores', 'my_stores', 'accounts', 'vip'].forEach(t => {
        const el = document.getElementById('adminTab_' + t);
        if(el) el.style.display = (t === tab) ? 'block' : 'none';
    });
    if(tab === 'qa') loadAdminQuestions();
    if(tab === 'content') { loadCustomContentList(); loadCollegeOptions(); loadSubjectOptions(); }
    if(tab === 'quiz_import') { loadImportSubjectOptions(); loadQuizQuestionsFilter(); loadQuizQuestions(); }
    if(tab === 'review' && IS_ADMIN) loadReviewQueue();
    if(tab === 'supervisors' && IS_ADMIN) loadSupervisorsTab();
    if(tab === 'subjects') loadSubjectsTab();
    if(tab === 'opinions' && IS_ADMIN) loadDoctorOpinions();
    if(tab === 'stores' && IS_ADMIN) loadStoresTab();
    if(tab === 'my_stores' && IS_STORE_MANAGER) loadMyStoresTab();
    if(tab === 'accounts' && IS_ADMIN) loadAccountsTab();
    if(tab === 'vip' && IS_ADMIN) loadVipTab();
}

// ==========================================
// نظام VIP — حارس الخدمات + نافذة الدفع
// ==========================================
const VIP_SERVICE_NAMES = { calculator: 'حاسبة المعدل', bot: 'المساعد الذكي', planner: 'الخطة الدراسية', simulator: 'المختبر', guide: 'دليل الطالب' };

function isVipServiceLocked(key) {
    if (!VIP_CLOSED_SERVICES || !VIP_CLOSED_SERVICES.includes(key)) return false;
    if (IS_ADMIN || IS_ASSISTANT) return false;
    return !(MY_VIP_SERVICES || []).includes(key);
}

function showVipPayPopup(title) {
    const t = document.getElementById('vipPayTarget');
    if (t) t.textContent = title ? '«' + title + '»' : '';
    const btn = document.getElementById('vipPayWhatsBtn');
    if (btn) btn.href = 'https://wa.me/967774485611?text=' + encodeURIComponent('أريد تفعيل ' + (title || ''));
    togglePopup('vipPayBox');
}

function guardVipService(key, name, evt) {
    if (isVipServiceLocked(key)) { if (evt) evt.preventDefault(); showVipPayPopup(name); return false; }
    return true;
}

function guardVipPopup(key, name, boxId) {
    if (isVipServiceLocked(key)) { showVipPayPopup(name); return; }
    togglePopup(boxId);
}

function refreshVipBadges() {
    document.querySelectorAll('[data-vip-badge]').forEach(el => {
        el.style.display = isVipServiceLocked(el.dataset.vipBadge) ? 'inline-flex' : 'none';
    });
}

// ==========================================
// إدارة الحسابات (المشرف الأعلى فقط)
// ==========================================
const ACCOUNT_ROLE_LABELS = { student: 'طالب', assistant: 'مساعد', admin: 'مشرف أعلى', college_supervisor: 'مشرف كلية', specialization_supervisor: 'مشرف تخصص', store_manager: 'مدير متجر' };
let cachedAccounts = [];
let pendingBanId = null, pendingBanTimer = null;
let pendingDeleteAccountId = null, pendingDeleteAccountTimer = null;

function showAccountsError(msg) {
    showToast(msg, 'error', 5000);
    const m = document.getElementById('accountsMsg');
    if (m) { m.textContent = msg; m.style.display = 'block'; }
}

async function loadAccountsTab() {
    const c = document.getElementById('accountsList'); if (!c) return;
    const q = (document.getElementById('accounts_search') || {}).value || '';
    c.innerHTML = elegantLoaderMiniHTML('جارٍ التحميل...');
    try {
        const res = await fetch('/admin/accounts?q=' + encodeURIComponent(q));
        cachedAccounts = await res.json() || [];
        if (!cachedAccounts.length) { c.innerHTML = '<div style="text-align:center; padding:15px; color:var(--text-muted);">لا توجد حسابات مطابقة.</div>'; return; }
        c.innerHTML = cachedAccounts.map(accountCardHtml).join('');
    } catch (e) {
        c.innerHTML = '<div style="text-align:center; padding:15px; color:var(--danger);">خطأ في تحميل الحسابات.</div>';
    }
}

function accountCardHtml(a) {
    const isSelf = a.id === STUDENT_ID;
    const isRoot = a.username === 'a0mr1';
    const statusBadge = a.is_active ? '<span class="status-badge status-approved">نشط</span>' : '<span class="status-badge status-rejected">محظور</span>';
    return `
    <div style="background:var(--bg-body); border-radius:12px; padding:15px; border:1px solid var(--border); margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px;">
            <div>
                <div style="font-weight:900;">${escapeText(a.name)} <span style="color:var(--text-muted); font-weight:700;">@${escapeText(a.username)}</span> ${statusBadge}</div>
                <div style="font-size:0.85rem; color:var(--text-muted); margin-top:4px;">${ACCOUNT_ROLE_LABELS[a.role] || escapeText(a.role)} · ⭐ ${a.xp || 0} XP · المستوى ${a.level || 1} · سُجّل ${escapeText(a.created_at || '')}</div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button onclick="toggleResetPasswordForm(${a.id})" style="background:var(--primary); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;"><i class="fa-solid fa-key"></i> كلمة سر جديدة</button>
                ${(!isSelf) ? `<button onclick="toggleAccountBan(${a.id}, this)" style="background:${a.is_active ? 'var(--warning)' : 'var(--accent)'}; color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;"><i class="fa-solid fa-ban"></i> ${a.is_active ? 'حظر' : 'فك الحظر'}</button>` : ''}
                ${(!isSelf && !isRoot) ? `<button onclick="deleteAccount(${a.id}, this)" style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;"><i class="fa-solid fa-trash"></i> حذف</button>` : ''}
            </div>
        </div>
        <div id="reset_pw_${a.id}" style="display:none; margin-top:12px; background:var(--bg-card); border:1px solid var(--border); border-radius:10px; padding:12px;">
            <div style="font-weight:800; font-size:0.9rem; margin-bottom:8px;">تعيين كلمة سر جديدة لـ @${escapeText(a.username)} — كلمة السر الحالية لا تُعرض لأنها مشفّرة</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <input type="password" id="reset_pw_new_${a.id}" placeholder="كلمة السر الجديدة" class="qa-input-field" style="flex:1; margin-bottom:0; min-width:160px;" autocomplete="new-password">
                <input type="password" id="reset_pw_confirm_${a.id}" placeholder="تأكيد كلمة السر" class="qa-input-field" style="flex:1; margin-bottom:0; min-width:160px;" autocomplete="new-password">
                <button onclick="submitResetPassword(${a.id})" class="btn-calc-action" style="background:var(--accent); flex:0 0 auto; padding:8px 14px;">حفظ</button>
            </div>
        </div>
    </div>`;
}

function toggleResetPasswordForm(id) {
    const box = document.getElementById('reset_pw_' + id);
    if (!box) return;
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
}

async function submitResetPassword(id) {
    const np = document.getElementById('reset_pw_new_' + id);
    const cp = document.getElementById('reset_pw_confirm_' + id);
    if (!np || !np.value || np.value.length < 4) { showAccountsError('كلمة المرور الجديدة قصيرة جداً (4 أحرف على الأقل)'); return; }
    if (np.value !== cp.value) { showAccountsError('تأكيد كلمة المرور غير مطابق'); return; }
    try {
        const res = await fetch('/admin/reset-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ student_id: id, new_password: np.value }) });
        const data = await res.json();
        if (data.status === 'success') {
            showToast(data.message, 'success', 5000);
            np.value = ''; cp.value = '';
            const box = document.getElementById('reset_pw_' + id); if (box) box.style.display = 'none';
        } else showAccountsError(data.message || 'تعذر إعادة تعيين كلمة السر.');
    } catch (e) { showAccountsError('خطأ أثناء إعادة تعيين كلمة السر.'); }
}

function disarmAccountBan() {
    pendingBanId = null; clearTimeout(pendingBanTimer);
    document.querySelectorAll('#accountsList button[data-armed-ban="1"]').forEach(b => { b.innerHTML = b.dataset.origLabel || 'حظر'; delete b.dataset.armedBan; delete b.dataset.origLabel; });
}

async function toggleAccountBan(id, btn) {
    const m0 = document.getElementById('accountsMsg'); if (m0) m0.style.display = 'none';
    if (String(pendingBanId) !== String(id)) {
        disarmAccountBan();
        pendingBanId = id;
        const acc = cachedAccounts.find(x => String(x.id) === String(id));
        if (btn) { btn.dataset.origLabel = btn.innerHTML; btn.innerHTML = (acc && !acc.is_active) ? 'تأكيد فك الحظر؟' : 'تأكيد الحظر؟'; btn.dataset.armedBan = '1'; }
        pendingBanTimer = setTimeout(disarmAccountBan, 15000);
        return;
    }
    disarmAccountBan();
    try {
        const res = await fetch('/admin/ban-user', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ student_id: id }) });
        const data = await res.json();
        if (data.status === 'success') { showToast(data.message, 'success', 5000); loadAccountsTab(); }
        else showAccountsError(data.message || 'تعذر تبديل الحظر.');
    } catch (e) { showAccountsError('خطأ أثناء تبديل الحظر.'); }
}

function disarmAccountDelete() {
    pendingDeleteAccountId = null; clearTimeout(pendingDeleteAccountTimer);
    document.querySelectorAll('#accountsList button[data-armed-del="1"]').forEach(b => { b.innerHTML = '<i class="fa-solid fa-trash"></i> حذف'; delete b.dataset.armedDel; });
}

async function deleteAccount(id, btn) {
    const m0 = document.getElementById('accountsMsg'); if (m0) m0.style.display = 'none';
    if (String(pendingDeleteAccountId) !== String(id)) {
        disarmAccountDelete();
        pendingDeleteAccountId = id;
        if (btn) { btn.innerHTML = 'تأكيد الحذف؟'; btn.dataset.armedDel = '1'; }
        pendingDeleteAccountTimer = setTimeout(disarmAccountDelete, 15000);
        return;
    }
    disarmAccountDelete();
    try {
        const res = await fetch('/admin/delete-user', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ student_id: id }) });
        const data = await res.json();
        if (data.status === 'success') { showToast(data.message, 'success', 5000); loadAccountsTab(); }
        else showAccountsError(data.message || 'تعذر حذف الحساب.');
    } catch (e) { showAccountsError('خطأ أثناء حذف الحساب.'); }
}

// ==========================================
// قسم VIP في لوحة الإدارة
// ==========================================
let vipSelectedUser = null;
let pendingVipRevokeId = null, pendingVipRevokeTimer = null;

function loadVipTab() {
    loadVipServices();
    loadAllVipGrants();
    onVipScopeTypeChange();
}

async function onVipScopeTypeChange() {
    const typeEl = document.getElementById('vip_scope_type');
    const sel = document.getElementById('vip_scope_key');
    if (!typeEl || !sel) return;
    const type = typeEl.value;
    sel.innerHTML = '<option value="">جاري التحميل...</option>';
    try {
        if (type === 'subject') {
            const res = await fetch('/admin/subjects'); const list = await res.json();
            sel.innerHTML = (list || []).map(s => `<option value="${s.id}">${escapeText(s.name)} — ${escapeText(s.college || '')} · ${escapeText(s.year || '')} · ${escapeText(s.term || '')}</option>`).join('') || '<option value="">لا توجد مواد</option>';
        } else if (type === 'content') {
            const res = await fetch('/admin/vip-content'); const list = await res.json();
            sel.innerHTML = (list || []).map(l => `<option value="${l.id}">${escapeText(l.title)} — ${escapeText(l.subject_name)} (${escapeText(l.chapter_name)})</option>`).join('') || '<option value="">لا يوجد محتوى VIP بعد — علّم محتوى كـ VIP أولاً من إدارة المحتوى</option>';
        } else {
            sel.innerHTML = Object.entries(VIP_SERVICE_NAMES).map(([k, v]) => `<option value="${k}">${escapeText(v)}</option>`).join('');
        }
    } catch (e) {
        sel.innerHTML = '<option value="">خطأ في التحميل</option>';
    }
}

async function searchVipUser() {
    const qEl = document.getElementById('vip_search');
    const q = qEl ? qEl.value.trim() : '';
    const card = document.getElementById('vipUserCard');
    const form = document.getElementById('vipGrantForm');
    if (!q) { showToast('اكتب اسم المستخدم أولاً', 'error'); return; }
    if (card) card.innerHTML = '<div style="text-align:center;"><i class="fa-solid fa-circle-notch fa-spin"></i> جاري البحث...</div>';
    try {
        const res = await fetch('/admin/accounts?q=' + encodeURIComponent(q));
        const list = await res.json() || [];
        const u = list.find(x => x.username.toLowerCase() === q.toLowerCase()) || list[0];
        if (!u) { if (card) card.innerHTML = '<div style="color:var(--danger); font-weight:700;">لا يوجد مستخدم بهذا الاسم.</div>'; if (form) form.style.display = 'none'; vipSelectedUser = null; return; }
        vipSelectedUser = u;
        if (form) form.style.display = 'block';
        await renderVipUserGrants(u);
    } catch (e) {
        if (card) card.innerHTML = '<div style="color:var(--danger); font-weight:700;">خطأ في البحث.</div>';
    }
}

function vipGrantRowHtml(g) {
    const label = g.scope_type === 'subject' ? 'مادة' : g.scope_type === 'content' ? 'محتوى' : 'خدمة';
    const exp = g.is_active ? (g.is_forever ? 'أبدي' : 'حتى ' + (g.expires_at || '')) : 'منتهية';
    return `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:8px 0; border-bottom:1px solid var(--border); font-size:0.9rem;">
        <span><b>${label}:</b> ${escapeText(g.scope_label)} · ${exp}${g.is_active ? '' : ' <span class="status-badge status-rejected">منتهية</span>'}</span>
        <button onclick="revokeVipGrant(${g.id}, this)" style="background:var(--danger); color:white; border:none; padding:5px 10px; border-radius:8px; cursor:pointer;">إلغاء</button>
    </div>`;
}

async function renderVipUserGrants(u) {
    const card = document.getElementById('vipUserCard');
    if (!card) return;
    try {
        const res = await fetch('/admin/vip-grants?student_id=' + u.id);
        const grants = await res.json() || [];
        card.innerHTML = `
        <div style="background:var(--bg-body); border:1px solid var(--border); border-radius:12px; padding:14px;">
            <div style="font-weight:900;">${escapeText(u.name)} <span style="color:var(--text-muted);">@${escapeText(u.username)}</span> — ${ACCOUNT_ROLE_LABELS[u.role] || escapeText(u.role)}</div>
            <div style="margin-top:10px; font-weight:800; font-size:0.9rem;">منح VIP الحالية:</div>
            ${grants.length ? grants.map(vipGrantRowHtml).join('') : '<div style="color:var(--text-muted); font-size:0.9rem; margin-top:6px;">لا توجد منح بعد.</div>'}
        </div>`;
    } catch (e) {
        card.innerHTML = '<div style="color:var(--danger); font-weight:700;">خطأ في جلب المنح.</div>';
    }
}

async function submitVipGrant() {
    const msgEl = document.getElementById('vipGrantMsg');
    const showErr = (msg) => { showToast(msg, 'error', 5000); if (msgEl) { msgEl.textContent = msg; msgEl.style.display = 'block'; } };
    if (!vipSelectedUser) { showErr('ابحث عن مستخدم أولاً'); return; }
    const payload = { student_id: vipSelectedUser.id, scope_type: document.getElementById('vip_scope_type').value, scope_key: document.getElementById('vip_scope_key').value, duration: document.getElementById('vip_duration').value };
    if (payload.duration === 'days') payload.days = parseInt((document.getElementById('vip_days') || {}).value || '0', 10);
    if (!payload.scope_key) { showErr('اختر الهدف أولاً'); return; }
    try {
        const res = await fetch('/admin/vip-grant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json();
        if (data.status === 'success') {
            showToast(data.message, 'success', 5000);
            if (msgEl) msgEl.style.display = 'none';
            await renderVipUserGrants(vipSelectedUser);
            loadAllVipGrants();
        } else showErr(data.message || 'تعذر منح VIP.');
    } catch (e) { showErr('خطأ أثناء منح VIP.'); }
}

function disarmVipRevoke() {
    pendingVipRevokeId = null; clearTimeout(pendingVipRevokeTimer);
    document.querySelectorAll('#adminTab_vip button[data-armed-vip="1"]').forEach(b => { b.textContent = 'إلغاء'; delete b.dataset.armedVip; });
}

async function revokeVipGrant(id, btn) {
    const m0 = document.getElementById('vipRevokeMsg'); if (m0) m0.style.display = 'none';
    if (String(pendingVipRevokeId) !== String(id)) {
        disarmVipRevoke();
        pendingVipRevokeId = id;
        if (btn) { btn.textContent = 'تأكيد الإلغاء؟'; btn.dataset.armedVip = '1'; }
        pendingVipRevokeTimer = setTimeout(disarmVipRevoke, 15000);
        return;
    }
    disarmVipRevoke();
    try {
        const res = await fetch('/admin/vip-revoke', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ grant_id: id }) });
        const data = await res.json();
        if (data.status === 'success') {
            showToast(data.message, 'success', 5000);
            if (vipSelectedUser) renderVipUserGrants(vipSelectedUser);
            loadAllVipGrants();
        } else {
            const msg = data.message || 'تعذر إلغاء المنح.';
            showToast(msg, 'error', 5000);
            const m = document.getElementById('vipRevokeMsg'); if (m) { m.textContent = msg; m.style.display = 'block'; }
        }
    } catch (e) { showToast('خطأ أثناء إلغاء المنح.', 'error', 5000); }
}

async function loadVipServices() {
    const c = document.getElementById('vipServicesList'); if (!c) return;
    c.innerHTML = elegantLoaderMiniHTML('جارٍ التحميل...');
    try {
        const res = await fetch('/admin/vip-services');
        const states = await res.json() || {};
        c.innerHTML = Object.entries(VIP_SERVICE_NAMES).map(([key, name]) => {
            const on = !!states[key];
            return `<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 0; border-bottom:1px solid var(--border);">
                <span style="font-weight:800;">${escapeText(name)} ${on ? '<span class="vip-badge-inline"><i class="fa-solid fa-crown"></i> VIP</span>' : '<span class="status-badge status-approved">مجانية</span>'}</span>
                <button onclick="toggleVipService('${key}', ${!on})" style="background:${on ? 'var(--accent)' : 'var(--warning)'}; color:white; border:none; padding:6px 14px; border-radius:8px; cursor:pointer;">${on ? 'إيقاف الإغلاق (إرجاعها مجانية)' : 'إغلاق كـ VIP'}</button>
            </div>`;
        }).join('');
    } catch (e) {
        c.innerHTML = '<div style="color:var(--danger); font-weight:700;">خطأ في تحميل الخدمات.</div>';
    }
}

async function toggleVipService(key, isVip) {
    const msgEl = document.getElementById('vipServiceMsg');
    try {
        const res = await fetch('/admin/vip-service', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ service_key: key, is_vip: isVip }) });
        const data = await res.json();
        if (data.status === 'success') {
            showToast(data.message, 'success', 5000);
            if (isVip) { if (!VIP_CLOSED_SERVICES.includes(key)) VIP_CLOSED_SERVICES.push(key); }
            else { const ix = VIP_CLOSED_SERVICES.indexOf(key); if (ix >= 0) VIP_CLOSED_SERVICES.splice(ix, 1); }
            refreshVipBadges();
            loadVipServices();
        } else {
            const msg = data.message || 'تعذر تحديث الخدمة.';
            showToast(msg, 'error', 5000);
            if (msgEl) { msgEl.textContent = msg; msgEl.style.display = 'block'; }
        }
    } catch (e) { showToast('خطأ أثناء تحديث الخدمة.', 'error', 5000); }
}

async function loadAllVipGrants() {
    const c = document.getElementById('vipAllGrantsList'); if (!c) return;
    c.innerHTML = elegantLoaderMiniHTML('جارٍ التحميل...');
    try {
        const res = await fetch('/admin/vip-grants');
        const grants = await res.json() || [];
        const active = grants.filter(g => g.is_active);
        if (!active.length) { c.innerHTML = '<div style="text-align:center; padding:15px; color:var(--text-muted);">لا توجد منح نشطة.</div>'; return; }
        c.innerHTML = active.map(g => `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:10px 0; border-bottom:1px solid var(--border); font-size:0.9rem;">
            <span><b>${escapeText(g.student_name || '')}</b> <span style="color:var(--text-muted);">@${escapeText(g.student_username || '')}</span> — ${g.scope_type === 'subject' ? 'مادة' : g.scope_type === 'content' ? 'محتوى' : 'خدمة'}: ${escapeText(g.scope_label)} · ${g.is_forever ? 'أبدي' : 'حتى ' + (g.expires_at || '')}</span>
            <button onclick="revokeVipGrant(${g.id}, this)" style="background:var(--danger); color:white; border:none; padding:5px 10px; border-radius:8px; cursor:pointer;">إلغاء</button>
        </div>`).join('');
    } catch (e) {
        c.innerHTML = '<div style="color:var(--danger); font-weight:700;">خطأ في تحميل المنح.</div>';
    }
}

// ==========================================
// الملف الشخصي — تعديل بياناتي
// ==========================================
// جولة 5.3: قلم التعديل بجانب اسم المستخدم يكشف قسم التعديل أسفل النافذة (تعديل جزئي — الاسم فقط يكفي)
function revealProfileEdit(forceOpen) {
    var sec = document.getElementById('profileEditSection');
    if (!sec) return;
    var hidden = forceOpen === true || sec.style.display === 'none';
    sec.style.display = hidden ? 'block' : 'none';
    if (hidden) {
        var nameEl = document.getElementById('edit_profile_name');
        var userEl = document.getElementById('edit_profile_username');
        if (nameEl && !nameEl.value) { var pn = document.getElementById('profileName'); if (pn) nameEl.value = pn.textContent.trim(); }
        if (userEl && !userEl.value) { var pu = document.getElementById('profileUsername'); if (pu) userEl.value = pu.textContent.trim().replace(/^@/, ''); }
        sec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        if (nameEl) nameEl.focus();
    }
}

async function submitProfileUpdate() {
    const msgEl = document.getElementById('profileEditMsg');
    const saveBtn = document.getElementById('profileSaveBtn');
    // جولة 5.4: رسالة ثابتة داخل القسم (نجاحاً كانت أم خطأ) + توست — لا يعتمد على التوست وحده.
    const showMsg = (msg, ok) => {
        showToast(msg, ok ? 'success' : 'error', 5000);
        if (msgEl) { msgEl.textContent = msg; msgEl.style.display = 'block'; msgEl.style.color = ok ? 'var(--accent)' : 'var(--danger)'; }
    };
    const showErr = (msg) => showMsg(msg, false);
    const payload = {
        name: (document.getElementById('edit_profile_name') || {}).value ? document.getElementById('edit_profile_name').value.trim() : '',
        username: (document.getElementById('edit_profile_username') || {}).value ? document.getElementById('edit_profile_username').value.trim() : '',
        current_password: (document.getElementById('edit_profile_current_pw') || {}).value || '',
        new_password: (document.getElementById('edit_profile_new_pw') || {}).value || '',
        confirm_password: (document.getElementById('edit_profile_confirm_pw') || {}).value || ''
    };
    if (!payload.name && !payload.username && !payload.new_password) { showErr('لا يوجد شيء لتحديثه'); return; }
    // جولة 5.4: حالة «لا تغيير» — الاسم واليوزر كما هما ولا كلمة سر جديدة: تأكيد واضح بلا طلب.
    var _curName = ((document.getElementById('profileName') || {}).textContent || '').trim();
    var _curUser = ((document.getElementById('profileUsername') || {}).textContent || '').trim().replace(/^@/, '');
    if (!payload.new_password && _curName && payload.name === _curName && payload.username === _curUser) {
        showMsg('لا توجد تغييرات للحفظ', true);
        return;
    }
    var _origLabel = saveBtn ? saveBtn.innerHTML : '';
    try {
        // مؤشر حفظ فوري أثناء الطلب (الخادم بطيء 8–12 ثانية).
        if (saveBtn) { saveBtn.disabled = true; saveBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> جارٍ الحفظ...'; }
        if (msgEl) { msgEl.textContent = 'جارٍ حفظ بياناتك...'; msgEl.style.display = 'block'; msgEl.style.color = 'var(--text-muted)'; }
        const res = await fetch('/api/profile/update', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json();
        if (data.status === 'success') {
            showMsg(data.message || 'تم حفظ بياناتك بنجاح', true);
            ['edit_profile_current_pw', 'edit_profile_new_pw', 'edit_profile_confirm_pw'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
            loadProfile();
        } else showErr(data.message || 'تعذر تحديث البيانات.');
    } catch (e) { showErr('خطأ أثناء تحديث البيانات.'); }
    finally { if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = _origLabel; } }
}

async function loadCustomContentList() {
    const c = document.getElementById('adminCustomContentList'); if(!c) return;
    c.innerHTML = elegantLoaderMiniHTML('جارٍ التحميل...');
    try {
        const res = await fetch('/admin/custom-content'); const list = await res.json();
        window.cachedCustomList = list || [];
        applyContentFilters();
    } catch(e) { c.innerHTML="خطأ في تحميل القائمة."; }
}

function renderCustomContentList(list) {
    const c = document.getElementById('adminCustomContentList'); if(!c) return;
    if(!list || list.length===0) { c.innerHTML = `<div style="text-align:center; padding:20px;">لا يوجد محتوى مطابق للفلاتر.</div>`; return; }
    c.innerHTML = list.map(item => {
            let statusBadge = '';
            if(item.status==='approved') statusBadge = '<span class="status-badge status-approved">معتمد</span>';
            else if(item.status==='pending_review') statusBadge = '<span class="status-badge status-pending">قيد المراجعة</span>';
            else if(item.status==='rejected') statusBadge = '<span class="status-badge status-rejected">مرفوض</span>';

            return `
            <div style="background:var(--bg-body); border-radius:12px; padding:15px; border:1px solid var(--border); margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                <div>
                    <div style="font-weight:bold;">${escapeText(item.title)} ${statusBadge}${item.is_vip ? ' <span class="vip-badge-inline"><i class="fa-solid fa-crown"></i> VIP</span>' : ''}</div>
                    <div style="font-size:0.85rem; color:var(--text-muted);"><i class="fa-solid fa-folder-open"></i> ${item.college ? escapeText(item.college) + ' · ' : ''}${escapeText(item.subject_name)} (${escapeText(item.chapter_name)})</div>
                </div>
                <div style="display:flex; gap:8px;">
                    <button onclick="editCustomContentForm(${item.id})" style="background:var(--primary); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;"><i class="fa-solid fa-pen"></i></button>
                    ${(IS_ADMIN || IS_SUPERVISOR) ? `<button onclick="deleteAdminContent(${item.id}, this)" style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>` : ''}
                </div>
            </div>`;
        }).join('');
}

function editCustomContentForm(id) {
    const i = window.cachedCustomList.find(c => c.id === id); if(!i) return;
    document.getElementById('edit_content_id').value = i.id;
    const _yEl = document.getElementById('add_year'); const _tEl = document.getElementById('add_term');
    _ensureSelectOption(_yEl, i.year); if (_yEl) _yEl.value = i.year;
    _ensureSelectOption(_tEl, i.term); if (_tEl) _tEl.value = i.term;
    const _colSel = document.getElementById('add_college');
    if (_colSel && i.college && ![..._colSel.options].some(o => o.value === i.college)) { const _o = document.createElement('option'); _o.value = i.college; _o.textContent = i.college; _colSel.appendChild(_o); }
    if (_colSel) _colSel.value = i.college || '';
    const _subSel = document.getElementById('add_subject_id');
    if (_subSel) {
        if (i.subject_id && ![..._subSel.options].some(o => o.value === String(i.subject_id))) { const _o = document.createElement('option'); _o.value = i.subject_id; _o.textContent = i.subject_name + ' · ' + (i.college || '') + ' · ' + i.year + ' · ' + i.term; _o.dataset.college = i.college || ''; _o.dataset.year = i.year; _o.dataset.term = i.term; _o.dataset.name = i.subject_name; _subSel.appendChild(_o); }
        if (i.subject_id) _subSel.value = String(i.subject_id);
    }
    document.getElementById('add_chapter').value = i.chapter_name;
    document.getElementById('add_type').value = i.content_type; document.getElementById('add_title').value = i.title;
    document.getElementById('add_url').value = i.url; document.getElementById('add_download').value = i.download_url; document.getElementById('add_notes').value = i.notes;
    const _vipEl = document.getElementById('add_is_vip'); if (_vipEl) _vipEl.checked = !!i.is_vip;
    document.getElementById('btn_save_content').innerHTML = `<i class="fa-solid fa-floppy-disk"></i> تحديث`;
    document.getElementById('btn_cancel_edit').style.display = "flex";
    onSubjectSelect();
}

function resetContentForm() {
    const _colSel = document.getElementById('add_college');
    if (_colSel && _colSel.options.length) _colSel.value = _colSel.options[0].value;
    const _subSel = document.getElementById('add_subject_id');
    if (_subSel) {
        if (USER_ROLE === 'specialization_supervisor' && cachedSubjects.length === 1) _subSel.value = String(cachedSubjects[0].id);
        else _subSel.value = '';
    }
    document.getElementById('edit_content_id').value = ''; document.getElementById('add_chapter').value = '';
    document.getElementById('add_title').value = ''; document.getElementById('add_url').value = ''; document.getElementById('add_download').value = ''; document.getElementById('add_notes').value = '';
    const _vipEl2 = document.getElementById('add_is_vip'); if (_vipEl2) _vipEl2.checked = false;
    document.getElementById('btn_save_content').innerHTML = `<i class="fa-solid fa-cloud-arrow-up"></i> حفظ`;
    document.getElementById('btn_cancel_edit').style.display = "none";
    onSubjectSelect();
}

async function submitNewContent() {
    const editId = document.getElementById('edit_content_id').value;
    const formMsg = document.getElementById('contentFormMsg');
    const showFormError = (msg) => { showToast(msg, 'error', 5000); if (formMsg) { formMsg.textContent = msg; formMsg.style.display = 'block'; } };
    const payload = {
        year: document.getElementById('add_year').value, term: document.getElementById('add_term').value,
        subject_id: document.getElementById('add_subject_id') ? document.getElementById('add_subject_id').value : '', chapter_name: document.getElementById('add_chapter').value,
        college: document.getElementById('add_college') ? document.getElementById('add_college').value : '',
        content_type: document.getElementById('add_type').value, title: document.getElementById('add_title').value,
        url: document.getElementById('add_url').value, download_url: document.getElementById('add_download').value, notes: document.getElementById('add_notes').value,
        is_vip: document.getElementById('add_is_vip') ? document.getElementById('add_is_vip').checked : false
    };
    try {
        const url = editId ? `/admin/edit-content/${editId}` : '/admin/add-content';
        const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json();
        if (data.status === 'success') { if (formMsg) { formMsg.textContent = ''; formMsg.style.display = 'none'; } showToast(data.message, 'success'); resetContentForm(); loadCustomContentList(); }
        else showFormError(data.message || 'تعذر حفظ المحتوى.');
    } catch(e) { showFormError('خطأ أثناء حفظ المحتوى. تحقق من الاتصال وحاول مجدداً.'); }
}

let pendingContentDeleteId = null;
let pendingContentDeleteTimer = null;
function disarmContentDelete() {
    pendingContentDeleteId = null;
    clearTimeout(pendingContentDeleteTimer);
    document.querySelectorAll('#adminCustomContentList button[data-armed="1"]').forEach(b => { b.innerHTML = '<i class="fa-solid fa-trash"></i>'; delete b.dataset.armed; });
}
async function deleteAdminContent(id, btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — النافذة كانت تُبتلع فلا يظهر تأكيد ولا يتم الحذف
    const cdm0 = document.getElementById('contentDeleteMsg'); if (cdm0) cdm0.style.display = 'none';
    if (String(pendingContentDeleteId) !== String(id)) {
        disarmContentDelete();
        pendingContentDeleteId = id;
        if (btn) { btn.innerHTML = 'تأكيد الحذف؟'; btn.dataset.armed = '1'; }
        pendingContentDeleteTimer = setTimeout(disarmContentDelete, 6000);
        return;
    }
    disarmContentDelete();
    try {
        const res = await fetch(`/admin/delete-content/${id}`, { method: 'POST' });
        const data = await res.json().catch(() => ({}));
        if (data.status === 'success') { showToast('تم حذف المحتوى بنجاح', 'success', 5000); loadCustomContentList(); }
        else { const msg = data.message || 'تعذر حذف المحتوى.'; showToast(msg, 'error', 5000); const cdm = document.getElementById('contentDeleteMsg'); if (cdm) { cdm.textContent = msg; cdm.style.display = 'block'; } }
    } catch(e) { const msg = 'خطأ أثناء حذف المحتوى.'; showToast(msg, 'error', 5000); const cdm = document.getElementById('contentDeleteMsg'); if (cdm) { cdm.textContent = msg; cdm.style.display = 'block'; } }
}

// 6b-1. التتابع كلية ← سنة ← ترم في إدارة المحتوى — القوائم تُبنى من المواد
// الموجودة (cachedSubjects) فتتحدث تلقائياً عند إضافة مادة أو إعادة تسميتها
// أو حذفها، دون إعادة تحميل الصفحة. لا نص حر للسنة/الترم في هذا القسم.
// ترتيب رقمي ثابت + تطبيع عرض السنة: الترتيب الأبجدي يعرض 1، 3، 2،
// والسنة المخزنة بإملاء خاطئ «السنة الاولئ» تُعرض «السنة الأولى».
// (خرائط الترتيب ودوال الفرز معرّفة أعلى بجانب عارضات المنتقي cascade*).
function _cascadeYears(college) {
    const years = [];
    (cachedSubjects || []).forEach(s => {
        if (college && s.college !== college) return;
        const y = fixYearNameJS(s.year);
        if (y && !years.includes(y)) years.push(y);
    });
    return _sortYearsJS(years);
}
function _cascadeTerms(college, year) {
    const terms = [];
    (cachedSubjects || []).forEach(s => {
        if (college && s.college !== college) return;
        if (year && fixYearNameJS(s.year) !== fixYearNameJS(year)) return;
        if (!terms.includes(s.term)) terms.push(s.term);
    });
    return _sortTermsJS(terms);
}
function _filteredSubjects(college, year, term) {
    return (cachedSubjects || []).filter(s =>
        (!college || s.college === college) &&
        (!year || fixYearNameJS(s.year) === fixYearNameJS(year)) &&
        (!term || s.term === term));
}
function _fillSelectOptions(sel, values, allLabel) {
    if (!sel) return;
    const prev = sel.value;
    sel.replaceChildren();
    const all = document.createElement('option'); all.value = ''; all.textContent = allLabel; sel.appendChild(all);
    values.forEach(v => { const o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o); });
    if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
}
function _ensureSelectOption(sel, value) {
    if (!sel || !value) return;
    if (![...sel.options].some(o => o.value === value)) { const o = document.createElement('option'); o.value = value; o.textContent = value; sel.appendChild(o); }
}
function _specSingleSubject() {
    return (USER_ROLE === 'specialization_supervisor' && cachedSubjects.length === 1) ? cachedSubjects[0] : null;
}
function populateContentFormCascade() {
    const colSel = document.getElementById('add_college');
    const yearSel = document.getElementById('add_year');
    const termSel = document.getElementById('add_term');
    const subSel = document.getElementById('add_subject_id');
    if (!yearSel || !termSel) return;
    const spec = _specSingleSubject();
    const college = spec ? spec.college : (colSel ? colSel.value : '');
    // مادة مختارة حالياً: السنة/الترم من المادة نفسها وتُعطَّلان
    const chosen = (subSel && subSel.value) ? ((cachedSubjects || []).find(s => String(s.id) === String(subSel.value)) || null) : null;
    if (chosen) {
        _ensureSelectOption(yearSel, chosen.year);
        _ensureSelectOption(termSel, chosen.term);
        yearSel.value = chosen.year; termSel.value = chosen.term;
        yearSel.disabled = true; termSel.disabled = true;
        return;
    }
    _fillSelectOptions(yearSel, spec ? [spec.year] : _cascadeYears(college || null), '— السنة —');
    const year = spec ? spec.year : yearSel.value;
    _fillSelectOptions(termSel, spec ? [spec.term] : _cascadeTerms(college || null, year || null), '— الترم —');
    const term = spec ? spec.term : termSel.value;
    if (spec) {
        yearSel.value = spec.year; termSel.value = spec.term;
        yearSel.disabled = true; termSel.disabled = true;
    } else {
        yearSel.disabled = false; termSel.disabled = false;
    }
    if (subSel && !subSel.disabled) {
        fillSubjectSelect(subSel, _filteredSubjects(college || null, year || null, term || null), '— اختر المادة —');
    }
}
function onContentCollegeChange() { populateContentFormCascade(); }
function onContentYearChange() { populateContentFormCascade(); }
function onContentTermChange() { populateContentFormCascade(); }

function populateContentFilters() {
    const colF = document.getElementById('content_filter_college');
    const yearF = document.getElementById('content_filter_year');
    const termF = document.getElementById('content_filter_term');
    if (!colF || !yearF || !termF) return;
    const spec = _specSingleSubject();
    if (spec) {
        _fillSelectOptions(colF, [spec.college], 'الكلية'); colF.value = spec.college; colF.disabled = true;
        _fillSelectOptions(yearF, [spec.year], 'السنة'); yearF.value = spec.year; yearF.disabled = true;
        _fillSelectOptions(termF, [spec.term], 'الترم'); termF.value = spec.term; termF.disabled = true;
        applyContentFilters();
        return;
    }
    const colleges = [];
    (cachedSubjects || []).forEach(s => { if (!colleges.includes(s.college)) colleges.push(s.college); });
    if (IS_SUPERVISOR && SUPERVISOR_COLLEGE) {
        _fillSelectOptions(colF, [SUPERVISOR_COLLEGE], 'الكلية'); colF.value = SUPERVISOR_COLLEGE; colF.disabled = true;
    } else {
        _fillSelectOptions(colF, colleges, 'كل الكليات'); colF.disabled = false;
    }
    const college = colF.value || null;
    _fillSelectOptions(yearF, _cascadeYears(college), 'كل السنوات'); yearF.disabled = false;
    const year = yearF.value || null;
    _fillSelectOptions(termF, _cascadeTerms(college, year), 'كل الفصول'); termF.disabled = false;
    applyContentFilters();
}
function onContentFilterChange() { populateContentFilters(); }
function applyContentFilters() {
    const list = window.cachedCustomList || [];
    const colF = document.getElementById('content_filter_college');
    const yearF = document.getElementById('content_filter_year');
    const termF = document.getElementById('content_filter_term');
    const college = colF ? colF.value : '';
    const year = yearF ? yearF.value : '';
    const term = termF ? termF.value : '';
    renderCustomContentList(list.filter(i =>
        (!college || i.college === college) &&
        (!year || i.year === year) &&
        (!term || i.term === term)));
}

async function loadReviewQueue() {
    const c = document.getElementById('reviewQueueList'); if(!c) return;
    const canApprove = IS_ADMIN;
    c.innerHTML = elegantLoaderMiniHTML('جارٍ جلب طابور المراجعة...');
    try {
        const res = await fetch('/admin/review-queue'); const data = await res.json();
        if(data.lessons.length===0 && data.quizzes.length===0) return c.innerHTML = `<div style="text-align:center; padding:20px; color:var(--accent);">لا توجد عناصر بانتظار المراجعة. كل شيء معتمد!</div>`;

        let html = '';
        data.lessons.forEach(l => {
            html += `<div style="background:var(--bg-body); border-radius:12px; padding:15px; border:1px solid var(--border); margin-bottom:10px;">
                <div style="font-weight:bold; color:var(--primary);"><i class="fa-solid fa-play"></i> محتوى: ${escapeText(l.title)}</div>
                <div style="font-size:0.85rem; color:var(--text-muted); margin-bottom:10px;">${escapeText(l.subject_name)} | ${escapeText(l.chapter_name)}</div>
                ${canApprove ? `<div style="display:flex; gap:10px;">
                    <button onclick="approveQueueItem('lesson', ${l.id}, 'approve')" style="background:var(--accent); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">اعتماد</button>
                    <button onclick="approveQueueItem('lesson', ${l.id}, 'reject')" style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">رفض</button>
                </div>` : '<div style="font-size:0.85rem; color:var(--text-muted);">الاعتماد من صلاحية المشرف الأعلى فقط.</div>'}
            </div>`;
        });
        data.quizzes.forEach(q => {
            html += `<div style="background:var(--bg-body); border-radius:12px; padding:15px; border:1px solid var(--border); margin-bottom:10px;">
                <div style="font-weight:bold; color:var(--warning);"><i class="fa-solid fa-question"></i> سؤال: ${escapeText(q.question_text.substring(0,50))}...</div>
                <div style="font-size:0.85rem; color:var(--text-muted); margin-bottom:10px;">${escapeText(q.subject_name)} | ${escapeText(q.chapter_name)}</div>
                ${canApprove ? `<div style="display:flex; gap:10px;">
                    <button onclick="approveQueueItem('quiz', ${q.id}, 'approve')" style="background:var(--accent); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">اعتماد</button>
                    <button onclick="approveQueueItem('quiz', ${q.id}, 'reject')" style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">رفض</button>
                </div>` : '<div style="font-size:0.85rem; color:var(--text-muted);">الاعتماد من صلاحية المشرف الأعلى فقط.</div>'}
            </div>`;
        });
        c.innerHTML = html;
    } catch(e) { c.innerHTML="خطأ في جلب المراجعات."; }
}

async function approveQueueItem(type, id, action) {
    try {
        const res = await fetch(`/admin/approve-content/${type}/${id}`, {
            method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({action})
        });
        if((await res.json()).status === 'success') { showToast('تم التحديث بنجاح', 'success'); loadReviewQueue(); }
    } catch(e) { showToast('خطأ في الاعتماد', 'error'); }
}

async function loadCollegeOptions() {
    const sel = document.getElementById('add_college');
    const supSel = document.getElementById('sup_college');
    const newSubSel = document.getElementById('new_subject_college');
    try {
        const res = await fetch('/admin/colleges');
        const list = await res.json();
        const names = (list || []).map(c => c.name);
        if (sel) {
            sel.replaceChildren();
            if (IS_SUPERVISOR && SUPERVISOR_COLLEGE) {
                const o = document.createElement('option'); o.value = SUPERVISOR_COLLEGE; o.textContent = SUPERVISOR_COLLEGE; sel.appendChild(o);
                sel.disabled = true;
            } else {
                names.forEach(n => { const o = document.createElement('option'); o.value = n; o.textContent = n; sel.appendChild(o); });
                sel.disabled = false;
            }
        }
        if (newSubSel) {
            newSubSel.replaceChildren();
            if (IS_SUPERVISOR && SUPERVISOR_COLLEGE) {
                const o = document.createElement('option'); o.value = SUPERVISOR_COLLEGE; o.textContent = SUPERVISOR_COLLEGE; newSubSel.appendChild(o);
                newSubSel.disabled = true;
            } else {
                names.forEach(n => { const o = document.createElement('option'); o.value = n; o.textContent = n; newSubSel.appendChild(o); });
                newSubSel.disabled = false;
            }
        }
        if (supSel) {
            supSel.replaceChildren();
            names.forEach(n => { const o = document.createElement('option'); o.value = n; o.textContent = n; supSel.appendChild(o); });
        }
    } catch(e) { /* تبقى القوائم فارغة عند فشل الجلب */ }
}

async function loadSupervisorsTab() {
    const cdm = document.getElementById('collegeDeleteMsg'); if (cdm) cdm.style.display = 'none';
    await loadCollegeOptions();
    const cl = document.getElementById('collegesList');
    if (cl) {
        try {
            const res = await fetch('/admin/colleges'); const list = await res.json();
            cl.innerHTML = (!list || list.length === 0) ? '<div style="text-align:center; padding:10px;">لا توجد كليات بعد.</div>' :
                list.map(c => `<div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid var(--border);"><span style="font-weight:800;">${escapeText(c.name)}</span><button data-id="${c.id}" data-name="${escapeText(c.name)}" class="college-delete-btn" style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">حذف</button></div>`).join('');
            cl.querySelectorAll('.college-delete-btn').forEach(b => b.addEventListener('click', () => removeCollege(b.dataset.id, b.dataset.name, b)));
        } catch(e) { cl.innerHTML = 'خطأ في تحميل الكليات.'; }
    }
    const sl = document.getElementById('supervisorsList');
    if (sl) {
        try {
            const res = await fetch('/admin/supervisors'); const list = await res.json();
            if (!list || list.length === 0) { sl.innerHTML = '<div style="text-align:center; padding:20px;">لا يوجد مشرفون بعد.</div>'; return; }
            sl.innerHTML = list.map(s => {
                const scope = s.role === 'college_supervisor' ? ('مشرف كلية · ' + (s.supervisor_college || '')) : ('مشرف تخصص · ' + (s.supervisor_college || '') + ' / ' + (s.supervisor_specialization || ''));
                return `<div style="background:var(--bg-body); border-radius:12px; padding:15px; border:1px solid var(--border); margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                    <div><div style="font-weight:bold;">${escapeText(s.name)} (@${escapeText(s.username)})</div>
                    <div style="font-size:0.85rem; color:var(--text-muted);">${escapeText(scope)}</div></div>
                    <button data-username="${escapeText(s.username)}" onclick="removeSupervisor(this.dataset.username, this)" style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">إزالة</button>
                </div>`;
            }).join('');
        } catch(e) { sl.innerHTML = 'خطأ في تحميل المشرفين.'; }
    }
}

async function submitNewCollege() {
    const name = document.getElementById('new_college_name').value.trim();
    if (!name) return showToast('يرجى إدخال اسم الكلية.', 'error', 5000);
    try {
        const res = await fetch('/admin/add-college', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
        const data = await res.json();
        if (data.status === 'success') { showToast(data.message, 'success'); document.getElementById('new_college_name').value = ''; loadSupervisorsTab(); }
        else showToast(data.message, 'error', 5000);
    } catch(e) { showToast('خطأ أثناء إضافة الكلية.', 'error', 5000); }
}

function toggleSupSpecialization() {
    const role = document.getElementById('sup_role').value;
    const show = role === 'specialization_supervisor';
    document.getElementById('sup_specialization').style.display = show ? 'block' : 'none';
    const subSel = document.getElementById('sup_subject_id');
    if (subSel) subSel.style.display = show ? 'block' : 'none';
    if (show) loadSupSubjectOptions();
}

async function submitNewSupervisor() {
    const payload = {
        username: document.getElementById('sup_username').value.trim(),
        role: document.getElementById('sup_role').value,
        college: document.getElementById('sup_college').value,
        specialization: document.getElementById('sup_specialization').value.trim(),
        subject_id: document.getElementById('sup_subject_id') ? document.getElementById('sup_subject_id').value : ''
    };
    const supMsg0 = document.getElementById('supervisorMsg');
    const showSupError = (msg) => { showToast(msg, 'error', 5000); if (supMsg0) { supMsg0.textContent = msg; supMsg0.style.display = 'block'; } };
    if (!payload.username) return showSupError('يرجى إدخال اسم المستخدم.');
    if (payload.role === 'specialization_supervisor' && !payload.specialization) return showSupError('يرجى إدخال التخصص أو اختيار المادة.');
    try {
        const res = await fetch('/admin/add-supervisor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json();
        const supMsg = document.getElementById('supervisorMsg');
        if (data.status === 'success') { if (supMsg) { supMsg.textContent = ''; supMsg.style.display = 'none'; } showToast(data.message, 'success'); document.getElementById('sup_username').value = ''; document.getElementById('sup_specialization').value = ''; const _ss = document.getElementById('sup_subject_id'); if (_ss) _ss.value = ''; loadSupervisorsTab(); }
        else { showToast(data.message, 'error', 5000); if (supMsg) { supMsg.textContent = data.message; supMsg.style.display = 'block'; } }
    } catch(e) { const msg = 'خطأ أثناء تعيين المشرف. تحقق من الاتصال وحاول مجدداً.'; showToast(msg, 'error', 5000); const supMsg = document.getElementById('supervisorMsg'); if (supMsg) { supMsg.textContent = msg; supMsg.style.display = 'block'; } }
}

let pendingSupervisorRemoveName = null;
let pendingSupervisorRemoveTimer = null;
function disarmSupervisorRemove() {
    pendingSupervisorRemoveName = null;
    clearTimeout(pendingSupervisorRemoveTimer);
    document.querySelectorAll('#supervisorsList button[data-armed="1"]').forEach(b => { b.textContent = 'إزالة'; delete b.dataset.armed; });
}
async function removeSupervisor(username, btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — النافذة كانت تُبتلع فلا يظهر تأكيد ولا تتم الإزالة
    const supMsg0 = document.getElementById('supervisorMsg'); if (supMsg0) supMsg0.style.display = 'none';
    if (String(pendingSupervisorRemoveName) !== String(username)) {
        disarmSupervisorRemove();
        pendingSupervisorRemoveName = username;
        if (btn) { btn.textContent = 'تأكيد الإزالة؟'; btn.dataset.armed = '1'; }
        pendingSupervisorRemoveTimer = setTimeout(disarmSupervisorRemove, 6000);
        return;
    }
    disarmSupervisorRemove();
    try {
        const res = await fetch('/admin/remove-supervisor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username }) });
        const data = await res.json();
        if (data.status === 'success') { const supMsg = document.getElementById('supervisorMsg'); if (supMsg) { supMsg.textContent = ''; supMsg.style.display = 'none'; } showToast(data.message, 'success'); loadSupervisorsTab(); }
        else { showToast(data.message, 'error', 5000); const supMsg = document.getElementById('supervisorMsg'); if (supMsg) { supMsg.textContent = data.message; supMsg.style.display = 'block'; } }
    } catch(e) { const msg = 'خطأ أثناء الإزالة.'; showToast(msg, 'error', 5000); const supMsg = document.getElementById('supervisorMsg'); if (supMsg) { supMsg.textContent = msg; supMsg.style.display = 'block'; } }
}

let pendingCollegeDeleteId = null;
let pendingCollegeDeleteTimer = null;
function disarmCollegeDelete() {
    pendingCollegeDeleteId = null;
    clearTimeout(pendingCollegeDeleteTimer);
    document.querySelectorAll('#collegesList button[data-armed="1"]').forEach(b => { b.textContent = 'حذف'; delete b.dataset.armed; });
}
async function removeCollege(id, name, btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — النافذة كانت تُبتلع فلا يظهر تأكيد ولا يتم الحذف
    const cdm0 = document.getElementById('collegeDeleteMsg'); if (cdm0) cdm0.style.display = 'none';
    if (String(pendingCollegeDeleteId) !== String(id)) {
        disarmCollegeDelete();
        pendingCollegeDeleteId = id;
        if (btn) { btn.textContent = 'تأكيد الحذف؟'; btn.dataset.armed = '1'; }
        pendingCollegeDeleteTimer = setTimeout(disarmCollegeDelete, 6000);
        return;
    }
    disarmCollegeDelete();
    try {
        const res = await fetch('/admin/remove-college', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: Number(id) }) });
        const data = await res.json();
        if (data.status === 'success') { showToast(data.message, 'success', 5000); loadSupervisorsTab(); }
        else { showToast(data.message, 'error', 5000); const cdm = document.getElementById('collegeDeleteMsg'); if (cdm) { cdm.textContent = data.message; cdm.style.display = 'block'; } }
    } catch(e) { showToast('خطأ أثناء حذف الكلية.', 'error', 5000); }
}

// 6b. المواد ككيانات (Flow A: إضافة مادة مستقلة / Flow B: محتوى داخل مادة)
function fillSubjectSelect(sel, list, placeholder) {
    if (!sel) return;
    const prev = sel.value;
    sel.replaceChildren();
    const ph = document.createElement('option'); ph.value = ''; ph.textContent = placeholder; sel.appendChild(ph);
    (list || []).forEach(s => {
        const o = document.createElement('option');
        o.value = s.id;
        o.textContent = s.name + ' · ' + s.college + ' · ' + s.year + ' · ' + s.term;
        o.dataset.college = s.college; o.dataset.year = s.year; o.dataset.term = s.term; o.dataset.name = s.name;
        sel.appendChild(o);
    });
    if (prev && [...sel.options].some(o => o.value === String(prev))) sel.value = prev;
}

let cachedSubjects = [];
async function loadSubjectOptions() {
    const sel = document.getElementById('add_subject_id');
    if (!sel) return;
    try {
        const res = await fetch('/admin/subjects');
        const list = await res.json();
        cachedSubjects = list || [];
        fillSubjectSelect(sel, cachedSubjects, '— اختر المادة —');
        if (USER_ROLE === 'specialization_supervisor' && cachedSubjects.length === 1) {
            sel.value = String(cachedSubjects[0].id);
            sel.disabled = true;
        } else {
            sel.disabled = false;
        }
        onSubjectSelect();
        populateContentFormCascade();
        populateContentFilters();
    } catch(e) { /* تبقى القائمة فارغة عند فشل الجلب */ }
}

function onSubjectSelect() {
    const sel = document.getElementById('add_subject_id');
    const opt = sel && sel.selectedOptions ? sel.selectedOptions[0] : null;
    const colSel = document.getElementById('add_college');
    const yearEl = document.getElementById('add_year');
    const termEl = document.getElementById('add_term');
    if (opt && opt.value) {
        // الكلية/السنة/الترم تُؤخذ من المادة المختارة وتُعطَّل
        if (colSel) {
            if (![...colSel.options].some(o => o.value === opt.dataset.college)) { const o = document.createElement('option'); o.value = opt.dataset.college; o.textContent = opt.dataset.college; colSel.appendChild(o); }
            colSel.value = opt.dataset.college;
        }
        if (yearEl) { _ensureSelectOption(yearEl, opt.dataset.year); yearEl.value = opt.dataset.year; }
        if (termEl) { _ensureSelectOption(termEl, opt.dataset.term); termEl.value = opt.dataset.term; }
        if (colSel) colSel.disabled = true;
        if (yearEl) yearEl.disabled = true;
        if (termEl) termEl.disabled = true;
    } else {
        if (colSel) colSel.disabled = (IS_SUPERVISOR && !!SUPERVISOR_COLLEGE);
        if (yearEl) yearEl.disabled = false;
        if (termEl) termEl.disabled = false;
        populateContentFormCascade();
    }
}

async function loadImportSubjectOptions() {
    const sel = document.getElementById('import_subject_id');
    if (!sel) return;
    try {
        const res = await fetch('/admin/subjects');
        const list = await res.json();
        fillSubjectSelect(sel, list, '— استيراد حسب أعمدة الملف (بدون مادة محددة) —');
    } catch(e) { /* تبقى القائمة فارغة عند فشل الجلب */ }
}

async function loadSupSubjectOptions() {
    const sel = document.getElementById('sup_subject_id');
    if (!sel) return;
    try {
        const res = await fetch('/admin/subjects');
        const list = await res.json();
        fillSubjectSelect(sel, list, '— اختر المادة —');
    } catch(e) { /* تبقى القائمة فارغة عند فشل الجلب */ }
}

function onSupSubjectSelect() {
    const sel = document.getElementById('sup_subject_id');
    const opt = sel && sel.selectedOptions ? sel.selectedOptions[0] : null;
    const nameEl = document.getElementById('sup_specialization');
    if (opt && opt.value && nameEl) nameEl.value = opt.dataset.name || '';
}

async function loadSubjectsTab() {
    const sm = document.getElementById('subjectMsg'); if (sm) sm.style.display = 'none';
    const addBox = document.getElementById('subject_add_box');
    if (addBox) addBox.style.display = (USER_ROLE === 'specialization_supervisor') ? 'none' : 'block';
    await loadCollegeOptions();
    const sl = document.getElementById('adminSubjectsList');
    if (!sl) return;
    try {
        const res = await fetch('/admin/subjects'); const list = await res.json();
        cachedSubjects = list || [];
        populateContentFormCascade();
        populateContentFilters();
        if (!list || list.length === 0) { sl.innerHTML = '<div style="text-align:center; padding:20px;">لا توجد مواد بعد — أضف أول مادة من النموذج أعلاه.</div>'; return; }
        sl.innerHTML = list.map(s => `
            <div data-college="${escapeText(s.college)}" data-year="${escapeText(s.year)}" data-term="${escapeText(s.term)}" style="background:var(--bg-body); border-radius:12px; padding:15px; border:1px solid var(--border); margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                <div>
                    <div style="font-weight:bold;" data-subject-name="${escapeText(s.name)}">${escapeText(s.name)}</div>
                    <div style="font-size:0.85rem; color:var(--text-muted);">${escapeText(s.college)} · ${escapeText(s.year)} · ${escapeText(s.term)} · ${(s.lesson_count || 0)} درس · ${(s.question_count || 0)} سؤال</div>
                </div>
                <div style="display:flex; gap:8px;">
                    ${(USER_ROLE === 'admin' || USER_ROLE === 'college_supervisor') ? `<button onclick="startEditSubject(${s.id}, this)" title="تعديل / نقل المادة" style="background:var(--primary); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;"><i class="fa-solid fa-pen"></i></button>` : ''}
                    ${USER_ROLE === 'admin' ? `<button data-id="${s.id}" data-name="${escapeText(s.name)}" onclick="removeSubject(this.dataset.id, this.dataset.name, this)" style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">حذف</button>` : ''}
                </div>
            </div>`).join('');
    } catch(e) { sl.innerHTML = 'خطأ في تحميل المواد.'; }
}

function toggleCustomYear() {
    const ys = document.getElementById('new_subject_year');
    const ci = document.getElementById('new_subject_year_custom');
    if (!ys || !ci) return;
    const custom = ys.value === '__custom__';
    ci.style.display = custom ? 'block' : 'none';
    if (custom) ci.focus();
    else ci.value = '';
}

async function submitNewSubject() {
    const name = document.getElementById('new_subject_name').value.trim();
    const college = document.getElementById('new_subject_college') ? document.getElementById('new_subject_college').value : '';
    let year = document.getElementById('new_subject_year').value.trim();
    if (year === '__custom__') year = document.getElementById('new_subject_year_custom').value.trim();
    const term = document.getElementById('new_subject_term').value.trim();
    const sm = document.getElementById('subjectMsg');
    if (!name || !year || !term) { const msg = 'اسم المادة والسنة والترم حقول مطلوبة.'; showToast(msg, 'error', 5000); if (sm) { sm.textContent = msg; sm.style.display = 'block'; } return; }
    try {
        const res = await fetch('/admin/add-subject', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, college, year, term }) });
        const data = await res.json();
        if (data.status === 'success') { if (sm) { sm.textContent = ''; sm.style.display = 'none'; } showToast(data.message, 'success'); document.getElementById('new_subject_name').value = ''; const _ys = document.getElementById('new_subject_year'); if (_ys) _ys.selectedIndex = 0; const _ts = document.getElementById('new_subject_term'); if (_ts) _ts.selectedIndex = 0; const _yc = document.getElementById('new_subject_year_custom'); if (_yc) { _yc.value = ''; _yc.style.display = 'none'; } loadSubjectsTab(); }
        else { showToast(data.message, 'error', 5000); if (sm) { sm.textContent = data.message; sm.style.display = 'block'; } }
    } catch(e) { const msg = 'خطأ أثناء إضافة المادة. تحقق من الاتصال وحاول مجدداً.'; showToast(msg, 'error', 5000); if (sm) { sm.textContent = msg; sm.style.display = 'block'; } }
}

const EDIT_SUBJECT_YEARS = ['السنة الأولى', 'السنة الثانية', 'السنة الثالثة', 'السنة الرابعة', 'السنة الخامسة', 'السنة السادسة'];
const EDIT_SUBJECT_TERMS = ['الترم الأول', 'الترم الثاني'];

function startEditSubject(id, btn) {
    // محرر مضمّن لتعديل المادة ونقلها: الاسم + الكلية + السنة + الترم.
    // النقل من هنا يحدّث المادة وكل دروسها وأسئلتها دفعة واحدة في الخادم.
    const actions = btn.parentElement;
    const row = actions ? actions.parentElement : null;
    const nameEl = row ? row.querySelector('[data-subject-name]') : null;
    if (!nameEl || !row) return;
    const current = nameEl.getAttribute('data-subject-name') || nameEl.textContent;
    const curCollege = row.getAttribute('data-college') || '';
    const curYear = row.getAttribute('data-year') || '';
    const curTerm = row.getAttribute('data-term') || '';
    const editor = document.createElement('div');
    editor.style.cssText = 'display:flex; flex-direction:column; gap:8px; flex:1; min-width:260px;';
    const nameInput = document.createElement('input');
    nameInput.type = 'text'; nameInput.value = current; nameInput.className = 'qa-input-field'; nameInput.style.cssText = 'margin:0; padding:8px 12px;';
    nameInput.placeholder = 'اسم المادة';
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;';
    const collegeSel = document.createElement('select');
    collegeSel.className = 'qa-input-field'; collegeSel.style.cssText = 'margin:0; padding:8px 12px;';
    const yearSel = document.createElement('select');
    yearSel.className = 'qa-input-field'; yearSel.style.cssText = 'margin:0; padding:8px 12px;';
    const termSel = document.createElement('select');
    termSel.className = 'qa-input-field'; termSel.style.cssText = 'margin:0; padding:8px 12px;';
    EDIT_SUBJECT_YEARS.forEach(y => { const o = document.createElement('option'); o.value = y; o.textContent = y; yearSel.appendChild(o); });
    const customOpt = document.createElement('option'); customOpt.value = '__custom__'; customOpt.textContent = 'سنة مخصصة…'; yearSel.appendChild(customOpt);
    EDIT_SUBJECT_TERMS.forEach(t => { const o = document.createElement('option'); o.value = t; o.textContent = t; termSel.appendChild(o); });
    const yearCustom = document.createElement('input');
    yearCustom.type = 'text'; yearCustom.placeholder = 'اكتب السنة المخصصة (مثال: سنة تحضيرية)'; yearCustom.className = 'qa-input-field'; yearCustom.style.cssText = 'margin:0; padding:8px 12px; display:none;';
    if (EDIT_SUBJECT_YEARS.includes(curYear)) { yearSel.value = curYear; }
    else { yearSel.value = '__custom__'; yearCustom.value = curYear; yearCustom.style.display = 'block'; }
    termSel.value = curTerm;
    yearSel.onchange = () => {
        const custom = yearSel.value === '__custom__';
        yearCustom.style.display = custom ? 'block' : 'none';
        if (custom) yearCustom.focus(); else yearCustom.value = '';
    };
    grid.appendChild(collegeSel); grid.appendChild(yearSel); grid.appendChild(termSel);
    editor.appendChild(nameInput); editor.appendChild(grid); editor.appendChild(yearCustom);
    // خيارات الكلية: مشرف الكلية ثابت على كليته ومعطّل، والمشرف الأعلى يرى كل الكليات.
    (async () => {
        try {
            if (IS_SUPERVISOR && SUPERVISOR_COLLEGE) {
                const o = document.createElement('option'); o.value = SUPERVISOR_COLLEGE; o.textContent = SUPERVISOR_COLLEGE; collegeSel.appendChild(o);
                collegeSel.value = SUPERVISOR_COLLEGE; collegeSel.disabled = true;
            } else {
                const res = await fetch('/admin/colleges');
                const list = await res.json();
                (list || []).forEach(c => { const o = document.createElement('option'); o.value = c.name; o.textContent = c.name; collegeSel.appendChild(o); });
                _ensureSelectOption(collegeSel, curCollege);
                collegeSel.value = curCollege;
            }
        } catch(e) { _ensureSelectOption(collegeSel, curCollege); collegeSel.value = curCollege; }
    })();
    const saveBtn = document.createElement('button');
    saveBtn.textContent = 'حفظ'; saveBtn.style.cssText = 'background:var(--accent); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;';
    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = 'إلغاء'; cancelBtn.style.cssText = 'background:var(--bg-body); color:var(--text-main); border:1px solid var(--border); padding:6px 12px; border-radius:8px; cursor:pointer;';
    nameEl.replaceWith(editor);
    actions.replaceChildren(saveBtn, cancelBtn);
    nameInput.focus(); nameInput.select();
    cancelBtn.onclick = () => loadSubjectsTab();
    saveBtn.onclick = async () => {
        const newName = nameInput.value.trim();
        const newCollege = collegeSel.value;
        let newYear = yearSel.value;
        if (newYear === '__custom__') newYear = yearCustom.value.trim();
        const newTerm = termSel.value;
        const sm = document.getElementById('subjectMsg');
        if (!newName || !newYear || !newTerm) { const msg = 'اسم المادة والسنة والترم حقول مطلوبة.'; showToast(msg, 'error', 5000); if (sm) { sm.textContent = msg; sm.style.display = 'block'; } return; }
        if (newName === current && newCollege === curCollege && newYear === curYear && newTerm === curTerm) { loadSubjectsTab(); return; }
        try {
            const res = await fetch(`/admin/edit-subject/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newName, college: newCollege, year: newYear, term: newTerm }) });
            const data = await res.json();
            if (data.status === 'success') { if (sm) { sm.textContent = ''; sm.style.display = 'none'; } showToast(data.message, 'success'); loadSubjectsTab(); }
            else { showToast(data.message, 'error', 5000); if (sm) { sm.textContent = data.message; sm.style.display = 'block'; } /* لا نعيد تحميل القائمة هنا: loadSubjectsTab() تخفي #subjectMsg فوراً، ويبقى المحرر مفتوحاً ليصحح المستخدم القيم */ }
        } catch(e) { const msg = 'خطأ أثناء تعديل المادة.'; showToast(msg, 'error', 5000); if (sm) { sm.textContent = msg; sm.style.display = 'block'; } /* المحرر يبقى مفتوحاً ليحاول المستخدم مجدداً */ }
    };
}

let pendingSubjectDeleteId = null;
let pendingSubjectDeleteTimer = null;
function disarmSubjectDelete() {
    pendingSubjectDeleteId = null;
    clearTimeout(pendingSubjectDeleteTimer);
    document.querySelectorAll('#adminSubjectsList button[data-armed="1"]').forEach(b => { b.textContent = 'حذف'; delete b.dataset.armed; });
}
async function removeSubject(id, name, btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — النافذة كانت تُبتلع فلا يظهر تأكيد ولا يتم الحذف
    const sm0 = document.getElementById('subjectMsg'); if (sm0) sm0.style.display = 'none';
    if (String(pendingSubjectDeleteId) !== String(id)) {
        disarmSubjectDelete();
        pendingSubjectDeleteId = id;
        if (btn) { btn.textContent = 'تأكيد الحذف؟'; btn.dataset.armed = '1'; }
        pendingSubjectDeleteTimer = setTimeout(disarmSubjectDelete, 6000);
        return;
    }
    disarmSubjectDelete();
    try {
        const res = await fetch('/admin/remove-subject', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: Number(id) }) });
        const data = await res.json();
        if (data.status === 'success') { showToast(data.message, 'success', 5000); loadSubjectsTab(); }
        else { showToast(data.message, 'error', 5000); const sm = document.getElementById('subjectMsg'); if (sm) { sm.textContent = data.message; sm.style.display = 'block'; } }
    } catch(e) { const msg = 'خطأ أثناء حذف المادة.'; showToast(msg, 'error', 5000); const sm = document.getElementById('subjectMsg'); if (sm) { sm.textContent = msg; sm.style.display = 'block'; } }
}

async function uploadQuizCSV() {
    const fileInput = document.getElementById('csvFileInput');
    if(!fileInput.files.length) return;
    const formData = new FormData();
    formData.append('file', fileInput.files[0]);
    const impSub = document.getElementById('import_subject_id');
    if (impSub && impSub.value) formData.append('subject_id', impSub.value);
    const impMsg = document.getElementById('importMsg');
    showToast('جاري رفع واستيراد الأسئلة...', 'info');
    try {
        const res = await fetch('/admin/import-questions', { method: 'POST', body: formData });
        const data = await res.json();
        if(data.status==='success') { if (impMsg) { impMsg.textContent = ''; impMsg.style.display = 'none'; } showToast(data.message, 'success'); fileInput.value=''; loadQuizQuestions(); }
        else { showToast(data.message, 'error', 5000); if (impMsg) { impMsg.textContent = data.message; impMsg.style.display = 'block'; } }
    } catch(e) { const msg = 'خطأ في الاتصال بالخادم.'; showToast(msg, 'error', 5000); if (impMsg) { impMsg.textContent = msg; impMsg.style.display = 'block'; } }
}

// 6c. إدارة الأسئلة المستوردة (حذف سؤال معتمد — المشرف الأعلى فقط)
let pendingQuizQuestionDeleteId = null;
let pendingQuizQuestionDeleteTimer = null;
function disarmQuizQuestionDelete() {
    pendingQuizQuestionDeleteId = null;
    clearTimeout(pendingQuizQuestionDeleteTimer);
    document.querySelectorAll('#quizQuestionsList button[data-armed="1"]').forEach(b => { b.textContent = 'حذف'; delete b.dataset.armed; });
}
async function loadQuizQuestionsFilter() {
    const sel = document.getElementById('quiz_questions_subject_id');
    if (!sel) return;
    try {
        const res = await fetch('/admin/subjects');
        const list = await res.json();
        fillSubjectSelect(sel, list, '— كل المواد —');
    } catch(e) { /* تبقى القائمة فارغة عند فشل الجلب */ }
}
async function loadQuizQuestions() {
    const listEl = document.getElementById('quizQuestionsList'); if (!listEl) return;
    const sel = document.getElementById('quiz_questions_subject_id');
    const subjectId = sel && sel.value ? sel.value : '';
    listEl.innerHTML = elegantLoaderMiniHTML('جارٍ جلب الأسئلة...');
    try {
        const url = subjectId ? ('/admin/quiz-questions?subject_id=' + encodeURIComponent(subjectId)) : '/admin/quiz-questions';
        const res = await fetch(url); const list = await res.json();
        if (!list || list.length === 0) { listEl.innerHTML = '<div style="text-align:center; padding:15px; color:var(--text-muted);">لا توجد أسئلة مستوردة هنا.</div>'; return; }
        listEl.innerHTML = list.map(q => `
            <div style="background:var(--bg-body); border-radius:12px; padding:12px 15px; border:1px solid var(--border); margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                <div style="flex:1; min-width:200px;">
                    <div style="font-weight:bold;">${escapeText(q.question_text)}</div>
                    <div style="font-size:0.85rem; color:var(--text-muted);">${escapeText(q.subject_name)} · ${escapeText(q.chapter_name)}${q.college ? ' · ' + escapeText(q.college) : ''}</div>
                </div>
                ${USER_ROLE === 'admin' ? `<button data-id="${q.id}" onclick="deleteQuizQuestion(${q.id}, this)" style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">حذف</button>` : ''}
            </div>`).join('');
    } catch(e) { listEl.innerHTML = '<div style="text-align:center; padding:15px; color:var(--danger);">خطأ في تحميل الأسئلة.</div>'; }
}
async function deleteQuizQuestion(id, btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — نفس نمط حذف المادة
    const qm0 = document.getElementById('quizQuestionsMsg'); if (qm0) qm0.style.display = 'none';
    if (String(pendingQuizQuestionDeleteId) !== String(id)) {
        disarmQuizQuestionDelete();
        pendingQuizQuestionDeleteId = id;
        if (btn) { btn.textContent = 'تأكيد الحذف؟'; btn.dataset.armed = '1'; }
        pendingQuizQuestionDeleteTimer = setTimeout(disarmQuizQuestionDelete, 6000);
        return;
    }
    disarmQuizQuestionDelete();
    try {
        const res = await fetch(`/admin/delete-quiz-question/${id}`, { method: 'POST' });
        const data = await res.json();
        if (data.status === 'success') { showToast(data.message, 'success', 5000); loadQuizQuestions(); }
        else { showToast(data.message, 'error', 5000); const qm = document.getElementById('quizQuestionsMsg'); if (qm) { qm.textContent = data.message; qm.style.display = 'block'; } }
    } catch(e) { const msg = 'خطأ أثناء حذف السؤال.'; showToast(msg, 'error', 5000); const qm = document.getElementById('quizQuestionsMsg'); if (qm) { qm.textContent = msg; qm.style.display = 'block'; } }
}

// 6d. دليل الطالب — إدارة آراء الدكاترة (المشرف الأعلى فقط)
let pendingOpinionRejectId = null;
let pendingOpinionRejectTimer = null;
let pendingOpinionDeleteId = null;
let pendingOpinionDeleteTimer = null;
function disarmOpinionReject() {
    pendingOpinionRejectId = null;
    clearTimeout(pendingOpinionRejectTimer);
    document.querySelectorAll('#doctorOpinionsAdminList button[data-armed="1"][data-op-reject="1"]').forEach(b => { b.textContent = 'رفض'; delete b.dataset.armed; delete b.dataset.opReject; });
}
function disarmOpinionDelete() {
    pendingOpinionDeleteId = null;
    clearTimeout(pendingOpinionDeleteTimer);
    document.querySelectorAll('#doctorOpinionsAdminList button[data-armed="1"][data-op-del="1"]').forEach(b => { b.textContent = 'حذف'; delete b.dataset.armed; delete b.dataset.opDel; });
}
function showOpinionAdminError(msg) {
    showToast(msg, 'error', 5000);
    const m = document.getElementById('opinionAdminMsg');
    if (m) { m.textContent = msg; m.style.display = 'block'; }
}
async function loadDoctorOpinions() {
    const c = document.getElementById('doctorOpinionsAdminList'); if (!c) return;
    c.innerHTML = elegantLoaderMiniHTML('جارٍ التحميل...');
    const status = (document.getElementById('opinions_status_filter')?.value || '');
    try {
        const url = status ? ('/admin/doctor-opinions?status=' + encodeURIComponent(status)) : '/admin/doctor-opinions';
        const res = await fetch(url); const list = await res.json();
        if (!list || list.length === 0) { c.innerHTML = '<div style="text-align:center; padding:15px; color:var(--text-muted);">لا توجد آراء هنا.</div>'; return; }
        c.innerHTML = list.map(o => {
            const statusLabel = o.status === 'pending' ? 'معلّق' : (o.status === 'approved' ? 'معتمد' : 'مرفوض');
            const realAuthor = (o.student_name || o.student_username) ? ` (الحساب: ${escapeText(o.student_name || o.student_username)})` : '';
            return `<div style="background:var(--bg-body); border-radius:12px; padding:15px; border:1px solid var(--border); margin-bottom:10px;">
                <div style="font-size:0.85rem; color:var(--text-muted);">${escapeText(o.author_name)}${realAuthor} · ${escapeText(o.college)} · ${escapeText(o.created_at || '')} · ${statusLabel}</div>
                <div style="font-weight:900; font-size:1.1rem; color:var(--text-main); margin-top:6px;">${escapeText(o.doctor_name)}</div>
                <div style="font-size:0.9rem; color:var(--text-muted);">مدرّس مادة ${escapeText(o.subject)}</div>
                <div style="margin:8px 0; line-height:1.8;">${escapeText(o.comment)}</div>
                <div style="font-size:0.85rem; color:var(--text-muted); margin-bottom:10px;">لايك ${o.likes} · ديسلايك ${o.dislikes}</div>
                <div style="display:flex; gap:10px; flex-wrap:wrap;">
                    ${o.status === 'pending' ? `<button onclick="approveDoctorOpinion(${o.id}, this)" style="background:var(--accent); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">اعتماد</button>
                    <button onclick="rejectDoctorOpinion(${o.id}, this)" style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">رفض</button>` : ''}
                    ${o.status !== 'pending' ? `<button onclick="deleteDoctorOpinion(${o.id}, this)" style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">حذف</button>` : ''}
                </div>
            </div>`;
        }).join('');
    } catch(e) { c.innerHTML = '<div style="text-align:center; padding:15px; color:var(--danger);">خطأ في تحميل الآراء.</div>'; }
}
async function approveDoctorOpinion(id, btn) {
    try {
        const res = await fetch(`/admin/doctor-opinions/${id}/approve`, { method: 'POST' });
        const data = await res.json();
        if (data.status === 'success') { showToast(data.message, 'success', 5000); loadDoctorOpinions(); }
        else showOpinionAdminError(data.message || 'تعذر اعتماد الرأي.');
    } catch(e) { showOpinionAdminError('خطأ أثناء اعتماد الرأي.'); }
}
async function rejectDoctorOpinion(id, btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — نفس نمط حذف المادة
    const m0 = document.getElementById('opinionAdminMsg'); if (m0) m0.style.display = 'none';
    if (String(pendingOpinionRejectId) !== String(id)) {
        disarmOpinionReject();
        pendingOpinionRejectId = id;
        if (btn) { btn.textContent = 'تأكيد الرفض؟'; btn.dataset.armed = '1'; btn.dataset.opReject = '1'; }
        pendingOpinionRejectTimer = setTimeout(disarmOpinionReject, 6000);
        return;
    }
    disarmOpinionReject();
    try {
        const res = await fetch(`/admin/doctor-opinions/${id}/reject`, { method: 'POST' });
        const data = await res.json();
        if (data.status === 'success') { showToast(data.message, 'success', 5000); loadDoctorOpinions(); }
        else showOpinionAdminError(data.message || 'تعذر رفض الرأي.');
    } catch(e) { showOpinionAdminError('خطأ أثناء رفض الرأي.'); }
}
async function deleteDoctorOpinion(id, btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — نفس نمط حذف المادة
    const m0 = document.getElementById('opinionAdminMsg'); if (m0) m0.style.display = 'none';
    if (String(pendingOpinionDeleteId) !== String(id)) {
        disarmOpinionDelete();
        pendingOpinionDeleteId = id;
        if (btn) { btn.textContent = 'تأكيد الحذف؟'; btn.dataset.armed = '1'; btn.dataset.opDel = '1'; }
        pendingOpinionDeleteTimer = setTimeout(disarmOpinionDelete, 6000);
        return;
    }
    disarmOpinionDelete();
    try {
        const res = await fetch(`/admin/doctor-opinions/${id}/delete`, { method: 'POST' });
        const data = await res.json();
        if (data.status === 'success') { showToast(data.message, 'success', 5000); loadDoctorOpinions(); }
        else showOpinionAdminError(data.message || 'تعذر حذف الرأي.');
    } catch(e) { showOpinionAdminError('خطأ أثناء حذف الرأي.'); }
}


// 6e. الخدمات — إدارة المتاجر والمنتجات (المشرف الأعلى + مدير المتجر)
let cachedStores = [];
let cachedStudents = [];
let pendingStorePauseId = null;
let pendingStorePauseTimer = null;
let pendingStoreDeleteId = null;
let pendingStoreDeleteTimer = null;
let pendingProductDeleteId = null;
let pendingProductDeleteTimer = null;

function disarmStorePause() {
    pendingStorePauseId = null;
    clearTimeout(pendingStorePauseTimer);
    document.querySelectorAll('#storesAdminList button[data-armed="1"][data-store-pause="1"]').forEach(b => { b.textContent = b.dataset.origLabel || 'إيقاف'; delete b.dataset.armed; delete b.dataset.storePause; });
}
function disarmStoreDelete() {
    pendingStoreDeleteId = null;
    clearTimeout(pendingStoreDeleteTimer);
    document.querySelectorAll('#storesAdminList button[data-armed="1"][data-store-del="1"]').forEach(b => { b.textContent = 'حذف'; delete b.dataset.armed; delete b.dataset.storeDel; });
}
function disarmProductDelete() {
    pendingProductDeleteId = null;
    clearTimeout(pendingProductDeleteTimer);
    document.querySelectorAll('#myStoresList button[data-armed="1"][data-prod-del="1"]').forEach(b => { b.textContent = 'حذف'; delete b.dataset.armed; delete b.dataset.prodDel; });
}
const CURRENCY_LABELS = { YER: 'ريال يمني', SAR: 'ريال سعودي', USD: 'دولار' };
function currencyLabel(code) { return CURRENCY_LABELS[String(code || 'YER').toUpperCase()] || 'ريال يمني'; }
function formatPrice(p) { return p.price + ' ' + currencyLabel(p.currency); }

function previewStoreImage() {
    const input = document.getElementById('new_store_image_url');
    const img = document.getElementById('new_store_img_preview');
    if (!input || !img) return;
    const url = (input.value || '').trim();
    if (!url) { img.style.display = 'none'; img.removeAttribute('src'); return; }
    img.src = url;
    img.style.display = 'block';
    img.onerror = () => { img.style.display = 'none'; };
}

function showStoreAdminError(msg) {
    showToast(msg, 'error', 5000);
    const m = document.getElementById('storeAdminMsg');
    if (m) { m.textContent = msg; m.style.display = 'block'; }
}
function showStoreFormError(msg) {
    showToast(msg, 'error', 5000);
    const m = document.getElementById('storeFormMsg');
    if (m) { m.textContent = msg; m.style.display = 'block'; }
}
function showMyStoreError(msg) {
    showToast(msg, 'error', 5000);
    const m = document.getElementById('myStoreAdminMsg');
    if (m) { m.textContent = msg; m.style.display = 'block'; }
}

async function loadStudentsForStoreSelect() {
    try {
        const res = await fetch('/admin/students');
        cachedStudents = await res.json() || [];
    } catch (e) { cachedStudents = []; }
    const sel = document.getElementById('new_store_manager_id');
    if (!sel) return;
    const current = sel.value;
    sel.replaceChildren();
    const none = document.createElement('option');
    none.value = ''; none.textContent = 'بدون مدير — يعيَّن لاحقاً';
    sel.appendChild(none);
    cachedStudents.forEach(s => {
        const o = document.createElement('option');
        o.value = String(s.id);
        o.textContent = s.name + ' (@' + s.username + ')' + (s.role === 'store_manager' ? ' — مدير متجر' : '');
        sel.appendChild(o);
    });
    if (current) sel.value = current;
}

function managerOptionsHtml(selectedId) {
    let html = '<option value="">بدون مدير</option>';
    html += cachedStudents.map(s =>
        '<option value="' + s.id + '"' + (String(s.id) === String(selectedId) ? ' selected' : '') + '>' +
        escapeText(s.name) + ' (@' + escapeText(s.username) + ')' +
        (s.role === 'store_manager' ? ' — مدير متجر' : '') + '</option>').join('');
    return html;
}

async function loadStoresTab() {
    const fm = document.getElementById('storeFormMsg'); if (fm) fm.style.display = 'none';
    const am = document.getElementById('storeAdminMsg'); if (am) am.style.display = 'none';
    await loadStudentsForStoreSelect();
    const c = document.getElementById('storesAdminList');
    if (!c) return;
    c.innerHTML = elegantLoaderMiniHTML('جارٍ التحميل...');
    try {
        const res = await fetch('/admin/stores');
        cachedStores = await res.json() || [];
        if (!cachedStores.length) { c.innerHTML = '<div style="text-align:center; padding:15px; color:var(--text-muted);">لا توجد متاجر بعد — أضف أول متجر من النموذج أعلاه.</div>'; return; }
        c.innerHTML = cachedStores.map(storeAdminCardHtml).join('');
    } catch (e) {
        c.innerHTML = '<div style="text-align:center; padding:15px; color:var(--danger);">خطأ في تحميل المتاجر.</div>';
    }
}

function storeAdminCardHtml(s) {
    const paused = s.status === 'paused';
    const statusBadge = paused
        ? '<span class="status-badge status-rejected">موقوف مؤقتاً</span>'
        : '<span class="status-badge status-approved">ظاهر</span>';
    const manager = s.manager_name ? escapeText(s.manager_name) + ' (@' + escapeText(s.manager_username || '') + ')' : 'بدون مدير';
    // حالة التسليح مصدرها الوحيد المتغير العام — فأي إعادة رسم للقائمة تعيد رسم
    // الزر مسلّحاً كما كان، بدل أن يفقده (عيب: نقرة التأكيد كانت تفشل أحياناً).
    const pauseArmed = String(pendingStorePauseId) === String(s.id);
    const delArmed = String(pendingStoreDeleteId) === String(s.id);
    const pauseLabel = paused ? 'إظهار' : 'إيقاف';
    return `<div style="background:var(--bg-body); border-radius:12px; padding:15px; border:1px solid var(--border); margin-bottom:10px;">
        ${s.image_url ? `<img src="${escapeText(s.image_url)}" style="width:100%; max-height:150px; object-fit:cover; border-radius:12px; margin-bottom:10px;" onerror="this.style.display='none';" alt="">` : ''}
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div style="font-weight:900; font-size:1.05rem;">${escapeText(s.name)} ${statusBadge}</div>
            <div style="font-size:0.85rem; color:var(--text-muted);">${s.product_count} منتج</div>
        </div>
        ${s.description ? `<div style="color:var(--text-muted); margin-top:6px; line-height:1.7;">${escapeText(s.description)}</div>` : ''}
        <div style="font-size:0.85rem; color:var(--text-muted); margin-top:6px;"><i class="fa-brands fa-whatsapp"></i> ${escapeText(s.whatsapp_number)} · المدير: ${manager}</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:12px;">
            <select class="qa-input-field" style="flex:2; margin-bottom:0; min-width:180px;" onchange="assignStoreManager(${s.id}, this)">${managerOptionsHtml(s.manager_id)}</select>
            <button onclick="toggleStorePause(${s.id}, this)" data-orig-label="${pauseLabel}"${pauseArmed ? ' data-armed="1" data-store-pause="1"' : ''} style="background:var(--warning); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">${pauseArmed ? 'تأكيد ' + pauseLabel + '؟' : pauseLabel}</button>
            <button onclick="startEditStore(${s.id})" style="background:var(--primary); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;"><i class="fa-solid fa-pen"></i> تعديل</button>
            <button onclick="deleteStore(${s.id}, this)"${delArmed ? ' data-armed="1" data-store-del="1"' : ''} style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">${delArmed ? 'تأكيد الحذف؟' : 'حذف'}</button>
        </div>
    </div>`;
}

async function submitNewStore() {
    const name = document.getElementById('new_store_name').value.trim();
    const whatsapp = document.getElementById('new_store_whatsapp').value.trim();
    const imageUrl = document.getElementById('new_store_image_url').value.trim();
    const description = document.getElementById('new_store_description').value.trim();
    const managerId = document.getElementById('new_store_manager_id').value;
    const editId = document.getElementById('edit_store_id').value;
    if (!name || !whatsapp) { showStoreFormError('اسم المتجر ورقم الواتساب حقول مطلوبة.'); return; }
    if (imageUrl.length > 500) { showStoreFormError('رابط صورة المتجر طويل جداً.'); return; }
    const btn = document.getElementById('btn_save_store');
    if (btn) { btn.disabled = true; }
    try {
        const url = editId ? ('/admin/edit-store/' + editId) : '/admin/add-store';
        const body = editId
            ? { name, whatsapp_number: whatsapp, description, image_url: imageUrl }
            : { name, whatsapp_number: whatsapp, description, image_url: imageUrl, manager_id: managerId || null };
        const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const data = await res.json();
        if (data.status === 'success') {
            showToast(data.message, 'success', 5000);
            resetStoreForm();
            loadStoresTab();
        } else {
            showStoreFormError(data.message || 'تعذر حفظ المتجر.');
        }
    } catch (e) {
        showStoreFormError('خطأ أثناء حفظ المتجر.');
    } finally {
        if (btn) { btn.disabled = false; }
    }
}

function resetStoreForm() {
    document.getElementById('edit_store_id').value = '';
    document.getElementById('new_store_name').value = '';
    document.getElementById('new_store_whatsapp').value = '';
    document.getElementById('new_store_image_url').value = '';
    const pimg = document.getElementById('new_store_img_preview');
    if (pimg) { pimg.style.display = 'none'; pimg.removeAttribute('src'); }
    document.getElementById('new_store_description').value = '';
    const sel = document.getElementById('new_store_manager_id');
    if (sel) sel.value = '';
    const btn = document.getElementById('btn_save_store');
    if (btn) btn.innerHTML = '<i class="fa-solid fa-plus"></i> إضافة المتجر';
    const cancel = document.getElementById('btn_cancel_store_edit');
    if (cancel) cancel.style.display = 'none';
    const fm = document.getElementById('storeFormMsg');
    if (fm) fm.style.display = 'none';
}

function startEditStore(id) {
    const s = cachedStores.find(x => String(x.id) === String(id));
    if (!s) return;
    document.getElementById('edit_store_id').value = s.id;
    document.getElementById('new_store_name').value = s.name;
    document.getElementById('new_store_whatsapp').value = s.whatsapp_number;
    document.getElementById('new_store_image_url').value = s.image_url || '';
    previewStoreImage();
    document.getElementById('new_store_description').value = s.description || '';
    const sel = document.getElementById('new_store_manager_id');
    if (sel && s.manager_id) sel.value = String(s.manager_id);
    const btn = document.getElementById('btn_save_store');
    if (btn) btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> حفظ التعديلات';
    const cancel = document.getElementById('btn_cancel_store_edit');
    if (cancel) cancel.style.display = 'block';
    const fm = document.getElementById('storeFormMsg');
    if (fm) fm.style.display = 'none';
    document.getElementById('new_store_name').focus();
}

async function toggleStorePause(id, btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — نفس نمط حذف المادة
    const m0 = document.getElementById('storeAdminMsg'); if (m0) m0.style.display = 'none';
    if (String(pendingStorePauseId) !== String(id)) {
        disarmStorePause();
        pendingStorePauseId = id;
        if (btn) { btn.textContent = 'تأكيد ' + (btn.dataset.origLabel || 'إيقاف') + '؟'; btn.dataset.armed = '1'; btn.dataset.storePause = '1'; }
        pendingStorePauseTimer = setTimeout(disarmStorePause, 15000); // 15 ثانية بدل 6: الخادم بطيء فكانت النقرة الثانية تأتي بعد فك التسليح
        return;
    }
    disarmStorePause();
    try {
        const res = await fetch('/admin/pause-store/' + id, { method: 'POST' });
        const data = await res.json();
        if (data.status === 'success') { showToast(data.message, 'success', 5000); loadStoresTab(); }
        else showStoreAdminError(data.message || 'تعذر تغيير حالة المتجر.');
    } catch (e) { showStoreAdminError('خطأ أثناء تغيير حالة المتجر.'); }
}

async function deleteStore(id, btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — نفس نمط حذف المادة
    const m0 = document.getElementById('storeAdminMsg'); if (m0) m0.style.display = 'none';
    if (String(pendingStoreDeleteId) !== String(id)) {
        disarmStoreDelete();
        pendingStoreDeleteId = id;
        if (btn) { btn.textContent = 'تأكيد الحذف؟'; btn.dataset.armed = '1'; btn.dataset.storeDel = '1'; }
        pendingStoreDeleteTimer = setTimeout(disarmStoreDelete, 15000); // 15 ثانية بدل 6 — نفس السبب
        return;
    }
    disarmStoreDelete();
    try {
        const res = await fetch('/admin/remove-store', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ store_id: id }) });
        const data = await res.json();
        if (data.status === 'success') { showToast(data.message, 'success', 5000); loadStoresTab(); }
        else showStoreAdminError(data.message || 'تعذر حذف المتجر.');
    } catch (e) { showStoreAdminError('خطأ أثناء حذف المتجر.'); }
}

async function assignStoreManager(storeId, selectEl) {
    const studentId = selectEl ? selectEl.value : '';
    try {
        const res = await fetch('/admin/assign-store-manager', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ store_id: storeId, student_id: studentId || null }) });
        const data = await res.json();
        if (data.status === 'success') { showToast(data.message, 'success', 5000); loadStoresTab(); }
        else { showStoreAdminError(data.message || 'تعذر تعيين المدير.'); loadStoresTab(); }
    } catch (e) { showStoreAdminError('خطأ أثناء تعيين المدير.'); loadStoresTab(); }
}

async function loadMyStoresTab() {
    const c = document.getElementById('myStoresList');
    if (!c) return;
    const m = document.getElementById('myStoreAdminMsg'); if (m) m.style.display = 'none';
    c.innerHTML = elegantLoaderMiniHTML('جارٍ التحميل...');
    try {
        const res = await fetch('/admin/my-stores');
        const stores = await res.json() || [];
        if (!stores.length) { c.innerHTML = '<div style="text-align:center; padding:15px; color:var(--text-muted);">لا توجد متاجر تحت إدارتك بعد — يضيفك المشرف الأعلى مديراً لمتجر من قسم «المتاجر والخدمات».</div>'; return; }
        c.innerHTML = stores.map(myStoreCardHtml).join('');
        for (const s of stores) { await loadMyStoreProducts(s.id); }
    } catch (e) {
        c.innerHTML = '<div style="text-align:center; padding:15px; color:var(--danger);">خطأ في تحميل متاجرك.</div>';
    }
}

function myStoreCardHtml(s) {
    const paused = s.status === 'paused';
    return `<div style="background:var(--bg-body); border-radius:12px; padding:15px; border:1px solid var(--border); margin-bottom:15px;">
        <div style="font-weight:900; font-size:1.05rem;">${escapeText(s.name)} ${paused ? '<span class="status-badge status-rejected">موقوف مؤقتاً</span>' : ''}</div>
        ${s.description ? `<div style="color:var(--text-muted); margin-top:4px; line-height:1.7;">${escapeText(s.description)}</div>` : ''}
        <div style="margin-top:12px; border-top:1px solid var(--border); padding-top:12px;">
            <div style="font-weight:800; color:var(--primary); margin-bottom:10px;"><i class="fa-solid fa-pen"></i> تعديل المتجر:</div>
            ${s.image_url ? `<img src="${escapeText(s.image_url)}" style="width:100%; max-height:150px; object-fit:cover; border-radius:12px; margin-bottom:10px;" onerror="this.style.display='none';" alt="">` : ''}
            <input type="text" id="store_name_${s.id}" value="${escapeText(s.name)}" placeholder="اسم المتجر (مطلوب)" class="qa-input-field">
            <input type="url" id="store_image_${s.id}" value="${escapeText(s.image_url || '')}" placeholder="رابط صورة المتجر (اختياري)" class="qa-input-field" oninput="previewMyStoreImage(${s.id})">
            <img id="store_img_preview_${s.id}" style="display:none; width:100%; max-height:150px; object-fit:cover; border-radius:12px; margin-top:10px;" alt="">
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                <input type="text" id="wa_input_${s.id}" value="${escapeText(s.whatsapp_number)}" placeholder="رقم واتساب المتجر" class="qa-input-field" style="flex:2; margin-bottom:0; min-width:160px;">
                <button onclick="saveMyStore(${s.id})" class="btn-calc-action" style="background:var(--accent); flex:0 0 auto; padding:8px 14px;"><i class="fa-solid fa-floppy-disk"></i> حفظ تعديلات المتجر</button>
            </div>
            <div id="storeEditMsg_${s.id}" style="display:none; margin-top:10px; color:var(--danger); font-weight:700;"></div>
        </div>
        <div style="margin-top:15px; border-top:1px solid var(--border); padding-top:12px;">
            <div style="font-weight:800; color:var(--primary); margin-bottom:10px;"><i class="fa-solid fa-plus"></i> إضافة منتج:</div>
            <input type="text" id="prod_name_${s.id}" placeholder="اسم المنتج (مطلوب)" class="qa-input-field">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                <input type="number" id="prod_price_${s.id}" placeholder="السعر (مطلوب)" class="qa-input-field" style="margin-bottom:0;" min="1" step="1">
                <select id="prod_currency_${s.id}" class="qa-input-field" style="margin-bottom:0;">
                    <option value="YER">ريال يمني</option>
                    <option value="SAR">ريال سعودي</option>
                    <option value="USD">دولار</option>
                </select>
            </div>
            <input type="url" id="prod_image_${s.id}" placeholder="رابط صورة المنتج" class="qa-input-field" oninput="previewProductImage(${s.id})">
            <img id="prod_img_preview_${s.id}" style="display:none; width:100%; max-height:170px; object-fit:cover; border-radius:12px; margin-top:10px;" alt="">
            <textarea id="prod_details_${s.id}" rows="2" placeholder="تفاصيل المنتج — الاستخدام وما هو (اختياري)..." class="qa-input-field"></textarea>
            <button onclick="submitNewProduct(${s.id})" class="btn-calc-action" style="background:var(--primary);"><i class="fa-solid fa-plus"></i> إضافة المنتج</button>
            <div id="prodFormMsg_${s.id}" style="display:none; margin-top:10px; color:var(--danger); font-weight:700;"></div>
        </div>
        <div style="margin-top:15px;"><div style="font-weight:800; color:var(--primary); margin-bottom:10px;">منتجات المتجر:</div><div id="myProductsList_${s.id}"><div class="cl-mini" role="status"><div class="cl-spinner"></div><div class="cl-text">جارٍ التحميل...</div><div class="cl-count"><span class="cl-num">0</span>%</div><div class="cl-bar"><div class="cl-fill"></div></div></div></div></div>
    </div>`;
}

function previewProductImage(storeId) {
    const input = document.getElementById('prod_image_' + storeId);
    const img = document.getElementById('prod_img_preview_' + storeId);
    if (!input || !img) return;
    const url = (input.value || '').trim();
    if (!url) { img.style.display = 'none'; img.removeAttribute('src'); return; }
    img.src = url;
    img.style.display = 'block';
    img.onerror = () => { img.style.display = 'none'; };
}

async function loadMyStoreProducts(storeId) {
    const c = document.getElementById('myProductsList_' + storeId);
    if (!c) return;
    try {
        const res = await fetch('/admin/my-stores/' + storeId + '/products');
        const products = await res.json() || [];
        if (!products.length) { c.innerHTML = '<div style="color:var(--text-muted); padding:10px 0;">لا توجد منتجات بعد — أضف أول منتج من النموذج أعلاه.</div>'; return; }
        c.innerHTML = products.map(p => {
            // حالة التسليح مصدرها المتغير العام — فأي إعادة رسم تعيد الزر مسلّحاً كما كان
            const armed = String(pendingProductDeleteId) === String(p.id);
            return `
            <div style="padding:10px 0; border-bottom:1px solid var(--border);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div style="display:flex; gap:10px; align-items:center;">
                    ${p.image_url ? `<img src="${escapeText(p.image_url)}" style="width:48px; height:48px; object-fit:cover; border-radius:10px;" onerror="this.style.display='none';">` : '<span style="width:48px; height:48px; border-radius:10px; background:var(--bg-card); display:grid; place-items:center; color:var(--text-muted);"><i class="fa-solid fa-image"></i></span>'}
                    <div><div style="font-weight:800;">${escapeText(p.name)}</div><div style="font-size:0.85rem; color:var(--text-muted);">${formatPrice(p)}${p.details ? ' · له تفاصيل' : ' · بدون تفاصيل'}</div></div>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button onclick="toggleProductEdit(${p.id})" style="background:var(--primary); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;"><i class="fa-solid fa-pen"></i> تعديل</button>
                <button onclick="deleteProduct(${p.id}, this)"${armed ? ' data-armed="1" data-prod-del="1"' : ''} style="background:var(--danger); color:white; border:none; padding:6px 12px; border-radius:8px; cursor:pointer;">${armed ? 'تأكيد الحذف؟' : 'حذف'}</button>
                </div>
            </div>
            <div id="prodEditForm_${p.id}" style="display:none; margin-top:10px; background:var(--bg-card); border:1px solid var(--border); border-radius:12px; padding:12px;">
                <div style="font-weight:800; color:var(--primary); margin-bottom:10px;"><i class="fa-solid fa-pen"></i> تعديل المنتج:</div>
                <input type="text" id="ep_name_${p.id}" value="${escapeText(p.name)}" placeholder="اسم المنتج (مطلوب)" class="qa-input-field">
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                    <input type="number" id="ep_price_${p.id}" value="${p.price}" placeholder="السعر (مطلوب)" class="qa-input-field" style="margin-bottom:0;" min="1" step="1">
                    <select id="ep_currency_${p.id}" class="qa-input-field" style="margin-bottom:0;">${['YER','SAR','USD'].map(function(c){ return '<option value="' + c + '"' + ((p.currency || 'YER') === c ? ' selected' : '') + '>' + (c === 'YER' ? 'ريال يمني' : c === 'SAR' ? 'ريال سعودي' : 'دولار') + '</option>'; }).join('')}</select>
                </div>
                <input type="url" id="ep_image_${p.id}" value="${escapeText(p.image_url || '')}" placeholder="رابط صورة المنتج" class="qa-input-field" oninput="previewProductEditImage(${p.id})">
                <img id="ep_img_preview_${p.id}" src="${escapeText(p.image_url || '')}" style="${p.image_url ? '' : 'display:none; '}width:100%; max-height:170px; object-fit:cover; border-radius:12px; margin-top:10px;" onerror="this.style.display='none';" alt="">
                <textarea id="ep_details_${p.id}" rows="2" placeholder="تفاصيل المنتج — الاستخدام وما هو (اختياري)..." class="qa-input-field">${escapeText(p.details || '')}</textarea>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button onclick="submitProductEdit(${p.id}, ${storeId})" class="btn-calc-action" style="background:var(--primary); flex:1;"><i class="fa-solid fa-floppy-disk"></i> حفظ التعديل</button>
                    <button onclick="toggleProductEdit(${p.id})" class="btn-calc-outline" style="border-color:var(--danger); color:var(--danger);">إلغاء</button>
                </div>
                <div id="ep_msg_${p.id}" style="display:none; margin-top:10px; color:var(--danger); font-weight:700;"></div>
            </div>
            </div>`;
        }).join('');
    } catch (e) {
        c.innerHTML = '<div style="color:var(--danger);">خطأ في تحميل المنتجات.</div>';
    }
}

async function submitNewProduct(storeId) {
    const nameEl = document.getElementById('prod_name_' + storeId);
    const priceEl = document.getElementById('prod_price_' + storeId);
    const currencyEl = document.getElementById('prod_currency_' + storeId);
    const imageEl = document.getElementById('prod_image_' + storeId);
    const detailsEl = document.getElementById('prod_details_' + storeId);
    const msgEl = document.getElementById('prodFormMsg_' + storeId);
    const showErr = (msg) => {
        showToast(msg, 'error', 5000);
        if (msgEl) { msgEl.textContent = msg; msgEl.style.display = 'block'; }
    };
    const name = (nameEl.value || '').trim();
    const imageUrl = (imageEl.value || '').trim();
    const details = (detailsEl.value || '').trim();
    const currency = (currencyEl && currencyEl.value) || 'YER';
    let price = 0;
    try { price = parseInt(priceEl.value, 10); } catch (e) { price = 0; }
    if (!name) { showErr('اسم المنتج مطلوب.'); return; }
    if (!price || price <= 0) { showErr('السعر يجب أن يكون رقماً صحيحاً أكبر من صفر.'); return; }
    try {
        const res = await fetch('/api/stores/' + storeId + '/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, price, currency, image_url: imageUrl, details }) });
        const data = await res.json();
        if (data.status === 'success') {
            showToast(data.message, 'success', 5000);
            nameEl.value = ''; priceEl.value = ''; imageEl.value = ''; detailsEl.value = '';
            if (currencyEl) currencyEl.value = 'YER';
            const img = document.getElementById('prod_img_preview_' + storeId);
            if (img) { img.style.display = 'none'; img.removeAttribute('src'); }
            if (msgEl) msgEl.style.display = 'none';
            loadMyStoreProducts(storeId);
        } else {
            showErr(data.message || 'تعذر إضافة المنتج.');
        }
    } catch (e) { showErr('خطأ أثناء إضافة المنتج.'); }
}

async function deleteProduct(productId, btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — نفس نمط حذف المادة
    const m0 = document.getElementById('myStoreAdminMsg'); if (m0) m0.style.display = 'none';
    if (String(pendingProductDeleteId) !== String(productId)) {
        disarmProductDelete();
        pendingProductDeleteId = productId;
        if (btn) { btn.textContent = 'تأكيد الحذف؟'; btn.dataset.armed = '1'; btn.dataset.prodDel = '1'; }
        pendingProductDeleteTimer = setTimeout(disarmProductDelete, 15000); // 15 ثانية بدل 6 — نفس السبب
        return;
    }
    disarmProductDelete();
    const listEl = btn ? btn.closest('[id^="myProductsList_"]') : null;
    const storeId = listEl ? listEl.id.replace('myProductsList_', '') : null;
    try {
        const res = await fetch('/api/products/' + productId + '/delete', { method: 'POST' });
        const data = await res.json();
        if (data.status === 'success') {
            showToast(data.message, 'success', 5000);
            if (storeId) loadMyStoreProducts(storeId);
        } else {
            showMyStoreError(data.message || 'تعذر حذف المنتج.');
        }
    } catch (e) { showMyStoreError('خطأ أثناء حذف المنتج.'); }
}

// جولة 5.3: تعديل منتج قائم في متجر المدير (نفس نمط الإضافة + تأكيد الحفظ)
function toggleProductEdit(productId) {
    const f = document.getElementById('prodEditForm_' + productId);
    if (!f) return;
    f.style.display = (f.style.display === 'none' || !f.style.display) ? 'block' : 'none';
}

function previewProductEditImage(productId) {
    const input = document.getElementById('ep_image_' + productId);
    const img = document.getElementById('ep_img_preview_' + productId);
    if (!input || !img) return;
    const url = (input.value || '').trim();
    if (!url) { img.style.display = 'none'; img.removeAttribute('src'); return; }
    img.src = url;
    img.style.display = 'block';
    img.onerror = () => { img.style.display = 'none'; };
}

async function submitProductEdit(productId, storeId) {
    const nameEl = document.getElementById('ep_name_' + productId);
    const priceEl = document.getElementById('ep_price_' + productId);
    const currencyEl = document.getElementById('ep_currency_' + productId);
    const imageEl = document.getElementById('ep_image_' + productId);
    const detailsEl = document.getElementById('ep_details_' + productId);
    const msgEl = document.getElementById('ep_msg_' + productId);
    const showErr = (msg) => { showToast(msg, 'error', 5000); if (msgEl) { msgEl.textContent = msg; msgEl.style.display = 'block'; } };
    const name = (nameEl.value || '').trim();
    const imageUrl = (imageEl.value || '').trim();
    const details = (detailsEl.value || '').trim();
    const currency = (currencyEl && currencyEl.value) || 'YER';
    let price = 0;
    try { price = parseInt(priceEl.value, 10); } catch (e) { price = 0; }
    if (!name) { showErr('اسم المنتج مطلوب.'); return; }
    if (!price || price <= 0) { showErr('السعر يجب أن يكون رقماً صحيحاً أكبر من صفر.'); return; }
    try {
        const res = await fetch('/api/products/' + productId + '/update', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, price, currency, image_url: imageUrl, details }) });
        const data = await res.json();
        if (data.status === 'success') {
            showToast(data.message, 'success', 5000);
            if (msgEl) msgEl.style.display = 'none';
            loadMyStoreProducts(storeId);
        } else {
            showErr(data.message || 'تعذر حفظ التعديل.');
        }
    } catch (e) { showErr('خطأ أثناء حفظ التعديل.'); }
}

function previewMyStoreImage(storeId) {
    const input = document.getElementById('store_image_' + storeId);
    const img = document.getElementById('store_img_preview_' + storeId);
    if (!input || !img) return;
    const url = (input.value || '').trim();
    if (!url) { img.style.display = 'none'; img.removeAttribute('src'); return; }
    img.src = url;
    img.style.display = 'block';
    img.onerror = () => { img.style.display = 'none'; };
}

async function saveMyStore(storeId) {
    const nameEl = document.getElementById('store_name_' + storeId);
    const imageEl = document.getElementById('store_image_' + storeId);
    const input = document.getElementById('wa_input_' + storeId);
    const msgEl = document.getElementById('storeEditMsg_' + storeId);
    const showErr = (msg) => {
        showToast(msg, 'error', 5000);
        if (msgEl) { msgEl.textContent = msg; msgEl.style.display = 'block'; }
    };
    const name = (nameEl.value || '').trim();
    const imageUrl = (imageEl.value || '').trim();
    const number = (input.value || '').trim();
    if (!name) { showErr('اسم المتجر مطلوب.'); return; }
    if (!number) { showErr('رقم الواتساب مطلوب.'); return; }
    if (imageUrl.length > 500) { showErr('رابط صورة المتجر طويل جداً.'); return; }
    try {
        const res = await fetch('/api/stores/' + storeId + '/update', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, image_url: imageUrl, whatsapp_number: number }) });
        const data = await res.json();
        if (data.status === 'success') {
            showToast(data.message, 'success', 5000);
            if (msgEl) msgEl.style.display = 'none';
            loadMyStoresTab();
        } else {
            showErr(data.message || 'تعذر حفظ تعديلات المتجر.');
        }
    } catch (e) { showErr('خطأ أثناء حفظ تعديلات المتجر.'); }
}

// 7. إدارة الاستفسارات وتحديثات المنصة
async function loadAdminQuestions() {
    const c = document.getElementById('adminQuestionsList'); if(!c) return;
    try {
        const res = await fetch('/admin/questions'); const qs = await res.json();
        if(qs.length === 0) return c.innerHTML = '<div style="text-align:center; padding:20px; color:var(--accent);">لا توجد أسئلة معلقة.</div>';
        c.innerHTML = qs.map(q => `
            <div style="background:var(--bg-body); border-radius:12px; padding:15px; border:1px solid var(--border); margin-bottom:10px;">
                <div style="font-size:0.85rem; color:var(--text-muted);">${escapeText(q.subject_id)} | ${escapeText(q.chapter_name)}</div>
                <div style="font-weight:bold; margin:5px 0;">${escapeText(q.student_name)}: ${escapeText(q.question_text)}</div>
                <textarea id="reply_input_${q.id}" rows="2" placeholder="اكتب ردك..." class="qa-input-field"></textarea>
                <button onclick="submitAdminReply(${q.id})" class="btn-calc-action" style="background:var(--primary); padding:8px;"><i class="fa-solid fa-reply"></i> نشر الرد</button>
            </div>`).join('');
    } catch(e) { c.innerHTML = "خطأ في التحميل"; }
}

async function submitAdminReply(qId) {
    const replyText = document.getElementById(`reply_input_${qId}`)?.value;
    if(!replyText?.trim()) { showToast("يرجى كتابة الرد.", 'error'); return; }
    await fetch(`/admin/reply/${qId}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answer_text: replyText }) });
    loadAdminQuestions();
}

async function submitInlineReply(qId) {
    const replyText = document.getElementById(`inline_reply_${qId}`)?.value;
    if(!replyText?.trim()) return;
    await fetch(`/admin/reply/${qId}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answer_text: replyText }) });
    location.reload();
}

let pendingQuestionDeleteId = null;
let pendingQuestionDeleteTimer = null;
function disarmQuestionDelete() {
    pendingQuestionDeleteId = null;
    clearTimeout(pendingQuestionDeleteTimer);
    document.querySelectorAll('button[data-armed="1"][data-qdel="1"]').forEach(b => { b.innerHTML = '<i class="fa-solid fa-trash"></i>'; delete b.dataset.armed; delete b.dataset.qdel; });
}
async function deleteQuestionDirect(qId, btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — النافذة كانت تُبتلع فلا يظهر تأكيد ولا يتم الحذف
    if (String(pendingQuestionDeleteId) !== String(qId)) {
        disarmQuestionDelete();
        pendingQuestionDeleteId = qId;
        if (btn) { btn.innerHTML = 'تأكيد؟'; btn.dataset.armed = '1'; btn.dataset.qdel = '1'; }
        pendingQuestionDeleteTimer = setTimeout(disarmQuestionDelete, 6000);
        return;
    }
    disarmQuestionDelete();
    await fetch(`/admin/delete-question/${qId}`, { method: 'POST' });
    location.reload();
}

async function handleQuestionSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('qaSubmitBtn');
    btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> جاري الإرسال...';
    const payload = {
        subject_id: document.getElementById('qa_subject_id').value,
        chapter_name: document.getElementById('qa_chapter_name').value,
        student_name: document.getElementById('qa_student_name').value || 'طالب',
        question_text: document.getElementById('qa_question_text').value
    };
    await fetch('/ask-question', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> طرح السؤال';
    document.getElementById('qa_question_text').value = '';
    document.getElementById('qaSuccessAlert').style.display = 'block';
}

async function checkForNewPlatformUpdates() {
    try {
        const res = await fetch('/api/updates'); const updates = await res.json();
        if(updates.length > 0) {
            const latestId = updates[0].id;
            const lastSeen = localStorage.getItem('last_seen_update_id');
            if(!lastSeen || parseInt(lastSeen) < latestId) {
                const uDot = document.getElementById('unreadUpdateFabDot');
                if(uDot) uDot.style.display = 'block';
            }
        }
    } catch(e) {}
}

async function openWhatsNewModal() {
    togglePopup('whatsNewBox');
    const uDot = document.getElementById('unreadUpdateFabDot'); if(uDot) uDot.style.display = 'none';
    const c = document.getElementById('whatsNewList');
    try {
        const res = await fetch('/api/updates'); const updates = await res.json();
        if(updates.length > 0) {
            localStorage.setItem('last_seen_update_id', updates[0].id);
            c.innerHTML = updates.map(u => `
                <div style="background:var(--bg-card); border:1px solid var(--border); border-radius:14px; padding:20px; margin-bottom:15px;">
                    <span style="background:var(--primary-light); color:var(--primary); padding:4px 12px; border-radius:50px; font-size:0.8rem; font-weight:800;">${escapeText(u.tag)}</span>
                    <div style="font-weight:900; font-size:1.1rem; margin:10px 0 6px;">${escapeText(u.title)}</div>
                    <div style="font-size:0.95rem; color:var(--text-muted); line-height:1.6;">${escapeText(u.description)}</div>
                </div>`).join('');
        } else c.innerHTML = '<div style="text-align:center; padding:20px;">لا توجد إعلانات حالياً.</div>';
    } catch(e) { c.innerHTML = "خطأ بالتحميل"; }
}

async function publishNewUpdate() {
    const title = document.getElementById('new_update_title').value;
    const tag = document.getElementById('new_update_tag').value;
    const description = document.getElementById('new_update_desc').value;
    if(!title || !description) { showToast("يرجى ملء الحقول.", 'error'); return; }
    await fetch('/admin/add-update', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, tag, description }) });
    showToast("تم النشر بنجاح!", 'success'); closeAllPopups();
}

// 8. المساعد الذكي (AI Chat)
function previewAiImage() {
    const f = document.getElementById('aiImageUpload').files[0];
    if(f) { document.getElementById('aiImgPreview').src = URL.createObjectURL(f); document.getElementById('aiImgPreviewBox').style.display = 'block'; }
}
function clearAiImage() { document.getElementById('aiImageUpload').value=''; document.getElementById('aiImgPreviewBox').style.display='none'; }

async function sendAIMessage() {
    if (window.__aiSending) return;
    const inputEl = document.getElementById('aiUserInput');
    const sendBtn = document.getElementById('aiSendBtn');
    const txt = inputEl.value.trim();
    const file = document.getElementById('aiImageUpload').files[0];
    if(!txt && !file) return;
    // حالة الإرسال: منع الإرسال المزدوج وتعطيل الحقل والزر أثناء انتظار الرد.
    window.__aiSending = true;
    if (inputEl) inputEl.disabled = true;
    if (sendBtn) { sendBtn.disabled = true; sendBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i><span>جارٍ...</span>'; }
    const b = document.getElementById('aiChatBody');
    b.innerHTML += `
        <div style="display:flex; gap:15px; align-items:flex-end; flex-direction:row-reverse; margin-top:10px;">
            <div style="width:35px; height:35px; border-radius:10px; background:var(--bg-body); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; font-size:1.1rem;"><i class="fa-solid fa-user"></i></div>
            <div style="background:var(--primary); color:white; padding:15px; border-radius:16px; border-bottom-left-radius:4px; max-width:85%;">
                ${file ? `<img src="${URL.createObjectURL(file)}" style="max-width:100%; border-radius:8px; margin-bottom:10px;">` : ''}
                <div style="line-height:1.5;">${escapeText(txt)}</div>
            </div>
        </div>`;
    document.getElementById('aiUserInput').value = ''; clearAiImage(); b.scrollTop = b.scrollHeight;

    const loadId = 'ld_' + Date.now();
    b.innerHTML += `<div id="${loadId}" style="display:flex; gap:15px; align-items:flex-end; margin-top:10px;"><div style="width:35px; height:35px; border-radius:10px; background:var(--primary-light); color:var(--primary); display:flex; align-items:center; justify-content:center;"><i class="fa-solid fa-robot"></i></div><div style="background:var(--bg-card); border:1px solid var(--border); padding:15px; border-radius:16px; color:var(--text-muted);"><i class="fa-solid fa-circle-notch fa-spin"></i> جاري التفكير والحل...</div></div>`;
    b.scrollTop = b.scrollHeight;

    const fd = new FormData();
    if(txt) fd.append('message', txt);
    if(file) fd.append('file', file);

    try {
        const res = await fetch('/ask-ai', { method: 'POST', body: fd });
        const data = await res.json().catch(() => ({}));
        document.getElementById(loadId)?.remove();
        const rId = 'r_' + Date.now();
        // أي فشل من الخادم (بما فيه خطأ مفتاح API) يُعرض رسالة عامة فقط —
        // لا يُعرض نص الخطأ الخام للمستخدم أبداً.
        const replyText = (res.ok && data.reply) ? data.reply : 'عذراً، الخدمة غير متاحة حالياً، حاول لاحقاً';
        b.innerHTML += `<div style="display:flex; gap:15px; align-items:flex-end; margin-top:10px;"><div style="width:35px; height:35px; border-radius:10px; background:var(--primary-light); color:var(--primary); display:flex; align-items:center; justify-content:center;"><i class="fa-solid fa-robot"></i></div><div style="background:var(--bg-card); border:1px solid var(--border); padding:15px; border-radius:16px; max-width:85%; line-height:1.6;" id="${rId}">${escapeText(replyText).replace(/\*\*(.*?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}</div></div>`;
        loadTool('https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js')
            .then(() => MathJax.startup.promise)
            .then(() => MathJax.typesetPromise([document.getElementById(rId)])).catch(() => {});
    } catch(e) {
        document.getElementById(loadId)?.remove();
        b.innerHTML += `<div style="text-align:center; color:var(--danger); margin-top:10px;">خطأ في الاتصال بالمساعد الذكي.</div>`;
    } finally {
        window.__aiSending = false;
        if (inputEl) inputEl.disabled = false;
        if (sendBtn) { sendBtn.disabled = false; sendBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i><span>إرسال</span>'; }
        // إعادة التركيز للحقل على الأجهزة بلوحة مفاتيح فعلية فقط — على الجوال لا تُفتح لوحة المفاتيح قسراً.
        if (inputEl && window.matchMedia && window.matchMedia('(pointer:fine)').matches) inputEl.focus();
    }
    b.scrollTop = b.scrollHeight;
}

// تطبيع نصوص الإجابات قبل المقارنة (أرقام عربية/إنجليزية، أشكال الألف، ة/ه، ى/ي، مسافات)
function normAns(s) {
    return String(s ?? '')
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
        .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي');
}
function ansEqual(a, b) { return normAns(a) === normAns(b); }

// 9. نظام الاختبارات MCQ المحدث بدقة
let quizState = { currentQ: 0, studentName: "", chapterName: "", questions: [] };

async function startQuiz(chapter, practice = false) {
    if (quizState.busy) return;
    const name = document.getElementById('studentNameInput').value.trim();
    const _qm = document.getElementById('quizStartMsg'); if (_qm) _qm.className = 'form-msg error';
    if(!name) { showQuizStartError("أدخل اسمك الكريم للبدء."); return; }
    quizState.busy = true;
    quizState.studentName = name; quizState.chapterName = chapter; quizState.currentQ = 0;
    document.getElementById('startQuizBtn').innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> جاري التحميل...';
    try {
        const params = new URLSearchParams({ chapter, subject: CURRENT_SUBJECT,
            year: SUBJECT_INFO[0], term: SUBJECT_INFO[1], college: SUBJECT_INFO[2] });
        if (SUBJECT_INFO[3]) params.set('subject_id', SUBJECT_INFO[3]);
        if (practice) params.set('practice', '1');
        const res = await fetch('/api/quiz?' + params);
        if (!res.ok) {
            showQuizStartError("خطأ في جلب بيانات الاختبار.");
            document.getElementById('startQuizBtn').innerHTML = 'بدء الاختبار <i class="fa-solid fa-rocket"></i>';
            return;
        }
        const data = await res.json();
        if(!data || data.length === 0) {
            showQuizStartError(practice ? "لا توجد أخطاء محفوظة لهذا الفصل حالياً." : "لا توجد أسئلة معتمدة متاحة لهذا الفصل حالياً.");
            document.getElementById('startQuizBtn').innerHTML = 'بدء الاختبار <i class="fa-solid fa-rocket"></i>';
            return;
        }

        quizState.practice = practice;
        quizState.questions = data.map(q => {
            const questionTitle = q.question_text || q.title || "سؤال";
            const rawOpts = [q.option_a, q.option_b, q.option_c, q.option_d, q.option_e];
            const cleanOpts = rawOpts.filter(opt => opt && String(opt).trim() !== "" && String(opt).trim() !== questionTitle.trim());

            return {
                id: q.id,
                q: questionTitle,
                opts: cleanOpts.length > 0 ? cleanOpts : rawOpts.filter(Boolean),
                ans_text: (q.correct_answer || "").trim(),
                explain: q.explanation || "",
                status: 'unanswered',
                selectedOpt: null
            };
        });

        document.getElementById('result-view').classList.add('hidden');
        document.getElementById('retryMistakes').hidden = true;
        document.getElementById('quiz-start').classList.add('hidden');
        document.getElementById('quiz-view').classList.remove('hidden');
        if (typeof syncBotBubble === 'function') syncBotBubble();
        loadQuestion();
    } catch (e) {
        showQuizStartError("خطأ في جلب بيانات الاختبار.");
        document.getElementById('startQuizBtn').innerHTML = 'بدء الاختبار';
    } finally {
        quizState.busy = false;
    }
}

function loadQuestion() {
    const q = quizState.questions[quizState.currentQ];
    if (!q) return;
    document.getElementById('qCount').innerHTML = `<i class="fa-solid fa-list-ol"></i> السؤال ${quizState.currentQ + 1} من ${quizState.questions.length}`;

    // وضع نص السؤال في الحاوية المخصصة
    document.getElementById('qText').innerText = q.q;
    document.getElementById('quizProgressBar').style.width = ((quizState.currentQ) / quizState.questions.length) * 100 + '%';

    const optsDiv = document.getElementById('qOptions');
    optsDiv.innerHTML = '';

    q.opts.forEach((opt, idx) => {
        const b = document.createElement('button');
        b.className = 'quiz-opt';
        b.innerHTML = `<span>${escapeText(opt)}</span> <i class="fa-regular fa-circle"></i>`;

        if (q.status === 'answered') {
            b.disabled = true;
            if (ansEqual(opt, q.ans_text)) {
                b.classList.add('correct');
                b.innerHTML = `<span>${escapeText(opt)}</span> <i class="fa-solid fa-circle-check"></i>`;
            } else if (idx === q.selectedOpt) {
                b.classList.add('wrong');
                b.innerHTML = `<span>${escapeText(opt)}</span> <i class="fa-solid fa-circle-xmark"></i>`;
            } else {
                b.innerHTML = `<span>${escapeText(opt)}</span>`;
            }
        } else {
            b.onclick = () => selectOption(idx);
        }
        optsDiv.appendChild(b);
    });

    const expBox = document.getElementById('quizExplanation');
    expBox.innerHTML = `<i class="fa-solid fa-lightbulb"></i> <b>الإجابة الصحيحة:</b> ${escapeText(q.ans_text)}<br><b>توضيح:</b> ${q.explain ? escapeText(q.explain) : 'لا يوجد توضيح إضافي لهذا السؤال.'}`;
    expBox.style.display = q.status === 'answered' ? 'block' : 'none';

    document.getElementById('btnPrev').style.display = quizState.currentQ > 0 ? 'flex' : 'none';
    const nextBtn = document.getElementById('btnSkipNext');
    nextBtn.innerHTML = q.status === 'answered' ? (quizState.currentQ === quizState.questions.length - 1 ? 'عرض النتيجة <i class="fa-solid fa-flag-checkered"></i>' : 'التالي <i class="fa-solid fa-arrow-left"></i>') : 'تخطي <i class="fa-solid fa-forward"></i>';
    nextBtn.style.background = q.status === 'answered' ? 'var(--primary)' : 'var(--text-muted)';
}

function selectOption(idx) {
    if(quizState.questions[quizState.currentQ].status === 'answered') return;
    const q = quizState.questions[quizState.currentQ];
    q.selectedOpt = idx;
    q.status = 'answered';
    loadQuestion();
    if(ansEqual(q.opts[idx], q.ans_text)) showToast('إجابة صحيحة!', 'success'); else showToast('إجابة خاطئة', 'error');
}

function showHint() { document.getElementById('quizExplanation').style.display = 'block'; }
function prevQuestion() { if(quizState.currentQ > 0) { quizState.currentQ--; loadQuestion(); } }
function nextQuestion() {
    if(quizState.questions[quizState.currentQ].status !== 'answered') quizState.questions[quizState.currentQ].status = 'skipped';
    if(quizState.currentQ < quizState.questions.length - 1) { quizState.currentQ++; loadQuestion(); }
    else showQuizResult();
}
let pendingEndQuizTimer = null;
function confirmEndQuiz(btn) {
    // تأكيد داخل الصفحة بخطوتين بدل نافذة confirm() — النافذة كانت تُبتلع فلا يُنهى الاختبار
    if (btn && !btn.dataset.armed) {
        btn.innerHTML = 'تأكيد الإنهاء؟ <i class="fa-solid fa-right-from-bracket"></i>';
        btn.dataset.armed = '1';
        clearTimeout(pendingEndQuizTimer);
        pendingEndQuizTimer = setTimeout(() => { btn.innerHTML = 'إنهاء <i class="fa-solid fa-right-from-bracket"></i>'; delete btn.dataset.armed; }, 6000);
        return;
    }
    clearTimeout(pendingEndQuizTimer);
    showQuizResult();
}

async function showQuizResult() {
    document.getElementById('quiz-view').classList.add('hidden');
    document.getElementById('result-view').classList.remove('hidden');
    if (typeof syncBotBubble === 'function') syncBotBubble();

    const score = quizState.questions.filter(q => q.status === 'answered' && ansEqual(q.opts[q.selectedOpt], q.ans_text)).length;
    const perc = (score / quizState.questions.length) * 100;

    let grade = 'راسب', color = 'var(--danger)', icon = '<i class="fa-solid fa-xmark"></i>';
    if(perc >= 90) { grade = 'ممتاز'; color = 'var(--accent)'; icon = '<i class="fa-solid fa-star"></i>'; }
    else if(perc >= 80) { grade = 'جيد جداً'; color = 'var(--primary)'; icon = '<i class="fa-solid fa-check-double"></i>'; }
    else if(perc >= 70) { grade = 'جيد'; color = 'var(--warning)'; icon = '<i class="fa-solid fa-check"></i>'; }
    else if(perc >= 50) { grade = 'مقبول'; color = '#f97316'; icon = '<i class="fa-solid fa-minus"></i>'; }

    document.getElementById('certStudentName').innerText = quizState.studentName;
    document.getElementById('certChapterName').innerText = quizState.chapterName;
    document.getElementById('certPercent').innerText = perc.toFixed(0) + "%";
    document.getElementById('certPercent').style.color = color;
    document.getElementById('certGrade').innerHTML = `${icon} تقدير: ${grade}`;
    document.getElementById('certGrade').style.color = color;
    // ملخص النتيجة يظهر دائماً (نجاحاً أو رسوباً)؛ الشهادة وزر تحميلها فقط عند النجاح
    const summaryPercent = document.getElementById('resultPercent');
    if (summaryPercent) { summaryPercent.innerText = perc.toFixed(0) + "%"; summaryPercent.style.color = color; }
    const summaryGrade = document.getElementById('resultGrade');
    if (summaryGrade) {
        summaryGrade.innerHTML = `${icon} تقدير: ${grade}`;
        summaryGrade.style.color = color;
        summaryGrade.style.background = `rgba(${color === 'var(--accent)' ? '16,185,129' : color === 'var(--primary)' ? '37,99,235' : color === 'var(--warning)' ? '245,158,11' : '239,68,68'}, 0.15)`;
    }
    const summaryScore = document.getElementById('resultScore');
    if (summaryScore) summaryScore.innerText = `إجابات صحيحة: ${score} من ${quizState.questions.length}`;
    const summaryXp = document.getElementById('resultXp');
    if (summaryXp) summaryXp.innerText = perc >= 50 ? 'النقاط المكتسبة: بانتظار الحفظ...' : 'النقاط المكتسبة: 0 XP';
    document.getElementById('certGrade').style.background = `rgba(${color === 'var(--accent)' ? '16,185,129' : color === 'var(--primary)' ? '37,99,235' : color === 'var(--warning)' ? '245,158,11' : '239,68,68'}, 0.15)`;

    // إظهار الشهادة وزر التحميل فقط عند النجاح (50% فأكثر)، وإلا إظهار رسالة الفشل
    const passed = perc >= 50 && !quizState.practice;
    const certCard = document.getElementById('certificateCard');
    const dlBtn = document.getElementById('downloadCertBtn');
    const failMsg = document.getElementById('quizFailMsg');
    if (certCard) certCard.style.display = passed ? '' : 'none';
    if (dlBtn) dlBtn.style.display = passed ? '' : 'none';
    if (failMsg) failMsg.style.display = (passed || quizState.practice) ? 'none' : 'block';
    if (summaryXp && !isStudentLoggedIn()) summaryXp.innerText = 'سجّل الدخول قبل الاختبار لحفظ النتائج والأخطاء';

    if (perc >= 50) loadTool('https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js')
        .then(() => confetti({ particleCount: 200, spread: 90, origin: { y: 0.6 } })).catch(() => {});

    // حفظ المحاولة في الباك إند ومنح XP لمرة واحدة فقط
    if (isStudentLoggedIn()) {
        try {
            const res = await fetch('/api/quiz/attempt', {
                method: 'POST', headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    subject: CURRENT_SUBJECT, chapter: quizState.chapterName,
                    year: SUBJECT_INFO[0], term: SUBJECT_INFO[1], college: SUBJECT_INFO[2],
                    subject_id: SUBJECT_INFO[3], practice: quizState.practice,
                    answers: Object.fromEntries(quizState.questions.map(q => [q.id, q.selectedOpt]))
                })
            });
            const data = await res.json();
            if (!res.ok || data.status !== 'success') throw new Error('Save failed');
            const retry = document.getElementById('retryMistakes');
            if (retry && data.remaining) {
                retry.textContent = 'تدرّب على أخطائك (' + data.remaining + ')';
                retry.hidden = false;
            }
            if (quizState.practice) {
                if (summaryXp) summaryXp.innerText = data.remaining ? 'تدريب بدون نقاط إضافية' : 'أتممت مراجعة جميع الأخطاء';
            } else if (data.xp_awarded) {
                showToast('+20 نقطة XP لإتمام الاختبار بنجاح!', 'success');
                loadProfile();
                if (summaryXp) summaryXp.innerText = 'النقاط المكتسبة: 20 XP';
            } else if (perc >= 50 && summaryXp) summaryXp.innerText = 'النقاط المكتسبة: 0 XP (مُنحت في محاولة سابقة)';
        } catch (err) {
            if (summaryXp) summaryXp.innerText = 'تعذر حفظ نتيجة الاختبار والأخطاء. تحقق من الاتصال ثم حاول مجددًا.';
        }
    }
}

async function downloadCertificate() {
    try { await loadTool('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'); }
    catch (e) { showToast('تعذر تحميل أداة الشهادة، حاول مجددًا.', 'error'); return; }
    html2canvas(document.getElementById('certificateCard'), { scale: 3, backgroundColor: null }).then(canvas => {
        const link = document.createElement('a');
        link.download = `شهادة_${quizState.studentName}.png`;
        link.href = canvas.toDataURL();
        link.click();
    });
}

// 10. المفضلة والتقدم والملف الشخصي
function rememberLesson(id, pct) {
    if (!DASH_DATA) return;
    const row = document.getElementById('lesson-' + id);
    if (!row) return;
    const target = new URL(location.href);
    target.hash = row.id;
    const prev = DASH_DATA.continue || [];
    const remaining = prev.filter(it => !it.url || !it.url.endsWith(target.hash));
    if (pct) {
        remaining.unshift({
            title: row.querySelector('.item-title').textContent.trim(),
            sub: document.querySelector('.main-content .section-header h2')?.textContent.trim() || '',
            kind: 'lesson', pct, url: target.pathname + target.search + target.hash
        });
    }
    DASH_DATA.continue = remaining.slice(0, 3);
}

function noteLessonOpen(id) {
    if (!isStudentLoggedIn()) return;
    fetch('/api/progress', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({lesson_id: id, opened: true}), keepalive: true
    }).then(res => {
        if (res.ok) {
            const check = document.querySelector('#lesson-' + id + ' .lesson-check');
            if (check) rememberLesson(id, check.checked ? 100 : 1);
        }
    }).catch(() => {});
}

async function reportLesson(btn, id) {
    if (btn.disabled) return;
    btn.disabled = true;
    try {
        const res = await fetch('/api/lessons/' + id + '/report', {method:'POST'});
        const data = await res.json();
        if (!res.ok || data.status !== 'success') throw new Error();
        btn.innerHTML = '<i class="fa-solid fa-check"></i>';
        btn.title = data.message;
        showToast(data.message, 'success');
    } catch (e) {
        btn.disabled = false;
        showToast('تعذر إرسال البلاغ، حاول مجددًا.', 'error');
    }
}

// Save an explicitly downloadable public PDF to the student's device.
// No proxy, opaque responses, private pages or paid content in offline storage.
async function saveAllowedPdf(btn) {
    btn.disabled = true;
    try {
        const url = new URL(btn.dataset.src, location.href);
        if (url.protocol !== 'https:' && url.origin !== location.origin) throw new Error();
        const res = await fetch(url, {credentials: 'omit', referrerPolicy: 'no-referrer'});
        if (!res.ok || !/^application\/pdf(?:;|$)/i.test(res.headers.get('content-type') || '')) throw new Error();
        const file = new Blob([await res.arrayBuffer()], {type: "application/pdf"});
        if (!file.size || await file.slice(0, 5).text() !== '%PDF-') throw new Error();
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file);
        link.download = btn.dataset.title.replace(/\.pdf$/i, '') + '.pdf';
        link.dataset.noPjax = '1';
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    } catch (e) {
        showToast('تعذر الحفظ المباشر. استخدم زر التنزيل لفتح الملف من مصدره.', 'error');
    } finally { btn.disabled = false; }
}

async function toggleFavorite(btn) {
    const lessonId = btn.getAttribute('data-lesson-id');
    if (!lessonId) return;
    if (!isStudentLoggedIn()) { showToast('يرجى تسجيل الدخول أولاً لإضافة المفضلة.', 'error'); return; }
    if (btn.disabled) return;
    btn.disabled = true;
    const wasFav = btn.classList.contains('fav-active');
    btn.classList.toggle('fav-active');
    btn.innerHTML = wasFav ? '<i class="fa-regular fa-heart"></i>' : '<i class="fa-solid fa-heart" style="color:var(--danger);"></i>';
    try {
        const res = await fetch('/api/favorites', {
            method: wasFav ? 'DELETE' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lesson_id: parseInt(lessonId) })
        });
        const data = await res.json();
        if (!res.ok || data.status !== 'success') throw new Error('save failed');
        if (document.getElementById('favBox')?.classList.contains('active')) renderFavLists();
    } catch (e) {
        btn.classList.toggle('fav-active');
        btn.innerHTML = wasFav ? '<i class="fa-solid fa-heart" style="color:var(--danger);"></i>' : '<i class="fa-regular fa-heart"></i>';
        showToast('تعذر حفظ المفضلة، حاول مجدداً.', 'error');
    } finally { btn.disabled = false; }
}

async function renderFavLists() {
    const vList = document.getElementById('favVideosList');
    const fList = document.getElementById('favFilesList');
    if (!isStudentLoggedIn()) {
        const loginCta = '<div style="text-align:center; padding:20px; color:var(--text-muted);">يرجى تسجيل الدخول لعرض مفضلتك.</div><button class="btn-calc-action" style="background:var(--primary);" onclick="closeAllPopups(); togglePopup(\'loginBox\')"><i class="fa-solid fa-right-to-bracket"></i> تسجيل الدخول</button>';
        if(vList) vList.innerHTML = loginCta;
        if(fList) fList.innerHTML = loginCta;
        return;
    }
    try {
        const res = await fetch('/api/favorites'); const favs = await res.json();
        const videos = favs.filter(f => f.lesson && f.lesson.content_type === 'videos');
        const files = favs.filter(f => f.lesson && f.lesson.content_type === 'files');
        const buildHtml = (arr) => arr.length === 0 ? '<div style="text-align:center; color:var(--text-muted); padding:20px;">لا توجد مفضلات بعد.</div>' : arr.map(f => `
            <a href="${escHtml(f.lesson.path)}" target="_blank" rel="noopener" class="fav-item-link">
                <div style="display:flex; align-items:center; gap:10px; overflow:hidden;">
                    <div style="background:var(--primary-light); color:var(--primary); padding:8px; border-radius:8px;"><i class="fa-solid fa-${f.lesson.content_type === 'videos' ? 'video' : 'file-pdf'}"></i></div>
                    <span style="font-weight:800; font-size:0.95rem;">${escapeText(f.lesson.title)}${f.lesson.vip_locked ? " · VIP" : ""}</span>
                </div>
                <i class="fa-solid fa-arrow-up-right-from-square" style="color:var(--primary);"></i>
            </a>`).join('');
        if(vList) vList.innerHTML = buildHtml(videos);
        if(fList) fList.innerHTML = buildHtml(files);
    } catch(e) {}
}

function switchFavTab(tab) {
    document.querySelectorAll('.fav-tab-btn').forEach(b => { b.style.color=''; b.style.borderColor=''; });
    const act = document.getElementById('tab-fav-' + tab);
    if(act) { act.style.color = 'var(--primary)'; act.style.borderColor = 'var(--primary)'; }
    document.getElementById('favVideosList').style.display = tab === 'videos' ? 'block' : 'none';
    document.getElementById('favFilesList').style.display = tab === 'files' ? 'block' : 'none';
}

function updateProgressUI() {
    const checks = document.querySelectorAll('.lesson-check');
    if (checks.length === 0) return;
    let completed = 0; checks.forEach(chk => { if (chk.checked) completed++; });
    const pct = Math.round((completed / checks.length) * 100);
    const bar = document.getElementById('studentProgressBar'), txt = document.getElementById('progressPercent');
    if(bar) bar.style.width = pct + '%'; if(txt) txt.innerText = pct + '%';
}

async function calculateStudentProgress(chk) {
    // نحفظ فقط الدرس الذي تغيّرت حالته: النسخة السابقة كانت ترسل طلب حفظ لكل
    // دروس الصفحة (حتى غير المبدوءة بنسبة 0%) فينشئ الباك إند صفوف تقدم صفرية
    // تُحتسب ضمن «إجمالي المهام» في الملف الشخصي فتضخّم المقام دون أي إنجاز.
    updateProgressUI();
    if (!isStudentLoggedIn()) return;
    if (!chk) return;
    const lessonId = chk.getAttribute('data-lesson-id');
    if (!lessonId) return;
    const wasChecked = chk.checked;
    chk.disabled = true;
    try {
        const res = await fetch('/api/progress', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lesson_id: parseInt(lessonId), status: chk.checked ? 'completed' : 'not_started', progress_percent: chk.checked ? 100 : 0 })
        });
        const data = await res.json();
        if (!res.ok || data.status !== 'success') throw new Error('save failed');
        rememberLesson(lessonId, wasChecked ? 100 : 0);
    } catch(e) {
        chk.checked = !wasChecked;
        updateProgressUI();
        showToast('تعذر حفظ التقدّم، حاول مجدداً.', 'error');
    } finally { chk.disabled = false; }
}



var __currentAvatar = 'av-01', __draftAvatar = null, __avatarSaving = false;
function updateAvatarDraft() {
    var preview = document.getElementById('avatarDraftPreview');
    if (!preview || !__draftAvatar) return;
    preview.innerHTML = avatarSVG(__draftAvatar);
    document.getElementById('avatarDraftName').textContent = avatarLabel(__draftAvatar);
    document.querySelectorAll('#avatarPickerGrid button[data-avatar]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.dataset.avatar === __draftAvatar));
        btn.disabled = __avatarSaving;
    });
    var save = document.getElementById('avatarPickerSave');
    save.disabled = __avatarSaving || __draftAvatar === __currentAvatar || !avatarRecord(__draftAvatar);
    save.textContent = __avatarSaving ? 'جارٍ الحفظ…' : 'حفظ الشخصية';
    document.getElementById('avatarPickerClose').disabled = __avatarSaving;
    document.getElementById('avatarPickerCancel').disabled = __avatarSaving;
    document.getElementById('avatarPickerDetails').disabled = __avatarSaving;
}
function buildAvatarPicker() {
    var grid = document.getElementById('avatarPickerGrid');
    grid.replaceChildren();
    Object.keys(avatarCatalog()).forEach(function (id) {
        var button = document.createElement('button');
        button.type = 'button'; button.className = 'academy-avatar-option'; button.dataset.avatar = id;
        var art = document.createElement('span'); art.className = 'academy-avatar-thumb'; art.innerHTML = avatarSVG(id);
        var label = document.createElement('span'); label.textContent = avatarLabel(id);
        button.append(art, label);
        grid.appendChild(button);
    });
}
function openAvatarPicker() {
    var dialog = document.getElementById('avatarPickerDialog');
    if (!dialog || dialog.open) return;
    __draftAvatar = __currentAvatar;
    document.getElementById('avatarPickerStatus').textContent = Object.keys(avatarCatalog()).length ? '' : 'لم تُحمّل الشخصيات. حدّث الصفحة وحاول مجددًا.';
    buildAvatarPicker();
    updateAvatarDraft();
    dialog.showModal();
    document.getElementById('profileEditPencil').setAttribute('aria-expanded', 'true');
}
function resetAvatarPicker() {
    var dialog = document.getElementById('avatarPickerDialog');
    if (!dialog || dialog.open) return;
    __draftAvatar = null;
    document.getElementById('avatarPickerGrid').replaceChildren();
    document.getElementById('avatarDraftPreview').replaceChildren();
    document.getElementById('avatarDraftName').textContent = '';
    document.getElementById('profileEditPencil').setAttribute('aria-expanded', 'false');
}
function closeAvatarPicker() {
    var dialog = document.getElementById('avatarPickerDialog');
    if (!dialog || !dialog.open || __avatarSaving) return;
    dialog.close();
    resetAvatarPicker();
}
async function commitAvatarDraft() {
    var pick = __draftAvatar, note = document.getElementById('avatarPickerStatus');
    if (__avatarSaving || !avatarRecord(pick) || pick === __currentAvatar) return;
    __avatarSaving = true; note.textContent = ''; updateAvatarDraft();
    try {
        var res = await fetch('/api/profile/avatar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ avatar: pick }) });
        var data = await res.json().catch(function () { return {}; });
        if (!res.ok || data.status !== 'success' || data.avatar !== pick) {
            note.textContent = data.message || 'تعذّر حفظ الشخصية. يمكنك المحاولة مجددًا.';
            return;
        }
        __currentAvatar = pick; renderHeaderAvatar(pick); renderProfileAvatar(pick);
        __avatarSaving = false; closeAvatarPicker();
        showToast('تم حفظ شخصيتك الجديدة.', 'success');
    } catch (error) {
        note.textContent = 'تعذّر حفظ الشخصية. تحقّق من الاتصال وحاول مجددًا.';
    } finally {
        __avatarSaving = false;
        if (document.getElementById('avatarPickerDialog').open) updateAvatarDraft();
    }
}
(function bindAvatarPicker() {
    var dialog = document.getElementById('avatarPickerDialog');
    if (!dialog) return;
    dialog.addEventListener('cancel', function (event) { event.preventDefault(); closeAvatarPicker(); });
    dialog.addEventListener('close', resetAvatarPicker);
    document.getElementById('avatarPickerGrid').addEventListener('click', function (event) {
        var option = event.target.closest('button[data-avatar]');
        if (!option || __avatarSaving || !avatarRecord(option.dataset.avatar)) return;
        __draftAvatar = option.dataset.avatar;
        document.getElementById('avatarPickerStatus').textContent = '';
        updateAvatarDraft();
    });
    document.getElementById('avatarPickerClose').addEventListener('click', closeAvatarPicker);
    document.getElementById('avatarPickerCancel').addEventListener('click', closeAvatarPicker);
    document.getElementById('avatarPickerSave').addEventListener('click', commitAvatarDraft);
    document.getElementById('avatarPickerDetails').addEventListener('click', function () {
        closeAvatarPicker(); revealProfileEdit(true);
    });
})();

function setProfileVal(id, v) { var el = document.getElementById(id); if (el) { el.innerText = v; el.classList.remove('profile-loading'); } }
let profileRequest;
function fetchProfile() {
    if (!profileRequest) profileRequest = fetch('/api/profile?summary=1').then(r => r.json()).finally(() => { profileRequest = null; });
    return profileRequest;
}
async function loadProfile() {
    if (!isStudentLoggedIn() || !document.getElementById('profilePageRoot')) return;
    try {
        const data = await fetchProfile();
        if (data.status === 'success') {
            const p = data.profile;
            document.getElementById('profileName').innerText = data.student.name;
            document.getElementById('profileUsername').innerText = '@' + data.student.username;
            setProfileVal('profileLevel', 'المستوى ' + p.level);
            setProfileVal('profilePoints', p.points);
            setProfileVal('profileStreak', p.streak_days || 0);
            __currentAvatar = (data.student && data.student.avatar) || 'av-01';
            if (!avatarRecord(__currentAvatar)) __currentAvatar = 'av-01';
            renderHeaderAvatar(__currentAvatar); renderProfileAvatar(__currentAvatar);
            if (__draftAvatar) updateAvatarDraft();
            var _lp = (typeof p.level_progress === 'number') ? p.level_progress : ((p.points || 0) % 100);
            var _nl = p.next_level_points || ((Math.floor((p.points || 0) / 100) + 1) * 100);
            var _ring = document.getElementById('levelRingFill');
            if (_ring) { var _c = 2 * Math.PI * 34; _ring.style.strokeDasharray = _c; _ring.style.strokeDashoffset = _c * (1 - Math.min(100, Math.max(0, _lp)) / 100); }
            setProfileVal('levelRingNum', p.level);
            var _rb = document.getElementById('levelRingBarFill'); if (_rb) _rb.style.width = Math.min(100, Math.max(0, _lp)) + '%';
            setProfileVal('levelRingCaption', (p.points || 0) + ' XP \u2014 ' + _nl + ' XP للمستوى التالي');
            // صفحة الملف الشخصي (إعادة بناء V22): قيم إضافية إن وُجدت عناصرها.
            setProfileVal('profileStatXp', p.points);
            setProfileVal('profileStatStreak', p.streak_days || 0);
            setProfileVal('profileLevelBadge', 'Lv ' + p.level);
            setProfileVal('profileXpNow', p.points);
            setProfileVal('profileXpGoal', _nl);
            var _ls = document.getElementById('profileLevelSub');
            if (_ls) _ls.textContent = 'المستوى ' + p.level + ' — تبقّى ' + Math.max(0, _nl - (p.points || 0)) + ' نقطة للوصول إلى المستوى ' + (p.level + 1);
            var _xb = document.getElementById('profileXpBar'); if (_xb) _xb.style.width = Math.min(100, Math.max(0, _lp)) + '%';
            setProfileVal('profileLangStreak', data.stats.language_streak || 0);
            document.getElementById('statCompleted').innerText = data.stats.completed_tasks;
            document.getElementById('statTotal').innerText = data.stats.total_tasks;
            document.getElementById('statRate').innerText = data.stats.completion_rate + '%';

            const transactions = data.recent_transactions || [];
            const container = document.getElementById('recentTransactions');
            if (transactions.length === 0) {
                container.innerHTML = '<div style="text-align:center; color:var(--text-muted); font-size:0.85rem; padding:10px;">لا توجد نشاطات بعد</div>';
            } else {
                container.innerHTML = transactions.map(t => `
                    <div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid var(--border); font-size:0.85rem;">
                        <span style="font-weight:600;">${t.reason}</span>
                        <span style="font-weight:900; color:${t.points > 0 ? 'var(--accent)' : 'var(--danger)'};">${t.points > 0 ? '+' : ''}${t.points} XP</span>
                    </div>`).join('');
            }

            // تعبئة حقول «تعديل بياناتي» (دون مسح ما يكتبه المستخدم أثناء التحرير)
            const _en = document.getElementById('edit_profile_name'); if (_en && !_en.value) _en.value = data.student.name || '';
            const _eu = document.getElementById('edit_profile_username'); if (_eu && !_eu.value) _eu.value = data.student.username || '';
            // منح VIP النشطة للمستخدم
            const vg = document.getElementById('myVipGrants');
            if (vg) {
                const grants = (data.vip_grants || []).filter(g => g.is_active);
                vg.innerHTML = grants.length ? grants.map(g => `<div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid var(--border); font-size:0.85rem;"><span style="font-weight:700;">${g.scope_type === 'subject' ? 'مادة' : g.scope_type === 'content' ? 'محتوى' : 'خدمة'}: ${escapeText(g.scope_label)}</span><span style="color:var(--text-muted);">${g.is_forever ? 'أبدي' : 'حتى ' + (g.expires_at || '')}</span></div>`).join('') : '<div style="text-align:center; color:var(--text-muted); font-size:0.85rem; padding:10px;">لا توجد منح VIP نشطة</div>';
            }
        }
    } catch(e) { setProfileVal('profileLevel', 'المستوى 1'); setProfileVal('profilePoints', 0); setProfileVal('profileStreak', 0); setProfileVal('profileLangStreak', 0); setProfileVal('levelRingNum', 1); setProfileVal('levelRingCaption', '0 XP \u2014 100 XP للمستوى التالي'); setProfileVal('profileStatXp', 0); setProfileVal('profileStatStreak', 0); setProfileVal('profileLevelBadge', 'Lv 1'); setProfileVal('profileXpNow', 0); setProfileVal('profileXpGoal', 100); }
}

async function viewLeaderboard() {
    try {
        const res = await fetch('/api/leaderboard'); const data = await res.json();
        if (data.status === 'success' && data.leaderboard.length > 0) {
            const lb = document.getElementById('leaderboardList');
            if (lb) {
                lb.innerHTML = '<div style="font-weight:900; margin-bottom:8px;">🏆 قائمة أوائل المتصدرين</div>' + data.leaderboard.map(u => `<div class="lb-row"><span><span class="lb-rank">${u.rank}.</span> ${escapeText(u.name)} <span style="color:var(--text-muted); font-weight:700;">(المستوى ${u.level})</span></span><span style="color:var(--primary); font-weight:900;">${u.points} XP</span></div>`).join('');
            }
        } else showToast('لا توجد بيانات متصدرين حالياً', 'info');
    } catch(e) { showToast('خطأ في جلب الترتيب', 'error'); }
}

async function toggleLeaderboardVisibility() {
    if (!isStudentLoggedIn()) return;
    const toggleBtn = document.getElementById('leaderboardToggle');
    const current = toggleBtn.innerText.includes('إخفاء');
    try {
        const res = await fetch('/api/profile/visibility', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ show: !current })
        });
        if ((await res.json()).status === 'success') {
            showToast('تم حفظ التفضيل', 'success');
            loadProfile();
        }
    } catch(e) {}
}

/* ===== صفحة الملف الشخصي (إعادة بناء V22): هدف يومي + مخطط أسبوعي + شارات ===== */
async function setLangGoal(target, btn) {
    var seg = document.getElementById('profileGoalSeg');
    if (seg) seg.querySelectorAll('button').forEach(function (b) { b.classList.remove('sel'); });
    if (btn) btn.classList.add('sel');
    var msg = document.getElementById('profileGoalMsg');
    try {
        const res = await fetch('/api/language/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ daily_target: target }) });
        const d = await res.json().catch(function () { return {}; });
        if (res.ok && d.status === 'success') {
            if (msg) { msg.textContent = 'تم حفظ هدفك اليومي: ' + target + ' كلمات'; msg.style.display = 'block'; setTimeout(function () { msg.style.display = 'none'; }, 2500); }
        } else {
            if (msg) { msg.textContent = (d && d.message) || 'تعذّر حفظ الهدف'; msg.style.display = 'block'; }
        }
    } catch (e) {
        if (msg) { msg.textContent = 'تعذّر حفظ الهدف، تحقق من الاتصال'; msg.style.display = 'block'; }
    }
}
function renderWeekChart(days, total, streak) {
    var box = document.getElementById('weekChart');
    if (!box) return;
    if (!days || !days.length) { box.innerHTML = ''; return; }
    var max = 0;
    days.forEach(function (d) { if (d.count > max) max = d.count; });
    box.innerHTML = days.map(function (d, i) {
        var h = max > 0 ? Math.max(5, Math.round(d.count / max * 100)) : 5;
        return '<div class="wcol' + (i === days.length - 1 ? ' today' : '') + '"><b class="en">' + d.count + '</b><div class="wbar" style="height:' + h + '%"></div><span>' + d.label + '</span></div>';
    }).join('');
    var t = document.getElementById('weekChartTotal');
    if (t) t.innerHTML = 'المجموع: <b class="en">' + (total || 0) + '</b> نشاطاً · سلسلتك الحالية: <b class="en">' + (streak || 0) + '</b> أيام متتالية';
}
function renderBadges(data) {
    var box = document.getElementById('profileBadges');
    if (!box) return;
    var defs = [
        { icon: 'fa-check', grad: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', title: 'أول خطوة', sub: 'أكملت أول درس', on: !!data.firstLesson },
        { icon: 'fa-fire', grad: 'linear-gradient(135deg,#fb923c,#ea580c)', title: 'سلسلة 4 أيام', sub: 'تعلّم متواصل', on: data.streak >= 4 },
        { icon: 'fa-star', grad: 'linear-gradient(135deg,#38bdf8,#0369a1)', title: 'نادي الـ100', sub: 'تجاوزت 100 XP', on: data.points >= 100 },
        { icon: 'fa-language', grad: 'linear-gradient(135deg,#22c55e,#15803d)', title: 'قارئ نشيط', sub: 'أتقنت 10 كلمات', on: data.words >= 10 },
        { icon: 'fa-trophy', grad: 'linear-gradient(135deg,#a855f7,#7e22ce)', title: 'بطل الاختبارات', sub: 'أكمل 5 اختبارات', on: data.attempts >= 5 },
        { icon: 'fa-calendar-check', grad: 'linear-gradient(135deg,#f59e0b,#b45309)', title: 'سلسلة 7 أيام', sub: 'أسبوع كامل', on: data.streak >= 7 }
    ];
    var opened = defs.filter(function (b) { return b.on; }).length;
    box.innerHTML = defs.map(function (b) {
        var icon = b.on ? b.icon : 'fa-lock';
        return '<div class="badge' + (b.on ? '' : ' locked') + '"><span class="bicon" style="background:' + b.grad + '"><i class="fa-solid ' + icon + '"></i></span><span>' + b.title + '<br>' + b.sub + '</span></div>';
    }).join('');
    var sub = document.getElementById('badgesSub');
    if (sub) sub.innerHTML = 'فتحت <b class="en">' + opened + '</b> من <b class="en">' + defs.length + '</b> شارات — أكمل الباقي!';
}
async function loadProfilePage() {
    var root = document.getElementById('profilePageRoot');
    if (!root || !isStudentLoggedIn()) return;
    const week = fetch('/api/activity/week').then(r => r.json()).catch(() => null);
    let pf;
    try { pf = await fetchProfile(); } catch (err) { return; }
    if (!pf || pf.status !== 'success' || !pf.stats) return;
    const badgeData = {
        firstLesson: pf.stats.completed_lessons > 0,
        streak: pf.profile.streak_days || 0, points: pf.profile.points || 0,
        words: pf.stats.mastered || 0, attempts: pf.stats.attempts || 0
    };
    setProfileVal('profileWordsMastered', badgeData.words);
    root.querySelectorAll('#profileGoalSeg button').forEach(b => {
        b.classList.toggle('sel', Number(b.dataset.val) === pf.stats.daily_target);
    });
    const wk = await week;
    if (wk && wk.status === 'success') renderWeekChart(wk.days, wk.total, badgeData.streak);
    renderBadges(badgeData);
}
function replaySplash() {
    try { sessionStorage.removeItem('visited'); } catch (e) {}
    showSplashIfNeeded();
}

// 11. التهيئة عند فتح الصفحة
// شاشة الترحيب: تظهر مرة واحدة فقط في الجلسة (sessionStorage) فلا تعود عند
// الرجوع من صفحة فرعية مثل /planner، ويُقفل تمرير الخلفية أثناء ظهورها.
function lockSplashScroll(lock) {
    document.body.style.overflow = lock ? 'hidden' : '';
    document.documentElement.style.overflow = lock ? 'hidden' : '';
}
function dismissSplash() {
    const splash = document.getElementById('splash-screen');
    if (splash && !splash.classList.contains('hidden')) {
        splash.classList.add('splash-fading');
        setTimeout(() => { splash.classList.add('hidden'); splash.classList.remove('splash-fading'); lockSplashScroll(false); }, 450);
    } else { lockSplashScroll(false); }
    try { sessionStorage.setItem('visited', 'true'); } catch (e) {}
    checkForNewPlatformUpdates();
}
function showSplashIfNeeded() {
    let seen = false;
    try { seen = !!sessionStorage.getItem('visited'); } catch (e) {}
    if (seen) return;
    const splash = document.getElementById('splash-screen');
    if (splash) { splash.classList.remove('hidden'); lockSplashScroll(true); }
    // إغلاق تلقائي بعد ~2.2 ثانية كحد أقصى؛ زر «دخول المنصة» اليدوي يبقى.
    setTimeout(function () { dismissSplash(); }, 2200);
}
// الرجوع بزر المتصفح قد يستعيد الصفحة من الذاكرة المؤقتة دون إعادة تحميل؛
// إن كانت الشاشة قد أُغلقت في هذه الجلسة تبقى مخفية ويبقى التمرير مفتوحاً.
window.addEventListener('pageshow', function () {
    let seen = false;
    try { seen = !!sessionStorage.getItem('visited'); } catch (e) {}
    if (seen) {
        const splash = document.getElementById('splash-screen');
        if (splash) splash.classList.add('hidden');
        lockSplashScroll(false);
    }
});
window.addEventListener('DOMContentLoaded', () => {
    __currentAvatar = avatarRecord(STUDENT_AVATAR) ? STUDENT_AVATAR : 'av-01';
    renderHeaderAvatar(__currentAvatar); renderProfileAvatar(__currentAvatar); enhanceCollegeIcons();
    updateThemeIcon();
    syncBottomNav();
    applyYearBadges();
    refreshVipBadges();
    // إن أُنهيت الجلسة (حظر/حذف) يُعرض السبب مرة واحدة بعد الخروج
    if (TERMINATED_REASON === 'banned') showToast('تم حظر هذا الحساب لمخالفة سياسة الموقع', 'error', 8000);
    else if (TERMINATED_REASON === 'deleted') showToast('تم حذف هذا الحساب لمخالفة سياسة الموقع', 'error', 8000);
    if (!STUDENT_ID) showSplashIfNeeded();
    if (isStudentLoggedIn()) {
        loadProfile();
        loadProfilePage();
        updateProgressUI();
    }
});

// فتح أداة عبر ?tool= (من شريط التنقل أو صفحة خدمات) — يعمل من أي صفحة
(function () {
    try {
        var tool = new URLSearchParams(window.location.search).get('tool');
        if (!tool) return;
        // رابط الأداة يفتح نافذة منبثقة — وشاشة الدخول (z-index 9999) فوق النوافذ
        // (z-index 2010) فكانت تغطيها للزائر المسجل خروجه؛ اعتبر الزيارة مسبقة
        // حتى لا تحجب شاشة الدخول النافذة التي جاء المستخدم من أجلها.
        try { sessionStorage.setItem('visited', '1'); } catch (e) {}
        if (tool === 'bot') guardVipPopup('bot', 'المساعد الذكي', 'aiChatBox');
        else if (tool === 'calculator') guardVipPopup('calculator', 'حاسبة المعدل', 'calcBox');
        else if (tool === 'fav') togglePopup('favBox');
        else if (tool === 'updates') openWhatsNewModal();
        history.replaceState(null, '', window.location.pathname + window.location.hash);
    } catch (e) {}
})();
