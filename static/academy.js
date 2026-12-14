function avatarCatalog() { return window.AcademyAvatarArt || {}; }
function avatarRecord(id) {
    var catalog = avatarCatalog(); return Object.prototype.hasOwnProperty.call(catalog, id) ? catalog[id] : null;
}
function avatarLabel(id) { return (avatarRecord(id) || {}).name || 'شخصية الأكاديمية'; }
function avatarSVG(id) {
    var avatar = avatarRecord(id) || avatarRecord('av-01');
    if (!avatar) return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#dbeafe"/><circle cx="32" cy="25" r="10" fill="#2563eb"/><path d="M13 53a19 16 0 0 1 38 0" fill="#2563eb"/></svg>';
    return '<img class="academy-avatar-art" src="data:image/svg+xml,' + encodeURIComponent(avatar.svg) + '" alt="" draggable="false">';
}
function renderHeaderAvatar(id) { var el = document.getElementById('headerAvatar'); if (el) el.innerHTML = avatarSVG(id); }
function renderProfileAvatar(id) { var el = document.getElementById('profileAvatarLarge'); if (el) el.innerHTML = avatarSVG(id); }
/* أيقونة احترافية مميزة لكل كلية حسب اسمها */
window.COLLEGE_ICONS = {
medicine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v5a4 4 0 0 0 8 0V3"/><path d="M6 3H4.5v2A2.5 2.5 0 0 0 7 7.5"/><path d="M14 3h-1.5v2A2.5 2.5 0 0 0 15 7.5"/><circle cx="17" cy="17" r="3.5"/><path d="M17 13.5V11a3 3 0 0 0-3-3"/></svg>',
engineering: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M12 7L5.5 20M12 7l6.5 13M8.2 14.5h7.6"/></svg>',
pharmacy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16v2a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z"/><path d="M14 4l5 5M17 4l-3 3"/></svg>',
dentistry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5.5c-2.6-1.8-6.5-1-7.5 2-.8 2.5.3 5.5 1.2 8.2.7 2.1 1.2 5.3 2.8 5.3 1.9 0 1.3-4.6 3.5-4.6s1.6 4.6 3.5 4.6c1.6 0 2.1-3.2 2.8-5.3.9-2.7 2-5.7 1.2-8.2-1-3-4.9-3.8-7.5-2z"/></svg>',
science: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5.5 8.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-3.5L14 9V3"/><path d="M7.5 14h9"/></svg>',
arts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-2-1.5-4.5-2-8-2v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4c-3.5 0-6 .5-8 2z"/><path d="M12 6v14"/></svg>',
law: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M5 21h14M12 6L5 8m7-2l7 2"/><path d="M3 13l2-5 2 5a3.5 3.5 0 0 1-4 0zM17 13l2-5 2 5a3.5 3.5 0 0 1-4 0z"/></svg>',
business: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/></svg>',
education: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-4 10 4-10 4z"/><path d="M6 11v5c0 1.5 12 1.5 12 0v-5M22 9v5"/></svg>',
computing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6l-5 6 5 6M16 6l5 6-5 6M13 4l-2 16"/></svg>',
agriculture: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19c3-6 7-9 11-11"/></svg>',
landmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 18h14M6 18v-8M10 18v-8M14 18v-8M18 18v-8M2.5 10L12 4l9.5 6z"/></svg>'
};
function collegeIconSVG(name) {
    var n = String(name || '');
    if (n.indexOf('أسنان') !== -1 || n.indexOf('اسنان') !== -1) return window.COLLEGE_ICONS.dentistry;
    if (n.indexOf('صيدل') !== -1) return window.COLLEGE_ICONS.pharmacy;
    if (n.indexOf('طب') !== -1) return window.COLLEGE_ICONS.medicine;
    if (n.indexOf('هندس') !== -1) return window.COLLEGE_ICONS.engineering;
    if (n.indexOf('حاسوب') !== -1 || n.indexOf('حاسب') !== -1 || n.indexOf('تقنية') !== -1 || n.indexOf('ذكاء') !== -1) return window.COLLEGE_ICONS.computing;
    if (n.indexOf('علوم') !== -1) return window.COLLEGE_ICONS.science;
    if (n.indexOf('آداب') !== -1 || n.indexOf('لغات') !== -1 || n.indexOf('لغة') !== -1) return window.COLLEGE_ICONS.arts;
    if (n.indexOf('حقوق') !== -1 || n.indexOf('شريعة') !== -1 || n.indexOf('قانون') !== -1) return window.COLLEGE_ICONS.law;
    if (n.indexOf('تجارة') !== -1 || n.indexOf('إدارة') !== -1 || n.indexOf('اقتصاد') !== -1 || n.indexOf('محاسبة') !== -1) return window.COLLEGE_ICONS.business;
    if (n.indexOf('تربية') !== -1 || n.indexOf('تعليم') !== -1) return window.COLLEGE_ICONS.education;
    if (n.indexOf('زراعة') !== -1) return window.COLLEGE_ICONS.agriculture;
    return window.COLLEGE_ICONS.landmark;
}
function enhanceCollegeIcons(root) { (root || document).querySelectorAll('.college-icon-slot').forEach(function (el) { el.innerHTML = collegeIconSVG(el.getAttribute('data-college') || ''); }); }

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
// واجهتا الخدمات والحساب ضمن الصفحة. بيانات الحساب ومحتوى الفصول تأتي من الخادم عند فتحها.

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
let miniLoaderTimer;
function elegantLoaderMiniHTML(text) {
    if (!miniLoaderTimer) miniLoaderTimer = setInterval(tickMiniLoaders, 300);
    return '<div class="cl-mini" role="status"><div class="cl-spinner"></div><div class="cl-text">' + (text || 'جارٍ التحميل...') + '</div><div class="cl-count"><span class="cl-num">0</span>%</div><div class="cl-bar"><div class="cl-fill"></div></div></div>';
}
function tickMiniLoaders() {
    const numbers = document.querySelectorAll('.cl-mini .cl-num');
    if (!numbers.length) {
        clearInterval(miniLoaderTimer);
        miniLoaderTimer = null;
        return;
    }
    numbers.forEach(function (num) {
        var root = num.closest('.cl-mini');
        if (!root || !root.isConnected) return;
        var v = parseInt(num.textContent || '0', 10) || 0;
        if (v >= 90) return;
        v = Math.min(90, v + Math.floor(Math.random() * 4) + 1);
        num.textContent = String(v);
        var f = root.querySelector('.cl-fill');
        if (f) f.style.width = v + '%';
    });
}

