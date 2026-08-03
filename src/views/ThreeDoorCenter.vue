<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const doorTab = ref<'overview' | 'fire' | 'unit' | 'garage' | 'rank'>('overview')

const overview = {
  total: 180, normal: 156, abnormal: 15, offline: 9,
  fireDoor: { total: 168, normal: 145, abnormal: 14, offline: 9, topIssue: '常开不关（占比63%）', risk: '烟囱效应通道' },
  unitDoor: { total: 6, normal: 5, abnormal: 1, offline: 0, topIssue: '门禁损坏（占比40%）', risk: '外来人员+电动车入口' },
  garageDoor: { total: 6, normal: 6, abnormal: 0, offline: 0, topIssue: '闭门器锈蚀（占比25%）', risk: '火灾蔓延至楼上' },
}

const fireDoorIssues = ref([
  { floor: '15F', building: '3栋', duration: '72h+', desc: '闭门器损坏，门长期敞开', status: 'rectifying', assignee: '张师傅' },
  { floor: '8F', building: '1栋', duration: '48h+', desc: '被砖头顶住，人为阻挡关闭', status: 'assigned', assignee: '李主管' },
  { floor: '20F', building: '3栋', duration: '7天+', desc: '传感器离线，电池耗尽', status: 'overdue', assignee: '待分派' },
  { floor: '5F', building: '2栋', duration: '24h', desc: '闭门器弹簧松弛，关不严', status: 'rectifying', assignee: '外包维保' },
  { floor: '12F', building: '1栋', duration: '6h', desc: '门框变形，需校正', status: 'pending', assignee: '待判级' },
])

