<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAlertStore } from '@/stores/alerts'
import { fetchAlertById } from '@/utils/api'
import type { Alert } from '@/types'

const route = useRoute()
const router = useRouter()
const alertStore = useAlertStore()
const alert = ref<Alert | null>(null)
const loading = ref(true)
const handleNote = ref('')
const showResolveForm = ref(false)

onMounted(async () => {
  const id = route.params.id as string
  loading.value = true
  try { alert.value = await fetchAlertById(id) || null } finally { loading.value = false }
})

async function handleResolve() {
  if (!alert.value || !handleNote.value.trim()) return
  await alertStore.resolveAlert(alert.value.id, handleNote.value)
  alert.value.status = 'resolved'
  alert.value.handleNote = handleNote.value
  alert.value.handleTime = new Date().toISOString()
  showResolveForm.value = false
  handleNote.value = ''
}

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">告警详情</span>
    </div>

    <div class="page-body no-tab" v-if="!loading && alert">
      <!-- 告警头部 -->
      <div class="alert-hero card" :class="{
        'hero-critical': alert.severity === 'critical',
        'hero-warning': alert.severity === 'warning',
        'hero-info': alert.severity === 'info',
      }">
        <div class="hero-severity">
          <span class="badge" :class="
            alert.severity === 'critical' ? 'badge-danger' :
            alert.severity === 'warning' ? 'badge-warning' : 'badge-info'
          " style="font-size:14px;padding:4px 12px">
            {{ alert.severity === 'critical' ? '🔴' : alert.severity === 'warning' ? '🟡' : '🔵' }}
            {{ alertStore.severityLabel(alert.severity) }}告警
          </span>
        </div>
        <h2 class="hero-title">{{ alert.title }}</h2>
        <p class="hero-desc">{{ alert.description }}</p>
      </div>

      <!-- 告警信息 -->
      <div class="card">
        <div class="card-title">📋 告警信息</div>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">告警类型</span>
            <span class="info-value">{{ alertStore.typeLabel(alert.type) }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">发生位置</span>
            <span class="info-value">{{ alert.location }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">发生时间</span>
            <span class="info-value">{{ alert.time }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">处理状态</span>
            <span class="badge" :class="
              alert.status === 'pending' ? 'badge-danger' :
              alert.status === 'processing' ? 'badge-warning' : 'badge-gray'
            ">{{ alertStore.statusLabel(alert.status) }}</span>
          </div>
          <div v-if="alert.handledBy" class="info-item">
            <span class="info-label">处理人</span>
            <span class="info-value">{{ alert.handledBy }}</span>
          </div>
          <div v-if="alert.handleTime" class="info-item">
            <span class="info-label">处理时间</span>
            <span class="info-value">{{ alert.handleTime }}</span>
          </div>
        </div>
      </div>

      <!-- 处理记录 -->
      <div v-if="alert.handleNote" class="card">
        <div class="card-title">📝 处理记录</div>
        <p class="handle-note">{{ alert.handleNote }}</p>
      </div>

      <!-- 操作区 -->
      <div class="card" v-if="alert.status !== 'resolved'">
        <div v-if="!showResolveForm" class="action-buttons">
          <button class="btn btn-primary btn-block" @click="showResolveForm = true">
            ✅ 标记为已处理
          </button>
        </div>
        <div v-else class="resolve-form">
          <textarea
            v-model="handleNote"
            class="resolve-textarea"
            placeholder="请输入处理说明（处理措施、结果等）..."
            rows="3"
          ></textarea>
          <div class="resolve-actions">
            <button class="btn btn-outline" @click="showResolveForm = false">取消</button>
            <button class="btn btn-primary" @click="handleResolve" :class="{ 'btn-disabled': !handleNote.trim() }">确认处理</button>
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
.alert-hero { padding: 20px 16px; color: #fff; }
.hero-critical { background: linear-gradient(135deg, #E74C3C, #C0392B); }
.hero-warning { background: linear-gradient(135deg, #F39C12, #E67E22); }
.hero-info { background: linear-gradient(135deg, #3498DB, #2980B9); }

.hero-severity { margin-bottom: 8px; }
.hero-title { font-size: var(--font-xl); font-weight: 700; margin-bottom: 8px; }
.hero-desc { font-size: var(--font-md); line-height: 1.6; opacity: 0.95; }

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.info-item { display: flex; flex-direction: column; gap: 4px; }
.info-label { font-size: var(--font-xs); color: var(--text-hint); }
.info-value { font-size: var(--font-md); font-weight: 500; }

.handle-note { font-size: var(--font-md); line-height: 1.6; color: var(--text-secondary); }

.action-buttons { padding: 4px 0; }

.resolve-textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: var(--font-md);
  resize: vertical;
  background: var(--bg);
  margin-bottom: 10px;
}
.resolve-actions { display: flex; gap: 10px; justify-content: flex-end; }

.loading-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.loading-spinner {
  width: 36px; height: 36px;
  border: 3px solid var(--border);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
