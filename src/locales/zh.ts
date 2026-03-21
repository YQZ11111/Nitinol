export default {
  // 通用
  app: {
    name: '涅缇诺',
    nameEn: 'Nitinol',
  },

  // 导航
  nav: {
    home: '首页',
    appointment: '预约挂号',
    ai: 'AI入口',
    about: '关于我们',
    login: '去登录',
    my: '我的',
    profile: '个人中心',
  },

  // 登录页
  login: {
    title: '欢迎回来',
    subtitle: '请登录您的账户',
    phonePlaceholder: '请输入手机号',
    emailPlaceholder: '请输入邮箱',
    codePlaceholder: '请输入验证码',
    passwordPlaceholder: '请输入密码',
    sendCode: '发送验证码',
    resendCode: '{seconds}秒后重发',
    login: '登录',
    register: '注册',
    phoneLogin: '手机登录',
    emailLogin: '邮箱登录',
    wechatLogin: '微信登录',
    qqLogin: 'QQ登录',
    passwordLogin: '密码登录',
    codeLogin: '验证码登录',
    noAccount: '还没有账户？',
    hasAccount: '已有账户？',
    forgotPassword: '忘记密码？',
    rememberMe: '记住我',
    or: '或使用以下方式登录',
    agreeTerms: '登录即表示您同意',
    terms: '服务条款',
    privacy: '隐私政策',
    and: '和',
    qrCodePlaceholder: '二维码区域',
    qrCodeTip: '请使用App扫描二维码登录',
    backToCodeLogin: '返回验证码登录',
  },

  // 注册页
  register: {
    subtitle: '创建您的新账户',
    step1: '验证身份',
    step2: '设置信息',
    verify: '验证并继续',
    nickname: '昵称',
    nicknamePlaceholder: '请输入昵称',
    password: '设置密码',
    passwordPlaceholder: '请输入密码',
    confirmPassword: '确认密码',
    confirmPasswordPlaceholder: '请再次输入密码',
    passwordRule: '密码需为6-18位英文字母或数字',
    submit: '完成注册',
    back: '返回上一步',
    backToVerify: '返回身份验证',
    hasAccount: '已有账户？',
    toLogin: '去登录',
    nicknameRequired: '请输入昵称',
    passwordFormatError: '密码需为6-18位英文字母或数字',
    passwordNotMatch: '两次输入的密码不一致',
    orRegister: '或使用以下方式注册',
    wechatRegister: '微信注册',
    qqRegister: 'QQ注册',
    qrCodeTip: '请使用App扫描二维码注册',
    phoneRegister: '手机注册',
    emailRegister: '邮箱注册',
  },

  // 404页
  notfound: {
    title: '页面走丢了',
    subtitle: '页面未找到',
    description:
      '抱歉，您访问的页面不存在或已被移除。请检查网址是否正确，或返回首页继续浏览。',
    backHome: '返回首页',
    goBack: '返回上一页',
    needHelp: '需要帮助？',
    contactUs: '联系我们',
  },

  // AI页面
  ai: {
    title: '涅缇诺 · 智能医疗助理',
    subtitle: '让就医更简单，让健康触手可及',
    newChat: '新建咨询',
    history: '历史会话',
    inputPlaceholder: '询问涅缇诺...',
    inputTip: 'Enter 发送 · Shift+Enter 换行',
    send: '发送',
    welcomeMessage:
      '您好，我是您的智能医疗助理涅缇诺。请问今天有什么可以帮您？您可以描述症状，或者上传体检报告。',
    thinking: '涅缇诺正在思考...',
    today: '今天',
    yesterday: '昨天',
    daysAgo: '{days}天前',
    weekAgo: '1周前',
    messagesCount: '{count} 条对话',
    inProgress: '进行中',
    placeholderHints: [
      '帮我看看医院在清明节期间的公告…',
      '我今天早上起来有点头痛…',
      '被蛇咬伤怎么办…',
      '武汉的医保在这里可以用吗…',
      '最近总是失眠，有什么建议…',
      '帮我预约一下体检…',
      '问问可爱的涅缇诺…',
      '帮我解读一下体检报告…',
    ],
    sessions: {
      dizziness: {
        title: '头晕症状咨询',
        preview: '头晕可能与血压、颈椎或睡眠质量有关...',
      },
      checkup: {
        title: '体检报告解读',
        preview: '您的肝功能指标ALT略高，建议复查...',
      },
      fever: {
        title: '儿童发烧处理',
        preview: '38.5度以下建议物理降温，多喝水...',
      },
      insurance: {
        title: '医保报销问题',
        preview: '异地就医需要提前备案，报销比例...',
      },
      appointment: {
        title: '预约挂号帮助',
        preview: '已为您推荐上海瑞金医院心内科...',
      },
      insomnia: {
        title: '失眠调理建议',
        preview: '建议睡前1小时放下手机，可以尝试...',
      },
    },
    // 快捷入口模式问候语
    modeGreetings: {
      elderly: {
        title: '长辈模式',
        message:
          '您好！我是涅缇诺，很高兴为您服务。在这里，您可以用语音或文字随时向我咨询健康问题。字体已经调大，操作也更简单。请问您今天哪里不舒服？',
      },
      children: {
        title: '儿童专区',
        message:
          '欢迎来到儿童健康专区！我是涅缇诺，专门帮助爸爸妈妈照顾小朋友的健康。宝宝多大了？有什么症状需要我帮忙分析的吗？',
      },
      traveler: {
        title: '异地就医',
        message:
          '您好！我是涅缇诺，专门帮助异地就医的朋友。我可以帮您查询医保政策、推荐当地医院、解答报销问题。您目前在哪个城市就医？',
      },
      fever: {
        title: '感冒发烧',
        message:
          '您好！感冒发烧了吗？请先告诉我：体温多少度？有没有其他症状，比如咳嗽、喉咙痛、流鼻涕？这样我能给您更准确的建议。',
      },
      pediatric: {
        title: '儿科急诊',
        message:
          '您好！儿科急诊专区已开启。孩子现在什么情况？体温多少？精神状态怎么样？请尽量详细描述，我会帮您判断紧急程度。',
      },
    },
  },

  // 首页
  home: {
    banners: {
      main: {
        title: '涅缇诺 · 您的智能医疗助理',
        subtitle: '让就医更简单，让健康触手可及',
        action: '立即体验',
      },
      elderly: {
        title: '长辈模式上线',
        subtitle: '大字体 · 语音助手 · 一键求助',
        action: '切换模式',
      },
      traveler: {
        title: '异地就医无忧',
        subtitle: '医保查询 · 转诊指南 · 住宿推荐',
        action: '了解更多',
      },
      children: {
        title: '儿童健康守护',
        subtitle: '儿科医院 · 疫苗接种 · 成长记录',
        action: '进入专区',
      },
      fever: {
        title: '感冒发烧咨询',
        subtitle: '症状自查 · 用药指导 · 就医建议',
        action: '立即咨询',
      },
      pediatric: {
        title: '儿科急诊通道',
        subtitle: '24小时在线 · 紧急评估 · 快速分诊',
        action: '快速求助',
      },
    },
    search: {
      placeholder: '搜索医院、科室、医生或疾病',
      hotSearch: '热门搜索',
      button: '搜索',
      tags: [
        '感冒发烧',
        '儿科急诊',
        '口腔科',
        '体检中心',
        '心理咨询',
        '妇产科',
      ],
    },
    location: {
      current: '当前定位',
      hotCities: '热门城市',
    },
    userGroups: {
      elderly: {
        title: '长辈模式',
        subtitle: '大字体 · 语音助手 · 一键求助',
      },
      children: {
        title: '儿童专区',
        subtitle: '儿科医院 · 疫苗接种 · 成长记录',
      },
      traveler: {
        title: '异地就医',
        subtitle: '医保查询 · 转诊指南 · 住宿推荐',
      },
    },
    hospitals: {
      title: '全国顶尖医院',
      top: '综合三甲',
      rank1: '全国第一',
      southwest: '西南权威',
      hematology: '血液科强',
      southChina: '华南中心',
      available: '有号',
      full: '约满',
      busy: '繁忙',
    },
    local: {
      title: '本地特色专科',
    },
    footer: {
      slogan: '涅缇诺 · 您的智能医疗助理',
      copyright: '© 2026 Nitinol. All rights reserved.',
      about: '关于',
      support: '支持',
      cooperation: '合作',
      links: {
        about: '关于我们',
        contact: '联系我们',
        privacy: '隐私政策',
        terms: '服务条款',
        origin: '项目起源',
        whitepaper: '技术白皮书',
        join: '加入我们',
        guide: '使用指南',
        feedback: '意见反馈',
        hospital: '医院入驻',
        api: '开发者API',
        business: '联系商务',
      },
    },
    // 城市选择
    city: {
      select: '选择城市',
      current: '当前定位',
      district: '区域',
      hot: '热门城市',
      all: '全部城市',
      search: '搜索城市',
      relocate: '重新定位',
      noResult: '未找到相关城市',
    },
    // 空气质量
    aqi: {
      title: '空气质量',
      level1: '优',
      level2: '良',
      level3: '轻度污染',
      level4: '中度污染',
      level5: '重度污染',
      level6: '严重污染',
    },
    // 健康指数
    healthIndex: {
      title: '健康指数',
      respiratory: '呼吸道',
      good: '适宜',
      moderate: '一般',
      poor: '不宜',
    },
    // 智能功能
    smartFeatures: {
      title: '智能服务',
      records: {
        title: '电子病历',
        desc: '统一管理各院病历',
        action: '查看病历',
      },
      medication: {
        title: '用药提醒',
        desc: '智能用药时间提醒',
        action: '设置提醒',
      },
      appointments: {
        title: '预约管理',
        desc: '一键管理所有预约',
        action: '查看预约',
      },
      healthRecords: {
        title: '健康档案',
        desc: '体检报告自动归档',
        action: '上传报告',
      },
    },
    // 医疗动态
    news: {
      title: '医疗动态',
      more: '浏览更多资讯',
      types: {
        notice: '公告',
        urgent: '紧急',
        feature: '新功能',
      },
      items: {
        item1: {
          title: '清明节期间门诊排班调整公告',
          hospital: '本市第一人民医院',
          type: 'notice',
        },
        item2: {
          title: '儿科夜间急诊搬迁至新大楼 A 区',
          hospital: '浦东中心医院',
          type: 'urgent',
        },
        item3: {
          title: '本院新增线上复诊服务，方便慢病患者',
          hospital: '市中医院',
          type: 'feature',
        },
      },
    },
    // 紧急救助
    emergency: {
      title: '紧急救助通道',
      subtitle: '24小时生命守护',
      desc: '突发急症？立即开启绿色通道',
      types: {
        snake: { title: '蛇虫咬伤', desc: '上传照片快速识别' },
        injury: { title: '意外伤害', desc: '紧急处理指南' },
        heart: { title: '心脏不适', desc: '快速联系急救' },
        poison: { title: '中毒急救', desc: '毒物识别与处理' },
      },
      action: '立即求助',
      call120: '拨打120',
      aiAssist: 'AI急救协助',
    },
    // 本地专科
    localSpecialties: {
      title: '本地特色专科',
      departments: {
        dental: '口腔科',
        pediatric: '儿科',
        psychology: '心理科',
        gynecology: '妇产科',
      },
    },
    // AI助手
    ai: {
      subtitle: 'AI POWERED',
      name: '涅缇诺',
      description:
        '您的智能医疗助理，随时解答健康问题、协助预约挂号、解读体检报告。基于先进的人工智能技术，为您提供专业、温暖的医疗服务。',
      tags: {
        symptom: '症状自查',
        guide: '就医指南',
        report: '报告解读',
      },
      startChat: '开始对话',
      quickBook: '快速预约',
    },
    // 名院推荐
    topHospitals: {
      title: '名院推荐',
      subtitle: '全国顶尖三甲医院，权威专家在线',
      viewAll: '查看全部',
      bookNow: '立即预约',
      guide: '主页导览',
      distance: '距离',
      hospitals: {
        xiehe: { name: '北京协和医院', tags: ['综合三甲', '全国第一'] },
        huaxi: { name: '四川大学华西医院', tags: ['西南权威', '综合三甲'] },
        ruijin: { name: '上海瑞金医院', tags: ['血液科强', '综合三甲'] },
        zhongshan: { name: '中山大学附属第一', tags: ['华南中心', '综合三甲'] },
      },
      status: {
        available: '有号',
        full: '约满',
        busy: '繁忙',
      },
    },
  },

  // 预约挂号页
  appointment: {
    title: '预约挂号',
    selectHospital: '选择医院',
    selectDepartment: '选择科室',
    selectDoctor: '选择医生',
    selectDate: '选择日期',
    selectTime: '选择时段',
    hospitalInfo: '医院信息',
    address: '地址',
    phone: '电话',
    website: '官网',
    departments: '科室列表',
    viewMode: {
      month: '月视图',
      week: '周视图',
    },
    timeSlot: {
      morning: '上午',
      afternoon: '下午',
    },
    status: {
      available: '可预约',
      full: '约满',
      closed: '停诊',
      off: '休息',
      noSchedule: '无排班',
    },
    doctor: {
      title: '职称',
      specialty: '擅长',
      price: '挂号费',
      patients: '已约',
    },
    weekDays: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    book: '立即预约',
    confirm: '确认预约',
    cancel: '取消',
    prevMonth: '上月',
    nextMonth: '下月',
    prevWeek: '上周',
    nextWeek: '下周',
    // 医院数据
    hospitals: {
      huashan: {
        name: '复旦大学附属华山医院',
        address: '上海市静安区乌鲁木齐中路12号',
        description: '全国神经外科第一，皮肤科顶尖',
      },
      ruijin: {
        name: '上海交通大学医学院附属瑞金医院',
        address: '上海市黄浦区瑞金二路197号',
        description: '全国综合实力前三，血液科顶尖',
      },
      xinhua: {
        name: '上海交通大学医学院附属新华医院',
        address: '上海市杨浦区控江路1665号',
        description: '儿科全国顶尖，成人科室齐全',
      },
      zhongshan: {
        name: '复旦大学附属中山医院',
        address: '上海市徐汇区枫林路180号',
        description: '心血管科全国领先，综合实力强',
      },
      changzheng: {
        name: '海军军医大学第二附属医院（上海长征医院）',
        address: '上海市黄浦区凤阳路415号',
        description: '骨科全国顶尖，军医大三甲',
      },
    },
    // 科室分类
    categories: {
      internal: '内科',
      surgical: '外科',
      womenChildren: '妇儿',
      traditional: '中医',
      other: '其他',
    },
    // 科室列表
    departmentList: {
      cardiology: '心血管内科',
      neurology: '神经内科',
      gastroenterology: '消化内科',
      respiratory: '呼吸内科',
      endocrinology: '内分泌科',
      nephrology: '肾内科',
      generalSurgery: '普外科',
      neurosurgery: '神经外科',
      orthopedic: '骨科',
      cardiacSurgery: '心胸外科',
      obstetrics: '产科',
      gynecology: '妇科',
      pediatrics: '儿科',
      traditionalChinese: '中医科',
      acupuncture: '针灸科',
      dermatology: '皮肤科',
      ophthalmology: '眼科',
      ent: '耳鼻喉科',
      stomatology: '口腔科',
      oncology: '肿瘤科',
    },
    // 医生职称
    doctorTitles: {
      chief: '主任医师',
      associateChief: '副主任医师',
      attending: '主治医师',
      resident: '住院医师',
    },
    // 医生标签
    tags: {
      expert: '专家',
      stateAllowance: '国务院津贴',
      professor: '教授',
      doctoralSupervisor: '博导',
      excellent: '优秀',
      returnee: '海归',
      youngExpert: '青年专家',
    },
    // 擅长领域
    specialties: {
      coronary: '冠心病、高血压、心律失常的诊治',
      stroke: '脑血管病、头痛、癫痫、帕金森病',
      digestive: '胃肠疾病、肝胆疾病、消化内镜',
      respiratory: '慢性咳嗽、哮喘、肺部感染',
      diabetes: '糖尿病、甲状腺疾病、肥胖症',
      kidney: '肾炎、肾衰竭、血液透析',
      generalSurgery: '甲状腺、乳腺、胃肠外科疾病',
      neurosurgery: '脑肿瘤、脑血管病、脊柱脊髓疾病',
      orthopedic: '关节置换、脊柱疾病、运动损伤',
      cardiacSurgery: '先心病、冠心病、心脏瓣膜病',
      obstetrics: '高危妊娠、产前诊断、分娩',
      gynecology: '妇科肿瘤、内分泌、微创手术',
      pediatrics: '儿童常见病、儿童保健、新生儿',
      tcm: '中医内科、妇科、肿瘤调理',
      acupuncture: '针灸治疗疼痛、神经系统疾病',
      dermatology: '皮肤病、性病、皮肤美容',
      ophthalmology: '白内障、青光眼、眼底病',
      ent: '鼻炎、咽喉炎、听力障碍',
      stomatology: '牙体牙髓、正畸、种植',
      oncology: '肿瘤化疗、靶向治疗、姑息治疗',
    },
    // 预约确认弹窗
    confirmModal: {
      title: '确认预约信息',
      hospital: '就诊医院',
      department: '就诊科室',
      doctor: '主治医生',
      date: '就诊日期',
      time: '就诊时段',
      fee: '挂号费用',
      patientName: '就诊人姓名',
      patientPhone: '就诊人手机',
      idCard: '身份证号',
      submit: '确认预约',
      back: '返回修改',
      success: '预约成功',
      successMessage: '您的预约已成功提交，请按时就诊',
      viewOrder: '查看订单',
      continue: '继续预约',
    },
  },

  // 关于我们页
  about: {
    title: 'NITINOL',
    subtitle: '涅缇诺：智慧医疗的温度',
    since: 'SINCE 2026 · NITINOL',
    vision: {
      1: {
        tag: 'Vision 01 / Accessibility',
        title: '医疗平权：消除地理的边际',
        content1:
          '我们深知，顶尖医疗资源往往高度集中。涅缇诺致力于通过 AI 驱动的精准分诊与远程对接，打破地域限制，让每一位偏远地区的患者都能触达权威专家的建议。',
        highlight: '无论身处何地，每一个生命都值得同等的专业对待。',
      },
      2: {
        tag: 'Vision 02 / Inclusion',
        title: '数字陪伴：弥合时代的鸿沟',
        content1:
          '科技的初衷是服务。我们为银发群体特别优化了情感对话交互引擎，消除复杂的表单操作。让长辈能以最自然的方式与 AI 对话，获得温暖、清晰的就医指导。',
        highlight: '技术不应是壁垒，而应是牵引长辈走向健康的桥梁。',
      },
      3: {
        tag: 'Vision 03 / Critical',
        title: '抢救，在 15 秒之内。',
        content1:
          '针对蛇伤、急性中毒等突发急症，我们接入了全国首个"生命视觉识别岛"。通过实时图像分析与 LBS 调度，涅缇诺能瞬时匹配专家并开启绿色通道。在生死时速面前，我们是您最后的确定性。',
        highlight: '我们不仅是导航，更是您危急时刻的第一响应者。',
      },
    },
    ecosystem: {
      title: '生态版图：连接生命的孤岛',
      subtitle: 'Global Medical Ecosystem',
      hospitals: {
        title: '正在接入的医疗机构',
        list: [
          { name: '上海交通大学医学院附属瑞金医院', status: '深度对接' },
          { name: '四川大学华西医院', status: '技术评审' },
          { name: '复旦大学附属中山医院', status: '数据模拟' },
          { name: '北京协和医院', status: '架构测试' },
        ],
      },
      invite: {
        title: '诚邀各大医疗机构入驻',
        content:
          '涅缇诺寻求与追求卓越的医疗机构建立深度连接。通过我们的导诊引擎，您可以优化患者分流，将核心专家精力留给最需要的疑难杂症，共同打造数字化智慧医疗新基建。',
        apply: '入驻申请',
        download: '下载合作手册',
      },
    },
    growth: {
      title: '成长足迹',
      subtitle: 'Impact Statistics',
      activeUsers: '活跃用户',
      chart: {
        months: ['10月', '11月', '12月', '1月', '2月', '3月', '4月'],
        seriesName: '活跃用户',
      },
    },
    footer: {
      mission: '致力于人类健康的弹性回归',
      contact: '联系邮箱',
      location: '上海 · 浦东新域实验室',
      project: 'Nitinol Project 2026',
    },
    stats: {
      users: '累计服务用户',
      hospitals: '合作医院',
      satisfaction: '用户满意度',
      response: '平均响应时间',
    },
    partners: {
      title: '合作医院',
      status: {
        connected: '深度对接',
        review: '技术评审',
        simulation: '数据模拟',
        testing: '架构测试',
      },
    },
  },

  // 语言
  language: {
    zh: '中文',
    en: 'English',
  },
}
