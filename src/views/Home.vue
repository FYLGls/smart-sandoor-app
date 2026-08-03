<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDoorStore } from '@/stores/door'
import { useAlertStore } from '@/stores/alerts'
import { fetchDashboardStats } from '@/utils/api'
import type { DashboardStats } from '@/types'

const router = useRouter()
const doorStore = useDoorStore()
const alertStore = useAlertStore()
const stats = ref<DashboardStats | null>(null)
const loading = ref(true)

const safetyScoreColor = computed(() => {
  if (!stats.value) return '#95A5A6'
  const s = stats.value.safetyScore
  if (s >= 90) return '#27AE60'
  if (s >= 70) return '#F39C12'
  return '#E74C3C'
})

const safetyLevel = computed(() => {
  if (!stats.value) return '--'
  const s = stats.value.safetyScore
  if (s >= 90) return '优秀'
  if (s >= 80) return '良好'
  if (s >= 70) return '一般'
  return '需改善'
})

onMounted(async () => {
  loading.value = true
  try {
    stats.value = await fetchDashboardStats()
    await doorStore.loadDoors()
    await alertStore.loadAlerts()
  } finally {
    loading.value = false
  }
})

function goDoorMonitor() { router.push('/door-monitor') }
function goAlertCenter() { router.push('/alert-center') }
function goHallway() { router.push('/hallway-safety') }
function goReport() { router.push('/report') }
function goAlertDetail(id: string) { router.push(`/alert/${id}`) }
</script>

<template>
  <div class="page-container">
    <!-- 顶部 -->
    <div class="home-header">
      <div class="header-left">
        <h1 class="app-name">🏢 高层住宅智慧消防</h1>
        <p class="app-subtitle">三门户全监测 · 隐患实时告警 · 三方协同治理</p>
      </div>
      <div class="header-right">
        <div class="safety-ring" :style="{ borderColor: safetyScoreColor }">
          <span class="score-num" :style="{ color: safetyScoreColor }">{{ stats?.safetyScore ?? '--' }}</span>
          <span class="score-label">安全指数</span>
        </div>
      </div>
    </div>

    <div class="page-body" v-if="!loading">
      <!-- 快速入口 -->
      <div class="quick-actions">
        <div class="action-item" @click="goDoorMonitor">
          <span class="action-icon">🚪</span>
          <span class="action-label">三门监测</span>
        </div>
        <div class="action-item" @click="goHallway">
          <span class="action-icon">🏢</span>
          <span class="action-label">楼道安全</span>
        </div>
        <div class="action-item" @click="goAlertCenter">
          <span class="action-icon">🔔</span>
          <span class="action-label">告警中心</span>
          <span v-if="stats?.pendingAlerts" class="action-badge">{{ stats.pendingAlerts }}</span>
        </div>
        <div class="action-item" @click="goReport">
          <span class="action-icon">📸</span>
          <span class="action-label">隐患上报</span>
        </div>
      </div>

      <!-- 统计卡片 -->
      <div class="stats-row">
        <div class="stat-card stat-danger" @click="goDoorMonitor">
          <span class="stat-num">{{ stats?.abnormalDoors ?? 0 }}</span>
          <span class="stat-label">异常门禁</span>
        </div>
        <div class="stat-card stat-warning" @click="goAlertCenter">
          <span class="stat-num">{{ stats?.pendingAlerts ?? 0 }}</span>
          <span class="stat-label">待处理告警</span>
        </div>
        <div class="stat-card stat-info">
          <span class="stat-num">{{ stats?.todayReports ?? 0 }}</span>
          <span class="stat-label">今日上报</span>
        </div>
        <div class="stat-card stat-success">
          <span class="stat-num">{{ safetyLevel }}</span>
          <span class="stat-label">安全等级</span>
        </div>
      </div>

      <!-- 三门状态概览 -->
      <div class="card">
        <div class="card-header flex-between">
          <span class="card-title">三门状态概览</span>
          <span class="card-more" @click="goDoorMonitor">查看全部 ›</span>
        </div>
        <div class="door-overview">
          <div class="door-row">
            <div class="door-info">
              <span class="door-icon">🚪</span>
              <span class="door-name">防火门</span>
              <span class="badge" :class="doorStore.fireDoors.some(d => d.status !== 'normal') ? 'badge-danger' : 'badge-success'">
                {{ doorStore.fireDoors.filter(d => d.status === 'normal').length }}/{{ doorStore.fireDoors.length }} 正常
              </span>
            </div>
            <span class="door-arrow">›</span>
          </div>
          <div class="divider"></div>
          <div class="door-row">
            <div class="door-info">
              <span class="door-icon">🏠</span>
              <span class="door-name">单元门</span>
              <span class="badge" :class="doorStore.unitDoors.some(d => d.status !== 'normal') ? 'badge-danger' : 'badge-success'">
                {{ doorStore.unitDoors.filter(d => d.status === 'normal').length }}/{{ doorStore.unitDoors.length }} 正常
              </span>
            </div>
            <span class="door-arrow">›</span>
          </div>
          <div class="divider"></div>
          <div class="door-row">
            <div class="door-info">
              <span class="door-icon">🚗</span>
              <span class="door-name">地库门</span>
              <span class="badge" :class="doorStore.garageDoors.some(d => d.status !== 'normal') ? 'badge-danger' : 'badge-success'">
                {{ doorStore.garageDoors.filter(d => d.status === 'normal').length }}/{{ doorStore.garageDoors.length }} 正常
              </span>
            </div>
            <span class="door-arrow">›</span>
          </div>
        </div>
      </div>

      <!-- 最近告警 -->
      <div class="card">
        <div class="card-header flex-between">
          <span class="card-title">最新告警</span>
          <span class="card-more" @click="goAlertCenter">全部告警 ›</span>
        </div>
        <div v-if="alertStore.alerts.length === 0" class="empty-state">
          <span class="icon">✅</span>
          <span class="text">暂无告警，系统运行良好</span>
        </div>
        <div v-else class="alert-mini-list">
          <div
            v-for="alert in alertStore.alerts.slice(0, 3)"
            :key="alert.id"
            class="alert-mini-item"
            @click="goAlertDetail(alert.id)"
          >
            <span class="status-dot" :class="alert.severity === 'critical' ? 'abnormal' : alert.severity === 'warning' ? 'open' : 'normal'"></span>
            <div class="alert-mini-content">
              <div class="alert-mini-title">{{ alert.title }}</div>
              <div class="alert-mini-sub">{{ alert.location }} · {{ alert.time.slice(5, 16) }}</div>
            </div>
            <span class="badge" :class="alert.status === 'pending' ? 'badge-danger' : alert.status === 'processing' ? 'badge-warning' : 'badge-gray'">
              {{ alertStore.statusLabel(alert.status) }}
            </span>
          </div>
        </div>
      </div>

      <!-- 消防安全小贴士 -->
      <div class="card safety-tip">
        <div class="tip-header">
          <span>💡</span>
          <span class="card-title" style="margin-bottom:0">消防安全小贴士</span>
        </div>
        <p class="tip-text">
          防火门是高层住宅的<b>"生命之门"</b>，必须保持常闭状态。一扇敞开的防火门，可能在火灾中让整栋楼变成"烟囱"。
        </p>
        <div class="tip-actions">
          <span class="btn btn-sm btn-outline" @click="router.push('/knowledge')">学习更多 ›</span>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-else class="loading-container">
      <div class="loading-spinner"></div>
      <p>正在加载监测数据...</p>
    </div>
  </div>
