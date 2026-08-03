<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// ============ 页面Tab ============
type TabKey = 'live' | 'manage' | 'coord' | 'alarm'
const activeTab = ref<TabKey>('live')

// ============ Tab1: 实时监控 ============
const cameraActive = ref(false)
const cameraLoading = ref(false)
const cameraError = ref('')
const videoRef = ref<HTMLVideoElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const detectionPaused = ref(false)
const fireDemoMode = ref(false)
let animationId = 0
let detectionTimer: ReturnType<typeof setInterval> | null = null

const channels = ref([
  { id: 0, name: '1栋单元门', location: '1栋入口', type: 'unit', protocol: 'RTSP', status: 'online' as const, fps: 25 },
  { id: 1, name: '地库入口', location: 'B1层', type: 'garage', protocol: 'RTSP', status: 'online' as const, fps: 22 },
  { id: 2, name: '3栋8F防火门', location: '3栋8F走廊', type: 'fire_door', protocol: 'RTSP', status: 'online' as const, fps: 24 },
  { id: 3, name: '1栋15F楼道', location: '1栋15F', type: 'hallway', protocol: 'ONVIF', status: 'online' as const, fps: 25 },
  { id: 4, name: '2栋5F电梯厅', location: '2栋5F', type: 'hallway', protocol: 'RTSP', status: 'offline' as const, fps: 0 },
])
const currentChannel = ref(0)

interface DetectionBox { id: number; x: number; y: number; w: number; h: number; label: string; confidence: number; color: string; timestamp: string }
const detections = ref<DetectionBox[]>([])
const detectionLog = ref<{ time: string; label: string; confidence: number; channel: string; alert: boolean }[]>([])
let boxIdCounter = 0

const detectionTargets = [
  { label: '火焰 🔥', color: '#E74C3C', conf: [0.75, 0.98], alert: true, freq: 0.03 },
  { label: '烟雾 💨', color: '#95A5A6', conf: [0.60, 0.92], alert: true, freq: 0.06 },
  { label: '电动车 🛵', color: '#F39C12', conf: [0.70, 0.96], alert: true, freq: 0.10 },
  { label: '杂物堆积 📦', color: '#E67E22', conf: [0.65, 0.90], alert: true, freq: 0.07 },
  { label: '人员 👤', color: '#3498DB', conf: [0.85, 0.99], alert: false, freq: 0.25 },
  { label: '门未关闭 🚪', color: '#9B59B6', conf: [0.80, 0.95], alert: true, freq: 0.06 },
]

async function startCamera() {
  cameraLoading.value = true; cameraError.value = ''
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'environment' } })
    if (videoRef.value) { videoRef.value.srcObject = stream; await videoRef.value.play(); cameraActive.value = true; startDetection() }
  } catch (err: any) {
    cameraError.value = err.message || '无法访问摄像头'
    startSimulatedDetection()
  } finally { cameraLoading.value = false }
}

function stopCamera() {
  if (videoRef.value?.srcObject) { const s = videoRef.value.srcObject as MediaStream; s.getTracks().forEach(t => t.stop()); videoRef.value.srcObject = null }
  cameraActive.value = false; detections.value = []
  if (animationId) cancelAnimationFrame(animationId)
  if (detectionTimer) clearInterval(detectionTimer)
}

function startDetection() {
  detectionTimer = setInterval(() => { if (!detectionPaused.value) generateDetections() }, fireDemoMode.value ? 600 : 1500)
  function loop() { drawBoxes(); animationId = requestAnimationFrame(loop) }
  animationId = requestAnimationFrame(loop)
}

function startSimulatedDetection() {
  detectionTimer = setInterval(() => { if (!detectionPaused.value) generateDetections() }, fireDemoMode.value ? 500 : 2000)
}

function generateDetections() {
  detections.value = detections.value.filter(d => Date.now() - d.id < 3000)
  const count = fireDemoMode.value ? 3 : (Math.random() < 0.3 ? 2 : 1)
  for (let i = 0; i < count; i++) {
    const targets = fireDemoMode.value
      ? [{ label: '火焰 🔥', color: '#E74C3C', conf: [0.88, 0.99], alert: true, freq: 0.8 },
         { label: '烟雾 💨', color: '#95A5A6', conf: [0.82, 0.97], alert: true, freq: 0.7 }]
      : detectionTargets
    const t = targets[Math.floor(Math.random() * targets.length)]
    if (Math.random() > t.freq * (fireDemoMode.value ? 2 : 8)) continue
    const box: DetectionBox = {
      id: boxIdCounter++, x: 60 + Math.random() * 420, y: 40 + Math.random() * 300,
      w: 80 + Math.random() * 200, h: 80 + Math.random() * 180,
      label: t.label, confidence: t.conf[0] + Math.random() * (t.conf[1] - t.conf[0]),
      color: t.color, timestamp: new Date().toLocaleTimeString('zh-CN'),
    }
    detections.value.push(box)
    detectionLog.value.unshift({ time: box.timestamp, label: t.label, confidence: box.confidence, channel: channels.value[currentChannel.value].name, alert: t.alert })
    if (detectionLog.value.length > 50) detectionLog.value = detectionLog.value.slice(0, 50)
    // 火警演示：火焰高置信度触发紧急报警
    if (fireDemoMode.value && t.label.includes('火焰') && box.confidence > 0.9 && activeAlarm.value === null) {
      triggerFireAlarm(box)
    }
  }
}

