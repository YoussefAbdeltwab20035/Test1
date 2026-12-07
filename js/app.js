/* ============================================================================
   SMART EDUCATION PLATFORM — REACTIVE CONTROLLER & BILINGUAL ROLE VIEWS
   ============================================================================ */

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return { ...createInitialState(), ...JSON.parse(raw) };
  } catch (e) {
    return createInitialState();
  }
}

let state = loadState();
let activeCharts = [];
let chatStep = 0;
let chatAnswers = [];
let chatExtraMessages = [];
let userSearchQuery = '';
let userRoleFilter = 'all';
let commFilter = 'All';
let workspaceAiHistory = [
  { sender: 'bot', text: 'Hi! Ask me about the current lesson concepts, HTML/CSS/JS errors, or ask for a hint (I will guide you without giving away full graded solutions).' }
];

function isAr() {
  return state?.lang === 'ar';
}

function t(key) {
  const lang = state?.lang || 'en';
  return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
}

function trText(en, ar) {
  return isAr() && ar ? ar : en;
}

function trStatus(status) {
  return isAr() && STATUS_AR[status] ? STATUS_AR[status] : status;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Could not save state to localStorage', e);
  }
}

function addLog(action) {
  const actor = state.currentUserEmail || 'system';
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  state.logs.unshift({ id: 'log-' + Date.now(), actor, action, time: now });
  if (state.logs.length > 40) state.logs.pop();
}

function pushNotification(role, text) {
  state.notifications.unshift({
    id: 'n-' + Date.now() + Math.random().toString(16).slice(2, 5),
    role,
    text,
    read: false,
    date: new Date().toISOString().slice(0, 10)
  });
}

function showToast(message, type = 'info') {
  const root = document.getElementById('toastRoot');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const icon = type === 'success' ? 'check-circle' : type === 'danger' ? 'alert-circle' : type === 'warning' ? 'alert-triangle' : 'info';
  el.innerHTML = `<i data-lucide="${icon}" style="width:18px;height:18px;flex-shrink:0;"></i><span>${escapeHtml(message)}</span>`;
  root.appendChild(el);
  if (window.lucide) lucide.createIcons({ nodes: [el] });
  setTimeout(() => el.remove(), 3600);
}

function openModal(html, wide = false) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = `
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box ${wide ? 'wide' : ''}">${html}</div>
    </div>`;
  if (window.lucide) lucide.createIcons({ nodes: [root] });
}

function closeModal() {
  document.getElementById('modalRoot').innerHTML = '';
}

