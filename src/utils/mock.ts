import type { DoorDevice, Alert, HallwayMonitor, KnowledgeArticle, QuizQuestion, HazardReport, DashboardStats } from '@/types'

// ==================== 三门设备模拟数据 ====================

export const mockDoors: DoorDevice[] = [
  // ---- 1栋 ----
  {
    id: 'door-001', type: 'fire_door', name: '1栋防火门-15F', location: '1栋15层电梯前室防火门',
    floor: 15, unit: '1栋', status: 'normal', isClosed: true,
    lastCheckTime: '2026-07-11 09:30:00', installDate: '2025-06-01',
    sensorData: { temperature: 26.5, smoke: 0.8, battery: 85, signalStrength: 92, openDuration: 0 },
    history: [
      { time: '07-11 09:30', status: 'normal', isClosed: true, temperature: 26.5 },
      { time: '07-11 08:30', status: 'normal', isClosed: true, temperature: 26.3 },
      { time: '07-11 07:30', status: 'abnormal', isClosed: false, temperature: 26.1 },
    ],
  },
  {
    id: 'door-002', type: 'fire_door', name: '1栋防火门-8F', location: '1栋8层电梯前室防火门',
    floor: 8, unit: '1栋', status: 'abnormal', isClosed: false,
    lastCheckTime: '2026-07-11 10:00:00', installDate: '2025-06-01',
    sensorData: { temperature: 27.1, smoke: 1.2, battery: 72, signalStrength: 88, openDuration: 3600 },
    history: [
      { time: '07-11 10:00', status: 'abnormal', isClosed: false, temperature: 27.1 },
      { time: '07-11 09:00', status: 'abnormal', isClosed: false, temperature: 26.8 },
      { time: '07-11 08:00', status: 'abnormal', isClosed: false, temperature: 26.5 },
    ],
  },
  {
    id: 'door-003', type: 'fire_door', name: '1栋防火门-3F', location: '1栋3层电梯前室防火门',
    floor: 3, unit: '1栋', status: 'normal', isClosed: true,
    lastCheckTime: '2026-07-11 09:45:00', installDate: '2025-06-01',
    sensorData: { temperature: 25.8, smoke: 0.6, battery: 91, signalStrength: 95, openDuration: 0 },
    history: [
      { time: '07-11 09:45', status: 'normal', isClosed: true, temperature: 25.8 },
      { time: '07-11 08:45', status: 'normal', isClosed: true, temperature: 25.7 },
    ],
  },
  // ---- 2栋 ----
  {
    id: 'door-004', type: 'unit_door', name: '2栋单元门', location: '2栋1楼单元入口',
    floor: 1, unit: '2栋', status: 'normal', isClosed: true,
    lastCheckTime: '2026-07-11 10:05:00', installDate: '2025-05-15',
    sensorData: { temperature: 31.2, smoke: 0.9, battery: 78, signalStrength: 90, openDuration: 0 },
    history: [
      { time: '07-11 10:05', status: 'normal', isClosed: true, temperature: 31.2 },
      { time: '07-11 09:05', status: 'normal', isClosed: true, temperature: 30.8 },
    ],
  },
  {
    id: 'door-005', type: 'fire_door', name: '2栋防火门-12F', location: '2栋12层电梯前室防火门',
    floor: 12, unit: '2栋', status: 'normal', isClosed: true,
    lastCheckTime: '2026-07-11 09:30:00', installDate: '2025-06-01',
    sensorData: { temperature: 26.9, smoke: 0.7, battery: 83, signalStrength: 91, openDuration: 0 },
    history: [
      { time: '07-11 09:30', status: 'normal', isClosed: true, temperature: 26.9 },
    ],
  },
  // ---- 3栋 ----
  {
    id: 'door-006', type: 'garage_door', name: '地库门-3栋B1', location: '3栋地下1层车库入口防火门',
    floor: -1, unit: '3栋', status: 'abnormal', isClosed: false,
    lastCheckTime: '2026-07-11 10:10:00', installDate: '2025-07-01',
    sensorData: { temperature: 28.5, smoke: 1.5, battery: 65, signalStrength: 76, openDuration: 7200 },
    history: [
      { time: '07-11 10:10', status: 'abnormal', isClosed: false, temperature: 28.5 },
      { time: '07-11 09:10', status: 'abnormal', isClosed: false, temperature: 28.3 },
    ],
  },
  {
    id: 'door-007', type: 'fire_door', name: '3栋防火门-20F', location: '3栋20层电梯前室防火门',
    floor: 20, unit: '3栋', status: 'offline', isClosed: false,
    lastCheckTime: '2026-07-10 18:00:00', installDate: '2025-06-15',
    sensorData: { temperature: 0, smoke: 0, battery: 5, signalStrength: 0, openDuration: 0 },
    history: [
      { time: '07-10 18:00', status: 'offline', isClosed: false, temperature: 27.0 },
      { time: '07-10 17:00', status: 'normal', isClosed: true, temperature: 26.8 },
    ],
  },
  {
    id: 'door-008', type: 'unit_door', name: '3栋单元门', location: '3栋1楼单元入口',
    floor: 1, unit: '3栋', status: 'normal', isClosed: true,
    lastCheckTime: '2026-07-11 10:00:00', installDate: '2025-05-15',
    sensorData: { temperature: 30.8, smoke: 0.8, battery: 80, signalStrength: 89, openDuration: 0 },
    history: [
      { time: '07-11 10:00', status: 'normal', isClosed: true, temperature: 30.8 },
    ],
  },
]

