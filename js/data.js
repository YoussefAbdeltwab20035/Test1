/* ============================================================================
   SMART EDUCATION PLATFORM — DATA STORE & FULL BILINGUAL I18N (EN / AR)
   ============================================================================ */

const STORAGE_KEY = 'SEP_STATE_V2';

const I18N = {
  en: {
    appTitle: 'Academic Track Recommendation System',
    appSubtitle: 'Competency-Based Learning & Verified Portfolios',
    prototypeNotice: 'Prototype Simulation (LocalStorage) — Automated, AI-Assisted & Human Mentor Evaluations are clearly separated.',
    loginTitle: 'Demo Role Selector & Sign In',
    loginSub: 'Switch between the four platform roles instantly for live demonstration.',
    signInBtn: 'Enter Dashboard',
    registerStudent: 'Register New Student',
    applyInstructor: 'Apply as Instructor',
    applyMentor: 'Apply as Mentor',
    logout: 'Logout',
    language: 'عربي',
    resetDemo: 'Reset Demo Data',
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    overview: 'Overview',
    fundamentals: 'Fundamentals Assessment',
    careerExplore: 'Career Exploration',
    aiDiscovery: 'AI Career Assistant',
    placementTest: 'Placement Test',
    roadmap: 'Interactive Roadmap',
    workspace: 'Lesson Workspace',
    finalProject: 'Final Project',
    portfolio: 'Student Portfolio',
    community: 'Community',
    careers: 'Career Connection',
    myCourses: 'Course Management',
    studentMonitor: 'Student Monitoring',
    reviewQueue: 'Project Review Queue',
    taskReviews: 'Human Task Reviews',
    userMgmt: 'User Management',
    instructorApps: 'Instructor Applications',
    mentorApps: 'Mentor Applications',
    courseApproval: 'Course Approval',
    roadmapMgmt: 'Roadmap Management',
    projectMgmt: 'Project & Dispute Mgmt',
    settings: 'Platform Settings',
    roleAdmin: 'Admin',
    roleStudent: 'Student',
    roleInstructor: 'Instructor',
    roleMentor: 'Mentor',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    noData: 'No records found.',
    // Sections & Labels
    journeyBanner: 'Student Journey: 1. Fundamentals -> 2. AI Career Discovery -> 3. Placement -> 4. Interactive Roadmap -> 5. Final Project -> 6. Verified Portfolio',
    feModules: 'Frontend Modules',
    lessonsDone: 'Lessons Completed',
    verifiedProjects: 'Verified Projects',
    trackCompletion: 'Track Completion',
    nextStepTitle: 'Your Next Recommended Step',
    nextStepSub: 'Follow the guided competency path to build verified proof of your skills.',
    evalPhilosophy: '3-Tier Assessment Philosophy',
    evalPhilosophySub: 'How Smart Education evaluates your competence without relying on a single metric:',
    publishedCatalog: 'Published Instructor Courses',
    publishedCatalogSub: 'Courses created by approved instructors and published by Admin. Enroll to add them to your learning.',
    enrollBtn: 'Enroll in Course',
    enrolledBadge: 'Enrolled',
    chatTitle: 'Interactive Career Discovery Chatbot',
    chatRestart: 'Restart Chat',
    chatRecsTitle: 'Live Track Recommendations',
    chatRecsSub: 'Demo Rule-Based AI Simulation — You are always free to choose ANY track.',
    chatEmpty: 'Answer the questions or ask about any field (e.g. Frontend vs Backend, Cybersecurity) to see live recommendations.',
    chatInputPh: 'Ask about any career field or type your answer...',
    sendBtn: 'Send',
    roadmapSub: 'Click any module node to inspect objectives, prerequisites, and launch the Coding Workspace. Complete HTML, CSS & JS to unlock the Final Project.',
    nodeInspector: 'Module Inspector',
    launchWorkspace: 'Launch in Coding Workspace',
    quickComplete: 'Mark Module Completed',
    compareTracks: 'Compare All Tracks',
    watchVideo: 'Watch Intro Video',
    selectTrack: 'Select This Track',
    selectedBadge: 'Selected'
  },
  ar: {
    appTitle: 'نظام التوصية بالمسار الأكاديمي',
    appSubtitle: 'التعلم القائم على المهارات وملفات الأعمال الموثقة',
    prototypeNotice: 'نموذج أولي تفاعلي (LocalStorage) — التقييم الآلي والمساعد الذكي وتقييم الموجه البشري مفصولة بوضوح.',
    loginTitle: 'بوابة الدخول واختيار الدور التجريبي',
    loginSub: 'تنقل بين الأدوار الأربعة فوراً لاستعراض رحلة المنصة بالكامل.',
    signInBtn: 'دخول للوحة التحكم',
    registerStudent: 'تسجيل طالب جديد',
    applyInstructor: 'التقديم كمدرب',
    applyMentor: 'التقديم كموجه (Mentor)',
    logout: 'تسجيل الخروج',
    language: 'English',
    resetDemo: 'إعادة ضبط البيانات',
    notifications: 'الإشعارات',
    markAllRead: 'تحديد الكل كمقروء',
    overview: 'نظرة عامة',
    fundamentals: 'تقييم الأساسيات',
    careerExplore: 'استكشاف المسارات',
    aiDiscovery: 'مساعد المسار الذكي',
    placementTest: 'اختبار تحديد المستوى',
    roadmap: 'خارطة التعلم التفاعلية',
    workspace: 'بيئة الدرس والبرمجة',
    finalProject: 'المشروع النهائي',
    portfolio: 'ملف الطالب الموثق',
    community: 'المجتمع التعليمي',
    careers: 'فرص العمل والتوظيف',
    myCourses: 'إدارة الدورات',
    studentMonitor: 'متابعة الطلاب',
    reviewQueue: 'مراجعة المشاريع',
    taskReviews: 'تقييم المهام البشرية',
    userMgmt: 'إدارة المستخدمين',
    instructorApps: 'طلبات المدربين',
    mentorApps: 'طلبات الموجهين',
    courseApproval: 'اعتماد الدورات',
    roadmapMgmt: 'إدارة خارطة التعلم',
    projectMgmt: 'إدارة المشاريع والنزاعات',
    settings: 'إعدادات المنصة',
    roleAdmin: 'مدير النظام',
    roleStudent: 'طالب',
    roleInstructor: 'مدرب',
    roleMentor: 'موجه تقني',
    save: 'حفظ',
    cancel: 'إلغاء',
    close: 'إغلاق',
    noData: 'لا توجد بيانات حالياً.',
    journeyBanner: 'رحلة الطالب: ١. الأساسيات -> ٢. اكتشاف المسار -> ٣. تحديد المستوى -> ٤. الخارطة التفاعلية -> ٥. المشروع النهائي -> ٦. الملف الموثق',
    feModules: 'وحدات مسار Frontend',
    lessonsDone: 'الدروس المكتملة',
    verifiedProjects: 'المشاريع الموثقة',
    trackCompletion: 'نسبة إنجاز المسار',
    nextStepTitle: 'خطوتك القادمة الموصى بها',
    nextStepSub: 'اتبع المسار العملي لبناء دليل موثق على مهاراتك.',
    evalPhilosophy: 'نظام التقييم الثلاثي بالمنصة',
    evalPhilosophySub: 'كيف تقيس المنصة كفاءتك بموضوعية دون الاعتماد على مقياس واحد:',
    publishedCatalog: 'الدورات المنشورة من المدربين',
    publishedCatalogSub: 'دورات أنشأها مدربون معتمدون وتم نشرها بواسطة الإدارة. يمكنك التسجيل فيها مباشرة.',
    enrollBtn: 'سجل في الدورة',
    enrolledBadge: 'مسجل بالفعل',
    chatTitle: 'مساعد اكتشاف المسار التفاعلي',
    chatRestart: 'بدء محادثة جديدة',
    chatRecsTitle: 'ترشيحات المسارات المناسبة لك',
    chatRecsSub: 'محاكاة ذكاء اصطناعي تجريبية — يمكنك دائماً اختيار أي مسار تفضله بحرية.',
    chatEmpty: 'أجب على الأسئلة أو اسألني عن أي مجال (مثل: الفرق بين Frontend و Backend، أو الأمن السيبراني) لعرض الترشيحات.',
    chatInputPh: 'اسأل عن أي مجال أو اكتب إجابتك هنا...',
    sendBtn: 'إرسال',
    roadmapSub: 'اضغط على أي وحدة في الخارطة لعرض أهدافها ومتطلباتها أو فتح بيئة البرمجة. أكمل HTML و CSS و JS لفتح المشروع النهائي.',
    nodeInspector: 'تفاصيل الوحدة المختارة',
    launchWorkspace: 'فتح في بيئة البرمجة',
    quickComplete: 'تحديد الوحدة كمكتملة',
    compareTracks: 'مقارنة جميع المسارات',
    watchVideo: 'مشاهدة الفيديو التعريفي',
    selectTrack: 'اختيار هذا المسار',
    selectedBadge: 'المسار المختار'
  }
};

