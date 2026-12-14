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
