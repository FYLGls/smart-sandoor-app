<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 小区规模可调
const buildingCount = ref(6)
const floorCount = ref(28)
const unitsPerFloor = ref(4)

// 计算结果
function calc() {
  const households = buildingCount.value * floorCount.value * unitsPerFloor.value
  const residents = households * 2.8
  const doors = buildingCount.value * (floorCount.value + 2)
  const cameras = buildingCount.value * 3 + 4
  const residents30 = Math.round(residents * 0.3)
  const residents50 = Math.round(residents * 0.5)
  const residents80 = Math.round(residents * 0.8)
  const property = Math.max(3, Math.round(households / 200))
  const admins = 3
  const totalUsers30 = residents30 + property + admins
  const totalUsers50 = residents50 + property + admins
  const totalUsers80 = residents80 + property + admins
  const dbSize = Math.round(totalUsers80 * 0.5)
  const videoStorage = cameras * 30 * 0.01
  return { households, residents: Math.round(residents), doors, cameras, residents30, residents50, residents80, property, admins, totalUsers30, totalUsers50, totalUsers80, dbSize, videoStorage }
}

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">系统容量与架构</span>
    </div>

    <div class="page-body no-tab">
      <!-- 小区参数调节 -->
      <div class="card">
        <div class="card-title">🏘️ 小区参数（可调节）</div>
        <div class="param-row">
          <div class="param">
            <label>楼栋数</label>
            <div class="param-ctrl">
              <button @click="buildingCount>1&&buildingCount--">-</button>
              <span class="param-val">{{ buildingCount }}</span>
              <button @click="buildingCount<20&&buildingCount++">+</button>
            </div>
          </div>
          <div class="param">
            <label>每栋层数</label>
            <div class="param-ctrl">
              <button @click="floorCount>6&&floorCount--">-</button>
              <span class="param-val">{{ floorCount }}</span>
              <button @click="floorCount<35&&floorCount++">+</button>
            </div>
          </div>
          <div class="param">
            <label>每层户数</label>
            <div class="param-ctrl">
              <button @click="unitsPerFloor>1&&unitsPerFloor--">-</button>
              <span class="param-val">{{ unitsPerFloor }}</span>
              <button @click="unitsPerFloor<8&&unitsPerFloor++">+</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 计算结果 -->
      <div class="card">
        <div class="card-title">📊 小区基础数据</div>
        <div class="base-grid">
          <div class="base-item"><span class="b-num">{{ calc().households }}</span><span class="b-label">总户数</span></div>
          <div class="base-item"><span class="b-num">{{ calc().residents }}</span><span class="b-label">常住人口（×2.8）</span></div>
          <div class="base-item"><span class="b-num">{{ calc().doors }}</span><span class="b-label">三门户数</span></div>
          <div class="base-item"><span class="b-num">{{ calc().cameras }}</span><span class="b-label">摄像头数</span></div>
        </div>
      </div>

      <!-- 用户注册量 -->
      <div class="card">
        <div class="card-title">👥 用户注册规模预估</div>
        <div class="user-table">
          <div class="u-header">
            <span class="u-role">角色</span><span class="u-count">30%注册</span><span class="u-count">50%注册</span><span class="u-count">80%注册</span>
          </div>
          <div class="u-row">
            <span class="u-role">👤 居民</span>
            <span class="u-count font-bold">{{ calc().residents30 }}</span>
            <span class="u-count font-bold">{{ calc().residents50 }}</span>
            <span class="u-count font-bold">{{ calc().residents80 }}</span>
          </div>
          <div class="u-row">
            <span class="u-role">🏢 物业人员</span>
            <span class="u-count">{{ calc().property }}</span>
            <span class="u-count">{{ calc().property }}</span>
            <span class="u-count">{{ calc().property }}</span>
          </div>
          <div class="u-row">
            <span class="u-role">🛡️ 管理部门</span>
            <span class="u-count">{{ calc().admins }}</span>
            <span class="u-count">{{ calc().admins }}</span>
            <span class="u-count">{{ calc().admins }}</span>
          </div>
          <div class="u-row total">
            <span class="u-role">📊 小区总用户</span>
            <span class="u-count text-success">{{ calc().totalUsers30 }}</span>
            <span class="u-count text-success">{{ calc().totalUsers50 }}</span>
            <span class="u-count text-success">{{ calc().totalUsers80 }}</span>
          </div>
        </div>
      </div>

      <!-- 技术承载能力 -->
      <div class="card">
        <div class="card-title">⚡ 技术承载能力评估</div>
        <div class="cap-grid">
          <div class="cap-item">
            <div class="cap-icon">🗄️</div>
            <strong>数据库</strong>
            <p>单小区用户约{{ calc().totalUsers80 }}人，数据量约{{ calc().dbSize }}MB/月。MySQL/PostgreSQL轻松承载<strong>百万级用户</strong></p>
            <span class="badge badge-success">✅ 无压力</span>
          </div>
          <div class="cap-item">
            <div class="cap-icon">📹</div>
            <strong>视频并发</strong>
            <p>{{ calc().cameras }}路摄像头，异常截图为主。视频分析在边缘端完成，<strong>不占用云端带宽</strong></p>
            <span class="badge badge-success">✅ 边缘计算</span>
          </div>
          <div class="cap-item">
            <div class="cap-icon">🔐</div>
            <strong>并发登录</strong>
            <p>高峰期约{{ Math.round(calc().totalUsers50 * 0.1) }}人同时在线。Nginx+Redis支持<strong>万级并发</strong></p>
            <span class="badge badge-success">✅ 有余量</span>
          </div>
          <div class="cap-item">
            <div class="cap-icon">📡</div>
            <strong>IoT设备</strong>
            <p>{{ calc().doors }}个门磁+{{ calc().cameras }}路摄像头。MQTT协议支持<strong>10万+设备</strong>同时连接</p>
            <span class="badge badge-success">✅ 远超需求</span>
          </div>
        </div>
      </div>

      <!-- 多小区扩展 -->
      <div class="card" style="border-left:4px solid var(--secondary)">
        <div class="card-title">🏙️ 多小区扩展性</div>
        <div class="scale-info">
          <div class="scale-row">
            <span>1个小区</span><span>→</span><span>{{ calc().totalUsers80 }} 用户</span><span class="badge badge-success">单机即可</span>
          </div>
          <div class="scale-row">
            <span>10个小区</span><span>→</span><span>{{ calc().totalUsers80 * 10 }} 用户</span><span class="badge badge-success">单机+读写分离</span>
          </div>
          <div class="scale-row">
            <span>50个小区</span><span>→</span><span>{{ calc().totalUsers80 * 50 }} 用户</span><span class="badge badge-info">微服务+集群</span>
          </div>
          <div class="scale-row">
            <span>全市覆盖</span><span>→</span><span>百万级</span><span class="badge badge-warning">分布式+CDN+K8s</span>
          </div>
        </div>
        <div class="arch-note mt-12 text-hint font-sm">
          🏗️ 推荐部署：每个小区一台边缘服务器（处理视频AI+门磁数据）+ 云端聚合平台（管理端数据大屏）。数据不出小区，隐私安全有保障。
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.param-row { display: flex; gap: 12px; }
.param { flex: 1; text-align: center; }
.param label { display: block; font-size: 11px; color: var(--text-hint); margin-bottom: 6px; }
.param-ctrl { display: flex; align-items: center; justify-content: center; gap: 8px; }
.param-ctrl button { width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--border); background: #fff; font-size: 18px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.param-ctrl button:active { background: var(--bg); }
.param-val { font-size: 24px; font-weight: 700; min-width: 40px; }