const STATUS_AR = {
  'Approved': 'معتمد',
  'Published': 'منشور',
  'Active': 'نشط',
  'Completed': 'مكتمل',
  'Pending': 'قيد الانتظار',
  'Pending Approval': 'بانتظار الاعتماد',
  'Pending Review': 'بانتظار المراجعة',
  'Under Review': 'قيد المراجعة',
  'Interview Scheduled': 'تم تحديد مقابلة',
  'Revision Required': 'يتطلب تعديلاً',
  'Rejected': 'مرفوض',
  'Suspended': 'موقوف',
  'Draft': 'مسودة',
  'Submitted': 'مُرسل',
  'Archived': 'مؤرشف',
  'Required': 'إجباري',
  'Recommended': 'موصى به',
  'Optional': 'اختياري',
  'Beginner': 'مبتدئ',
  'Intermediate': 'متوسط',
  'Advanced': 'متقدم'
};

const CHAT_QUESTIONS = [
  {
    key: 'activity',
    qEn: '1/6: What kind of daily work sounds most exciting to you?',
    qAr: '١/٦: ما نوع العمل اليومي الذي تشعر أنه ممتع أكثر بالنسبة لك؟',
    optsEn: [
      'Designing interactive websites & visual user interfaces',
      'Building server logic, APIs, and managing databases',
      'Testing systems for security flaws & defending networks',
      'Analyzing numbers, charts, and discovering business insights'
    ],
    optsAr: [
      'تصميم وبناء واجهات المواقع التفاعلية التي يراها المستخدم',
      'بناء منطق الخوادم (Servers) وقواعد البيانات والـ APIs',
      'فحص الأنظمة واكتشاف الثغرات وحماية الشبكات',
      'تحليل البيانات والأرقام وبناء لوحات التقارير والرسوم البيانية'
    ]
  },
  {
    key: 'pref',
    qEn: '2/6: Do you prefer seeing instant visual results or working behind the scenes?',
    qAr: '٢/٦: هل تفضل رؤية نتائج بصرية فورية أم العمل خلف الكواليس؟',
    optsEn: [
      'Instant visual results combined with clean code',
      'Pure visual design, user research & Figma prototypes',
      'Behind-the-scenes architecture, servers & logic',
      'Investigating logs, networks & security tools'
    ],
    optsAr: [
      'رؤية نتائج بصرية فورية مع كتابة كود برمجي منظم',
      'التصميم البصري وتجربة المستخدم وبناء النماذج الأولية (UI/UX)',
      'العمل خلف الكواليس في الخوادم وقواعد البيانات والمنطق البرمجي',
      'فحص الشبكات والأنظمة والتعامل مع أدوات الحماية'
    ]
  },
  {
    key: 'math',
    qEn: '3/6: How do you feel about mathematics, statistics, and analytical puzzles?',
    qAr: '٣/٦: ما رأيك في الرياضيات والإحصاء وحل الألغاز التحليلية؟',
    optsEn: [
      'I like practical logic more than heavy math',
      'I enjoy statistics, probability & data modeling',
      'I prefer algorithmic & backend problem solving',
      'I prefer human empathy, psychology & visual harmony'
    ],
    optsAr: [
      'أفضل المنطق العملي البسيط أكثر من الرياضيات المعقدة',
      'أستمتع بالإحصاء والاحتمالات وتحليل الأرقام والبيانات',
      'أحب حل المشكلات الخوارزمية والمنطق البرمجي العميق',
      'أفضل فهم سلوك المستخدمين والتناسق البصري والـ UX'
    ]
  },
  {
    key: 'systems',
    qEn: '4/6: Which technical layer makes you most curious?',
    qAr: '٤/٦: أي جزء تقني يثير فضولك أكثر لمعرفة كيف يعمل؟',
    optsEn: [
      'How browsers render HTML, CSS & JavaScript animations',
      'How apps store user data securely in SQL/NoSQL databases',
      'How hackers exploit vulnerabilities and how to stop them',
      'How companies use data to predict trends and decisions'
    ],
    optsAr: [
      'كيف يعرض المتصفح صفحات الويب والتفاعلات (HTML/CSS/JS)',
      'كيف تخزن التطبيقات البيانات وتتعامل مع الخوادم بشكل آمن',
      'كيف تحدث الاختراقات الإلكترونية وكيف نحمي الأنظمة منها',
      'كيف تستخرج الشركات قرارات ذكية من البيانات الضخمة'
    ]
  },
  {
    key: 'build',
    qEn: '5/6: When working on a team project, which role would you naturally pick?',
    qAr: '٥/٦: إذا كنت في مشروع تخرج أو فريق عمل، أي دور ستختار تلقائياً؟',
    optsEn: [
      'Frontend Developer (turning ideas into working web screens)',
      'UI/UX Designer (designing user flows & screens before coding)',
      'Backend Developer (building APIs & database structure)',
      'Security / Data Specialist (securing or analyzing the system)'
    ],
    optsAr: [
      'مطور واجهات أمامية (Frontend) لتحويل الأفكار لموقع فعلي',
      'مصمم تجربة وواجهة مستخدم (UI/UX) لرسم الشاشات وسير العمل',
      'مطور خلفي (Backend) لبناء الـ APIs وربط قواعد البيانات',
      'متخصص أمن معلومات أو تحليل بيانات'
    ]
  },
  {
    key: 'exp',
    qEn: '6/6: What is your current starting point?',
    qAr: '٦/٦: ما هي نقطة البداية الحالية لديك؟',
    optsEn: [
      'Complete beginner eager to build my first real project',
      'I know basic HTML/CSS or basic programming',
      'I have experience with design tools or spreadsheets',
      'I have IT / networking or computer science basics'
    ],
    optsAr: [
      'مبتدئ تماماً وأريد بناء أول مشروع حقيقي لي',
      'أعرف أساسيات بسيطة في HTML/CSS أو البرمجة',
      'لدي خبرة في أدوات التصميم أو جداول البيانات',
      'لدي خلفية بسيطة في الشبكات أو علوم الحاسب'
    ]
  }
];