/* فقاعة البوت (جولة 5.1): تظهر في صفحات الرئيسية (الكتالوج) فقط، وتُخفى في مركز الخدمات وأي ?tool= وأثناء فتح الاختبار؛ وتختفي أثناء التمرير للأسفل حتى لا تغطي أزرار البطاقات */
var __botBubbleLastScrollY = 0, __botBubbleScrollHidden = false, __botBubbleRaf = false;
function __botBubbleInQuiz() {
    var qv = document.getElementById('quiz-view'), rv = document.getElementById('result-view');
    return !!((qv && !qv.classList.contains('hidden')) || (rv && !rv.classList.contains('hidden')));
}
// Observe the small rectangle occupied by the bot. No full-grid layout reads on scroll.
let bubbleObserver;
const coveredButtons = new Set();
function observeCardButtons() {
    if (bubbleObserver) bubbleObserver.disconnect();
    coveredButtons.clear();
    if (window.IntersectionObserver) {
        const bottom = matchMedia('(max-width: 768px)').matches ? 106 : 20;
        const top = Math.max(0, window.innerHeight - bottom - 57);
        const right = Math.max(0, document.documentElement.clientWidth - 77);
        bubbleObserver = new IntersectionObserver((entries, observer) => {
            if (observer !== bubbleObserver) return;
            for (const entry of entries) {
                if (entry.isIntersecting) coveredButtons.add(entry.target);
                else coveredButtons.delete(entry.target);
            }
            syncBotBubble();
        }, { rootMargin: '-' + top + 'px -' + right + 'px -' + bottom + 'px -20px' });
        document.querySelectorAll('.card-btn').forEach(btn => bubbleObserver.observe(btn));
    }
    syncBotBubble();
}
function __botBubbleOverlapsCardBtn() {
    if (bubbleObserver) return coveredButtons.size > 0;
    const bottom = window.innerHeight - (window.innerWidth <= 768 ? 106 : 20);
    return Array.from(document.querySelectorAll('.card-btn')).some(button => {
        const r = button.getBoundingClientRect();
        return r.left < 77 && r.right > 20 && r.top < bottom && r.bottom > bottom - 57;
    });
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
    b.classList.toggle('bubble-hidden', show && (__botBubbleScrollHidden || __botBubbleOverlapsCardBtn()));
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
window.addEventListener('resize', observeCardButtons);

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
    // Only inert markup from this document. Account values and lesson links
    // are never kept here. The profile endpoint is read again on each visit.
    const shells = new Map();
    for (const view of ['services_hub', 'profile']) {
        const template = document.getElementById('shell-' + view);
        if (template) shells.set(view, template.content.querySelector('.main-content'));
        else if (main.dataset.view === view) shells.set(view, main.cloneNode(true));
    }

    function isCatalogUrl(u) {
        if (u.origin !== location.origin || u.pathname !== '/') return false;
        var keys = Array.from(u.searchParams.keys());
        for (var i = 0; i < keys.length; i++) {
            if (keys[i] === 'tool') return false;
            if (keys[i] === 'page') {
                if (keys.length !== 1 || !['services', 'profile'].includes(u.searchParams.get('page'))) return false;
                continue;
            }
            if (CATALOG_PARAMS.indexOf(keys[i]) === -1) return false;
        }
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
        // Dropping the detached button also releases the old quiz and its question list.
        if (quizState.button && !quizState.button.isConnected) {
            clearTimeout(pendingEndQuizTimer);
            quizState = { questions: [] };
        }
        if (main.dataset.view === 'profile' && STUDENT_ID) {
            bindAvatarPicker();
            renderProfileAvatar(__currentAvatar);
            loadProfile();
            loadProfilePage();
        }
        const favItem = document.getElementById('moreFavorites');
        if (favItem) favItem.style.display = main.dataset.view === 'services_hub' ? 'none' : '';
        applyYearBadges();
        refreshVipBadges();
        updateProgressUI();
        updateThemeIcon();
        syncBottomNav();
        observeCardButtons();
    }
    function scrollToHash(hash) {
        var el = document.getElementById(hash.slice(1));
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'instant' });
    }
    function scrollTopNow() {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    let entrance;
    function animateMainIn() {
        if (entrance) entrance.cancel();
        if (main.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // All cards are readable together, including the last one in a long list.
            entrance = main.animate([{ transform: 'translateY(3px)' }, { transform: 'none' }],
                                    { duration: 105, easing: 'ease-out' });
        }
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
            const page = new URL(url).searchParams.get('page');
            const shell = shells.get(page === 'services' ? 'services_hub' : page);
            let next;
            if (shell) {
                next = shell.cloneNode(true);
            } else {
                const html = await fragment(url);
                if (token !== navigation) return;
                next = new DOMParser().parseFromString(html, 'text/html').querySelector('.main-content');
                if (!next || next.dataset.view !== 'content') throw new Error('Invalid fragment');
            }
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
        if (st.step === 'subjects') {
            var slot = document.getElementById('subjectsSlot');
            if (slot) slot.innerHTML = cascadeSubjectsGridHTML(CATALOG_DATA, st.college, st.year, st.term);
        }
        animateMainIn();
        syncCascadeNav(st.step);
        if (opts.push) {
            history.pushState({ pjax: true }, '', cascadeUrlFor(st));
            lastPjaxUrl = location.origin + location.pathname + location.search;
        }
        scrollTopNow();
        afterSwap();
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
        if (!isCatalogUrl(u)) return;
        if (samePage) {
            if (!u.hash && a.closest('.nav-links, .mobile-bottom-nav, .compact-user-pill')) {
                e.preventDefault();
                navigation++;
                hideVeil();
                closeAllPopups();
                scrollTopNow();
            }
            return;
        }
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
        let text = el.textContent, badge = '';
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
let searchIndex;
let searchGeneration = 0;
function buildSearchIndex(catalog) {
    const items = [];
    const add = (text, label, params, anchor) => {
        items.push({ key: searchKey(text), label, params, anchor });
    };
    for (const name of _sortCollegeNamesJS(Object.keys(catalog))) {
        const college = catalog[name];
        for (const y of _sortYearsJS(Object.keys(college.years))) {
            const year = college.years[y];
            for (const t of _sortTermsJS(Object.keys(year.terms))) {
                const semester = year.terms[t];
                for (const subject of semester.subjects) {
                    const label = [subject.name, year.name, semester.name, college.name].join(' · ');
                    add(label, label, {subject: subject.id});
                    for (const [type, content] of Object.entries(subject.types)) {
                        for (const chapter of content.chapters) {
                            const params = {subject: subject.id, type, chapter: chapter.name};
                            add(chapter.name, chapter.name + ' · ' + label, params);
                            for (const lesson of chapter.lessons) {
                                add(lesson.title, [lesson.title, subject.name, college.name].join(' · '),
                                    params, '#lesson-' + lesson.id);
                            }
                        }
                    }
                }
            }
        }
    }
    return items;
}
function searchItems() {
    const generation = ++searchGeneration;
    const term = searchKey(document.getElementById('searchInput')?.value);
    const results = document.getElementById('catalogResults');
    if (!results) {
        document.querySelectorAll('.grid-container .card, .content-list .list-item').forEach(c => {
            c.style.display = searchKey(c.textContent).includes(term) ? '' : 'none';
        });
        return;
    }
    results.replaceChildren();
    if (!term) return;
    if (!searchIndex) searchIndex = buildSearchIndex(CATALOG_DATA);
    let i = 0;
    function drawBatch() {
        if (generation !== searchGeneration || !results.isConnected) return;
        const batch = document.createDocumentFragment();
        for (; i < searchIndex.length && batch.childElementCount < 32; i++) {
            const item = searchIndex[i];
            if (!item.key.includes(term)) continue;
            const link = document.createElement('a');
            link.className = 'card';
            link.textContent = item.label;
            link.href = '/?' + new URLSearchParams(item.params) + (item.anchor || '');
            batch.append(link);
        }
        results.append(batch);
        if (i < searchIndex.length) requestAnimationFrame(drawBatch);
        else if (!results.childElementCount) results.innerHTML = '<p role="status">لا توجد نتائج مطابقة</p>';
    }
    drawBatch();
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
            location.reload();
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
        if (IS_ADMIN) { switchAdminTab('review', null); }
        else if (IS_STORE_MANAGER) { switchAdminTab('my_stores', null); }
        else { switchAdminTab('content', null); }
    } else {
        togglePopup('loginBox');
    }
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
        const res = await fetch('/api/updates?latest=1'); const updates = await res.json();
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
    const startButton = document.getElementById('startQuizBtn');
    if (!startButton || (quizState.busy && quizState.button === startButton)) return;
    const subject = JSON.parse(startButton.dataset.subject);
    quizState = { button: startButton, subject, questions: [] };
    const name = document.getElementById('studentNameInput').value.trim();
    const _qm = document.getElementById('quizStartMsg'); if (_qm) _qm.className = 'form-msg error';
    if(!name) { showQuizStartError("أدخل اسمك الكريم للبدء."); return; }
    quizState.busy = true;
    quizState.studentName = name; quizState.chapterName = chapter; quizState.currentQ = 0;
    document.getElementById('startQuizBtn').innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> جاري التحميل...';
    try {
        const params = new URLSearchParams({ chapter, subject: subject.name,
            year: subject.year, term: subject.term, college: subject.college });
        if (subject.subject_id) params.set('subject_id', subject.subject_id);
        if (practice) params.set('practice', '1');
        const res = await fetch('/api/quiz?' + params);
        if (!startButton.isConnected) return;
        if (!res.ok) {
            showQuizStartError("خطأ في جلب بيانات الاختبار.");
            document.getElementById('startQuizBtn').innerHTML = 'بدء الاختبار <i class="fa-solid fa-rocket"></i>';
            return;
        }
        const data = await res.json();
        if (!startButton.isConnected) return;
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
        if (!startButton.isConnected) return;
        showQuizStartError("خطأ في جلب بيانات الاختبار.");
        document.getElementById('startQuizBtn').innerHTML = 'بدء الاختبار';
    } finally {
        if (quizState.button === startButton) quizState.busy = false;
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
    const attempt = quizState;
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
                    ...quizState.subject, subject: quizState.subject.name, chapter: quizState.chapterName,
                    practice: quizState.practice,
                    answers: Object.fromEntries(quizState.questions.map(q => [q.id, q.selectedOpt]))
                })
            });
            const data = await res.json();
            if (attempt !== quizState || !attempt.button.isConnected) return;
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
function bindAvatarPicker() {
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
}
bindAvatarPicker();