const rankData = ref([
  { building: '3栋', score: 68, fireDoorOk: 82, unitDoorOk: 100, garageOk: 100, issues: 5 },
  { building: '1栋', score: 75, fireDoorOk: 85, unitDoorOk: 100, garageOk: 100, issues: 3 },
  { building: '2栋', score: 88, fireDoorOk: 92, unitDoorOk: 100, garageOk: 100, issues: 2 },
  { building: '5栋', score: 92, fireDoorOk: 96, unitDoorOk: 100, garageOk: 100, issues: 1 },
  { building: '4栋', score: 95, fireDoorOk: 98, unitDoorOk: 100, garageOk: 100, issues: 0 },
])

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">三门专题治理</span>
    </div>

    <div class="door-tabs">
      <div class="dt" :class="{active:doorTab==='overview'}" @click="doorTab='overview'">📊 总览</div>
      <div class="dt" :class="{active:doorTab==='fire'}" @click="doorTab='fire'">🚪 防火门</div>
      <div class="dt" :class="{active:doorTab==='unit'}" @click="doorTab='unit'">🏠 单元门</div>
      <div class="dt" :class="{active:doorTab==='garage'}" @click="doorTab='garage'">🚗 地库门</div>
      <div class="dt" :class="{active:doorTab==='rank'}" @click="doorTab='rank'">🏆 整改排行</div>
    </div>

    <div class="page-body no-tab">
      <!-- 总览 -->
      <template v-if="doorTab==='overview'">
        <div class="card">
          <div class="card-title">🔍 三门状态总览</div>
          <div class="overview-grid">
            <div class="ov-item"><span class="ov-num text-success">{{ overview.normal }}</span><span>正常</span></div>
            <div class="ov-item"><span class="ov-num text-primary">{{ overview.abnormal }}</span><span>异常</span></div>
            <div class="ov-item"><span class="ov-num" style="color:#95a5a6">{{ overview.offline }}</span><span>离线</span></div>
            <div class="ov-item"><span class="ov-num">{{ overview.total }}</span><span>总设备</span></div>
          </div>
        </div>

        <div v-for="d in [{key:'fireDoor',label:'🚪 防火门',data:overview.fireDoor},{key:'unitDoor',label:'🏠 单元门',data:overview.unitDoor},{key:'garageDoor',label:'🚗 地库门',data:overview.garageDoor}]" :key="d.key" class="card door-summary-card" @click="doorTab = d.key==='fireDoor'?'fire':d.key==='unitDoor'?'unit':'garage'">
          <div class="flex-between mb-8"><span class="font-lg font-bold">{{ d.label }}</span><span class="text-hint font-sm">{{ d.data.total }}台</span></div>
          <div class="ds-bar"><div class="ds-seg ds-ok" :style="{flex:d.data.normal}">{{ d.data.normal }}</div><div class="ds-seg ds-bad" :style="{flex:d.data.abnormal}">{{ d.data.abnormal||'' }}</div><div class="ds-seg ds-off" :style="{flex:d.data.offline}">{{ d.data.offline||'' }}</div></div>
          <div class="mt-8 text-hint font-sm">⚠️ 首要问题：{{ d.data.topIssue }} | 🎯 风险：{{ d.data.risk }}</div>
        </div>
      </template>

      <!-- 防火门详情 -->
      <template v-if="doorTab==='fire'">
        <div class="card" style="border-left:4px solid var(--primary)">
          <div class="card-title">🚪 防火门异常清单（{{ fireDoorIssues.length }}项）</div>
          <p style="font-size:12px;color:var(--text-secondary);margin:0 0 8px">防火门是高层住宅"生命之门"，非正常开启=烟囱效应致命风险</p>
          <div v-for="f in fireDoorIssues" :key="f.floor+f.building" class="fire-issue">
            <div class="flex-between">
              <span class="font-bold">{{ f.building }}{{ f.floor }}</span>
              <span class="badge" :class="f.status==='rectifying'?'badge-warning':f.status==='overdue'?'badge-danger':'badge-info'">{{ f.status==='rectifying'?'整改中':f.status==='overdue'?'已超期':f.status==='assigned'?'已分派':'待处理' }}</span>
            </div>
            <p style="margin:4px 0;font-size:13px">{{ f.desc }}</p>
            <div class="text-hint font-sm">持续{{ f.duration }} · 👷 {{ f.assignee }}</div>
          </div>
        </div>
      </template>

      <!-- 单元门 -->
      <template v-if="doorTab==='unit'">
        <div class="card">
          <div class="card-title">🏠 单元门管理</div>
          <p style="font-size:13px;line-height:1.6;color:var(--text-secondary)">
            单元门是小区安全第一道防线，也是电动车进入楼内的"入口关"。目前6扇单元门中5扇正常、1扇存在门禁损坏问题。配合AI摄像头实现电动车入楼检测，单元门是三道防线中最前沿的一环。
          </p>
        </div>
      </template>

      <!-- 地库门 -->
      <template v-if="doorTab==='garage'">
        <div class="card">
          <div class="card-title">🚗 地库门管理</div>
          <p style="font-size:13px;line-height:1.6;color:var(--text-secondary)">
            地库作为火灾高风险区域（车辆自燃、充电桩起火），其防火门必须保持完好关闭状态。当前6扇地库防火门全部正常，但部分闭门器存在锈蚀隐患，需纳入预防性维护计划。
          </p>
        </div>
      </template>

      <!-- 整改排行 -->
      <template v-if="doorTab==='rank'">
        <div class="card">
          <div class="card-title">🏆 楼栋三门治理排行</div>
          <div v-for="(b,i) in rankData" :key="b.building" class="rank-row" :class="{top:i===0}">
            <span class="rank-pos" :class="i<3?'top3':''">{{ i+1 }}</span>
            <div class="rank-info"><strong>{{ b.building }}</strong><span class="text-hint font-sm">防火门完好率{{ b.fireDoorOk }}% · {{ b.issues }}个隐患</span></div>
            <span class="rank-score" :class="b.score>=90?'text-success':b.score>=80?'text-warning':'text-primary'">{{ b.score }}分</span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.door-tabs { display: flex; margin: 0 12px 4px; background: #fff; border-radius: var(--radius); overflow-x: auto; box-shadow: var(--shadow-sm); }
.dt { flex: 1; text-align: center; padding: 8px 4px; font-size: 11px; cursor: pointer; color: var(--text-secondary); border-bottom: 2px solid transparent; white-space: nowrap; transition: all 0.2s; }
.dt.active { color: var(--primary); border-bottom-color: var(--primary); font-weight: 600; }

.overview-grid { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 8px; }
.ov-item { display: flex; flex-direction: column; align-items: center; padding: 10px; background: var(--bg); border-radius: 8px; font-size: 12px; }
.ov-num { font-size: 28px; font-weight: 700; }

.door-summary-card { cursor: pointer; transition: transform 0.15s; }
.door-summary-card:active { transform: scale(0.98); }
.ds-bar { display: flex; height: 24px; border-radius: 4px; overflow: hidden; }
.ds-seg { display: flex; align-items: center; justify-content: center; font-size: 10px; color: #fff; font-weight: 600; }
.ds-ok { background: var(--success); } .ds-bad { background: var(--primary); } .ds-off { background: #95a5a6; }

.fire-issue { padding: 12px; background: var(--bg); border-radius: 8px; margin-bottom: 8px; }
.rank-row { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--divider); }
.rank-pos { width: 28px; height: 28px; border-radius: 50%; background: #eee; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px; }
.rank-pos.top3 { background: var(--primary); color: #fff; }
.rank-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.rank-score { font-size: 22px; font-weight: 700; }
</style>