const PLACEMENT_QUESTIONS = [
  {
    id: 'ptQ1',
    qEn: '1. Which HTML5 tag defines main navigation links?',
    qAr: '١. أي وسم HTML5 يُستخدم لتعريف قائمة الروابط الرئيسية (Navigation)؟',
    opts: ['<div>', '<nav>', '<link>'],
    correct: 1
  },
  {
    id: 'ptQ2',
    qEn: '2. What does Array.prototype.map() return in JavaScript?',
    qAr: '٢. ماذا تُرجع الدالة Array.prototype.map() في جافاسكريبت؟',
    optsEn: ['Nothing (undefined)', 'A new transformed array', 'Only the first item'],
    optsAr: ['لا شيء (undefined)', 'مصفوفة جديدة بالنتائج المعدلة', 'أول عنصر فقط'],
    correct: 1
  },
  {
    id: 'ptQ3',
    qEn: '3. In React, what triggers a component to re-render?',
    qAr: '٣. في مكتبة React، ما الذي يؤدي إلى إعادة رسم (Re-render) المكون؟',
    optsEn: ['CSS comments', 'State or Props updates', 'HTML doctype'],
    optsAr: ['التعليقات في CSS', 'تغيير State أو Props', 'تعريف HTML doctype'],
    correct: 1
  }
];

