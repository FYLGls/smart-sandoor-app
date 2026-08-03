<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { fetchAlerts } from '@/utils/api'
import type { Alert } from '@/types'

const router = useRouter()
const alerts = ref<Alert[]>([])
const loading = ref(true)
const tab = ref<'pending' | 'processing' | 'resolved'>('pending')

const filtered = computed(() => alerts.value.filter(a => a.status === tab.value))
const countByStatus = (s: string) => alerts.value.filter(a => a.status === s).length

const severityLabel = (s: string) => ({ critical: '严重', warning: '警告', info: '提示' } as Record<string, string>)[s] || s
const typeLabel = (t: string) => {
  const m: Record<string, string> = { fire: '🔥火情', smoke: '💨烟雾', door_open: '🚪门未关', obstacle: '📦杂物', ebike: '🛵电动车', cable_well: '🔌电缆井', temperature: '🌡️温度', battery_low: '🔋低电量', other: '⚠️其他' }
  return m[t] || t
}

function processAlert(alert: Alert) {
  const note = prompt(`处理「${alert.title}」\n请输入处理说明：`)
  if (note) {
    alert.status = 'processing'
    alert.handledBy = '李主管'
    alert.handleNote = note
  }
}

function resolveAlert(alert: Alert) {
  const note = prompt(`确认解决「${alert.title}」\n请输入处理结果：`)
  if (note) {
    alert.status = 'resolved'
    alert.handleNote = (alert.handleNote || '') + '\n解决：' + note
    alert.handleTime = new Date().toLocaleString('zh-CN')
  }
}

onMounted(async () => {
  try { alerts.value = await fetchAlerts() } finally { loading.value = false }
})

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">告警处理</span>
    </div>

    <!-- 状态Tab -->
    <div class="tab-nav">
      <div class="tab-nav-item" :class="{ active: tab === 'pending' }" @click="tab = 'pending'">
        待处理 <span class="badge badge-danger">{{ countByStatus('pending') }}</span>
      </div>
      <div class="tab-nav-item" :class="{ active: tab === 'processing' }" @click="tab = 'processing'">
        处理中 <span class="badge badge-warning">{{ countByStatus('processing') }}</span>
      </div>
      <div class="tab-nav-item" :class="{ active: tab === 'resolved' }" @click="tab = 'resolved'">
        已解决 <span class="badge badge-gray">{{ countByStatus('resolved') }}</span>
      </div>
    </div>

    <div class="page-body no-tab" v-if="!loading">
      <div v-if="filtered.length === 0" class="empty-state">
        <span class="icon">✅</span><span class="text">暂无{{ tab === 'pending' ? '待处理' : tab === 'processing' ? '处理中' : '已解决' }}告警</span>
      </div>

      <div v-for="alert in filtered" :key="alert.id" class="alert-card card" :class="{ 'card-critical': alert.severity === 'critical' }">
        <div class="alert-head">
          <span class="badge" :class="alert.severity === 'critical' ? 'badge-danger' : alert.severity === 'warning' ? 'badge-warning' : 'badge-info'">
            {{ severityLabel(alert.severity) }}
          </span>
          <span class="font-bold">{{ typeLabel(alert.type) }}</span>
          <span class="text-hint font-sm">{{ alert.time }}</span>
        </div>
        <div class="alert-title mt-8">{{ alert.title }}</div>
        <div class="alert-desc text-secondary font-sm mt-4">{{ alert.description }}</div>
        <div class="alert-loc text-hint font-sm mt-4">📍 {{ alert.location }}</div>

        <!-- 处理操作 -->
        <div class="alert-actions mt-12" v-if="tab !== 'resolved'">
          <button v-if="tab === 'pending'" class="btn btn-sm btn-primary" @click="processAlert(alert)">👷 接单处理</button>
          <button v-if="tab === 'processing'" class="btn btn-sm btn-success" @click="resolveAlert(alert)">✅ 标记解决</button>
        </div>
        <div v-if="alert.handleNote" class="handle-note mt-8">
          <div class="text-hint font-sm">📝 {{ alert.handleNote }}</div>
          <div v-if="alert.handledBy" class="text-hint font-sm">👷 {{ alert.handledBy }} · {{ alert.handleTime || '' }}</div>
        </div>
      </div>
    </div>

    <div v-else class="loading-container"><div class="loading-spinner"></div></div>
  </div>
</template>

<style scoped>
.tab-nav {
  display: flex;
  margin: 0 12px 8px;
  background: #fff;
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}
.tab-nav-item {
  flex: 1; text-align: center; padding: 10px 8px; font-size: var(--font-sm);
  cursor: pointer; color: var(--text-secondary); display: flex; align-items: center;
  justify-content: center; gap: 6px; border-bottom: 2px solid transparent; transition: all 0.2s;
}
.tab-nav-item.active { color: var(--primary); border-bottom-color: var(--primary); font-weight: 600; }

.alert-card { border-left: 3px solid var(--border); }
.alert-card.card-critical { border-left-color: var(--primary); background: #fffafa; }
.alert-head { display: flex; gap: 8px; align-items: center; }
.alert-title { font-size: var(--font-md); font-weight: 600; }
.alert-desc { line-height: 1.5; }
.alert-actions { display: flex; gap: 8px; }
.btn-success { background: var(--success); color: #fff; }
.btn-success:active { background: #219a52; }
.handle-note { padding: 8px 10px; background: var(--bg); border-radius: var(--radius-sm); }

.empty-state { display: flex; flex-direction: column; align-items: center; padding: 48px 24px; color: var(--text-hint); }
.empty-state .icon { font-size: 48px; margin-bottom: 12px; }

.loading-container { flex: 1; display: flex; align-items: center; justify-content: center; }
.loading-spinner { width: 36px; height: 36px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
