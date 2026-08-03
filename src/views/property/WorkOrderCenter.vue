<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 工单状态机: pending→graded→assigned→rectifying→reviewing→closed
type WOStatus = 'pending' | 'graded' | 'assigned' | 'rectifying' | 'reviewing' | 'closed' | 'overdue'
interface WorkOrder {
  id: string; title: string; source: string; location: string; severity: string; level: string
  status: WOStatus; assignee: string; deadline: string; createdAt: string; closedAt?: string
  timeline: { time: string; action: string; actor: string }[]
  rectification: string; reviewNote?: string
}
const orders = ref<WorkOrder[]>([
  { id: 'WO-001', title: '3栋15F防火门闭门器故障', source: 'AI视频检测', location: '3栋15F电梯前室', severity: '高', level: '一级',
    status: 'rectifying', assignee: '张师傅（工程部）', deadline: '2026-07-13', createdAt: '2026-07-11 10:30',
    rectification: '更换闭门器弹簧+门框校正',
    timeline: [
      { time: '07-11 10:30', action: 'AI检测发现异常，自动生成工单', actor: '系统' },
      { time: '07-11 10:32', action: '风险判级：一级（防火门失效=烟囱效应高风险）', actor: '系统' },
      { time: '07-11 10:35', action: '分派责任人：张师傅（工程部）', actor: '李主管' },
      { time: '07-11 11:00', action: '接单确认，开始整改', actor: '张师傅' },
    ] },
  { id: 'WO-002', title: '2栋B1地库电动车违规充电', source: '居民上报', location: '2栋B1层地库', severity: '紧急', level: '特级',
    status: 'closed', assignee: '王保安（安保部）', deadline: '2026-07-11', createdAt: '2026-07-11 08:00', closedAt: '2026-07-11 09:30',
    rectification: '现场制止+没收充电器+张贴警告通知+加强巡逻', reviewNote: '已现场核实，充电器已收缴，电动车已移至集中充电区',
    timeline: [
      { time: '07-11 08:00', action: '居民上报：地库有人私拉电线充电', actor: '刘洋（居民）' },
      { time: '07-11 08:05', action: '风险判级：特级（电动车充电=极高火灾风险）', actor: '系统' },
      { time: '07-11 08:08', action: '分派责任人：王保安（安保部）', actor: '李主管' },
      { time: '07-11 08:15', action: '现场处置：制止充电+没收设备', actor: '王保安' },
      { time: '07-11 09:00', action: '整改完成，提交复核', actor: '王保安' },
      { time: '07-11 09:30', action: '复核通过，销项归档', actor: '李主管' },
    ] },
  { id: 'WO-003', title: '1栋10F楼道杂物堵塞消防通道', source: '居民上报', location: '1栋10F楼梯间', severity: '中', level: '二级',
    status: 'overdue', assignee: '赵保洁（环境部）', deadline: '2026-07-10', createdAt: '2026-07-09 14:00',
    rectification: '清理纸箱+旧家具，张贴禁堆通知，约谈住户',
    timeline: [
      { time: '07-09 14:00', action: '居民上报：消防通道被堵', actor: '陈志强（居民）' },
      { time: '07-09 14:30', action: '风险判级：二级（通道堵塞影响逃生）', actor: '系统' },
      { time: '07-09 15:00', action: '分派责任人：赵保洁（环境部），限期7月10日', actor: '李主管' },
      { time: '07-10 08:00', action: '超期未处理，系统自动催办', actor: '系统' },
      { time: '07-11 08:00', action: '二次催办，升级告警推送管理端', actor: '系统' },
    ] },
  { id: 'WO-004', title: '3栋8F灭火器过期+消防栓玻璃破损', source: '居民上报', location: '3栋8F电梯前室', severity: '中', level: '二级',
    status: 'reviewing', assignee: '张师傅（工程部）', deadline: '2026-07-12', createdAt: '2026-07-08 11:00',
    rectification: '更换灭火器×2 + 修复消防栓玻璃 + 全楼消防设施排查', reviewNote: '待现场复核确认',
    timeline: [
      { time: '07-08 11:00', action: '居民上报：消防设施过期损坏', actor: '刘洋（居民）' },
      { time: '07-08 12:00', action: '风险判级：二级（设施失效影响灭火）', actor: '系统' },
      { time: '07-08 13:00', action: '分派责任人：张师傅（工程部）', actor: '李主管' },
      { time: '07-09 16:00', action: '整改完成，申请复核', actor: '张师傅' },
    ] },
  { id: 'WO-005', title: '1栋12F电缆井防火封堵破损', source: '传感器监测', location: '1栋12F电缆井', severity: '高', level: '一级',
    status: 'assigned', assignee: '外包维保（国安消防）', deadline: '2026-07-15', createdAt: '2026-07-12 09:00',
    rectification: '重新做防火封堵+填充阻燃材料+全井排查',
    timeline: [
      { time: '07-12 09:00', action: '传感器异常触发工单', actor: '系统' },
      { time: '07-12 09:30', action: '风险判级：一级（电缆井=烟囱效应通道）', actor: '系统' },
      { time: '07-12 10:00', action: '分派责任人：外包维保单位', actor: '李主管' },
    ] },
])

