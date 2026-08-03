// ==================== 三门（Three Doors）类型定义 ====================

/** 门的类型 */
export type DoorType = 'fire_door' | 'unit_door' | 'garage_door'

/** 门的状态 */
export type DoorStatus = 'normal' | 'abnormal' | 'offline'

/** 门设备信息 */
export interface DoorDevice {
  id: string
  type: DoorType
  name: string
  location: string           // 具体位置，如 "3栋1单元15层"
  floor: number
  unit: string
  status: DoorStatus
  isClosed: boolean          // 是否关闭
  lastCheckTime: string      // 最后检测时间
  installDate: string        // 安装日期
  sensorData: DoorSensorData
  history: DoorStatusHistory[]
}

/** 门传感器数据 */
export interface DoorSensorData {
  temperature: number        // 温度(°C)
  smoke: number              // 烟雾浓度(ppm)
  battery: number            // 电池电量(%)
  signalStrength: number     // 信号强度(%)
  openDuration: number       // 当前开启时长(秒)，0表示已关闭
}

/** 门状态历史记录 */
export interface DoorStatusHistory {
  time: string
  status: DoorStatus
  isClosed: boolean
  temperature: number
}

// ==================== 楼道安全类型定义 ====================

/** 楼道监测点 */
export interface HallwayMonitor {
  id: string
  location: string           // 位置
  floor: number
  smokeLevel: number         // 烟雾浓度(ppm)
  temperature: number        // 温度(°C)
  hasObstacle: boolean       // 是否有杂物堆积
  hasEbike: boolean          // 是否有电动车
  cableWellStatus: 'sealed' | 'damaged' | 'open'  // 电缆井防火封堵状态
  lastCheckTime: string
}

// ==================== 告警类型定义 ====================

/** 告警类型 */
export type AlertType = 'fire' | 'smoke' | 'door_open' | 'obstacle' | 'ebike' | 'cable_well' | 'temperature' | 'battery_low' | 'other'

/** 告警严重程度 */
export type AlertSeverity = 'critical' | 'warning' | 'info'

/** 告警处理状态 */
export type AlertStatus = 'pending' | 'processing' | 'resolved'

/** 告警记录 */
export interface Alert {
  id: string
  type: AlertType
  severity: AlertSeverity
  title: string
  description: string
  location: string
  relatedDoorId?: string
  time: string
  status: AlertStatus
  handledBy?: string
  handleTime?: string
  handleNote?: string
  image?: string
}

// ==================== 隐患上报类型定义 ====================

/** 上报类型 */
export type ReportType = 'door_not_closed' | 'obstacle' | 'ebike' | 'smoke_smell' | 'cable_well' | 'fire_extinguisher' | 'other'

/** 居民隐患上报 */
/** 评论 */
export interface ReportComment {
  id: string
  userId: string
  userName: string       // 居民看到脱敏名，物业/管理看到实名
  displayName: string     // 脱敏名（如"张**"）
  content: string
  time: string
  isProperty: boolean     // 是否物业回复
}

/** 居民隐患上报 */
export interface HazardReport {
  id: string
  userId: string
  userName: string        // 真名（仅物业/管理可见）
  displayName: string     // 脱敏名（如"张**"，居民之间看到）
  type: ReportType
  description: string
  location: string
  images: string[]
  time: string
  status: AlertStatus
  handlerNote?: string
  likes: number           // 点赞数
  likedBy: string[]       // 点赞用户ID列表
  comments: ReportComment[] // 评论列表
}

// ==================== 消防知识类型定义 ====================

/** 消防知识文章 */
export interface KnowledgeArticle {
  id: string
  title: string
  summary: string
  content: string
  category: 'policy' | 'case' | 'guide' | 'tech'
  coverImage: string
  publishTime: string
  readCount: number
  likeCount: number
}

/** 答题题目 */
export interface QuizQuestion {
  id: number
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

/** 答题记录 */
export interface QuizRecord {
  date: string
  score: number
  total: number
}

// ==================== 用户类型定义 ====================

export type UserRole = 'resident' | 'property' | 'admin'

export interface User {
  id: string
  name: string
  phone: string
  role: UserRole
  building: string
  unit: string
  floor: number
  avatar: string
  reportCount: number     // 上报次数
  creditScore: number     // 消防信用积分
}

// ==================== 统计数据类型定义 ====================

export interface DashboardStats {
  totalDoors: number
  abnormalDoors: number
  totalAlerts: number
  pendingAlerts: number
  todayReports: number
  safetyScore: number
  doorStatusDistribution: { normal: number; abnormal: number; offline: number }
  alertTrend: { date: string; count: number }[]
  monthlyStats: { month: string; alerts: number; reports: number; resolved: number }[]
}
