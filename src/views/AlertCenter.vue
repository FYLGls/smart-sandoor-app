<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAlertStore } from '@/stores/alerts'
import type { AlertSeverity, AlertStatus } from '@/types'

const router = useRouter()
const alertStore = useAlertStore()
const loading = ref(true)
const activeSeverity = ref<AlertSeverity | 'all'>('all')
const activeStatus = ref<AlertStatus | 'all'>('all')

const severityTabs: { key: AlertSeverity | 'all'; label: string; color: string }[] = [
  { key: 'all', label: '全部', color: '#2C3E50' },
  { key: 'critical', label: '严重', color: '#E74C3C' },
  { key: 'warning', label: '警告', color: '#F39C12' },
  { key: 'info', label: '提示', color: '#3498DB' },
]

const statusTabs: { key: AlertStatus | 'all'; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待处理' },
  { key: 'processing', label: '处理中' },
  { key: 'resolved', label: '已解决' },
]

function applyFilter() {
  alertStore.severityFilter = activeSeverity.value
  alertStore.statusFilter = activeStatus.value
}

function switchSeverity(key: AlertSeverity | 'all') {
  activeSeverity.value = key
  applyFilter()
}

function switchStatus(key: AlertStatus | 'all') {
  activeStatus.value = key
  applyFilter()
}

function goDetail(id: string) { router.push(`/alert/${id}`) }

const typeIcons: Record<string, string> = {
  fire: '🔥', smoke: '💨', door_open: '🚪', obstacle: '📦',
  ebike: '🛵', cable_well: '🔌', temperature: '🌡️', battery_low: '🔋', other: '⚠️',
}

function getTypeIcon(t: string): string { return typeIcons[t] || '⚠️' }

onMounted(async () => {
  loading.value = true
  try { await alertStore.loadAlerts() } finally { loading.value = false }
})
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="title">告警中心</span>
    </div>

    <!-- 筛选区 -->
    <div class="filter-section">
      <div class="filter-row">
        <div
          v-for="tab in severityTabs" :key="tab.key"
          class="filter-chip"
          :class="{ active: activeSeverity === tab.key }"
          :style="activeSeverity === tab.key ? { background: tab.color, color: '#fff' } : {}"
          @click="switchSeverity(tab.key)"
        >{{ tab.label }}</div>
      </div>
      <div class="filter-row">
        <div
          v-for="tab in statusTabs" :key="tab.key"
          class="filter-chip"
          :class="{ active: activeStatus === tab.key }"
          @click="switchStatus(tab.key)"
        >{{ tab.label }}</div>
      </div>
    </div>

    <div class="page-body no-tab" v-if="!loading">
      <div v-if="alertStore.filteredAlerts.length === 0" class="empty-state">
        <span class="icon">✅</span>
        <span class="text">暂无符合条件的告警</span>
      </div>

      <div
        v-for="alert in alertStore.filteredAlerts" :key="alert.id"
        class="alert-card card"
        @click="goDetail(alert.id)"
      >
        <div class="alert-card-top">
          <span class="alert-type-icon">{{ getTypeIcon(alert.type) }}</span>
          <div class="alert-card-body">
            <div class="alert-title">{{ alert.title }}</div>
            <div class="alert-desc ellipsis-2">{{ alert.description }}</div>
          </div>
          <span class="badge" :class="
            alert.severity === 'critical' ? 'badge-danger' :
            alert.severity === 'warning' ? 'badge-warning' : 'badge-info'
          ">{{ alertStore.severityLabel(alert.severity) }}</span>
        </div>

        <div class="alert-card-meta">
          <span>📍 {{ alert.location }}</span>
          <span>🕐 {{ alert.time }}</span>
          <span class="badge" :class="
            alert.status === 'pending' ? 'badge-danger' :
            alert.status === 'processing' ? 'badge-warning' : 'badge-gray'
          ">{{ alertStore.statusLabel(alert.status) }}</span>
        </div>

        <div v-if="alert.handledBy" class="alert-card-handler">
          👷 处理人：{{ alert.handledBy }}
        </div>
      </div>
    </div>

    <div v-else class="loading-container">
      <div class="loading-spinner"></div>
    </div>
  </div>
</template>

<style scoped>
.filter-section {
  padding: 8px 12px;
  background: var(--bg-white);
  margin: 0 12px 8px;
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}
.filter-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  padding: 4px 0;
}
.filter-chip {
  padding: 6px 14px;
  border-radius: 16px;
  font-size: var(--font-sm);
  background: var(--bg);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}
.filter-chip.active {
  background: var(--primary);
  color: #fff;
}

.alert-card { cursor: pointer; transition: transform 0.15s; }
.alert-card:active { transform: scale(0.98); }

.alert-card-top {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin-bottom: 8px;
}
.alert-type-icon { font-size: 28px; flex-shrink: 0; }
.alert-card-body { flex: 1; min-width: 0; }
.alert-title { font-size: var(--font-md); font-weight: 600; margin-bottom: 4px; }
.alert-desc { font-size: var(--font-sm); color: var(--text-secondary); line-height: 1.5; }

.alert-card-meta {
  display: flex;
  gap: 12px;
  font-size: var(--font-xs);
  color: var(--text-secondary);
  flex-wrap: wrap;
}

.alert-card-handler {
  margin-top: 6px;
  font-size: var(--font-xs);
  color: var(--text-secondary);
}

.loading-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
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
