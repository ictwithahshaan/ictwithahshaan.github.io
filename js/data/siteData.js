/**
 * IWA Digital Academy — Verified Site Data
 * Preserves real content and assets from the existing repository.
 * No fabricated links, fake statistics, or dummy PDFs.
 */

export const BRAND = {
  name: 'ICT WITH AHSHAAN',
  shortName: 'IWA',
  platformName: 'IWA Digital Academy',
  tagline: 'Our Goal is to Unlock Your "A" Grade in ICT.',
  domain: 'https://ictwithahshaan.edu.lk',
  logo: './images/logo.png',
  phone: '0742663484',
  whatsappNumber: '94742663484',
  socials: {
    youtube: 'https://www.youtube.com/@ictwithahshaan',
    whatsapp: 'https://wa.me/94742663484',
    telegram: 'https://t.me/ictwithahshaan',
    facebook: 'https://www.facebook.com/share/1FcYxFZ5u4/',
    tiktok: 'https://www.tiktok.com/@ictwithahshaan',
  },
  announcement: '2026 GCE O/L ICT Tamil Medium – Grade 10 & Grade 11 Paper & Theory Classes Open!',
};

export const EDUCATOR = {
  name: 'HM. AHSHAAN',
  qualification: 'BSc (Hons) in Artificial Intelligence and Data Science (UG)',
  university: 'Robert Gordon University, UK',
  phone: '0742663484',
  tagline: 'Our Goal is to Unlock Your "A" Grade in ICT.',
  photoPath: './images/sir.jpg',
  introduction:
    'Founder and ICT Educator at ICT With Ahshaan (IWA Digital Academy), dedicated to helping Sri Lankan GCE Ordinary Level Grade 10 and Grade 11 Tamil Medium students build strong practical and conceptual mastery in ICT.',
  mission:
    'To make GCE O/L ICT clear, practical, and accessible for Tamil Medium students across Sri Lanka—empowering every learner to write exams with confidence and unlock their "A" grade.',
  teachingApproach: [
    {
      number: '01',
      title: 'Conceptual Clarity',
      icon: 'fa-lightbulb',
      description:
        'Breaking down technical jargon into simple Tamil explanations with real-world analogies.',
    },
    {
      number: '02',
      title: 'Practical Focus',
      icon: 'fa-laptop-code',
      description:
        '70% of class time dedicated to hands-on software practice and problem-solving.',
    },
    {
      number: '03',
      title: 'Exam Strategy',
      icon: 'fa-award',
      description:
        'Teaching answer presentation techniques that maximize marks in government exams.',
    },
    {
      number: '04',
      title: 'Continuous Support',
      icon: 'fa-comments',
      description:
        '24/7 doubt clarification through WhatsApp and Telegram channels.',
    },
  ],
};