const filterStatus = ref<string>('all')
const selectedOrder = ref<WorkOrder | null>(null)

const statusLabel = (s: WOStatus) => {
  const m: Record<string, string> = { pending:'待判级', graded:'已判级', assigned:'已分派', rectifying:'整改中', reviewing:'待复核', closed:'✅已销项', overdue:'⚠️超期' }
  return m[s] || s
}
const statusColor = (s: WOStatus) => {
  const m: Record<string, string> = { pending:'badge-info', graded:'badge-info', assigned:'badge-warning', rectifying:'badge-warning', reviewing:'badge-info', closed:'badge-success', overdue:'badge-danger' }
  return m[s] || ''
}

const filtered = computed(() => {
  if (filterStatus.value === 'all') return orders.value
  if (filterStatus.value === 'active') return orders.value.filter(o => !['closed'].includes(o.status))
  if (filterStatus.value === 'overdue') return orders.value.filter(o => o.status === 'overdue')
  return orders.value.filter(o => o.status === filterStatus.value)
})

const activeCount = computed(() => orders.value.filter(o => !['closed'].includes(o.status)).length)
const overdueCount = computed(() => orders.value.filter(o => o.status === 'overdue').length)
const closedCount = computed(() => orders.value.filter(o => o.status === 'closed').length)

