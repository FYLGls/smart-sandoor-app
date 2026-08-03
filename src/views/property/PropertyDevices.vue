<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { fetchDoors } from '@/utils/api'
import type { DoorDevice, DoorType } from '@/types'

const router = useRouter()
const doors = ref<DoorDevice[]>([])
const loading = ref(true)
const filterType = ref<DoorType | 'all'>('all')
const filterStatus = ref<string>('all')

const filteredDoors = computed(() => {
  let list = doors.value
  if (filterType.value !== 'all') list = list.filter(d => d.type === filterType.value)
  if (filterStatus.value !== 'all') list = list.filter(d => d.status === filterStatus.value)
  return list
})

const stats = computed(() => ({
  total: doors.value.length,
  normal: doors.value.filter(d => d.status === 'normal').length,
  abnormal: doors.value.filter(d => d.status === 'abnormal').length,
  offline: doors.value.filter(d => d.status === 'offline').length,
  lowBattery: doors.value.filter(d => d.sensorData.battery > 0 && d.sensorData.battery < 20).length,
}))

const typeLabel: Record<string, string> = { fire_door: '防火门', unit_door: '单元门', garage_door: '地库门' }
const statusLabel: Record<string, string> = { normal: '正常', abnormal: '异常', offline: '离线' }

function showMaintenanceDialog(door: DoorDevice) {
  alert(`🔧 设备维护\n\n设备：${door.name}\n位置：${door.location}\n类型：${typeLabel[door.type]}\n当前状态：${statusLabel[door.status]}\n电池：${door.sensorData.battery > 0 ? door.sensorData.battery + '%' : '--'}\n信号：${door.sensorData.signalStrength > 0 ? door.sensorData.signalStrength + '%' : '--'}\n安装日期：${door.installDate}\n\n可执行操作：\n• 更换电池\n• 检修传感器\n• 校准门磁\n• 报修更换`)
}

onMounted(async () => {
  try { doors.value = await fetchDoors() } finally { loading.value = false }
})

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">设备管理</span>
    </div>

    <!-- 设备统计 -->
    <div class="device-stats">
      <div class="dstat"><span class="dstat-num">{{ stats.total }}</span><span class="dstat-lbl">总数</span></div>
      <div class="dstat"><span class="dstat-num text-success">{{ stats.normal }}</span><span class="dstat-lbl">正常</span></div>
      <div class="dstat"><span class="dstat-num text-primary">{{ stats.abnormal }}</span><span class="dstat-lbl">异常</span></div>
      <div class="dstat"><span class="dstat-num" style="color:#95a5a6">{{ stats.offline }}</span><span class="dstat-lbl">离线</span></div>
      <div class="dstat"><span class="dstat-num text-warning">{{ stats.lowBattery }}</span><span class="dstat-lbl">低电量</span></div>
    </div>

    <!-- 筛选 -->
    <div class="filter-bar">
      <select v-model="filterType" class="filter-select">
        <option value="all">全部类型</option>
        <option value="fire_door">防火门</option>
        <option value="unit_door">单元门</option>
        <option value="garage_door">地库门</option>
      </select>
      <select v-model="filterStatus" class="filter-select">
        <option value="all">全部状态</option>
        <option value="normal">正常</option>
        <option value="abnormal">异常</option>
        <option value="offline">离线</option>
      </select>
    </div>

    <div class="page-body no-tab" v-if="!loading">
      <div
        v-for="door in filteredDoors" :key="door.id"
        class="device-card card"
        :class="{ 'border-danger': door.status === 'abnormal', 'border-gray': door.status === 'offline' }"
      >
        <div class="device-top">
          <div class="device-icon">{{ door.type === 'fire_door' ? '🚪' : door.type === 'unit_door' ? '🏠' : '🚗' }}</div>
          <div class="device-info">
            <div class="device-name">{{ door.name }}</div>
            <div class="device-loc">📍 {{ door.location }}</div>
            <div class="device-meta">
              <span class="badge" :class="door.status === 'normal' ? 'badge-success' : door.status === 'abnormal' ? 'badge-danger' : 'badge-gray'">{{ statusLabel[door.status] }}</span>
              <span class="text-hint font-sm">安装：{{ door.installDate }}</span>
            </div>
          </div>
          <div class="device-battery">
            <div class="battery-icon" :class="{ low: door.sensorData.battery > 0 && door.sensorData.battery < 20 }">
              {{ door.sensorData.battery > 0 ? (door.sensorData.battery < 20 ? '🪫' : '🔋') : '--' }}
            </div>
            <span class="font-sm">{{ door.sensorData.battery > 0 ? door.sensorData.battery + '%' : '--' }}</span>
          </div>
        </div>

        <div class="device-sensors">
          <div class="sensor-chip" :class="{ warn: door.sensorData.temperature > 30 }">
            🌡️ {{ door.sensorData.temperature > 0 ? door.sensorData.temperature + '°C' : '--' }}
          </div>
          <div class="sensor-chip" :class="{ warn: door.sensorData.smoke > 2 }">
            💨 {{ door.sensorData.smoke > 0 ? door.sensorData.smoke + 'ppm' : '--' }}
          </div>
          <div class="sensor-chip">
            📶 {{ door.sensorData.signalStrength > 0 ? door.sensorData.signalStrength + '%' : '--' }}
          </div>
          <div class="sensor-chip" :class="{ warn: !door.isClosed }">
            {{ door.isClosed ? '🚪已关' : '⚠️未关' }}
          </div>
        </div>

        <div class="device-footer">
          <span class="text-hint font-sm">最后检测：{{ door.lastCheckTime }}</span>
          <button class="btn btn-sm btn-outline" @click.stop="showMaintenanceDialog(door)">🔧 维护</button>
        </div>
      </div>
    </div>

    <div v-else class="loading-container"><div class="loading-spinner"></div></div>
  </div>
</template>

<style scoped>
.device-stats {
  display: flex;
  justify-content: space-around;
  padding: 10px 12px;
  background: #fff;
  margin: 0 12px 8px;
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}
.dstat { display: flex; flex-direction: column; align-items: center; }
.dstat-num { font-size: 22px; font-weight: 700; }
.dstat-lbl { font-size: 10px; color: var(--text-hint); }

.filter-bar {
  display: flex;
  gap: 8px;
  padding: 0 12px 8px;
}
.filter-select {
  flex: 1;
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: var(--font-sm);
  background: #fff;
  color: var(--text-primary);
}

.device-card { border-left: 4px solid var(--success); }
.device-card.border-danger { border-left-color: var(--primary); }
.device-card.border-gray { border-left-color: #95a5a6; }

.device-top { display: flex; gap: 10px; align-items: center; }
.device-icon { font-size: 36px; }
.device-info { flex: 1; min-width: 0; }
.device-name { font-size: var(--font-lg); font-weight: 600; }
.device-loc { font-size: var(--font-xs); color: var(--text-secondary); }
.device-meta { display: flex; gap: 8px; align-items: center; margin-top: 4px; }
.device-battery { display: flex; flex-direction: column; align-items: center; gap: 2px; flex-shrink: 0; }
.battery-icon { font-size: 24px; }
.battery-icon.low { animation: blink 1s infinite; }

.device-sensors { display: flex; gap: 6px; margin-top: 10px; }
.sensor-chip { padding: 4px 8px; background: var(--bg); border-radius: 12px; font-size: 11px; }
.sensor-chip.warn { background: var(--primary-light); color: var(--primary); font-weight: 500; }

.device-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; }

.loading-container { flex: 1; display: flex; align-items: center; justify-content: center; }
.loading-spinner { width: 36px; height: 36px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.4} }
</style>
