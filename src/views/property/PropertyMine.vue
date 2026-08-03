<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

function switchToResident() {
  userStore.switchRole('resident')
  router.push('/home')
}

function switchToGov() {
  userStore.switchRole('admin')
  router.push('/gov/overview')
}
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="title">物业中心</span>
    </div>

    <div class="page-body no-tab">
      <!-- 物业人员信息 -->
      <div class="card user-card">
        <div class="user-avatar">👷</div>
        <div class="user-info">
          <div class="user-name">李主管</div>
          <div class="user-phone">139****1234</div>
          <div class="user-role">🏢 物业管理员 · 阳光花园小区</div>
        </div>
      </div>

      <!-- 工作统计 -->
      <div class="card">
        <div class="card-title">📊 本月工作统计</div>
        <div class="work-stats">
          <div class="work-stat">
            <span class="ws-num text-success">32</span><span class="ws-label">告警已处理</span>
          </div>
          <div class="work-stat">
            <span class="ws-num text-primary">5</span><span class="ws-label">上报已回复</span>
          </div>
          <div class="work-stat">
            <span class="ws-num" style="color:var(--secondary)">48</span><span class="ws-label">设备巡检次</span>
          </div>
          <div class="work-stat">
            <span class="ws-num text-warning">95%</span><span class="ws-label">处理及时率</span>
          </div>
        </div>
      </div>

      <!-- 功能入口 -->
      <div class="card">
        <div class="card-title">🔧 管理功能</div>
        <div class="menu-list">
          <div class="menu-item"> <span class="menu-icon">🔔</span>告警通知设置 </div>
          <div class="menu-item"> <span class="menu-icon">👥</span>物业人员管理 </div>
          <div class="menu-item"> <span class="menu-icon">📋</span>巡检计划排班 </div>
          <div class="menu-item" @click="router.push('/security')"> <span class="menu-icon">🔒</span>数据安全与隐私保护 </div>
          <div class="menu-item"> <span class="menu-icon">📊</span>月度安全报告 </div>
          <div class="menu-item"> <span class="menu-icon">🖨️</span>导出巡查台账 </div>
        </div>
      </div>

      <!-- 身份切换 -->
      <div class="card">
        <div class="card-title">🔄 切换至</div>
        <div class="flex gap-8">
          <button class="btn btn-outline btn-block" @click="switchToResident">👤 居民端</button>
          <button class="btn btn-outline btn-block" @click="switchToGov">🛡️ 管理端</button>
        </div>
      </div>

      <div class="version-info text-center" style="padding:16px">
        <p class="text-hint font-sm">高层住宅智慧消防监测系统 · 物业端 V1.0</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.user-card { display: flex; align-items: center; gap: 14px; }
.user-avatar { width: 52px; height: 52px; border-radius: 50%; background: #e8f0fe; display: flex; align-items: center; justify-content: center; font-size: 28px; }
.user-info { flex: 1; }
.user-name { font-size: var(--font-xl); font-weight: 700; }
.user-phone { font-size: var(--font-sm); color: var(--text-secondary); }
.user-role { font-size: var(--font-xs); color: var(--text-hint); margin-top: 2px; }

.work-stats { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 8px; }
.work-stat { display: flex; flex-direction: column; align-items: center; padding: 10px 4px; background: var(--bg); border-radius: var(--radius-sm); }
.ws-num { font-size: 24px; font-weight: 700; }
.ws-label { font-size: 10px; color: var(--text-hint); text-align: center; }

.menu-list { display: flex; flex-direction: column; }
.menu-item { display: flex; align-items: center; gap: 10px; padding: 14px 0; border-bottom: 1px solid var(--divider); font-size: var(--font-md); cursor: pointer; }
.menu-item:last-child { border-bottom: none; }
.menu-item:active { opacity: 0.6; }
.menu-icon { font-size: 20px; width: 28px; text-align: center; }
</style>