function setProfileVal(id, v) { var el = document.getElementById(id); if (el) { el.innerText = v; el.classList.remove('profile-loading'); } }
let profileRequest;
function fetchProfile() {
    if (!profileRequest) profileRequest = fetch('/api/profile?summary=1', { cache: 'no-store' })
        .then(async response => {
            if (response.status === 401 || response.redirected) {
                location.reload();
                throw new Error('Session changed');
            }
            const data = await response.json();
            if (data.student && data.student.id !== STUDENT_ID) {
                location.reload();
                throw new Error('Account changed');
            }
            return data;
        }).finally(() => { profileRequest = null; });
    return profileRequest;
}
async function loadProfile() {
    const root = document.getElementById('profilePageRoot');
    if (!isStudentLoggedIn() || !root) return;
    try {
        const data = await fetchProfile();
        if (!root.isConnected) return;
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
    } catch(e) { if (!root.isConnected) return; setProfileVal('profileLevel', 'المستوى 1'); setProfileVal('profilePoints', 0); setProfileVal('profileStreak', 0); setProfileVal('profileLangStreak', 0); setProfileVal('levelRingNum', 1); setProfileVal('levelRingCaption', '0 XP \u2014 100 XP للمستوى التالي'); setProfileVal('profileStatXp', 0); setProfileVal('profileStatStreak', 0); setProfileVal('profileLevelBadge', 'Lv 1'); setProfileVal('profileXpNow', 0); setProfileVal('profileXpGoal', 100); }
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
    if (!root.isConnected || !pf || pf.status !== 'success' || !pf.stats) return;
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
    if (!root.isConnected) return;
    if (wk && wk.status === 'success') renderWeekChart(wk.days, wk.total, badgeData.streak);
    renderBadges(badgeData);
}
function replaySplash() {
    try { sessionStorage.removeItem('visited'); } catch (e) {}
    showSplashIfNeeded(true);
}