// ==================== 告警模拟数据 ====================

export const mockAlerts: Alert[] = [
  {
    id: 'alert-001', type: 'door_open', severity: 'warning',
    title: '防火门长时间未关闭',
    description: '1栋8层电梯前室防火门已持续开启超过1小时，存在烟囱效应风险。请物业人员立即前往查看并关闭。',
    location: '1栋8层电梯前室', relatedDoorId: 'door-002',
    time: '2026-07-11 09:00:00', status: 'pending',
    image: '/alert-door-open.jpg',
  },
  {
    id: 'alert-002', type: 'ebike', severity: 'critical',
    title: '检测到电动车进入楼道',
    description: '2栋1层单元门处检测到电动车进入楼道。电动车在楼道内充电极易引发火灾，请立即处理！',
    location: '2栋1层单元入口', relatedDoorId: 'door-004',
    time: '2026-07-11 08:35:00', status: 'processing',
    handledBy: '张师傅',
  },
  {
    id: 'alert-003', type: 'smoke', severity: 'critical',
    title: '烟雾浓度异常升高',
    description: '3栋地库门附近烟雾传感器检测到浓度异常（15ppm），可能存在火情隐患。请立即排查！',
    location: '3栋B1层地库入口', relatedDoorId: 'door-006',
    time: '2026-07-11 10:05:00', status: 'pending',
  },
  {
    id: 'alert-004', type: 'battery_low', severity: 'info',
    title: '设备电量过低告警',
    description: '3栋20层防火门传感器电量仅剩5%，即将离线。请安排更换电池。',
    location: '3栋20层电梯前室', relatedDoorId: 'door-007',
    time: '2026-07-10 18:00:00', status: 'pending',
  },
  {
    id: 'alert-005', type: 'obstacle', severity: 'warning',
    title: '楼道杂物堆积告警',
    description: '1栋12层疏散通道检测到杂物堆积，可能阻碍紧急疏散。请及时清理。',
    location: '1栋12层疏散通道',
    time: '2026-07-11 07:20:00', status: 'resolved',
    handledBy: '李主管', handleTime: '2026-07-11 09:00:00',
  },
  {
    id: 'alert-006', type: 'cable_well', severity: 'warning',
    title: '电缆井防火封堵破损',
    description: '2栋8层电缆井防火封堵材料出现破损，存在烟囱效应隐患，需尽快修复。',
    location: '2栋8层电缆井',
    time: '2026-07-10 15:00:00', status: 'processing',
    handledBy: '王工',
  },
  {
    id: 'alert-007', type: 'temperature', severity: 'warning',
    title: '温度持续偏高告警',
    description: '3栋地库门区域温度持续高于28°C，传感器读数异常，请检查是否有热源。',
    location: '3栋B1层地库', relatedDoorId: 'door-006',
    time: '2026-07-11 10:10:00', status: 'pending',
  },
  {
    id: 'alert-008', type: 'fire', severity: 'critical',
    title: '疑似火情告警（演练）',
    description: '2栋5层烟感探测器触发，温度读数快速上升。已自动联动消防系统，请确认是否为误报。',
    location: '2栋5层走廊',
    time: '2026-07-10 14:00:00', status: 'resolved',
    handledBy: '消防中控室', handleTime: '2026-07-10 14:15:00',
    handleNote: '经确认为消防演练，已恢复',
  },
]