function selectOrder(o: WorkOrder) { selectedOrder.value = o }
function backToList() { selectedOrder.value = null }
function advanceStatus(o: WorkOrder) {
  const seq: WOStatus[] = ['pending','graded','assigned','rectifying','reviewing','closed']
  const idx = seq.indexOf(o.status)
  if (idx >= 0 && idx < seq.length - 1) {
    o.status = seq[idx + 1]
    const actors: Record<number,string> = { 0:'系统', 1:'李主管', 2:'李主管', 3:o.assignee, 4:'李主管', 5:'系统' }
    const actions: Record<number,string> = { 0:'风险判级完成', 1:'已分派责任人', 2:'接单确认，开始整改', 3:'整改完成，提交复核', 4:'复核通过，销项归档', 5:'归档完成' }
    o.timeline.push({ time: new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}), action: actions[idx] || '状态更新', actor: actors[idx] || '系统' })
    if (o.status === 'closed') o.closedAt = new Date().toLocaleDateString('zh-CN')
  }
}
function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">{{ selectedOrder ? '工单详情' : '工单中心 · 隐患整改闭环' }}</span>
    </div>

    <div class="page-body no-tab">
      <!-- 列表视图 -->
      <template v-if="!selectedOrder">
        <div class="wo-stats">
          <div class="wstat active"><span class="ws-num">{{ activeCount }}</span><span>处理中</span></div>
          <div class="wstat overdue"><span class="ws-num">{{ overdueCount }}</span><span>已超期</span></div>
          <div class="wstat"><span class="ws-num">{{ closedCount }}</span><span>已销项</span></div>
        </div>

        <div class="filter-row px-16">
          <div class="fchip" :class="{active:filterStatus==='all'}" @click="filterStatus='all'">全部</div>
          <div class="fchip" :class="{active:filterStatus==='active'}" @click="filterStatus='active'">处理中</div>
          <div class="fchip" :class="{active:filterStatus==='overdue'}" @click="filterStatus='overdue'">超期</div>
          <div class="fchip" :class="{active:filterStatus==='closed'}" @click="filterStatus='closed'">已销项</div>
        </div>

        <div v-for="o in filtered" :key="o.id" class="card wo-card" @click="selectOrder(o)" :class="{ 'wo-overdue': o.status === 'overdue' }">
          <div class="flex-between mb-4">
            <span class="font-bold">{{ o.id }} · {{ o.title }}</span>
            <span class="badge" :class="statusColor(o.status)">{{ statusLabel(o.status) }}</span>
          </div>
          <div class="wo-meta text-hint font-sm">
            <span>{{ o.source }}</span><span>·</span><span>📍 {{ o.location }}</span><span>·</span>
            <span :class="o.status==='overdue'?'text-primary font-bold':''">⏰ {{ o.deadline }}</span>
          </div>
          <div class="wo-footer mt-4 flex-between">
            <span class="text-hint font-sm">👷 {{ o.assignee }}</span>
            <span class="badge" :class="o.level==='特级'?'badge-danger':o.level==='一级'?'badge-warning':'badge-info'">{{ o.level }}响应</span>
          </div>
        </div>
      </template>

      <!-- 工单详情视图 -->
      <template v-if="selectedOrder">
        <div class="card" :class="{ 'detail-overdue': selectedOrder.status === 'overdue' }">
          <div class="flex-between mb-8">
            <h3 style="margin:0">{{ selectedOrder.id }}</h3>
            <span class="badge" :class="statusColor(selectedOrder.status)">{{ statusLabel(selectedOrder.status) }}</span>
          </div>
          <h2 style="margin:0 0 8px;font-size:18px">{{ selectedOrder.title }}</h2>
          <div class="detail-grid">
            <div class="dg"><span>来源</span><strong>{{ selectedOrder.source }}</strong></div>
            <div class="dg"><span>位置</span><strong>{{ selectedOrder.location }}</strong></div>
            <div class="dg"><span>风险等级</span><strong :class="selectedOrder.severity==='紧急'?'text-primary':''">{{ selectedOrder.severity }}风险</strong></div>
            <div class="dg"><span>响应级别</span><strong>{{ selectedOrder.level }}响应</strong></div>
            <div class="dg"><span>责任人</span><strong>{{ selectedOrder.assignee }}</strong></div>
            <div class="dg"><span>整改期限</span><strong :class="selectedOrder.status==='overdue'?'text-primary':''">{{ selectedOrder.deadline }}</strong></div>
          </div>
          <div class="wo-rectification mt-12">
            <span class="text-hint font-sm">整改措施：</span>
            <p style="margin:4px 0 0;font-weight:500">{{ selectedOrder.rectification }}</p>
          </div>
        </div>

        <!-- 流转时间线 -->
        <div class="card">
          <div class="card-title">📋 处置流转记录</div>
          <div class="timeline">
            <div v-for="(t, i) in selectedOrder.timeline" :key="i" class="tl-node" :class="{ current: i === selectedOrder.timeline.length - 1 }">
              <div class="tl-dot-wrap">
                <div class="tl-dot" :class="{ done: i < selectedOrder.timeline.length - 1, current: i === selectedOrder.timeline.length - 1 }"></div>
                <div v-if="i < selectedOrder.timeline.length - 1" class="tl-line"></div>
              </div>
              <div class="tl-content">
                <div class="tl-action">{{ t.action }}</div>
                <div class="tl-meta">{{ t.actor }} · {{ t.time }}</div>
              </div>
            </div>
          </div>

          <!-- 复核销项 -->
          <div v-if="selectedOrder.status === 'reviewing'" class="review-section mt-12">
            <div class="card-title">✅ 复核销项</div>
            <textarea class="review-input" placeholder="复核意见..." rows="2"></textarea>
            <div class="flex gap-8 mt-8">
              <button class="btn btn-primary" @click="advanceStatus(selectedOrder)">✅ 复核通过，销项归档</button>
              <button class="btn btn-outline">↩️ 退回整改</button>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div v-if="!['closed','reviewing'].includes(selectedOrder.status)" class="mt-12">
            <button class="btn btn-primary btn-block" @click="advanceStatus(selectedOrder)">
              {{ selectedOrder.status === 'pending' ? '📊 风险判级' : selectedOrder.status === 'graded' ? '👷 分派责任人' : selectedOrder.status === 'assigned' ? '🔧 开始整改' : selectedOrder.status === 'rectifying' ? '📝 提交复核' : '推进' }}
            </button>
          </div>
          <div v-if="selectedOrder.closedAt" class="closed-badge mt-8">
            ✅ 已于 {{ selectedOrder.closedAt }} 销项归档 · 全流程留痕可追溯
          </div>
        </div>

        <button class="btn btn-outline btn-block mb-16" @click="backToList">← 返回工单列表</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.wo-stats { display: flex; gap: 8px; padding: 0 12px 8px; }
