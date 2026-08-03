<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { fetchDoors, fetchAlerts, fetchReports } from '@/utils/api'
import type { DoorDevice, Alert, HazardReport } from '@/types'

const router = useRouter()
const doors = ref<DoorDevice[]>([])
const alerts = ref<Alert[]>([])
const reports = ref<HazardReport[]>([])
const loading = ref(true)

const pendingTasks = computed(() => ({
  alerts: alerts.value.filter(a => a.status !== 'resolved').length,
  reports: reports.value.filter(r => r.status === 'pending').length,
  abnormalDoors: doors.value.filter(d => d.status !== 'normal').length,
}))

const needAttention = computed(() => {
  const items: { text: string; urgency: 'high' | 'mid'; path: string }[] = []
  const critical = alerts.value.filter(a => a.severity === 'critical' && a.status === 'pending')
  if (critical.length > 0) {
    items.push({ text: `${critical.length} 条严重告警待处理`, urgency: 'high', path: '/property/alerts' })
  }
  const abnormal = doors.value.filter(d => d.status === 'abnormal')
  if (abnormal.length > 0) {
    items.push({ text: `${abnormal.length} 扇门状态异常`, urgency: 'high', path: '/property/devices' })
  }
  const offline = doors.value.filter(d => d.status === 'offline')
  if (offline.length > 0) {
    items.push({ text: `${offline.length} 台设备离线需维护`, urgency: 'mid', path: '/property/devices' })
  }
  const pending = reports.value.filter(r => r.status === 'pending')
  if (pending.length > 0) {
    items.push({ text: `${pending.length} 条居民上报待处理`, urgency: 'mid', path: '/property/reports' })
  }
  return items
})

onMounted(async () => {
  loading.value = true
  try {
    const [d, a, r] = await Promise.all([fetchDoors(), fetchAlerts(), fetchReports()])
    doors.value = d; alerts.value = a; reports.value = r
  } finally { loading.value = false }
})

function go(path: string) { router.push(path) }
</script>