function drawBoxes() {
  const canvas = canvasRef.value; if (!canvas) return
  const ctx = canvas.getContext('2d'); if (!ctx) return
  canvas.width = videoRef.value?.videoWidth || 640; canvas.height = videoRef.value?.videoHeight || 480
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  detections.value.forEach(box => {
    const age = Date.now() - box.id; const alpha = Math.max(0.3, 1 - age / 5000)
    ctx.globalAlpha = alpha
    ctx.strokeStyle = box.color; ctx.lineWidth = 3; ctx.strokeRect(box.x, box.y, box.w, box.h)
    ctx.fillStyle = box.color + '20'; ctx.fillRect(box.x, box.y, box.w, box.h)
    const label = `${box.label} ${Math.round(box.confidence * 100)}%`
    ctx.font = 'bold 14px "Microsoft YaHei"'; const tw = ctx.measureText(label).width + 10
    ctx.fillStyle = box.color; ctx.fillRect(box.x, box.y - 24, tw, 24)
    ctx.fillStyle = '#fff'; ctx.fillText(label, box.x + 5, box.y - 6)
  })
  ctx.globalAlpha = 1
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(canvas.width - 150, canvas.height - 26, 145, 22)
  ctx.fillStyle = '#fff'; ctx.font = '11px monospace'; ctx.fillText(new Date().toLocaleString('zh-CN'), canvas.width - 145, canvas.height - 10)
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(4, canvas.height - 26, 210, 22)
  ctx.fillText(`📷 ${channels.value[currentChannel.value].name}`, 8, canvas.height - 10)
}

function switchChannel(id: number) { currentChannel.value = id; detections.value = [] }
function captureScreenshot() { if (!canvasRef.value) return; const a = document.createElement('a'); a.download = `监控截图_${Date.now()}.png`; a.href = canvasRef.value.toDataURL(); a.click() }

// ============ Tab2: 摄像头管理 ============
interface CameraDevice {
  id: string; name: string; location: string; ip: string; port: number; protocol: string; brand: string; username: string; status: string; resolution: string; lastOnline: string
}
const cameraList = ref<CameraDevice[]>([
  { id: 'cam-001', name: '1栋单元门摄像头', location: '1栋1层入口', ip: '192.168.1.101', port: 554, protocol: 'RTSP', brand: '海康威视', username: 'admin', status: '在线', resolution: '1080P', lastOnline: '2026-07-11 10:00' },
  { id: 'cam-002', name: '地库入口摄像头', location: 'B1层地库入口', ip: '192.168.1.102', port: 554, protocol: 'RTSP', brand: '大华', username: 'admin', status: '在线', resolution: '1080P', lastOnline: '2026-07-11 10:00' },
  { id: 'cam-003', name: '3栋8F防火门摄像头', location: '3栋8F电梯前室', ip: '192.168.1.103', port: 80, protocol: 'ONVIF', brand: '宇视', username: 'admin', status: '在线', resolution: '720P', lastOnline: '2026-07-11 09:55' },
  { id: 'cam-004', name: '2栋5F楼道摄像头', location: '2栋5F电梯厅', ip: '192.168.1.105', port: 554, protocol: 'RTSP', brand: '海康威视', username: 'admin', status: '离线', resolution: '1080P', lastOnline: '2026-07-10 14:30' },
])

const showAddCamera = ref(false)
const newCamera = ref<Partial<CameraDevice>>({ protocol: 'RTSP', port: 554, brand: '海康威视', username: 'admin', resolution: '1080P' })

const protocols = ['RTSP', 'ONVIF', 'RTMP', 'MJPEG', 'GB/T 28181', '海康SDK', '大华SDK']
const brands = ['海康威视', '大华', '宇视', '天地伟业', 'TP-Link', '萤石', '小米', '360', '其他']

const protocolDesc: Record<string, string> = {
  'RTSP': '通用流媒体协议，支持99%网络摄像头。URL格式：rtsp://IP:554/stream',
  'ONVIF': '国际标准协议，支持自动发现、PTZ控制。端口通常为80或8899',
  'RTMP': '直播推流协议，适合公网传输',
  'MJPEG': 'HTTP传输MJPEG流，兼容老旧设备。URL格式：http://IP/video',
  'GB/T 28181': '国标GB28181协议，对接公安/消防平台',
  '海康SDK': '海康私有协议，需安装SDK，支持全部高级功能',
  '大华SDK': '大华私有协议，需安装SDK，支持全部高级功能',
}

