<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const userStore = useUserStore()
const authStore = useAuthStore()

function handleLogout() {
  authStore.logout()
  router.push('/login')
}

const menuItems = [
  { icon: '🚪', label: '三门监测', path: '/door-monitor' },
  { icon: '🚪', label: '三门专题治理', path: '/three-door-center' },
  { icon: '🏢', label: '楼道安全', path: '/hallway-safety' },
  { icon: '📅', label: '值班表与通讯录', path: '/duty-roster' },
  { icon: '💰', label: '财税激励与治理成效', path: '/fiscal-incentive' },
  { icon: '🤝', label: '协同处置中心', path: '/collaboration' },
  { icon: '📊', label: '系统容量与架构', path: '/system-capability' },
  { icon: '🗄️', label: '数据库架构设计', path: '/database-schema' },
  { icon: '🚀', label: '落地就绪评估', path: '/deployment-guide' },
]

const settingItems = [
  { icon: '🔔', label: '告警通知设置' },
  { icon: '🏠', label: '我的房产信息' },
  { icon: '🔒', label: '数据安全与隐私保护', path: '/security' },
  { icon: '❓', label: '使用帮助' },
  { icon: 'ℹ️', label: '关于高层住宅智慧消防' },
]
</script>

<template>
  <div class="page-container">
    <div class="page-header"><span class="title">个人中心</span></div>

    <div class="page-body no-tab">
      <div class="user-card card">
        <div class="user-avatar">👤</div>
        <div class="user-info">
          <div class="user-name">{{ authStore.userName || '用户' }}</div>
          <div class="user-phone">{{ authStore.userPhone || '' }}</div>
          <div class="user-role">
            <span class="badge" :class="authStore.isResident?'badge-info':authStore.isProperty?'badge-warning':'badge-danger'">
              {{ authStore.isResident?'🏠 居民':authStore.isProperty?'🏢 物业':'🛡️ 管理' }}
            </span>
          </div>
        </div>
        <div class="user-stats">
          <div class="user-stat"><span class="stat-val">{{ userStore.user.creditScore }}</span><span class="stat-lbl">消防积分</span></div>
          <div class="user-stat"><span class="stat-val">{{ userStore.user.reportCount }}</span><span class="stat-lbl">上报次数</span></div>
        </div>
      </div>

      <!-- 快捷入口 -->
      <div class="card">
        <div class="card-title">📱 功能入口</div>
        <div class="menu-list">
          <div v-for="item in menuItems" :key="item.label" class="menu-item" @click="router.push(item.path)">
            <div class="menu-left"><span class="menu-icon">{{ item.icon }}</span><span>{{ item.label }}</span></div>
            <span class="menu-arrow">›</span>
          </div>
        </div>
      </div>

      <!-- 设置 -->
      <div class="card">
        <div class="card-title">⚙️ 设置</div>
        <div class="menu-list">
          <div v-for="item in settingItems" :key="item.label" class="menu-item" :class="{clickable:!!(item as any).path}" @click="(item as any).path && router.push((item as any).path)">
            <div class="menu-left"><span class="menu-icon">{{ item.icon }}</span><span>{{ item.label }}</span></div>
            <span class="menu-arrow">›</span>
          </div>
        </div>
      </div>

      <!-- 退出 -->
      <div style="padding: 0 12px 16px;">
        <button class="btn btn-outline btn-block" style="color:var(--primary);border-color:var(--primary)" @click="handleLogout">🚪 退出登录 · 切换账号</button>
      </div>

      <div class="version-info text-center" style="padding:8px 16px 24px">
        <p class="text-hint font-sm">高层住宅智慧消防监测系统 · V1.0</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.user-card { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.user-avatar { width: 52px; height: 52px; border-radius: 50%; background: var(--primary-light); display: flex; align-items: center; justify-content: center; font-size: 28px; }
.user-info { flex: 1; min-width: 0; }
.user-name { font-size: var(--font-xl); font-weight: 700; }
.user-phone { font-size: var(--font-sm); color: var(--text-secondary); }
.user-role { margin-top: 4px; }
.user-stats { display: flex; gap: 20px; width: 100%; margin-top: 4px; }
.user-stat { display: flex; flex-direction: column; align-items: center; }
.stat-val { font-size: var(--font-xl); font-weight: 700; color: var(--primary); }
.stat-lbl { font-size: 10px; color: var(--text-hint); }

.menu-list { display: flex; flex-direction: column; }
.menu-item { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; cursor: pointer; border-bottom: 1px solid var(--divider); }
.menu-item:last-child { border-bottom: none; }
.menu-item:active { opacity: 0.6; }
.menu-left { display: flex; align-items: center; gap: 10px; }
.menu-icon { font-size: 20px; width: 28px; text-align: center; }
.menu-arrow { font-size: 16px; color: var(--text-hint); }

.version-info p { margin: 0; }
</style>