// ==================== 楼道安全监测模拟数据 ====================

export const mockHallways: HallwayMonitor[] = [
  { id: 'hw-001', location: '1栋12层走廊', floor: 12, smokeLevel: 1.2, temperature: 26.8, hasObstacle: true, hasEbike: false, cableWellStatus: 'sealed', lastCheckTime: '2026-07-11 09:00:00' },
  { id: 'hw-002', location: '1栋8层走廊', floor: 8, smokeLevel: 1.8, temperature: 27.1, hasObstacle: false, hasEbike: false, cableWellStatus: 'sealed', lastCheckTime: '2026-07-11 09:15:00' },
  { id: 'hw-003', location: '2栋5层走廊', floor: 5, smokeLevel: 0.9, temperature: 26.5, hasObstacle: false, hasEbike: false, cableWellStatus: 'sealed', lastCheckTime: '2026-07-11 09:30:00' },
  { id: 'hw-004', location: '2栋8层走廊', floor: 8, smokeLevel: 1.0, temperature: 26.6, hasObstacle: false, hasEbike: false, cableWellStatus: 'damaged', lastCheckTime: '2026-07-11 09:00:00' },
  { id: 'hw-005', location: '3栋5层走廊', floor: 5, smokeLevel: 2.5, temperature: 27.8, hasObstacle: false, hasEbike: true, cableWellStatus: 'sealed', lastCheckTime: '2026-07-11 10:00:00' },
  { id: 'hw-006', location: '3栋B1层车库通道', floor: -1, smokeLevel: 4.2, temperature: 28.5, hasObstacle: true, hasEbike: false, cableWellStatus: 'open', lastCheckTime: '2026-07-11 10:10:00' },
]

// ==================== 隐患上报模拟数据 ====================