export const COURSES = [
  {
    id: 'grade-10',
    grade: 10,
    title: 'GRADE 10 – ICT',
    shortTitle: 'Grade 10 ICT',
    subtitle: 'GCE O/L ICT (Tamil Medium)',
    unitCount: 9,
    unitCountLabel: '09 Units',
    accent: false,
    description:
      'Build a strong foundation in ICT concepts, number systems, logic gates, operating systems, office productivity tools, and relational databases.',
    schedule: [
      { day: 'Saturday', time: '07:00 PM – 08:00 PM' },
      { day: 'Sunday', time: '07:00 PM – 08:00 PM' },
    ],
    units: [
      {
        id: 'g10-u1',
        grade: 10,
        number: 1,
        icon: 'fa-tower-broadcast',
        title: 'Data and Communication Technology',
        tamilTitle: 'தகவல் மற்றும் தொடர்பாடல் தொழினுட்பவியல்',
        description:
          'Introduction to ICT concepts, data vs. information, information life cycle, and modern communication technologies.',
      },
      {
        id: 'g10-u2',
        grade: 10,
        number: 2,
        icon: 'fa-computer',
        title: 'Computer Basics',
        tamilTitle: 'கணினியை இனங்காண்போம்',
        description:
          'Evolution of computers, hardware components, classification of computers, and basic system architecture.',
      },
      {
        id: 'g10-u3',
        grade: 10,
        number: 3,
        icon: 'fa-calculator',
        title: 'Data Representation',
        tamilTitle: 'கணினியில் தரவுகள் எடுத்துக்காட்டப்படும் முறைகள்',
        description:
          'Binary, octal, decimal, and hexadecimal number systems, conversions, and character coding (BCD, ASCII, Unicode).',
      },
      {
        id: 'g10-u4',
        grade: 10,
        number: 4,
        icon: 'fa-microchip',
        title: 'Logic Gates',
        tamilTitle: 'தருக்க வாயில்களும் பூலியன் தர்க்கங்களும்',
        description:
          'Basic and combinational logic gates (AND, OR, NOT, NAND, NOR), truth tables, Boolean expressions, and logic circuits.',
      },
      {
        id: 'g10-u5',
        grade: 10,
        number: 5,
        icon: 'fa-gears',
        title: 'Operating Systems',
        tamilTitle: 'பணிசெயல் முறைமைகள்',
        description:
          'Types and functions of operating systems, user interfaces, process and memory management, and file organization.',
      },
      {
        id: 'g10-u6',
        grade: 10,
        number: 6,
        icon: 'fa-file-word',
        title: 'MS Word',
        tamilTitle: 'சொல் முறைவழிப்படுத்தல்',
        description:
          'Word processing fundamentals, formatting, tables, page layout, mail merge, and professional document creation.',
      },
      {
        id: 'g10-u7',
        grade: 10,
        number: 7,
        icon: 'fa-file-excel',
        title: 'MS Excel',
        tamilTitle: 'இலத்திரனியல் விரிதாள்கள்',
        description:
          'Electronic spreadsheets, relative & absolute cell referencing, formulas, built-in functions, and data charts.',
      },
      {
        id: 'g10-u8',
        grade: 10,
        number: 8,
        icon: 'fa-file-powerpoint',
        title: 'PowerPoint',
        tamilTitle: 'இலத்திரனியல் நிகழ்த்துகை',
        description:
          'Designing clear electronic presentations, slide layouts, visual hierarchy, transitions, and multimedia integration.',
      },
      {
        id: 'g10-u9',
        grade: 10,
        number: 9,
        icon: 'fa-database',
        title: 'Database',
        tamilTitle: 'தரவுத்தளம்',
        description:
          'Relational database concepts, tables, primary & foreign keys, data types, forms, queries, and structured reports.',
      },
    ],
  },
  {
    id: 'grade-11',
    grade: 11,
    title: 'GRADE 11 – ICT',
    shortTitle: 'Grade 11 ICT',
    subtitle: 'GCE O/L ICT (Tamil Medium)',
    unitCount: 6,
    unitCountLabel: '06 Units',
    accent: true,
    description:
      'Master Pascal programming, SDLC, Internet & Email, Multimedia Applications, HTML web design, and ICT in society for GCE O/L exam excellence.',
    schedule: [
      { day: 'Saturday', time: '08:00 PM – 09:00 PM' },
      { day: 'Sunday', time: '08:00 PM – 09:00 PM' },
    ],
    units: [
      {
        id: 'g11-u1',
        grade: 11,
        number: 1,
        icon: 'fa-code',
        title: 'Programming Logic (Pascal)',
        tamilTitle: 'பிரச்சினைகளைத் தீர்ப்பதற்குச் செய்நிரல்களை எழுதுதல்',
        description:
          'Problem-solving steps, flowcharts, pseudocode, control structures (sequence, selection, repetition), arrays, and Pascal programming.',
      },
      {
        id: 'g11-u2',
        grade: 11,
        number: 2,
        icon: 'fa-diagram-project',
        title: 'Systems Development Life Cycle (SDLC)',
        tamilTitle: 'தகவல் முறைமை விருத்திச் செயன்முறை',
        description:
          'Stages of information system development: requirement analysis, design, coding, testing, deployment methods, and maintenance.',
      },
      {
        id: 'g11-u3',
        grade: 11,
        number: 3,
        icon: 'fa-globe',
        title: 'Internet and Email',
        tamilTitle: 'இணையம் மற்றும் மின்னஞ்சல்',
        description:
          'How the Internet operates, IP addresses, DNS, URLs, protocols (HTTP/HTTPS/SMTP), web services, and electronic mail.',
      },
      {
        id: 'g11-u4',
        grade: 11,
        number: 4,
        icon: 'fa-photo-film',
        title: 'Multimedia Applications',
        tamilTitle: 'பல்லூடகப் பயன்பாடு',
        description:
          'Digital graphics (raster & vector), audio and video editing fundamentals, animation principles, and multimedia integration.',
      },
      {
        id: 'g11-u5',
        grade: 11,
        number: 5,
        icon: 'fa-laptop-code',
        title: 'Simple Web Design (HTML)',
        tamilTitle: 'எளிய இணையத்தளங்களை வடிவமைத்தல்',
        description:
          'Web design principles, HTML document structure, headings, lists, hyperlinks, images, tables, and publishing basics.',
      },
      {
        id: 'g11-u6',
        grade: 11,
        number: 6,
        icon: 'fa-shield-halved',
        title: 'ICT and Society',
        tamilTitle: 'சமூகமும் தகவல் மற்றும் தொடர்பாடல் தொழினுட்பவியலும்',
        description:
          'Legal, ethical, health, and security aspects of ICT, intellectual property, cyber safety, and responsible digital citizenship.',
      },
    ],
  },
];