</template>

<style scoped>
.home-header {
  background: linear-gradient(135deg, #E74C3C 0%, #C0392B 100%);
  padding: 16px 20px 20px;
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;
}

.app-name { font-size: 22px; font-weight: 700; margin: 0; }
.app-subtitle { font-size: 12px; opacity: 0.85; margin-top: 2px; }

.safety-ring {
  width: 62px; height: 62px;
  border-radius: 50%;
  border: 3px solid #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,0.15);
}
.score-num { font-size: 20px; font-weight: 700; color: #fff; line-height: 1; }
.score-label { font-size: 9px; color: rgba(255,255,255,0.8); }

/* 快速入口 */
.quick-actions {
  display: flex;
  justify-content: space-around;
  padding: 14px 8px;
  background: var(--bg-white);
  margin: 0 12px 10px;
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  margin-top: -8px;
  position: relative;
  z-index: 1;
}
.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  position: relative;
  padding: 4px 10px;
}
.action-icon { font-size: 28px; transition: transform 0.2s; }
.action-item:active .action-icon { transform: scale(0.9); }
.action-label { font-size: 11px; color: var(--text-secondary); }
.action-badge {
  position: absolute;
  top: -2px;
  right: 2px;
  background: var(--primary);
  color: #fff;
  font-size: 10px;
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
}

/* 统计卡片 */
.stats-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 6px;
  padding: 0 12px 10px;
}
.stat-card {
  background: var(--bg-white);
  border-radius: var(--radius);
  padding: 10px 6px;
  text-align: center;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: transform 0.2s;
}
.stat-card:active { transform: scale(0.95); }
.stat-num { font-size: 20px; font-weight: 700; display: block; line-height: 1.2; }
.stat-label { font-size: 10px; color: var(--text-secondary); margin-top: 2px; display: block; }
.stat-danger .stat-num { color: var(--primary); }
.stat-warning .stat-num { color: var(--warning); }
.stat-info .stat-num { color: var(--secondary); }
.stat-success .stat-num { color: var(--success); }

/* 卡片 */
.card-header { margin-bottom: 10px; }
.card-more { font-size: 12px; color: var(--secondary); cursor: pointer; }

/* 门概览 */
.door-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  cursor: pointer;
}
.door-info { display: flex; align-items: center; gap: 10px; }
.door-icon { font-size: 22px; }
.door-name { font-size: var(--font-md); font-weight: 500; }
.door-arrow { font-size: 18px; color: var(--text-hint); }

/* 最新告警 */
.alert-mini-list { display: flex; flex-direction: column; gap: 8px; }
.alert-mini-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: var(--bg);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background 0.2s;
}
.alert-mini-item:active { background: var(--border); }
.alert-mini-content { flex: 1; min-width: 0; }
.alert-mini-title { font-size: var(--font-md); font-weight: 500; }
.alert-mini-sub { font-size: var(--font-xs); color: var(--text-hint); margin-top: 2px; }

/* 安全小贴士 */
.safety-tip { background: linear-gradient(135deg, #FFF9E6 0%, #FFF3CD 100%); border-left: 4px solid var(--warning); }
.tip-header { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.tip-text { font-size: var(--font-sm); color: var(--text-secondary); line-height: 1.6; }
.tip-actions { margin-top: 8px; }

/* 加载 */
.loading-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--text-secondary);
}
.loading-spinner {
  width: 36px; height: 36px;
  border: 3px solid var(--border);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