export const mockReports: HazardReport[] = [
  {
    id: 'rpt-001', userId: 'u001', userName: '王建国', displayName: '王**',
    type: 'door_not_closed', description: '3栋15楼防火门长期被人用砖头顶住不关，烟囱效应隐患很大！已经持续好几天了，物业能来看看吗？',
    location: '3栋15层', images: [], time: '2026-07-10 16:30:00',
    status: 'resolved', handlerNote: '已派人修复闭门器并加强每日巡查，感谢反馈！',
    likes: 23, likedBy: ['u002','u003','u004','u005'],
    comments: [
      { id: 'c1', userId: 'u002', userName: '李美玲', displayName: '李**', content: '我前天也看到了！那个砖头就在门旁边，肯定是谁故意放的', time: '07-10 17:02', isProperty: false },
      { id: 'c2', userId: 'prop01', userName: '李主管', displayName: '李主管', content: '已安排维修师傅处理，预计明天上午修复闭门器，后续会每天巡查该楼层', time: '07-10 17:30', isProperty: true },
      { id: 'c3', userId: 'u001', userName: '王建国', displayName: '王**', content: '感谢物业快速响应！今天路过已经修好了👍', time: '07-11 09:15', isProperty: false },
    ],
  },
  {
    id: 'rpt-002', userId: 'u002', userName: '李美玲', displayName: '李**',
    type: 'ebike', description: '2栋1楼经常有人把电动车推进电梯上楼充电，太危险了！上次南京火灾就是电动车引起的，能不能在电梯里装个摄像头识别？',
    location: '2栋1层电梯口', images: [], time: '2026-07-11 08:00:00',
    status: 'processing', likes: 47, likedBy: ['u001','u003','u004','u005','u006'],
    comments: [
      { id: 'c4', userId: 'u003', userName: '陈志强', displayName: '陈**', content: '我也经常看到！尤其晚上七八点的时候，有人推着小电驴进电梯', time: '07-11 08:25', isProperty: false },
      { id: 'c5', userId: 'u004', userName: '赵丽', displayName: '赵**', content: '支持！物业应该管管，小区明明有充电桩为什么还要推上楼', time: '07-11 08:40', isProperty: false },
      { id: 'c6', userId: 'u005', userName: '刘洋', displayName: '刘**', content: '我家有小孩，每次看到电梯里有电动车心里就发毛', time: '07-11 09:10', isProperty: false },
      { id: 'c7', userId: 'prop01', userName: '李主管', displayName: '李主管', content: '已收到大家反馈，已安排保安在晚高峰时段值守电梯口，同时正在评估在电梯内加装AI识别摄像头', time: '07-11 10:00', isProperty: true },
    ],
  },
  {
    id: 'rpt-003', userId: 'u003', userName: '陈志强', displayName: '陈**',
    type: 'obstacle', description: '1栋10楼楼梯间堆满了纸箱和旧家具，消防通道几乎被堵死。万一发生火灾，10楼以上的邻居都没法从楼梯逃生！',
    location: '1栋10层楼梯间', images: [], time: '2026-07-09 14:00:00',
    status: 'pending', likes: 31, likedBy: ['u001','u002','u006'],
    comments: [
      { id: 'c8', userId: 'u006', userName: '孙磊', displayName: '孙**', content: '我就住10楼！好像是对门那家在装修，暂时堆的', time: '07-09 16:00', isProperty: false },
      { id: 'c9', userId: 'u003', userName: '陈志强', displayName: '陈**', content: '装修也不能堵消防通道啊，这是违法的', time: '07-09 17:30', isProperty: false },
    ],
  },
  {
    id: 'rpt-004', userId: 'u004', userName: '赵丽', displayName: '赵**',
    type: 'smoke_smell', description: '今天下午在12楼闻到烧焦味，来源不明，怀疑是哪家在楼道烧东西还是线路问题，请物业排查一下',
    location: '1栋12层走廊', images: [], time: '2026-07-12 14:20:00',
    status: 'processing', likes: 12, likedBy: ['u001','u003'],
    comments: [
      { id: 'c10', userId: 'prop01', userName: '李主管', displayName: '李主管', content: '已派人检查，初步判断是12楼某住户在门口烧纸钱（祭祀），已劝导并告知火灾风险', time: '07-12 15:00', isProperty: true },
      { id: 'c11', userId: 'u004', userName: '赵丽', displayName: '赵**', content: '原来是这样，谢谢物业及时处理！希望那家以后注意', time: '07-12 15:30', isProperty: false },
    ],
  },
  {
    id: 'rpt-005', userId: 'u005', userName: '刘洋', displayName: '刘**',
    type: 'fire_extinguisher', description: '3栋8楼的灭火器检查日期还是2025年3月，已经过期一年多了！消防栓的玻璃门也碎了',
    location: '3栋8层电梯前室', images: [], time: '2026-07-08 11:00:00',
    status: 'resolved', handlerNote: '已更换过期灭火器并修复消防栓玻璃门，全楼消防设施巡检已完成',
    likes: 56, likedBy: ['u001','u002','u003','u004','u006'],
    comments: [
      { id: 'c12', userId: 'u006', userName: '孙磊', displayName: '孙**', content: '这个确实严重！消防设施过期等于摆设', time: '07-08 12:00', isProperty: false },
      { id: 'c13', userId: 'prop01', userName: '李主管', displayName: '李主管', content: '非常感谢刘先生的细心发现！已立即更换并启动全小区消防设施排查', time: '07-08 14:00', isProperty: true },
    ],
  },
]

// ==================== 消防知识模拟数据 ====================

