<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const tab = ref<'policy' | 'objects' | 'effect' | 'calc'>('policy')

// ====== 激励政策库 ======
const policies = ref([
  { id: 1, name: '消防设施改造补贴', type: '财政补贴', authority: '住建局/财政局', detail: '高层住宅防火门更换补贴50%、消防设施更新补贴30%，单小区上限50万元', condition: '纳入智慧消防监测系统+年度安全评估达标', status: '已落地' },
  { id: 2, name: '物业消防管理税收优惠', type: '税收减免', authority: '税务局', detail: '物业企业消防管理支出按150%加计扣除，消防设备购置可一次性税前扣除', condition: '年度无重大消防事故+系统在线率>95%', status: '已落地' },
  { id: 3, name: '居民消防积分激励', type: '积分兑换', authority: '社区/物业', detail: '上报有效隐患+5分/次，完成知识答题+10分/次，家庭自查达标+20分/月。积分兑换物业费抵扣（100分=50元）', condition: '积分当年有效，不可转让', status: '试点中' },
  { id: 4, name: '消防保险联动优惠', type: '保险联动', authority: '保险公司', detail: '接入智慧消防系统的小区，火灾保险费率下浮10-15%，居民家庭财产险保费优惠5-8%', condition: '系统连续运行6个月以上+无重大事故', status: '已落地' },
  { id: 5, name: '维保单位质量考核奖励', type: '考核激励', authority: '消防部门', detail: '维保单位年度评分>90分，优先纳入政府采购名录；评分<60分，取消推荐资格', condition: '响应时效+整改质量+客户评价', status: '已落地' },
  { id: 6, name: '老旧小区消防改造专项', type: '专项资金', authority: '财政局', detail: '2005年前建成高层住宅，消防改造费用财政承担70%，业主承担30%（可从维修基金支出）', condition: '纳入老旧小区改造计划', status: '申报中' },
])

// ====== 激励对象 ======
const objects = ref([
  { role: '🏢 物业企业', incentive: '税收加计扣除+设备补贴+保险降费', annual: '年均获益8-15万元', requirement: '系统在线率>95%+年度安全评估达标', status: '2/3已达标' },
  { role: '👤 居民住户', incentive: '积分兑物业费+保险优惠', annual: '年均获益200-500元/户', requirement: '完成答题+家庭自查+有效上报', status: '45%参与率' },
  { role: '🏘️ 社区/业委会', incentive: '安全社区评选加分+专项资金优先', annual: '优先获得改造资金', requirement: '80%以上楼栋接入系统', status: '已达标' },
  { role: '🔧 第三方维保', incentive: '采购名录优先+质量奖励', annual: '新增合同额20-50万', requirement: '年度评分>90分', status: '1家已达标' },
])

// ====== 成效评估（阳光花园小区试点数据） ======
const beforeAfter = ref({
  community: '阳光花园小区', period: '2025.7-2026.7',
  before: { hiddenCount: 127, alertDelay: 48, residentReport: 8, rectTime: 72, propertyCost: 18, insuranceRate: 0.35 },
  after: { hiddenCount: 31, alertDelay: 3, residentReport: 42, rectTime: 12, propertyCost: 11, insuranceRate: 0.28 },
  invest: { gov: 15, property: 8, total: 23 },
  save: { labor: 6, insurance: 3.2, risk: 50, total: 59.2 },
})

const declineRate = computed(() => Math.round((1 - beforeAfter.value.after.hiddenCount / beforeAfter.value.before.hiddenCount) * 100))
const roiValue = computed(() => (beforeAfter.value.save.total / beforeAfter.value.invest.total).toFixed(1))

