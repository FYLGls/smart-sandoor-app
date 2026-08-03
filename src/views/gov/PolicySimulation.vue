<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const subsidyRate = ref(50)
const coverageRate = ref(60)
const penaltyFactor = ref(1)

const baseline = { hidden: 3500, fire: 12, cost: 1500, insurance: 0.35 }
const simulated = computed(() => {
  const r = subsidyRate.value / 50
  const c = coverageRate.value / 60
  return {
    hidden: Math.round(baseline.hidden * (1 - 0.15 * r - 0.25 * c)),
    fire: Math.round(baseline.fire * (1 - 0.1 * r - 0.2 * c)),
    fiscalCost: Math.round(150 * r * c * penaltyFactor.value),
    propertyCost: Math.round(80 * c),
    insuranceRate: (0.35 - 0.02 * r - 0.05 * c).toFixed(2),
    socialBenefit: Math.round(500 * r * c),
    netBenefit: Math.round(500 * r * c - 150 * r * c * penaltyFactor.value),
  }
})

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header"><span class="back-btn" @click="goBack">←</span><span class="title">政策模拟沙盘</span></div>
    <div class="page-body no-tab">
      <div class="card" style="background:linear-gradient(135deg,#1a1a2e,#2c3e50);color:#fff">
        <h3 style="margin:0;color:#fff">🔬 政策模拟与评估</h3>
        <p style="font-size:12px;opacity:0.7;margin:4px 0 0">调节政策参数，观察对全市100个高层住宅小区的影响</p>
      </div>

      <!-- 调节滑块 -->
      <div class="card">
        <div class="card-title">🎚️ 政策参数调节</div>
        <div class="slider-group">
          <div class="slider-item">
            <div class="flex-between"><span>🏛️ 消防改造补贴比例</span><span class="font-bold text-primary">{{ subsidyRate }}%</span></div>
            <input type="range" v-model.number="subsidyRate" min="10" max="80" step="5" class="slider" />
            <div class="flex-between text-hint font-sm"><span>10%</span><span>80%</span></div>
          </div>
          <div class="slider-item">
            <div class="flex-between"><span>🚪 防火门改造覆盖率</span><span class="font-bold text-primary">{{ coverageRate }}%</span></div>
            <input type="range" v-model.number="coverageRate" min="20" max="100" step="10" class="slider" />
            <div class="flex-between text-hint font-sm"><span>20%</span><span>100%</span></div>
          </div>
          <div class="slider-item">
            <div class="flex-between"><span>⚖️ 物业处罚力度系数</span><span class="font-bold text-primary">×{{ penaltyFactor }}</span></div>
            <input type="range" v-model.number="penaltyFactor" min="0.5" max="3" step="0.5" class="slider" />
            <div class="flex-between text-hint font-sm"><span>0.5（宽松）</span><span>3.0（严格）</span></div>
          </div>
        </div>
      </div>

      <!-- 模拟结果 -->
      <div class="card">
        <div class="card-title">📊 政策效果模拟（全市100个小区/年）</div>
        <div class="sim-grid">
          <div class="sim-item"><span class="sim-label">🔥 年隐患数量</span><span class="sim-before">{{ baseline.hidden }}</span><span class="sim-arrow">→</span><span class="sim-after text-success">{{ simulated.hidden }}</span><span class="sim-change text-success">↓{{ Math.round((1-simulated.hidden/baseline.hidden)*100) }}%</span></div>
          <div class="sim-item"><span class="sim-label">🚒 预计火灾起数</span><span class="sim-before">{{ baseline.fire }}</span><span class="sim-arrow">→</span><span class="sim-after text-success">{{ simulated.fire }}</span><span class="sim-change text-success">↓{{ Math.round((1-simulated.fire/baseline.fire)*100) }}%</span></div>
          <div class="sim-item"><span class="sim-label">💰 财政支出（万元）</span><span class="sim-before">0</span><span class="sim-arrow">→</span><span class="sim-after text-warning">{{ simulated.fiscalCost }}</span><span class="sim-change text-warning">新增</span></div>
          <div class="sim-item"><span class="sim-label">🏢 物业投入（万元）</span><span class="sim-before">0</span><span class="sim-arrow">→</span><span class="sim-after text-warning">{{ simulated.propertyCost }}</span><span class="sim-change text-warning">新增</span></div>
          <div class="sim-item"><span class="sim-label">🛡️ 保险费率</span><span class="sim-before">{{ baseline.insurance }}%</span><span class="sim-arrow">→</span><span class="sim-after text-success">{{ simulated.insuranceRate }}%</span><span class="sim-change text-success">↓{{ Math.round((1-Number(simulated.insuranceRate)/baseline.insurance)*100) }}%</span></div>
          <div class="sim-item highlight"><span class="sim-label">📊 社会综合效益（万元）</span><span class="sim-after text-success" style="font-size:22px">{{ simulated.socialBenefit }}</span></div>
          <div class="sim-item highlight"><span class="sim-label">💎 财政净效益（万元）</span><span class="sim-after" :class="simulated.netBenefit>0?'text-success':'text-primary'" style="font-size:22px">{{ simulated.netBenefit > 0 ? '+' : '' }}{{ simulated.netBenefit }}</span></div>
        </div>
      </div>

      <div class="card" style="border-left:4px solid var(--secondary)">
        <strong>💡 政策建议</strong>
        <p style="font-size:13px;line-height:1.6;color:var(--text-secondary);margin:6px 0 0">
          当补贴比例达到<strong>50%</strong>、覆盖率超过<strong>60%</strong>时，财政净效益转正。
          建议分阶段推进：第一阶段补贴60%（激励先行者），第二阶段降至40%（规模推广），第三阶段转为保险联动市场化机制。
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.slider-group { display: flex; flex-direction: column; gap: 16px; }
.slider-item { }
.slider { width: 100%; height: 6px; -webkit-appearance: none; appearance: none; background: #ddd; border-radius: 3px; outline: none; margin: 6px 0; }
.slider::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 24px; height: 24px; border-radius: 50%; background: var(--primary); cursor: pointer; }

.sim-grid { display: flex; flex-direction: column; gap: 6px; }
.sim-item { display: grid; grid-template-columns: 1.3fr 0.6fr 0.15fr 0.7fr 0.55fr; gap: 4px; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--divider); font-size: 12px; }
.sim-item.highlight { background: #f8fdf5; margin: 0 -6px; padding: 10px 6px; border-radius: 6px; border-bottom: none; }
.sim-label { font-weight: 500; }
.sim-before { color: var(--text-hint); text-align: center; text-decoration: line-through; }
.sim-arrow { color: var(--text-hint); text-align: center; }
.sim-after { font-weight: 700; text-align: center; }
.sim-change { font-weight: 600; text-align: right; }
</style>