function createInitialState() {
  return {
    lang: 'en',
    currentUserEmail: null,
    activeTab: 'overview',
    selectedLoginRole: 'student',
    announcement: 'Welcome to Academic Track Recommendation System! Complete HTML, CSS & JS Fundamentals to unlock your Verified Final Project.',
    enrolledCourseIds: ['crs-1'],

    users: [
      { email: 'admin@smartedu.com', name: 'Dr. Nadia Al-Mansour', role: 'admin', status: 'Active', joined: '2026-01-10', headline: 'Platform Director' },
      { email: 'student@smartedu.com', name: 'Omar Hassan', role: 'student', status: 'Active', joined: '2026-02-01', headline: 'Aspiring Frontend Engineer', background: 'Computer Science Undergraduate', experience: 'Basic HTML & problem solving', interests: 'Web Interfaces & UX' },
      { email: 'instructor@smartedu.com', name: 'Eng. Karim Zaki', role: 'instructor', status: 'Active', joined: '2026-01-18', headline: 'Senior Frontend Instructor', approved: true },
      { email: 'mentor@smartedu.com', name: 'Sarah Jenkins', role: 'mentor', status: 'Active', joined: '2026-01-20', headline: 'Staff UI Engineer & Code Reviewer', approved: true },
      { email: 'sara.ali@smartedu.com', name: 'Sara Ali', role: 'student', status: 'Active', joined: '2026-02-14', headline: 'Frontend Learner', background: 'Information Systems', experience: 'Beginner', interests: 'Frontend' },
      { email: 'tarek.dev@smartedu.com', name: 'Tarek Mahmoud', role: 'instructor', status: 'Suspended', joined: '2026-02-20', headline: 'Backend Educator', approved: false }
    ],

    instructorApps: [
      {
        id: 'iapp-1',
        name: 'Eng. Layla Farouk',
        email: 'layla.farouk@example.com',
        specialization: 'Frontend Development & Accessibility',
        experience: '6 years at Fintech & EdTech companies',
        qualifications: 'M.Sc. Software Engineering',
        portfolioUrl: 'https://github.com/layla-farouk',
        cvUrl: 'https://example.com/cv-layla.pdf',
        intro: 'Passionate about teaching semantic HTML, modern CSS architecture, and interactive JS.',
        status: 'Pending',
        internalNotes: ''
      },
      {
        id: 'iapp-2',
        name: 'Eng. Karim Zaki',
        email: 'instructor@smartedu.com',
        specialization: 'Frontend Engineering & React',
        experience: '8 years building production SaaS',
        qualifications: 'B.Sc. Computer Engineering',
        portfolioUrl: 'https://github.com/karim-zaki',
        cvUrl: 'https://example.com/cv-karim.pdf',
        intro: 'Focused on practical project-based frontend engineering.',
        status: 'Approved',
        internalNotes: 'Strong technical demo and clear curriculum structure.'
      }
    ],

    mentorApps: [
      {
        id: 'mapp-1',
        name: 'Mostafa Adel',
        email: 'mostafa.adel@example.com',
        specialization: 'Frontend & UI Performance',
        experience: '7 years Senior Frontend Lead',
        previousProjects: 'E-commerce Design System, Analytics SaaS Dashboard',
        portfolioUrl: 'https://github.com/mostafa-adel',
        qualifications: 'B.Sc. Computer Science, Google Mobile Web Specialist',
        status: 'Pending',
        internalNotes: ''
      },
      {
        id: 'mapp-2',
        name: 'Sarah Jenkins',
        email: 'mentor@smartedu.com',
        specialization: 'Frontend Architecture & Code Quality',
        experience: '9 years Staff Engineer',
        previousProjects: 'Enterprise Design Systems & Accessible Web Apps',
        portfolioUrl: 'https://github.com/sarah-jenkins',
        qualifications: 'M.Sc. Human-Computer Interaction',
        status: 'Approved',
        internalNotes: 'Approved lead mentor for Frontend Final Projects.'
      }
    ],

    fundamentals: [
      {
        id: 'f-comp', name: 'Computer Fundamentals', nameAr: 'أساسيات الحاسب الآلي', status: 'Required', completed: true, exempted: false, score: 90,
        question: 'Which component executes instructions and performs arithmetic/logic operations?',
        questionAr: 'أي مكون في الحاسب يقوم بتنفيذ التعليمات والعمليات الحسابية والمنطقية؟',
        options: ['CPU', 'RAM', 'SSD', 'GPU'],
        optionsAr: ['المعالج (CPU)', 'الذاكرة العشوائية (RAM)', 'القرص الصلب (SSD)', 'معالج الرسوميات (GPU)'],
        answer: 0
      },
      {
        id: 'f-prog', name: 'Programming Fundamentals', nameAr: 'أساسيات البرمجة', status: 'Required', completed: true, exempted: false, score: 85,
        question: 'What is the main purpose of a loop in programming?',
        questionAr: 'ما هو الغرض الأساسي من الحلقات التكرارية (Loops) في البرمجة؟',
        options: ['Store single values', 'Repeat a block of code', 'Style HTML pages', 'Connect to Wi-Fi'],
        optionsAr: ['تخزين قيمة واحدة فقط', 'تكرار تنفيذ جزء من الكود', 'تنسيق صفحات الويب', 'الاتصال بالإنترنت'],
        answer: 1
      },
      {
        id: 'f-prob', name: 'Problem Solving', nameAr: 'مهارات حل المشكلات', status: 'Required', completed: false, exempted: false, score: null,
        question: 'What is the first step when solving a complex programming problem?',
        questionAr: 'ما هي الخطوة الأولى الصحيحة عند حل مشكلة برمجية معقدة؟',
        options: ['Write random code', 'Understand inputs, outputs & constraints', 'Deploy immediately', 'Skip testing'],
        optionsAr: ['كتابة كود عشوائي', 'فهم المدخلات والمخرجات والقيود أولاً', 'رفع المشروع فوراً', 'تخطي الاختبار'],
        answer: 1
      },
      {
        id: 'f-db', name: 'Database Fundamentals', nameAr: 'أساسيات قواعد البيانات', status: 'Recommended', completed: false, exempted: false, score: null,
        question: 'In a relational database, what uniquely identifies each row in a table?',
        questionAr: 'في قواعد البيانات العلائقية، ما الذي يميز كل صف (Row) بشكل فريد؟',
        options: ['Foreign Key', 'Primary Key', 'Index Name', 'Column Alias'],
        optionsAr: ['المفتاح الأجنبي (Foreign Key)', 'المفتاح الأساسي (Primary Key)', 'اسم الفهرس', 'الاسم المستعار'],
        answer: 1
      },
      {
        id: 'f-ds', name: 'Data Structures', nameAr: 'هياكل البيانات', status: 'Recommended', completed: false, exempted: false, score: null,
        question: 'Which data structure follows LIFO (Last In, First Out)?',
        questionAr: 'أي هيكل بيانات يتبع مبدأ (آخر من يدخل هو أول من يخرج LIFO)؟',
        options: ['Queue', 'Stack', 'Hash Table', 'Tree'],
        optionsAr: ['الطابور (Queue)', 'المكدس (Stack)', 'جدول التجزئة (Hash Table)', 'الشجرة (Tree)'],
        answer: 1
      },
      {
        id: 'f-algo', name: 'Algorithms', nameAr: 'الخوارزميات', status: 'Optional', completed: false, exempted: false, score: null,
        question: 'What is the average time complexity of Binary Search on a sorted array?',
        questionAr: 'ما هو التعقيد الزمني لخوارزمية البحث الثنائي (Binary Search) على مصفوفة مرتبة؟',
        options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'],
        optionsAr: ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'],
        answer: 1
      },
      {
        id: 'f-net', name: 'Computer Networks', nameAr: 'شبكات الحاسب', status: 'Recommended', completed: false, exempted: false, score: null,
        question: 'Which protocol is used for secure web communication over HTTPS?',
        questionAr: 'أي بروتوكول يُستخدم لتأمين الاتصال في المواقع عبر HTTPS؟',
        options: ['FTP', 'TLS/SSL', 'SMTP', 'ARP'],
        optionsAr: ['FTP', 'TLS/SSL', 'SMTP', 'ARP'],
        answer: 1
      },
      {
        id: 'f-os', name: 'Operating Systems', nameAr: 'نظم التشغيل', status: 'Optional', completed: false, exempted: false, score: null,
        question: 'What is the core component of an OS that manages CPU, memory, and devices?',
        questionAr: 'ما هو الجزء الأساسي في نظام التشغيل المسؤول عن إدارة المعالج والذاكرة؟',
        options: ['Browser', 'Kernel', 'Compiler', 'DOM'],
        optionsAr: ['المتصفح', 'النواة (Kernel)', 'المترجم (Compiler)', 'شجرة DOM'],
        answer: 1
      }
    ],

    tracks: [
      {
        id: 'frontend',
        name: 'Frontend Development',
        nameAr: 'تطوير الواجهات الأمامية (Frontend)',
        fullFunctional: true,
        shortDesc: 'Build responsive, accessible, interactive web interfaces using HTML, CSS, JavaScript, and React.',
        shortDescAr: 'بناء واجهات مواقع تفاعلية ومتجاوبة مع جميع الشاشات باستخدام HTML و CSS و JavaScript و React.',
        whatTheyDo: 'Translate UI/UX designs into fast, interactive, accessible web applications that run in browsers.',
        whatTheyDoAr: 'تحويل التصميمات إلى مواقع وتطبيقات ويب سريعة وتفاعلية يعمل عليها المستخدم مباشرة في المتصفح.',
        skills: ['HTML5', 'CSS3 & Flexbox/Grid', 'JavaScript ES6+', 'DOM & APIs', 'React & State Management', 'Git & Deployment'],
        tools: ['VS Code', 'Chrome DevTools', 'Git & GitHub', 'Vite / React', 'Figma'],
        careers: ['Junior Frontend Developer', 'UI Engineer', 'React Developer', 'Web Accessibility Specialist'],
        beginnerReq: 'Basic computer literacy and curiosity for visual + logical problem solving.',
        beginnerReqAr: 'معرفة أساسية باستخدام الحاسب وشغف بالجمع بين التصميم البصري والمنطق البرمجي.',
        videoTitle: 'Frontend Web Development Roadmap & Guide (freeCodeCamp)',
        videoTitleAr: 'دليل وخارطة تعلم تطوير الواجهات الأمامية (freeCodeCamp)',
        videoEmbed: 'https://www.youtube.com/embed/zJSY8tbf_ys',
        videoLink: 'https://www.youtube.com/watch?v=zJSY8tbf_ys'
      },
      {
        id: 'backend',
        name: 'Backend Development',
        nameAr: 'تطوير الخلفية والخوادم (Backend)',
        fullFunctional: false,
        shortDesc: 'Design APIs, databases, authentication, and scalable server-side architectures.',
        shortDescAr: 'تصميم الخوادم وقواعد البيانات وأنظمة الحماية والـ APIs التي تشغل التطبيقات.',
        whatTheyDo: 'Build server logic, database schemas, REST/GraphQL APIs, security layers, and cloud services.',
        whatTheyDoAr: 'بناء منطق الخادم، تصميم قواعد البيانات، إنشاء الـ APIs، وإدارة صلاحيات المستخدمين.',
        skills: ['Node.js / Python', 'SQL & NoSQL Databases', 'REST APIs', 'Authentication', 'Caching & Docker'],
        tools: ['PostgreSQL', 'Postman', 'Docker', 'Git', 'Linux CLI'],
        careers: ['Backend Engineer', 'API Developer', 'Database Engineer', 'Cloud Developer'],
        beginnerReq: 'Programming fundamentals and basic understanding of HTTP.',
        beginnerReqAr: 'أساسيات البرمجة وفهم مبدئي لكيفية عمل الإنترنت وبروتوكول HTTP.',
        videoTitle: 'Backend Web Development Course (freeCodeCamp)',
        videoTitleAr: 'مقدمة شاملة في تطوير الخلفية والخوادم (freeCodeCamp)',
        videoEmbed: 'https://www.youtube.com/embed/Oe421EPjeBE',
        videoLink: 'https://www.youtube.com/watch?v=Oe421EPjeBE'
      },
      {
        id: 'uiux',
        name: 'UI/UX Design',
        nameAr: 'تصميم واجهة وتجربة المستخدم (UI/UX)',
        fullFunctional: false,
        shortDesc: 'Research user needs, craft wireframes, prototypes, and cohesive visual design systems.',
        shortDescAr: 'دراسة احتياجات المستخدمين ورسم النماذج الأولية وتصميم واجهات جذابة وسهلة الاستخدام.',
        whatTheyDo: 'Conduct user interviews, design user flows, build interactive prototypes, and test usability.',
        whatTheyDoAr: 'إجراء أبحاث المستخدمين، رسم تدفق الشاشات (Wireframes)، وبناء نماذج تفاعلية على Figma.',
        skills: ['User Research', 'Wireframing', 'Design Systems', 'Typography & Color', 'Usability Testing'],
        tools: ['Figma', 'FigJam', 'Maze', 'Contrast Checkers'],
        careers: ['UX Researcher', 'UI Designer', 'Product Designer', 'Design Systems Specialist'],
        beginnerReq: 'Empathy for users, visual observation, and structured communication.',
        beginnerReqAr: 'القدرة على فهم احتياجات المستخدم والملاحظة البصرية الجيدة.',
        videoTitle: 'UI/UX Design Tutorial (freeCodeCamp)',
        videoTitleAr: 'شرح أساسيات تصميم UI/UX (freeCodeCamp)',
        videoEmbed: 'https://www.youtube.com/embed/c9Wg6Cb_YlU',
        videoLink: 'https://www.youtube.com/watch?v=c9Wg6Cb_YlU'
      },
      {
        id: 'cybersecurity',
        name: 'Cybersecurity',
        nameAr: 'الأمن السيبراني (Cybersecurity)',
        fullFunctional: false,
        shortDesc: 'Protect networks, applications, and data from threats through ethical hacking and defense.',
        shortDescAr: 'حماية الشبكات والتطبيقات والبيانات من الاختراقات واكتشاف الثغرات الأمنية.',
        whatTheyDo: 'Audit systems for vulnerabilities, monitor security incidents, and harden infrastructure.',
        whatTheyDoAr: 'فحص الأنظمة بحثاً عن الثغرات، مراقبة الهجمات، وتأمين الخوادم والشبكات.',
        skills: ['Networking & TCP/IP', 'Linux Administration', 'Web Security (OWASP)', 'Cryptography', 'Incident Response'],
        tools: ['Wireshark', 'Nmap', 'Burp Suite', 'Kali Linux'],
        careers: ['SOC Analyst', 'Penetration Tester', 'Security Engineer', 'AppSec Specialist'],
        beginnerReq: 'Strong curiosity about how networks and operating systems work under the hood.',
        beginnerReqAr: 'شغف بفهم الشبكات ونظم التشغيل وكيفية عمل الأنظمة من الداخل.',
        videoTitle: 'Cybersecurity Full Course for Beginners (freeCodeCamp)',
        videoTitleAr: 'مقدمة في الأمن السيبراني للمبتدئين (freeCodeCamp)',
        videoEmbed: 'https://www.youtube.com/embed/U_P23SqJaDc',
        videoLink: 'https://www.youtube.com/watch?v=U_P23SqJaDc'
      },
      {
        id: 'data',
        name: 'Data Analysis',
        nameAr: 'تحليل البيانات (Data Analysis)',
        fullFunctional: false,
        shortDesc: 'Clean, analyze, and visualize data to uncover actionable business insights.',
        shortDescAr: 'تنظيف البيانات وتحليلها وتحويلها إلى تقارير ورسوم بيانية تساعد في اتخاذ القرارات.',
        whatTheyDo: 'Query databases, clean datasets, perform statistical analysis, and build executive dashboards.',
        whatTheyDoAr: 'استخراج البيانات بـ SQL، تنظيفها، تحليلها إحصائياً، وبناء لوحات عرض (Dashboards).',
        skills: ['SQL', 'Python / Pandas', 'Excel / Spreadsheets', 'Data Visualization', 'Statistics'],
        tools: ['SQL', 'Jupyter Notebook', 'Power BI / Tableau', 'Excel'],
        careers: ['Data Analyst', 'BI Analyst', 'Product Analyst', 'Operations Analyst'],
        beginnerReq: 'Comfort with numbers, logic, and asking structured questions.',
        beginnerReqAr: 'الارتياح في التعامل مع الأرقام والمنطق والأسئلة التحليلية.',
        videoTitle: 'Data Analysis with Python (freeCodeCamp)',
        videoTitleAr: 'دورة تحليل البيانات للمبتدئين (freeCodeCamp)',
        videoEmbed: 'https://www.youtube.com/embed/r-uOLxNrNk8',
        videoLink: 'https://www.youtube.com/watch?v=r-uOLxNrNk8'
      }
    ],

    studentProgress: {
      selectedTrack: null,
      assignedLevel: null,
      placementReason: '',
      aiChatDone: false,
      aiRecommendations: [],
      completedLessons: [],
      completedModules: [],
      quizScores: {},
      activeModuleId: 'fe-html',
      activeLessonIdx: 0,
      roadmapSelectedModuleId: 'fe-html'
    },

    frontendModules: [
      {
        id: 'fe-html',
        level: 'Beginner',
        title: 'HTML Fundamentals',
        prerequisites: [],
        objectives: ['Structure web pages with semantic HTML5 tags', 'Build accessible headings, lists, links, and forms'],
        criteria: 'Valid semantic structure with header, main, and footer.',
        lessons: [
          {
            id: 'fe-html-1',
            title: 'Semantic HTML5 Document Structure',
            videoUrl: 'https://www.youtube.com/embed/pQN-pnXPaVg',
            explanation: 'Semantic HTML gives meaning to web content using tags like <header>, <nav>, <main>, <section>, and <footer>. Screen readers and search engines rely on semantic structure.',
            codeExample: '<header>\n  <h1>Omar Portfolio</h1>\n</header>\n<main>\n  <section>\n    <h2>About Me</h2>\n    <p>Building accessible web apps.</p>\n  </section>\n</main>\n<footer>\n  <p>&copy; 2026</p>\n</footer>',
            starterHtml: '<header>\n  <h1>My Profile</h1>\n</header>\n<main>\n  <p>Edit this HTML and click Run!</p>\n</main>\n<footer>\n  <small>Smart Education Lab</small>\n</footer>',
            starterCss: 'body { font-family: sans-serif; padding: 16px; }\nheader { color: #14213D; border-bottom: 2px solid #2563EB; }',
            starterJs: 'console.log("HTML lesson loaded!");',
            task: {
              title: 'Build a Semantic Bio Card',
              desc: 'Create an HTML structure containing a <header> with an <h1>, a <main> with a <p>, and a <footer>.',
              evalType: 'Automated',
              checkRule: 'html-semantic'
            },
            quiz: {
              question: 'Which HTML5 element represents the dominant content of the <body>?',
              options: ['<div class="main">', '<main>', '<section>', '<article>'],
              answer: 1
            }
          }
        ]
      },
      {
        id: 'fe-css',
        level: 'Beginner',
        title: 'CSS Fundamentals',
        prerequisites: ['fe-html'],
        objectives: ['Apply Box Model spacing (margin, padding, border)', 'Style modern cards with Flexbox and colors'],
        criteria: 'Clean CSS styling with Flexbox alignment.',
        lessons: [
          {
            id: 'fe-css-1',
            title: 'Box Model & Flexbox Layout',
            videoUrl: 'https://www.youtube.com/embed/1Rs2ND1ryYc',
            explanation: 'Every HTML element is a box with content, padding, border, and margin. Flexbox (display: flex) lets you align items cleanly in rows or columns.',
            codeExample: '.card {\n  display: flex;\n  gap: 12px;\n  padding: 16px;\n  border-radius: 12px;\n  background: #EFF6FF;\n}',
            starterHtml: '<div class="card">\n  <div class="badge">CSS</div>\n  <div>Flexbox Card</div>\n</div>',
            starterCss: '.card {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 16px;\n  background: #EFF6FF;\n  border-radius: 10px;\n}\n.badge { background: #2563EB; color: white; padding: 4px 10px; border-radius: 6px; }',
            starterJs: 'console.log("CSS Flexbox ready");',
            task: {
              title: 'Style a Flexbox Feature Card',
              desc: 'Use display: flex and padding in your CSS to style a feature card.',
              evalType: 'AI-Assisted',
              checkRule: 'css-flex'
            },
            quiz: {
              question: 'Which CSS property controls the space inside an element between content and border?',
              options: ['margin', 'padding', 'gap', 'outline'],
              answer: 1
            }
          }
        ]
      },
      {
        id: 'fe-js',
        level: 'Beginner',
        title: 'JavaScript Fundamentals',
        prerequisites: ['fe-css'],
        objectives: ['Use variables, functions, and events', 'Update DOM text dynamically on user click'],
        criteria: 'Working interactive button with event listener.',
        lessons: [
          {
            id: 'fe-js-1',
            title: 'Variables, Functions & Click Events',
            videoUrl: 'https://www.youtube.com/embed/W6NZfCO5SIk',
            explanation: 'JavaScript brings interactivity to the browser. Using document.getElementById and addEventListener, your page responds to user actions.',
            codeExample: 'const btn = document.getElementById("btn");\nbtn.addEventListener("click", () => {\n  console.log("Button clicked!");\n});',
            starterHtml: '<button id="greetBtn">Click Me</button>\n<p id="msg">Waiting...</p>',
            starterCss: 'button { background: #2563EB; color: #fff; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; }',
            starterJs: 'document.getElementById("greetBtn").addEventListener("click", function() {\n  document.getElementById("msg").textContent = "Hello from Smart Education!";\n  console.log("Interactive click succeeded");\n});',
            task: {
              title: 'Interactive Counter or Greeting',
              desc: 'Write JavaScript using addEventListener or a function to update #msg when clicked.',
              evalType: 'Automated',
              checkRule: 'js-event'
            },
            quiz: {
              question: 'Which keyword declares a block-scoped variable whose value cannot be reassigned?',
              options: ['var', 'let', 'const', 'static'],
              answer: 2
            }
          }
        ]
      },
      {
        id: 'fe-git',
        level: 'Beginner',
        title: 'Git Fundamentals',
        prerequisites: ['fe-js'],
        objectives: ['Initialize repositories, stage changes, and write clear commits'],
        criteria: 'Understand git init, add, commit.',
        lessons: [
          {
            id: 'fe-git-1',
            title: 'Version Control Basics (init, add, commit)',
            videoUrl: 'https://www.youtube.com/embed/RGOj5yH7evk',
            explanation: 'Git tracks snapshots of your code over time. Use git add to stage files and git commit -m "message" to record a snapshot.',
            codeExample: 'git init\ngit add index.html\ngit commit -m "Add semantic homepage"',
            starterHtml: '<h3>Git Commit Simulator</h3>\n<p>Check console output.</p>',
            starterCss: 'h3 { color: #14213D; }',
            starterJs: 'console.log("git status -> clean working tree");',
            task: { title: 'Commit Message Practice', desc: 'Log a valid conventional commit message in JS console.', evalType: 'Automated', checkRule: 'any-code' },
            quiz: { question: 'Which command stages changes for the next commit?', options: ['git push', 'git add', 'git branch', 'git log'], answer: 1 }
          }
        ]
      },
      {
        id: 'fe-github',
        level: 'Beginner',
        title: 'GitHub Fundamentals',
        prerequisites: ['fe-git'],
        objectives: ['Push repositories to GitHub and open Pull Requests'],
        criteria: 'Understand remote origin & PR workflow.',
        lessons: [
          {
            id: 'fe-github-1',
            title: 'Remotes, Push & Pull Requests',
            videoUrl: 'https://www.youtube.com/embed/RGOj5yH7evk',
            explanation: 'GitHub hosts your Git repositories online for collaboration, code review, and portfolio showcase.',
            codeExample: 'git remote add origin https://github.com/user/portfolio.git\ngit push -u origin main',
            starterHtml: '<h3>GitHub Workflow</h3>',
            starterCss: 'h3 { color: #2563EB; }',
            starterJs: 'console.log("Ready to push to GitHub");',
            task: { title: 'PR Checklist', desc: 'Run the workspace to confirm your GitHub readiness.', evalType: 'Automated', checkRule: 'any-code' },
            quiz: { question: 'What is a Pull Request on GitHub?', options: ['Deleting a repo', 'Proposing changes for review & merge', 'Installing Node.js', 'Downloading a zip'], answer: 1 }
          }
        ]
      },
      {
        id: 'fe-adv-css', level: 'Intermediate', title: 'Advanced CSS', prerequisites: ['fe-css'],
        objectives: ['Master CSS Grid, custom properties, and transitions'], criteria: 'Use CSS Grid & variables.',
        lessons: [{ id: 'fe-adv-css-1', title: 'CSS Grid & Variables', videoUrl: 'https://www.youtube.com/embed/1Rs2ND1ryYc', explanation: 'CSS Grid enables 2D layouts with rows and columns, while CSS custom properties (--var) keep themes consistent.', codeExample: '.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }', starterHtml: '<div class="grid"><div>1</div><div>2</div><div>3</div></div>', starterCss: '.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } .grid div { background:#DBEAFE; padding:12px; text-align:center; }', starterJs: '', task: { title: '3-Column Grid', desc: 'Create a 3-column CSS Grid.', evalType: 'AI-Assisted', checkRule: 'any-code' }, quiz: { question: 'Which unit represents a fraction of available space in CSS Grid?', options: ['px', 'fr', 'em', 'vw'], answer: 1 } }]
      },
      {
        id: 'fe-resp', level: 'Intermediate', title: 'Responsive Design', prerequisites: ['fe-adv-css'],
        objectives: ['Build mobile-first layouts using media queries'], criteria: 'Responsive breakpoints.',
        lessons: [{ id: 'fe-resp-1', title: 'Media Queries & Mobile-First', videoUrl: 'https://www.youtube.com/embed/srvUrASNj0s', explanation: 'Media queries adapt layouts to mobile, tablet, and desktop screens.', codeExample: '@media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }', starterHtml: '<p>Resize preview to test responsive rules.</p>', starterCss: 'body { background: #F8FAFC; }', starterJs: '', task: { title: 'Responsive Breakpoint', desc: 'Add a @media rule.', evalType: 'Automated', checkRule: 'any-code' }, quiz: { question: 'Which meta tag is essential for responsive mobile scaling?', options: ['charset', 'viewport', 'author', 'refresh'], answer: 1 } }]
      },
      {
        id: 'fe-dom', level: 'Intermediate', title: 'JavaScript DOM', prerequisites: ['fe-js'],
        objectives: ['Manipulate DOM nodes dynamically and delegate events'], criteria: 'Dynamic list rendering.',
        lessons: [{ id: 'fe-dom-1', title: 'DOM Creation & Event Delegation', videoUrl: 'https://www.youtube.com/embed/5fb2aPlgoys', explanation: 'Use document.createElement and appendChild to build dynamic UIs safely.', codeExample: 'const li = document.createElement("li"); li.textContent = "Task";', starterHtml: '<ul id="list"></ul>', starterCss: '', starterJs: 'const li = document.createElement("li"); li.textContent = "Dynamic Item"; document.getElementById("list").appendChild(li);', task: { title: 'DOM Item Creator', desc: 'Append a dynamic element to #list.', evalType: 'Automated', checkRule: 'any-code' }, quiz: { question: 'Which method selects the first element matching a CSS selector?', options: ['getElementsByTag', 'querySelector', 'selectAll', 'findNode'], answer: 1 } }]
      },
      {
        id: 'fe-es6', level: 'Intermediate', title: 'ES6+', prerequisites: ['fe-dom'],
        objectives: ['Use arrow functions, destructuring, spread, and array methods'], criteria: 'Clean ES6 syntax.',
        lessons: [{ id: 'fe-es6-1', title: 'Destructuring, Map & Filter', videoUrl: 'https://www.youtube.com/embed/NCwa_xi0Uuc', explanation: 'ES6+ introduces concise syntax like map, filter, destructuring, and template literals.', codeExample: 'const scores = [80, 95, 60]; const passed = scores.filter(s => s >= 70);', starterHtml: '<p>ES6 Console Output</p>', starterCss: '', starterJs: 'const scores = [80, 95, 60]; console.log("Passed:", scores.filter(s => s >= 70));', task: { title: 'Filter Array', desc: 'Filter an array with ES6 arrow functions.', evalType: 'Automated', checkRule: 'any-code' }, quiz: { question: 'Which array method transforms each item into a new array?', options: ['forEach', 'map', 'push', 'join'], answer: 1 } }]
      },
      {
        id: 'fe-api', level: 'Intermediate', title: 'API Integration', prerequisites: ['fe-es6'],
        objectives: ['Fetch JSON data with async/await and handle errors'], criteria: 'Proper try/catch async fetch.',
        lessons: [{ id: 'fe-api-1', title: 'Fetch API & Async/Await', videoUrl: 'https://www.youtube.com/embed/cuEtnrL9-H0', explanation: 'Modern web apps communicate with REST APIs using fetch() and async/await.', codeExample: 'async function load() { const res = await fetch(url); return res.json(); }', starterHtml: '<p>API Integration Pattern</p>', starterCss: '', starterJs: 'console.log("Async/Await ready");', task: { title: 'Async Handler', desc: 'Write an async function.', evalType: 'AI-Assisted', checkRule: 'any-code' }, quiz: { question: 'What does response.json() return?', options: ['A string', 'A Promise resolving to JS object', 'An HTML file', 'A CSS rule'], answer: 1 } }]
      },
      {
        id: 'fe-adv-git', level: 'Intermediate', title: 'Advanced Git Workflow', prerequisites: ['fe-github'],
        objectives: ['Manage feature branches, rebasing, and resolving merge conflicts'], criteria: 'Branching strategy.',
        lessons: [{ id: 'fe-adv-git-1', title: 'Feature Branches & Merge Conflicts', videoUrl: 'https://www.youtube.com/embed/RGOj5yH7evk', explanation: 'Teams work on isolated feature branches and merge via reviewed Pull Requests.', codeExample: 'git checkout -b feat/portfolio-gallery', starterHtml: '<p>Feature Branch Flow</p>', starterCss: '', starterJs: 'console.log("Branch: feat/portfolio");', task: { title: 'Branch Flow', desc: 'Confirm branch workflow.', evalType: 'Automated', checkRule: 'any-code' }, quiz: { question: 'Which command creates and switches to a new branch?', options: ['git checkout -b name', 'git commit -b name', 'git merge name', 'git reset'], answer: 0 } }]
      },
      { id: 'fe-react', level: 'Advanced', title: 'React Fundamentals', prerequisites: ['fe-api'], objectives: ['Build reusable components with props and hooks'], criteria: 'Component architecture.', lessons: [{ id: 'fe-react-1', title: 'Components, Props & useState', videoUrl: 'https://www.youtube.com/embed/bMknfKXIFA8', explanation: 'React breaks UIs into declarative, reusable components driven by state and props.', codeExample: 'function Counter() { const [n, setN] = useState(0); return <button onClick={() => setN(n+1)}>{n}</button>; }', starterHtml: '<p>React Component Concept</p>', starterCss: '', starterJs: 'console.log("Component state pattern");', task: { title: 'Component Design', desc: 'Describe or simulate state update.', evalType: 'Human', checkRule: 'any-code' }, quiz: { question: 'Which hook manages local state in a React function component?', options: ['useFetch', 'useState', 'useClass', 'useDOM'], answer: 1 } }] },
      { id: 'fe-state', level: 'Advanced', title: 'State Management', prerequisites: ['fe-react'], objectives: ['Architect global state cleanly'], criteria: 'Predictable state flow.', lessons: [{ id: 'fe-state-1', title: 'Context & Reducers', videoUrl: 'https://www.youtube.com/embed/bMknfKXIFA8', explanation: 'Separate UI state from server cache and use reducers for complex state transitions.', codeExample: 'const [state, dispatch] = useReducer(reducer, init);', starterHtml: '<p>State Management</p>', starterCss: '', starterJs: 'console.log("Reducer pattern");', task: { title: 'State Action', desc: 'Simulate a state action.', evalType: 'AI-Assisted', checkRule: 'any-code' }, quiz: { question: 'Why use reducers for complex state?', options: ['Slower renders', 'Predictable state transitions', 'Replace CSS', 'Avoid HTML'], answer: 1 } }] },
      { id: 'fe-perf', level: 'Advanced', title: 'Performance Optimization', prerequisites: ['fe-state'], objectives: ['Optimize Core Web Vitals, lazy loading & bundle size'], criteria: 'Lighthouse mindset.', lessons: [{ id: 'fe-perf-1', title: 'Lazy Loading & Rendering Perf', videoUrl: 'https://www.youtube.com/embed/bMknfKXIFA8', explanation: 'Defer offscreen images, minimize layout shifts, and avoid unnecessary re-renders.', codeExample: '<img src="hero.webp" loading="lazy" alt="Project" />', starterHtml: '<p>Performance Checklist</p>', starterCss: '', starterJs: 'console.log("LCP & CLS optimized");', task: { title: 'Perf Audit', desc: 'Log perf check.', evalType: 'Automated', checkRule: 'any-code' }, quiz: { question: 'Which metric measures visual stability?', options: ['CLS', 'FPS', 'DNS', 'TCP'], answer: 0 } }] },
      { id: 'fe-test', level: 'Advanced', title: 'Testing', prerequisites: ['fe-perf'], objectives: ['Write unit & integration tests for UI logic'], criteria: 'Testable modules.', lessons: [{ id: 'fe-test-1', title: 'Unit & Integration Testing', videoUrl: 'https://www.youtube.com/embed/bMknfKXIFA8', explanation: 'Automated tests verify behavior and prevent regressions when refactoring.', codeExample: 'expect(sum(2, 3)).toBe(5);', starterHtml: '<p>Test Runner</p>', starterCss: '', starterJs: 'console.log("Assertion passed: 2+3 === 5");', task: { title: 'Write Assertion', desc: 'Run a basic assertion in JS.', evalType: 'Automated', checkRule: 'any-code' }, quiz: { question: 'What is the main benefit of automated tests?', options: ['Larger files', 'Confidence when refactoring', 'Slower deploys', 'No need for UX'], answer: 1 } }] },
      { id: 'fe-deploy', level: 'Advanced', title: 'Deployment', prerequisites: ['fe-test'], objectives: ['Deploy static & SPA apps with CI/CD'], criteria: 'Live production URL.', lessons: [{ id: 'fe-deploy-1', title: 'CI/CD & Production Builds', videoUrl: 'https://www.youtube.com/embed/bMknfKXIFA8', explanation: 'CI/CD pipelines run tests and deploy automatically on every main branch push.', codeExample: 'npm run build -> dist/', starterHtml: '<p>Deployment Ready</p>', starterCss: '', starterJs: 'console.log("Build succeeded");', task: { title: 'Deploy Checklist', desc: 'Verify build readiness.', evalType: 'Automated', checkRule: 'any-code' }, quiz: { question: 'What does CI stand for?', options: ['Code Inspection', 'Continuous Integration', 'Client Interface', 'CSS Inheritance'], answer: 1 } }] },
      { id: 'fe-arch', level: 'Advanced', title: 'Professional Frontend Architecture', prerequisites: ['fe-deploy'], objectives: ['Structure scalable feature-based codebases'], criteria: 'Clean architecture.', lessons: [{ id: 'fe-arch-1', title: 'Feature-Based Architecture', videoUrl: 'https://www.youtube.com/embed/bMknfKXIFA8', explanation: 'Group components, hooks, and services by domain feature for long-term maintainability.', codeExample: 'src/features/portfolio/{components,hooks,api}', starterHtml: '<p>Architecture Blueprint</p>', starterCss: '', starterJs: 'console.log("Architecture verified");', task: { title: 'Architecture Note', desc: 'Log architecture check.', evalType: 'Human', checkRule: 'any-code' }, quiz: { question: 'Why organize code by feature instead of only file type?', options: ['Harder navigation', 'Better scalability & cohesion', 'More CSS bugs', 'Required by HTML'], answer: 1 } }] }
    ],

    courses: [
      {
        id: 'crs-1',
        title: 'Modern Semantic HTML & Accessibility',
        track: 'Frontend Development',
        level: 'Beginner',
        instructorEmail: 'instructor@smartedu.com',
        status: 'Published',
        description: 'Master clean HTML5 document structure, ARIA landmarks, and accessible forms.',
        objectives: 'Build W3C-compliant, screen-reader friendly web pages.',
        passingReq: 'Complete all lessons and score >= 70% on the practical task.',
        enrolledCount: 142,
        completionRate: 78,
        feedback: 'Approved for public catalog.',
        lessons: [
          { id: 'cl-1', title: 'Landmarks & Document Outline', videoUrl: 'https://www.youtube.com/embed/pQN-pnXPaVg', explanation: 'Use header, nav, main, footer properly.', codeExample: '<main>...</main>', taskTitle: 'Semantic Layout Task', evalType: 'Automated' },
          { id: 'cl-2', title: 'Accessible Forms & Labels', videoUrl: 'https://www.youtube.com/embed/pQN-pnXPaVg', explanation: 'Every input needs a linked <label>.', codeExample: '<label for="email">Email</label><input id="email" />', taskTitle: 'Contact Form Task', evalType: 'AI-Assisted' }
        ]
      },
      {
        id: 'crs-2',
        title: 'Interactive JavaScript DOM Workshop',
        track: 'Frontend Development',
        level: 'Intermediate',
        instructorEmail: 'instructor@smartedu.com',
        status: 'Pending Approval',
        description: 'Hands-on DOM manipulation, event delegation, and browser storage.',
        objectives: 'Build interactive UI widgets without external libraries.',
        passingReq: 'Submit working interactive widget.',
        enrolledCount: 0,
        completionRate: 0,
        feedback: '',
        lessons: [
          { id: 'cl-3', title: 'Event Bubbling & Delegation', videoUrl: 'https://www.youtube.com/embed/5fb2aPlgoys', explanation: 'Attach one listener to a parent container.', codeExample: 'list.addEventListener("click", e => ...)', taskTitle: 'Todo List Delegation', evalType: 'Human' }
        ]
      }
    ],

    taskSubmissions: [
      {
        id: 'tsub-1',
        studentEmail: 'sara.ali@smartedu.com',
        studentName: 'Sara Ali',
        moduleTitle: 'React Fundamentals',
        taskTitle: 'Component Design',
        evalType: 'Human',
        codeSnippet: 'function ProfileCard({ name }) { return <div>{name}</div>; }',
        status: 'Pending Review',
        score: null,
        feedback: '',
        assignedMentorEmail: 'mentor@smartedu.com',
        submittedAt: '2026-12-06'
      }
    ],

    projects: [
      {
        id: 'proj-demo-sara',
        studentEmail: 'sara.ali@smartedu.com',
        studentName: 'Sara Ali',
        track: 'Frontend Development',
        level: 'Beginner',
        title: 'Responsive Personal Portfolio Website',
        description: 'A clean 3-section personal portfolio built with semantic HTML5, Flexbox/Grid, and a JS theme toggle.',
        githubUrl: 'https://github.com/sara-ali/portfolio-mvp',
        liveUrl: 'https://sara-ali.github.io/portfolio-mvp',
        screenshot: '',
        status: 'Pending Review',
        assignedMentorEmail: 'mentor@smartedu.com',
        rubric: { html: 0, css: 0, responsive: 0, js: 0, quality: 0, requirements: 0 },
        totalScore: null,
        mentorFeedback: '',
        disputeNote: '',
        submittedAt: '2026-12-06'
      }
    ],

    portfolio: {
      photo: '',
      fullName: 'Omar Hassan',
      headline: 'Frontend Developer in Training | Semantic HTML, CSS & JS',
      bio: 'Computer Science student building evidence-based web applications through practical projects and mentor-reviewed code.',
      track: 'Frontend Development',
      level: 'Beginner',
      linkedin: 'https://linkedin.com/in/omar-hassan-demo',
      github: 'https://github.com/omar-hassan-demo',
      isPublic: true,
      slug: 'omar-hassan',
      visitorRatings: [
        {
          voterEmail: 'instructor@smartedu.com',
          voterName: 'Eng. Karim Zaki',
          scores: { quality: 5, code: 4, evidence: 5, docs: 4, presentation: 5 },
          comment: 'Clean structure and clear progression from fundamentals to projects.',
          date: '2026-12-05'
        }
      ]
    },

    communityPosts: [
      {
        id: 'post-1',
        authorEmail: 'sara.ali@smartedu.com',
        authorName: 'Sara Ali',
        track: 'Frontend Development',
        type: 'Question',
        title: 'Best way to center a card both vertically and horizontally?',
        body: 'Should I use Flexbox or CSS Grid for centering a login card?',
        likes: ['student@smartedu.com'],
        comments: [
          { author: 'Eng. Karim Zaki', text: 'Both work great! `display: grid; place-items: center;` is super concise.' }
        ],
        date: '2026-12-05'
      },
      {
        id: 'post-2',
        authorEmail: 'mentor@smartedu.com',
        authorName: 'Sarah Jenkins',
        track: 'Frontend Development',
        type: 'Project Share',
        title: 'Mentor Tip: What I look for in Final Portfolio Projects',
        body: 'Make sure your semantic landmarks (<header>, <main>, <footer>) are clean, your mobile layout has no horizontal scroll, and your JS handles empty states.',
        likes: ['student@smartedu.com', 'sara.ali@smartedu.com'],
        comments: [],
        date: '2026-12-06'
      }
    ],

    jobs: [
      {
        id: 'job-1',
        title: 'Junior Frontend Developer (Demo)',
        company: 'NileTech Digital',
        location: 'Cairo / Hybrid',
        experience: 'Beginner - Junior',
        requiredSkills: ['HTML5', 'CSS3', 'JavaScript', 'Git'],
        applyUrl: 'https://example.com/jobs/junior-frontend'
      },
      {
        id: 'job-2',
        title: 'React UI Engineer Intern (Demo)',
        company: 'CloudSpark Labs',
        location: 'Remote',
        experience: 'Intermediate',
        requiredSkills: ['HTML5', 'CSS3', 'JavaScript', 'React', 'API Integration'],
        applyUrl: 'https://example.com/jobs/react-intern'
      }
    ],

    professionals: [
      { name: 'Sarah Jenkins', role: 'Staff UI Engineer', track: 'Frontend Development', company: 'FinCore', linkedin: 'https://linkedin.com/in/sarah-jenkins-demo' },
      { name: 'Eng. Karim Zaki', role: 'Senior Frontend Instructor', track: 'Frontend Development', company: 'SmartEdu', linkedin: 'https://linkedin.com/in/karim-zaki-demo' },
      { name: 'Mostafa Adel', role: 'Frontend Lead', track: 'Frontend Development', company: 'PayFlow', linkedin: 'https://linkedin.com/in/mostafa-adel-demo' }
    ],

    notifications: [
      { id: 'n-1', role: 'student', text: 'Welcome! Complete your Career Discovery & Placement Test to personalize your Frontend roadmap.', read: false, date: '2026-12-07' },
      { id: 'n-2', role: 'mentor', text: 'New Final Project assigned from Sara Ali (Responsive Personal Portfolio Website).', read: false, date: '2026-12-06' },
      { id: 'n-3', role: 'admin', text: '1 Instructor application, 1 Mentor application, and 1 Course submission await your review.', read: false, date: '2026-12-07' },
      { id: 'n-4', role: 'instructor', text: 'Your course "Modern Semantic HTML & Accessibility" is Published with 142 students.', read: false, date: '2026-12-05' }
    ],

    logs: [
      { id: 'log-1', actor: 'admin@smartedu.com', action: 'Published course "Modern Semantic HTML & Accessibility"', time: '2026-12-05 10:15' },
      { id: 'log-2', actor: 'sara.ali@smartedu.com', action: 'Submitted Final Project for Mentor review', time: '2026-12-06 16:40' }
    ],

    settings: {
      categories: ['Frontend Development', 'Backend Development', 'UI/UX Design', 'Cybersecurity', 'Data Analysis'],
      passingScore: 70
    }
  };
}