/**
 * Verified existing YouTube lessons preserved from the repository's original index.html.
 * Additional lessons will be loaded dynamically from Firestore in Phases 03–05.
 */
export const INITIAL_LESSONS = [
  {
    id: 'lesson-g10-u4-01',
    title: 'Grade 10 – Unit 04: Logic Gates (1st Class)',
    description:
      'Introduction to Logic Gates and Boolean Logic explained clearly in Tamil Medium for GCE O/L students. Covers basic gate symbols, truth tables, and foundational exam concepts.',
    grade: 10,
    unitId: 'g10-u4',
    unitNumber: 4,
    unitName: 'Logic Gates',
    lessonNumber: 1,
    youtubeUrl: 'https://youtu.be/HE-NLBVM_Uo',
    youtubeVideoId: 'HE-NLBVM_Uo',
    thumbnail: './images/g10u4.jpg',
    duration: null,
    published: true,
  },
  {
    id: 'lesson-g11-u5-01',
    title: 'Grade 11 – Unit 05: Simple Web Design (HTML) – 1st Class',
    description:
      'Step-by-step introduction to HyperText Markup Language (HTML) fundamentals, document tags, and webpage structure tailored for Sri Lankan GCE O/L Tamil Medium students.',
    grade: 11,
    unitId: 'g11-u5',
    unitNumber: 5,
    unitName: 'Simple Web Design (HTML)',
    lessonNumber: 1,
    youtubeUrl: 'https://youtu.be/lSRHcWDHSPg',
    youtubeVideoId: 'lSRHcWDHSPg',
    thumbnail: './images/g11u5.jpg',
    duration: null,
    published: true,
  },
  {
    id: 'lesson-ol-revision-intro',
    title: '2026 Revision + Paper Class – Intro Session',
    description:
      'Overview of the 2026 GCE O/L ICT Revision & Paper Class structure, exam answer strategy, and study roadmap for achieving an "A" grade.',
    grade: 11,
    unitId: 'g11-u1',
    unitNumber: 0,
    unitName: 'Exam Revision & Paper Class',
    lessonNumber: 1,
    youtubeUrl: 'https://youtu.be/oUjb4Wezl30',
    youtubeVideoId: 'oUjb4Wezl30',
    thumbnail: './images/paperclass.png',
    duration: null,
    published: true,
  },
];

/**
 * Tutorials & Past Papers start empty until real Google Drive PDF links are provided
 * or published through the Admin Dashboard (no fabricated PDF files).
 */
export const INITIAL_TUTORIALS = [];

export const PAST_PAPER_CATEGORIES = [
  { id: 'all', label: 'All Categories', icon: 'fa-layer-group' },
  { id: 'g10-practice', label: 'Grade 10 Practice Papers', icon: 'fa-file-pen' },
  { id: 'g11-practice', label: 'Grade 11 Practice Papers', icon: 'fa-file-pen' },
  { id: 'ol-past', label: 'GCE O/L Past Papers', icon: 'fa-file-lines' },
  { id: 'model', label: 'Model Papers', icon: 'fa-file-circle-check' },
  { id: 'marking', label: 'Marking Schemes', icon: 'fa-clipboard-check' },
];

export const INITIAL_PAST_PAPERS = [];

/**
 * Verified original IWA Books preserved from the repository's existing index.html.
 */
