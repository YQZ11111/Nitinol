export default {
  // General
  app: {
    name: '涅缇诺',
    nameEn: 'Nitinol',
  },

  // Navigation
  nav: {
    home: 'Home',
    appointment: 'Appointment',
    ai: 'AI Assistant',
    about: 'About Us',
    login: 'Login',
    my: 'My',
    profile: 'Profile',
  },

  // Login Page
  login: {
    title: 'Welcome Back',
    subtitle: 'Please login to your account',
    phonePlaceholder: 'Enter phone number',
    emailPlaceholder: 'Enter email',
    codePlaceholder: 'Enter verification code',
    passwordPlaceholder: 'Enter password',
    sendCode: 'Send Code',
    resendCode: 'Resend in {seconds}s',
    login: 'Login',
    register: 'Register',
    phoneLogin: 'Phone Login',
    emailLogin: 'Email Login',
    wechatLogin: 'WeChat Login',
    qqLogin: 'QQ Login',
    passwordLogin: 'Password Login',
    codeLogin: 'Code Login',
    noAccount: "Don't have an account?",
    hasAccount: 'Already have an account?',
    forgotPassword: 'Forgot password?',
    rememberMe: 'Remember me',
    or: 'Or login with',
    agreeTerms: 'By logging in, you agree to our',
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
    and: 'and',
    qrCodePlaceholder: 'QR Code Area',
    qrCodeTip: 'Scan QR code with App to login',
    backToCodeLogin: 'Back to Code Login',
  },

  // Register Page
  register: {
    subtitle: 'Create Your New Account',
    step1: 'Verify Identity',
    step2: 'Set Information',
    verify: 'Verify & Continue',
    nickname: 'Nickname',
    nicknamePlaceholder: 'Enter nickname',
    password: 'Set Password',
    passwordPlaceholder: 'Enter password',
    confirmPassword: 'Confirm Password',
    confirmPasswordPlaceholder: 'Enter password again',
    passwordRule: 'Password must be 6-18 letters or numbers',
    submit: 'Complete Registration',
    back: 'Back',
    backToVerify: 'Back to Verification',
    hasAccount: 'Already have an account?',
    toLogin: 'Login',
    nicknameRequired: 'Please enter nickname',
    passwordFormatError: 'Password must be 6-18 letters or numbers',
    passwordNotMatch: 'Passwords do not match',
    orRegister: 'Or register with',
    wechatRegister: 'WeChat Register',
    qqRegister: 'QQ Register',
    qrCodeTip: 'Scan QR code with App to register',
    phoneRegister: 'Phone Register',
    emailRegister: 'Email Register',
  },

  // 404 Page
  notfound: {
    title: 'Page Lost',
    subtitle: 'Page Not Found',
    description:
      'Sorry, the page you are looking for does not exist or has been removed. Please check the URL or return to the home page.',
    backHome: 'Back to Home',
    goBack: 'Go Back',
    needHelp: 'Need help?',
    contactUs: 'Contact Us',
  },

  // AI Page
  ai: {
    title: 'Nitinol · Smart Medical Assistant',
    subtitle: 'Making healthcare simpler, health within reach',
    newChat: 'New Chat',
    history: 'History',
    inputPlaceholder: 'Ask Nitinol...',
    inputTip: 'Enter to send · Shift+Enter for new line',
    send: 'Send',
    welcomeMessage:
      'Hello, I am your smart medical assistant Nitinol. How can I help you today? You can describe your symptoms or upload your medical report.',
    thinking: 'Nitinol is thinking...',
    today: 'Today',
    yesterday: 'Yesterday',
    daysAgo: '{days} days ago',
    weekAgo: '1 week ago',
    messagesCount: '{count} messages',
    inProgress: 'In Progress',
    placeholderHints: [
      'Check hospital announcements for Qingming Festival...',
      'I have a headache this morning...',
      'What to do if bitten by a snake...',
      'Can I use Wuhan medical insurance here...',
      'Having insomnia lately, any suggestions...',
      'Help me schedule a physical exam...',
      'Ask the lovely Nitinol...',
      'Help me interpret my medical report...',
    ],
    sessions: {
      dizziness: {
        title: 'Dizziness Consultation',
        preview:
          'Dizziness may be related to blood pressure, cervical spine, or sleep quality...',
      },
      checkup: {
        title: 'Medical Report Analysis',
        preview:
          'Your liver function ALT is slightly elevated, recheck recommended...',
      },
      fever: {
        title: 'Child Fever Treatment',
        preview:
          'Below 38.5°C, physical cooling recommended, drink more water...',
      },
      insurance: {
        title: 'Insurance Reimbursement',
        preview:
          'Cross-region medical care requires prior registration, reimbursement rate...',
      },
      appointment: {
        title: 'Appointment Help',
        preview: 'Recommended Shanghai Ruijin Hospital Cardiology for you...',
      },
      insomnia: {
        title: 'Insomnia Advice',
        preview: 'Put down your phone 1 hour before bed, you can try...',
      },
    },
    // Quick Entry Mode Greetings
    modeGreetings: {
      elderly: {
        title: 'Elderly Mode',
        message:
          'Hello! I am Nitinol, glad to serve you. Here, you can consult me about health issues anytime via voice or text. The font has been enlarged and the interface simplified. What brings you here today?',
      },
      children: {
        title: 'Children Zone',
        message:
          'Welcome to the Children Health Zone! I am Nitinol, dedicated to helping parents take care of their little ones. How old is your child? Any symptoms you need help analyzing?',
      },
      traveler: {
        title: 'Cross-region Medical Care',
        message:
          'Hello! I am Nitinol, specialized in helping friends seeking medical care in different cities. I can help you check insurance policies, recommend local hospitals, and answer reimbursement questions. Which city are you currently in?',
      },
      fever: {
        title: 'Cold & Fever',
        message:
          'Hello! Do you have a cold or fever? Please tell me: What is your temperature? Any other symptoms like cough, sore throat, or runny nose? This helps me give you more accurate advice.',
      },
      pediatric: {
        title: 'Pediatric Emergency',
        message:
          'Hello! Pediatric emergency zone is now active. What is the situation with your child? What is the temperature? How is their mental state? Please describe in detail, and I will help you assess the urgency.',
      },
    },
  },

  // Home Page
  home: {
    banners: {
      main: {
        title: 'Nitinol · Your Smart Medical Assistant',
        subtitle: 'Making healthcare simpler, health within reach',
        action: 'Try Now',
      },
      elderly: {
        title: 'Elderly Mode Launched',
        subtitle: 'Large font · Voice assistant · One-click help',
        action: 'Switch Mode',
      },
      traveler: {
        title: 'Cross-region Medical Care',
        subtitle: 'Insurance query · Transfer guide · Accommodation tips',
        action: 'Learn More',
      },
      children: {
        title: 'Child Health Guardian',
        subtitle: 'Pediatric hospitals · Vaccination · Growth records',
        action: 'Enter Zone',
      },
      fever: {
        title: 'Cold & Fever Consultation',
        subtitle: 'Symptom check · Medication guidance · Medical advice',
        action: 'Consult Now',
      },
      pediatric: {
        title: 'Pediatric Emergency Channel',
        subtitle: '24/7 online · Emergency assessment · Fast triage',
        action: 'Get Help',
      },
    },
    search: {
      placeholder: 'Search hospitals, departments, doctors or diseases',
      hotSearch: 'Hot Search',
      button: 'Search',
      tags: [
        'Cold & Fever',
        'Pediatric Emergency',
        'Dental',
        'Checkup Center',
        'Psychology',
        'Obstetrics',
      ],
    },
    location: {
      current: 'Current Location',
      hotCities: 'Hot Cities',
    },
    userGroups: {
      elderly: {
        title: 'Elderly Mode',
        subtitle: 'Large font · Voice assistant · One-click help',
      },
      children: {
        title: 'Children Zone',
        subtitle: 'Pediatric hospitals · Vaccination · Growth records',
      },
      traveler: {
        title: 'Cross-region Care',
        subtitle: 'Insurance query · Transfer guide · Accommodation tips',
      },
    },
    hospitals: {
      title: 'Top Hospitals Nationwide',
      top: 'Grade A Tertiary',
      rank1: 'No.1 Nationwide',
      southwest: 'Southwest Authority',
      hematology: 'Top Hematology',
      southChina: 'South China Center',
      available: 'Available',
      full: 'Full',
      busy: 'Busy',
    },
    local: {
      title: 'Local Specialties',
    },
    footer: {
      slogan: 'Nitinol · Your Smart Medical Assistant',
      copyright: '© 2026 Nitinol. All rights reserved.',
      about: 'About',
      support: 'Support',
      cooperation: 'Cooperation',
      links: {
        about: 'About Us',
        contact: 'Contact Us',
        privacy: 'Privacy Policy',
        terms: 'Terms of Service',
        origin: 'Project Origin',
        whitepaper: 'Whitepaper',
        join: 'Join Us',
        guide: 'User Guide',
        feedback: 'Feedback',
        hospital: 'Hospital Partnership',
        api: 'Developer API',
        business: 'Business Contact',
      },
    },
    // City Selection
    city: {
      select: 'Select City',
      current: 'Current Location',
      district: 'District',
      hot: 'Hot Cities',
      all: 'All Cities',
      search: 'Search City',
      relocate: 'Relocate',
      noResult: 'No cities found',
    },
    // Air Quality
    aqi: {
      title: 'Air Quality',
      level1: 'Excellent',
      level2: 'Good',
      level3: 'Light Pollution',
      level4: 'Moderate Pollution',
      level5: 'Heavy Pollution',
      level6: 'Severe Pollution',
    },
    // Health Index
    healthIndex: {
      title: 'Health Index',
      respiratory: 'Respiratory',
      good: 'Good',
      moderate: 'Moderate',
      poor: 'Poor',
    },
    // Smart Features
    smartFeatures: {
      title: 'Smart Services',
      records: {
        title: 'Medical Records',
        desc: 'Unified management of hospital records',
        action: 'View Records',
      },
      medication: {
        title: 'Medication Reminder',
        desc: 'Smart medication time reminders',
        action: 'Set Reminder',
      },
      appointments: {
        title: 'Appointment Management',
        desc: 'One-click management of all appointments',
        action: 'View Appointments',
      },
      healthRecords: {
        title: 'Health Records',
        desc: 'Automatic archiving of medical reports',
        action: 'Upload Report',
      },
    },
    // Medical News
    news: {
      title: 'Medical Updates',
      more: 'Browse More News',
      types: {
        notice: 'Notice',
        urgent: 'Urgent',
        feature: 'New Feature',
      },
      items: {
        item1: {
          title: 'Outpatient Schedule Adjustment for Qingming Festival',
          hospital: "First People's Hospital",
          type: 'notice',
        },
        item2: {
          title: 'Pediatric Night ER Moved to Building A',
          hospital: 'Pudong Central Hospital',
          type: 'urgent',
        },
        item3: {
          title: 'New Online Follow-up Service for Chronic Patients',
          hospital: 'City TCM Hospital',
          type: 'feature',
        },
      },
    },
    // Emergency
    emergency: {
      title: 'Emergency Channel',
      subtitle: '24/7 Life Guardian',
      desc: 'Sudden illness? Open green channel immediately',
      types: {
        snake: {
          title: 'Snake/Insect Bite',
          desc: 'Upload photo for quick identification',
        },
        injury: {
          title: 'Accidental Injury',
          desc: 'Emergency treatment guide',
        },
        heart: { title: 'Heart Discomfort', desc: 'Quick emergency contact' },
        poison: {
          title: 'Poisoning Emergency',
          desc: 'Poison identification and treatment',
        },
      },
      action: 'Get Help Now',
      call120: 'Call 120',
      aiAssist: 'AI Emergency Assist',
    },
    // Local Specialties
    localSpecialties: {
      title: 'Local Specialties',
      departments: {
        dental: 'Dental',
        pediatric: 'Pediatrics',
        psychology: 'Psychology',
        gynecology: 'Gynecology',
      },
    },
    // AI Assistant
    ai: {
      subtitle: 'AI POWERED',
      name: 'Nitinol',
      description:
        'Your intelligent medical assistant, ready to answer health questions, assist with appointment booking, and interpret medical reports. Powered by advanced AI technology, providing professional and warm medical services.',
      tags: {
        symptom: 'Symptom Check',
        guide: 'Medical Guide',
        report: 'Report Analysis',
      },
      startChat: 'Start Chat',
      quickBook: 'Quick Book',
    },
    // Top Hospitals
    topHospitals: {
      title: 'Top Hospitals',
      subtitle:
        'Nationwide top Grade A tertiary hospitals with authoritative experts',
      viewAll: 'View All',
      bookNow: 'Book Now',
      guide: 'Hospital Guide',
      distance: 'Distance',
      hospitals: {
        xiehe: {
          name: 'Peking Union Medical College Hospital',
          tags: ['Grade A Tertiary', 'No.1 Nationwide'],
        },
        huaxi: {
          name: 'West China Hospital',
          tags: ['Southwest Authority', 'Grade A Tertiary'],
        },
        ruijin: {
          name: 'Ruijin Hospital',
          tags: ['Top Hematology', 'Grade A Tertiary'],
        },
        zhongshan: {
          name: 'First Affiliated Hospital of SYSU',
          tags: ['South China Center', 'Grade A Tertiary'],
        },
      },
      status: {
        available: 'Available',
        full: 'Full',
        busy: 'Busy',
      },
    },
  },

  // Appointment Page
  appointment: {
    title: 'Book Appointment',
    selectHospital: 'Select Hospital',
    selectDepartment: 'Select Department',
    selectDoctor: 'Select Doctor',
    selectDate: 'Select Date',
    selectTime: 'Select Time',
    hospitalInfo: 'Hospital Info',
    address: 'Address',
    phone: 'Phone',
    website: 'Website',
    departments: 'Departments',
    viewMode: {
      month: 'Month View',
      week: 'Week View',
    },
    timeSlot: {
      morning: 'Morning',
      afternoon: 'Afternoon',
    },
    status: {
      available: 'Available',
      full: 'Full',
      closed: 'Closed',
      off: 'Off',
      noSchedule: 'No Schedule',
    },
    doctor: {
      title: 'Title',
      specialty: 'Specialty',
      price: 'Fee',
      patients: 'Booked',
    },
    weekDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    book: 'Book Now',
    confirm: 'Confirm',
    cancel: 'Cancel',
    prevMonth: 'Prev',
    nextMonth: 'Next',
    prevWeek: 'Prev',
    nextWeek: 'Next',
    // Hospital Data
    hospitals: {
      huashan: {
        name: 'Huashan Hospital Affiliated to Fudan University',
        address: "No. 12 Wulumuqi Middle Road, Jing'an District, Shanghai",
        description: 'No.1 Neurosurgery, Top Dermatology',
      },
      ruijin: {
        name: 'Ruijin Hospital Affiliated to Shanghai Jiao Tong University School of Medicine',
        address: 'No. 197 Ruijin Second Road, Huangpu District, Shanghai',
        description: 'Top 3 Comprehensive, Top Hematology',
      },
      xinhua: {
        name: 'Xinhua Hospital Affiliated to Shanghai Jiao Tong University School of Medicine',
        address: 'No. 1665 Kongjiang Road, Yangpu District, Shanghai',
        description: 'Top Pediatrics, Complete Adult Departments',
      },
      zhongshan: {
        name: 'Zhongshan Hospital Affiliated to Fudan University',
        address: 'No. 180 Fenglin Road, Xuhui District, Shanghai',
        description: 'Leading Cardiology, Strong Comprehensive',
      },
      changzheng: {
        name: 'Changhai Hospital (Second Affiliated Hospital of Naval Medical University)',
        address: 'No. 415 Fengyang Road, Huangpu District, Shanghai',
        description: 'Top Orthopedics, Military Grade A Tertiary',
      },
    },
    // Department Categories
    categories: {
      internal: 'Internal Medicine',
      surgical: 'Surgery',
      womenChildren: 'Women & Children',
      traditional: 'TCM',
      other: 'Others',
    },
    // Department List
    departmentList: {
      cardiology: 'Cardiology',
      neurology: 'Neurology',
      gastroenterology: 'Gastroenterology',
      respiratory: 'Respiratory Medicine',
      endocrinology: 'Endocrinology',
      nephrology: 'Nephrology',
      generalSurgery: 'General Surgery',
      neurosurgery: 'Neurosurgery',
      orthopedic: 'Orthopedics',
      cardiacSurgery: 'Cardiac Surgery',
      obstetrics: 'Obstetrics',
      gynecology: 'Gynecology',
      pediatrics: 'Pediatrics',
      traditionalChinese: 'TCM',
      acupuncture: 'Acupuncture',
      dermatology: 'Dermatology',
      ophthalmology: 'Ophthalmology',
      ent: 'ENT',
      stomatology: 'Stomatology',
      oncology: 'Oncology',
    },
    // Doctor Titles
    doctorTitles: {
      chief: 'Chief Physician',
      associateChief: 'Associate Chief Physician',
      attending: 'Attending Physician',
      resident: 'Resident Physician',
    },
    // Doctor Tags
    tags: {
      expert: 'Expert',
      stateAllowance: 'State Allowance',
      professor: 'Professor',
      doctoralSupervisor: 'PhD Supervisor',
      excellent: 'Excellent',
      returnee: 'Returnee',
      youngExpert: 'Young Expert',
    },
    // Specialties
    specialties: {
      coronary: 'Coronary disease, hypertension, arrhythmia',
      stroke: "Cerebrovascular disease, headache, epilepsy, Parkinson's",
      digestive: 'Gastrointestinal, hepatobiliary diseases, endoscopy',
      respiratory: 'Chronic cough, asthma, lung infections',
      diabetes: 'Diabetes, thyroid disorders, obesity',
      kidney: 'Nephritis, renal failure, dialysis',
      generalSurgery: 'Thyroid, breast, gastrointestinal surgery',
      neurosurgery: 'Brain tumors, cerebrovascular, spine diseases',
      orthopedic: 'Joint replacement, spine, sports injuries',
      cardiacSurgery:
        'Congenital heart disease, coronary disease, valve disease',
      obstetrics: 'High-risk pregnancy, prenatal diagnosis, delivery',
      gynecology: 'Gynecological tumors, endocrine, minimally invasive',
      pediatrics: 'Common pediatric diseases, child care, neonatal',
      tcm: 'TCM internal medicine, gynecology, tumor conditioning',
      acupuncture: 'Acupuncture for pain, neurological disorders',
      dermatology: 'Skin diseases, STDs, cosmetic dermatology',
      ophthalmology: 'Cataract, glaucoma, fundus diseases',
      ent: 'Rhinitis, pharyngitis, hearing disorders',
      stomatology: 'Dental pulp, orthodontics, implants',
      oncology: 'Chemotherapy, targeted therapy, palliative care',
    },
    // Confirm Modal
    confirmModal: {
      title: 'Confirm Appointment',
      hospital: 'Hospital',
      department: 'Department',
      doctor: 'Doctor',
      date: 'Date',
      time: 'Time',
      fee: 'Fee',
      patientName: 'Patient Name',
      patientPhone: 'Patient Phone',
      idCard: 'ID Number',
      submit: 'Confirm Booking',
      back: 'Back',
      success: 'Booking Successful',
      successMessage:
        'Your appointment has been confirmed. Please arrive on time.',
      viewOrder: 'View Order',
      continue: 'Continue Booking',
    },
  },

  // About Page
  about: {
    title: 'NITINOL',
    subtitle: 'Nitinol: The Warmth of Smart Healthcare',
    since: 'SINCE 2026 · NITINOL',
    vision: {
      1: {
        tag: 'Vision 01 / Accessibility',
        title: 'Healthcare Equality: Eliminating Geographic Barriers',
        content1:
          'We deeply understand that top medical resources are often highly concentrated. Nitinol is committed to breaking geographical barriers through AI-driven precise triage and remote connection, allowing every patient in remote areas to access expert advice.',
        highlight:
          'No matter where you are, every life deserves equal professional care.',
      },
      2: {
        tag: 'Vision 02 / Inclusion',
        title: 'Digital Companion: Bridging the Generation Gap',
        content1:
          'The original intention of technology is to serve. We have specially optimized the emotional dialogue interaction engine for the elderly, eliminating complex form operations. Let seniors interact with AI in the most natural way and get warm, clear medical guidance.',
        highlight:
          'Technology should not be a barrier, but a bridge guiding seniors to health.',
      },
      3: {
        tag: 'Vision 03 / Critical',
        title: '"Rescue, within 15 seconds."',
        content1:
          'For sudden emergencies like snake bites and acute poisoning, we have connected to the nation\'s first "Life Visual Recognition Island". Through real-time image analysis and LBS dispatching, Nitinol can instantly match experts and open green channels. In the race against time, we are your last certainty.',
        highlight:
          'We are not just navigation, but your first responder in critical moments.',
      },
    },
    ecosystem: {
      title: 'Ecosystem: Connecting Islands of Life',
      subtitle: 'Global Medical Ecosystem',
      hospitals: {
        title: 'Hospitals Being Integrated',
        list: [
          {
            name: 'Ruijin Hospital, Shanghai Jiao Tong University',
            status: 'Deep Integration',
          },
          {
            name: 'West China Hospital, Sichuan University',
            status: 'Technical Review',
          },
          {
            name: 'Zhongshan Hospital, Fudan University',
            status: 'Data Simulation',
          },
          {
            name: 'Peking Union Medical College Hospital',
            status: 'Architecture Testing',
          },
        ],
      },
      invite: {
        title: 'We Invite Medical Institutions to Join',
        content:
          'Nitinol seeks to establish deep connections with medical institutions pursuing excellence. Through our triage engine, you can optimize patient distribution and reserve core expert resources for the most needed complex cases, jointly building a new digital smart healthcare infrastructure.',
        apply: 'Apply to Join',
        download: 'Download Partnership Guide',
      },
    },
    growth: {
      title: 'Growth Journey',
      subtitle: 'Impact Statistics',
      activeUsers: 'Active Users',
      chart: {
        months: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
        seriesName: 'Active Users',
      },
    },
    footer: {
      mission: 'Dedicated to the Resilient Return of Human Health',
      contact: 'Contact Email',
      location: 'Shanghai · Pudong XinYv Lab',
      project: 'Nitinol Project 2026',
    },
    stats: {
      users: 'Total Users Served',
      hospitals: 'Partner Hospitals',
      satisfaction: 'User Satisfaction',
      response: 'Avg Response Time',
    },
    partners: {
      title: 'Partner Hospitals',
      status: {
        connected: 'Deep Integration',
        review: 'Technical Review',
        simulation: 'Data Simulation',
        testing: 'Architecture Testing',
      },
    },
  },

  // Language
  language: {
    zh: '中文',
    en: 'English',
  },
}
