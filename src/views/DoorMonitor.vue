<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDoorStore } from '@/stores/door'
import type { DoorType, DoorDevice } from '@/types'

const router = useRouter()
const doorStore = useDoorStore()
const activeTab = ref<DoorType | 'all'>('all')
const loading = ref(true)

const tabs: { key: DoorType | 'all'; label: string; icon: string; count: number }[] = [
  { key: 'all', label: '全部', icon: '📋', count: 0 },
  { key: 'fire_door', label: '防火门', icon: '🚪', count: 0 },
  { key: 'unit_door', label: '单元门', icon: '🏠', count: 0 },
  { key: 'garage_door', label: '地库门', icon: '🚗', count: 0 },
]

const filteredDoors = computed(() => {
  if (activeTab.value === 'all') return doorStore.doors
  return doorStore.doors.filter(d => d.type === activeTab.value)
})

const statsSummary = computed(() => ({
  normal: doorStore.doors.filter(d => d.status === 'normal').length,
  abnormal: doorStore.doors.filter(d => d.status === 'abnormal').length,
  offline: doorStore.doors.filter(d => d.status === 'offline').length,
}))

function switchTab(key: DoorType | 'all') { activeTab.value = key }

function showDoorDetail(door: DoorDevice) {
  // 可跳转到门详情页，这里先用toast方式
  alert(`${door.name}\n位置：${door.location}\n状态：${doorStore.doorStatusLabel(door.status)}\n温度：${door.sensorData.temperature}°C\n烟雾：${door.sensorData.smoke}ppm\n电量：${door.sensorData.battery}%\n最后检测：${door.lastCheckTime}`)
}

function getStatusClass(status: string): string { return status }
onMounted(async () => {
  loading.value = true
  try { await doorStore.loadDoors() } finally { loading.value = false }
})

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">三门监测</span>
    </div>

    <!-- 统计概览 -->
    <div class="status-summary">
      <div class="summary-item">
        <span class="summary-num text-success">{{ statsSummary.normal }}</span>
        <span class="summary-label">正常</span>
      </div>
      <div class="summary-divider"></div>
      <div class="summary-item">
        <span class="summary-num text-primary">{{ statsSummary.abnormal }}</span>
        <span class="summary-label">异常</span>
      </div>
      <div class="summary-divider"></div>
      <div class="summary-item">
        <span class="summary-num" style="color:#95A5A6">{{ statsSummary.offline }}</span>
        <span class="summary-label">离线</span>
      </div>
    </div>

    <!-- 分类Tab -->
    <div class="tab-row">
      <div
        v-for="tab in tabs" :key="tab.key"
        class="tab-chip" :class="{ active: activeTab === tab.key }"
        @click="switchTab(tab.key)"
      >
        <span>{{ tab.icon }}</span>
        <span>{{ tab.label }}</span>
      </div>
    </div>

    <!-- 门列表 -->
    <div class="page-body no-tab" v-if="!loading">
      <div v-if="filteredDoors.length === 0" class="empty-state">
        <span class="icon">🚪</span>
        <span class="text">暂无该类型门禁设备</span>
      </div>

      <div
        v-for="door in filteredDoors" :key="door.id"
        class="door-card card"
        @click="showDoorDetail(door)"
      >
        <div class="door-card-header">
          <div class="door-card-left">
            <span class="door-card-icon">
              {{ door.type === 'fire_door' ? '🚪' : door.type === 'unit_door' ? '🏠' : '🚗' }}
            </span>
            <div class="door-card-info">
              <div class="door-card-name">{{ door.name }}</div>
              <div class="door-card-loc">📍 {{ door.location }}</div>
            </div>
          </div>
          <div class="door-card-status">
            <span class="badge" :class="
              door.status === 'normal' ? 'badge-success' :
              door.status === 'abnormal' ? 'badge-danger' : 'badge-gray'
            ">
              <span class="badge-dot" :class="getStatusClass(door.status)"></span>
              {{ doorStore.doorStatusLabel(door.status) }}
            </span>
          </div>
        </div>

        <!-- 传感器数据 -->
        <div class="sensor-row">
          <div class="sensor-item">
            <span class="sensor-label">🌡️ 温度</span>
            <span class="sensor-value" :class="{ 'text-warning': door.sensorData.temperature > 30 }">
              {{ door.sensorData.temperature > 0 ? door.sensorData.temperature + '°C' : '--' }}
            </span>
          </div>
          <div class="sensor-item">
            <span class="sensor-label">💨 烟雾</span>
            <span class="sensor-value" :class="{ 'text-primary': door.sensorData.smoke > 2 }">
              {{ door.sensorData.smoke > 0 ? door.sensorData.smoke + ' ppm' : '--' }}
            </span>
          </div>
          <div class="sensor-item">
            <span class="sensor-label">🔋 电量</span>
            <span class="sensor-value" :class="{ 'text-warning': door.sensorData.battery < 20 }">
              {{ door.sensorData.battery > 0 ? door.sensorData.battery + '%' : '--' }}
            </span>
          </div>
          <div class="sensor-item">
            <span class="sensor-label">📶 信号</span>
            <span class="sensor-value">
              {{ door.sensorData.signalStrength > 0 ? door.sensorData.signalStrength + '%' : '--' }}
            </span>
          </div>
        </div>

        <!-- 闭门状态 -->
        <div class="close-status">
          <span class="status-dot" :class="door.isClosed ? 'normal' : 'abnormal'"></span>
          <span>{{ door.isClosed ? '已关闭' : '未关闭' }}</span>
          <span v-if="!door.isClosed && door.sensorData.openDuration > 0" class="text-hint font-sm">
            （已开启 {{ Math.floor(door.sensorData.openDuration / 3600) }}时{{ Math.floor((door.sensorData.openDuration % 3600) / 60) }}分）
          </span>
        </div>

        <div class="door-card-footer">
          <span class="text-hint font-sm">最后检测：{{ door.lastCheckTime }}</span>
        </div>
      </div>
    </div>

    <div v-else class="loading-container">
      <div class="loading-spinner"></div>
    </div>
  </div>