export const INITIAL_BOOKS = [
  {
    id: 'book-grade-10-notes',
    name: 'Grade 10 ICT Notes Book',
    subtitle: 'ICT Grade 10 – Complete Short Notes Book (Tamil Medium)',
    grade: 'Grade 10',
    gradeNumber: 10,
    priceLkr: 2500,
    available: true,
    badge: 'New Edition',
    coverImage: './images/g10book.jpg',
    description:
      'All 09 units of the Grade 10 GCE O/L ICT syllabus organized into concise, student-friendly Tamil Medium short notes for fast understanding and exam revision.',
    tamilSummary:
      'தரம் 10 பாடப்பரப்பிலுள்ள 09 அலகுகளையும் Short Notes ஆக மாற்றி இந்த புத்தகம் வடிவமைக்கப்பட்டுள்ளது.',
    features: [
      'Covers all 09 Grade 10 ICT Syllabus units completely',
      'Simple Tamil Medium explanations with visual diagrams',
      'Exam-focused summaries for rapid term and O/L revision',
      'Designed specifically by HM. Ahshaan for Sri Lankan O/L students',
    ],
  },
  {
    id: 'book-grade-11-notes',
    name: 'Grade 11 ICT Notes Book',
    subtitle: 'ICT Grade 11 – Complete Short Notes Book (Tamil Medium)',
    grade: 'Grade 11',
    gradeNumber: 11,
    priceLkr: 2500,
    available: true,
    badge: 'New Edition',
    coverImage: './images/g11book.jpg',
    description:
      'All 06 units of the Grade 11 GCE O/L ICT syllabus—including Pascal Programming, SDLC, Multimedia Applications, and HTML—crafted into structured Tamil Medium short notes.',
    tamilSummary:
      'தரம் 11 பாடப்பரப்பிலுள்ள 06 அலகுகளையும் Short Notes ஆக மாற்றி இந்த புத்தகம் வடிவமைக்கப்பட்டுள்ளது.',
    features: [
      'Covers all 06 Grade 11 ICT Syllabus units completely',
      'Clear Pascal programming & HTML code examples',
      'Exam presentation tips aligned with O/L marking expectations',
      'Designed specifically by HM. Ahshaan for Sri Lankan O/L students',
    ],
  },
];

export const FEATURE_CARDS = [
  {
    title: 'Video Lessons',
    icon: 'fa-circle-play',
    description:
      'Structured Tamil Medium YouTube lessons organized by Grade 10 & Grade 11 syllabus units.',
    route: '#/lessons',
    cta: 'Explore Lessons',
  },
  {
    title: 'Tutorials & Notes',
    icon: 'fa-file-pdf',
    description:
      'Unit-by-unit PDF tutorials, revision sheets, and practical guides with instant preview.',
    route: '#/syllabus',
    cta: 'Browse Units',
  },
  {
    title: 'Past Papers',
    icon: 'fa-file-lines',
    description:
      'GCE O/L past papers, model papers, practice sets, and marking schemes ready to download.',
    route: '#/past-papers',
    cta: 'Open Library',
  },
  {
    title: 'IWA Books',
    icon: 'fa-book-open',
    description:
      'Original Grade 10 & Grade 11 ICT Short Notes Books crafted for Sri Lankan O/L learners.',
    route: '#/books',
    cta: 'Visit Bookstore',
  },
];

/* ---------- Shared Query Helpers (Single Source of Truth) ---------- */

export function getCourseByGrade(grade) {
  return COURSES.find((c) => c.grade === Number(grade)) || null;
}

export function getAllUnits() {
  return COURSES.flatMap((c) => c.units);
}

export function getUnitById(unitId) {
  return getAllUnits().find((u) => u.id === unitId) || null;
}

export function getLessonsForUnit(unitId) {
  return INITIAL_LESSONS.filter((l) => l.published && l.unitId === unitId);
}

export function getTutorialsForUnit(unitId) {
  return INITIAL_TUTORIALS.filter((t) => t.published && t.unitId === unitId);
}

export function getLessonById(lessonId) {
  return INITIAL_LESSONS.find((l) => l.published && l.id === lessonId) || null;
}

export function getBookById(bookId) {
  return INITIAL_BOOKS.find((b) => b.id === bookId) || null;
}
