<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

// 初始化：恢复登录状态
onMounted(() => {
  const restored = authStore.restoreSession()
  if (!restored && route.path !== '/login') {
    router.push('/login')
  }
})

// 根据路由 meta.portal 判断当前所在端口
const portal = computed(() => (route.meta.portal as string) || 'resident')

// 登录页不显示导航
const isLoginPage = computed(() => route.path === '/login')

// ============ 👤 居民端 底部导航 ============
const residentTabs = [
  { portal: 'resident', path: '/home', icon: '🏠', label: '首页' },
  { portal: 'resident', path: '/community', icon: '👥', label: '社区' },
  { portal: 'resident', path: '/report', icon: '📸', label: '上报' },
  { portal: 'resident', path: '/knowledge', icon: '📚', label: '知识' },
  { portal: 'resident', path: '/mine', icon: '👤', label: '我的' },
]

// ============ 🏢 物业端 底部导航 ============
const propertyTabs = [
  { portal: 'property', path: '/property/home', icon: '📊', label: '工作台' },
  { portal: 'property', path: '/property/device-manager', icon: '📡', label: '设备' },
  { portal: 'property', path: '/property/workorders', icon: '📋', label: '工单' },
  { portal: 'property', path: '/property/alerts', icon: '🔔', label: '告警' },
  { portal: 'property', path: '/property/mine', icon: '👷', label: '我的' },
]

// ============ 🛡️ 管理端 底部导航 ============
const govTabs = [
  { portal: 'gov', path: '/gov/overview', icon: '📊', label: '总览' },
  { portal: 'gov', path: '/gov/supervision', icon: '📋', label: '监督' },
  { portal: 'gov', path: '/gov/analysis', icon: '📈', label: '分析' },
  { portal: 'gov', path: '/gov/simulation', icon: '🔬', label: '模拟' },
]

// 哪些路由需要显示底部导航
const residentPaths = residentTabs.map(t => t.path)
const propertyPaths = propertyTabs.map(t => t.path)
const govPaths = propertyTabs.map(() => '').length > 0  // just checking portal

const showTabBar = computed(() => {
  if (isLoginPage.value) return false
  if (portal.value === 'resident') return residentPaths.includes(route.path)
  if (portal.value === 'property') return propertyPaths.includes(route.path)
  if (portal.value === 'gov') return ['/gov/overview', '/gov/supervision', '/gov/analysis', '/gov/simulation'].includes(route.path)
  return false
})

const currentTabs = computed(() => {
  if (portal.value === 'property') return propertyTabs
  if (portal.value === 'gov') return govTabs
  return residentTabs
})

function switchTab(tab: { path: string }) {
  router.push(tab.path)
}
</script>

<template>
  <div class="app-shell">
    <router-view />

    <!-- 底部导航（三端各自独立） -->
    <div v-if="showTabBar" class="tab-bar" :class="{
      'tab-bar-property': portal === 'property',
      'tab-bar-gov': portal === 'gov',
    }">
      <div
        v-for="tab in currentTabs"
        :key="tab.path"
        class="tab-item"
        :class="{ active: route.path === tab.path }"
        @click="switchTab(tab)"
      >
        <span class="tab-icon">{{ tab.icon }}</span>
        <span class="tab-label">{{ tab.label }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

.tab-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: var(--tab-height);
  background: var(--bg-white);
  display: flex;
  align-items: center;
  justify-content: space-around;
  border-top: 1px solid var(--border);
  padding-bottom: var(--safe-area-bottom, 0);
  z-index: 100;
}

.tab-bar-property {
  background: #f8fafc;
  border-top: 2px solid #3498db33;
}

.tab-bar-gov {
  background: #fafbfc;
  border-top: 2px solid #e74c3c22;
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 4px 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-icon {
  font-size: 22px;
  transition: transform 0.2s;
}

.tab-label {
  font-size: 10px;
  color: var(--text-secondary);
  transition: color 0.2s;
}

.tab-item.active .tab-label {
  color: var(--primary);
  font-weight: 500;
}

.tab-item.active .tab-icon {
  transform: scale(1.1);
}

.tab-item:active {
  opacity: 0.7;
}
</style>
