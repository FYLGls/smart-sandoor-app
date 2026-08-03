<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 监督台账数据
const records = ref([
  { id: 1, community: '锦绣花园', type: '告警超时', detail: '3栋B1地库门异常开启超48小时未处理', severity: 'critical', deadline: '2026-07-11', status: 'overdue', days: 2 },
  { id: 2, community: '翠苑新城', type: '设备离线', detail: '2栋8层防火门传感器离线超7天', severity: 'warning', deadline: '2026-07-08', status: 'overdue', days: 7 },
  { id: 3, community: '龙湖名邸', type: '巡检缺失', detail: '本周防火门巡检任务未按时完成', severity: 'warning', deadline: '2026-07-12', status: 'pending', days: 0 },
  { id: 4, community: '阳光花园', type: '上报未处理', detail: '居民上报1栋10层杂物堆积已3天未回复', severity: 'warning', deadline: '2026-07-10', status: 'overdue', days: 3 },
  { id: 5, community: '翠苑新城', type: '整改复查', detail: '上月电缆井封堵整改已完成，待复查验收', severity: 'info', deadline: '2026-07-15', status: 'pending', days: 0 },
  { id: 6, community: '锦绣花园', type: '设备故障', detail: '3栋20层防火门传感器电量耗尽（5%），多次提醒未更换', severity: 'critical', deadline: '2026-07-09', status: 'overdue', days: 4 },
  { id: 7, community: '金域华府', type: '消防演练', detail: '本月消防疏散演练已完成，报告已归档', severity: 'info', deadline: '2026-07-05', status: 'done', days: 0 },
  { id: 8, community: '龙湖名邸', type: '设施维修', detail: '5栋消防栓水压不足，维修申请已提交', severity: 'warning', deadline: '2026-07-20', status: 'pending', days: 0 },
])

const filter = ref<'all' | 'overdue' | 'pending'>('all')
const filtered = computed(() => {
  if (filter.value === 'all') return records.value
  return records.value.filter(r => r.status === filter.value)
})

const overdueCount = computed(() => records.value.filter(r => r.status === 'overdue').length)
const pendingCount = computed(() => records.value.filter(r => r.status === 'pending').length)

const severityBadge = (s: string) => ({ critical: 'badge-danger', warning: 'badge-warning', info: 'badge-info' } as Record<string, string>)[s] || ''
const severityLabel = (s: string) => ({ critical: '严重', warning: '警告', info: '提示' } as Record<string, string>)[s] || s
const statusLabel = (s: string) => ({ overdue: '🔴 已逾期', pending: '🟡 待处理', done: '🟢 已完成' } as Record<string, string>)[s] || s

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">监督台账</span>
    </div>

    <!-- 统计 -->
    <div class="supervise-summary">
      <div class="ss-item ss-overdue"><span class="ss-num">{{ overdueCount }}</span><span class="ss-label">已逾期</span></div>
      <div class="ss-item ss-pending"><span class="ss-num">{{ pendingCount }}</span><span class="ss-label">待处理</span></div>
      <div class="ss-item"><span class="ss-num">{{ records.length }}</span><span class="ss-label">总台账</span></div>
    </div>

    <!-- 筛选 -->
    <div class="filter-row">
      <div class="filter-chip" :class="{ active: filter === 'all' }" @click="filter = 'all'">全部</div>
      <div class="filter-chip" :class="{ active: filter === 'overdue' }" @click="filter = 'overdue'">🔴 已逾期</div>
      <div class="filter-chip" :class="{ active: filter === 'pending' }" @click="filter = 'pending'">🟡 待处理</div>
    </div>

    <div class="page-body no-tab">
      <div v-for="r in filtered" :key="r.id" class="card record-card">
        <div class="flex-between mb-8">
          <span class="badge" :class="severityBadge(r.severity)">{{ severityLabel(r.severity) }}</span>
          <span class="font-sm" :class="{ 'text-primary': r.status === 'overdue' }">{{ statusLabel(r.status) }}</span>
        </div>
        <div class="font-bold">{{ r.type }}</div>
        <div class="text-secondary font-sm mt-4">{{ r.detail }}</div>
        <div class="flex-between mt-8">
          <span class="text-hint font-sm">🏘️ {{ r.community }}</span>
          <span class="text-hint font-sm">⏰ 期限：{{ r.deadline }}</span>
        </div>
        <div v-if="r.days > 0" class="overdue-tag mt-8">已逾期 {{ r.days }} 天</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.supervise-summary {
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 12px;
  margin: 0 12px 8px;
  background: #fff;
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}
.ss-item { display: flex; flex-direction: column; align-items: center; }
.ss-num { font-size: 28px; font-weight: 700; }
.ss-label { font-size: 11px; color: var(--text-hint); }
.ss-overdue .ss-num { color: var(--primary); }
.ss-pending .ss-num { color: var(--warning); }

.filter-row { display: flex; gap: 8px; padding: 0 12px 10px; }
.filter-chip { padding: 6px 14px; border-radius: 16px; font-size: var(--font-sm); background: #fff; color: var(--text-secondary); cursor: pointer; box-shadow: var(--shadow-sm); transition: all 0.2s; }
.filter-chip.active { background: var(--primary); color: #fff; }

.record-card { border-left: 3px solid #eee; }
.overdue-tag { display: inline-block; padding: 4px 10px; background: var(--primary-light); color: var(--primary); border-radius: 10px; font-size: 11px; font-weight: 600; }
</style>
