// ============================================================
// 演示数据 seed（幂等：目录数据已存在则跳过；演示账号不存在则创建）
// 所有医院、医生、电话均为虚构。节假日为示例日期，以国务院通知为准。
// ============================================================
import { addDays, DEPT_CATALOG, SLOTS, toDateKey } from '@nitinol/shared'
import { eq, inArray } from 'drizzle-orm'
import { connect, schema } from './index'
import { hashPassword, newId } from '../utils'

const { departments, hospitals, hospitalDepartments, doctors, doctorSchedules, holidays, announcements, users, members, medicalRecords, healthPoints } = schema

const DAY = 86400000
const ago = (n: number) => toDateKey(addDays(new Date(), n))

type SeedDoctor = {
  id: string
  hospitalId: string
  deptId: string
  name: string
  title: string
  specialty: string
  intro: string
  fee: number
  rating: number
  reviewCount: number
  schedule: Record<number, 'am' | 'pm' | 'all'>
}

const DOCTORS: SeedDoctor[] = [
  // ---------- 滨江市第一人民医院 ----------
  { id: 'doc-101', hospitalId: 'h001', deptId: 'd01', name: '陈国栋', title: '主任医师', specialty: '心血管内科', intro: '从事心血管内科临床工作 30 余年，擅长高血压、冠心病、心律失常的长期管理。', fee: 50, rating: 4.9, reviewCount: 862, schedule: { 1: 'all', 3: 'all', 5: 'am' } },
  { id: 'doc-102', hospitalId: 'h001', deptId: 'd01', name: '林晚晴', title: '副主任医师', specialty: '呼吸内科', intro: '擅长慢性咳嗽、哮喘、慢阻肺及呼吸道感染的诊治。', fee: 35, rating: 4.8, reviewCount: 541, schedule: { 1: 'pm', 2: 'all', 4: 'pm', 6: 'am' } },
  { id: 'doc-107', hospitalId: 'h001', deptId: 'd01', name: '赵明远', title: '主治医师', specialty: '消化内科', intro: '擅长胃炎、反流性食管炎、功能性胃肠病的诊治与内镜检查。', fee: 25, rating: 4.7, reviewCount: 298, schedule: { 1: 'am', 2: 'am', 3: 'pm', 4: 'all', 5: 'pm' } },
  { id: 'doc-108', hospitalId: 'h001', deptId: 'd01', name: '何静怡', title: '副主任医师', specialty: '神经内科', intro: '擅长头痛、眩晕、脑血管病与睡眠障碍的诊治。', fee: 35, rating: 4.8, reviewCount: 412, schedule: { 1: 'am', 3: 'pm', 5: 'all', 6: 'pm' } },
  { id: 'doc-109', hospitalId: 'h001', deptId: 'd02', name: '罗建军', title: '主任医师', specialty: '普外科', intro: '擅长腹部外科手术与疝、阑尾、胆囊等常见外科疾病的微创治疗。', fee: 50, rating: 4.8, reviewCount: 503, schedule: { 1: 'all', 3: 'am', 5: 'pm' } },
  { id: 'doc-110', hospitalId: 'h001', deptId: 'd02', name: '高翔', title: '副主任医师', specialty: '泌尿外科', intro: '擅长泌尿系结石、前列腺疾病与泌尿系统感染。', fee: 35, rating: 4.7, reviewCount: 276, schedule: { 2: 'pm', 4: 'all', 6: 'am' } },
  { id: 'doc-103', hospitalId: 'h001', deptId: 'd03', name: '苏晓芸', title: '主任医师', specialty: '儿内科', intro: '从事儿科临床 25 年，擅长儿童呼吸道疾病、消化系统疾病与生长发育评估。', fee: 50, rating: 4.9, reviewCount: 1203, schedule: { 1: 'all', 2: 'am', 4: 'all', 6: 'am' } },
  { id: 'doc-111', hospitalId: 'h001', deptId: 'd03', name: '唐一诺', title: '主治医师', specialty: '儿内科', intro: '擅长儿童发热、咳嗽、腹泻等常见病的诊疗与家庭护理指导。', fee: 25, rating: 4.7, reviewCount: 211, schedule: { 2: 'pm', 3: 'all', 5: 'all', 6: 'pm' } },
  { id: 'doc-112', hospitalId: 'h001', deptId: 'd04', name: '沈玉茹', title: '主任医师', specialty: '妇科', intro: '擅长妇科炎症、子宫肌瘤、卵巢囊肿与月经异常的诊治。', fee: 50, rating: 4.9, reviewCount: 634, schedule: { 1: 'all', 3: 'pm', 5: 'all' } },
  { id: 'doc-113', hospitalId: 'h001', deptId: 'd04', name: '方雅琴', title: '副主任医师', specialty: '产科', intro: '擅长围产期保健、妊娠合并症管理与产后康复。', fee: 40, rating: 4.8, reviewCount: 389, schedule: { 2: 'all', 4: 'am', 6: 'pm' } },
  { id: 'doc-104', hospitalId: 'h001', deptId: 'd05', name: '许安然', title: '主治医师', specialty: '皮肤科', intro: '擅长湿疹、荨麻疹、痤疮及过敏性皮肤病的诊治。', fee: 20, rating: 4.7, reviewCount: 326, schedule: { 1: 'pm', 3: 'all', 5: 'all' } },
  { id: 'doc-106', hospitalId: 'h001', deptId: 'd06', name: '闻人瑾', title: '主任医师', specialty: '眼科·白内障', intro: '擅长白内障超声乳化手术与干眼、青光眼的诊治。', fee: 50, rating: 4.8, reviewCount: 344, schedule: { 2: 'all', 4: 'am', 6: 'all' } },
  { id: 'doc-114', hospitalId: 'h001', deptId: 'd07', name: '梁子昂', title: '副主任医师', specialty: '耳鼻喉科', intro: '擅长鼻炎、鼻窦炎、中耳炎与咽喉疾病的诊治。', fee: 35, rating: 4.7, reviewCount: 298, schedule: { 1: 'all', 2: 'pm', 4: 'all', 6: 'am' } },
  { id: 'doc-115', hospitalId: 'h001', deptId: 'd08', name: '秦振华', title: '主任医师', specialty: '骨科·创伤', intro: '擅长四肢骨折、关节损伤与颈肩腰腿痛的诊治。', fee: 50, rating: 4.8, reviewCount: 455, schedule: { 1: 'am', 3: 'all', 5: 'all' } },
  { id: 'doc-116', hospitalId: 'h001', deptId: 'd09', name: '顾清欢', title: '主治医师', specialty: '口腔科·牙体牙髓', intro: '擅长龋齿、牙髓炎、根管治疗与儿童口腔保健。', fee: 25, rating: 4.6, reviewCount: 187, schedule: { 2: 'all', 4: 'all', 6: 'pm' } },
  { id: 'doc-105', hospitalId: 'h001', deptId: 'd10', name: '温以宁', title: '副主任医师', specialty: '精神心理科', intro: '擅长焦虑障碍、抑郁障碍与睡眠问题的心理治疗与药物治疗。', fee: 40, rating: 4.9, reviewCount: 458, schedule: { 2: 'all', 4: 'all', 6: 'am' } },
  // ---------- 滨江大学附属中心医院 ----------
  { id: 'doc-201', hospitalId: 'h002', deptId: 'd01', name: '周启明', title: '主任医师', specialty: '消化内科', intro: '擅长胃食管反流、消化性溃疡、功能性胃肠病的诊治与内镜检查。', fee: 60, rating: 4.8, reviewCount: 731, schedule: { 1: 'all', 2: 'pm', 4: 'all' } },
  { id: 'doc-211', hospitalId: 'h002', deptId: 'd01', name: '许文博', title: '副主任医师', specialty: '呼吸内科', intro: '擅长肺炎、支气管哮喘与慢性咳嗽的规范诊疗。', fee: 40, rating: 4.7, reviewCount: 356, schedule: { 1: 'am', 3: 'all', 5: 'pm', 6: 'am' } },
  { id: 'doc-202', hospitalId: 'h002', deptId: 'd02', name: '顾云帆', title: '副主任医师', specialty: '普外科', intro: '擅长腹腔镜微创手术与常见外科急腹症处理。', fee: 40, rating: 4.7, reviewCount: 402, schedule: { 2: 'all', 4: 'am', 6: 'all' } },
  { id: 'doc-212', hospitalId: 'h002', deptId: 'd03', name: '邵安宁', title: '主任医师', specialty: '儿内科', intro: '擅长儿童反复呼吸道感染、过敏性疾病与儿童营养。', fee: 55, rating: 4.9, reviewCount: 688, schedule: { 1: 'pm', 2: 'all', 4: 'pm', 5: 'all' } },
  { id: 'doc-204', hospitalId: 'h002', deptId: 'd04', name: '叶知秋', title: '主任医师', specialty: '妇产科', intro: '擅长高危妊娠管理与妇科内分泌疾病的诊治。', fee: 60, rating: 4.8, reviewCount: 587, schedule: { 1: 'all', 3: 'pm', 5: 'all' } },
  { id: 'doc-213', hospitalId: 'h002', deptId: 'd05', name: '程雨桐', title: '主治医师', specialty: '皮肤科', intro: '擅长痤疮、湿疹、荨麻疹与皮肤感染性疾病的诊治。', fee: 30, rating: 4.7, reviewCount: 243, schedule: { 1: 'all', 3: 'am', 5: 'all' } },
  { id: 'doc-214', hospitalId: 'h002', deptId: 'd06', name: '傅明哲', title: '主任医师', specialty: '眼科·眼底病', intro: '擅长糖尿病视网膜病变、黄斑病变与复杂白内障的诊治。', fee: 60, rating: 4.8, reviewCount: 312, schedule: { 2: 'all', 4: 'pm', 6: 'am' } },
  { id: 'doc-215', hospitalId: 'h002', deptId: 'd07', name: '阮晓岚', title: '副主任医师', specialty: '耳鼻喉科', intro: '擅长过敏性鼻炎、睡眠呼吸暂停与声带疾病的诊治。', fee: 40, rating: 4.7, reviewCount: 267, schedule: { 1: 'pm', 3: 'all', 5: 'am' } },
  { id: 'doc-203', hospitalId: 'h002', deptId: 'd08', name: '韩铁军', title: '主任医师', specialty: '骨科·关节外科', intro: '擅长膝髋关节置换与运动损伤的微创治疗。', fee: 60, rating: 4.9, reviewCount: 615, schedule: { 1: 'am', 3: 'all', 5: 'all' } },
  { id: 'doc-205', hospitalId: 'h002', deptId: 'd09', name: '莫晚舟', title: '主治医师', specialty: '口腔科·正畸', intro: '擅长青少年及成人错颌畸形的固定与隐形矫治。', fee: 25, rating: 4.6, reviewCount: 214, schedule: { 1: 'pm', 3: 'all', 5: 'all' } },
  { id: 'doc-216', hospitalId: 'h002', deptId: 'd10', name: '岑若曦', title: '副主任医师', specialty: '精神心理科', intro: '擅长抑郁、焦虑、强迫与青少年情绪问题的综合干预。', fee: 45, rating: 4.8, reviewCount: 334, schedule: { 2: 'all', 4: 'all', 6: 'am' } },
  // ---------- 青禾儿童医院 ----------
  { id: 'doc-301', hospitalId: 'h003', deptId: 'd03', name: '白露', title: '主任医师', specialty: '儿童呼吸科', intro: '擅长儿童哮喘、过敏性鼻炎及反复呼吸道感染的规范诊疗。', fee: 45, rating: 4.9, reviewCount: 918, schedule: { 1: 'all', 3: 'all', 5: 'pm', 6: 'am' } },
  { id: 'doc-302', hospitalId: 'h003', deptId: 'd03', name: '章小鱼', title: '主治医师', specialty: '儿童保健科', intro: '擅长儿童生长发育评估、营养指导与疫苗接种咨询。', fee: 25, rating: 4.8, reviewCount: 356, schedule: { 2: 'all', 4: 'all', 6: 'all' } },
  { id: 'doc-311', hospitalId: 'h003', deptId: 'd03', name: '姜承泽', title: '副主任医师', specialty: '儿童消化科', intro: '擅长儿童腹泻、便秘、食物过敏与喂养问题。', fee: 35, rating: 4.8, reviewCount: 277, schedule: { 1: 'pm', 2: 'am', 4: 'pm', 5: 'all' } },
  { id: 'doc-312', hospitalId: 'h003', deptId: 'd01', name: '宁书言', title: '副主任医师', specialty: '儿内科', intro: '擅长儿童常见病、多发病的诊治与合理用药指导。', fee: 30, rating: 4.7, reviewCount: 176, schedule: { 2: 'all', 4: 'am', 6: 'pm' } },
  { id: 'doc-313', hospitalId: 'h003', deptId: 'd05', name: '柳依依', title: '主治医师', specialty: '儿童皮肤科', intro: '擅长婴幼儿湿疹、尿布疹、过敏性皮炎与儿童白癜风。', fee: 25, rating: 4.7, reviewCount: 198, schedule: { 1: 'all', 3: 'pm', 5: 'all' } },
  { id: 'doc-314', hospitalId: 'h003', deptId: 'd06', name: '龚子墨', title: '主任医师', specialty: '儿童眼科', intro: '擅长儿童近视防控、斜视弱视与先天性眼病的诊治。', fee: 45, rating: 4.8, reviewCount: 289, schedule: { 2: 'all', 4: 'am', 6: 'all' } },
  { id: 'doc-315', hospitalId: 'h003', deptId: 'd07', name: '米雪', title: '副主任医师', specialty: '儿童耳鼻喉科', intro: '擅长儿童腺样体肥大、扁桃体炎与分泌性中耳炎。', fee: 35, rating: 4.7, reviewCount: 221, schedule: { 1: 'am', 3: 'all', 5: 'pm' } },
  { id: 'doc-316', hospitalId: 'h003', deptId: 'd09', name: '芮子涵', title: '主治医师', specialty: '儿童口腔科', intro: '擅长儿童龋齿、涂氟窝沟封闭与早期错颌干预。', fee: 25, rating: 4.6, reviewCount: 154, schedule: { 2: 'pm', 4: 'all', 6: 'am' } },
  { id: 'doc-317', hospitalId: 'h003', deptId: 'd10', name: '岳澄心', title: '主任医师', specialty: '儿童心理科', intro: '擅长儿童多动症、自闭症谱系、学习困难与情绪行为问题。', fee: 45, rating: 4.9, reviewCount: 312, schedule: { 1: 'all', 3: 'pm', 5: 'all' } },
  // ---------- 滨江市中医院 ----------
  { id: 'doc-401', hospitalId: 'h004', deptId: 'd01', name: '沈青竹', title: '主任中医师', specialty: '中医内科', intro: '擅长以经方调理脾胃病、失眠与慢性疲劳。', fee: 45, rating: 4.9, reviewCount: 689, schedule: { 1: 'all', 2: 'am', 4: 'all', 6: 'am' } },
  { id: 'doc-411', hospitalId: 'h004', deptId: 'd01', name: '苏怀瑾', title: '副主任中医师', specialty: '中医脾胃病', intro: '擅长慢性胃炎、肠易激综合征与体质调理。', fee: 35, rating: 4.8, reviewCount: 402, schedule: { 1: 'pm', 3: 'all', 5: 'am', 6: 'pm' } },
  { id: 'doc-412', hospitalId: 'h004', deptId: 'd02', name: '范建业', title: '副主任医师', specialty: '中医外科', intro: '擅长疮疡、乳腺疾病与术后中医调理。', fee: 35, rating: 4.7, reviewCount: 234, schedule: { 2: 'all', 4: 'pm', 6: 'all' } },
  { id: 'doc-413', hospitalId: 'h004', deptId: 'd03', name: '施念安', title: '主治中医师', specialty: '中医儿科', intro: '擅长小儿反复感冒、咳嗽、积食与推拿外治。', fee: 30, rating: 4.8, reviewCount: 321, schedule: { 1: 'am', 2: 'pm', 3: 'all', 5: 'pm' } },
  { id: 'doc-414', hospitalId: 'h004', deptId: 'd04', name: '林菀清', title: '副主任中医师', specialty: '中医妇科', intro: '擅长月经不调、痛经、更年期综合征与孕前调理。', fee: 40, rating: 4.8, reviewCount: 376, schedule: { 1: 'all', 3: 'pm', 4: 'all', 6: 'am' } },
  { id: 'doc-415', hospitalId: 'h004', deptId: 'd05', name: '柏知微', title: '主治中医师', specialty: '中医皮肤科', intro: '擅长湿疹、荨麻疹、痤疮的中医内调与外治。', fee: 30, rating: 4.7, reviewCount: 210, schedule: { 2: 'all', 4: 'am', 5: 'all' } },
  { id: 'doc-416', hospitalId: 'h004', deptId: 'd07', name: '贺兰馨', title: '副主任中医师', specialty: '中医耳鼻喉', intro: '擅长过敏性鼻炎、慢性咽炎与耳鸣的针灸与中药治疗。', fee: 35, rating: 4.7, reviewCount: 233, schedule: { 1: 'pm', 3: 'all', 5: 'all', 6: 'am' } },
  { id: 'doc-402', hospitalId: 'h004', deptId: 'd08', name: '陆之遥', title: '副主任中医师', specialty: '针灸推拿', intro: '擅长针灸治疗颈肩腰腿痛、面瘫与失眠。', fee: 35, rating: 4.7, reviewCount: 421, schedule: { 2: 'all', 3: 'pm', 5: 'all' } },
  { id: 'doc-417', hospitalId: 'h004', deptId: 'd08', name: '谢松龄', title: '主任中医师', specialty: '中医骨伤科', intro: '擅长骨折后期康复、骨质疏松与颈腰椎退行性病变。', fee: 45, rating: 4.9, reviewCount: 445, schedule: { 1: 'all', 3: 'am', 5: 'all' } },
  { id: 'doc-418', hospitalId: 'h004', deptId: 'd10', name: '温书宁', title: '主治中医师', specialty: '中医心理', intro: '擅长失眠、焦虑的中医调理与情志疗法。', fee: 30, rating: 4.7, reviewCount: 198, schedule: { 2: 'pm', 4: 'all', 6: 'am' } }
]

