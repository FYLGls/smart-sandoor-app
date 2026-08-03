import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  // ============ 登录 ============
  { path: '/login', name: 'Login', component: () => import('@/views/Login.vue'), meta: { title: '登录', noAuth: true } },

  // ============ 入口重定向 ============
  { path: '/', redirect: '/home' },

  // ============ 👤 居民端 ============
  {
    path: '/home', name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '高层住宅智慧消防监测系统', portal: 'resident' },
  },
  {
    path: '/door-monitor', name: 'DoorMonitor',
    component: () => import('@/views/DoorMonitor.vue'),
    meta: { title: '三门监测', portal: 'resident' },
  },
  {
    path: '/hallway-safety', name: 'HallwaySafety',
    component: () => import('@/views/HallwaySafety.vue'),
    meta: { title: '楼道安全', portal: 'resident' },
  },
  {
    path: '/alert-center', name: 'AlertCenter',
    component: () => import('@/views/AlertCenter.vue'),
    meta: { title: '告警中心', portal: 'resident' },
  },
  {
    path: '/alert/:id', name: 'AlertDetail',
    component: () => import('@/views/AlertDetail.vue'),
    meta: { title: '告警详情', portal: 'resident' },
  },
  {
    path: '/report', name: 'Report',
    component: () => import('@/views/Report.vue'),
    meta: { title: '隐患上报', portal: 'resident' },
  },
  {
    path: '/knowledge', name: 'Knowledge',
    component: () => import('@/views/Knowledge.vue'),
    meta: { title: '消防知识', portal: 'resident' },
  },
  {
    path: '/knowledge/:id', name: 'KnowledgeDetail',
    component: () => import('@/views/KnowledgeDetail.vue'),
    meta: { title: '知识详情', portal: 'resident' },
  },
  {
    path: '/quiz', name: 'Quiz',
    component: () => import('@/views/Quiz.vue'),
    meta: { title: '消防答题', portal: 'resident' },
  },
  {
    path: '/mine', name: 'Mine',
    component: () => import('@/views/Mine.vue'),
    meta: { title: '个人中心', portal: 'resident' },
  },

  // ============ 🏢 物业端 ============
  {
    path: '/property/home', name: 'PropertyHome',
    component: () => import('@/views/property/PropertyHome.vue'),
    meta: { title: '物业工作台', portal: 'property' },
  },
  {
    path: '/property/camera', name: 'CameraMonitor',
    component: () => import('@/views/property/CameraMonitor.vue'),
    meta: { title: 'AI视频监控', portal: 'property' },
  },
  {
    path: '/property/devices', name: 'PropertyDevices',
    component: () => import('@/views/property/PropertyDevices.vue'),
    meta: { title: '设备管理', portal: 'property' },
  },
  {
    path: '/property/alerts', name: 'PropertyAlerts',
    component: () => import('@/views/property/PropertyAlerts.vue'),
    meta: { title: '告警处理', portal: 'property' },
  },
  {
    path: '/property/reports', name: 'PropertyReports',
    component: () => import('@/views/property/PropertyReports.vue'),
    meta: { title: '居民上报处理', portal: 'property' },
  },
  {
    path: '/property/mine', name: 'PropertyMine',
    component: () => import('@/views/property/PropertyMine.vue'),
    meta: { title: '物业中心', portal: 'property' },
  },

  // ============ 🛡️ 管理端 ============
  {
    path: '/gov/overview', name: 'GovOverview',
    component: () => import('@/views/gov/GovOverview.vue'),
    meta: { title: '辖区总览', portal: 'gov' },
  },
  {
    path: '/gov/supervision', name: 'GovSupervision',
    component: () => import('@/views/gov/GovSupervision.vue'),
    meta: { title: '监督台账', portal: 'gov' },
  },
  {
    path: '/gov/analysis', name: 'GovAnalysis',
    component: () => import('@/views/gov/GovAnalysis.vue'),
    meta: { title: '数据分析', portal: 'gov' },
  },

  // ============ 🏢 物业端：设备管理中心 ============
  {
    path: '/property/device-manager', name: 'DeviceManager',
    component: () => import('@/views/property/DeviceManager.vue'),
    meta: { title: '设备管理中心', portal: 'property' },
  },

  // ============ 🏢 物业端：治理闭环 ============
  {
    path: '/property/workorders', name: 'WorkOrderCenter',
    component: () => import('@/views/property/WorkOrderCenter.vue'),
    meta: { title: '工单中心 · 整改闭环', portal: 'property' },
  },

  // ============ 💰 通用：财税激励 ============
  {
    path: '/fiscal-incentive', name: 'FiscalIncentive',
    component: () => import('@/views/FiscalIncentive.vue'),
    meta: { title: '财税激励与治理成效', portal: 'resident' },
  },

  // ============ 🚪 通用：三门专题 ============
  {
    path: '/three-door-center', name: 'ThreeDoorCenter',
    component: () => import('@/views/ThreeDoorCenter.vue'),
    meta: { title: '三门专题治理', portal: 'resident' },
  },

  // ============ 🛡️ 管理端：政策模拟 ============
  {
    path: '/gov/simulation', name: 'PolicySimulation',
    component: () => import('@/views/gov/PolicySimulation.vue'),
    meta: { title: '政策模拟沙盘', portal: 'gov' },
  },

  // ============ 🚀 通用：落地指南 ============
  {
    path: '/deployment-guide', name: 'DeploymentGuide',
    component: () => import('@/views/DeploymentGuide.vue'),
    meta: { title: '落地就绪评估与部署指南', portal: 'resident' },
  },

  // ============ 📅 通用：值班管理 ============
  {
    path: '/duty-roster', name: 'DutyRoster',
    component: () => import('@/views/DutyRoster.vue'),
    meta: { title: '值班管理与通讯录', portal: 'resident' },
  },

  // ============ 🤝 通用：协同处置 ============
  {
    path: '/collaboration', name: 'CollaborationHub',
    component: () => import('@/views/CollaborationHub.vue'),
    meta: { title: '协同处置中心', portal: 'resident' },
  },

  // ============ 👥 居民端：社区动态 ============
  {
    path: '/community', name: 'Community',
    component: () => import('@/views/Community.vue'),
    meta: { title: '社区动态', portal: 'resident' },
  },

  // ============ 🔒 通用：系统架构 ============
  {
    path: '/system-capability', name: 'SystemCapability',
    component: () => import('@/views/SystemCapability.vue'),
    meta: { title: '系统容量与架构', portal: 'resident' },
  },
  {
    path: '/database-schema', name: 'DatabaseSchema',
    component: () => import('@/views/DatabaseSchema.vue'),
    meta: { title: '数据库架构设计', portal: 'resident' },
  },

  // ============ 🔒 通用：数据安全中心 ============
  {
    path: '/security', name: 'SecurityCenter',
    component: () => import('@/views/SecurityCenter.vue'),
    meta: { title: '数据安全与隐私保护', portal: 'resident' },
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach((to, from) => {
  document.title = (to.meta.title as string) || '高层住宅智慧消防监测系统'

  // 登录页无需鉴权
  if (to.meta.noAuth) return true

  // 检查登录状态
  const authData = localStorage.getItem('auth')
  if (!authData) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  // 角色权限校验
  try {
    const auth = JSON.parse(authData)
    const portal = to.meta.portal as string | undefined

    // 物业端路由只能物业/管理员访问
    if (portal === 'property' && auth.userRole === 'resident') {
      return { path: '/home' }
    }
    // 管理端路由只能管理员访问
    if (portal === 'gov' && auth.userRole !== 'admin') {
      return { path: '/home' }
    }
  } catch {
    return { path: '/login' }
  }

  return true
})

export default router
