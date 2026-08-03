<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { fetchDevices, addDevice, testDeviceConnection, detectFromDevice } from '@/utils/api'

const router = useRouter()
const devices = ref<any[]>([])
const loading = ref(true)
const filterType = ref('')
const filterStatus = ref('')
const showAdd = ref(false)
const testingId = ref<number | null>(null)
const detectingId = ref<number | null>(null)
const detectResult = ref<any>(null)

const newDevice = ref({
  device_name: '', device_type: 'camera', vendor: '', door_type: 'fire_door',
  building_id: 1, floor: 1, location_desc: '',
  stream_url: '', stream_protocol: 'RTSP', detection_enabled: 1, alert_threshold: 0.75,
})

const typeLabel: Record<string,string> = { camera:'📷 摄像头', sensor:'🌡️ 传感器', door_magnet:'🧲 门磁', smoke_detector:'💨 烟感', temperature_sensor:'🌡️ 温感' }
const protocolLabel: Record<string,string> = { RTSP:'RTSP', ONVIF:'ONVIF', LOCAL_CAM:'💻 电脑摄像头', LOCAL_VIDEO:'🎬 本地视频', IMAGE_SEQ:'🖼️ 图片序列' }
const doorTypeLabel: Record<string,string> = { unit_door:'单元门', garage_door:'地库门', fire_door:'防火门', hallway:'楼道', elevator:'电梯' }

const filtered = computed(() => {
  let list = devices.value
  if (filterType.value) list = list.filter((d: any) => d.device_type === filterType.value)
  if (filterStatus.value) list = list.filter((d: any) => d.status === filterStatus.value)
  return list
})

async function load() {
  loading.value = true
  try { devices.value = await fetchDevices() } finally { loading.value = false }
}

async function handleAdd() {
  if (!newDevice.value.device_name) return
  try {
    await addDevice(newDevice.value)
    showAdd.value = false
    await load()
  } catch (e: any) { alert('添加失败: ' + e.message) }
}

async function handleTest(device: any) {
  testingId.value = device.id
  try {
    const result = await testDeviceConnection(device.id)
    alert(`${device.device_name}\n${result.message}\n延迟: ${result.latency_ms}ms`)
  } catch (e: any) { alert('测试失败: ' + e.message) }
  finally { testingId.value = null }
}

async function handleDetect(device: any) {
  detectingId.value = device.id; detectResult.value = null
  try {
    detectResult.value = await detectFromDevice(device.id)
  } catch (e: any) { alert('检测失败: ' + e.message) }
  finally { detectingId.value = null }
}

function goBack() { router.back() }