const HOSPITALS = [
  {
    id: 'h001',
    name: '滨江市第一人民医院',
    shortName: '市一医院',
    district: '高新区',
    level: '三级甲等',
    type: '综合医院',
    address: '高新区健康大道 88 号',
    hotline: '0571-8888-1234',
    distanceKm: 2.3,
    booking: 'internal',
    tags: ['胸痛中心', '卒中中心', '创伤中心'],
    openHours: '门诊 8:00—12:00 / 13:30—17:00；急诊、发热门诊 24 小时',
    holidayRule: '节假日期间急诊科、发热门诊 24 小时开放；普通门诊大部分科室停诊，恢复时间见院内公告。',
    departments: [
      ['d01', '门诊楼 2 层 A 区'], ['d02', '门诊楼 2 层 B 区'], ['d03', '门诊楼 3 层东区'], ['d04', '门诊楼 3 层西区'],
      ['d05', '门诊楼 4 层'], ['d06', '门诊楼 4 层'], ['d07', '门诊楼 4 层'], ['d08', '门诊楼 5 层'],
      ['d09', '门诊楼 5 层'], ['d10', '门诊楼 6 层'], ['d11', '急诊楼 1 层']
    ]
  },
  {
    id: 'h002',
    name: '滨江大学附属中心医院',
    shortName: '滨大附院',
    district: '西湖区',
    level: '三级甲等',
    type: '综合医院',
    address: '西湖区文教路 129 号',
    hotline: '0571-8666-7788',
    distanceKm: 5.8,
    booking: 'internal',
    tags: ['教学医院', '创伤中心', '疑难病会诊'],
    openHours: '门诊 7:45—11:45 / 13:30—17:15；急诊 24 小时',
    holidayRule: '节假日急诊 24 小时开放；专家门诊停诊，普通门诊以当日排班为准，请提前查询。',
    departments: [
      ['d01', '门诊楼 2 层'], ['d02', '门诊楼 2 层'], ['d03', '门诊楼 3 层'], ['d04', '门诊楼 3 层'],
      ['d05', '门诊楼 4 层'], ['d06', '门诊楼 4 层'], ['d07', '门诊楼 4 层'], ['d08', '门诊楼 1 层'],
      ['d09', '门诊楼 5 层'], ['d10', '门诊楼 6 层'], ['d11', '急诊楼 1 层']
    ]
  },
  {
    id: 'h003',
    name: '青禾儿童医院',
    shortName: '青禾儿童',
    district: '高新区',
    level: '三级',
    type: '儿童专科',
    address: '高新区童心路 12 号',
    hotline: '0571-8777-5500',
    distanceKm: 3.1,
    booking: 'internal',
    tags: ['儿童专科', '新生儿救治中心', '儿保门诊'],
    openHours: '门诊 8:00—12:00 / 13:30—17:00；儿科急诊 24 小时',
    holidayRule: '节假日儿科急诊 24 小时开放；儿保门诊、预防接种门诊节假日停诊。',
    departments: [
      ['d01', '门诊楼 2 层'], ['d03', '门诊楼 2 层'], ['d05', '门诊楼 3 层'], ['d06', '门诊楼 3 层'],
      ['d07', '门诊楼 3 层'], ['d09', '门诊楼 4 层'], ['d10', '门诊楼 4 层'], ['d11', '急诊楼 1 层']
    ]
  },
  {
    id: 'h004',
    name: '滨江市中医院',
    shortName: '市中医院',
    district: '拱宸区',
    level: '三级甲等',
    type: '中医医院',
    address: '拱宸区运河东路 35 号',
    hotline: '0571-8555-6699',
    distanceKm: 7.4,
    booking: 'internal',
    tags: ['名中医馆', '针灸推拿', '治未病中心'],
    openHours: '门诊 8:00—11:30 / 13:30—17:00；急诊 24 小时',
    holidayRule: '节假日急诊 24 小时开放；名中医馆节假日停诊，普通中医门诊以排班为准。',
    departments: [
      ['d01', '门诊楼 2 层'], ['d02', '门诊楼 2 层'], ['d03', '门诊楼 3 层'], ['d04', '门诊楼 3 层'],
      ['d05', '门诊楼 3 层'], ['d07', '门诊楼 4 层'], ['d08', '门诊楼 4 层'], ['d10', '门诊楼 5 层'],
      ['d11', '急诊楼 1 层']
    ]
  },
  {
    id: 'h005',
    name: '仁和妇儿医院',
    shortName: '仁和妇儿',
    district: '西湖区',
    level: '二级',
    type: '妇产儿科专科',
    address: '西湖区凤起路 210 号',
    hotline: '0571-8333-2211',
    distanceKm: 6.2,
    booking: 'external',
    tags: ['产科', '月子中心', '儿童保健'],
    openHours: '门诊 8:30—12:00 / 13:00—17:30',
    holidayRule: '节假日门诊安排请以该院官方平台公告为准。',
    departments: [['d03', '门诊楼 2 层'], ['d04', '门诊楼 2 层'], ['d05', '门诊楼 3 层']]
  },
  {
    id: 'h006',
    name: '滨江瑞慈国际医院',
    shortName: '瑞慈国际',
    district: '滨江区',
    level: '三级',
    type: '综合医院（民营）',
    address: '滨江区江南大道 100 号',
    hotline: '0571-8999-0101',
    distanceKm: 9.0,
    booking: 'external',
    tags: ['国际部', '商业保险直付', '特需门诊'],
    openHours: '门诊 8:00—17:30（国际部 24 小时预约制）',
    holidayRule: '节假日门诊安排请以该院官方平台公告为准。',
    departments: [['d01', '门诊楼 2 层'], ['d02', '门诊楼 2 层'], ['d04', '门诊楼 3 层'], ['d06', '门诊楼 4 层'], ['d09', '门诊楼 4 层']]
  }
]