export const mockKnowledge: KnowledgeArticle[] = [
  {
    id: 'kn-001', title: 'GB 35181—2025《重大火灾隐患判定规则》解读',
    summary: '新国标全面收紧高层建筑隐患定级标准，直接新增高层电气火灾、外墙保温、电动自行车等重大隐患条款。',
    content: '【政策解读】2025年发布的新版国家标准GB 35181—2025《重大火灾隐患判定规则》对高层建筑消防安全提出了更严格的要求。新标准特别强调了以下几个方面的重大火灾隐患判定：\n\n1. 高层电气火灾隐患：老旧线路、超负荷用电、私拉乱接等\n2. 外墙保温材料：严禁使用易燃可燃外墙保温材料\n3. 电动自行车：严禁进楼入户、违规充电\n4. 消防通道堵塞：疏散通道、安全出口必须保持畅通\n5. 防火门管理：常闭式防火门必须保持关闭状态\n\n新标准的实施标志着高层建筑消防安全管理进入更加严格的阶段。',
    category: 'policy', coverImage: '', publishTime: '2025-12-01', readCount: 2356, likeCount: 189,
  },
  {
    id: 'kn-002', title: '【警示】南京"2·23"火灾事故：电动车电池热失控的致命后果',
    summary: '2024年南京明尚西苑小区因电动车锂电池热失控引发重大火灾，造成15人死亡，直接经济损失3300余万元。',
    content: '【火灾案例】2024年2月23日凌晨4时35分许，南京市雨花台区明尚西苑小区6号楼发生重大火灾事故，造成15人死亡、2人重伤、42人轻伤。\n\n事故原因：违规改装的电动自行车超标大容量锂离子电池热失控起火。\n\n关键教训：\n1. 车主违规改装电动车电池\n2. 天井内违章搭建并堆放可燃物\n3. 物业消防设施维护保养不到位\n4. 消防控制室值班人员未按规定处置\n\n安全提示：\n• 严禁购买和使用超标大容量锂电池\n• 严禁电动车进楼入户充电\n• 严禁在疏散通道堆放杂物\n• 物业必须保证消防设施完好有效',
    category: 'case', coverImage: '', publishTime: '2024-06-15', readCount: 5680, likeCount: 432,
  },
  {
    id: 'kn-003', title: '高层住宅防火门：生命之门为何必须常闭？',
    summary: '防火门是阻止火势和烟气蔓延的关键屏障。一扇敞开的防火门，可能在火灾中让整栋楼变成"烟囱"。',
    content: '【消防安全指南】防火门被称为高层住宅的"生命之门"，其作用是在火灾发生时阻止火势和有毒烟气通过楼梯间、电梯井等竖向通道迅速蔓延。\n\n为什么防火门必须常闭？\n1. 烟囱效应：高层建筑中，楼梯间和电梯井形成自然"烟囱"，敞开的防火门会让有毒烟气在几分钟内窜至顶层\n2. 逃生通道保护：关闭的防火门能保证疏散楼梯间相对安全，为居民逃生争取时间\n3. 消防灭火通道：防火门分隔能限制火势范围，为消防员灭火创造有利条件\n\n常见违规行为：\n• 用砖头、灭火器挡门保持开启\n• 私自拆除闭门器\n• 防火门损坏后不及时维修\n\n法律规定：\n《高层民用建筑消防安全管理规定》明确要求常闭式防火门必须保持常闭状态。',
    category: 'guide', coverImage: '', publishTime: '2026-05-20', readCount: 3892, likeCount: 567,
  },
  {
    id: 'kn-004', title: '高层住宅火灾逃生指南：关键时刻能救命',
    summary: '掌握正确的火灾逃生方法，在紧急情况下做出正确判断，可以大大提高生存几率。',
    content: '【逃生指南】\n\n一、判断火情\n• 触摸门把手，如果发热切勿开门\n• 观察门外是否有浓烟\n\n二、逃生原则\n• 小火快跑：火势较小且逃生路线安全时，迅速撤离\n• 浓烟关门：门外浓烟弥漫时，退回室内，用湿布堵住门缝\n• 不乘电梯：火灾时电梯可能断电，必须走疏散楼梯\n\n三、待援要点\n• 选择有窗户的房间\n• 在窗口用鲜艳物品发出求救信号\n• 拨打119告知确切位置\n\n四、日常准备\n• 家中常备灭火器、防烟面罩\n• 熟悉居住楼层的逃生路线\n• 参与小区消防演练',
    category: 'guide', coverImage: '', publishTime: '2026-06-10', readCount: 7210, likeCount: 892,
  },
  {
    id: 'kn-005', title: '物联网+AI：智慧消防如何守护高层住宅安全',
    summary: 'NB-IoT门磁、AI视觉识别、云端大数据分析等新技术正在重塑高层住宅消防安全管理模式。',
    content: '【技术前沿】\n\n一、智能门磁监测系统\n通过NB-IoT窄带物联网技术，在防火门上安装智能门磁传感器，实时监测防火门开关状态。当防火门开启超过设定时长时，系统自动向物业管理平台推送告警。\n\n二、AI视觉识别\n利用深度学习算法（YOLO等），通过楼道监控摄像头自动识别电动车进楼、楼道杂物堆积、火焰烟雾等异常情况，准确率可达95%以上。\n\n三、大数据分析\n汇集门状态数据、环境传感器数据、告警记录、居民上报等海量信息，通过数据分析识别高频隐患点，为精准化消防管理提供决策支持。\n\n四、云平台联动\n智慧消防平台可与119指挥中心、社区网格化管理平台、物业管理系统对接，实现从发现到处置的全链路闭环管理。',
    category: 'tech', coverImage: '', publishTime: '2026-07-05', readCount: 1520, likeCount: 234,
  },
]