function addCamera() {
  if (!newCamera.value.name || !newCamera.value.ip) return
  cameraList.value.push({
    id: 'cam-' + Date.now(),
    name: newCamera.value.name || '',
    location: newCamera.value.location || '',
    ip: newCamera.value.ip || '',
    port: newCamera.value.port || 554,
    protocol: newCamera.value.protocol || 'RTSP',
    brand: newCamera.value.brand || '其他',
    username: newCamera.value.username || 'admin',
    status: '在线',
    resolution: newCamera.value.resolution || '1080P',
    lastOnline: new Date().toLocaleString('zh-CN'),
  })
  newCamera.value = { protocol: 'RTSP', port: 554, brand: '海康威视', username: 'admin', resolution: '1080P' }
  showAddCamera.value = false
}

function deleteCamera(id: string) {
  if (confirm('确定删除此摄像头？')) cameraList.value = cameraList.value.filter(c => c.id !== id)
}

// ============ Tab3: 三门联动 ============
interface CoordScenario { id: number; name: string; trigger: string; cameras: string[]; actions: string[]; icon: string; active: boolean }
const coordScenarios = ref<CoordScenario[]>([
  {
    id: 1, name: '地库起火 → 全楼响应', icon: '🔥',
    trigger: '地库摄像头检测到火焰+烟雾',
    cameras: ['地库入口摄像头', 'B1层防火门摄像头', '1层单元门摄像头', '各层电梯前室摄像头'],
    actions: ['地库摄像头锁定火源坐标', '自动检查B1层防火门是否关闭（未关则告警）', '单元门摄像头切换人数统计模式，监测逃生人流', '全楼防火门电磁锁自动释放（常闭→可通行）', '电梯前室摄像头监测烟雾扩散速度', '向119推送火源位置+楼层平面图+被困人数预估'],
    active: true,
  },
  {
    id: 2, name: '电动车轨迹追踪', icon: '🛵',
    trigger: '单元门摄像头检测到电动车进入',
    cameras: ['单元门入口摄像头', '电梯厅摄像头', '各层防火门摄像头'],
    actions: ['单元门摄像头抓拍电动车+骑行者特征', '电梯厅摄像头二次确认电动车进入电梯', '追踪目标楼层：电动车在8层出电梯', '8层防火门摄像头确认电动车入户', '自动生成告警：精确位置+时间戳+截图证据', '推送物业：携带证据上门劝阻，无需逐层排查'],
    active: true,
  },
  {
    id: 3, name: '楼道堆物跨帧确认', icon: '📦',
    trigger: '防火门摄像头检测到可疑静止物体',
    cameras: ['对应楼层防火门摄像头', '相邻楼层防火门摄像头', '楼道全景摄像头'],
    actions: ['本层摄像头首次检测：标记为"待确认"', '30分钟后二次拍摄：物体仍在原地', '相邻上下层摄像头交叉验证：非临时放置', '升级为"确认堆积"告警', '推送物业：精确楼层+物体尺寸+堆积时长'],
    active: true,
  },
  {
    id: 4, name: '消防通道占用联动告警', icon: '🚫',
    trigger: '任意三门摄像头检测到通道被占用',
    cameras: ['被占用点位摄像头', '相邻出入口摄像头', '消防控制室监控'],
    actions: ['占用检测：车辆/杂物阻挡消防通道', '相邻摄像头确认：是否影响逃生路线', '秒级推送告警至物业+中控室', '若10分钟内未处理，自动升级告警等级', '同步推送至管理端监督台账'],
    active: true,
  },
])

// ============ Tab4: 火警联动报警 ============
interface AlarmEvent { id: number; time: string; source: string; level: string; status: string; detail: string }
const alarmHistory = ref<AlarmEvent[]>([
  { id: 1, time: '2026-07-10 14:32', source: '3栋8F烟雾传感器', level: '二级', status: '已解除', detail: '消防演练触发，确认为误报' },
  { id: 2, time: '2026-06-15 09:18', source: '1栋15F摄像头AI检测', level: '三级', status: '已解除', detail: '居民做饭油烟触发烟雾告警，10分钟内确认排除' },
])

const activeAlarm = ref<{ time: string; confidence: number; stage: number } | null>(null)
const alarmStages = ['🔍 AI检测到火焰', '📢 系统自动告警', '📱 推送物业值班人员', '🚒 自动上报119指挥中心', '🔓 联动开门（单元门/防火门自动释放）', '📊 生成火灾处置报告']
let alarmStageTimer: ReturnType<typeof setInterval> | null = null

