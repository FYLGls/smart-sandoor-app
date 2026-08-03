<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAlertStore } from '@/stores/alerts'
import { useDoorStore } from '@/stores/door'
import { fetchDashboardStats, fetchReports } from '@/utils/api'
import type { DashboardStats, HazardReport } from '@/types'

const router = useRouter()
const alertStore = useAlertStore()
const doorStore = useDoorStore()
const stats = ref<DashboardStats | null>(null)
const reports = ref<HazardReport[]>([])
const loading = ref(true)
const activeAdminTab = ref<'overview' | 'alerts' | 'reports'>('overview')

onMounted(async () => {
  loading.value = true
  try {
    stats.value = await fetchDashboardStats()
    await alertStore.loadAlerts()
    await doorStore.loadDoors()
    reports.value = await fetchReports()
  } finally {
    loading.value = false
  }
})

const pendingReports = computed(() => reports.value.filter(r => r.status === 'pending'))

function goBack() { router.back() }
function goAlertDetail(id: string) { router.push(`/alert/${id}`) }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">物业管理端</span>
    </div>

    <!-- 管理端Tab -->
    <div class="admin-tabs">
      <div
        class="admin-tab" :class="{ active: activeAdminTab === 'overview' }"
        @click="activeAdminTab = 'overview'"
      >📊 总览</div>
      <div
        class="admin-tab" :class="{ active: activeAdminTab === 'alerts' }"
        @click="activeAdminTab = 'alerts'"
      >🔔 告警处理</div>
      <div
        class="admin-tab" :class="{ active: activeAdminTab === 'reports' }"
        @click="activeAdminTab = 'reports'"
      >📸 居民上报</div>
    </div>

    <div class="page-body no-tab" v-if="!loading">
      <!-- 总览 -->
      <template v-if="activeAdminTab === 'overview'">
        <div class="stats-grid">
          <div class="admin-stat-card">
            <span class="admin-stat-num" style="color:var(--primary)">{{ stats?.abnormalDoors ?? 0 }}</span>
            <span class="admin-stat-lbl">异常门禁</span>
          </div>
          <div class="admin-stat-card">
            <span class="admin-stat-num" style="color:var(--warning)">{{ stats?.pendingAlerts ?? 0 }}</span>
            <span class="admin-stat-lbl">待处理告警</span>
          </div>
          <div class="admin-stat-card">
            <span class="admin-stat-num" style="color:var(--secondary)">{{ reports.length }}</span>
            <span class="admin-stat-lbl">居民上报</span>
          </div>
          <div class="admin-stat-card">
            <span class="admin-stat-num" style="color:var(--success)">{{ stats?.safetyScore ?? '--' }}</span>
            <span class="admin-stat-lbl">安全指数</span>
          </div>
        </div>

        <!-- 门状态分布 -->
        <div class="card">
          <div class="card-title">🚪 门禁设备状态分布</div>
          <div class="dist-bar">
            <div class="dist-seg dist-normal" :style="{ flex: stats?.doorStatusDistribution.normal || 0 }">
              {{ stats?.doorStatusDistribution.normal }} 正常
            </div>
            <div class="dist-seg dist-abnormal" :style="{ flex: stats?.doorStatusDistribution.abnormal || 0 }">
              {{ stats?.doorStatusDistribution.abnormal }} 异常
            </div>
            <div class="dist-seg dist-offline" :style="{ flex: stats?.doorStatusDistribution.offline || 0 }">
              {{ stats?.doorStatusDistribution.offline }} 离线
            </div>
          </div>
          <div class="dist-legend">
            <span><span class="legend-dot" style="background:var(--success)"></span>正常</span>
            <span><span class="legend-dot" style="background:var(--primary)"></span>异常</span>
            <span><span class="legend-dot" style="background:#95A5A6"></span>离线</span>
          </div>
        </div>

        <!-- 月度趋势 -->
        <div class="card">
          <div class="card-title">📈 月度安全趋势（2026年）</div>
          <div class="trend-chart">
            <div
              v-for="m in stats?.monthlyStats" :key="m.month"
              class="trend-bar-group"
            >
              <div class="trend-bars">
                <div class="trend-bar alert-bar" :style="{ height: (m.alerts / 50 * 60) + 'px' }" :title="'告警:' + m.alerts"></div>
                <div class="trend-bar report-bar" :style="{ height: (m.reports / 50 * 60) + 'px' }" :title="'上报:' + m.reports"></div>
              </div>
              <span class="trend-label">{{ m.month }}</span>
            </div>
          </div>
          <div class="trend-legend">
            <span><span class="legend-dot" style="background:var(--primary)"></span>告警</span>
            <span><span class="legend-dot" style="background:var(--secondary)"></span>上报</span>
          </div>
        </div>
      </template>

      <!-- 告警处理 -->
      <template v-if="activeAdminTab === 'alerts'">
        <div class="alert-summary-strip">
          <span>🔴 待处理：<b>{{ alertStore.pendingAlerts.length }}</b></span>
          <span>🟡 处理中：<b>{{ alertStore.processingAlerts.length }}</b></span>
          <span>🟢 已解决：<b>{{ alertStore.resolvedAlerts.length }}</b></span>
        </div>
        <div
          v-for="alert in alertStore.alerts" :key="alert.id"
          class="alert-admin-card card"
          @click="goAlertDetail(alert.id)"
        >
          <div class="flex-between">
            <div class="flex gap-8">
              <span class="badge" :class="
                alert.severity === 'critical' ? 'badge-danger' :
                alert.severity === 'warning' ? 'badge-warning' : 'badge-info'
              ">{{ alertStore.severityLabel(alert.severity) }}</span>
              <span class="font-bold">{{ alert.title }}</span>
            </div>
            <span class="badge" :class="
              alert.status === 'pending' ? 'badge-danger' :
              alert.status === 'processing' ? 'badge-warning' : 'badge-gray'
            ">{{ alertStore.statusLabel(alert.status) }}</span>
          </div>
          <div class="mt-8 text-hint font-sm">📍 {{ alert.location }} · 🕐 {{ alert.time }}</div>
        </div>
      </template>

      <!-- 居民上报 -->
      <template v-if="activeAdminTab === 'reports'">
        <div v-if="pendingReports.length > 0" class="card" style="background:var(--primary-light);border-left:4px solid var(--primary)">
          ⚠️ 有 <b>{{ pendingReports.length }}</b> 条居民上报待处理，请及时响应！
        </div>
        <div
          v-for="rpt in reports" :key="rpt.id"
          class="report-admin-card card"
        >
          <div class="flex-between mb-8">
            <span class="font-bold">{{ rpt.userName }}</span>
            <span class="badge" :class="
              rpt.status === 'pending' ? 'badge-danger' :
              rpt.status === 'processing' ? 'badge-warning' : 'badge-gray'
            ">{{ rpt.status === 'pending' ? '待处理' : rpt.status === 'processing' ? '处理中' : '已解决' }}</span>
          </div>
          <p class="report-desc">{{ rpt.description }}</p>
          <div class="text-hint font-sm mt-8">📍 {{ rpt.location }} · 🕐 {{ rpt.time }}</div>
          <div v-if="rpt.handlerNote" class="handle-note mt-8">
            💬 回复：{{ rpt.handlerNote }}
          </div>
        </div>
      </template>
    </div>

    <div v-else class="loading-container">
      <div class="loading-spinner"></div>
    </div>
  </div>