/** 节假日（示例日期，以国务院通知为准） */
const HOLIDAYS = [
  { id: 'hol-yd-27', name: '元旦', from: '2027-01-01', to: '2027-01-03' },
  { id: 'hol-cj-27', name: '春节', from: '2027-02-05', to: '2027-02-13' },
  { id: 'hol-qm-27', name: '清明节', from: '2027-04-03', to: '2027-04-05' },
  { id: 'hol-ld-27', name: '劳动节', from: '2027-05-01', to: '2027-05-05' },
  { id: 'hol-dw-27', name: '端午节', from: '2027-06-08', to: '2027-06-10' },
  { id: 'hol-zq-27', name: '中秋节', from: '2027-09-14', to: '2027-09-16' },
  { id: 'hol-gq-27', name: '国庆节', from: '2027-10-01', to: '2027-10-07' }
]

function announcementsSeed() {
  return [
    { id: 'a1-1', hospitalId: 'h001', tag: '节假日', date: ago(-2), title: '关于元旦期间门诊工作安排的通知', content: '2027 年 1 月 1 日—1 月 3 日元旦假期，急诊、发热门诊 24 小时开放；1 月 2 日起内科、儿科、妇产科恢复上午半天门诊；1 月 4 日起全部恢复正常。' },
    { id: 'a1-2', hospitalId: 'h001', tag: '装修', date: ago(-20), title: '门诊 3 层儿科区域装修改造公告', content: '11 月 20 日—12 月 31 日，门诊 3 层儿科区域进行装修改造，儿科门诊临时调整至门诊 2 层 C 区，请按现场指引就诊。' },
    { id: 'a1-3', hospitalId: 'h001', tag: '义诊', date: ago(-5), title: '「暖冬关爱」慢病管理义诊活动通知', content: '12 月 5 日（周六）上午 8:30—11:30，门诊大厅开展高血压、糖尿病义诊，提供血压血糖检测与用药咨询，欢迎市民参加。' },
    { id: 'a1-4', hospitalId: 'h001', tag: '公告', date: ago(-1), title: '门诊叫号系统升级公告', content: '本周六 22:00—次日 6:00 门诊叫号系统升级，期间线上挂号与取号可能短暂延迟，急诊不受影响。' },
    { id: 'a2-1', hospitalId: 'h002', tag: '停诊', date: ago(-3), title: '元旦假期专家门诊停诊通知', content: '2027 年 1 月 1 日—1 月 3 日，全院专家门诊停诊；普通门诊 1 月 2 日起部分恢复，具体以公众号与站内排班为准。' },
    { id: 'a2-2', hospitalId: 'h002', tag: '公告', date: ago(-8), title: '健康管理中心周六上午开放预约公告', content: '12 月起每周六上午 8:00—11:30 开放体检预约，可在线选择体检套餐，请空腹前往。' },
    { id: 'a3-1', hospitalId: 'h003', tag: '公告', date: ago(-6), title: '流感疫苗接种专场开放预约', content: '12 月 6 日起每周六上午开设流感疫苗接种专场，6 月龄以上儿童及成人可预约，请携带预防接种证。' },
    { id: 'a3-2', hospitalId: 'h003', tag: '公告', date: ago(-12), title: '儿保门诊 12 月起调整放号时间', content: '自 12 月 1 日起，儿保门诊号源由提前 7 天 0 点放号调整为提前 14 天 8 点放号。' },
    { id: 'a3-3', hospitalId: 'h003', tag: '公告', date: ago(-1), title: '冬季儿童呼吸道感染就诊高峰提示', content: '近期儿童流感、支原体肺炎高发，门诊量较大。建议提前线上挂号，就诊时为孩子佩戴口罩，轻症可优先选择上午时段。' },
    { id: 'a4-1', hospitalId: 'h004', tag: '公告', date: ago(-15), title: '秋冬膏方节开幕通知', content: '11 月 20 日—12 月 31 日举办秋冬膏方节，多位省市级名中医坐诊开方，可在线预约膏方门诊。' },
    { id: 'a4-2', hospitalId: 'h004', tag: '公告', date: ago(-4), title: '针灸推拿科夜间门诊开放公告', content: '12 月 1 日起，针灸推拿科每周二、周四开设夜间门诊（17:30—20:00），方便上班族就诊。' }
  ]
}