.wstat { display: flex; flex-direction: column; align-items: center; flex:1; padding: 8px; background: #fff; border-radius: 8px; box-shadow: var(--shadow-sm); font-size: 11px; color: var(--text-hint); }
.ws-num { font-size: 22px; font-weight: 700; color: var(--text-primary); }
.wstat.active .ws-num { color: var(--warning); }
.wstat.overdue .ws-num { color: var(--primary); }

.filter-row { display: flex; gap: 6px; margin-bottom: 8px; }
.fchip { padding: 5px 12px; border-radius: 14px; font-size: 12px; background: #fff; cursor: pointer; transition: all 0.2s; box-shadow: var(--shadow-sm); }
.fchip.active { background: var(--primary); color: #fff; }

.wo-card { cursor: pointer; transition: transform 0.15s; border-left: 3px solid #eee; }
.wo-card:active { transform: scale(0.98); }
.wo-card.wo-overdue { border-left-color: var(--primary); background: #fff5f5; }
.wo-meta { display: flex; gap: 6px; flex-wrap: wrap; }

.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.dg { display: flex; flex-direction: column; gap: 2px; font-size: 11px; color: var(--text-hint); }
.dg strong { font-size: 13px; color: var(--text-primary); }
.wo-rectification { padding: 10px; background: var(--bg); border-radius: 8px; }

.timeline { position: relative; }
.tl-node { display: flex; gap: 10px; }
.tl-dot-wrap { display: flex; flex-direction: column; align-items: center; width: 20px; flex-shrink: 0; }
.tl-dot { width: 12px; height: 12px; border-radius: 50%; border: 2px solid #ddd; background: #fff; }
.tl-dot.done { background: var(--success); border-color: var(--success); }
.tl-dot.current { background: var(--primary); border-color: var(--primary); box-shadow: 0 0 6px var(--primary); }
.tl-line { width: 2px; flex: 1; min-height: 28px; background: #ddd; }
.tl-node.current .tl-line { background: var(--primary); }
.tl-content { padding-bottom: 12px; flex: 1; }
.tl-action { font-size: 13px; font-weight: 500; }
.tl-meta { font-size: 11px; color: var(--text-hint); margin-top: 2px; }

.review-section { border-top: 1px solid var(--divider); padding-top: 10px; }
.review-input { width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 8px; font-size: 13px; resize: vertical; background: var(--bg); font-family: inherit; }

.closed-badge { text-align: center; padding: 10px; background: var(--success-light); border-radius: 8px; font-size: 13px; color: var(--success); }

.detail-overdue { border: 2px solid var(--primary); }
</style>