onMounted(load)
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">设备管理中心</span>
      <button class="btn btn-sm btn-primary" style="position:absolute;right:12px" @click="showAdd=!showAdd">{{ showAdd?'取消':'+ 添加' }}</button>
    </div>

    <div class="page-body no-tab" v-if="!loading">
      <!-- 添加设备表单 -->
      <div v-if="showAdd" class="card" style="border:2px solid var(--secondary)">
        <div class="card-title">➕ 接入新设备</div>
        <div class="form-grid">
          <div class="fg"><label>设备名称*</label><input v-model="newDevice.device_name" class="fi" placeholder="如：1栋单元门摄像头"></div>
          <div class="fg"><label>设备类型*</label><select v-model="newDevice.device_type" class="fi"><option v-for="(l,k) in typeLabel" :key="k" :value="k">{{ l }}</option></select></div>
          <div class="fg"><label>品牌/厂商</label><input v-model="newDevice.vendor" class="fi" placeholder="海康/大华/小米..."></div>
          <div class="fg"><label>门类型</label><select v-model="newDevice.door_type" class="fi"><option v-for="(l,k) in doorTypeLabel" :key="k" :value="k">{{ l }}</option></select></div>
          <div class="fg"><label>楼栋</label><select v-model.number="newDevice.building_id" class="fi"><option :value="1">1栋</option><option :value="2">2栋</option><option :value="3">3栋</option></select></div>
          <div class="fg"><label>楼层</label><input v-model.number="newDevice.floor" type="number" class="fi"></div>
          <div class="fg"><label>位置描述</label><input v-model="newDevice.location_desc" class="fi" placeholder="如：1层电梯前室"></div>
          <div class="fg"><label>视频源协议</label><select v-model="newDevice.stream_protocol" class="fi"><option v-for="(l,k) in protocolLabel" :key="k" :value="k">{{ l }}</option></select></div>
          <div class="fg"><label>拉流地址</label><input v-model="newDevice.stream_url" class="fi" placeholder="rtsp://IP:554/stream 或留空"></div>
          <div class="fg"><label>告警阈值</label><input v-model.number="newDevice.alert_threshold" type="number" step="0.05" min="0.5" max="1" class="fi"></div>
        </div>
        <button class="btn btn-primary btn-block mt-12" @click="handleAdd">✅ 添加设备</button>
        <div class="text-hint font-sm mt-8">💡 当前为模拟识别服务(MockAIService v1.0)，后续可替换为YOLOv8真实模型。视频源地址可暂留空。</div>
      </div>

      <!-- 筛选 -->
      <div class="filter-row">
        <select v-model="filterType" class="fsel"><option value="">全部类型</option><option v-for="(l,k) in typeLabel" :key="k" :value="k">{{ l }}</option></select>
        <select v-model="filterStatus" class="fsel"><option value="">全部状态</option><option value="online">在线</option><option value="offline">离线</option><option value="maintenance">维护中</option><option value="unconfigured">未配置</option></select>
      </div>

      <!-- AI监控入口 -->
      <div class="card camera-entry" @click="router.push('/property/camera')" style="cursor:pointer;background:linear-gradient(135deg,#1a1a2e,#2c3e50);color:#fff;border:none">
        <div class="flex-between">
          <div>
            <div style="font-size:16px;font-weight:700">📷 AI视频监控中心</div>
            <div style="font-size:12px;opacity:0.7;margin-top:2px">4路通道 · 6类AI检测 · 火警联动 · 三门联动</div>
          </div>
          <span style="font-size:24px">›</span>
        </div>
      </div>

      <!-- 设备列表 -->
      <div v-for="dev in filtered" :key="dev.id" class="card dev-card" :class="{ 'dev-offline': dev.status === 'offline', 'dev-unconfig': dev.status === 'unconfigured' }">
        <div class="dev-top">
          <span class="dev-icon">{{ typeLabel[dev.device_type]?.split(' ')[0] || '📡' }}</span>
          <div class="dev-info">
            <div class="dev-name">{{ dev.device_name }} <span class="text-hint font-sm">({{ dev.device_sn }})</span></div>
            <div class="dev-meta">🏢 {{ dev.building_name || dev.building_id+'栋' }} · {{ doorTypeLabel[dev.door_type] || dev.door_type }} · F{{ dev.floor }}</div>
            <div class="dev-meta">📡 {{ protocolLabel[dev.stream_protocol] || dev.stream_protocol || '无视频源' }} · 🔌 {{ dev.vendor || '未指定' }}</div>
          </div>
          <span class="badge" :class="dev.status==='online'?'badge-success':dev.status==='offline'?'badge-danger':dev.status==='maintenance'?'badge-warning':'badge-gray'">
            {{ dev.status==='online'?'在线':dev.status==='offline'?'离线':dev.status==='maintenance'?'维护':'未配置' }}
          </span>
        </div>
        <div class="dev-footer">
          <span class="text-hint font-sm" v-if="dev.detection_enabled">🤖 AI识别已启用 · 阈值{{ dev.alert_threshold }}</span>
          <span class="text-hint font-sm" v-else>⏸️ 识别未启用</span>
          <div class="dev-actions">
            <button class="btn btn-sm btn-outline" @click="handleTest(dev)" :disabled="testingId===dev.id">{{ testingId===dev.id?'测试中...':'🔗 测试连接' }}</button>
            <button v-if="dev.detection_enabled" class="btn btn-sm btn-primary" @click="handleDetect(dev)" :disabled="detectingId===dev.id">{{ detectingId===dev.id?'检测中...':'🔍 模拟检测' }}</button>
          </div>
        </div>

        <!-- 检测结果 -->
        <div v-if="detectResult && detectingId===null && detectResult.device_name===dev.device_name" class="detect-result mt-8">
          <div class="result-header">🔍 AI检测结果 ({{ detectResult.ai_service }} v{{ detectResult.ai_version }})</div>
          <div v-if="detectResult.detections.length===0" class="text-hint font-sm">未检测到异常</div>
          <div v-for="(d,i) in detectResult.detections" :key="i" class="det-item" :class="{alert:d.alert}">
            <span>{{ d.label==='fire'?'🔥':d.label==='smoke'?'💨':d.label==='ebike'?'🛵':d.label==='door_open'?'🚪':d.label==='obstacle'?'📦':'👤' }}</span>
            <span>{{ d.label }}</span>
            <span class="det-conf">{{ (d.confidence*100).toFixed(0) }}%</span>
            <span v-if="d.alert" class="badge badge-danger">已生成告警</span>
          </div>
          <div class="text-success font-sm mt-4" v-if="detectResult.alerts_created>0">✅ 已自动生成 {{ detectResult.alerts_created }} 条告警</div>
        </div>
      </div>
    </div>

    <div v-else class="loading-container"><div class="loading-spinner"></div></div>
  </div>
</template>

<style scoped>
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.fg { display: flex; flex-direction: column; gap: 3px; }
.fg label { font-size: 11px; color: var(--text-hint); }
.fi { padding: 8px; border: 1px solid var(--border); border-radius: 6px; font-size: 13px; background: var(--bg); }

.filter-row { display: flex; gap: 8px; padding: 0 12px 8px; }
.fsel { flex: 1; padding: 8px; border: 1px solid var(--border); border-radius: 6px; font-size: 13px; background: #fff; }

.dev-card { border-left: 3px solid var(--success); }
.dev-card.dev-offline { border-left-color: var(--primary); opacity: 0.8; }
.dev-card.dev-unconfig { border-left-color: #95a5a6; opacity: 0.6; }
.dev-top { display: flex; gap: 10px; align-items: flex-start; }
.dev-icon { font-size: 24px; }
.dev-info { flex: 1; }
.dev-name { font-size: 14px; font-weight: 600; }
.dev-meta { font-size: 11px; color: var(--text-hint); margin-top: 2px; }
.dev-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; }
.dev-actions { display: flex; gap: 6px; }

.detect-result { padding: 12px; background: #f0fdf4; border-radius: 8px; }
.result-header { font-weight: 600; margin-bottom: 6px; }
.det-item { display: flex; gap: 8px; align-items: center; padding: 4px 0; font-size: 13px; }
.det-item.alert { color: var(--primary); font-weight: 500; }
.det-conf { color: var(--text-hint); }

.loading-container { flex: 1; display: flex; align-items: center; justify-content: center; }
.loading-spinner { width: 36px; height: 36px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