.base-grid { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 8px; }
.base-item { display: flex; flex-direction: column; align-items: center; padding: 12px 4px; background: var(--bg); border-radius: var(--radius-sm); }
.b-num { font-size: 28px; font-weight: 700; color: var(--primary); }
.b-label { font-size: 10px; color: var(--text-hint); margin-top: 2px; }

.user-table { font-size: 13px; }
.u-header, .u-row { display: grid; grid-template-columns: 1.2fr 1fr 1fr 1fr; gap: 4px; padding: 8px 0; border-bottom: 1px solid var(--divider); align-items: center; }
.u-header { font-weight: 600; color: var(--text-hint); font-size: 11px; }
.u-row.total { background: #f0fdf4; margin: 0 -16px; padding: 10px 16px; border-bottom: none; border-radius: 6px; margin-top: 4px; }
.u-count { text-align: center; }

.cap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.cap-item { background: var(--bg); border-radius: var(--radius-sm); padding: 14px; }
.cap-icon { font-size: 28px; margin-bottom: 4px; }
.cap-item strong { display: block; font-size: 14px; margin-bottom: 4px; }
.cap-item p { font-size: 11px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 6px; }

.scale-info { display: flex; flex-direction: column; gap: 8px; }
.scale-row { display: flex; align-items: center; gap: 8px; padding: 10px; background: var(--bg); border-radius: var(--radius-sm); font-size: 13px; }
.scale-row span:nth-child(2) { color: var(--text-hint); }
.scale-row span:nth-child(3) { font-weight: 600; flex: 1; }
.arch-note { padding: 10px; background: #eaf2f8; border-radius: var(--radius-sm); line-height: 1.6; }
</style>