</template>

<style scoped>
.admin-tabs {
  display: flex;
  margin: 0 12px 8px;
  background: var(--bg-white);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}
.admin-tab {
  flex: 1;
  text-align: center;
  padding: 10px 8px;
  font-size: var(--font-sm);
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-secondary);
  border-bottom: 2px solid transparent;
}
.admin-tab.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
  font-weight: 600;
}

/* 总览统计 */
.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 6px;
  padding: 0 12px 10px;
}
.admin-stat-card {
  background: var(--bg-white);
  border-radius: var(--radius);
  padding: 12px 6px;
  text-align: center;
  box-shadow: var(--shadow-sm);
}
.admin-stat-num { font-size: 24px; font-weight: 700; display: block; }
.admin-stat-lbl { font-size: 10px; color: var(--text-secondary); margin-top: 2px; display: block; }

/* 分布条 */
.dist-bar {
  display: flex;
  height: 32px;
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 8px;
}
.dist-seg {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-xs);
  color: #fff;
  font-weight: 600;
  min-width: 0;
}
.dist-normal { background: var(--success); }
.dist-abnormal { background: var(--primary); }
.dist-offline { background: #95A5A6; }
.dist-legend { display: flex; gap: 16px; font-size: var(--font-xs); color: var(--text-secondary); }
.legend-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px; }

/* 月度趋势图 */
.trend-chart { display: flex; align-items: flex-end; gap: 12px; height: 100px; padding-top: 10px; justify-content: space-around; }
.trend-bar-group { display: flex; flex-direction: column; align-items: center; gap: 4px; flex: 1; }
.trend-bars { display: flex; gap: 3px; align-items: flex-end; height: 60px; }
.trend-bar { width: 10px; border-radius: 3px 3px 0 0; transition: height 0.3s; }
.alert-bar { background: var(--primary); }
.report-bar { background: var(--secondary); }
.trend-label { font-size: 9px; color: var(--text-hint); }
.trend-legend { display: flex; gap: 16px; font-size: var(--font-xs); color: var(--text-secondary); margin-top: 8px; }

/* 告警处理 */
.alert-summary-strip {
  display: flex;
  gap: 16px;
  padding: 10px 16px;
  background: var(--bg-white);
  margin: 0 12px 8px;
  border-radius: var(--radius);
  font-size: var(--font-sm);
  box-shadow: var(--shadow-sm);
}
.alert-admin-card { cursor: pointer; transition: transform 0.15s; }
.alert-admin-card:active { transform: scale(0.98); }

/* 居民上报 */
.report-desc { font-size: var(--font-md); line-height: 1.6; color: var(--text-primary); }
.report-admin-card .handle-note {
  padding: 8px 10px;
  background: var(--success-light);
  border-radius: var(--radius-sm);
  font-size: var(--font-sm);
  color: var(--success);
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