// 11. التهيئة عند فتح الصفحة
// شاشة الترحيب: تظهر مرة واحدة فقط في الجلسة (sessionStorage) فلا تعود عند
// الرجوع من صفحة فرعية مثل /planner، ويُقفل تمرير الخلفية أثناء ظهورها.
function lockSplashScroll(lock) {
    document.body.style.overflow = lock ? 'hidden' : '';
    document.documentElement.style.overflow = lock ? 'hidden' : '';
}
let splashTimer;
function dismissSplash() {
    clearTimeout(splashTimer);
    const splash = document.getElementById('splash-screen');
    if (splash && !splash.classList.contains('hidden')) {
        lockSplashScroll(false);
        splash.classList.add('splash-fading');
        setTimeout(() => { splash.classList.add('hidden'); splash.classList.remove('splash-fading'); }, 180);
    } else { lockSplashScroll(false); }
    try { sessionStorage.setItem('visited', 'true'); } catch (e) {}
    checkForNewPlatformUpdates();
}
function showSplashIfNeeded(replay = false) {
    let seen = false;
    try { seen = !!sessionStorage.getItem('visited'); } catch (e) {}
    if (seen) return;
    const splash = document.getElementById('splash-screen');
    if (splash) { splash.classList.remove('hidden'); lockSplashScroll(true); }
    clearTimeout(splashTimer);
    splashTimer = setTimeout(dismissSplash, replay ? 2200 : 650);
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
    applyYearBadges();
    refreshVipBadges();
    syncBottomNav();
    observeCardButtons();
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