const beforeAfterItems = [
  { label: '年隐患数量', before: '127个', after: '31个', improve: `下降${declineRate.value}%`, good: true },
  { label: '告警响应时间', before: '平均48小时', after: '平均3分钟', improve: '提速99.9%', good: true },
  { label: '居民主动上报', before: '8次/年', after: '42次/年', improve: '增长5.3倍', good: true },
  { label: '隐患整改周期', before: '72小时', after: '12小时', improve: '缩短83%', good: true },
  { label: '物业消防支出', before: '18万/年', after: '11万/年', improve: '节省7万', good: true },
  { label: '火灾保险费率', before: '0.35%', after: '0.28%', improve: '下降20%', good: true },
]

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">财税激励与治理成效</span>
    </div>

    <div class="fi-tabs">
      <div class="fit" :class="{active:tab==='policy'}" @click="tab='policy'">📜 激励政策库</div>
      <div class="fit" :class="{active:tab==='objects'}" @click="tab='objects'">🎯 激励对象</div>
      <div class="fit" :class="{active:tab==='effect'}" @click="tab='effect'">📊 治理成效</div>
      <div class="fit" :class="{active:tab==='calc'}" @click="tab='calc'">💰 投入收益</div>
    </div>

    <div class="page-body no-tab">
      <!-- ====== 激励政策库 ====== -->
      <template v-if="tab==='policy'">
        <div class="card" style="background:linear-gradient(135deg,#1a5276,#2980b9);color:#fff">
          <h3 style="margin:0;color:#fff">📜 高层住宅消防安全财税激励政策体系</h3>
          <p style="font-size:13px;opacity:0.8;margin:6px 0 0">覆盖财政补贴、税收优惠、保险联动、积分激励、考核奖励五大类6项政策</p>
        </div>
        <div v-for="p in policies" :key="p.id" class="card policy-card" :class="{ 'policy-active': p.status === '已落地' }">
          <div class="flex-between mb-4">
            <span class="badge" :class="p.type==='财政补贴'?'badge-danger':p.type==='税收减免'?'badge-warning':p.type==='积分兑换'?'badge-success':p.type==='保险联动'?'badge-info':'badge-gray'">{{ p.type }}</span>
            <span class="badge" :class="p.status==='已落地'?'badge-success':p.status==='试点中'?'badge-warning':'badge-info'">{{ p.status }}</span>
          </div>
          <h4 style="margin:0 0 6px">{{ p.name }}</h4>
          <p class="policy-detail">{{ p.detail }}</p>
          <div class="policy-meta mt-8">
            <span>🏛️ {{ p.authority }}</span>
            <span class="ml-8">✅ 条件：{{ p.condition }}</span>
          </div>
        </div>
      </template>

      <!-- ====== 激励对象 ====== -->
      <template v-if="tab==='objects'">
        <div class="card" v-for="o in objects" :key="o.role">
          <div class="obj-header">
            <span class="obj-role">{{ o.role }}</span>
            <span class="badge" :class="o.status.includes('达标')?'badge-success':'badge-warning'">{{ o.status }}</span>
          </div>
          <div class="obj-grid mt-8">
            <div class="obj-item"><span class="text-hint font-sm">激励措施</span><strong>{{ o.incentive }}</strong></div>
            <div class="obj-item"><span class="text-hint font-sm">预期收益</span><strong class="text-success">{{ o.annual }}</strong></div>
            <div class="obj-item"><span class="text-hint font-sm">达标要求</span><span>{{ o.requirement }}</span></div>
          </div>
        </div>
        <div class="card" style="border-left:4px solid var(--primary)">
          <strong>💡 设计原理</strong>
          <p style="font-size:13px;line-height:1.6;color:var(--text-secondary);margin:6px 0 0">
            基于"成本-收益"分析框架，针对消防治理中<strong>正外部性</strong>问题（物业投入消防但收益外溢至全体居民），设计财税激励政策将<strong>外部收益内部化</strong>，使各主体参与消防治理的边际收益≥边际成本，从而激发主动参与意愿。
          </p>
        </div>
      </template>

      <!-- ====== 治理成效 ====== -->
      <template v-if="tab==='effect'">
        <div class="card" style="border-left:4px solid var(--success)">
          <div class="card-title">📊 试点成效：{{ beforeAfter.community }}（{{ beforeAfter.period }}）</div>
          <div class="compare-grid">
            <div v-for="item in beforeAfterItems" :key="item.label" class="compare-row">
              <span class="cr-label">{{ item.label }}</span>
              <span class="cr-before">{{ item.before }}</span>
              <span class="cr-arrow">→</span>
              <span class="cr-after" :class="item.good?'text-success':''">{{ item.after }}</span>
              <span class="cr-change" :class="item.good?'text-success':'text-warning'">{{ item.improve }}</span>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">📈 隐患月度变化趋势</div>
          <div class="trend-bars">
            <div v-for="m in [{mon:'7月',v:31},{mon:'8月',v:28},{mon:'9月',v:24},{mon:'10月',v:20},{mon:'11月',v:17},{mon:'12月',v:14},{mon:'1月',v:12},{mon:'2月',v:10},{mon:'3月',v:9},{mon:'4月',v:8},{mon:'5月',v:7},{mon:'6月',v:6}]" :key="m.mon" class="bar-col">
              <div class="bar-fill" :style="{height:(m.v/35*80)+'px',background:m.v>20?'#E74C3C':m.v>10?'#F39C12':'#27AE60'}"></div>
              <span class="bar-mon">{{ m.mon }}</span>
              <span class="bar-val">{{ m.v }}</span>
            </div>
          </div>
          <div class="text-hint font-sm mt-4">系统上线后隐患数量持续下降，12个月降幅达{{ declineRate }}%</div>
        </div>
      </template>

      <!-- ====== 投入收益测算 ====== -->
      <template v-if="tab==='calc'">
        <div class="card" style="background:linear-gradient(135deg,#27ae60,#2ecc71);color:#fff">
          <h3 style="margin:0;color:#fff">💰 投入-收益分析</h3>
          <p style="font-size:13px;opacity:0.85;margin:4px 0 0">{{ beforeAfter.community }}试点 | ROI: {{ roiValue }}倍</p>
        </div>

        <div class="card">
          <div class="card-title">💸 投入明细（万元/年）</div>
          <div class="invest-grid">
            <div class="inv-item gov"><span class="inv-label">🏛️ 政府补贴</span><span class="inv-val">{{ beforeAfter.invest.gov }}万</span></div>
            <div class="inv-item prop"><span class="inv-label">🏢 物业自筹</span><span class="inv-val">{{ beforeAfter.invest.property }}万</span></div>
            <div class="inv-item total"><span class="inv-label">📊 总投入</span><span class="inv-val">{{ beforeAfter.invest.total }}万</span></div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">📈 收益明细（万元/年）</div>
          <div class="save-grid">
            <div class="save-card"><span class="save-icon">👷</span><div><strong>人工节省</strong><p>减少1名专职巡检员</p></div><span class="save-val text-success">+{{ beforeAfter.save.labor }}万</span></div>
            <div class="save-card"><span class="save-icon">🛡️</span><div><strong>保费下降</strong><p>费率0.35%→0.28%</p></div><span class="save-val text-success">+{{ beforeAfter.save.insurance }}万</span></div>
            <div class="save-card"><span class="save-icon">🔥</span><div><strong>风险规避</strong><p>避免重大火灾期望损失</p></div><span class="save-val text-success">+{{ beforeAfter.save.risk }}万</span></div>
            <div class="save-card total"><span class="save-icon">💰</span><div><strong>年总收益</strong><p>投入{{ beforeAfter.invest.total }}万 → 收益{{ beforeAfter.save.total }}万</p></div><span class="save-val text-success">+{{ beforeAfter.save.total }}万</span></div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">🏘️ 财政支出效益分析（以100个小区推广测算）</div>
          <div class="scale-table">
            <div class="srow shead"><span></span><span>1个小区</span><span>10个小区</span><span>100个小区</span></div>
            <div class="srow"><span>财政补贴</span><span>15万</span><span>150万</span><span>1500万</span></div>
            <div class="srow"><span>避免火灾损失</span><span>50万</span><span>500万</span><span>5000万</span></div>
            <div class="srow"><span>节省消防出警</span><span>2次</span><span>20次</span><span>200次</span></div>
            <div class="srow total"><span>财政净效益</span><span class="text-success">+35万</span><span class="text-success">+350万</span><span class="text-success">+3500万</span></div>
          </div>
          <div class="policy-note mt-8">
            💡 <strong>结论</strong>：每投入1元财政补贴，可撬动约{{ (beforeAfter.save.total / beforeAfter.invest.gov).toFixed(1) }}元综合社会效益。100个小区推广预计财政净收益3500万元。
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.fi-tabs { display: flex; margin: 0 12px 4px; background: #fff; border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow-sm); }
.fit { flex: 1; text-align: center; padding: 8px 2px; font-size: 11px; cursor: pointer; color: var(--text-secondary); border-bottom: 2px solid transparent; transition: all 0.2s; }
.fit.active { color: #1a5276; border-bottom-color: #1a5276; font-weight: 600; }

.policy-card { border-left: 3px solid #eee; }
.policy-card.policy-active { border-left-color: var(--success); }
.policy-detail { font-size: 13px; line-height: 1.6; color: var(--text-secondary); }
.policy-meta { font-size: 11px; color: var(--text-hint); display: flex; gap: 12px; flex-wrap: wrap; }

.obj-header { display: flex; justify-content: space-between; align-items: center; }
.obj-role { font-size: 16px; font-weight: 700; }
.obj-grid { display: flex; flex-direction: column; gap: 6px; }
.obj-item { display: flex; justify-content: space-between; align-items: center; font-size: 13px; padding: 4px 0; }

.compare-grid { display: flex; flex-direction: column; gap: 4px; }
.compare-row { display: grid; grid-template-columns: 1.3fr 0.8fr 0.2fr 0.9fr 0.8fr; gap: 4px; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--divider); font-size: 12px; }
.cr-label { font-weight: 500; }
.cr-before { color: var(--text-hint); text-align: center; }
.cr-arrow { color: var(--text-hint); text-align: center; }
.cr-after { font-weight: 600; text-align: center; }
.cr-change { font-weight: 600; text-align: right; }

.trend-bars { display: flex; align-items: flex-end; gap: 6px; height: 100px; padding: 8px 0; justify-content: space-between; }
.bar-col { display: flex; flex-direction: column; align-items: center; gap: 2px; flex: 1; }
.bar-fill { width: 14px; border-radius: 3px 3px 0 0; min-height: 2px; transition: height 0.3s; }
.bar-mon { font-size: 8px; color: var(--text-hint); }
.bar-val { font-size: 8px; font-weight: 600; }

.invest-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
.inv-item { text-align: center; padding: 12px; border-radius: 8px; }
.inv-item.gov { background: #fef5e7; } .inv-item.prop { background: #eaf2f8; } .inv-item.total { background: #e8f8f0; }
.inv-label { font-size: 12px; display: block; margin-bottom: 4px; }
.inv-val { font-size: 22px; font-weight: 700; }

.save-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.save-card { display: flex; gap: 8px; align-items: center; padding: 12px; background: var(--bg); border-radius: 8px; }
.save-card.total { grid-column: 1 / -1; background: #e8f8f0; }
.save-icon { font-size: 24px; }
.save-card strong { display: block; font-size: 13px; }
.save-card p { font-size: 10px; color: var(--text-hint); margin: 1px 0 0; }
.save-val { font-size: 18px; font-weight: 700; margin-left: auto; }

.scale-table { font-size: 12px; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; }
.srow { display: grid; grid-template-columns: 1.2fr 1fr 1fr 1fr; gap: 4px; padding: 8px 10px; border-bottom: 1px solid var(--divider); text-align: center; align-items: center; }
.srow:last-child { border-bottom: none; }
.shead { background: #f8f9fa; font-weight: 600; font-size: 11px; color: var(--text-hint); }
.srow.total { background: #e8f8f0; font-weight: 600; }
.policy-note { padding: 10px; background: #fef9e7; border-radius: 8px; font-size: 13px; line-height: 1.6; }
</style>