// ==================== 消防答题模拟数据 ====================

// ==================== 消防热点新闻 ====================

export const mockFireNews: KnowledgeArticle[] = [
  {
    id: 'news-001', title: '【最新】国务院安委会部署2026年高层建筑消防安全"回头看"专项行动',
    summary: '7月10日，国务院安委会发布通知，要求全国范围内对高层建筑重大火灾风险隐患开展"回头看"专项整治，重点核查2025年排查出的4大类隐患整改情况。',
    content: '【实时热点】2026年7月10日，国务院安委会办公室印发《关于开展高层建筑重大火灾风险隐患"回头看"专项整治的通知》。\n\n重点内容：\n1. 核查范围：全国已排查的23.6万栋高层建筑\n2. 四大重点：外墙保温材料、消防设施完好率、疏散通道畅通、电动车停放充电管理\n3. 时间节点：2026年7月-12月\n4. 新要求：推动智慧消防系统接入率不低于60%\n5. 问责机制：对整改不到位的物业企业纳入失信名单\n\n政策解读：这是继2025年高层建筑消防安全专项整治后的延续性政策，表明国家对此项工作的高度重视。对物业企业而言，接入智慧消防系统已成为政策要求而非可选项。',
    category: 'policy', coverImage: '', publishTime: '2026-07-10', readCount: 8920, likeCount: 456,
  },
  {
    id: 'news-002', title: '【热点】香港大埔火灾后续：全港启动高层住宅外墙消防安全大排查',
    summary: '2025年11月香港大埔宏福苑五级火警造成55人死亡后，香港特区政府2026年6月完成调查报告，7月起全港高层住宅外墙消防隐患大排查。',
    content: '【深度追踪】2025年11月26日香港大埔宏福苑五级火警是香港近60年来最严重的火灾。2026年6月，特区政府公布最终调查报告：\n\n事故原因：\n1. 外墙竹制脚手架+绿色网布形成"立体燃烧"通道\n2. 多栋楼同时施工导致防火间距临时消失\n3. 外墙发泡胶包封助燃\n4. 缺乏阻燃规范\n\n后续措施：\n• 2026年7月起全港高层住宅外墙消防隐患大排查\n• 修订《建筑物条例》加入外墙施工消防规范\n• 强制要求高层住宅安装独立火灾报警系统\n• 拨款50亿港元用于老旧高层消防改造\n\n对我们项目的启示：香港的教训表明，高层住宅消防安全管理必须做到"全覆盖、无死角"。我们的智慧消防监测系统正好契合这一需求。',
    category: 'case', coverImage: '', publishTime: '2026-07-08', readCount: 12560, likeCount: 782,
  },
  {
    id: 'news-003', title: '【政策速递】广东省高层建筑消防安全管理规定正式施行，智慧消防写入地方法规',
    summary: '全国首个覆盖民用+工业建筑的省级高层消防专项规章7月1日起施行，明确要求新建高层住宅必须配套智慧消防监测系统。',
    content: '【政策解读】2026年7月1日起，《广东省高层建筑消防安全管理规定》正式施行。\n\n核心条款：\n1. 适用范围：全省17.05万栋高层建筑（全国第一）\n2. 智慧消防：新建高层住宅必须同步设计、施工、验收智慧消防监测系统\n3. 电动车管理：严禁进楼入户，物业须安装电梯AI识别阻止系统\n4. 防火门管理：常闭式防火门必须保持关闭，鼓励安装智能门磁\n5. 老旧高层：2005年前建成的高层住宅，5年内完成消防设施更新\n6. 财政支持：省财政安排专项资金对改造项目给予30-50%补贴\n\n对我项目的意义：广东省的政策为我们的产品提供了明确的法律依据和市场空间。17万栋高层建筑=至少17万个潜在客户。',
    category: 'policy', coverImage: '', publishTime: '2026-07-01', readCount: 6530, likeCount: 321,
  },
  {
    id: 'news-004', title: '【警示】郑州管城区"4·25"高层住宅火灾调查：烟头+杂物=致命组合',
    summary: '2024年郑州管城区一高层住宅12楼火灾，起火原因为户主将未熄灭烟头扔进卧室垃圾桶后外出，教训深刻。',
    content: '【案例警示】2024年4月25日，郑州市管城回族区一小区12楼发生火灾。\n\n事故经过：\n• 11时25分：指挥中心接到报警\n• 消防员到场后兵分多路排查疏散被困人员\n• 明火很快被扑灭，共疏散群众20人\n• 着火物质为屋内垃圾、家具、电器等\n\n事故原因：户主将未熄灭的烟头扔进卧室垃圾桶后外出，烟头引燃周围可燃物。\n\n教训：\n1. 烟头表面温度可达200-300°C，中心温度700-800°C\n2. 卧床吸烟、乱扔烟头是高层住宅火灾重要原因\n3. 家中堆放大量杂物会大大增加火灾风险\n4. 人走火灭、人走电断是最基本的防火习惯',
    category: 'case', coverImage: '', publishTime: '2026-06-20', readCount: 4210, likeCount: 198,
  },
  {
    id: 'news-005', title: '【前沿】2026世界人工智能大会：AI消防检测准确率突破98%',
    summary: '7月6日上海WAIC上，多家企业展示了AI消防检测最新成果，火焰检测准确率达98.3%，烟雾检测准确率97.6%。',
    content: '【技术前沿】2026年7月6-8日，世界人工智能大会（WAIC）在上海举办。\n\n消防AI亮点：\n1. 火焰检测：YOLOv9模型准确率98.3%，平均检测延迟<200ms\n2. 烟雾检测：多光谱融合方案准确率97.6%，可区分火灾烟雾与烹饪油烟\n3. 电动车识别：ReID跨摄像头追踪准确率92.1%\n4. 边缘计算：海思AI芯片实现摄像头端侧推理，无需上传云端\n5. 数字孪生：3D建模+实时数据映射，实现全楼消防态势感知\n\n产业趋势：AI消防已从"实验室"走向"工程化"，成本快速下降。单路摄像头AI分析成本已降至每年500元以内。',
    category: 'tech', coverImage: '', publishTime: '2026-07-06', readCount: 3890, likeCount: 267,
  },
]

