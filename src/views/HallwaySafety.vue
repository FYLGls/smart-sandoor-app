<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { fetchHallways } from '@/utils/api'
import type { HallwayMonitor } from '@/types'

const router = useRouter()
const hallways = ref<HallwayMonitor[]>([])
const loading = ref(true)

const summary = computed(() => ({
  total: hallways.value.length,
  hasObstacle: hallways.value.filter(h => h.hasObstacle).length,
  hasEbike: hallways.value.filter(h => h.hasEbike).length,
  cableWellIssue: hallways.value.filter(h => h.cableWellStatus !== 'sealed').length,
  highSmoke: hallways.value.filter(h => h.smokeLevel > 3).length,
}))

function cableStatusLabel(s: string): string {
  const m: Record<string, string> = { sealed: '完好', damaged: '破损', open: '未封堵' }
  return m[s] || s
}

function cableStatusClass(s: string): string { return s }

onMounted(async () => {
  loading.value = true
  try { hallways.value = await fetchHallways() } finally { loading.value = false }
})

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">楼道安全监测</span>
    </div>

    <div class="page-body no-tab" v-if="!loading">
      <!-- 风险概览 -->
      <div class="risk-summary card">
        <div class="card-title">🔍 风险概览</div>
        <div class="risk-grid">
          <div class="risk-item" :class="{ 'risk-active': summary.hasObstacle > 0 }">
            <span class="risk-icon">📦</span>
            <span class="risk-num">{{ summary.hasObstacle }}</span>
            <span class="risk-label">杂物堆积</span>
          </div>
          <div class="risk-item" :class="{ 'risk-active': summary.hasEbike > 0 }">
            <span class="risk-icon">🛵</span>
            <span class="risk-num">{{ summary.hasEbike }}</span>
            <span class="risk-label">电动车入楼</span>
          </div>
          <div class="risk-item" :class="{ 'risk-active': summary.cableWellIssue > 0 }">
            <span class="risk-icon">🔌</span>
            <span class="risk-num">{{ summary.cableWellIssue }}</span>
            <span class="risk-label">电缆井问题</span>
          </div>
          <div class="risk-item" :class="{ 'risk-active': summary.highSmoke > 0 }">
            <span class="risk-icon">💨</span>
            <span class="risk-num">{{ summary.highSmoke }}</span>
            <span class="risk-label">烟雾异常</span>
          </div>
        </div>
      </div>

      <!-- 监测点列表 -->
      <div
        v-for="hw in hallways" :key="hw.id"
        class="hallway-card card"
      >
        <div class="hw-header">
          <div>
            <div class="hw-location">📍 {{ hw.location }}</div>
            <div class="hw-time text-hint font-sm">最后检测：{{ hw.lastCheckTime }}</div>
          </div>
          <span class="hw-floor">F{{ hw.floor }}</span>
        </div>

        <div class="hw-metrics">
          <div class="hw-metric">
            <span>🌡️ 温度</span>
            <span :class="{ 'text-warning': hw.temperature > 30 }">{{ hw.temperature }}°C</span>
          </div>
          <div class="hw-metric">
            <span>💨 烟雾</span>
            <span :class="{ 'text-primary': hw.smokeLevel > 3 }">{{ hw.smokeLevel }} ppm</span>
          </div>
          <div class="hw-metric">
            <span>📦 杂物</span>
            <span class="badge" :class="hw.hasObstacle ? 'badge-danger' : 'badge-success'">{{ hw.hasObstacle ? '有堆积' : '无' }}</span>
          </div>
          <div class="hw-metric">
            <span>🛵 电动车</span>
            <span class="badge" :class="hw.hasEbike ? 'badge-danger' : 'badge-success'">{{ hw.hasEbike ? '有' : '无' }}</span>
          </div>
        </div>

        <div class="hw-cable">
          <span>🔌 电缆井防火封堵：</span>
          <span class="status-dot" :class="cableStatusClass(hw.cableWellStatus)"></span>
          <span :class="{
            'text-success': hw.cableWellStatus === 'sealed',
            'text-warning': hw.cableWellStatus === 'damaged',
            'text-primary': hw.cableWellStatus === 'open'
          }">{{ cableStatusLabel(hw.cableWellStatus) }}</span>
        </div>

        <!-- 风险提示 -->
        <div v-if="hw.hasObstacle || hw.hasEbike || hw.cableWellStatus !== 'sealed' || hw.smokeLevel > 3" class="hw-warning">
          <span>⚠️</span>
          <span>
            <template v-if="hw.hasEbike">电动车进入楼道，存在严重火灾隐患！</template>
            <template v-else-if="hw.smokeLevel > 3">烟雾浓度异常，请立即排查！</template>
            <template v-else-if="hw.hasObstacle">楼道杂物堵塞疏散通道，请及时清理。</template>
            <template v-else-if="hw.cableWellStatus !== 'sealed'">电缆井封堵异常，存在烟囱效应风险。</template>
          </span>
        </div>
      </div>
    </div>

    <div v-else class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载监测数据...</p>
    </div>
  </div>
</template>

<style scoped>
.risk-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 10px;
}
.risk-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  border-radius: var(--radius-sm);
  background: var(--bg);
  transition: all 0.2s;
}
.risk-item.risk-active { background: var(--primary-light); }
.risk-icon { font-size: 24px; }
.risk-num { font-size: 22px; font-weight: 700; }
.risk-label { font-size: 10px; color: var(--text-secondary); }
.risk-active .risk-num { color: var(--primary); }

.hallway-card { cursor: default; }
.hw-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}
.hw-location { font-size: var(--font-md); font-weight: 600; }
.hw-time { margin-top: 2px; }
.hw-floor {
  background: var(--primary);
  color: #fff;
  width: 36px; height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-sm);
  font-weight: 700;
  flex-shrink: 0;
}

.hw-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 6px;
  margin-bottom: 10px;
}
.hw-metric {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 8px 4px;
  background: var(--bg);
  border-radius: var(--radius-sm);
  font-size: var(--font-xs);
  color: var(--text-secondary);
}
.hw-metric span:last-child { font-weight: 600; font-size: var(--font-sm); color: var(--text-primary); }

.hw-cable {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--font-sm);
}

.hw-warning {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 10px;
  padding: 10px;
  background: var(--primary-light);
  border-radius: var(--radius-sm);
  font-size: var(--font-sm);
  color: var(--primary-dark);
  line-height: 1.5;
}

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
