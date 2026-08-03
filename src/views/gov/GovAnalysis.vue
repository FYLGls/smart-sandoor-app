<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 模拟月度分析数据
const monthlyData = ref([
  { month: '1月', alerts: 120, reports: 45, resolved: 108, score: 82 },
  { month: '2月', alerts: 145, reports: 52, resolved: 130, score: 79 },
  { month: '3月', alerts: 98, reports: 38, resolved: 95, score: 85 },
  { month: '4月', alerts: 132, reports: 48, resolved: 125, score: 80 },
  { month: '5月', alerts: 156, reports: 55, resolved: 140, score: 76 },
  { month: '6月', alerts: 110, reports: 42, resolved: 108, score: 84 },
  { month: '7月', alerts: 88, reports: 30, resolved: 75, score: 87 },
])

const maxAlerts = Math.max(...monthlyData.value.map(d => d.alerts))

const alertTypeData = ref([
  { type: '门未关闭', count: 145, pct: 35 },
  { type: '电动车入楼', count: 89, pct: 21 },
  { type: '杂物堆积', count: 67, pct: 16 },
  { type: '烟雾异常', count: 45, pct: 11 },
  { type: '电缆井问题', count: 32, pct: 8 },
  { type: '温度异常', count: 22, pct: 5 },
  { type: '设备低电量', count: 16, pct: 4 },
])

const communityComparison = ref([
  { name: '金域华府', score: 91, alerts: 8, resolveRate: 98 },
  { name: '阳光花园', score: 86, alerts: 22, resolveRate: 92 },
  { name: '翠苑新城', score: 82, alerts: 15, resolveRate: 88 },
  { name: '龙湖名邸', score: 78, alerts: 25, resolveRate: 85 },
  { name: '锦绣花园', score: 74, alerts: 38, resolveRate: 72 },
])

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">数据分析</span>
    </div>

    <div class="page-body no-tab">
      <!-- 月度趋势 -->
      <div class="card">
        <div class="card-title">📈 辖区月度安全趋势（2026）</div>
        <div class="chart-bars">
          <div v-for="d in monthlyData" :key="d.month" class="chart-col">
            <div class="bar-stack">
              <div class="bar alert-bar" :style="{ height: (d.alerts / maxAlerts * 80) + 'px' }"></div>
              <div class="bar report-bar" :style="{ height: (d.reports / maxAlerts * 80) + 'px' }"></div>
            </div>
            <span class="bar-label">{{ d.month }}</span>
          </div>
        </div>
        <div class="chart-legend">
          <span><span class="legend-dot bg-red"></span>告警数</span>
          <span><span class="legend-dot bg-blue"></span>上报数</span>
          <span><span class="legend-dot bg-green"></span>解决率</span>
        </div>
        <!-- 分数趋势 -->
        <div class="score-trend mt-12">
          <div v-for="d in monthlyData" :key="'s'+d.month" class="score-point">
            <div class="score-line" :style="{ height: (d.score - 60) + 'px' }"></div>
            <span class="score-month">{{ d.month }}</span>
            <span class="score-val">{{ d.score }}</span>
          </div>
        </div>
        <div class="text-center text-hint font-sm mt-8">安全指数趋势（2026年1-7月）</div>
      </div>

      <!-- 告警类型分布 -->
      <div class="card">
        <div class="card-title">🔍 告警类型分布（本年累计）</div>
        <div class="type-list">
          <div v-for="t in alertTypeData" :key="t.type" class="type-row">
            <span class="type-name">{{ t.type }}</span>
            <div class="type-bar-bg">
              <div class="type-bar-fill" :style="{ width: t.pct + '%' }"></div>
            </div>
            <span class="type-count">{{ t.count }}</span>
            <span class="type-pct">{{ t.pct }}%</span>
          </div>
        </div>
        <div class="insight mt-12">
          💡 <strong>分析结论</strong>：门未关闭和电动车入楼是最主要的两大隐患，合计占比56%。建议重点加强防火门闭门器巡检和电动车入户管控。
        </div>
      </div>

      <!-- 小区对比 -->
      <div class="card">
        <div class="card-title">🏘️ 小区消防安全对比</div>
        <div class="compare-table">
          <div class="compare-header">
            <span class="col-name">小区</span><span class="col-score">安全指数</span><span class="col-alerts">告警数</span><span class="col-rate">处理率</span>
          </div>
          <div v-for="c in communityComparison" :key="c.name" class="compare-row">
            <span class="col-name">{{ c.name }}</span>
            <span class="col-score" :class="c.score >= 90 ? 'text-success' : c.score >= 80 ? 'text-warning' : 'text-primary'">{{ c.score }}</span>
            <span class="col-alerts">{{ c.alerts }}</span>
            <span class="col-rate">{{ c.resolveRate }}%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 柱状图 */
.chart-bars { display: flex; align-items: flex-end; gap: 10px; height: 100px; padding-top: 10px; justify-content: space-around; }
.chart-col { display: flex; flex-direction: column; align-items: center; gap: 4px; flex: 1; }
.bar-stack { display: flex; gap: 2px; align-items: flex-end; height: 80px; }
.bar { width: 8px; border-radius: 2px 2px 0 0; }
.alert-bar { background: var(--primary); }
.report-bar { background: var(--secondary); }
.bar-label { font-size: 9px; color: var(--text-hint); }
.chart-legend { display: flex; gap: 14px; margin-top: 6px; font-size: 11px; color: var(--text-hint); }
.legend-dot { display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 3px; }
.bg-red { background: var(--primary); }
.bg-blue { background: var(--secondary); }
.bg-green { background: var(--success); }

/* 分数趋势 */
.score-trend { display: flex; align-items: flex-end; gap: 10px; height: 40px; justify-content: space-around; }
.score-point { display: flex; flex-direction: column; align-items: center; position: relative; flex: 1; }
.score-line { width: 4px; background: var(--success); border-radius: 2px 2px 0 0; min-height: 2px; }
.score-month { font-size: 9px; color: var(--text-hint); margin-top: 4px; }
.score-val { font-size: 10px; font-weight: 600; color: var(--success); position: absolute; top: -16px; }

/* 告警类型 */
.type-list { display: flex; flex-direction: column; gap: 8px; }
.type-row { display: flex; align-items: center; gap: 8px; }
.type-name { width: 80px; font-size: var(--font-sm); flex-shrink: 0; }
.type-bar-bg { flex: 1; height: 18px; background: var(--bg); border-radius: 4px; overflow: hidden; }
.type-bar-fill { height: 100%; background: linear-gradient(90deg, var(--primary), var(--warning)); border-radius: 4px; transition: width 0.5s; }
.type-count { width: 36px; text-align: right; font-size: var(--font-sm); font-weight: 600; }
.type-pct { width: 36px; text-align: right; font-size: var(--font-xs); color: var(--text-hint); }

.insight { padding: 10px; background: #fff9e6; border-radius: var(--radius-sm); font-size: var(--font-sm); line-height: 1.6; }

/* 对比表 */
.compare-table { font-size: var(--font-sm); }
.compare-header, .compare-row { display: flex; padding: 8px 0; border-bottom: 1px solid var(--divider); }
.compare-header { font-weight: 600; color: var(--text-hint); font-size: var(--font-xs); }
.col-name { flex: 1.5; }
.col-score { flex: 1; text-align: center; font-weight: 600; }
.col-alerts { flex: 1; text-align: center; }
.col-rate { flex: 1; text-align: center; }
</style>