export async function seed(db = connect()) {
  const now = Date.now()

  // ---------- 目录（已存在则跳过） ----------
  const hasCatalog = db.select({ id: hospitals.id }).from(hospitals).limit(1).all().length > 0
  if (!hasCatalog) {
    db.transaction((tx) => {
      tx.insert(departments).values(DEPT_CATALOG.map((d, i) => ({ ...d, sortOrder: i }))).run()
      for (const h of HOSPITALS) {
        tx.insert(hospitals).values({
          id: h.id,
          name: h.name,
          shortName: h.shortName,
          city: '滨江市',
          district: h.district,
          level: h.level,
          type: h.type,
          address: h.address,
          hotline: h.hotline,
          distanceKm: h.distanceKm,
          booking: h.booking,
          tags: h.tags,
          openHours: h.openHours,
          holidayRule: h.holidayRule
        }).run()
        tx.insert(hospitalDepartments).values(h.departments.map(([deptId, location]) => ({ hospitalId: h.id, deptId, location }))).run()
      }
      tx.insert(doctors).values(DOCTORS.map(({ schedule: _s, ...d }) => d)).run()
      tx.insert(doctorSchedules).values(
        DOCTORS.flatMap((d) =>
          Object.entries(d.schedule).map(([weekday, mode]) => ({
            doctorId: d.id,
            weekday: Number(weekday),
            mode,
            capacityAm: SLOTS.am.capacity,
            capacityPm: SLOTS.pm.capacity
          }))
        )
      ).run()
      tx.insert(holidays).values(HOLIDAYS).run()
      tx.insert(announcements).values(announcementsSeed()).run()
    })
    console.log(`✅ 目录数据：${HOSPITALS.length} 家医院 · ${DOCTORS.length} 位医生 · ${HOLIDAYS.length} 个节假日`)
  } else {
    // 目录已存在时，仅刷新公告日期，保证演示内容看起来是"近期"的
    const rows = announcementsSeed()
    db.delete(announcements).where(inArray(announcements.id, rows.map((r) => r.id))).run()
    db.insert(announcements).values(rows).run()
    console.log('↷ 目录数据已存在，仅刷新公告')
  }

  // ---------- 演示账号 ----------
  const demoPhone = '13800138000'
  const demo = db.select().from(users).where(eq(users.phone, demoPhone)).get()
  if (!demo) {
    const userId = newId('u')
    const passwordHash = await hashPassword('demo1234')
    db.transaction((tx) => {
      tx.insert(users).values({
        id: userId,
        phone: demoPhone,
        name: '小涅',
        passwordHash,
        gender: '保密',
        birthYear: '1995',
        city: '滨江市',
        createdAt: now
      }).run()
      tx.insert(members).values([
        { id: newId('m'), userId, name: '王秀兰', relation: '母亲', gender: '女', birthYear: '1958', phone: '13900001111', createdAt: now },
        { id: newId('m'), userId, name: '小满', relation: '子女', gender: '男', birthYear: '2018', phone: '', createdAt: now }
      ]).run()
      tx.insert(medicalRecords).values([
        { id: newId('r'), userId, source: 'ai', type: '门诊记录', title: '呼吸内科 · 就诊摘要', hospital: '待就诊', dept: '呼吸内科', summary: '症状：咳嗽 3 天，无自行用药，无高热\n建议：24 小时内门诊就诊', date: ago(-9), createdAt: now - 9 * DAY },
        { id: newId('r'), userId, source: 'hospital', type: '门诊记录', title: '皮肤科 · 门诊记录', hospital: '滨江市第一人民医院', dept: '皮肤科', summary: '湿疹复诊，医嘱外用药 2 周，避免搔抓。已同步至病历本。', date: ago(-31), createdAt: now - 31 * DAY },
        { id: newId('r'), userId, source: 'user', type: '检查报告', title: '2026 年度体检报告', hospital: '滨江大学附属中心医院', dept: '健康管理中心', summary: '血脂偏高，建议复查。已归档。', date: ago(-58), createdAt: now - 58 * DAY }
      ]).run()
      tx.insert(healthPoints).values(
        Array.from({ length: 14 }, (_, i) => {
          const d = new Date(now)
          d.setDate(d.getDate() - (13 - i))
          return {
            id: newId('h'),
            userId,
            date: toDateKey(d),
            weight: Math.round((72 + i * 0.08) * 10) / 10,
            systolic: Math.round(118 + Math.sin(i / 2) * 6 + i * 0.4),
            diastolic: Math.round(76 + Math.cos(i / 2) * 4),
            heartRate: Math.round(72 + Math.sin(i / 1.7) * 5)
          }
        })
      ).run()
    })
    console.log('✅ 演示账号已创建：13800138000 / demo1234')
  } else {
    console.log('↷ 演示账号已存在')
  }
}

if (process.argv[1] && /seed\.ts$/.test(process.argv[1])) {
  await seed()
  process.exit(0)
}