</template>

<style scoped>
.status-summary {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  padding: 12px 16px;
  background: var(--bg-white);
  margin: 0 12px 8px;
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}
.summary-item { display: flex; flex-direction: column; align-items: center; }
.summary-num { font-size: 24px; font-weight: 700; }
.summary-label { font-size: var(--font-xs); color: var(--text-secondary); }
.summary-divider { width: 1px; height: 28px; background: var(--border); }

.tab-row {
  display: flex;
  gap: 8px;
  padding: 0 12px 10px;
  overflow-x: auto;
}
.tab-row::-webkit-scrollbar { height: 0; }
.tab-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 14px;
  border-radius: 20px;
  font-size: var(--font-sm);
  background: var(--bg-white);
  color: var(--text-secondary);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
  box-shadow: var(--shadow-sm);
  flex-shrink: 0;
}
.tab-chip.active {
  background: var(--primary);
  color: #fff;
}

.door-card { cursor: pointer; transition: transform 0.15s; }
.door-card:active { transform: scale(0.98); }

.door-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}
.door-card-left { display: flex; gap: 10px; align-items: center; }
.door-card-icon { font-size: 32px; }
.door-card-name { font-size: var(--font-lg); font-weight: 600; }
.door-card-loc { font-size: var(--font-xs); color: var(--text-secondary); margin-top: 2px; }

.sensor-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 6px;
  padding: 10px;
  background: var(--bg);
  border-radius: var(--radius-sm);
  margin-bottom: 8px;
}
.sensor-item { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.sensor-label { font-size: var(--font-xs); color: var(--text-secondary); }
.sensor-value { font-size: var(--font-md); font-weight: 600; }

.close-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--font-sm);
}

.door-card-footer { margin-top: 8px; }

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