<template>
  <div class="page-container">
    <div class="prop-header">
      <div class="header-left">
        <h1>📊 物业工作台</h1>
        <p class="header-sub">今日待办 · 设备巡检 · 告警处理</p>
      </div>
      <div class="header-date">{{ new Date().toLocaleDateString('zh-CN') }}</div>
    </div>

    <div class="page-body no-tab" v-if="!loading">
      <!-- 待办统计 -->
      <div class="task-cards">
        <div class="task-card task-alert" @click="go('/property/alerts')">
          <div class="task-num">{{ pendingTasks.alerts }}</div>
          <div class="task-label">待处理告警</div>
          <div class="task-sub">含严重/警告/提示</div>
        </div>
        <div class="task-card task-report" @click="go('/property/reports')">
          <div class="task-num">{{ pendingTasks.reports }}</div>
          <div class="task-label">居民上报待办</div>
          <div class="task-sub">需派单整改</div>
        </div>
        <div class="task-card task-device" @click="go('/property/devices')">
          <div class="task-num">{{ pendingTasks.abnormalDoors }}</div>
          <div class="task-label">异常设备</div>
          <div class="task-sub">需巡检维护</div>
        </div>
      </div>

      <!-- 需要关注 -->
      <div class="card" v-if="needAttention.length > 0">
        <div class="card-title">⚠️ 需要立即关注</div>
        <div
          v-for="(item, idx) in needAttention" :key="idx"
          class="attention-item"
          :class="{ 'urgency-high': item.urgency === 'high' }"
          @click="go(item.path)"
        >
          <span class="attention-dot" :class="item.urgency === 'high' ? 'bg-red' : 'bg-orange'"></span>
          <span>{{ item.text }}</span>
          <span class="attention-arrow">›</span>
        </div>
      </div>

      <!-- 今日巡检任务 -->
      <div class="card">
        <div class="card-title">📋 今日巡检任务</div>
        <div class="checklist">
          <div class="check-item done">
            <span class="check-box">✓</span>
            <span>防火门闭门器全面检查（1栋）</span>
            <span class="check-time">09:30 已完成</span>
          </div>
          <div class="check-item done">
            <span class="check-box">✓</span>
            <span>消防通道畅通情况巡查</span>
            <span class="check-time">08:00 已完成</span>
          </div>
          <div class="check-item">
            <span class="check-box">○</span>
            <span>电缆井防火封堵复查（2栋）</span>
            <span class="check-time">待巡检</span>
          </div>
          <div class="check-item">
            <span class="check-box">○</span>
            <span>地库门传感器检修（3栋B1）</span>
            <span class="check-time">待巡检</span>
          </div>
          <div class="check-item">
            <span class="check-box">○</span>
            <span>消防栓水压测试（全小区）</span>
            <span class="check-time">待巡检</span>
          </div>
        </div>
      </div>

      <!-- 今日值班 -->
      <div class="card" style="cursor:pointer" @click="go('/duty-roster')">
        <div class="card-title">📅 今日值班</div>
        <div class="flex gap-8">
          <div class="today-duty-item"><span class="duty-avatar">李</span><span>李主管</span><span class="text-hint font-sm">早班</span></div>
          <div class="today-duty-item"><span class="duty-avatar">王</span><span>王保安</span><span class="text-hint font-sm">早班</span></div>
          <div class="today-duty-item"><span class="duty-avatar">张</span><span>张师傅</span><span class="text-hint font-sm">中班</span></div>
        </div>
        <div class="text-hint font-sm mt-8">👆 点击查看完整值班表与通讯录</div>
      </div>

      <!-- AI监控快览 -->
      <div class="card camera-quick" @click="go('/property/camera')">
        <div class="card-title">📷 AI视频监控</div>
        <div class="camera-preview-row">
          <div class="cam-mini"><span>🏠</span><span class="cam-label">单元门</span></div>
          <div class="cam-mini"><span>🚗</span><span class="cam-label">地库</span></div>
          <div class="cam-mini"><span>🚪</span><span class="cam-label">防火门</span></div>
          <div class="cam-mini"><span>🏢</span><span class="cam-label">楼道</span></div>
        </div>
        <div class="flex-between mt-8">
          <span class="text-hint font-sm">4路在线 · AI检测运行中</span>
          <span class="badge badge-success">实时</span>
        </div>
      </div>

      <!-- 降本增效经济账 -->
      <div class="card" style="border-left:4px solid var(--success)">
        <div class="card-title">💰 降本增效 · 经济价值</div>
        <div class="save-grid">
          <div class="save-item">
            <span class="save-icon">⏱️</span>
            <div>
              <div class="save-title">省时</div>
              <div class="save-detail">AI替代人工巡检<span class="text-success font-bold"> 日均节省2.5小时</span></div>
            </div>
          </div>
          <div class="save-item">
            <span class="save-icon">💪</span>
            <div>
              <div class="save-title">省力</div>
              <div class="save-detail">自动告警代替逐层排查<span class="text-success font-bold"> 减少70%重复劳动</span></div>
            </div>
          </div>
          <div class="save-item">
            <span class="save-icon">😌</span>
            <div>
              <div class="save-title">省心</div>
              <div class="save-detail">全流程闭环留痕<span class="text-success font-bold"> 免责有据可查</span></div>
            </div>
          </div>
          <div class="save-item">
            <span class="save-icon">💵</span>
            <div>
              <div class="save-title">省钱</div>
              <div class="save-detail">减少人工+避免事故赔偿<span class="text-success font-bold"> 年均节约8-15万</span></div>
            </div>
          </div>
        </div>
        <div class="roi-bar mt-12">
          <div class="flex-between font-sm mb-4">
            <span>投入回报周期</span><span class="text-success font-bold">预计 6-8 个月回本</span>
          </div>
          <div class="roi-track">
            <div class="roi-fill" style="width:75%"></div>
          </div>
          <div class="flex-between font-sm mt-4 text-hint">
            <span>0月</span><span>6月（回本）</span><span>12月</span><span>24月</span>
          </div>
        </div>
        <div class="save-note mt-8 text-hint font-sm">
          📊 以中型小区（6栋楼/800户）测算：减少1名专职消防巡检员（年薪6万）+ 避免1次重大火灾事故赔偿（预估50万+）+ 消防保费下浮10-15%
        </div>
      </div>

      <!-- 最近处理动态 -->
      <div class="card">
        <div class="card-title">🕐 最近处理动态</div>
        <div class="timeline">
          <div class="timeline-item">
            <span class="tl-dot green"></span>
            <div>
              <div>1栋12层杂物堆积告警已清理</div>
              <div class="tl-time">李主管 · 今天 09:00</div>
            </div>
          </div>
          <div class="timeline-item">
            <span class="tl-dot orange"></span>
            <div>
              <div>2栋电动车入楼告警处理中</div>
              <div class="tl-time">张师傅 · 今天 08:35</div>
            </div>
          </div>
          <div class="timeline-item">
            <span class="tl-dot green"></span>
            <div>
              <div>消防演练告警确认误报已恢复</div>
              <div class="tl-time">消防中控室 · 昨天 14:15</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="loading-container">
      <div class="loading-spinner"></div>
    </div>
  </div>