export const mockQuizQuestions: QuizQuestion[] = [
  {
    id: 1,
    question: '高层住宅发生火灾时，以下哪种做法是正确的？',
    options: ['乘坐电梯快速下楼', '用湿毛巾捂住口鼻走疏散楼梯', '跳窗逃生', '躲在衣柜里等待救援'],
    correctIndex: 1,
    explanation: '火灾时电梯可能断电导致被困，应使用疏散楼梯逃生。湿毛巾可过滤部分有毒烟气。',
  },
  {
    id: 2,
    question: '常闭式防火门在平时应该保持什么状态？',
    options: ['保持敞开，方便通行', '保持关闭', '用砖头顶住', '拆掉闭门器'],
    correctIndex: 1,
    explanation: '常闭式防火门必须保持关闭状态，才能在火灾时阻止烟气和火势蔓延。',
  },
  {
    id: 3,
    question: '电动车应该在哪里充电？',
    options: ['推进家里充电', '在楼道里充电', '在小区指定的集中充电桩充电', '从窗户拉电线下来充电'],
    correctIndex: 2,
    explanation: '电动车应在指定集中充电区域充电，严禁进楼入户、飞线充电。',
  },
  {
    id: 4,
    question: '发现楼道有杂物堵塞消防通道，应该怎么办？',
    options: ['无所谓，不影响通行就行', '拍照上报物业或通过App隐患上报', '自己也放点东西', '等别人去处理'],
    correctIndex: 1,
    explanation: '消防通道必须保持畅通。发现堵塞应及时向物业反映或通过正规渠道上报。',
  },
  {
    id: 5,
    question: '电缆井（管道井）的防火封堵有什么作用？',
    options: ['美观装饰', '防止烟囱效应，阻止火势和烟气向上蔓延', '隔音降噪', '防老鼠'],
    correctIndex: 1,
    explanation: '电缆井是高层建筑的竖向通道，若防火封堵不到位，火灾时会产生"烟囱效应"，使火势和浓烟迅速向上层蔓延。',
  },
  {
    id: 6,
    question: '以下哪种物品不适合放在疏散楼梯间？',
    options: ['灭火器', '应急照明灯', '旧家具和纸箱', '疏散指示标志'],
    correctIndex: 2,
    explanation: '疏散楼梯间严禁堆放杂物，旧家具和纸箱等可燃物会阻碍逃生并增加火灾风险。',
  },
  {
    id: 7,
    question: '高层住宅外墙保温材料应该是？',
    options: ['越便宜越好', '易燃材料', '不燃或难燃材料', '泡沫塑料'],
    correctIndex: 2,
    explanation: '根据国家规范，高层住宅外墙保温材料必须使用不燃或难燃材料（A级或B1级）。',
  },
  {
    id: 8,
    question: '闻到楼道有烧焦味或看到烟雾，首先应该？',
    options: ['打开房门查看', '立即拨打119并通知物业', '不管它继续睡觉', '发朋友圈'],
    correctIndex: 1,
    explanation: '发现异常应立即报警并通知物业，同时做好自身防护准备。切勿盲目开门查看。',
  },
]

// ==================== 仪表盘统计数据 ====================

export const mockDashboardStats: DashboardStats = {
  totalDoors: 24,
  abnormalDoors: 3,
  totalAlerts: 127,
  pendingAlerts: 4,
  todayReports: 2,
  safetyScore: 86,
  doorStatusDistribution: { normal: 20, abnormal: 3, offline: 1 },
  alertTrend: [
    { date: '07-05', count: 5 }, { date: '07-06', count: 8 }, { date: '07-07', count: 3 },
    { date: '07-08', count: 6 }, { date: '07-09', count: 7 }, { date: '07-10', count: 4 },
    { date: '07-11', count: 3 },
  ],
  monthlyStats: [
    { month: '1月', alerts: 35, reports: 12, resolved: 32 },
    { month: '2月', alerts: 42, reports: 18, resolved: 38 },
    { month: '3月', alerts: 28, reports: 10, resolved: 30 },
    { month: '4月', alerts: 38, reports: 15, resolved: 35 },
    { month: '5月', alerts: 45, reports: 20, resolved: 40 },
    { month: '6月', alerts: 31, reports: 14, resolved: 33 },
    { month: '7月', alerts: 22, reports: 8, resolved: 18 },
  ],
}