function triggerFireAlarm(box: DetectionBox) {
  activeAlarm.value = { time: new Date().toLocaleTimeString('zh-CN'), confidence: box.confidence, stage: 0 }
  activeTab.value = 'alarm'
  alarmStageTimer = setInterval(() => {
    if (activeAlarm.value && activeAlarm.value.stage < alarmStages.length - 1) {
      activeAlarm.value.stage++
      if (activeAlarm.value.stage >= alarmStages.length - 1) {
        if (alarmStageTimer) clearInterval(alarmStageTimer)
      }
    }
  }, 1200)
}

function startFireDemo() { fireDemoMode.value = true; activeTab.value = 'live'; setTimeout(() => { activeTab.value = 'alarm' }, 3000) }

function dismissAlarm() {
  if (alarmStageTimer) clearInterval(alarmStageTimer)
  alarmHistory.value.unshift({
    id: Date.now(), time: activeAlarm.value?.time || '', source: `摄像头AI检测 (置信度${Math.round((activeAlarm.value?.confidence || 0) * 100)}%)`,
    level: '一级', status: '演练结束', detail: '火警演练完成，系统联动正常',
  })
  activeAlarm.value = null; fireDemoMode.value = false; activeTab.value = 'live'
}

// ============ 生命周期 ============
onMounted(() => { startCamera() })
onUnmounted(() => { stopCamera(); if (alarmStageTimer) clearInterval(alarmStageTimer) })
function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">AI视频监控中心</span>
      <button class="btn btn-sm btn-outline" @click="captureScreenshot" style="position:absolute;right:12px;font-size:11px">📸</button>
    </div>

    <!-- Tab导航 -->
    <div class="monitor-tabs">
      <div class="mtab" :class="{ active: activeTab === 'live' }" @click="activeTab = 'live'">📹 实时监控</div>
      <div class="mtab" :class="{ active: activeTab === 'manage' }" @click="activeTab = 'manage'">⚙️ 摄像头管理</div>
      <div class="mtab" :class="{ active: activeTab === 'coord' }" @click="activeTab = 'coord'">🔗 三门联动</div>
      <div class="mtab" :class="{ active: activeTab === 'alarm' }" @click="activeTab = 'alarm'">
        🚨 火警联动
        <span v-if="activeAlarm" class="alarm-badge blink">!</span>
      </div>
    </div>

    <div class="page-body no-tab">
      <!-- ========== Tab1: 实时监控 ========== -->
      <template v-if="activeTab === 'live'">
        <!-- 状态栏 -->
        <div class="monitor-bar">
          <div class="bar-item"><span class="dot green"></span>{{ channels.filter(c=>c.status==='online').length }}/{{ channels.length }} 路在线</div>
          <div class="bar-item">🎯 6类AI检测</div>
          <label class="bar-item" style="cursor:pointer"><input type="checkbox" v-model="fireDemoMode" style="margin-right:4px">🔥火警演练</label>
          <div class="bar-item" @click="detectionPaused=!detectionPaused" style="cursor:pointer">{{ detectionPaused ? '⏸️' : '▶️' }}</div>
        </div>

        <div class="video-box">
          <video v-show="cameraActive" ref="videoRef" class="video-feed" autoplay playsinline muted></video>
          <div v-if="!cameraActive" class="sim-feed">
            <div class="sim-icon">🏢</div>
            <div class="sim-text">{{ channels[currentChannel].name }}</div>
            <div class="sim-grid"><div class="sg"></div><div class="sg"></div><div class="sg"></div><div class="sg"></div></div>
          </div>
          <canvas ref="canvasRef" class="det-canvas"></canvas>
          <div class="det-indicator" :class="{ on: !detectionPaused }">
            <span class="ind-dot" :class="{ blink: !detectionPaused }"></span>{{ detectionPaused ? '已暂停' : 'AI检测中' }}
            <span v-if="fireDemoMode" style="color:#f44;margin-left:4px">🔥火警演练模式</span>
          </div>
          <div v-if="detections.length" class="det-count">{{ detections.length }} 目标</div>
        </div>

        <div class="channel-row">
          <div v-for="ch in channels" :key="ch.id" class="ch-thumb" :class="{ active: currentChannel===ch.id, offline: ch.status==='offline' }" @click="switchChannel(ch.id)">
            <div class="ch-prev"><span>{{ ch.type==='unit'?'🏠':ch.type==='garage'?'🚗':ch.type==='fire_door'?'🚪':'🏢' }}</span></div>
            <div class="ch-name">{{ ch.name.length>8?ch.name.slice(0,8)+'…':ch.name }}</div>
            <div class="ch-proto text-hint">{{ ch.protocol }}</div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">📋 检测日志</div>
          <div class="log-list" v-if="detectionLog.length">
            <div v-for="(l,i) in detectionLog.slice(0,12)" :key="i" class="log-row" :class="{alert:l.alert}">
              <span class="log-t">{{ l.time }}</span><span :style="{color:l.alert?'#E74C3C':'#3498DB'}" class="log-l">{{ l.label }}</span>
              <span class="log-c">{{ Math.round(l.confidence*100) }}%</span><span class="log-ch text-hint">{{ l.channel }}</span>
              <span v-if="l.alert" class="badge badge-danger">告警</span>
            </div>
          </div>
          <div v-else class="text-hint font-sm text-center" style="padding:16px">等待检测结果...</div>
        </div>
      </template>

      <!-- ========== Tab2: 摄像头管理 ========== -->
      <template v-if="activeTab === 'manage'">
        <div class="card" style="background:linear-gradient(135deg,#1a5276,#2980b9);color:#fff">
          <div class="card-title" style="color:#fff">📡 摄像头接入方案</div>
          <p style="font-size:13px;line-height:1.6;opacity:0.9">
            本系统支持<strong>7种主流协议</strong>，可接入市面上99%的网络摄像头。支持海康威视、大华、宇视、天地伟业、TP-Link、萤石、小米等品牌。只需填写IP地址和账号密码即可完成接入。
          </p>
        </div>

        <!-- 摄像头列表 -->
        <div class="card">
          <div class="flex-between mb-8">
            <span class="card-title" style="margin-bottom:0">📋 已接入摄像头 ({{ cameraList.length }})</span>
            <button class="btn btn-sm btn-primary" @click="showAddCamera = !showAddCamera">{{ showAddCamera ? '取消' : '+ 添加' }}</button>
          </div>

          <div v-for="cam in cameraList" :key="cam.id" class="cam-card">
            <div class="cam-top">
              <div class="cam-icon">{{ cam.location.includes('单元')?'🏠':cam.location.includes('地库')?'🚗':cam.location.includes('防火')?'🚪':'🏢' }}</div>
              <div class="cam-info">
                <div class="cam-name">{{ cam.name }}</div>
                <div class="cam-detail">📍 {{ cam.location }} · {{ cam.brand }} · {{ cam.resolution }}</div>
                <div class="cam-detail">🔗 {{ cam.protocol }}://{{ cam.ip }}:{{ cam.port }}</div>
              </div>
              <div class="cam-status">
                <span class="badge" :class="cam.status==='在线'?'badge-success':'badge-gray'">{{ cam.status }}</span>
              </div>
            </div>
            <div class="cam-footer flex-between">
              <span class="text-hint font-sm">最后在线：{{ cam.lastOnline }}</span>
              <button class="btn btn-sm btn-outline" @click="deleteCamera(cam.id)">删除</button>
            </div>
          </div>
        </div>

        <!-- 添加摄像头表单 -->
        <div class="card" v-if="showAddCamera" style="border:2px solid var(--secondary)">
          <div class="card-title">➕ 添加新摄像头</div>
          <div class="form-grid">
            <div class="fg"><label>摄像头名称*</label><input v-model="newCamera.name" placeholder="如：1栋2单元入口" class="fi"></div>
            <div class="fg"><label>安装位置</label><input v-model="newCamera.location" placeholder="如：1栋1层" class="fi"></div>
            <div class="fg"><label>IP地址*</label><input v-model="newCamera.ip" placeholder="192.168.1.100" class="fi"></div>
            <div class="fg"><label>端口</label><input v-model.number="newCamera.port" type="number" class="fi"></div>
            <div class="fg"><label>接入协议</label>
              <select v-model="newCamera.protocol" class="fi">
                <option v-for="p in protocols" :key="p" :value="p">{{ p }}</option>
              </select>
            </div>
            <div class="fg"><label>品牌</label>
              <select v-model="newCamera.brand" class="fi">
                <option v-for="b in brands" :key="b" :value="b">{{ b }}</option>
              </select>
            </div>
            <div class="fg"><label>用户名</label><input v-model="newCamera.username" class="fi"></div>
            <div class="fg"><label>分辨率</label>
              <select v-model="newCamera.resolution" class="fi">
                <option>720P</option><option>1080P</option><option>2K</option><option>4K</option>
              </select>
            </div>
          </div>
          <div class="protocol-hint mt-8">
            💡 <strong>{{ newCamera.protocol }}协议说明</strong>：{{ protocolDesc[newCamera.protocol || 'RTSP'] }}
          </div>
          <button class="btn btn-primary btn-block mt-12" @click="addCamera">✅ 添加摄像头</button>
        </div>

        <!-- 协议支持说明 -->
        <div class="card">
          <div class="card-title">📡 支持的接入协议</div>
          <div class="protocol-list">
            <div v-for="(desc, proto) in protocolDesc" :key="proto" class="proto-item">
              <div class="proto-name">{{ proto }}</div>
              <div class="proto-desc">{{ desc }}</div>
            </div>
          </div>
        </div>
      </template>

      <!-- ========== Tab3: 三门联动 ========== -->
      <template v-if="activeTab === 'coord'">
        <div class="card" style="background:linear-gradient(135deg,#1a1a2e,#2c3e50);color:#fff">
          <div class="card-title" style="color:#fff">🔗 三门摄像头联动协调</div>
          <p style="font-size:13px;line-height:1.6;opacity:0.85">
            单元门、地库门、防火门三处摄像头<strong>不是孤立的</strong>。当任意一处检测到异常，系统自动联动其他位置摄像头进行<strong>交叉验证、目标追踪、全景研判</strong>，形成完整的事件证据链。
          </p>
        </div>

        <div class="card">
          <div class="card-title">📍 三门摄像头布局示意</div>
          <div class="coord-map">
            <div class="cm-top">
              <div class="cm-floor" v-for="f in [20,18,15,12,8,5,3,1]" :key="f" :style="{ opacity: 1 - f*0.03 }">
                <span class="cm-fnum">{{ f }}F</span>
                <span class="cm-cam">🚪</span>
                <span class="cm-label">防火门</span>
              </div>
            </div>
            <div class="cm-bottom">
              <div class="cm-gate g-unit"><span>🏠</span><span>单元门摄像头</span></div>
              <div class="cm-connect"><span>↕ 电梯井联动 ↕</span></div>
              <div class="cm-gate g-garage"><span>🚗</span><span>地库门摄像头</span></div>
            </div>
          </div>
          <div class="text-hint font-sm text-center mt-8">三门摄像头通过MQTT+RTSP实时同步，检测事件< 500ms内全链路响应</div>
        </div>

        <!-- 联动场景 -->
        <div class="card" v-for="sc in coordScenarios" :key="sc.id" style="border-left:4px solid" :style="{ borderLeftColor: sc.id===1?'#E74C3C':sc.id===2?'#F39C12':sc.id===3?'#E67E22':'#3498DB' }">
          <div class="flex-between mb-8">
            <span class="font-lg font-bold">{{ sc.icon }} {{ sc.name }}</span>
            <span class="badge badge-success">已启用</span>
          </div>
          <div class="coord-trigger">
            <span class="text-hint font-sm">触发条件：</span>
            <span class="font-bold">{{ sc.trigger }}</span>
          </div>
          <div class="coord-cameras mt-8">
            <span class="text-hint font-sm">联动摄像头：</span>
            <div class="cam-tags">
              <span v-for="(cam, i) in sc.cameras" :key="i" class="cam-tag">{{ cam }}</span>
            </div>
          </div>
          <div class="coord-actions mt-8">
            <span class="text-hint font-sm">自动执行流程：</span>
            <div class="action-steps">
              <div v-for="(act, i) in sc.actions" :key="i" class="action-step">
                <span class="step-num">{{ i + 1 }}</span>
                <span>{{ act }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">⚡ 联动技术参数</div>
          <div class="tech-specs">
            <div class="spec"><span>跨摄像头事件同步延迟</span><span class="text-success font-bold">< 500ms</span></div>
            <div class="spec"><span>目标跨摄像头重识别(ReID)</span><span class="text-success font-bold">准确率 > 92%</span></div>
            <div class="spec"><span>联动规则引擎</span><span class="text-success font-bold">支持50+自定义规则</span></div>
            <div class="spec"><span>摄像头时间同步</span><span class="text-success font-bold">NTP协议 ±10ms</span></div>
            <div class="spec"><span>单事件最大联动相机数</span><span class="text-success font-bold">不限</span></div>
          </div>
        </div>
      </template>

      <!-- ========== Tab4: 火警联动 ========== -->
      <template v-if="activeTab === 'alarm'">
        <!-- 火警演练触发 -->
        <div v-if="!activeAlarm" class="card" style="text-align:center;padding:24px">
          <div style="font-size:56px;margin-bottom:12px">🚨</div>
          <h3>火警联动报警系统</h3>
          <p style="color:var(--text-secondary);line-height:1.6;margin:8px 0 16px">
            当AI摄像头检测到火焰且置信度 ≥ 90%，系统自动触发以下联动流程
          </p>
          <button class="btn btn-primary" @click="startFireDemo()">
            🔥 模拟火警演练
          </button>
          <p class="text-hint font-sm mt-8">切换到实时监控 → 开启火警演练模式 → 自动触发联动</p>
        </div>

        <!-- 活跃火警 -->
        <div v-if="activeAlarm" class="card alarm-active-card">
          <div class="alarm-header">
            <div class="alarm-icon">🔥</div>
            <div>
              <h2 style="color:#fff;margin:0">火灾预警！AI检测到火焰</h2>
              <p style="color:rgba(255,255,255,0.7);margin:4px 0 0">触发时间：{{ activeAlarm.time }} · 置信度：{{ Math.round(activeAlarm.confidence*100) }}%</p>
            </div>
          </div>

          <div class="alarm-stages">
            <div v-for="(stage, idx) in alarmStages" :key="idx" class="stage-item" :class="{ done: idx <= activeAlarm.stage, current: idx === activeAlarm.stage }">
              <div class="stage-num">{{ idx <= activeAlarm.stage ? '✓' : idx + 1 }}</div>
              <div class="stage-text">{{ stage }}</div>
              <div v-if="idx === activeAlarm.stage" class="stage-progress">
                <span class="pulse-dot"></span>执行中...
              </div>
              <div v-if="idx < activeAlarm.stage" class="stage-time text-hint font-sm">{{ idx + 1 }}s</div>
            </div>
          </div>

          <div v-if="activeAlarm.stage >= alarmStages.length - 1" class="alarm-complete">
            ✅ 火警联动流程全部执行完毕 · 119已接收位置信息 · 消防力量已出动
          </div>

          <button class="btn btn-outline btn-block mt-12" style="color:#fff;border-color:rgba(255,255,255,0.5)" @click="dismissAlarm">
            🔄 结束演练，恢复正常
          </button>
        </div>

        <!-- 历史记录 -->
        <div class="card">
          <div class="card-title">📋 火警历史记录</div>
          <div v-for="a in alarmHistory" :key="a.id" class="alarm-history-item">
            <div class="flex-between">
              <span class="font-bold">{{ a.source }}</span>
              <span class="badge" :class="a.level==='一级'?'badge-danger':'badge-warning'">{{ a.level }}火警</span>
            </div>
            <div class="text-secondary font-sm mt-4">{{ a.detail }}</div>
            <div class="flex-between mt-4">
              <span class="text-hint font-sm">🕐 {{ a.time }}</span>
              <span class="badge badge-gray">{{ a.status }}</span>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* ===== Tabs ===== */
.monitor-tabs { display: flex; margin: 0 12px 4px; background: #fff; border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow-sm); }
.mtab { flex: 1; text-align: center; padding: 8px 4px; font-size: 12px; cursor: pointer; color: var(--text-secondary); border-bottom: 2px solid transparent; transition: all 0.2s; position: relative; }
.mtab.active { color: var(--primary); border-bottom-color: var(--primary); font-weight: 600; }
.alarm-badge { position: absolute; top: 2px; right: 8px; width: 16px; height: 16px; border-radius: 50%; background: var(--primary); color: #fff; font-size: 10px; display: flex; align-items: center; justify-content: center; }

/* ===== 监控画面 ===== */
.monitor-bar { display: flex; gap: 8px; padding: 4px 12px 6px; font-size: 11px; color: var(--text-secondary); flex-wrap: wrap; }
.bar-item { display: flex; align-items: center; gap: 4px; padding: 3px 8px; background: #fff; border-radius: 10px; white-space: nowrap; }
.dot { width: 6px; height: 6px; border-radius: 50%; }
.dot.green { background: #4f4; }

.video-box { position: relative; margin: 0 12px 8px; aspect-ratio: 16/10; background: #1a1a2e; border-radius: var(--radius); overflow: hidden; }
.video-feed, .det-canvas { position: absolute; top:0;left:0; width:100%;height:100%; object-fit:cover; }
.sim-feed { display:flex;align-items:center;justify-content:center;height:100%;color:#fff;flex-direction:column; }
.sim-icon{font-size:48px}.sim-text{font-size:16px;font-weight:600}.sim-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;width:220px;margin-top:12px}
.sg{height:50px;background:rgba(255,255,255,0.05);border-radius:4px;border:1px solid rgba(255,255,255,0.08)}

.det-indicator { position:absolute;top:8px;left:8px;display:flex;align-items:center;gap:4px;padding:4px 10px;background:rgba(0,0,0,0.6);border-radius:10px;font-size:10px;color:#aaa }
.det-indicator.on{color:#4f4}.ind-dot{width:6px;height:6px;border-radius:50%;background:#666}
.ind-dot.blink{background:#0f0;animation:blink 1s infinite}
.det-count{position:absolute;top:8px;right:8px;padding:4px 10px;background:rgba(231,76,60,0.85);color:#fff;border-radius:10px;font-size:11px;font-weight:600}

/* 通道 */
.channel-row{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:0 12px 8px}
.ch-thumb{padding:6px;background:#fff;border-radius:6px;text-align:center;cursor:pointer;border:2px solid transparent;transition:all 0.15s;box-shadow:var(--shadow-sm)}
.ch-thumb.active{border-color:var(--primary);background:var(--primary-light)}
.ch-thumb.offline{opacity:0.4}.ch-prev{height:36px;background:#1a1a2e;border-radius:3px;display:flex;align-items:center;justify-content:center;margin-bottom:3px;font-size:18px}
.ch-name{font-size:9px;font-weight:500}.ch-proto{font-size:8px}

/* 日志 */
.log-list{max-height:320px;overflow-y:auto}.log-row{display:flex;align-items:center;gap:6px;padding:5px 0;border-bottom:1px solid var(--divider);font-size:11px}
.log-row.alert{background:#fff5f5;margin:0 -16px;padding:5px 16px}.log-t{color:var(--text-hint);width:48px;flex-shrink:0}
.log-l{font-weight:600;min-width:65px}.log-c{color:var(--text-hint);width:32px;text-align:right}
.log-ch{flex:1;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* ===== 摄像头管理 ===== */
.cam-card{background:var(--bg);border-radius:var(--radius-sm);padding:12px;margin-bottom:8px}
.cam-top{display:flex;gap:10px;align-items:center}.cam-icon{font-size:30px}.cam-info{flex:1;min-width:0}
.cam-name{font-size:14px;font-weight:600}.cam-detail{font-size:11px;color:var(--text-hint);margin-top:2px}
.cam-footer{margin-top:8px}
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.fg{display:flex;flex-direction:column;gap:3px}
.fg label{font-size:11px;color:var(--text-secondary)}.fi{padding:8px;border:1px solid var(--border);border-radius:4px;font-size:13px;background:var(--bg)}
.protocol-hint{padding:8px 10px;background:#eaf2f8;border-radius:6px;font-size:12px;line-height:1.5}
.protocol-list{display:flex;flex-direction:column;gap:8px}
.proto-item{padding:10px;background:var(--bg);border-radius:6px}.proto-name{font-weight:700;font-size:14px;margin-bottom:4px}
.proto-desc{font-size:11px;color:var(--text-secondary);line-height:1.5}

/* ===== 火警联动 ===== */
.alarm-active-card{background:linear-gradient(135deg,#c0392b,#e74c3c)!important;color:#fff;border:none!important}
.alarm-header{display:flex;gap:12px;align-items:center;margin-bottom:16px}.alarm-icon{font-size:40px}
.alarm-stages{display:flex;flex-direction:column;gap:4px}
.stage-item{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:6px;background:rgba(255,255,255,0.1);font-size:13px;transition:all 0.3s}
.stage-item.done{background:rgba(255,255,255,0.2)}.stage-item.done .stage-text{opacity:0.8}
.stage-item.current{background:rgba(255,255,255,0.3);font-weight:600;box-shadow:0 0 12px rgba(255,255,255,0.2)}
.stage-num{width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;font-size:12px;flex-shrink:0}
.stage-item.done .stage-num{background:rgba(46,204,113,0.6)}.stage-text{flex:1}
.stage-progress{font-size:11px;display:flex;align-items:center;gap:4px}.pulse-dot{width:8px;height:8px;border-radius:50%;background:#fff;animation:pulse 0.6s infinite}
.alarm-complete{margin-top:12px;padding:10px;background:rgba(46,204,113,0.3);border-radius:6px;text-align:center;font-size:13px}
.alarm-history-item{padding:12px;background:var(--bg);border-radius:var(--radius-sm);margin-bottom:6px}

/* ===== 三门联动 ===== */
.coord-map { background: #1a1a2e; border-radius: var(--radius); padding: 16px; }
.cm-top { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.cm-floor { display: flex; align-items: center; gap: 8px; padding: 4px 8px; background: rgba(255,255,255,0.04); border-radius: 4px; }
.cm-fnum { color: #aaa; font-size: 11px; width: 24px; }
.cm-cam { font-size: 14px; }
.cm-label { font-size: 10px; color: #666; }
.cm-bottom { display: flex; align-items: center; gap: 8px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.08); }
.cm-gate { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px; background: rgba(255,255,255,0.05); border-radius: 6px; font-size: 12px; color: #ccc; }
.cm-gate span:first-child { font-size: 24px; }
.cm-connect { font-size: 11px; color: #555; white-space: nowrap; }

.coord-trigger { padding: 8px 10px; background: #fff5f5; border-radius: 6px; }
.cam-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
.cam-tag { padding: 3px 8px; background: #e8f0fe; color: #2471a3; border-radius: 10px; font-size: 10px; }
.action-steps { display: flex; flex-direction: column; gap: 4px; margin-top: 4px; }
.action-step { display: flex; gap: 8px; align-items: flex-start; font-size: 12px; padding: 6px 0; border-bottom: 1px dashed var(--divider); }
.action-step:last-child { border-bottom: none; }
.step-num { width: 20px; height: 20px; border-radius: 50%; background: var(--secondary); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; flex-shrink: 0; }

.tech-specs { display: flex; flex-direction: column; gap: 6px; }
.spec { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--divider); font-size: 13px; }

@keyframes blink{0%,100%{opacity:1}50%{opacity:0.2}}
@keyframes pulse{0%,100%{opacity:0.4;transform:scale(1)}50%{opacity:1;transform:scale(1.4)}}
</style>