function confirmAction(title, message, onConfirm) {
  openModal(`
    <h3 class="mb-2">${escapeHtml(title)}</h3>
    <p class="text-muted text-sm mb-4">${escapeHtml(message)}</p>
    <div class="flex justify-end gap-2">
      <button class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
      <button class="btn btn-danger" id="confirmProceedBtn">${trText('Confirm', 'تأكيد')}</button>
    </div>
  `);
  document.getElementById('confirmProceedBtn').onclick = () => {
    closeModal();
    onConfirm();
  };
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCurrentUser() {
  if (!state.currentUserEmail) return null;
  return state.users.find(u => u.email === state.currentUserEmail) || null;
}

function statusBadge(status) {
  const map = {
    'Approved': 'badge-success',
    'Published': 'badge-success',
    'Active': 'badge-success',
    'Completed': 'badge-success',
    'Pending': 'badge-warning',
    'Pending Approval': 'badge-warning',
    'Pending Review': 'badge-warning',
    'Under Review': 'badge-blue',
    'Interview Scheduled': 'badge-purple',
    'Revision Required': 'badge-warning',
    'Rejected': 'badge-danger',
    'Suspended': 'badge-danger',
    'Draft': 'badge-navy',
    'Submitted': 'badge-blue',
    'Archived': 'badge-navy'
  };
  return `<span class="badge ${map[status] || 'badge-navy'}">${escapeHtml(trStatus(status))}</span>`;
}

// ---------- AUTH & NAVIGATION ----------
function selectLoginRole(role) {
  state.selectedLoginRole = role;
  render();
}

function loginAsRole(role) {
  const demoEmails = {
    admin: 'admin@smartedu.com',
    student: 'student@smartedu.com',
    instructor: 'instructor@smartedu.com',
    mentor: 'mentor@smartedu.com'
  };
  const email = demoEmails[role] || 'student@smartedu.com';
  const user = state.users.find(u => u.email === email);
  if (user && user.status === 'Suspended') {
    showToast(trText('This account is suspended. Contact Admin.', 'هذا الحساب موقوف. تواصل مع الإدارة.'), 'danger');
    return;
  }
  state.currentUserEmail = email;
  state.activeTab = 'overview';
  saveState();
  showToast(trText(`Signed in as ${user.name} (${role.toUpperCase()})`, `تم تسجيل الدخول كـ ${user.name}`), 'success');
  render();
}

function loginWithEmail() {
  const email = document.getElementById('loginEmailInput')?.value.trim().toLowerCase();
  const user = state.users.find(u => u.email.toLowerCase() === email);
  if (!user) {
    showToast(trText('Demo user not found. Try selecting a role card above.', 'المستخدم غير موجود. اختر أحد الأدوار التجريبية.'), 'danger');
    return;
  }
  if (user.status === 'Suspended') {
    showToast(trText('Account is suspended.', 'الحساب موقوف.'), 'danger');
    return;
  }
  state.currentUserEmail = user.email;
  state.activeTab = 'overview';
  saveState();
  showToast(trText(`Welcome back, ${user.name}!`, `مرحباً بعودتك يا ${user.name}!`), 'success');
  render();
}

function logout() {
  state.currentUserEmail = null;
  saveState();
  render();
}

function toggleLanguage() {
  state.lang = state.lang === 'en' ? 'ar' : 'en';
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  saveState();
  render();
}

function setTab(tabId) {
  state.activeTab = tabId;
  saveState();
  closeMobileSidebar();
  render();
}

function toggleMobileSidebar() {
  document.getElementById('sidebarEl')?.classList.toggle('open');
  document.getElementById('sidebarBackdrop')?.classList.toggle('open');
}

function closeMobileSidebar() {
  document.getElementById('sidebarEl')?.classList.remove('open');
  document.getElementById('sidebarBackdrop')?.classList.remove('open');
}

function resetDemoData() {
  confirmAction(
    trText('Reset Demo Data', 'إعادة ضبط البيانات التجريبية'),
    trText('This will restore all users, courses, progress, and projects to initial graduation demo state.', 'سيتم استعادة جميع المستخدمين والدورات والتقدم والمشاريع للحالة الافتراضية.'),
    () => {
      const currentLang = state.lang;
      localStorage.removeItem(STORAGE_KEY);
      state = createInitialState();
      state.lang = currentLang;
      chatStep = 0;
      chatAnswers = [];
      chatExtraMessages = [];
      saveState();
      showToast(trText('Demo data reset successfully.', 'تمت إعادة ضبط البيانات بنجاح.'), 'success');
      render();
    }
  );
}

// ---------- REGISTRATION & APPLICATION MODALS ----------
function openStudentRegisterModal() {
  openModal(`
    <h3 class="mb-2">${t('registerStudent')}</h3>
    <p class="text-sm text-muted mb-4">${trText('Step 1 of the Student Journey — Create your learner profile.', 'الخطوة ١ في رحلة الطالب — أنشئ ملفك التعليمي.')}</p>
    <form onsubmit="submitStudentRegistration(event)">
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Full Name', 'الاسم الكامل')}</label><input required id="regName" class="form-control" placeholder="e.g. Mariam Adel" /></div>
        <div class="form-group"><label class="form-label">${trText('Email', 'البريد الإلكتروني')}</label><input required type="email" id="regEmail" class="form-control" placeholder="mariam@example.com" /></div>
      </div>
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Password (Demo)', 'كلمة المرور (تجريبي)')}</label><input required type="password" id="regPass" class="form-control" value="demo1234" /></div>
        <div class="form-group"><label class="form-label">${trText('Educational Background', 'الخلفية التعليمية')}</label><input required id="regBg" class="form-control" placeholder="CS Student" /></div>
      </div>
      <div class="form-group"><label class="form-label">${trText('Previous Experience', 'الخبرة السابقة')}</label><input id="regExp" class="form-control" /></div>
      <div class="form-group"><label class="form-label">${trText('Career Interests', 'الاهتمامات المهنية')}</label><input id="regInt" class="form-control" /></div>
      <div class="flex justify-between mt-4">
        <button type="button" class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
        <button type="submit" class="btn btn-primary">${trText('Create Student Account', 'إنشاء حساب طالب')}</button>
      </div>
    </form>
  `);
}

function submitStudentRegistration(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  if (state.users.some(u => u.email === email)) {
    showToast(trText('Email already registered.', 'البريد الإلكتروني مسجل بالفعل.'), 'warning');
    return;
  }
  state.users.push({
    email, name, role: 'student', status: 'Active',
    joined: new Date().toISOString().slice(0, 10),
    headline: 'New Learner',
    background: document.getElementById('regBg').value,
    experience: document.getElementById('regExp').value,
    interests: document.getElementById('regInt').value
  });
  state.portfolio.fullName = name;
  state.currentUserEmail = email;
  state.activeTab = 'fundamentals';
  addLog(`New student registered: ${name}`);
  saveState();
  closeModal();
  showToast(trText(`Welcome, ${name}! Start with Fundamentals Assessment.`, `مرحباً ${name}! ابدأ بتقييم الأساسيات.`), 'success');
  render();
}

function openInstructorApplyModal() {
  openModal(`
    <h3 class="mb-2">${t('applyInstructor')}</h3>
    <p class="text-sm text-muted mb-4">${trText('Only Admin-approved instructors can publish courses.', 'المدربون المعتمدون من الإدارة فقط يمكنهم نشر الدورات.')}</p>
    <form onsubmit="submitInstructorApp(event)">
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Full Name', 'الاسم الكامل')}</label><input required id="iaName" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${trText('Email', 'البريد الإلكتروني')}</label><input required type="email" id="iaEmail" class="form-control" /></div>
      </div>
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Specialization', 'التخصص')}</label><input required id="iaSpec" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${trText('Experience', 'سنوات الخبرة')}</label><input required id="iaExp" class="form-control" /></div>
      </div>
      <div class="form-group"><label class="form-label">${trText('Qualifications', 'المؤهلات العلمية')}</label><input required id="iaQual" class="form-control" /></div>
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Portfolio URL', 'رابط الأعمال')}</label><input required type="url" id="iaPort" class="form-control" placeholder="https://github.com/..." /></div>
        <div class="form-group"><label class="form-label">${trText('CV URL', 'رابط السيرة الذاتية')}</label><input required type="url" id="iaCv" class="form-control" placeholder="https://..." /></div>
      </div>
      <div class="form-group"><label class="form-label">${trText('Short Introduction', 'نبذة مختصرة')}</label><textarea required id="iaIntro" class="form-control"></textarea></div>
      <div class="flex justify-between mt-4">
        <button type="button" class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
        <button type="submit" class="btn btn-primary">${trText('Submit Application', 'إرسال الطلب')}</button>
      </div>
    </form>
  `);
}

function submitInstructorApp(e) {
  e.preventDefault();
  const name = document.getElementById('iaName').value.trim();
  state.instructorApps.unshift({
    id: 'iapp-' + Date.now(),
    name,
    email: document.getElementById('iaEmail').value.trim().toLowerCase(),
    specialization: document.getElementById('iaSpec').value.trim(),
    experience: document.getElementById('iaExp').value.trim(),
    qualifications: document.getElementById('iaQual').value.trim(),
    portfolioUrl: document.getElementById('iaPort').value.trim(),
    cvUrl: document.getElementById('iaCv').value.trim(),
    intro: document.getElementById('iaIntro').value.trim(),
    status: 'Pending',
    internalNotes: ''
  });
  pushNotification('admin', `New Instructor application submitted by ${name}.`);
  addLog(`Instructor application submitted by ${name}`);
  saveState();
  closeModal();
  showToast(trText('Instructor application submitted for Admin review!', 'تم إرسال طلب المدرب لمراجعة الإدارة!'), 'success');
  render();
}

function openMentorApplyModal() {
  openModal(`
    <h3 class="mb-2">${t('applyMentor')}</h3>
    <p class="text-sm text-muted mb-4">${trText('Approved Mentors perform human evaluation on student projects.', 'الموجهون المعتمدون يقومون بالتقييم البشري لمشاريع الطلاب.')}</p>
    <form onsubmit="submitMentorApp(event)">
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Full Name', 'الاسم الكامل')}</label><input required id="maName" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${trText('Email', 'البريد الإلكتروني')}</label><input required type="email" id="maEmail" class="form-control" /></div>
      </div>
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Specialization', 'التخصص')}</label><input required id="maSpec" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${trText('Professional Experience', 'الخبرة العملية')}</label><input required id="maExp" class="form-control" /></div>
      </div>
      <div class="form-group"><label class="form-label">${trText('Previous Projects', 'المشاريع السابقة')}</label><input required id="maProj" class="form-control" /></div>
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Portfolio URL', 'رابط الأعمال')}</label><input required type="url" id="maPort" class="form-control" placeholder="https://github.com/..." /></div>
        <div class="form-group"><label class="form-label">${trText('Qualifications', 'المؤهلات')}</label><input required id="maQual" class="form-control" /></div>
      </div>
      <div class="flex justify-between mt-4">
        <button type="button" class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
        <button type="submit" class="btn btn-primary">${trText('Submit Mentor Application', 'إرسال طلب الموجه')}</button>
      </div>
    </form>
  `);
}

function submitMentorApp(e) {
  e.preventDefault();
  const name = document.getElementById('maName').value.trim();
  state.mentorApps.unshift({
    id: 'mapp-' + Date.now(),
    name,
    email: document.getElementById('maEmail').value.trim().toLowerCase(),
    specialization: document.getElementById('maSpec').value.trim(),
    experience: document.getElementById('maExp').value.trim(),
    previousProjects: document.getElementById('maProj').value.trim(),
    portfolioUrl: document.getElementById('maPort').value.trim(),
    qualifications: document.getElementById('maQual').value.trim(),
    status: 'Pending',
    internalNotes: ''
  });
  pushNotification('admin', `New Mentor application submitted by ${name}.`);
  addLog(`Mentor application submitted by ${name}`);
  saveState();
  closeModal();
  showToast(trText('Mentor application submitted for Admin review!', 'تم إرسال طلب الموجه لمراجعة الإدارة!'), 'success');
  render();
}

// ---------- LOGIN VIEW ----------
function renderLoginView() {
  const roles = [
    { id: 'student', title: t('roleStudent'), email: 'student@smartedu.com', icon: 'graduation-cap', desc: trText('Career discovery, interactive roadmap, coding lab, final project & verified portfolio.', 'اكتشاف المسار، الخارطة التفاعلية، مختبر البرمجة، المشروع النهائي والملف الموثق.') },
    { id: 'instructor', title: t('roleInstructor'), email: 'instructor@smartedu.com', icon: 'book-open', desc: trText('Create courses, lessons, quizzes, tasks & monitor enrolled students.', 'إنشاء الدورات والدروس والاختبارات والمهام ومتابعة تقدم الطلاب.') },
    { id: 'mentor', title: t('roleMentor'), email: 'mentor@smartedu.com', icon: 'award', desc: trText('Human rubric evaluation of student final projects & routed tasks.', 'التقييم البشري لمشاريع التخرج وفق معايير احترافية وإرسال الملاحظات.') },
    { id: 'admin', title: t('roleAdmin'), email: 'admin@smartedu.com', icon: 'shield-check', desc: trText('Approve instructors, mentors, courses, assign projects & manage platform.', 'اعتماد المدربين والموجهين والدورات، وتعيين المشاريع وإدارة المنصة.') }
  ];

  return `
    <div class="login-page">
      <div class="login-shell">
        <div style="color:#fff;">
          <div class="flex items-center gap-3 mb-4">
            <div class="brand-logo" style="width:48px;height:48px;font-size:1.3rem;">AT</div>
            <div>
              <h1 style="font-size:1.85rem;font-weight:800;line-height:1.15;">${t('appTitle')}</h1>
              <p style="color:#93C5FD;font-size:0.95rem;">${t('appSubtitle')}</p>
            </div>
          </div>
          <p style="color:#CBD5E1;font-size:1rem;margin-bottom:1.5rem;">
            ${trText(
              'Connecting structured learning, practical coding labs, automated & AI-assisted checks, human mentor evaluation, and verified evidence-based student portfolios.',
              'منصة متكاملة تربط التعلم المنظم بالتدريب العملي، والتقييم الآلي والذكي، وتقييم الموجه البشري، لإنتاج ملف أعمال (Portfolio) موثق بالمهارات.'
            )}
          </p>
          <div class="grid grid-2" style="gap:0.85rem;margin-bottom:1.5rem;">
            <div style="background:rgba(255,255,255,0.08);padding:0.9rem;border-radius:12px;border:1px solid rgba(255,255,255,0.12);">
              <div class="font-bold" style="color:#60A5FA;">${trText('3-Tier Evaluation', 'تقييم ثلاثي المستويات')}</div>
              <div class="text-xs" style="color:#E2E8F0;">${trText('Automated Quizzes + AI-Assisted Checks + Human Mentor Rubrics', 'اختبارات آلية + فحص ذكي مساعد + تقييم موجه بشري')}</div>
            </div>
            <div style="background:rgba(255,255,255,0.08);padding:0.9rem;border-radius:12px;border:1px solid rgba(255,255,255,0.12);">
              <div class="font-bold" style="color:#34D399;">${trText('Verified Portfolio', 'ملف أعمال موثق')}</div>
              <div class="text-xs" style="color:#E2E8F0;">${trText('Only Mentor-approved projects earn Verified Portfolio badges', 'المشاريع المعتمدة من الموجه فقط تحصل على شارة التوثيق')}</div>
            </div>
          </div>
          <div class="flex gap-2 wrap">
            <button class="btn btn-outline btn-sm" onclick="toggleLanguage()" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.25);">
              <i data-lucide="globe" style="width:15px;height:15px;"></i> ${t('language')}
            </button>
            <button class="btn btn-outline btn-sm" onclick="openStudentRegisterModal()" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.25);">
              <i data-lucide="user-plus" style="width:15px;height:15px;"></i> ${t('registerStudent')}
            </button>
            <button class="btn btn-outline btn-sm" onclick="openInstructorApplyModal()" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.25);">
              ${t('applyInstructor')}
            </button>
            <button class="btn btn-outline btn-sm" onclick="openMentorApplyModal()" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.25);">
              ${t('applyMentor')}
            </button>
          </div>
        </div>

        <div class="card" style="padding:1.6rem;">
          <div class="flex items-center justify-between mb-2">
            <h2 style="font-size:1.2rem;color:var(--navy);">${t('loginTitle')}</h2>
            <span class="badge badge-blue">${trText('Prototype Demo', 'نسخة عرض')}</span>
          </div>
          <p class="text-sm text-muted mb-4">${t('loginSub')}</p>

          <div class="grid grid-2" style="gap:0.75rem;margin-bottom:1rem;">
            ${roles.map(r => `
              <button class="role-card ${state.selectedLoginRole === r.id ? 'selected' : ''}" onclick="selectLoginRole('${r.id}')">
                <div class="flex items-center gap-2 mb-1">
                  <i data-lucide="${r.icon}" style="width:18px;height:18px;color:var(--blue);"></i>
                  <span class="font-bold" style="color:var(--navy);">${r.title}</span>
                </div>
                <div class="text-xs font-semibold" style="color:var(--blue);">${r.email}</div>
                <div class="text-xs text-muted mt-2">${r.desc}</div>
              </button>
            `).join('')}
          </div>

          <button class="btn btn-primary w-full" style="padding:0.75rem;font-size:1rem;" onclick="loginAsRole('${state.selectedLoginRole}')">
            <i data-lucide="log-in" style="width:18px;height:18px;"></i>
            ${t('signInBtn')} (${state.selectedLoginRole.toUpperCase()})
          </button>

          <div style="border-top:1px solid var(--border);margin:1.1rem 0;padding-top:1rem;">
            <label class="form-label">${trText('Or enter any registered demo email', 'أو أدخل أي بريد إلكتروني مسجل')}</label>
            <div class="flex gap-2">
              <input id="loginEmailInput" class="form-control" placeholder="student@smartedu.com" />
              <button class="btn btn-navy" onclick="loginWithEmail()">${trText('Go', 'دخول')}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ---------- NAV ITEMS & NOTIFICATIONS ----------
function getNavItems(role) {
  if (role === 'student') {
    return [
      { section: trText('Journey', 'رحلة البدء') },
      { id: 'overview', label: t('overview'), icon: 'layout-dashboard' },
      { id: 'fundamentals', label: t('fundamentals'), icon: 'check-square' },
      { id: 'careerExplore', label: t('careerExplore'), icon: 'compass' },
      { id: 'aiDiscovery', label: t('aiDiscovery'), icon: 'sparkles' },
      { id: 'placementTest', label: t('placementTest'), icon: 'clipboard-check' },
      { section: trText('Learning & Evidence', 'التعلم والتوثيق') },
      { id: 'roadmap', label: t('roadmap'), icon: 'map' },
      { id: 'workspace', label: t('workspace'), icon: 'code-2' },
      { id: 'finalProject', label: t('finalProject'), icon: 'folder-git-2' },
      { id: 'portfolio', label: t('portfolio'), icon: 'award' },
      { section: trText('Ecosystem', 'المجتمع والوظائف') },
      { id: 'community', label: t('community'), icon: 'message-square' },
      { id: 'careers', label: t('careers'), icon: 'briefcase' }
    ];
  }
  if (role === 'instructor') {
    return [
      { section: trText('Teaching', 'التدريس') },
      { id: 'overview', label: t('overview'), icon: 'layout-dashboard' },
      { id: 'myCourses', label: t('myCourses'), icon: 'book-open' },
      { id: 'studentMonitor', label: t('studentMonitor'), icon: 'users' },
      { id: 'community', label: t('community'), icon: 'message-square' }
    ];
  }
  if (role === 'mentor') {
    return [
      { section: trText('Human Evaluation', 'التقييم البشري') },
      { id: 'overview', label: t('overview'), icon: 'layout-dashboard' },
      { id: 'reviewQueue', label: t('reviewQueue'), icon: 'file-check-2', badge: state.projects.filter(p => p.assignedMentorEmail === state.currentUserEmail && ['Pending Review', 'Under Review'].includes(p.status)).length },
      { id: 'taskReviews', label: t('taskReviews'), icon: 'check-circle-2', badge: state.taskSubmissions.filter(ts => ts.status === 'Pending Review').length },
      { id: 'community', label: t('community'), icon: 'message-square' }
    ];
  }
  return [
    { section: trText('Platform Control', 'إدارة المنصة') },
    { id: 'overview', label: t('overview'), icon: 'layout-dashboard' },
    { id: 'userMgmt', label: t('userMgmt'), icon: 'users' },
    { id: 'instructorApps', label: t('instructorApps'), icon: 'user-check', badge: state.instructorApps.filter(a => a.status === 'Pending').length },
    { id: 'mentorApps', label: t('mentorApps'), icon: 'award', badge: state.mentorApps.filter(a => a.status === 'Pending').length },
    { id: 'courseApproval', label: t('courseApproval'), icon: 'book-check', badge: state.courses.filter(c => c.status === 'Pending Approval').length },
    { id: 'roadmapMgmt', label: t('roadmapMgmt'), icon: 'git-branch' },
    { id: 'projectMgmt', label: t('projectMgmt'), icon: 'folder-kanban' },
    { id: 'community', label: t('community'), icon: 'message-square' },
    { id: 'settings', label: t('settings'), icon: 'settings' }
  ];
}

function openNotificationsModal() {
  const user = getCurrentUser();
  const list = state.notifications.filter(n => n.role === user.role);
  openModal(`
    <div class="flex items-center justify-between mb-4">
      <h3>${t('notifications')}</h3>
      <button class="btn btn-outline btn-sm" onclick="markAllNotificationsRead()">${t('markAllRead')}</button>
    </div>
    ${list.length === 0 ? `<div class="empty-state">${t('noData')}</div>` : `
      <div class="flex-col gap-2">
        ${list.map(n => `
          <div class="card" style="padding:0.85rem;${n.read ? 'opacity:0.7;' : 'border-color:var(--blue);background:var(--accent-soft);'}">
            <div class="flex justify-between gap-2">
              <span class="text-sm font-semibold">${escapeHtml(n.text)}</span>
              <span class="text-xs text-muted">${n.date}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `}
  `);
}

function markAllNotificationsRead() {
  const user = getCurrentUser();
  state.notifications.forEach(n => { if (n.role === user.role) n.read = true; });
  saveState();
  closeModal();
  render();
}

// ============================================================================
// STUDENT DASHBOARD VIEWS
// ============================================================================
function isFinalProjectUnlocked() {
  const done = state.studentProgress.completedModules;
  return done.includes('fe-html') && done.includes('fe-css') && done.includes('fe-js');
}

function renderStudentOverview() {
  const p = state.studentProgress;
  const totalFe = state.frontendModules.length;
  const doneFe = p.completedModules.length;
  const pct = Math.round((doneFe / totalFe) * 100);
  const myProjects = state.projects.filter(pr => pr.studentEmail === state.currentUserEmail);
  const approvedProjects = myProjects.filter(pr => pr.status === 'Approved').length;
  const publishedCourses = state.courses.filter(c => c.status === 'Published');

  return `
    <div class="prototype-banner mb-4">
      <span>${t('journeyBanner')}</span>
      <span class="badge badge-blue">${p.selectedTrack ? escapeHtml(p.selectedTrack) : trText('No Track Selected', 'لم يتم اختيار مسار')} • ${p.assignedLevel ? trStatus(p.assignedLevel) : trText('Level Pending', 'المستوى غير محدد')}</span>
    </div>

    <div class="grid grid-4 mb-4">
      <div class="kpi-card"><div><div class="kpi-value">${doneFe}/${totalFe}</div><div class="kpi-label">${t('feModules')}</div></div><div class="kpi-icon" style="background:var(--accent-soft);color:var(--blue);"><i data-lucide="book-open"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-value">${p.completedLessons.length}</div><div class="kpi-label">${t('lessonsDone')}</div></div><div class="kpi-icon" style="background:var(--success-bg);color:var(--success);"><i data-lucide="check-circle"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-value">${approvedProjects}</div><div class="kpi-label">${t('verifiedProjects')}</div></div><div class="kpi-icon" style="background:var(--purple-bg);color:var(--purple);"><i data-lucide="award"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-value">${pct}%</div><div class="kpi-label">${t('trackCompletion')}</div></div><div class="kpi-icon" style="background:var(--warning-bg);color:var(--warning);"><i data-lucide="trending-up"></i></div></div>
    </div>

    <div class="grid grid-2 mb-4">
      <div class="card">
        <h3 class="mb-2">${t('nextStepTitle')}</h3>
        <p class="text-sm text-muted mb-4">${t('nextStepSub')}</p>
        <div class="flex-col gap-3">
          <div class="flex items-center justify-between" style="padding:0.75rem;border:1px solid var(--border);border-radius:10px;">
            <div>
              <div class="font-bold text-sm">${trText('1. AI Career Discovery Assistant', '١. مساعد اكتشاف المسار الذكي')}</div>
              <div class="text-xs text-muted">${p.aiChatDone ? trText('Completed — Recommendations generated', 'مكتمل — تم إنشاء الترشيحات') : trText('Discover best-fit tech career tracks', 'اكتشف أنسب مجال تقني لشخصيتك')}</div>
            </div>
            <button class="btn btn-sm ${p.aiChatDone ? 'btn-outline' : 'btn-primary'}" onclick="setTab('aiDiscovery')">${p.aiChatDone ? trText('Review', 'مراجعة') : trText('Start', 'ابدأ')}</button>
          </div>
          <div class="flex items-center justify-between" style="padding:0.75rem;border:1px solid var(--border);border-radius:10px;">
            <div>
              <div class="font-bold text-sm">${trText('2. Placement Test & Track Selection', '٢. اختبار تحديد المستوى')}</div>
              <div class="text-xs text-muted">${p.assignedLevel ? `${trText('Assigned:', 'المستوى:')} ${trStatus(p.assignedLevel)}` : trText('Determine Beginner / Intermediate / Advanced', 'حدد مستواك: مبتدئ / متوسط / متقدم')}</div>
            </div>
            <button class="btn btn-sm ${p.assignedLevel ? 'btn-outline' : 'btn-primary'}" onclick="setTab('placementTest')">${p.assignedLevel ? trText('Retake', 'إعادة') : trText('Take Test', 'ابدأ الاختبار')}</button>
          </div>
          <div class="flex items-center justify-between" style="padding:0.75rem;border:1px solid var(--border);border-radius:10px;">
            <div>
              <div class="font-bold text-sm">${trText('3. Interactive Roadmap & Coding Lab', '٣. خارطة التعلم ومختبر البرمجة')}</div>
              <div class="text-xs text-muted">${trText('Complete HTML, CSS & JS to unlock Final Project', 'أكمل HTML و CSS و JS لفتح المشروع النهائي')}</div>
            </div>
            <button class="btn btn-sm btn-primary" onclick="setTab('roadmap')">${trText('Open Roadmap', 'افتح الخارطة')}</button>
          </div>
          <div class="flex items-center justify-between" style="padding:0.75rem;border:1px solid var(--border);border-radius:10px;">
            <div>
              <div class="font-bold text-sm">${trText('4. Final Project (Human Mentor Evaluation)', '٤. المشروع النهائي (تقييم موجه بشري)')}</div>
              <div class="text-xs text-muted">${isFinalProjectUnlocked() ? trText('Unlocked! Ready to submit.', 'مفتوح! جاهز للتسليم.') : trText('Complete HTML, CSS & JS modules to unlock.', 'أكمل HTML و CSS و JS لفتحه.')}</div>
            </div>
            <button class="btn btn-sm ${isFinalProjectUnlocked() ? 'btn-success' : 'btn-outline'}" onclick="setTab('finalProject')">${trText('Open', 'فتح')}</button>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 class="mb-2">${t('evalPhilosophy')}</h3>
        <p class="text-sm text-muted mb-4">${t('evalPhilosophySub')}</p>
        <div class="flex-col gap-3">
          <div style="padding:0.8rem;border-radius:10px;background:var(--accent-soft);border:1px solid #BFDBFE;">
            <div class="font-bold text-sm" style="color:var(--blue);">${trText('1. Automated Assessment', '١. التقييم الآلي (Automated)')}</div>
            <div class="text-xs text-muted">${trText('Objective quizzes, foundational exemptions, and deterministic HTML/JS test checks.', 'اختبارات الاختيار من متعدد، وإعفاءات الأساسيات، وفحص بنية HTML/JS تلقائياً.')}</div>
          </div>
          <div style="padding:0.8rem;border-radius:10px;background:var(--purple-bg);border:1px solid #DDD6FE;">
            <div class="font-bold text-sm" style="color:var(--purple);">${trText('2. AI-Assisted Assessment (Simulated)', '٢. التقييم المساعد بالذكاء الاصطناعي (محاكاة)')}</div>
            <div class="text-xs text-muted">${trText('Checks code structure, readability, and styling standards with instant hints.', 'يفحص جودة تنسيق الكود وبنيته ويقدم تلميحات فورية.')}</div>
          </div>
          <div style="padding:0.8rem;border-radius:10px;background:var(--success-bg);border:1px solid #BBF7D0;">
            <div class="font-bold text-sm" style="color:var(--success);">${trText('3. Human Mentor Evaluation', '٣. التقييم البشري عبر الموجه (Mentor)')}</div>
            <div class="text-xs text-muted">${trText('Approved industry Mentors score Final Projects using a 6-part weighted rubric before Portfolio verification.', 'يقوم موجه تقني معتمد بتقييم مشروعك النهائي عبر 6 معايير قبل توثيقه في ملفك.')}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <h3 class="mb-1">${t('publishedCatalog')}</h3>
      <p class="text-xs text-muted mb-3">${t('publishedCatalogSub')}</p>
      ${publishedCourses.length === 0 ? `<div class="empty-state">${t('noData')}</div>` : `
        <div class="grid grid-2">
          ${publishedCourses.map(c => {
            const enrolled = (state.enrolledCourseIds || []).includes(c.id);
            return `
              <div style="padding:0.9rem;border:1px solid var(--border);border-radius:10px;">
                <div class="flex items-center justify-between gap-2 mb-1">
                  <span class="font-bold text-sm">${escapeHtml(c.title)}</span>
                  <span class="badge badge-success">${trStatus(c.level)}</span>
                </div>
                <div class="text-xs text-muted mb-2">${escapeHtml(c.track)} • ${c.lessons.length} ${trText('Lessons', 'دروس')} • ${c.enrolledCount} ${trText('Students', 'طالب')}</div>
                <p class="text-xs text-muted mb-3">${escapeHtml(c.description)}</p>
                <button class="btn btn-sm ${enrolled ? 'btn-outline' : 'btn-primary'}" ${enrolled ? 'disabled' : ''} onclick="enrollInCourse('${c.id}')">
                  ${enrolled ? t('enrolledBadge') : t('enrollBtn')}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;
}

function enrollInCourse(courseId) {
  if (!state.enrolledCourseIds) state.enrolledCourseIds = [];
  if (state.enrolledCourseIds.includes(courseId)) return;
  state.enrolledCourseIds.push(courseId);
  const c = state.courses.find(x => x.id === courseId);
  if (c) {
    c.enrolledCount = (c.enrolledCount || 0) + 1;
    pushNotification('instructor', `${getCurrentUser().name} enrolled in your course "${c.title}".`);
    addLog(`Student enrolled in "${c.title}"`);
  }
  saveState();
  showToast(trText('Enrolled in course! Instructor count updated.', 'تم التسجيل في الدورة بنجاح!'), 'success');
  render();
}

function renderFundamentalsView() {
  const doneCount = state.fundamentals.filter(f => f.completed || f.exempted).length;
  return `
    <div class="flex items-center justify-between wrap gap-3 mb-4">
      <div>
        <h2>${t('fundamentals')}</h2>
        <p class="text-sm text-muted">${trText('Beginners can learn foundational subjects; Experienced learners can take an assessment to exempt introductory modules.', 'يمكن للمبتدئين دراسة المواد التأسيسية، ولذوي الخبرة اجتياز اختبار الإعفاء لتخطي المحتوى التمهيدي.')}</p>
      </div>
      <span class="badge badge-blue">${doneCount} / ${state.fundamentals.length} ${trText('Cleared', 'مكتمل')}</span>
    </div>

    <div class="grid grid-2">
      ${state.fundamentals.map(sub => {
        const badgeCls = sub.status === 'Required' ? 'badge-danger' : sub.status === 'Recommended' ? 'badge-warning' : 'badge-navy';
        return `
          <div class="card">
            <div class="flex items-center justify-between mb-2">
              <h4 style="color:var(--navy);">${escapeHtml(trText(sub.name, sub.nameAr))}</h4>
              <span class="badge ${badgeCls}">${escapeHtml(trStatus(sub.status))}</span>
            </div>
            <div class="text-sm text-muted mb-4">
              ${trText('Status:', 'الحالة:')} ${sub.exempted ? `<strong style="color:var(--success);">${trText('Exempted via Assessment', 'معفى باجتياز الاختبار')}</strong>` : sub.completed ? `<strong style="color:var(--success);">${trText('Completed', 'مكتمل')}</strong>` : trText('Not Started', 'لم يبدأ بعد')}
              ${sub.score !== null ? ` • ${trText('Score:', 'الدرجة:')} ${sub.score}%` : ''}
            </div>
            <div class="flex gap-2 wrap">
              <button class="btn btn-outline btn-sm" onclick="completeFundamental('${sub.id}', false)">
                <i data-lucide="book" style="width:14px;height:14px;"></i> ${trText('Mark Studied', 'تحديد كمقروء')}
              </button>
              <button class="btn btn-primary btn-sm" onclick="openFundamentalQuiz('${sub.id}')">
                <i data-lucide="zap" style="width:14px;height:14px;"></i> ${trText('Take Exemption Quiz', 'اختبار الإعفاء')}
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function completeFundamental(id, exempted) {
  const sub = state.fundamentals.find(f => f.id === id);
  if (!sub) return;
  sub.completed = true;
  sub.exempted = exempted;
  if (sub.score === null) sub.score = 100;
  saveState();
  showToast(trText(`${sub.name} marked completed!`, `تم إكمال ${sub.nameAr || sub.name}!`), 'success');
  render();
}

function openFundamentalQuiz(id) {
  const sub = state.fundamentals.find(f => f.id === id);
  if (!sub) return;
  const opts = isAr() && sub.optionsAr ? sub.optionsAr : sub.options;
  openModal(`
    <h3 class="mb-2">${trText('Exemption Assessment:', 'اختبار الإعفاء:')} ${escapeHtml(trText(sub.name, sub.nameAr))}</h3>
    <p class="text-sm text-muted mb-4">${trText('Automated Assessment — Pass to skip introductory content.', 'تقييم آلي — اجتزه لتخطي المحتوى التمهيدي.')}</p>
    <p class="font-bold mb-3">${escapeHtml(trText(sub.question, sub.questionAr))}</p>
    <div class="flex-col gap-2 mb-4">
      ${opts.map((opt, idx) => `
        <label class="card" style="padding:0.7rem;cursor:pointer;display:flex;align-items:center;gap:0.6rem;">
          <input type="radio" name="fundQuizOpt" value="${idx}" />
          <span>${escapeHtml(opt)}</span>
        </label>
      `).join('')}
    </div>
    <div class="flex justify-between">
      <button class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
      <button class="btn btn-primary" onclick="submitFundamentalQuiz('${sub.id}')">${trText('Submit Answer', 'تأكيد الإجابة')}</button>
    </div>
  `);
}

function submitFundamentalQuiz(id) {
  const sub = state.fundamentals.find(f => f.id === id);
  const sel = document.querySelector('input[name="fundQuizOpt"]:checked');
  if (!sel) { showToast(trText('Please select an answer.', 'اختر إجابة أولاً.'), 'warning'); return; }
  const passed = Number(sel.value) === sub.answer;
  closeModal();
  if (passed) {
    sub.completed = true;
    sub.exempted = true;
    sub.score = 100;
    saveState();
    showToast(trText(`Passed! ${sub.name} exempted.`, `نجحت! تم إعفاؤك من ${sub.nameAr || sub.name}.`), 'success');
  } else {
    sub.score = 40;
    saveState();
    showToast(trText('Not quite! We recommend studying the foundational module first.', 'إجابة غير صحيحة، ننصح بدراسة المادة أولاً.'), 'warning');
  }
  render();
}

function renderCareerExploration() {
  return `
    <div class="flex items-center justify-between wrap gap-3 mb-4">
      <div>
        <h2>${t('careerExplore')}</h2>
        <p class="text-sm text-muted">${trText('Explore 5 core tech career paths, watch real intro videos, and compare tracks side by side.', 'استكشف 5 مسارات تقنية رئيسية، شاهد فيديوهات تعريفية حقيقية، وقارن بين المجالات.')}</p>
      </div>
      <button class="btn btn-navy btn-sm" onclick="openTrackCompareModal()">
        <i data-lucide="columns" style="width:15px;height:15px;"></i> ${t('compareTracks')}
      </button>
    </div>

    <div class="grid grid-2">
      ${state.tracks.map(tr => {
        const isSelected = state.studentProgress.selectedTrack === tr.name;
        return `
          <div class="card card-hover">
            <div class="flex items-center justify-between gap-2 mb-2">
              <h3 style="color:var(--navy);">${escapeHtml(trText(tr.name, tr.nameAr))}</h3>
              <div class="flex gap-1">
                ${tr.fullFunctional ? `<span class="badge badge-success">${trText('Full Interactive Track', 'مسار تفاعلي كامل')}</span>` : `<span class="badge badge-navy">${trText('Overview Only', 'تعريفي فقط')}</span>`}
                ${isSelected ? `<span class="badge badge-blue">${t('selectedBadge')}</span>` : ''}
              </div>
            </div>
            <p class="text-sm text-muted mb-3">${escapeHtml(trText(tr.shortDesc, tr.shortDescAr))}</p>
            <div class="text-xs mb-2"><strong>${trText('What professionals do:', 'طبيعة العمل:')}</strong> ${escapeHtml(trText(tr.whatTheyDo, tr.whatTheyDoAr))}</div>
            <div class="text-xs mb-2"><strong>${trText('Required Skills:', 'المهارات المطلوبة:')}</strong> ${tr.skills.map(s => `<span class="badge badge-blue" style="margin:2px;">${escapeHtml(s)}</span>`).join('')}</div>
            <div class="text-xs mb-2"><strong>${trText('Main Tools:', 'الأدوات الأساسية:')}</strong> ${escapeHtml(tr.tools.join(', '))}</div>
            <div class="text-xs mb-2"><strong>${trText('Career Opportunities:', 'الفرص الوظيفية:')}</strong> ${escapeHtml(tr.careers.join(' • '))}</div>
            <div class="text-xs text-muted mb-3"><strong>${trText('Beginner Requirements:', 'متطلبات البداية:')}</strong> ${escapeHtml(trText(tr.beginnerReq, tr.beginnerReqAr))}</div>

            <div class="flex gap-2 wrap mt-3">
              <button class="btn btn-outline btn-sm" onclick="openTrackVideoModal('${tr.id}')">
                <i data-lucide="play-circle" style="width:15px;height:15px;"></i> ${t('watchVideo')}
              </button>
              <button class="btn btn-primary btn-sm" onclick="chooseTrack('${tr.id}')">
                ${isSelected ? t('selectedBadge') : t('selectTrack')}
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function openTrackVideoModal(trackId) {
  const tr = state.tracks.find(x => x.id === trackId);
  if (!tr) return;
  openModal(`
    <h3 class="mb-2">${escapeHtml(trText(tr.videoTitle, tr.videoTitleAr))}</h3>
    <p class="text-xs text-muted mb-3">${trText('Track:', 'المسار:')} ${escapeHtml(trText(tr.name, tr.nameAr))}</p>
    <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:10px;background:#0F172A;margin-bottom:1rem;">
      <iframe src="${tr.videoEmbed}" title="${escapeHtml(tr.videoTitle)}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allowfullscreen></iframe>
    </div>
    <div class="flex justify-between items-center">
      <a href="${tr.videoLink}" target="_blank" rel="noopener" class="text-sm">${trText('Open on YouTube ->', 'فتح الفيديو على يوتيوب ->')}</a>
      <button class="btn btn-primary btn-sm" onclick="closeModal()">${t('close')}</button>
    </div>
  `, true);
}

function openTrackCompareModal() {
  openModal(`
    <h3 class="mb-3">${t('compareTracks')}</h3>
    <div class="table-wrap">
      <table>
        <thead><tr><th>${trText('Track', 'المسار')}</th><th>${trText('Core Focus', 'التركيز الأساسي')}</th><th>${trText('Key Tools', 'أهم الأدوات')}</th><th>${trText('Status', 'الحالة')}</th></tr></thead>
        <tbody>
          ${state.tracks.map(tr => `
            <tr>
              <td class="font-bold">${escapeHtml(trText(tr.name, tr.nameAr))}</td>
              <td class="text-xs">${escapeHtml(trText(tr.whatTheyDo, tr.whatTheyDoAr))}</td>
              <td class="text-xs">${escapeHtml(tr.tools.slice(0, 3).join(', '))}</td>
              <td>${tr.fullFunctional ? `<span class="badge badge-success">${trText('Full MVP', 'منهج كامل')}</span>` : `<span class="badge badge-navy">${trText('Info Card', 'تعريفي')}</span>`}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `, true);
}

function chooseTrack(trackId) {
  const tr = state.tracks.find(x => x.id === trackId);
  if (!tr) return;
  state.studentProgress.selectedTrack = tr.name;
  state.portfolio.track = tr.name;
  addLog(`Student selected career track: ${tr.name}`);
  saveState();
  showToast(trText(`Track set to ${tr.name}! Roadmap adjusted.`, `تم اختيار مسار ${tr.nameAr}! وتم تحديث الخارطة.`), 'success');
  if (!tr.fullFunctional) {
    showToast(trText('Note: Only Frontend Development has full interactive lessons in this MVP.', 'ملاحظة: مسار Frontend فقط يحتوي على الدروس التفاعلية الكاملة في هذا النموذج.'), 'warning');
  }
  render();
}

// --- STEP 4: BILINGUAL INTERACTIVE AI CAREER DISCOVERY CHATBOT ---
function renderAiDiscoveryView() {
  const p = state.studentProgress;
  const currentQ = CHAT_QUESTIONS[chatStep];
  const quickTopics = isAr()
    ? ['الفرق بين Frontend و Backend؟', 'كلمني عن الأمن السيبراني', 'مش بحب الرياضيات، أختار إيه؟', 'هل مجال تحليل البيانات مناسب ليا؟']
    : ['Frontend vs Backend?', 'Tell me about Cybersecurity', 'I dislike heavy math, what fits?', 'What is UI/UX Design?'];

  return `
    <div class="flex items-center justify-between wrap gap-3 mb-4">
      <div>
        <h2>${t('aiDiscovery')}</h2>
        <p class="text-sm text-muted">${trText('Answer 6 real discovery questions OR ask the assistant about any career field directly.', 'أجب على 6 أسئلة حقيقية لاكتشاف ميولك، أو اسأل المساعد مباشرة عن أي مجال لتعرف هل يناسبك أم لا.')}</p>
      </div>
      <span class="badge badge-purple">${trText('Demo Rule-Based AI Simulation', 'محاكاة ذكاء اصطناعي تجريبية')}</span>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <div class="flex items-center justify-between mb-3">
          <h3 class="flex items-center gap-2"><i data-lucide="bot" style="color:var(--blue);"></i> ${t('chatTitle')}</h3>
          <button class="btn btn-outline btn-sm" onclick="resetAiChat()">${t('chatRestart')}</button>
        </div>
        <div class="chat-box" id="aiChatBox">
          <div class="chat-msg bot">
            <strong>${trText('AI Assistant (Demo):', 'المساعد الذكي (تجريبي):')}</strong>
            ${trText(
              'Welcome! I can help you evaluate all 5 tech fields and find your best match. ',
              'أهلاً بك! أنا هنا لمساعدتك في فهم المجالات التقنية الـ 5 واختيار الأنسب لك. '
            )}
            ${trText(CHAT_QUESTIONS[0].qEn, CHAT_QUESTIONS[0].qAr)}
          </div>
          ${chatAnswers.map((ans, idx) => `
            <div class="chat-msg user">${escapeHtml(ans)}</div>
            ${CHAT_QUESTIONS[idx + 1] ? `<div class="chat-msg bot"><strong>${trText('AI Assistant:', 'المساعد الذكي:')}</strong> ${escapeHtml(trText(CHAT_QUESTIONS[idx + 1].qEn, CHAT_QUESTIONS[idx + 1].qAr))}</div>` : ''}
          `).join('')}
          ${p.aiChatDone ? `<div class="chat-msg bot"><strong>${trText('AI Assistant:', 'المساعد الذكي:')}</strong> ${trText('Analysis complete! Check your track match percentages on the right. You can also ask me any follow-up question below, and you are free to select ANY track.', 'تم التحليل! شاهد نسب التوافق لكل مجال على اليسار. يمكنك أيضاً سؤالي عن أي مجال بحرية، واختيار أي مسار تفضله.')}</div>` : ''}
          ${chatExtraMessages.map(m => `<div class="chat-msg ${m.sender}">${m.html ? m.html : escapeHtml(m.text)}</div>`).join('')}
        </div>

        <div class="mt-3">
          ${!p.aiChatDone && currentQ ? `
            <div class="text-xs font-bold text-muted mb-2">${trText('Choose an answer:', 'اختر إجابتك:')}</div>
            <div class="flex gap-2 wrap mb-3">
              ${(isAr() ? currentQ.optsAr : currentQ.optsEn).map(opt => `
                <button class="btn btn-outline btn-sm" style="white-space:normal;text-align:start;" onclick="answerAiChat('${escapeHtml(opt).replace(/'/g, "\\'")}')">${escapeHtml(opt)}</button>
              `).join('')}
            </div>
          ` : ''}

          <div class="text-xs font-bold text-muted mb-1">${trText('Ask about any field directly:', 'أو اسأل المساعد مباشرة عن أي مجال:')}</div>
          <div class="flex gap-1 wrap mb-2">
            ${quickTopics.map(tp => `<button class="quick-chip" onclick="askFieldAdvisor('${escapeHtml(tp).replace(/'/g, "\\'")}')">${escapeHtml(tp)}</button>`).join('')}
          </div>
          <div class="flex gap-2">
            <input id="customChatInput" class="form-control" placeholder="${t('chatInputPh')}" onkeydown="if(event.key==='Enter') sendCustomChat()" />
            <button class="btn btn-primary" onclick="sendCustomChat()">${t('sendBtn')}</button>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 class="mb-2">${t('chatRecsTitle')}</h3>
        <p class="text-xs text-muted mb-3">${t('chatRecsSub')}</p>
        ${!p.aiChatDone ? `
          <div class="empty-state">
            <i data-lucide="sparkles" style="width:32px;height:32px;margin-bottom:0.5rem;"></i>
            <p>${t('chatEmpty')}</p>
          </div>
        ` : `
          <div class="flex-col gap-3">
            ${p.aiRecommendations.map((rec, i) => {
              const trObj = state.tracks.find(x => x.id === rec.id);
              const dispName = trObj ? trText(trObj.name, trObj.nameAr) : rec.name;
              const dispReason = trText(rec.reasonEn, rec.reasonAr);
              return `
                <div style="padding:0.9rem;border:1px solid ${p.selectedTrack === rec.name ? 'var(--blue)' : 'var(--border)'};border-radius:12px;background:${p.selectedTrack === rec.name ? 'var(--accent-soft)' : 'var(--surface)'};">
                  <div class="flex items-center justify-between mb-1">
                    <span class="font-bold">${i + 1}. ${escapeHtml(dispName)}</span>
                    <span class="badge ${rec.score >= 80 ? 'badge-success' : 'badge-blue'}">${rec.score}% ${trText('Match', 'توافق')}</span>
                  </div>
                  <div class="progress-bar mb-2"><div class="progress-fill" style="width:${rec.score}%;"></div></div>
                  <p class="text-xs text-muted mb-2">${escapeHtml(dispReason)}</p>
                  <div class="flex gap-2 wrap">
                    <button class="btn btn-outline btn-sm" onclick="openTrackVideoModal('${rec.id}')">${t('watchVideo')}</button>
                    <button class="btn btn-primary btn-sm" onclick="confirmTrackChoice('${rec.id}', ${i === 0})">
                      ${p.selectedTrack === rec.name ? t('selectedBadge') : t('selectTrack')}
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

function answerAiChat(text) {
  chatAnswers.push(text);
  chatStep++;
  if (chatStep >= CHAT_QUESTIONS.length) {
    computeAiRecommendations();
  }
  render();
  const box = document.getElementById('aiChatBox');
  if (box) box.scrollTop = box.scrollHeight;
}

function askFieldAdvisor(questionText) {
  chatExtraMessages.push({ sender: 'user', text: questionText });
  const q = questionText.toLowerCase();
  let reply = '';
  let linkTrackId = null;

  if (q.includes('cyber') || q.includes('أمن') || q.includes('سيبراني')) {
    linkTrackId = 'cybersecurity';
    reply = isAr()
      ? 'مجال الأمن السيبراني (Cybersecurity) مناسب جداً لمن يحب فهم الشبكات، أنظمة Linux، واكتشاف الثغرات. لا يتطلب رسماً أو تصميماً بصرياً، بل يركز على التفكير التحليلي والحماية. يمكنك مشاهدة الفيديو التعريفي للمجال بالأسفل!'
      : 'Cybersecurity is ideal if you enjoy networking, Linux, and defending systems against vulnerabilities. It focuses on analytical investigation rather than visual UI.';
  } else if (q.includes('ui') || q.includes('ux') || q.includes('تصميم')) {
    linkTrackId = 'uiux';
    reply = isAr()
      ? 'مجال UI/UX يركز على فهم سلوك المستخدم وتصميم الشاشات وتجربة الاستخدام على Figma دون الحاجة لكتابة كود برمجي معقد.'
      : 'UI/UX Design focuses on user research, wireframing, and visual design systems in Figma without heavy coding.';
  } else if (q.includes('data') || q.includes('بيانات') || q.includes('math') || q.includes('رياض')) {
    if (q.includes('dislike') || q.includes('مش بحب') || q.includes('لا أحب')) {
      linkTrackId = 'frontend';
      reply = isAr()
        ? 'إذا كنت لا تفضل الرياضيات المعقدة، فإن مسار Frontend Development أو UI/UX Design مناسبان جداً لك لأنهما يعتمدان على المنطق العملي والبصري أكثر من الإحصاء والرياضيات المتقدمة.'
        : 'If you dislike heavy math, Frontend Development or UI/UX Design are great choices since they rely on visual layout and practical logic rather than statistics.';
    } else {
      linkTrackId = 'data';
      reply = isAr()
        ? 'تحليل البيانات (Data Analysis) مثالي لمن يحب الأرقام، SQL، Excel، واستخراج القرارات من الرسوم البيانية.'
        : 'Data Analysis is great if you enjoy SQL, spreadsheets, statistics, and turning raw data into visual dashboards.';
    }
  } else if (q.includes('backend') || q.includes('frontend') || q.includes('فرق')) {
    linkTrackId = 'frontend';
    reply = isAr()
      ? 'الفرق الأساسي: مطور الـ Frontend يبني كل ما يراه المستخدم ويتفاعل معه في المتصفح (HTML/CSS/JS/React)، بينما مطور الـ Backend يبني الخوادم وقواعد البيانات والـ APIs خلف الكواليس. مسار Frontend متاح بمنهج تفاعلي كامل هنا!'
      : 'Frontend builds everything users see and interact with in the browser (HTML/CSS/JS/React), while Backend builds servers, databases, and APIs behind the scenes.';
  } else {
    reply = isAr()
      ? 'سؤال رائع! يمكنك إكمال الأسئلة الـ 6 لأحسب لك نسبة التوافق مع كل مجال، أو اضغط على "شاهد الفيديو التعريفي" بجانب أي مجال في استكشاف المسارات.'
      : 'Great question! Complete the 6 discovery questions for personalized match scores, or watch any track intro video to see real-world examples.';
  }

  let html = `<strong>${trText('AI Advisor:', 'المستشار الذكي:')}</strong> ${escapeHtml(reply)}`;
  if (linkTrackId) {
    html += `<div class="mt-2"><button class="btn btn-outline btn-sm" onclick="openTrackVideoModal('${linkTrackId}')">${t('watchVideo')}</button></div>`;
  }
  chatExtraMessages.push({ sender: 'bot', html });
  render();
  const box = document.getElementById('aiChatBox');
  if (box) box.scrollTop = box.scrollHeight;
}

function sendCustomChat() {
  const inp = document.getElementById('customChatInput');
  if (!inp || !inp.value.trim()) return;
  const val = inp.value.trim();
  if (!state.studentProgress.aiChatDone && chatStep < CHAT_QUESTIONS.length && !val.includes('?') && !val.includes('؟')) {
    answerAiChat(val);
  } else {
    askFieldAdvisor(val);
  }
}

function resetAiChat() {
  chatStep = 0;
  chatAnswers = [];
  chatExtraMessages = [];
  state.studentProgress.aiChatDone = false;
  state.studentProgress.aiRecommendations = [];
  saveState();
  render();
}

function computeAiRecommendations() {
  const joined = chatAnswers.join(' ').toLowerCase();
  let scores = { frontend: 74, backend: 66, uiux: 62, cybersecurity: 55, data: 58 };
  if (joined.includes('visual') || joined.includes('interactive') || joined.includes('html') || joined.includes('واجهات') || joined.includes('بصرية') || joined.includes('frontend')) scores.frontend += 16;
  if (joined.includes('logic') || joined.includes('server') || joined.includes('api') || joined.includes('خوادم') || joined.includes('backend')) scores.backend += 16;
  if (joined.includes('design') || joined.includes('figma') || joined.includes('تصميم') || joined.includes('مستخد')) scores.uiux += 18;
  if (joined.includes('network') || joined.includes('security') || joined.includes('ثغرات') || joined.includes('أمن') || joined.includes('حماية')) scores.cybersecurity += 22;
  if (joined.includes('number') || joined.includes('chart') || joined.includes('بيانات') || joined.includes('إحصاء') || joined.includes('أرقام')) scores.data += 20;

  const reasonsEn = {
    frontend: 'Strong alignment with interactive UI building, visual feedback, and web applications.',
    backend: 'Matches interest in server logic, APIs, and structured programming.',
    uiux: 'Fits user-centric thinking and visual design workflows.',
    cybersecurity: 'Aligns with systems defense, networking, and security analysis.',
    data: 'Suits analytical problem-solving and data visualization.'
  };
  const reasonsAr = {
    frontend: 'توافق قوي مع بناء واجهات المواقع التفاعلية ورؤية نتائج سريعة بالكود.',
    backend: 'يناسب اهتمامك بمنطق الخوادم وقواعد البيانات والـ APIs.',
    uiux: 'يتوافق مع التفكير البصري وفهم تجربة المستخدم وتصميم الشاشات.',
    cybersecurity: 'يناسب شغفك بحماية الأنظمة وفحص الشبكات واكتشاف الثغرات.',
    data: 'يتوافق مع حبك لتحليل الأرقام والإحصاء واستخراج التقارير.'
  };

  const recs = state.tracks.map(tr => ({
    id: tr.id,
    name: tr.name,
    score: Math.min(96, scores[tr.id]),
    reasonEn: reasonsEn[tr.id],
    reasonAr: reasonsAr[tr.id]
  })).sort((a, b) => b.score - a.score);

  state.studentProgress.aiChatDone = true;
  state.studentProgress.aiRecommendations = recs;
  saveState();
}

function confirmTrackChoice(trackId, isTop) {
  const tr = state.tracks.find(x => x.id === trackId);
  if (!tr) return;
  const dispName = trText(tr.name, tr.nameAr);
  if (!isTop) {
    openModal(`
      <h3 class="mb-2">${trText('Confirm Custom Track Selection', 'تأكيد اختيار مسار مخصص')}</h3>
      <p class="text-sm text-muted mb-4">${trText(`You selected ${tr.name} instead of the top-ranked recommendation. Your learning roadmap will be adjusted.`, `لقد اخترت مسار ${tr.nameAr} بدلاً من الترتيب الأول. سيتم تعديل خارطة التعلم الخاصة بك وفقاً لاختيارك.`)}</p>
      <div class="flex justify-between">
        <button class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
        <button class="btn btn-primary" onclick="closeModal(); chooseTrack('${tr.id}'); setTab('placementTest');">${trText('Confirm & Go to Placement Test', 'تأكيد والانتقال لاختبار المستوى')}</button>
      </div>
    `);
  } else {
    chooseTrack(tr.id);
    setTab('placementTest');
  }
}

function renderPlacementTestView() {
  const p = state.studentProgress;
  return `
    <div class="flex items-center justify-between wrap gap-3 mb-4">
      <div>
        <h2>${t('placementTest')}</h2>
        <p class="text-sm text-muted">${trText('Selected Track:', 'المسار المختار:')} <strong>${escapeHtml(p.selectedTrack || 'Frontend Development')}</strong></p>
      </div>
      ${p.assignedLevel ? `<span class="badge badge-success">${trText('Current Level:', 'المستوى الحالي:')} ${escapeHtml(trStatus(p.assignedLevel))}</span>` : ''}
    </div>

    ${p.assignedLevel ? `
      <div class="card mb-4" style="border-color:var(--success);background:var(--success-bg);">
        <h3 style="color:var(--success);">${trText('Assigned Level:', 'تم تحديد مستواك:')} ${escapeHtml(trStatus(p.assignedLevel))}</h3>
        <p class="text-sm mt-2">${escapeHtml(p.placementReason)}</p>
        <button class="btn btn-primary btn-sm mt-3" onclick="setTab('roadmap')">${trText('Open Interactive Roadmap ->', 'افتح خارطة التعلم التفاعلية ->')}</button>
      </div>
    ` : ''}

    <div class="grid grid-2">
      <div class="card">
        <h3 class="mb-2">${trText('Option A: Start as Beginner', 'الخيار أ: البدء كمبتدئ')}</h3>
        <p class="text-sm text-muted mb-4">${trText('Recommended if you are new to Frontend Development and want to build from HTML, CSS, and JS fundamentals.', 'مناسب إذا كنت جديداً في تطوير الواجهات وتريد التأسيس من الصفر (HTML و CSS و JS).')}</p>
        <button class="btn btn-outline" onclick="assignPlacementLevel('Beginner', '${trText('Started from Beginner fundamentals to build a solid foundation.', 'بدأت من مستوى المبتدئ لبناء أساس قوي.')}')">${trText('Start at Beginner Level', 'ابدأ من مستوى المبتدئ')}</button>
      </div>

      <div class="card">
        <h3 class="mb-2">${trText('Option B: Take Placement Assessment', 'الخيار ب: اختبار تحديد المستوى')}</h3>
        <p class="text-sm text-muted mb-3">${trText('Answer 3 technical questions to place into Beginner, Intermediate, or Advanced.', 'أجب عن 3 أسئلة تقنية لتحديد مستواك تلقائياً.')}</p>
        <form onsubmit="submitPlacementTest(event)">
          ${PLACEMENT_QUESTIONS.map(pq => {
            const opts = pq.opts || (isAr() ? pq.optsAr : pq.optsEn);
            return `
              <div class="form-group">
                <label class="form-label">${escapeHtml(trText(pq.qEn, pq.qAr))}</label>
                <select id="${pq.id}" class="form-control">
                  ${opts.map((o, idx) => `<option value="${idx === pq.correct ? 1 : 0}">${escapeHtml(o)}</option>`).join('')}
                </select>
              </div>
            `;
          }).join('')}
          <button type="submit" class="btn btn-primary">${trText('Evaluate Placement', 'تقييم المستوى')}</button>
        </form>
      </div>
    </div>
  `;
}

function submitPlacementTest(e) {
  e.preventDefault();
  const score = Number(document.getElementById('ptQ1').value) + Number(document.getElementById('ptQ2').value) + Number(document.getElementById('ptQ3').value);
  if (score <= 1) {
    assignPlacementLevel('Beginner', trText(`Score ${score}/3: Assigned Beginner so you master HTML, CSS, and JavaScript fundamentals first.`, `النتيجة ${score}/3: تم تحديد مستوى مبتدئ لإتقان أساسيات HTML و CSS و JS أولاً.`));
  } else if (score === 2) {
    assignPlacementLevel('Intermediate', trText(`Score ${score}/3: Assigned Intermediate based on your solid HTML/JS understanding.`, `النتيجة ${score}/3: تم تحديد مستوى متوسط بناءً على معرفتك الجيدة.`));
  } else {
    assignPlacementLevel('Advanced', trText(`Score ${score}/3: Assigned Advanced! You can still review Beginner modules anytime.`, `النتيجة ${score}/3: تم تحديد مستوى متقدم! يمكنك مراجعة أي وحدة في أي وقت.`));
  }
}

function assignPlacementLevel(level, reason) {
  if (!state.studentProgress.selectedTrack) state.studentProgress.selectedTrack = 'Frontend Development';
  state.studentProgress.assignedLevel = level;
  state.studentProgress.placementReason = reason;
  state.portfolio.level = level;
  addLog(`Placement test assigned level: ${level}`);
  saveState();
  showToast(trText(`Placement complete: ${level} Level`, `تم تحديد المستوى: ${trStatus(level)}`), 'success');
  render();
}

// --- STEP 6: INTERACTIVE VISUAL ROADMAP ---
function selectRoadmapNode(modId) {
  state.studentProgress.roadmapSelectedModuleId = modId;
  saveState();
  render();
}

function renderRoadmapView() {
  const levels = ['Beginner', 'Intermediate', 'Advanced'];
  const doneMods = state.studentProgress.completedModules;
  const unlockedProject = isFinalProjectUnlocked();
  const selectedId = state.studentProgress.roadmapSelectedModuleId || 'fe-html';
  const selMod = state.frontendModules.find(m => m.id === selectedId) || state.frontendModules[0];
  const selDone = doneMods.includes(selMod.id);
  const selPrereqs = selMod.prerequisites.every(pr => doneMods.includes(pr));

  return `
    <div class="flex items-center justify-between wrap gap-3 mb-4">
      <div>
        <h2>${t('roadmap')} — Frontend Development</h2>
        <p class="text-sm text-muted">${t('roadmapSub')}</p>
      </div>
      <button class="btn btn-sm ${unlockedProject ? 'btn-success' : 'btn-outline'}" onclick="setTab('finalProject')">
        <i data-lucide="folder-git-2" style="width:15px;height:15px;"></i>
        ${t('finalProject')} ${unlockedProject ? trText('(Unlocked)', '(مفتوح)') : trText('(Locked)', '(مغلق)')}
      </button>
    </div>

    <div class="roadmap-layout">
      <div>
        ${levels.map((lvl, lIdx) => {
          const mods = state.frontendModules.filter(m => m.level === lvl);
          const lvlDone = mods.filter(m => doneMods.includes(m.id)).length;
          return `
            <div class="roadmap-stage">
              <div class="roadmap-stage-header">
                <div class="flex items-center gap-2">
                  <span class="badge ${lvl === 'Beginner' ? 'badge-blue' : lvl === 'Intermediate' ? 'badge-purple' : 'badge-navy'}">${trStatus(lvl)}</span>
                  <span class="font-bold text-sm">${lvlDone} / ${mods.length} ${trText('Completed', 'مكتمل')}</span>
                </div>
                <div style="width:110px;"><div class="progress-bar"><div class="progress-fill" style="width:${Math.round((lvlDone / mods.length) * 100)}%;"></div></div></div>
              </div>
              <div class="roadmap-nodes">
                ${mods.map(m => {
                  const isDone = doneMods.includes(m.id);
                  const prereqsMet = m.prerequisites.every(pr => doneMods.includes(pr));
                  const isSel = m.id === selMod.id;
                  return `
                    <button class="roadmap-node ${isDone ? 'done' : !prereqsMet ? 'locked' : ''} ${isSel ? 'selected' : ''}" onclick="selectRoadmapNode('${m.id}')">
                      <div class="flex items-center justify-between gap-2 mb-1">
                        <span class="font-bold text-sm" style="color:var(--navy);">${escapeHtml(m.title)}</span>
                        <i data-lucide="${isDone ? 'check-circle' : prereqsMet ? 'play-circle' : 'lock'}" style="width:16px;height:16px;color:${isDone ? 'var(--success)' : prereqsMet ? 'var(--blue)' : 'var(--text-muted)'};flex-shrink:0;"></i>
                      </div>
                      <div class="text-xs text-muted">${isDone ? trText('Completed', 'مكتمل') : prereqsMet ? trText('Ready to learn', 'جاهز للتعلم') : trText('Locked', 'مغلق')}</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
            ${lIdx < levels.length - 1 ? `<div class="roadmap-connector"><i data-lucide="arrow-down-circle" style="width:24px;height:24px;"></i></div>` : ''}
          `;
        }).join('')}
      </div>

      <!-- Interactive Module Inspector -->
      <div class="card roadmap-inspector">
        <div class="flex items-center justify-between mb-2">
          <span class="badge badge-blue">${t('nodeInspector')}</span>
          ${selDone ? `<span class="badge badge-success">${trText('Completed', 'مكتمل')}</span>` : selPrereqs ? `<span class="badge badge-blue">${trText('Available', 'متاح')}</span>` : `<span class="badge badge-navy">${trText('Locked', 'مغلق')}</span>`}
        </div>
        <h3 class="mb-2">${escapeHtml(selMod.title)}</h3>
        <div class="text-xs text-muted mb-3">${trText('Level:', 'المستوى:')} ${trStatus(selMod.level)}</div>

        <div class="mb-3">
          <div class="font-bold text-xs mb-1">${trText('Learning Objectives:', 'أهداف التعلم:')}</div>
          <ul class="text-xs text-muted" style="padding-inline-start:1.1rem;">
            ${selMod.objectives.map(o => `<li>${escapeHtml(o)}</li>`).join('')}
          </ul>
        </div>

        <div class="mb-3">
          <div class="font-bold text-xs mb-1">${trText('Prerequisites:', 'المتطلبات السابقة:')}</div>
          ${selMod.prerequisites.length === 0 ? `<span class="text-xs text-muted">${trText('None — Start here!', 'لا يوجد — ابدأ من هنا!')}</span>` : selMod.prerequisites.map(prId => {
            const prMod = state.frontendModules.find(x => x.id === prId);
            const prOk = doneMods.includes(prId);
            return `<button class="quick-chip" style="margin:2px;" onclick="selectRoadmapNode('${prId}')">${prOk ? '✓ ' : '○ '}${escapeHtml(prMod ? prMod.title : prId)}</button>`;
          }).join('')}
        </div>

        <div class="text-xs mb-4" style="padding:0.65rem;background:var(--surface-2);border-radius:8px;border:1px solid var(--border);">
          <strong>${trText('Assessment Criteria:', 'معيار التقييم:')}</strong> ${escapeHtml(selMod.criteria)}
        </div>

        <div class="flex-col gap-2">
          <button class="btn btn-primary w-full" ${!selPrereqs && !selDone ? 'disabled' : ''} onclick="openModuleInWorkspace('${selMod.id}')">
            <i data-lucide="code-2" style="width:16px;height:16px;"></i> ${t('launchWorkspace')}
          </button>
          ${!selDone && selPrereqs ? `
            <button class="btn btn-outline w-full btn-sm" onclick="markLessonComplete('${selMod.id}', '${selMod.lessons[0].id}')">
              <i data-lucide="check" style="width:15px;height:15px;"></i> ${t('quickComplete')}
            </button>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function openModuleInWorkspace(moduleId) {
  state.studentProgress.activeModuleId = moduleId;
  state.studentProgress.activeLessonIdx = 0;
  saveState();
  setTab('workspace');
}

function renderWorkspaceView() {
  const mod = state.frontendModules.find(m => m.id === state.studentProgress.activeModuleId) || state.frontendModules[0];
  const lesson = mod.lessons[state.studentProgress.activeLessonIdx] || mod.lessons[0];
  const isLessonDone = state.studentProgress.completedLessons.includes(lesson.id);

  return `
    <div class="workspace-grid">
      <div class="card" style="padding:1rem;">
        <div class="font-bold text-sm mb-2" style="color:var(--navy);">${trText('Frontend Modules', 'وحدات المسار')}</div>
        <div class="flex-col gap-1">
          ${state.frontendModules.map(m => {
            const done = state.studentProgress.completedModules.includes(m.id);
            const prereq = m.prerequisites.every(pr => state.studentProgress.completedModules.includes(pr));
            const active = m.id === mod.id;
            return `
              <button class="nav-item ${active ? 'active' : ''}" style="${active ? '' : 'color:var(--text);'}padding:0.5rem 0.65rem;font-size:0.82rem;" ${!prereq && !done ? 'disabled' : ''} onclick="openModuleInWorkspace('${m.id}')">
                <i data-lucide="${done ? 'check-circle' : prereq ? 'play-circle' : 'lock'}" style="width:15px;height:15px;color:${active ? '#fff' : done ? 'var(--success)' : 'var(--text-muted)'};"></i>
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(m.title)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="flex-col gap-4">
        <div class="card">
          <div class="flex items-center justify-between wrap gap-2 mb-3">
            <div>
              <span class="badge badge-blue mb-1">${escapeHtml(trStatus(mod.level))} • ${escapeHtml(mod.title)}</span>
              <h2>${escapeHtml(lesson.title)}</h2>
            </div>
            <div class="flex gap-2">
              ${isLessonDone ? `<span class="badge badge-success">${trText('Lesson Completed', 'الدرس مكتمل')}</span>` : `<button class="btn btn-success btn-sm" onclick="markLessonComplete('${mod.id}', '${lesson.id}')">${trText('Mark Lesson Complete', 'إتمام الدرس')}</button>`}
            </div>
          </div>

          <div class="grid grid-2 mb-4">
            <div style="background:var(--surface-2);padding:0.9rem;border-radius:10px;border:1px solid var(--border);">
              <div class="font-bold text-sm mb-1">${trText('Learning Objectives', 'أهداف التعلم')}</div>
              <ul class="text-xs text-muted" style="padding-inline-start:1rem;">
                ${mod.objectives.map(o => `<li>${escapeHtml(o)}</li>`).join('')}
              </ul>
              <div class="font-bold text-sm mt-3 mb-1">${trText('Written Explanation', 'الشرح العملي')}</div>
              <p class="text-xs text-muted">${escapeHtml(lesson.explanation)}</p>
            </div>
            <div>
              <div style="position:relative;padding-bottom:54%;height:0;overflow:hidden;border-radius:10px;background:#0F172A;">
                <iframe src="${lesson.videoUrl}" title="${escapeHtml(lesson.title)}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allowfullscreen></iframe>
              </div>
            </div>
          </div>

          <div class="mb-3">
            <div class="font-bold text-sm mb-1">${trText('Reference Code Example', 'مثال الكود المرجعي')}</div>
            <pre style="background:#0F172A;color:#E2E8F0;padding:0.75rem;border-radius:10px;overflow-x:auto;font-size:0.8rem;" dir="ltr"><code>${escapeHtml(lesson.codeExample)}</code></pre>
          </div>
        </div>

        <div class="card">
          <div class="flex items-center justify-between wrap gap-2 mb-3">
            <h3>${trText('Interactive Coding Sandbox', 'محرر الأكواد التفاعلي')}</h3>
            <div class="flex gap-2">
              <button class="btn btn-outline btn-sm" onclick="resetCodeEditor('${mod.id}')"><i data-lucide="rotate-ccw" style="width:14px;height:14px;"></i> ${trText('Reset', 'إعادة')}</button>
              <button class="btn btn-primary btn-sm" onclick="runSandboxCode()"><i data-lucide="play" style="width:14px;height:14px;"></i> ${trText('Run Code', 'تشغيل الكود')}</button>
            </div>
          </div>

          <div class="code-editor-grid" dir="ltr">
            <div class="flex-col gap-2">
              <div>
                <label class="text-xs font-bold">HTML</label>
                <textarea id="edHtml" class="code-textarea">${escapeHtml(lesson.starterHtml)}</textarea>
              </div>
              <div>
                <label class="text-xs font-bold">CSS</label>
                <textarea id="edCss" class="code-textarea" style="min-height:100px;">${escapeHtml(lesson.starterCss)}</textarea>
              </div>
              <div>
                <label class="text-xs font-bold">JavaScript</label>
                <textarea id="edJs" class="code-textarea" style="min-height:95px;">${escapeHtml(lesson.starterJs)}</textarea>
              </div>
            </div>

            <div class="flex-col gap-2">
              <label class="text-xs font-bold">${trText('Sandboxed Output Preview', 'معاينة النتيجة')}</label>
              <iframe id="sandboxPreview" class="preview-frame" sandbox="allow-scripts"></iframe>
              <label class="text-xs font-bold">${trText('Console Output', 'مخرجات الـ Console')}</label>
              <div id="sandboxConsole" class="console-box">&gt; Click "Run Code" to execute in sandbox...</div>
            </div>
          </div>
        </div>

        <div class="grid grid-2">
          <div class="card">
            <div class="flex items-center justify-between mb-2">
              <h4>${trText('Practical Task:', 'المهمة العملية:')} ${escapeHtml(lesson.task.title)}</h4>
              <span class="badge ${lesson.task.evalType === 'Automated' ? 'badge-blue' : lesson.task.evalType === 'AI-Assisted' ? 'badge-purple' : 'badge-success'}">${lesson.task.evalType}</span>
            </div>
            <p class="text-sm text-muted mb-3">${escapeHtml(lesson.task.desc)}</p>
            <button class="btn btn-primary btn-sm" onclick="submitPracticalTask('${mod.id}', '${lesson.id}')">${trText('Submit Task from Editor', 'تسليم المهمة من المحرر')}</button>
            <div id="taskEvalBox" class="mt-3"></div>

            <div style="border-top:1px solid var(--border);margin-top:1rem;padding-top:1rem;">
              <h4 class="mb-2">${trText('Module Quiz (Automated)', 'اختبار الوحدة (تقييم آلي)')}</h4>
              <p class="text-sm font-semibold mb-2">${escapeHtml(lesson.quiz.question)}</p>
              <div class="flex-col gap-1 mb-2">
                ${lesson.quiz.options.map((opt, idx) => `
                  <label class="text-xs flex items-center gap-2" style="cursor:pointer;">
                    <input type="radio" name="modQuizOpt" value="${idx}" /> ${escapeHtml(opt)}
                  </label>
                `).join('')}
              </div>
              <button class="btn btn-navy btn-sm" onclick="submitModuleQuiz('${mod.id}')">${trText('Check Quiz Answer', 'تحقق من الإجابة')}</button>
            </div>
          </div>

          <div class="card">
            <div class="flex items-center justify-between mb-2">
              <h4>${trText('Learning AI Assistant', 'مساعد التعلم الذكي')}</h4>
              <span class="badge badge-purple">${trText('Demo Simulation', 'محاكاة تجريبية')}</span>
            </div>
            <div class="chat-box" style="height:220px;" id="wsAiBox">
              ${workspaceAiHistory.map(m => `<div class="chat-msg ${m.sender}">${escapeHtml(m.text)}</div>`).join('')}
            </div>
            <div class="flex gap-2 mt-2">
              <input id="wsAiInput" class="form-control" placeholder="${trText('Ask for a hint or error explanation...', 'اسأل عن تلميح أو شرح خطأ...')}" />
              <button class="btn btn-primary btn-sm" onclick="askWorkspaceAi()">${trText('Ask', 'اسأل')}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function runSandboxCode() {
  const html = document.getElementById('edHtml')?.value || '';
  const css = document.getElementById('edCss')?.value || '';
  const js = document.getElementById('edJs')?.value || '';
  const frame = document.getElementById('sandboxPreview');
  const consoleBox = document.getElementById('sandboxConsole');
  if (!frame) return;
  consoleBox.innerHTML = '&gt; Running sandbox...<br>';

  const closeScript = '<' + '/script>';
  const srcDoc = `<!DOCTYPE html><html><head><style>${css}</style></head><body>${html}<script>
    (function(){
      var send = function(t, args) { parent.postMessage({ type: 'sep-console', level: t, msg: Array.from(args).join(' ') }, '*'); };
      console.log = function(){ send('log', arguments); };
      console.error = function(){ send('err', arguments); };
      window.onerror = function(m){ send('err', [m]); };
      try { ${js} } catch(e) { send('err', [e.message]); }
    })();
  ${closeScript}</body></html>`;
  frame.srcdoc = srcDoc;
}

window.addEventListener('message', (ev) => {
  if (ev.data && ev.data.type === 'sep-console') {
    const box = document.getElementById('sandboxConsole');
    if (box) {
      const color = ev.data.level === 'err' ? '#F87171' : '#38BDF8';
      box.innerHTML += `<div style="color:${color};">&gt; ${escapeHtml(ev.data.msg)}</div>`;
      box.scrollTop = box.scrollHeight;
    }
  }
});

function resetCodeEditor(modId) {
  const mod = state.frontendModules.find(m => m.id === modId);
  const lesson = mod.lessons[0];
  document.getElementById('edHtml').value = lesson.starterHtml;
  document.getElementById('edCss').value = lesson.starterCss;
  document.getElementById('edJs').value = lesson.starterJs;
  runSandboxCode();
}

function submitPracticalTask(modId, lessonId) {
  const mod = state.frontendModules.find(m => m.id === modId);
  const lesson = mod.lessons.find(l => l.id === lessonId);
  const html = document.getElementById('edHtml').value;
  const css = document.getElementById('edCss').value;
  const js = document.getElementById('edJs').value;
  const box = document.getElementById('taskEvalBox');

  if (lesson.task.evalType === 'Human') {
    state.taskSubmissions.unshift({
      id: 'tsub-' + Date.now(),
      studentEmail: state.currentUserEmail,
      studentName: getCurrentUser().name,
      moduleTitle: mod.title,
      taskTitle: lesson.task.title,
      evalType: 'Human',
      codeSnippet: html + '\n' + js,
      status: 'Pending Review',
      score: null,
      feedback: '',
      assignedMentorEmail: 'mentor@smartedu.com',
      submittedAt: new Date().toISOString().slice(0, 10)
    });
    pushNotification('mentor', `New human-routed task from ${getCurrentUser().name} (${mod.title}).`);
    saveState();
    box.innerHTML = `<div class="badge badge-warning">${trText('Sent to Mentor for Human Evaluation', 'تم الإرسال للموجه للتقييم البشري')}</div>`;
    showToast(trText('Task routed to Mentor for human evaluation!', 'تم إرسال المهمة للموجه البشري!'), 'success');
    return;
  }

  let passed = true;
  let details = '';
  if (lesson.task.checkRule === 'html-semantic') {
    passed = html.includes('<header') && html.includes('<main') && html.includes('<footer');
    details = passed ? trText('Automated Check Passed: Found <header>, <main>, and <footer>.', 'نجح الفحص الآلي: تم العثور على <header> و <main> و <footer>.') : trText('Automated Check Failed: Ensure <header>, <main>, and <footer> tags are present.', 'فشل الفحص: تأكد من وجود وسوم <header> و <main> و <footer>.');
  } else if (lesson.task.checkRule === 'css-flex') {
    passed = css.includes('flex') && css.includes('padding');
    details = passed ? trText('AI-Assisted Simulation (92/100): Clean Flexbox usage & spacing.', 'محاكاة الذكاء الاصطناعي (92/100): استخدام ممتاز لـ Flexbox والمسافات.') : trText('AI-Assisted Simulation: Add display: flex and padding.', 'تلميح: أضف display: flex و padding.');
  } else if (lesson.task.checkRule === 'js-event') {
    passed = js.includes('addEventListener') || js.includes('function');
    details = passed ? trText('Automated Check Passed: Interactive event/function detected.', 'نجح الفحص الآلي: تم التحقق من وجود حدث تفاعلي في JS.') : trText('Automated Check Failed: Add an event listener or function.', 'فشل الفحص: أضف addEventListener أو function.');
  } else {
    passed = (html + css + js).trim().length > 10;
    details = trText('Automated Check Passed: Code submission verified.', 'نجح الفحص الآلي.');
  }

  if (passed) {
    markLessonComplete(modId, lessonId, true);
    box.innerHTML = `<div style="padding:0.65rem;border-radius:8px;background:var(--success-bg);color:var(--success);font-size:0.82rem;font-weight:600;">${escapeHtml(details)}</div>`;
  } else {
    box.innerHTML = `<div style="padding:0.65rem;border-radius:8px;background:var(--danger-bg);color:var(--danger);font-size:0.82rem;font-weight:600;">${escapeHtml(details)}</div>`;
  }
}

function submitModuleQuiz(modId) {
  const mod = state.frontendModules.find(m => m.id === modId);
  const lesson = mod.lessons[0];
  const sel = document.querySelector('input[name="modQuizOpt"]:checked');
  if (!sel) { showToast(trText('Select a quiz option.', 'اختر إجابة أولاً.'), 'warning'); return; }
  if (Number(sel.value) === lesson.quiz.answer) {
    state.studentProgress.quizScores[modId] = 100;
    markLessonComplete(modId, lesson.id, true);
    showToast(trText('Quiz passed (100%)! Module completed.', 'اجتزت الاختبار (100%)! تم إكمال الوحدة.'), 'success');
  } else {
    showToast(trText('Incorrect answer. Try reviewing the explanation.', 'إجابة غير صحيحة. راجع الشرح وحاول مجدداً.'), 'warning');
  }
}

function markLessonComplete(modId, lessonId, silent = false) {
  if (!state.studentProgress.completedLessons.includes(lessonId)) {
    state.studentProgress.completedLessons.push(lessonId);
  }
  if (!state.studentProgress.completedModules.includes(modId)) {
    state.studentProgress.completedModules.push(modId);
  }
  addLog(`Completed module ${modId}`);
  saveState();
  if (!silent) showToast(trText('Module marked complete! Progress & Portfolio updated.', 'تم إكمال الوحدة! وتحديث التقدم والملف الشخصي.'), 'success');
  render();
}

function askWorkspaceAi() {
  const inp = document.getElementById('wsAiInput');
  if (!inp || !inp.value.trim()) return;
  const q = inp.value.trim();
  workspaceAiHistory.push({ sender: 'user', text: q });
  let reply = trText(
    'Hint: Break the problem into small pieces. Check your opening/closing tags and open the Console panel to inspect any runtime messages.',
    'تلميح: قسّم المشكلة لأجزاء صغيرة، وتأكد من إغلاق الوسوم وراجع مخرجات الـ Console أسفل المعاينة.'
  );
  if (q.toLowerCase().includes('solution') || q.toLowerCase().includes('answer') || q.includes('حل')) {
    reply = trText(
      'I cannot give the complete graded solution directly, but try using semantic tags (<header>, <main>, <footer>) or Flexbox (display: flex; gap: 12px;) and test with Run Code!',
      'لا يمكنني إعطاؤك الحل الكامل مباشرة للمهمة المقيمة، لكن جرب استخدام الوسوم الدلالية (<header> و <main> و <footer>) أو Flexbox ثم اضغط تشغيل الكود.'
    );
  } else if (q.toLowerCase().includes('flex') || q.toLowerCase().includes('css')) {
    reply = trText(
      'Simulated AI Tip: Set `display: flex; align-items: center; gap: 12px;` on the parent container to align children cleanly.',
      'نصيحة ذكية: ضع `display: flex; align-items: center; gap: 12px;` على العنصر الأب لمحاذاة العناصر بمرونة.'
    );
  } else if (q.toLowerCase().includes('js') || q.toLowerCase().includes('click')) {
    reply = trText(
      'Simulated AI Tip: Use `document.getElementById("id").addEventListener("click", () => { ... })` to react to user clicks.',
      'نصيحة ذكية: استخدم `addEventListener("click", ...)` للتفاعل مع ضغط المستخدم.'
    );
  }
  workspaceAiHistory.push({ sender: 'bot', text: reply });
  render();
}

function renderFinalProjectView() {
  const unlocked = isFinalProjectUnlocked();
  const myProj = state.projects.find(p => p.studentEmail === state.currentUserEmail);

  return `
    <div class="flex items-center justify-between wrap gap-3 mb-4">
      <div>
        <h2>${t('finalProject')} — Responsive Personal Portfolio Website</h2>
        <p class="text-sm text-muted">${trText('Evaluated by an approved Human Mentor using a 6-part weighted rubric.', 'يُقيّم بواسطة موجه بشري معتمد وفق 6 معايير احترافية.')}</p>
      </div>
      ${myProj ? statusBadge(myProj.status) : ''}
    </div>

    ${!unlocked ? `
      <div class="card">
        <h3 class="mb-2">${trText('Final Project Locked', 'المشروع النهائي مغلق حالياً')}</h3>
        <p class="text-sm text-muted mb-3">${trText('Complete HTML Fundamentals, CSS Fundamentals, and JavaScript Fundamentals in the Learning Workspace to unlock your Final Project.', 'أكمل وحدات HTML و CSS و JavaScript الأساسية أولاً لفتح المشروع النهائي.')}</p>
        <button class="btn btn-primary" onclick="setTab('roadmap')">${trText('Go to Interactive Roadmap', 'الانتقال إلى خارطة التعلم')}</button>
      </div>
    ` : `
      <div class="grid grid-2">
        <div class="card">
          <h3 class="mb-2">${trText('Project Requirements', 'متطلبات المشروع')}</h3>
          <ul class="text-sm text-muted mb-4" style="padding-inline-start:1.2rem;">
            <li>Semantic HTML5 structure (20%)</li>
            <li>Professional CSS &amp; visual hierarchy (20%)</li>
            <li>Responsive mobile/tablet/desktop layout (15%)</li>
            <li>JavaScript interactions &amp; working navigation (20%)</li>
            <li>Clean, readable code quality (15%)</li>
            <li>All deliverable requirements met (10%)</li>
          </ul>

          <form onsubmit="submitFinalProject(event)">
            <div class="form-group">
              <label class="form-label">${trText('Project Title', 'عنوان المشروع')}</label>
              <input required id="fpTitle" class="form-control" value="${escapeHtml(myProj ? myProj.title : 'Responsive Personal Portfolio Website')}" />
            </div>
            <div class="form-group">
              <label class="form-label">${trText('Project Description', 'وصف المشروع')}</label>
              <textarea required id="fpDesc" class="form-control">${escapeHtml(myProj ? myProj.description : '')}</textarea>
            </div>
            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label">${trText('GitHub Repository URL', 'رابط مستودع GitHub')}</label>
                <input required type="url" id="fpGit" class="form-control" value="${escapeHtml(myProj ? myProj.githubUrl : 'https://github.com/omar-hassan-demo/portfolio')}" />
              </div>
              <div class="form-group">
                <label class="form-label">${trText('Live Deployment URL', 'رابط المعاينة المباشر')}</label>
                <input required type="url" id="fpLive" class="form-control" value="${escapeHtml(myProj ? myProj.liveUrl : 'https://omar-hassan-demo.github.io/portfolio')}" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">${trText('Upload Project Screenshot (Optional)', 'رفع صورة للمشروع (اختياري)')}</label>
              <input type="file" id="fpShot" accept="image/*" class="form-control" />
            </div>
            <button type="submit" class="btn btn-primary w-full">
              ${myProj && myProj.status === 'Revision Required' ? trText('Resubmit Project to Mentor', 'إعادة إرسال المشروع للموجه') : myProj ? trText('Update & Submit Project', 'تحديث وإرسال المشروع') : trText('Submit Final Project for Mentor Review', 'تسليم المشروع النهائي للموجه')}
            </button>
          </form>
        </div>

        <div class="card">
          <h3 class="mb-2">${trText('Human Mentor Evaluation Status', 'حالة التقييم البشري من الموجه')}</h3>
          ${!myProj ? `
            <div class="empty-state">${trText('Submit your project on the left to route it to an approved Mentor.', 'قم بتسليم مشروعك لإرساله إلى الموجه المعتمد.')}</div>
          ` : `
            <div class="mb-3">${trText('Status:', 'الحالة:')} ${statusBadge(myProj.status)} ${myProj.totalScore !== null ? `<span class="badge badge-success">${trText('Score:', 'الدرجة:')} ${myProj.totalScore}%</span>` : ''}</div>
            <p class="text-xs text-muted mb-3">${trText('Assigned Mentor:', 'الموجه المعين:')} <strong>${escapeHtml(myProj.assignedMentorEmail || 'Pending')}</strong></p>
            ${myProj.mentorFeedback ? `
              <div style="padding:0.9rem;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);margin-bottom:1rem;">
                <div class="font-bold text-sm mb-1">${trText('Mentor Feedback', 'ملاحظات الموجه')}</div>
                <p class="text-sm">${escapeHtml(myProj.mentorFeedback)}</p>
              </div>
            ` : `<p class="text-sm text-muted">${trText('Awaiting Mentor rubric scoring...', 'بانتظار تقييم الموجه...')}</p>`}
            ${myProj.status === 'Approved' ? `
              <div style="padding:0.9rem;border-radius:10px;background:var(--success-bg);color:var(--success);" class="text-sm font-bold">
                ${trText('Approved! This project is now Verified in your Student Portfolio.', 'تم الاعتماد! هذا المشروع موثق الآن في ملف أعمالك.')}
              </div>
              <button class="btn btn-success btn-sm mt-3" onclick="setTab('portfolio')">${trText('View in Verified Portfolio ->', 'عرض في الملف الموثق ->')}</button>
            ` : ''}
          `}
        </div>
      </div>
    `}
  `;
}

function submitFinalProject(e) {
  e.preventDefault();
  const user = getCurrentUser();
  const fileInput = document.getElementById('fpShot');
  const saveProject = (screenshotData) => {
    let proj = state.projects.find(p => p.studentEmail === user.email);
    const payload = {
      title: document.getElementById('fpTitle').value.trim(),
      description: document.getElementById('fpDesc').value.trim(),
      githubUrl: document.getElementById('fpGit').value.trim(),
      liveUrl: document.getElementById('fpLive').value.trim(),
      status: 'Pending Review',
      assignedMentorEmail: 'mentor@smartedu.com',
      submittedAt: new Date().toISOString().slice(0, 10)
    };
    if (screenshotData) payload.screenshot = screenshotData;

    if (proj) {
      Object.assign(proj, payload);
    } else {
      state.projects.unshift({
        id: 'proj-' + Date.now(),
        studentEmail: user.email,
        studentName: user.name,
        track: state.studentProgress.selectedTrack || 'Frontend Development',
        level: state.studentProgress.assignedLevel || 'Beginner',
        rubric: { html: 0, css: 0, responsive: 0, js: 0, quality: 0, requirements: 0 },
        totalScore: null,
        mentorFeedback: '',
        disputeNote: '',
        screenshot: screenshotData || '',
        ...payload
      });
    }
    pushNotification('mentor', `Final project "${payload.title}" submitted by ${user.name} for review.`);
    addLog(`${user.name} submitted Final Project "${payload.title}"`);
    saveState();
    showToast(trText('Final project submitted to Mentor!', 'تم إرسال المشروع النهائي للموجه!'), 'success');
    render();
  };

  if (fileInput && fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = () => saveProject(reader.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    saveProject(null);
  }
}

function renderPortfolioView() {
  const pf = state.portfolio;
  const myProjects = state.projects.filter(p => p.studentEmail === 'student@smartedu.com' || p.studentEmail === state.currentUserEmail);
  const approvedProjects = myProjects.filter(p => p.status === 'Approved');
  const publicUrl = `https://smartedu.demo/portfolio/${pf.slug}`;
  const avgRating = pf.visitorRatings.length
    ? (pf.visitorRatings.reduce((acc, r) => acc + (r.scores.quality + r.scores.code + r.scores.evidence + r.scores.docs + r.scores.presentation) / 5, 0) / pf.visitorRatings.length).toFixed(1)
    : 'N/A';

  const skills = [
    { name: 'HTML5 Semantic Structure', score: state.studentProgress.completedModules.includes('fe-html') ? 95 : 0, evidence: trText('Automated + Lab', 'تقييم آلي + مختبر'), verified: state.studentProgress.completedModules.includes('fe-html') },
    { name: 'CSS3 & Flexbox', score: state.studentProgress.completedModules.includes('fe-css') ? 92 : 0, evidence: trText('AI-Assisted Check', 'فحص ذكي مساعد'), verified: state.studentProgress.completedModules.includes('fe-css') },
    { name: 'JavaScript Fundamentals', score: state.studentProgress.completedModules.includes('fe-js') ? 90 : 0, evidence: trText('Automated Test', 'اختبار آلي'), verified: state.studentProgress.completedModules.includes('fe-js') },
    { name: 'Frontend Final Project', score: approvedProjects[0]?.totalScore || 0, evidence: trText('Human Mentor Rubric', 'تقييم موجه بشري'), verified: approvedProjects.length > 0 }
  ];

  return `
    <div class="flex items-center justify-between wrap gap-3 mb-4">
      <div>
        <h2>${t('portfolio')}</h2>
        <p class="text-sm text-muted">${trText('Evidence-based portfolio. Only Mentor-approved projects receive the Verified badge.', 'ملف أعمال موثق بالأدلة. المشاريع المعتمدة من الموجه فقط تحصل على شارة التوثيق.')}</p>
      </div>
      <div class="flex gap-2 wrap">
        <button class="btn btn-outline btn-sm" onclick="copyPortfolioLink('${publicUrl}')"><i data-lucide="copy" style="width:14px;height:14px;"></i> ${trText('Copy Public Link', 'نسخ الرابط العام')}</button>
        <button class="btn btn-outline btn-sm" onclick="openEditPortfolioModal()"><i data-lucide="edit-3" style="width:14px;height:14px;"></i> ${trText('Edit Portfolio', 'تعديل الملف')}</button>
        <button class="btn btn-primary btn-sm" onclick="togglePortfolioPrivacy()">${pf.isPublic ? trText('Public Profile', 'ملف عام') : trText('Private Profile', 'ملف خاص')}</button>
      </div>
    </div>

    <div class="card mb-4" style="background:linear-gradient(135deg, var(--navy) 0%, #1E3A8A 100%);color:#fff;">
      <div class="flex items-center justify-between wrap gap-4">
        <div class="flex items-center gap-4">
          <div class="avatar" style="width:68px;height:68px;font-size:1.5rem;border:3px solid rgba(255,255,255,0.3);">${escapeHtml(pf.fullName.slice(0, 2).toUpperCase())}</div>
          <div>
            <h2 style="color:#fff;">${escapeHtml(pf.fullName)}</h2>
            <div style="color:#93C5FD;font-weight:600;">${escapeHtml(pf.headline)}</div>
            <div class="text-xs mt-1" style="color:#E2E8F0;">${trText('Track:', 'المسار:')} ${escapeHtml(pf.track)} • ${trText('Level:', 'المستوى:')} ${escapeHtml(trStatus(pf.level))}</div>
          </div>
        </div>
        <div class="flex gap-2">
          <a href="${escapeHtml(pf.github)}" target="_blank" rel="noopener" class="btn btn-sm" style="background:rgba(255,255,255,0.15);color:#fff;">GitHub</a>
          <a href="${escapeHtml(pf.linkedin)}" target="_blank" rel="noopener" class="btn btn-sm" style="background:rgba(255,255,255,0.15);color:#fff;">LinkedIn</a>
        </div>
      </div>
      <p class="text-sm mt-3" style="color:#CBD5E1;">${escapeHtml(pf.bio)}</p>
    </div>

    <div class="grid grid-3 mb-4">
      <div class="card">
        <div class="text-xs font-bold text-muted">${trText('OFFICIAL MENTOR EVALUATION', 'التقييم الرسمي للموجه')}</div>
        <div class="kpi-value mt-1" style="color:var(--success);">${approvedProjects.length ? approvedProjects[0].totalScore + '%' : trText('Pending', 'قيد الانتظار')}</div>
        <div class="text-xs text-muted mt-1">${trText('Verified professional competence', 'كفاءة مهنية موثقة')}</div>
      </div>
      <div class="card">
        <div class="text-xs font-bold text-muted">${trText('AUTOMATED ASSESSMENT SCORE', 'درجة التقييم الآلي')}</div>
        <div class="kpi-value mt-1" style="color:var(--blue);">${state.studentProgress.completedModules.length ? '92%' : '0%'}</div>
        <div class="text-xs text-muted mt-1">${trText('Objective quizzes & lab checks', 'اختبارات ومختبرات برمجية')}</div>
      </div>
      <div class="card">
        <div class="text-xs font-bold text-muted">${trText('PUBLIC VISITOR RATING', 'تقييم الزوار العام')}</div>
        <div class="kpi-value mt-1" style="color:var(--warning);">${avgRating} / 5</div>
        <div class="text-xs text-muted mt-1">${pf.visitorRatings.length} ${trText('review(s) — separate from verification', 'تقييم — منفصل عن التوثيق الرسمي')}</div>
      </div>
    </div>

    <div class="card mb-4">
      <h3 class="mb-3">${trText('Verified Skills & Evidence', 'المهارات والأدلة الموثقة')}</h3>
      <div class="grid grid-2">
        ${skills.map(sk => `
          <div style="padding:0.85rem;border:1px solid var(--border);border-radius:10px;">
            <div class="flex items-center justify-between mb-1">
              <span class="font-bold text-sm">${escapeHtml(sk.name)}</span>
              ${sk.verified ? `<span class="badge badge-success">${trText('Verified', 'موثق')}</span>` : `<span class="badge badge-navy">${trText('In Progress', 'قيد التقدم')}</span>`}
            </div>
            <div class="text-xs text-muted mb-2">${trText('Evidence:', 'الدليل:')} ${escapeHtml(sk.evidence)} • ${trText('Score:', 'الدرجة:')} ${sk.score}%</div>
            <div class="progress-bar"><div class="progress-fill" style="width:${sk.score}%;"></div></div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card mb-4">
      <h3 class="mb-3">${trText('Portfolio Projects', 'مشاريع الملف الشخصي')}</h3>
      ${myProjects.length === 0 ? `<div class="empty-state">${trText('No projects submitted yet. Complete HTML, CSS & JS to unlock your Final Project.', 'لم تُسلّم مشاريع بعد. أكمل HTML و CSS و JS لفتح المشروع النهائي.')}</div>` : `
        <div class="grid grid-2">
          ${myProjects.map(pr => `
            <div class="card" style="box-shadow:none;">
              <div class="flex items-center justify-between mb-2">
                <h4>${escapeHtml(pr.title)}</h4>
                ${pr.status === 'Approved' ? `<span class="badge badge-success">${trText('Verified by Mentor', 'موثق من الموجه')}</span>` : statusBadge(pr.status)}
              </div>
              ${pr.screenshot ? `<img src="${pr.screenshot}" alt="Screenshot" style="width:100%;height:150px;object-fit:cover;border-radius:8px;margin-bottom:0.75rem;" />` : ''}
              <p class="text-xs text-muted mb-2">${escapeHtml(pr.description)}</p>
              ${pr.mentorFeedback ? `<div class="text-xs mb-2" style="background:var(--surface-2);padding:0.5rem;border-radius:6px;"><strong>${trText('Mentor Summary:', 'ملخص الموجه:')}</strong> ${escapeHtml(pr.mentorFeedback)} (${pr.totalScore}%)</div>` : ''}
              <div class="flex gap-2">
                <a href="${escapeHtml(pr.githubUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">GitHub</a>
                <a href="${escapeHtml(pr.liveUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">${trText('Live Demo', 'معاينة حية')}</a>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>

    <div class="card">
      <div class="flex items-center justify-between wrap gap-2 mb-3">
        <h3>${trText('Public Visitor Portfolio Rating', 'تقييم الزوار العام للملف')}</h3>
        <button class="btn btn-outline btn-sm" onclick="openPortfolioRateModal()">${trText('Submit Visitor Rating', 'أضف تقييم زائر')}</button>
      </div>
      <div class="flex-col gap-2">
        ${pf.visitorRatings.map(r => `
          <div style="padding:0.75rem;border:1px solid var(--border);border-radius:10px;">
            <div class="flex justify-between text-sm font-bold">
              <span>${escapeHtml(r.voterName)}</span>
              <span style="color:var(--warning);">${((r.scores.quality + r.scores.code + r.scores.evidence + r.scores.docs + r.scores.presentation) / 5).toFixed(1)} / 5</span>
            </div>
            <p class="text-xs text-muted mt-1">${escapeHtml(r.comment)}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function copyPortfolioLink(url) {
  if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
  showToast(`${trText('Copied Public Portfolio URL:', 'تم نسخ رابط الملف العام:')} ${url}`, 'success');
}

function togglePortfolioPrivacy() {
  state.portfolio.isPublic = !state.portfolio.isPublic;
  saveState();
  showToast(trText(`Portfolio is now ${state.portfolio.isPublic ? 'Public' : 'Private'}.`, `أصبح الملف ${state.portfolio.isPublic ? 'عاماً' : 'خاصاً'}.`), 'info');
  render();
}

function openEditPortfolioModal() {
  const pf = state.portfolio;
  openModal(`
    <h3 class="mb-3">${trText('Edit Portfolio Profile', 'تعديل بيانات الملف الشخصي')}</h3>
    <form onsubmit="savePortfolioEdits(event)">
      <div class="form-group"><label class="form-label">${trText('Full Name', 'الاسم الكامل')}</label><input required id="epName" class="form-control" value="${escapeHtml(pf.fullName)}" /></div>
      <div class="form-group"><label class="form-label">${trText('Headline', 'المسمى الوظيفي')}</label><input required id="epHead" class="form-control" value="${escapeHtml(pf.headline)}" /></div>
      <div class="form-group"><label class="form-label">${trText('Biography', 'نبذة تعريفية')}</label><textarea required id="epBio" class="form-control">${escapeHtml(pf.bio)}</textarea></div>
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">GitHub URL</label><input id="epGit" class="form-control" value="${escapeHtml(pf.github)}" /></div>
        <div class="form-group"><label class="form-label">LinkedIn URL</label><input id="epIn" class="form-control" value="${escapeHtml(pf.linkedin)}" /></div>
      </div>
      <div class="flex justify-between mt-3">
        <button type="button" class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
        <button type="submit" class="btn btn-primary">${t('save')}</button>
      </div>
    </form>
  `);
}

function savePortfolioEdits(e) {
  e.preventDefault();
  state.portfolio.fullName = document.getElementById('epName').value.trim();
  state.portfolio.headline = document.getElementById('epHead').value.trim();
  state.portfolio.bio = document.getElementById('epBio').value.trim();
  state.portfolio.github = document.getElementById('epGit').value.trim();
  state.portfolio.linkedin = document.getElementById('epIn').value.trim();
  saveState();
  closeModal();
  showToast(trText('Portfolio updated!', 'تم تحديث الملف!'), 'success');
  render();
}

function openPortfolioRateModal() {
  const user = getCurrentUser();
  if (state.portfolio.visitorRatings.some(r => r.voterEmail === user.email)) {
    showToast(trText('You have already submitted a visitor rating from this demo account.', 'لقد قمت بالتقييم مسبقاً من هذا الحساب.'), 'warning');
    return;
  }
  openModal(`
    <h3 class="mb-2">${trText('Rate Portfolio Quality (Public Visitor Review)', 'تقييم جودة الملف (تقييم زوار عام)')}</h3>
    <p class="text-xs text-muted mb-3">${trText('Note: Visitor ratings measure presentation & clarity and do not replace Official Mentor Evaluation.', 'ملاحظة: تقييم الزوار يعكس العرض ولا يغني عن التقييم الرسمي للموجه.')}</p>
    <form onsubmit="submitPortfolioRating(event)">
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Project Quality (1-5)', 'جودة المشاريع (1-5)')}</label><input type="number" min="1" max="5" value="5" id="vrQual" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${trText('Code Quality (1-5)', 'جودة الكود (1-5)')}</label><input type="number" min="1" max="5" value="5" id="vrCode" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${trText('Skills Evidence (1-5)', 'إثبات المهارات (1-5)')}</label><input type="number" min="1" max="5" value="4" id="vrEv" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${trText('Documentation (1-5)', 'التوثيق (1-5)')}</label><input type="number" min="1" max="5" value="5" id="vrDoc" class="form-control" /></div>
      </div>
      <div class="form-group"><label class="form-label">${trText('Presentation (1-5)', 'طريقة العرض (1-5)')}</label><input type="number" min="1" max="5" value="5" id="vrPres" class="form-control" /></div>
      <div class="form-group"><label class="form-label">${trText('Feedback Comment', 'التعليق')}</label><textarea required id="vrComment" class="form-control"></textarea></div>
      <div class="flex justify-between">
        <button type="button" class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
        <button type="submit" class="btn btn-primary">${trText('Submit Rating', 'إرسال التقييم')}</button>
      </div>
    </form>
  `);
}

function submitPortfolioRating(e) {
  e.preventDefault();
  const user = getCurrentUser();
  state.portfolio.visitorRatings.unshift({
    voterEmail: user.email,
    voterName: user.name,
    scores: {
      quality: Number(document.getElementById('vrQual').value),
      code: Number(document.getElementById('vrCode').value),
      evidence: Number(document.getElementById('vrEv').value),
      docs: Number(document.getElementById('vrDoc').value),
      presentation: Number(document.getElementById('vrPres').value)
    },
    comment: document.getElementById('vrComment').value.trim(),
    date: new Date().toISOString().slice(0, 10)
  });
  saveState();
  closeModal();
  showToast(trText('Visitor rating submitted!', 'تم إرسال تقييم الزائر!'), 'success');
  render();
}

function renderCareerConnectionView() {
  const verifiedSkills = ['Git'];
  if (state.studentProgress.completedModules.includes('fe-html')) verifiedSkills.push('HTML5');
  if (state.studentProgress.completedModules.includes('fe-css')) verifiedSkills.push('CSS3');
  if (state.studentProgress.completedModules.includes('fe-js')) verifiedSkills.push('JavaScript');
  if (state.studentProgress.completedModules.includes('fe-api')) verifiedSkills.push('API Integration');
  if (state.studentProgress.completedModules.includes('fe-react')) verifiedSkills.push('React');

  return `
    <div class="flex items-center justify-between wrap gap-3 mb-4">
      <div>
        <h2>${t('careers')}</h2>
        <p class="text-sm text-muted">${trText('Skill matching compares your verified skills against demo job listings.', 'مطابقة المهارات تقارن مهاراتك الموثقة بمتطلبات الوظائف التجريبية.')}</p>
      </div>
      <span class="badge badge-blue">${trText('Demo Job Data', 'بيانات وظائف تجريبية')}</span>
    </div>

    <div class="grid grid-2 mb-4">
      ${state.jobs.map(job => {
        const matched = job.requiredSkills.filter(s => verifiedSkills.includes(s));
        const missing = job.requiredSkills.filter(s => !verifiedSkills.includes(s));
        const pct = Math.round((matched.length / job.requiredSkills.length) * 100);
        return `
          <div class="card">
            <div class="flex items-center justify-between mb-1">
              <h3>${escapeHtml(job.title)}</h3>
              <span class="badge ${pct >= 75 ? 'badge-success' : 'badge-warning'}">${pct}% ${trText('Skill Match', 'تطابق المهارات')}</span>
            </div>
            <div class="text-xs text-muted mb-3">${escapeHtml(job.company)} • ${escapeHtml(job.location)} • ${escapeHtml(job.experience)}</div>
            <div class="progress-bar mb-3"><div class="progress-fill" style="width:${pct}%;"></div></div>
            <div class="text-xs mb-2"><strong>${trText('Required:', 'المطلوب:')}</strong> ${job.requiredSkills.map(s => `<span class="badge ${verifiedSkills.includes(s) ? 'badge-success' : 'badge-navy'}" style="margin:2px;">${escapeHtml(s)}</span>`).join('')}</div>
            ${missing.length ? `<div class="text-xs text-muted mb-3"><strong>${trText('Missing Skills:', 'مهارات ناقصة:')}</strong> ${escapeHtml(missing.join(', '))}</div>` : `<div class="text-xs font-bold mb-3" style="color:var(--success);">${trText('All required skills verified!', 'جميع المهارات المطلوبة موثقة!')}</div>`}
            <a href="${escapeHtml(job.applyUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">${trText('Demo Application Link', 'رابط تقديم تجريبي')}</a>
          </div>
        `;
      }).join('')}
    </div>

    <div class="card">
      <h3 class="mb-3">${trText('Professionals in Your Track (Networking)', 'محترفون في نفس مجالك (للتواصل المهني)')}</h3>
      <div class="grid grid-3">
        ${state.professionals.map(prof => `
          <div style="padding:0.9rem;border:1px solid var(--border);border-radius:10px;">
            <div class="font-bold">${escapeHtml(prof.name)}</div>
            <div class="text-xs text-muted">${escapeHtml(prof.role)} @ ${escapeHtml(prof.company)}</div>
            <a href="${escapeHtml(prof.linkedin)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm mt-2">LinkedIn</a>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ============================================================================
// INSTRUCTOR, MENTOR, ADMIN & COMMUNITY VIEWS (BILINGUAL + REACTIVE)
// ============================================================================
function renderInstructorOverview() {
  const myCourses = state.courses.filter(c => c.instructorEmail === state.currentUserEmail);
  const published = myCourses.filter(c => c.status === 'Published').length;
  const pending = myCourses.filter(c => c.status === 'Pending Approval').length;
  const drafts = myCourses.filter(c => c.status === 'Draft').length;
  const enrolled = myCourses.reduce((a, c) => a + (c.enrolledCount || 0), 0);

  return `
    <div class="grid grid-4 mb-4">
      <div class="kpi-card"><div><div class="kpi-value">${myCourses.length}</div><div class="kpi-label">${trText('Total Courses', 'إجمالي الدورات')}</div></div><div class="kpi-icon" style="background:var(--accent-soft);color:var(--blue);"><i data-lucide="book-open"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-value">${published}</div><div class="kpi-label">${trText('Published Courses', 'الدورات المنشورة')}</div></div><div class="kpi-icon" style="background:var(--success-bg);color:var(--success);"><i data-lucide="check-circle"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-value">${pending + drafts}</div><div class="kpi-label">${trText('Draft / Pending', 'مسودة / قيد الاعتماد')}</div></div><div class="kpi-icon" style="background:var(--warning-bg);color:var(--warning);"><i data-lucide="clock"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-value">${enrolled}</div><div class="kpi-label">${trText('Enrolled Students', 'الطلاب المسجلين')}</div></div><div class="kpi-icon" style="background:var(--purple-bg);color:var(--purple);"><i data-lucide="users"></i></div></div>
    </div>

    <div class="card">
      <div class="flex items-center justify-between mb-3">
        <h3>${trText('Quick Actions', 'إجراءات سريعة')}</h3>
        <button class="btn btn-primary btn-sm" onclick="setTab('myCourses')">+ ${trText('Create New Course', 'إنشاء دورة جديدة')}</button>
      </div>
      <p class="text-sm text-muted">${trText('Instructor-created courses remain in Draft or Pending Approval until reviewed and published by an Admin.', 'الدورات التي ينشئها المدرب تبقى كمسودة أو بانتظار الاعتماد حتى يراجعها مدير المنصة وينشرها.')}</p>
    </div>
  `;
}

function renderInstructorCourses() {
  const myCourses = state.courses.filter(c => c.instructorEmail === state.currentUserEmail);
  return `
    <div class="flex items-center justify-between wrap gap-3 mb-4">
      <div>
        <h2>${t('myCourses')}</h2>
        <p class="text-sm text-muted">${trText('Create courses, manage lessons & tasks, and submit for Admin approval.', 'أنشئ الدورات وأضف الدروس والمهام ثم أرسلها لاعتماد الإدارة.')}</p>
      </div>
      <button class="btn btn-primary" onclick="openCreateCourseModal()">+ ${trText('Create Course', 'إنشاء دورة')}</button>
    </div>

    ${myCourses.length === 0 ? `<div class="empty-state">${t('noData')}</div>` : `
      <div class="flex-col gap-3">
        ${myCourses.map(c => `
          <div class="card">
            <div class="flex items-center justify-between wrap gap-2 mb-2">
              <div>
                <h3>${escapeHtml(c.title)}</h3>
                <div class="text-xs text-muted">${escapeHtml(c.track)} • ${escapeHtml(trStatus(c.level))} • ${c.lessons.length} ${trText('Lesson(s)', 'دروس')}</div>
              </div>
              <div class="flex items-center gap-2">
                ${statusBadge(c.status)}
                <button class="btn btn-outline btn-sm" onclick="openManageLessonsModal('${c.id}')">${trText('Manage Lessons', 'إدارة الدروس')} (${c.lessons.length})</button>
                ${c.status === 'Draft' || c.status === 'Rejected' ? `<button class="btn btn-primary btn-sm" onclick="submitCourseForApproval('${c.id}')">${trText('Submit for Admin Approval', 'إرسال لاعتماد الإدارة')}</button>` : ''}
              </div>
            </div>
            <p class="text-sm text-muted">${escapeHtml(c.description)}</p>
            ${c.feedback ? `<div class="text-xs mt-2" style="color:var(--navy);"><strong>${trText('Admin Feedback:', 'ملاحظات الإدارة:')}</strong> ${escapeHtml(c.feedback)}</div>` : ''}
          </div>
        `).join('')}
      </div>
    `}
  `;
}

function openCreateCourseModal() {
  openModal(`
    <h3 class="mb-3">${trText('Create New Course', 'إنشاء دورة جديدة')}</h3>
    <form onsubmit="createInstructorCourse(event)">
      <div class="form-group"><label class="form-label">${trText('Course Title', 'عنوان الدورة')}</label><input required id="ncTitle" class="form-control" placeholder="e.g. Modern CSS Grid Mastery" /></div>
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Track', 'المسار')}</label>
          <select id="ncTrack" class="form-control">
            ${state.tracks.map(tr => `<option value="${escapeHtml(tr.name)}">${escapeHtml(trText(tr.name, tr.nameAr))}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label class="form-label">${trText('Level', 'المستوى')}</label>
          <select id="ncLevel" class="form-control"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
        </div>
      </div>
      <div class="form-group"><label class="form-label">${trText('Description', 'الوصف')}</label><textarea required id="ncDesc" class="form-control"></textarea></div>
      <div class="form-group"><label class="form-label">${trText('Learning Objectives', 'أهداف التعلم')}</label><input required id="ncObj" class="form-control" /></div>
      <div class="form-group"><label class="form-label">${trText('Passing Requirements', 'متطلبات النجاح')}</label><input required id="ncPass" class="form-control" value="Score >= 70% on quiz and complete practical task." /></div>
      <div class="flex justify-between mt-3">
        <button type="button" class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
        <button type="submit" class="btn btn-primary">${trText('Save as Draft', 'حفظ كمسودة')}</button>
      </div>
    </form>
  `);
}

function createInstructorCourse(e) {
  e.preventDefault();
  const title = document.getElementById('ncTitle').value.trim();
  state.courses.unshift({
    id: 'crs-' + Date.now(),
    title,
    track: document.getElementById('ncTrack').value,
    level: document.getElementById('ncLevel').value,
    instructorEmail: state.currentUserEmail,
    status: 'Draft',
    description: document.getElementById('ncDesc').value.trim(),
    objectives: document.getElementById('ncObj').value.trim(),
    passingReq: document.getElementById('ncPass').value.trim(),
    enrolledCount: 0,
    completionRate: 0,
    feedback: '',
    lessons: []
  });
  addLog(`Instructor created draft course "${title}"`);
  saveState();
  closeModal();
  showToast(trText('Course saved as Draft! Add lessons then submit for Admin approval.', 'تم حفظ الدورة كمسودة! أضف الدروس ثم أرسلها للاعتماد.'), 'success');
  render();
}

function openManageLessonsModal(courseId) {
  const c = state.courses.find(x => x.id === courseId);
  if (!c) return;
  openModal(`
    <h3 class="mb-2">${trText('Manage Lessons', 'إدارة الدروس')} — ${escapeHtml(c.title)}</h3>
    <div class="flex-col gap-2 mb-4">
      ${c.lessons.length === 0 ? `<div class="empty-state">${trText('No lessons yet. Add one below.', 'لا توجد دروس بعد.')}</div>` : c.lessons.map((l, idx) => `
        <div class="flex items-center justify-between" style="padding:0.65rem;border:1px solid var(--border);border-radius:8px;">
          <div>
            <div class="font-bold text-sm">${idx + 1}. ${escapeHtml(l.title)}</div>
            <div class="text-xs text-muted">${trText('Task:', 'المهمة:')} ${escapeHtml(l.taskTitle)} (${escapeHtml(l.evalType)})</div>
          </div>
          <div class="flex gap-1">
            ${idx > 0 ? `<button class="btn btn-outline btn-sm" onclick="moveCourseLesson('${c.id}', ${idx}, -1)">&uarr;</button>` : ''}
            ${idx < c.lessons.length - 1 ? `<button class="btn btn-outline btn-sm" onclick="moveCourseLesson('${c.id}', ${idx}, 1)">&darr;</button>` : ''}
            <button class="btn btn-danger btn-sm" onclick="deleteCourseLesson('${c.id}', '${l.id}')">${trText('Delete', 'حذف')}</button>
          </div>
        </div>
      `).join('')}
    </div>

    <form onsubmit="addCourseLesson(event, '${c.id}')" style="border-top:1px solid var(--border);padding-top:1rem;">
      <h4 class="mb-2">${trText('Add Lesson & Task', 'إضافة درس ومهمة')}</h4>
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Lesson Title', 'عنوان الدرس')}</label><input required id="alTitle" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${trText('Video Embed URL', 'رابط الفيديو')}</label><input id="alVideo" class="form-control" value="https://www.youtube.com/embed/pQN-pnXPaVg" /></div>
      </div>
      <div class="form-group"><label class="form-label">${trText('Written Explanation', 'الشرح')}</label><textarea required id="alExp" class="form-control"></textarea></div>
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Practical Task Title', 'عنوان المهمة')}</label><input required id="alTask" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${trText('Evaluation Type', 'نوع التقييم')}</label>
          <select id="alEval" class="form-control"><option>Automated</option><option>AI-Assisted</option><option>Human</option></select>
        </div>
      </div>
      <button type="submit" class="btn btn-primary btn-sm">+ ${trText('Add Lesson', 'إضافة الدرس')}</button>
    </form>
  `, true);
}

function addCourseLesson(e, courseId) {
  e.preventDefault();
  const c = state.courses.find(x => x.id === courseId);
  c.lessons.push({
    id: 'cl-' + Date.now(),
    title: document.getElementById('alTitle').value.trim(),
    videoUrl: document.getElementById('alVideo').value.trim(),
    explanation: document.getElementById('alExp').value.trim(),
    codeExample: '// Code example',
    taskTitle: document.getElementById('alTask').value.trim(),
    evalType: document.getElementById('alEval').value
  });
  saveState();
  openManageLessonsModal(courseId);
  showToast(trText('Lesson added!', 'تمت إضافة الدرس!'), 'success');
}

function moveCourseLesson(courseId, idx, dir) {
  const c = state.courses.find(x => x.id === courseId);
  const target = idx + dir;
  if (target < 0 || target >= c.lessons.length) return;
  [c.lessons[idx], c.lessons[target]] = [c.lessons[target], c.lessons[idx]];
  saveState();
  openManageLessonsModal(courseId);
}

function deleteCourseLesson(courseId, lessonId) {
  const c = state.courses.find(x => x.id === courseId);
  c.lessons = c.lessons.filter(l => l.id !== lessonId);
  saveState();
  openManageLessonsModal(courseId);
}

function submitCourseForApproval(courseId) {
  const c = state.courses.find(x => x.id === courseId);
  if (!c.lessons.length) {
    showToast(trText('Add at least 1 lesson before submitting for Admin approval.', 'أضف درساً واحداً على الأقل قبل الإرسال.'), 'warning');
    return;
  }
  c.status = 'Pending Approval';
  pushNotification('admin', `Course "${c.title}" submitted for approval.`);
  addLog(`Course "${c.title}" submitted for Admin approval`);
  saveState();
  showToast(trText('Course submitted for Admin approval!', 'تم إرسال الدورة لاعتماد الإدارة!'), 'success');
  render();
}

function renderInstructorStudentMonitor() {
  const students = state.users.filter(u => u.role === 'student');
  return `
    <h2 class="mb-4">${t('studentMonitor')}</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>${trText('Student', 'الطالب')}</th><th>${trText('Email', 'البريد')}</th><th>${trText('Track', 'المسار')}</th><th>${trText('Progress', 'التقدم')}</th><th>${trText('Action', 'إجراء')}</th></tr></thead>
        <tbody>
          ${students.map(s => `
            <tr>
              <td class="font-bold">${escapeHtml(s.name)}</td>
              <td>${escapeHtml(s.email)}</td>
              <td>Frontend Development</td>
              <td>${s.email === 'student@smartedu.com' ? state.studentProgress.completedModules.length + '/' + state.frontendModules.length : '3/' + state.frontendModules.length} ${trText('modules', 'وحدات')}</td>
              <td><button class="btn btn-outline btn-sm" onclick="sendStudentLearningFeedback('${escapeHtml(s.name)}')">${trText('Send Feedback', 'إرسال ملاحظة')}</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function sendStudentLearningFeedback(name) {
  openModal(`
    <h3 class="mb-2">${trText('Send Learning Feedback to', 'إرسال ملاحظة تعليمية إلى')} ${escapeHtml(name)}</h3>
    <textarea id="instFbText" class="form-control mb-3"></textarea>
    <div class="flex justify-between">
      <button class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
      <button class="btn btn-primary" onclick="pushNotification('student', 'Instructor feedback: ' + document.getElementById('instFbText').value); saveState(); closeModal(); showToast('${trText('Feedback sent!', 'تم إرسال الملاحظة!')}', 'success');">${t('sendBtn')}</button>
    </div>
  `);
}

function renderMentorOverview() {
  const mine = state.projects.filter(p => p.assignedMentorEmail === state.currentUserEmail);
  const pending = mine.filter(p => ['Pending Review', 'Under Review'].includes(p.status)).length;
  const approved = mine.filter(p => p.status === 'Approved').length;
  const revisions = mine.filter(p => p.status === 'Revision Required').length;

  return `
    <div class="grid grid-4 mb-4">
      <div class="kpi-card"><div><div class="kpi-value">${mine.length}</div><div class="kpi-label">${trText('Assigned Projects', 'المشاريع المعينة')}</div></div><div class="kpi-icon" style="background:var(--accent-soft);color:var(--blue);"><i data-lucide="folder"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-value">${pending}</div><div class="kpi-label">${trText('Pending Reviews', 'بانتظار المراجعة')}</div></div><div class="kpi-icon" style="background:var(--warning-bg);color:var(--warning);"><i data-lucide="clock"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-value">${revisions}</div><div class="kpi-label">${trText('Revision Requests', 'طلبات التعديل')}</div></div><div class="kpi-icon" style="background:var(--purple-bg);color:var(--purple);"><i data-lucide="refresh-cw"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-value">${approved}</div><div class="kpi-label">${trText('Approved Projects', 'المشاريع المعتمدة')}</div></div><div class="kpi-icon" style="background:var(--success-bg);color:var(--success);"><i data-lucide="award"></i></div></div>
    </div>

    <div class="card">
      <div class="flex items-center justify-between mb-3">
        <h3>${trText('Mentor Evaluation Queue', 'قائمة تقييم المشاريع')}</h3>
        <button class="btn btn-primary btn-sm" onclick="setTab('reviewQueue')">${trText('Open Review Workspace ->', 'فتح مساحة المراجعة ->')}</button>
      </div>
      <p class="text-sm text-muted">${trText('As an approved Mentor, your rubric evaluation determines whether a student Final Project earns the Verified badge in their public Portfolio.', 'تقييمك عبر المعايير الـ 6 يحدد ما إذا كان مشروع الطالب سيحصل على شارة التوثيق في ملفه الشخصي.')}</p>
    </div>
  `;
}

function renderMentorReviewQueue() {
  const mine = state.projects.filter(p => p.assignedMentorEmail === state.currentUserEmail);
  return `
    <h2 class="mb-4">${t('reviewQueue')}</h2>
    ${mine.length === 0 ? `<div class="empty-state">${t('noData')}</div>` : `
      <div class="flex-col gap-3">
        ${mine.map(p => `
          <div class="card">
            <div class="flex items-center justify-between wrap gap-2 mb-2">
              <div>
                <h3>${escapeHtml(p.title)}</h3>
                <div class="text-xs text-muted">${trText('Student:', 'الطالب:')} <strong>${escapeHtml(p.studentName)}</strong> (${escapeHtml(p.studentEmail)}) • ${escapeHtml(p.track)}</div>
              </div>
              <div class="flex items-center gap-2">
                ${statusBadge(p.status)}
                ${p.totalScore !== null ? `<span class="badge badge-blue">${p.totalScore}%</span>` : ''}
                <button class="btn btn-primary btn-sm" onclick="openMentorRubricModal('${p.id}')">${trText('Open Evaluation Rubric', 'فتح نموذج التقييم')}</button>
              </div>
            </div>
            <p class="text-sm text-muted">${escapeHtml(p.description)}</p>
          </div>
        `).join('')}
      </div>
    `}
  `;
}

function openMentorRubricModal(projId) {
  const p = state.projects.find(x => x.id === projId);
  if (!p) return;
  const r = p.rubric || { html: 18, css: 17, responsive: 13, js: 17, quality: 13, requirements: 9 };
  openModal(`
    <h3 class="mb-1">${trText('Human Mentor Evaluation:', 'التقييم البشري للمشروع:')} ${escapeHtml(p.title)}</h3>
    <p class="text-xs text-muted mb-3">${trText('Student:', 'الطالب:')} ${escapeHtml(p.studentName)} • ${escapeHtml(p.track)}</p>

    <div class="card mb-3" style="background:var(--surface-2);box-shadow:none;">
      <p class="text-sm mb-2">${escapeHtml(p.description)}</p>
      <div class="flex gap-2 wrap">
        <a href="${escapeHtml(p.githubUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">GitHub Repo</a>
        <a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">${trText('Live Demo', 'معاينة حية')}</a>
      </div>
      ${p.screenshot ? `<img src="${p.screenshot}" alt="Project Screenshot" style="width:100%;max-height:180px;object-fit:cover;border-radius:8px;margin-top:0.75rem;" />` : ''}
    </div>

    <form onsubmit="submitMentorEvaluation(event, '${p.id}')">
      <div class="grid grid-3">
        <div class="form-group"><label class="form-label">HTML Structure (20%)</label><input type="number" min="0" max="20" id="rbHtml" class="form-control" value="${r.html || 18}" /></div>
        <div class="form-group"><label class="form-label">CSS &amp; Visual Design (20%)</label><input type="number" min="0" max="20" id="rbCss" class="form-control" value="${r.css || 17}" /></div>
        <div class="form-group"><label class="form-label">Responsive Design (15%)</label><input type="number" min="0" max="15" id="rbResp" class="form-control" value="${r.responsive || 13}" /></div>
        <div class="form-group"><label class="form-label">JavaScript Func. (20%)</label><input type="number" min="0" max="20" id="rbJs" class="form-control" value="${r.js || 17}" /></div>
        <div class="form-group"><label class="form-label">Code Quality (15%)</label><input type="number" min="0" max="15" id="rbQual" class="form-control" value="${r.quality || 13}" /></div>
        <div class="form-group"><label class="form-label">Requirements (10%)</label><input type="number" min="0" max="10" id="rbReq" class="form-control" value="${r.requirements || 9}" /></div>
      </div>

      <div class="form-group">
        <label class="form-label">${trText('Detailed Mentor Feedback', 'ملاحظات الموجه التفصيلية')}</label>
        <textarea required id="rbFeedback" class="form-control">${escapeHtml(p.mentorFeedback)}</textarea>
      </div>

      <div class="form-group">
        <label class="form-label">${trText('Decision', 'القرار النهائي')}</label>
        <select id="rbDecision" class="form-control">
          <option value="Approved">${trText('Approve Project (Verify in Student Portfolio)', 'اعتماد المشروع (توثيق في ملف الطالب)')}</option>
          <option value="Revision Required">${trText('Request Revisions', 'طلب تعديلات')}</option>
          <option value="Rejected">${trText('Reject Project', 'رفض المشروع')}</option>
        </select>
      </div>

      <div class="flex justify-between mt-3">
        <button type="button" class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
        <button type="submit" class="btn btn-primary">${trText('Submit Evaluation', 'إرسال التقييم')}</button>
      </div>
    </form>
  `, true);
}

function submitMentorEvaluation(e, projId) {
  e.preventDefault();
  const p = state.projects.find(x => x.id === projId);
  const rubric = {
    html: Number(document.getElementById('rbHtml').value),
    css: Number(document.getElementById('rbCss').value),
    responsive: Number(document.getElementById('rbResp').value),
    js: Number(document.getElementById('rbJs').value),
    quality: Number(document.getElementById('rbQual').value),
    requirements: Number(document.getElementById('rbReq').value)
  };
  const total = rubric.html + rubric.css + rubric.responsive + rubric.js + rubric.quality + rubric.requirements;
  const decision = document.getElementById('rbDecision').value;
  const feedback = document.getElementById('rbFeedback').value.trim();

  p.rubric = rubric;
  p.totalScore = total;
  p.status = decision;
  p.mentorFeedback = feedback;

  pushNotification('student', `Mentor evaluated "${p.title}": ${decision} (${total}%).`);
  addLog(`Mentor evaluated project "${p.title}" -> ${decision} (${total}%)`);
  saveState();
  closeModal();
  showToast(trText(`Evaluation submitted: ${decision} (${total}%)`, `تم حفظ التقييم: ${trStatus(decision)} (${total}%)`), 'success');
  render();
}

function renderMentorTaskReviews() {
  return `
    <h2 class="mb-4">${t('taskReviews')}</h2>
    ${state.taskSubmissions.length === 0 ? `<div class="empty-state">${t('noData')}</div>` : `
      <div class="flex-col gap-3">
        ${state.taskSubmissions.map(ts => `
          <div class="card">
            <div class="flex items-center justify-between mb-2">
              <div>
                <h4>${escapeHtml(ts.taskTitle)} (${escapeHtml(ts.moduleTitle)})</h4>
                <div class="text-xs text-muted">${trText('Student:', 'الطالب:')} ${escapeHtml(ts.studentName)} • ${ts.submittedAt}</div>
              </div>
              ${statusBadge(ts.status)}
            </div>
            <pre style="background:#0F172A;color:#E2E8F0;padding:0.7rem;border-radius:8px;font-size:0.8rem;overflow-x:auto;" class="mb-3" dir="ltr">${escapeHtml(ts.codeSnippet)}</pre>
            ${ts.status === 'Pending Review' ? `
              <div class="flex gap-2">
                <button class="btn btn-success btn-sm" onclick="gradeHumanTask('${ts.id}', 'Approved')">${trText('Approve Task', 'اعتماد المهمة')}</button>
                <button class="btn btn-warning btn-sm" onclick="gradeHumanTask('${ts.id}', 'Revision Required')">${trText('Request Revision', 'طلب تعديل')}</button>
              </div>
            ` : `<div class="text-xs text-muted">${trText('Feedback:', 'الملاحظة:')} ${escapeHtml(ts.feedback || 'Reviewed')}</div>`}
          </div>
        `).join('')}
      </div>
    `}
  `;
}

function gradeHumanTask(id, status) {
  const ts = state.taskSubmissions.find(x => x.id === id);
  ts.status = status;
  ts.score = status === 'Approved' ? 95 : 60;
  ts.feedback = status === 'Approved' ? 'Well-structured solution!' : 'Please refine and resubmit.';
  pushNotification('student', `Your task "${ts.taskTitle}" was marked ${status} by Mentor.`);
  saveState();
  showToast(trText(`Task marked ${status}`, `تم تحديث المهمة إلى ${trStatus(status)}`), 'success');
  render();
}

function renderAdminOverview() {
  const students = state.users.filter(u => u.role === 'student').length;
  const instructors = state.users.filter(u => u.role === 'instructor').length;
  const mentors = state.users.filter(u => u.role === 'mentor').length;
  const activeCourses = state.courses.filter(c => c.status === 'Published').length;
  const pendingCourses = state.courses.filter(c => c.status === 'Pending Approval').length;
  const pendingApps = state.instructorApps.filter(a => a.status === 'Pending').length + state.mentorApps.filter(a => a.status === 'Pending').length;

  return `
    <div class="grid grid-4 mb-4">
      <div class="kpi-card"><div><div class="kpi-value">${students}</div><div class="kpi-label">${trText('Total Students', 'إجمالي الطلاب')}</div></div><div class="kpi-icon" style="background:var(--accent-soft);color:var(--blue);"><i data-lucide="graduation-cap"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-value">${instructors} / ${mentors}</div><div class="kpi-label">${trText('Instructors / Mentors', 'المدربين / الموجهين')}</div></div><div class="kpi-icon" style="background:var(--purple-bg);color:var(--purple);"><i data-lucide="users"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-value">${activeCourses} (${pendingCourses})</div><div class="kpi-label">${trText('Active (Pending) Courses', 'الدورات النشطة (المعلقة)')}</div></div><div class="kpi-icon" style="background:var(--success-bg);color:var(--success);"><i data-lucide="book-open"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-value">${pendingApps} / ${state.projects.length}</div><div class="kpi-label">${trText('Pending Apps / Projects', 'طلبات معلقة / مشاريع')}</div></div><div class="kpi-icon" style="background:var(--warning-bg);color:var(--warning);"><i data-lucide="shield-alert"></i></div></div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <h3 class="mb-3">${trText('Platform Activity & Evaluations', 'إحصائيات المنصة')}</h3>
        <canvas id="adminActivityChart" height="190"></canvas>
      </div>
      <div class="card">
        <h3 class="mb-3">${trText('Recent System Activity Logs', 'سجل نشاط النظام')}</h3>
        <div class="flex-col gap-2" style="max-height:240px;overflow-y:auto;">
          ${state.logs.slice(0, 8).map(l => `
            <div style="padding:0.55rem 0.75rem;border:1px solid var(--border);border-radius:8px;font-size:0.82rem;">
              <div class="font-semibold">${escapeHtml(l.action)}</div>
              <div class="text-xs text-muted">${escapeHtml(l.actor)} • ${l.time}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderAdminUsers() {
  const filtered = state.users.filter(u => {
    const matchQ = u.name.toLowerCase().includes(userSearchQuery) || u.email.toLowerCase().includes(userSearchQuery);
    const matchR = userRoleFilter === 'all' || u.role === userRoleFilter;
    return matchQ && matchR;
  });

  return `
    <div class="flex items-center justify-between wrap gap-3 mb-4">
      <h2>${t('userMgmt')}</h2>
      <div class="flex gap-2 wrap">
        <input class="form-control" style="width:220px;" placeholder="${trText('Search name or email...', 'بحث بالاسم أو البريد...')}" value="${escapeHtml(userSearchQuery)}" oninput="userSearchQuery=this.value.toLowerCase();render();" />
        <select class="form-control" style="width:150px;" onchange="userRoleFilter=this.value;render();">
          <option value="all" ${userRoleFilter === 'all' ? 'selected' : ''}>${trText('All Roles', 'كل الأدوار')}</option>
          <option value="student" ${userRoleFilter === 'student' ? 'selected' : ''}>Student</option>
          <option value="instructor" ${userRoleFilter === 'instructor' ? 'selected' : ''}>Instructor</option>
          <option value="mentor" ${userRoleFilter === 'mentor' ? 'selected' : ''}>Mentor</option>
          <option value="admin" ${userRoleFilter === 'admin' ? 'selected' : ''}>Admin</option>
        </select>
      </div>
    </div>

    <div class="table-wrap">
      <table>
        <thead><tr><th>${trText('Name', 'الاسم')}</th><th>${trText('Email', 'البريد')}</th><th>${trText('Role', 'الدور')}</th><th>${trText('Status', 'الحالة')}</th><th>${trText('Joined', 'تاريخ الانضمام')}</th><th>${trText('Actions', 'إجراءات')}</th></tr></thead>
        <tbody>
          ${filtered.map(u => `
            <tr>
              <td class="font-bold">${escapeHtml(u.name)}</td>
              <td>${escapeHtml(u.email)}</td>
              <td><span class="badge badge-navy">${escapeHtml(u.role)}</span></td>
              <td>${statusBadge(u.status)}</td>
              <td class="text-xs text-muted">${u.joined}</td>
              <td>
                <div class="flex gap-1">
                  <button class="btn btn-outline btn-sm" onclick="viewUserProfileModal('${u.email}')">${trText('Profile', 'الملف')}</button>
                  ${u.email !== state.currentUserEmail ? `
                    <button class="btn btn-sm ${u.status === 'Active' ? 'btn-danger' : 'btn-success'}" onclick="toggleUserStatus('${u.email}')">
                      ${u.status === 'Active' ? trText('Suspend', 'إيقاف') : trText('Activate', 'تفعيل')}
                    </button>
                  ` : ''}
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function viewUserProfileModal(email) {
  const u = state.users.find(x => x.email === email);
  openModal(`
    <h3 class="mb-2">${escapeHtml(u.name)}</h3>
    <p class="text-sm text-muted mb-3">${escapeHtml(u.email)} • ${escapeHtml(u.role)} • ${escapeHtml(trStatus(u.status))}</p>
    <p class="text-sm mb-3"><strong>${trText('Headline:', 'الوصف:')}</strong> ${escapeHtml(u.headline || 'N/A')}</p>
    ${u.role === 'student' ? `<p class="text-sm"><strong>${trText('Modules Completed:', 'الوحدات المكتملة:')}</strong> ${state.studentProgress.completedModules.length} / ${state.frontendModules.length}</p>` : ''}
    <div class="flex justify-end mt-4"><button class="btn btn-primary btn-sm" onclick="closeModal()">${t('close')}</button></div>
  `);
}

function toggleUserStatus(email) {
  const u = state.users.find(x => x.email === email);
  const next = u.status === 'Active' ? 'Suspended' : 'Active';
  confirmAction(trText('Change Account Status', 'تغيير حالة الحساب'), `${u.name} -> ${trStatus(next)}?`, () => {
    u.status = next;
    addLog(`Admin set ${u.email} status to ${next}`);
    saveState();
    showToast(trText(`User ${next}`, `تم تحديث الحالة إلى ${trStatus(next)}`), 'success');
    render();
  });
}

function renderAdminApplications(type) {
  const isInst = type === 'instructor';
  const list = isInst ? state.instructorApps : state.mentorApps;
  return `
    <h2 class="mb-4">${isInst ? t('instructorApps') : t('mentorApps')}</h2>
    <div class="flex-col gap-3">
      ${list.map(app => `
        <div class="card">
          <div class="flex items-center justify-between wrap gap-2 mb-2">
            <div>
              <h3>${escapeHtml(app.name)}</h3>
              <div class="text-xs text-muted">${escapeHtml(app.email)} • ${escapeHtml(app.specialization)} • ${escapeHtml(app.experience)}</div>
            </div>
            ${statusBadge(app.status)}
          </div>
          <div class="text-xs mb-2"><strong>${trText('Qualifications:', 'المؤهلات:')}</strong> ${escapeHtml(app.qualifications)} • <a href="${escapeHtml(app.portfolioUrl)}" target="_blank" rel="noopener">Portfolio</a> ${app.cvUrl ? `• <a href="${escapeHtml(app.cvUrl)}" target="_blank" rel="noopener">CV</a>` : ''}</div>
          <p class="text-sm text-muted mb-3">${escapeHtml(app.intro || app.previousProjects || '')}</p>
          <div class="flex gap-2 wrap items-center">
            <button class="btn btn-success btn-sm" onclick="updateAppStatus('${type}', '${app.id}', 'Approved')">${trText('Approve', 'اعتماد')}</button>
            <button class="btn btn-outline btn-sm" onclick="updateAppStatus('${type}', '${app.id}', 'Interview Scheduled')">${trText('Schedule Interview', 'تحديد مقابلة')}</button>
            <button class="btn btn-danger btn-sm" onclick="updateAppStatus('${type}', '${app.id}', 'Rejected')">${trText('Reject', 'رفض')}</button>
            <button class="btn btn-ghost btn-sm" onclick="editAppNotes('${type}', '${app.id}')">${trText('Internal Notes', 'ملاحظات داخلية')}</button>
          </div>
          ${app.internalNotes ? `<div class="text-xs mt-2 text-muted"><strong>${trText('Admin Notes:', 'ملاحظات الإدارة:')}</strong> ${escapeHtml(app.internalNotes)}</div>` : ''}
        </div>
      `).join('')}
    </div>
  `;
}

function updateAppStatus(type, id, status) {
  const list = type === 'instructor' ? state.instructorApps : state.mentorApps;
  const app = list.find(a => a.id === id);
  app.status = status;
  if (status === 'Approved' && !state.users.some(u => u.email === app.email)) {
    state.users.push({
      email: app.email,
      name: app.name,
      role: type,
      status: 'Active',
      joined: new Date().toISOString().slice(0, 10),
      headline: app.specialization,
      approved: true
    });
  }
  addLog(`Admin marked ${type} application (${app.name}) as ${status}`);
  saveState();
  showToast(trText(`Application marked ${status}`, `تم تحديث الطلب إلى ${trStatus(status)}`), 'success');
  render();
}

function editAppNotes(type, id) {
  const list = type === 'instructor' ? state.instructorApps : state.mentorApps;
  const app = list.find(a => a.id === id);
  openModal(`
    <h3 class="mb-2">${trText('Internal Admin Notes', 'ملاحظات الإدارة الداخلية')} — ${escapeHtml(app.name)}</h3>
    <textarea id="appNotesTxt" class="form-control mb-3">${escapeHtml(app.internalNotes || '')}</textarea>
    <div class="flex justify-between">
      <button class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
      <button class="btn btn-primary" onclick="saveAppNotes('${type}', '${id}')">${t('save')}</button>
    </div>
  `);
}

function saveAppNotes(type, id) {
  const list = type === 'instructor' ? state.instructorApps : state.mentorApps;
  list.find(a => a.id === id).internalNotes = document.getElementById('appNotesTxt').value.trim();
  saveState();
  closeModal();
  showToast(trText('Notes saved.', 'تم حفظ الملاحظات.'), 'success');
  render();
}

function renderAdminCourseApproval() {
  return `
    <h2 class="mb-4">${t('courseApproval')}</h2>
    <div class="flex-col gap-3">
      ${state.courses.map(c => `
        <div class="card">
          <div class="flex items-center justify-between wrap gap-2 mb-2">
            <div>
              <h3>${escapeHtml(c.title)}</h3>
              <div class="text-xs text-muted">${trText('Instructor:', 'المدرب:')} ${escapeHtml(c.instructorEmail)} • ${escapeHtml(c.track)} (${escapeHtml(trStatus(c.level))}) • ${c.lessons.length} ${trText('Lessons', 'دروس')}</div>
            </div>
            ${statusBadge(c.status)}
          </div>
          <p class="text-sm text-muted mb-3">${escapeHtml(c.description)}</p>
          <div class="flex gap-2 wrap">
            <button class="btn btn-outline btn-sm" onclick="previewCourseAdmin('${c.id}')">${trText('Preview Lessons', 'معاينة الدروس')}</button>
            <button class="btn btn-success btn-sm" onclick="setCourseStatus('${c.id}', 'Published')">${trText('Approve & Publish', 'اعتماد ونشر')}</button>
            <button class="btn btn-danger btn-sm" onclick="rejectCourseWithFeedback('${c.id}')">${trText('Reject with Feedback', 'رفض مع ملاحظة')}</button>
            <button class="btn btn-outline btn-sm" onclick="setCourseStatus('${c.id}', 'Archived')">${trText('Archive', 'أرشفة')}</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function previewCourseAdmin(id) {
  const c = state.courses.find(x => x.id === id);
  openModal(`
    <h3 class="mb-2">${escapeHtml(c.title)}</h3>
    <p class="text-sm text-muted mb-3"><strong>${trText('Objectives:', 'الأهداف:')}</strong> ${escapeHtml(c.objectives)}</p>
    <div class="flex-col gap-2">
      ${c.lessons.map((l, i) => `
        <div style="padding:0.7rem;border:1px solid var(--border);border-radius:8px;">
          <div class="font-bold text-sm">${i + 1}. ${escapeHtml(l.title)}</div>
          <div class="text-xs text-muted">${escapeHtml(l.explanation)}</div>
          <div class="text-xs mt-1">${trText('Task:', 'المهمة:')} ${escapeHtml(l.taskTitle)} (${escapeHtml(l.evalType)})</div>
        </div>
      `).join('')}
    </div>
  `);
}

function setCourseStatus(id, status) {
  const c = state.courses.find(x => x.id === id);
  c.status = status;
  if (status === 'Published') c.feedback = 'Approved and published to catalog.';
  pushNotification('instructor', `Your course "${c.title}" is now ${status}.`);
  addLog(`Admin set course "${c.title}" to ${status}`);
  saveState();
  showToast(trText(`Course ${status}! Now live for Students.`, `تم تحديث الدورة إلى ${trStatus(status)}!`), 'success');
  render();
}

function rejectCourseWithFeedback(id) {
  openModal(`
    <h3 class="mb-2">${trText('Reject Course with Feedback', 'رفض الدورة مع ذكر السبب')}</h3>
    <textarea id="rejCrsFb" class="form-control mb-3"></textarea>
    <div class="flex justify-between">
      <button class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
      <button class="btn btn-danger" onclick="confirmRejectCourse('${id}')">${trText('Reject Course', 'رفض الدورة')}</button>
    </div>
  `);
}

function confirmRejectCourse(id) {
  const c = state.courses.find(x => x.id === id);
  c.status = 'Rejected';
  c.feedback = document.getElementById('rejCrsFb').value.trim() || 'Needs more detailed lessons.';
  pushNotification('instructor', `Course "${c.title}" rejected: ${c.feedback}`);
  saveState();
  closeModal();
  showToast(trText('Course rejected with feedback.', 'تم رفض الدورة.'), 'warning');
  render();
}

function renderAdminRoadmapMgmt() {
  return `
    <h2 class="mb-4">${t('roadmapMgmt')}</h2>
    <div class="grid grid-2">
      <div class="card">
        <h3 class="mb-3">${trText('Foundational Subjects (Required / Recommended / Optional)', 'المواد التأسيسية (إجباري / موصى به / اختياري)')}</h3>
        <div class="flex-col gap-2">
          ${state.fundamentals.map(f => `
            <div class="flex items-center justify-between" style="padding:0.6rem;border:1px solid var(--border);border-radius:8px;">
              <span class="font-semibold text-sm">${escapeHtml(trText(f.name, f.nameAr))}</span>
              <select class="form-control" style="width:145px;" onchange="updateFundamentalStatus('${f.id}', this.value)">
                <option value="Required" ${f.status === 'Required' ? 'selected' : ''}>${trStatus('Required')}</option>
                <option value="Recommended" ${f.status === 'Recommended' ? 'selected' : ''}>${trStatus('Recommended')}</option>
                <option value="Optional" ${f.status === 'Optional' ? 'selected' : ''}>${trStatus('Optional')}</option>
              </select>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="card">
        <h3 class="mb-3">${trText('Frontend Roadmap Modules', 'وحدات مسار Frontend')} (${state.frontendModules.length})</h3>
        <div class="flex-col gap-2" style="max-height:420px;overflow-y:auto;">
          ${state.frontendModules.map(m => `
            <div style="padding:0.65rem;border:1px solid var(--border);border-radius:8px;">
              <div class="flex justify-between">
                <span class="font-bold text-sm">${escapeHtml(m.title)}</span>
                <span class="badge badge-blue">${escapeHtml(trStatus(m.level))}</span>
              </div>
              <div class="text-xs text-muted">${trText('Prerequisites:', 'المتطلبات:')} ${m.prerequisites.length ? m.prerequisites.join(', ') : trText('None', 'لا يوجد')}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function updateFundamentalStatus(id, val) {
  const f = state.fundamentals.find(x => x.id === id);
  f.status = val;
  addLog(`Admin changed ${f.name} to ${val}`);
  saveState();
  showToast(trText(`${f.name} updated to ${val}`, `تم تحديث ${f.nameAr} إلى ${trStatus(val)}`), 'success');
}

function renderAdminProjectMgmt() {
  const mentors = state.users.filter(u => u.role === 'mentor' && u.status === 'Active');
  return `
    <h2 class="mb-4">${t('projectMgmt')}</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>${trText('Project', 'المشروع')}</th><th>${trText('Student', 'الطالب')}</th><th>${trText('Status', 'الحالة')}</th><th>${trText('Score', 'الدرجة')}</th><th>${trText('Assigned Mentor', 'الموجه المعين')}</th><th>${trText('Actions', 'إجراءات')}</th></tr></thead>
        <tbody>
          ${state.projects.map(p => `
            <tr>
              <td class="font-bold">${escapeHtml(p.title)}</td>
              <td>${escapeHtml(p.studentName)}</td>
              <td>${statusBadge(p.status)}</td>
              <td>${p.totalScore !== null ? p.totalScore + '%' : '—'}</td>
              <td>
                <select class="form-control" style="width:190px;" onchange="assignProjectMentor('${p.id}', this.value)">
                  ${mentors.map(m => `<option value="${m.email}" ${p.assignedMentorEmail === m.email ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}
                </select>
              </td>
              <td>
                <button class="btn btn-outline btn-sm" onclick="showToast('${escapeHtml(p.mentorFeedback || 'None yet')}', 'info')">${trText('View Feedback', 'عرض الملاحظات')}</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function assignProjectMentor(projId, mentorEmail) {
  const p = state.projects.find(x => x.id === projId);
  p.assignedMentorEmail = mentorEmail;
  pushNotification('mentor', `Project "${p.title}" assigned to you.`);
  addLog(`Admin assigned "${p.title}" to ${mentorEmail}`);
  saveState();
  showToast(trText('Mentor assigned!', 'تم تعيين الموجه!'), 'success');
}

function renderAdminSettings() {
  return `
    <h2 class="mb-4">${t('settings')}</h2>
    <div class="grid grid-2">
      <div class="card">
        <h3 class="mb-3">${trText('Platform Rules & Announcement', 'إعدادات المنصة والإعلان العام')}</h3>
        <div class="form-group">
          <label class="form-label">${trText('Global Announcement Banner', 'شريط الإعلان العام')}</label>
          <input id="setAnnounce" class="form-control" value="${escapeHtml(state.announcement)}" />
        </div>
        <div class="form-group">
          <label class="form-label">${trText('Default Passing Score (%)', 'نسبة النجاح الافتراضية (%)')}</label>
          <input type="number" id="setPass" class="form-control" value="${state.settings.passingScore}" />
        </div>
        <button class="btn btn-primary btn-sm" onclick="saveAdminSettings()">${trText('Save Settings', 'حفظ الإعدادات')}</button>
      </div>
      <div class="card">
        <h3 class="mb-3">${trText('Course Categories', 'تصنيفات الدورات')}</h3>
        <div class="flex gap-2 wrap mb-3">
          ${state.settings.categories.map(cat => `<span class="badge badge-blue">${escapeHtml(cat)}</span>`).join('')}
        </div>
        <button class="btn btn-danger btn-sm" onclick="resetDemoData()">${t('resetDemo')}</button>
      </div>
    </div>
  `;
}

function saveAdminSettings() {
  state.announcement = document.getElementById('setAnnounce').value.trim();
  state.settings.passingScore = Number(document.getElementById('setPass').value);
  addLog('Admin updated platform settings');
  saveState();
  showToast(trText('Settings saved!', 'تم حفظ الإعدادات!'), 'success');
  render();
}

function renderCommunityView() {
  const user = getCurrentUser();
  const posts = state.communityPosts.filter(p => commFilter === 'All' || p.track === commFilter);
  return `
    <div class="flex items-center justify-between wrap gap-3 mb-4">
      <div>
        <h2>${t('community')}</h2>
        <p class="text-sm text-muted">${trText('Discuss concepts, ask questions, and share project milestones.', 'ناقش المفاهيم، اطرح الأسئلة، وشارك إنجازات مشاريعك.')}</p>
      </div>
      <div class="flex gap-2">
        <select class="form-control" style="width:190px;" onchange="commFilter=this.value;render();">
          <option value="All">${trText('All Tracks', 'كل المسارات')}</option>
          ${state.tracks.map(tr => `<option value="${escapeHtml(tr.name)}" ${commFilter === tr.name ? 'selected' : ''}>${escapeHtml(trText(tr.name, tr.nameAr))}</option>`).join('')}
        </select>
        <button class="btn btn-primary btn-sm" onclick="openNewPostModal()">+ ${trText('New Post', 'منشور جديد')}</button>
      </div>
    </div>

    <div class="flex-col gap-3">
      ${posts.map(p => {
        const liked = p.likes.includes(user.email);
        return `
          <div class="card">
            <div class="flex items-center justify-between mb-2">
              <div class="flex items-center gap-2 wrap">
                <span class="badge badge-blue">${escapeHtml(p.type)}</span>
                <span class="badge badge-navy">${escapeHtml(p.track)}</span>
                <span class="text-xs text-muted"><strong>${escapeHtml(p.authorName)}</strong> • ${p.date}</span>
              </div>
              ${user.role === 'admin' ? `<button class="btn btn-danger btn-sm" onclick="deleteCommunityPost('${p.id}')">${trText('Remove', 'حذف')}</button>` : ''}
            </div>
            <h4 class="mb-1">${escapeHtml(p.title)}</h4>
            <p class="text-sm text-muted mb-3">${escapeHtml(p.body)}</p>
            <div class="flex items-center gap-3 mb-3">
              <button class="btn btn-outline btn-sm" onclick="togglePostLike('${p.id}')">
                <i data-lucide="thumbs-up" style="width:14px;height:14px;color:${liked ? 'var(--blue)' : 'currentColor'};"></i> ${p.likes.length}
              </button>
              <span class="text-xs text-muted">${p.comments.length} ${trText('comment(s)', 'تعليق')}</span>
            </div>
            ${p.comments.length ? `
              <div class="flex-col gap-1 mb-2" style="padding-inline-start:0.8rem;border-inline-start:2px solid var(--border);">
                ${p.comments.map(c => `<div class="text-xs"><strong>${escapeHtml(c.author)}:</strong> ${escapeHtml(c.text)}</div>`).join('')}
              </div>
            ` : ''}
            <div class="flex gap-2">
              <input id="cmt-${p.id}" class="form-control" placeholder="${trText('Write a comment...', 'اكتب تعليقاً...')}" />
              <button class="btn btn-outline btn-sm" onclick="addPostComment('${p.id}')">${trText('Reply', 'رد')}</button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function openNewPostModal() {
  openModal(`
    <h3 class="mb-3">${trText('Create Community Post', 'إنشاء منشور جديد')}</h3>
    <form onsubmit="submitCommunityPost(event)">
      <div class="grid grid-2">
        <div class="form-group"><label class="form-label">${trText('Type', 'النوع')}</label><select id="npType" class="form-control"><option>Question</option><option>Discussion</option><option>Project Share</option></select></div>
        <div class="form-group"><label class="form-label">${trText('Track', 'المسار')}</label><select id="npTrack" class="form-control">${state.tracks.map(tr => `<option value="${escapeHtml(tr.name)}">${escapeHtml(trText(tr.name, tr.nameAr))}</option>`).join('')}</select></div>
      </div>
      <div class="form-group"><label class="form-label">${trText('Title', 'العنوان')}</label><input required id="npTitle" class="form-control" /></div>
      <div class="form-group"><label class="form-label">${trText('Body', 'المحتوى')}</label><textarea required id="npBody" class="form-control"></textarea></div>
      <div class="flex justify-between">
        <button type="button" class="btn btn-outline" onclick="closeModal()">${t('cancel')}</button>
        <button type="submit" class="btn btn-primary">${trText('Publish Post', 'نشر')}</button>
      </div>
    </form>
  `);
}

function submitCommunityPost(e) {
  e.preventDefault();
  const user = getCurrentUser();
  state.communityPosts.unshift({
    id: 'post-' + Date.now(),
    authorEmail: user.email,
    authorName: user.name,
    track: document.getElementById('npTrack').value,
    type: document.getElementById('npType').value,
    title: document.getElementById('npTitle').value.trim(),
    body: document.getElementById('npBody').value.trim(),
    likes: [],
    comments: [],
    date: new Date().toISOString().slice(0, 10)
  });
  saveState();
  closeModal();
  showToast(trText('Post published!', 'تم نشر المنشور!'), 'success');
  render();
}

function togglePostLike(id) {
  const user = getCurrentUser();
  const post = state.communityPosts.find(p => p.id === id);
  if (post.likes.includes(user.email)) post.likes = post.likes.filter(e => e !== user.email);
  else post.likes.push(user.email);
  saveState();
  render();
}

function addPostComment(id) {
  const inp = document.getElementById('cmt-' + id);
  if (!inp || !inp.value.trim()) return;
  const post = state.communityPosts.find(p => p.id === id);
  post.comments.push({ author: getCurrentUser().name, text: inp.value.trim() });
  saveState();
  render();
}

function deleteCommunityPost(id) {
  confirmAction(trText('Delete Post', 'حذف المنشور'), trText('Remove this post from the community?', 'هل تريد حذف هذا المنشور؟'), () => {
    state.communityPosts = state.communityPosts.filter(p => p.id !== id);
    addLog('Admin moderated community post');
    saveState();
    showToast(trText('Post removed.', 'تم حذف المنشور.'), 'info');
    render();
  });
}

// ============================================================================
// MAIN ROUTER & RENDERER
// ============================================================================
function renderActiveTabContent(role) {
  const tab = state.activeTab;
  if (tab === 'community') return renderCommunityView();

  if (role === 'student') {
    switch (tab) {
      case 'fundamentals': return renderFundamentalsView();
      case 'careerExplore': return renderCareerExploration();
      case 'aiDiscovery': return renderAiDiscoveryView();
      case 'placementTest': return renderPlacementTestView();
      case 'roadmap': return renderRoadmapView();
      case 'workspace': return renderWorkspaceView();
      case 'finalProject': return renderFinalProjectView();
      case 'portfolio': return renderPortfolioView();
      case 'careers': return renderCareerConnectionView();
      default: return renderStudentOverview();
    }
  }
  if (role === 'instructor') {
    switch (tab) {
      case 'myCourses': return renderInstructorCourses();
      case 'studentMonitor': return renderInstructorStudentMonitor();
      default: return renderInstructorOverview();
    }
  }
  if (role === 'mentor') {
    switch (tab) {
      case 'reviewQueue': return renderMentorReviewQueue();
      case 'taskReviews': return renderMentorTaskReviews();
      default: return renderMentorOverview();
    }
  }
  if (role === 'admin') {
    switch (tab) {
      case 'userMgmt': return renderAdminUsers();
      case 'instructorApps': return renderAdminApplications('instructor');
      case 'mentorApps': return renderAdminApplications('mentor');
      case 'courseApproval': return renderAdminCourseApproval();
      case 'roadmapMgmt': return renderAdminRoadmapMgmt();
      case 'projectMgmt': return renderAdminProjectMgmt();
      case 'settings': return renderAdminSettings();
      default: return renderAdminOverview();
    }
  }
  return '';
}

function renderChartsAfterMount() {
  activeCharts.forEach(c => c.destroy());
  activeCharts = [];
  const canvas = document.getElementById('adminActivityChart');
  if (canvas && window.Chart) {
    activeCharts.push(new Chart(canvas, {
      type: 'bar',
      data: {
        labels: [trText('Students', 'الطلاب'), trText('Instructors', 'المدربون'), trText('Mentors', 'الموجهون'), trText('Courses', 'الدورات'), trText('Projects', 'المشاريع')],
        datasets: [{
          label: 'Platform Metrics',
          data: [
            state.users.filter(u => u.role === 'student').length,
            state.users.filter(u => u.role === 'instructor').length,
            state.users.filter(u => u.role === 'mentor').length,
            state.courses.length,
            state.projects.length
          ],
          backgroundColor: ['#2563EB', '#7C3AED', '#16A34A', '#F59E0B', '#14213D'],
          borderRadius: 8
        }]
      },
      options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
    }));
  }
}

function render() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';

  const app = document.getElementById('app');
  const user = getCurrentUser();

  if (!user) {
    app.innerHTML = renderLoginView();
    if (window.lucide) lucide.createIcons();
    return;
  }

  const navItems = getNavItems(user.role);
  const unreadNotifs = state.notifications.filter(n => n.role === user.role && !n.read).length;

  app.innerHTML = `
    <div class="app-shell">
      <div id="sidebarBackdrop" class="sidebar-backdrop" onclick="closeMobileSidebar()"></div>
      <aside id="sidebarEl" class="sidebar">
        <div class="sidebar-brand">
          <div class="brand-logo">AT</div>
          <div>
            <div class="font-bold text-sm" style="color:#fff;">${t('appTitle')}</div>
            <div class="text-xs" style="color:#93C5FD;">${escapeHtml(user.role.toUpperCase())} PORTAL</div>
          </div>
        </div>

        <nav class="sidebar-nav">
          ${navItems.map(item => {
            if (item.section) return `<div class="nav-section-title">${escapeHtml(item.section)}</div>`;
            return `
              <button class="nav-item ${state.activeTab === item.id ? 'active' : ''}" onclick="setTab('${item.id}')">
                <i data-lucide="${item.icon}" style="width:17px;height:17px;"></i>
                <span>${escapeHtml(item.label)}</span>
                ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
              </button>
            `;
          }).join('')}
        </nav>

        <div class="sidebar-footer">
          <div class="flex items-center gap-2 mb-3">
            <div class="avatar">${escapeHtml(user.name.slice(0, 2).toUpperCase())}</div>
            <div style="min-width:0;">
              <div class="text-sm font-bold" style="color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(user.name)}</div>
              <div class="text-xs" style="color:#94A3B8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(user.email)}</div>
            </div>
          </div>
          <div class="flex gap-2">
            <button class="btn btn-outline btn-sm w-full" style="background:rgba(255,255,255,0.08);color:#fff;border-color:rgba(255,255,255,0.18);" onclick="logout()">
              <i data-lucide="log-out" style="width:14px;height:14px;"></i> ${t('logout')}
            </button>
          </div>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="flex items-center gap-2">
            <button class="btn btn-outline btn-sm mobile-menu-btn" onclick="toggleMobileSidebar()">
              <i data-lucide="menu" style="width:18px;height:18px;"></i>
            </button>
            <span class="text-xs text-muted hidden-mobile">${escapeHtml(state.announcement)}</span>
          </div>
          <div class="flex items-center gap-2">
            <button class="btn btn-outline btn-sm" onclick="toggleLanguage()">
              <i data-lucide="globe" style="width:15px;height:15px;"></i> ${t('language')}
            </button>
            <button class="btn btn-outline btn-sm" onclick="openNotificationsModal()">
              <i data-lucide="bell" style="width:15px;height:15px;"></i>
              ${unreadNotifs ? `<span class="badge badge-danger">${unreadNotifs}</span>` : ''}
            </button>
            <button class="btn btn-ghost btn-sm" onclick="resetDemoData()" title="${t('resetDemo')}">
              <i data-lucide="rotate-ccw" style="width:15px;height:15px;"></i>
            </button>
          </div>
        </header>

        <main class="content-container">
          ${renderActiveTabContent(user.role)}
        </main>
      </div>
    </div>
  `;

  if (window.lucide) lucide.createIcons();
  renderChartsAfterMount();
}

render();