</template>

<style scoped>
.prop-header {
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  padding: 16px 20px 20px;
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-shrink: 0;
}
.prop-header h1 { font-size: 20px; font-weight: 700; margin: 0; }
.header-sub { font-size: 12px; opacity: 0.7; margin-top: 4px; }
.header-date { font-size: 12px; opacity: 0.6; flex-shrink: 0; }

.task-cards {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
  padding: 0 12px 10px;
  margin-top: -10px;
  position: relative;
  z-index: 1;
}
.task-card {
  background: #fff;
  border-radius: var(--radius);
  padding: 14px 10px;
  text-align: center;
  box-shadow: var(--shadow);
  cursor: pointer;
  transition: transform 0.15s;
  border-top: 3px solid #ccc;
}
.task-card:active { transform: scale(0.96); }
.task-alert { border-top-color: var(--primary); }
.task-report { border-top-color: var(--warning); }
.task-device { border-top-color: var(--secondary); }
.task-num { font-size: 32px; font-weight: 700; }
.task-alert .task-num { color: var(--primary); }
.task-report .task-num { color: var(--warning); }
.task-device .task-num { color: var(--secondary); }
.task-label { font-size: 13px; font-weight: 600; margin-top: 2px; }
.task-sub { font-size: 10px; color: var(--text-hint); margin-top: 2px; }

.attention-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 10px;
  margin-bottom: 4px;
  background: var(--bg);
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: var(--font-md);
  transition: background 0.15s;
}
.attention-item:active { background: var(--border); }
.attention-item.urgency-high { background: var(--primary-light); }
.attention-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.bg-red { background: var(--primary); animation: blink 1.5s infinite; }
.bg-orange { background: var(--warning); }
.attention-arrow { margin-left: auto; color: var(--text-hint); font-size: 18px; }

.checklist { display: flex; flex-direction: column; gap: 4px; }
.check-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  font-size: var(--font-sm);
  border-radius: var(--radius-sm);
}
.check-item.done { opacity: 0.5; }
.check-box { width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; font-size: 14px; border-radius: 50%; background: var(--bg); flex-shrink: 0; }
.check-item.done .check-box { background: var(--success-light); color: var(--success); }
.check-time { margin-left: auto; font-size: 11px; color: var(--text-hint); flex-shrink: 0; }

.timeline { display: flex; flex-direction: column; gap: 10px; }
.timeline-item { display: flex; gap: 10px; align-items: flex-start; font-size: var(--font-sm); }
.tl-dot { width: 10px; height: 10px; border-radius: 50%; margin-top: 4px; flex-shrink: 0; }
.tl-dot.green { background: var(--success); }
.tl-dot.orange { background: var(--warning); }
.tl-time { font-size: 11px; color: var(--text-hint); margin-top: 2px; }

.camera-quick { cursor: pointer; transition: transform 0.15s; }
.camera-quick:active { transform: scale(0.98); }
.camera-preview-row { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 6px; margin-top: 8px; }
.cam-mini { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 10px 4px; background: #1a1a2e; border-radius: var(--radius-sm); font-size: 20px; }
.cam-label { font-size: 9px; color: #aaa; }

.save-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.save-item { display: flex; gap: 10px; padding: 10px; background: var(--bg); border-radius: var(--radius-sm); align-items: center; }
.save-icon { font-size: 24px; flex-shrink: 0; }
.save-title { font-size: 13px; font-weight: 700; }
.save-detail { font-size: 11px; color: var(--text-secondary); margin-top: 2px; line-height: 1.4; }
.roi-track { height: 10px; background: var(--bg); border-radius: 5px; overflow: hidden; }
.roi-fill { height: 100%; background: linear-gradient(90deg, var(--warning), var(--success)); border-radius: 5px; transition: width 0.5s; }
.save-note { padding: 8px 10px; background: #f0fdf4; border-radius: var(--radius-sm); line-height: 1.5; }

.today-duty-item { display: flex; align-items: center; gap: 6px; padding: 6px 10px; background: var(--bg); border-radius: 20px; font-size: 12px; }
.duty-avatar { width: 24px; height: 24px; border-radius: 50%; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 11px; }

.loading-container { flex: 1; display: flex; align-items: center; justify-content: center; }
.loading-spinner {
  width: 36px; height: 36px;
  border: 3px solid var(--border);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.4} }
</style>
