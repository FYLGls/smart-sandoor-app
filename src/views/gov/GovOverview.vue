<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

// 模拟多个小区数据
const communities = ref([
  { id: 1, name: '阳光花园小区', buildings: 6, households: 864, doors: 24, safetyScore: 86, abnormalDoors: 3, pendingAlerts: 4, monthlyAlerts: 22, rank: 1, trend: 'up' },
  { id: 2, name: '翠苑新城', buildings: 4, households: 512, doors: 16, safetyScore: 82, abnormalDoors: 1, pendingAlerts: 2, monthlyAlerts: 15, rank: 2, trend: 'stable' },
  { id: 3, name: '锦绣花园', buildings: 8, households: 1200, doors: 32, safetyScore: 74, abnormalDoors: 5, pendingAlerts: 8, monthlyAlerts: 38, rank: 3, trend: 'down' },
  { id: 4, name: '金域华府', buildings: 3, households: 360, doors: 12, safetyScore: 91, abnormalDoors: 0, pendingAlerts: 1, monthlyAlerts: 8, rank: 4, trend: 'up' },
  { id: 5, name: '龙湖名邸', buildings: 5, households: 700, doors: 20, safetyScore: 78, abnormalDoors: 2, pendingAlerts: 3, monthlyAlerts: 25, rank: 5, trend: 'stable' },
])

const totalStats = computed(() => ({
  communities: communities.value.length,
  totalBuildings: communities.value.reduce((s, c) => s + c.buildings, 0),
  totalHouseholds: communities.value.reduce((s, c) => s + c.households, 0),
  totalDoors: communities.value.reduce((s, c) => s + c.doors, 0),
  totalAlerts: communities.value.reduce((s, c) => s + c.monthlyAlerts, 0),
  totalAbnormal: communities.value.reduce((s, c) => s + c.abnormalDoors, 0),
}))

const trendIcon = (t: string) => ({ up: '📈', stable: '📊', down: '📉' } as Record<string, string>)[t] || '📊'
const trendColor = (t: string) => ({ up: 'text-success', stable: 'text-secondary', down: 'text-primary' } as Record<string, string>)[t] || ''

function goSupervision() { router.push('/gov/supervision') }
function goAnalysis() { router.push('/gov/analysis') }
function switchToResident() { userStore.switchRole('resident'); router.push('/home') }
function switchToProperty() { userStore.switchRole('property'); router.push('/property/home') }
</script>

<template>
  <div class="page-container">
    <div class="gov-header">
      <div class="header-left">
        <h1>🛡️ 辖区总览</h1>
        <p class="header-sub">高层住宅消防监测管理平台</p>
      </div>
    </div>

    <div class="page-body no-tab">
      <!-- 宏观数据 -->
      <div class="macro-stats card">
        <div class="card-title">📊 辖区宏观数据</div>
        <div class="macro-grid">
          <div class="macro-item"><span class="m-num">{{ totalStats.communities }}</span><span class="m-label">管辖小区</span></div>
          <div class="macro-item"><span class="m-num">{{ totalStats.totalBuildings }}</span><span class="m-label">楼栋总数</span></div>
          <div class="macro-item"><span class="m-num">{{ totalStats.totalHouseholds }}</span><span class="m-label">居民户数</span></div>
          <div class="macro-item"><span class="m-num">{{ totalStats.totalDoors }}</span><span class="m-label">监测门禁</span></div>
          <div class="macro-item"><span class="m-num text-warning">{{ totalStats.totalAlerts }}</span><span class="m-label">本月告警</span></div>
          <div class="macro-item"><span class="m-num text-primary">{{ totalStats.totalAbnormal }}</span><span class="m-label">当前异常</span></div>
        </div>
      </div>

      <!-- 小区排名 -->
      <div class="card">
        <div class="card-title">🏆 小区安全排名</div>
        <div class="rank-list">
          <div v-for="c in communities" :key="c.id" class="rank-item">
            <div class="rank-num" :class="{ 'rank-top': c.rank <= 3 }">{{ c.rank }}</div>
            <div class="rank-info">
              <div class="rank-name">{{ c.name }}</div>
              <div class="rank-detail text-hint font-sm">{{ c.buildings }}栋 · {{ c.households }}户 · {{ c.doors }}门</div>
            </div>
            <div class="rank-score">
              <span class="score-val" :class="c.safetyScore >= 90 ? 'text-success' : c.safetyScore >= 80 ? 'text-warning' : 'text-primary'">{{ c.safetyScore }}</span>
              <span class="score-unit">分</span>
            </div>
            <span class="rank-trend" :class="trendColor(c.trend)">{{ trendIcon(c.trend) }}</span>
          </div>
        </div>
      </div>

      <!-- 需要关注 -->
      <div class="card" style="border-left:4px solid var(--primary)">
        <div class="card-title">⚠️ 需要重点关注</div>
        <div class="focus-item">
          <span class="status-dot abnormal"></span>
          <div>
            <strong>锦绣花园</strong> — 本月告警数38条，安全指数降至74分<br>
            <span class="text-hint font-sm">建议约谈物业负责人，排查消防设施隐患</span>
          </div>
        </div>
        <div class="focus-item mt-8">
          <span class="status-dot abnormal"></span>
          <div>
            <strong>翠苑新城</strong> — 2栋8层电缆井封堵破损超7天未修复<br>
            <span class="text-hint font-sm">超时未处理，需督促物业限期整改</span>
          </div>
        </div>
      </div>

      <!-- 快捷入口 -->
      <div class="flex gap-8" style="padding:0 12px 20px">
        <button class="btn btn-outline btn-block" @click="goSupervision">📋 监督台账</button>
        <button class="btn btn-outline btn-block" @click="goAnalysis">📈 数据分析</button>
      </div>

      <!-- 身份切换 -->
      <div class="card">
        <div class="card-title">🔄 切换至</div>
        <div class="flex gap-8">
          <button class="btn btn-outline btn-block" @click="switchToResident">👤 居民端</button>
          <button class="btn btn-outline btn-block" @click="switchToProperty">🏢 物业端</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gov-header {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: 16px 20px 20px; color: #fff; flex-shrink: 0;
}
.gov-header h1 { font-size: 20px; font-weight: 700; margin: 0; }
.header-sub { font-size: 12px; opacity: 0.6; margin-top: 4px; }

.macro-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
.macro-item { display: flex; flex-direction: column; align-items: center; padding: 10px; background: var(--bg); border-radius: var(--radius-sm); }
.m-num { font-size: 26px; font-weight: 700; }
.m-label { font-size: 10px; color: var(--text-hint); margin-top: 2px; }

.rank-list { display: flex; flex-direction: column; gap: 6px; }
.rank-item { display: flex; align-items: center; gap: 10px; padding: 10px; background: var(--bg); border-radius: var(--radius-sm); }
.rank-num { width: 28px; height: 28px; border-radius: 50%; background: #ddd; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: #666; flex-shrink: 0; }
.rank-num.rank-top { background: var(--primary); color: #fff; }
.rank-info { flex: 1; min-width: 0; }
.rank-name { font-weight: 600; font-size: var(--font-md); }
.rank-detail { font-size: 11px; }
.rank-score { display: flex; align-items: baseline; gap: 2px; flex-shrink: 0; }
.score-val { font-size: 24px; font-weight: 700; }
.score-unit { font-size: 12px; color: var(--text-hint); }
.rank-trend { font-size: 18px; width: 28px; text-align: center; }

.focus-item { display: flex; gap: 10px; font-size: var(--font-sm); line-height: 1.5; }
</style>
