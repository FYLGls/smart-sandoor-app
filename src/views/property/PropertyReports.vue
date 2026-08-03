<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { fetchReports } from '@/utils/api'
import type { HazardReport } from '@/types'

const router = useRouter()
const reports = ref<HazardReport[]>([])
const loading = ref(true)
const tab = ref<'pending' | 'resolved'>('pending')

const filtered = computed(() => reports.value.filter((r: HazardReport) => {
  if (tab.value === 'pending') return r.status !== 'resolved'
  return r.status === 'resolved'
}))

const typeLabel = (t: string) => {
  const m: Record<string, string> = { door_not_closed: '🚪 防火门未关', obstacle: '📦 杂物堆积', ebike: '🛵 电动车入楼', smoke_smell: '💨 异常烟雾', cable_well: '🔌 电缆井问题', fire_extinguisher: '🧯 消防设施损坏', other: '⚠️ 其他' }
  return m[t] || t
}

function handleReport(rpt: HazardReport) {
  const note = prompt(`处理居民「${rpt.userName}」的上报\n${rpt.description}\n\n请输入处理回复：`)
  if (note) {
    rpt.status = 'resolved'
    rpt.handlerNote = note
  }
}

onMounted(async () => {
  try { reports.value = await fetchReports() } finally { loading.value = false }
})

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">居民上报处理</span>
    </div>

    <div class="tab-nav">
      <div class="tab-nav-item" :class="{ active: tab === 'pending' }" @click="tab = 'pending'">
        ⏳ 待处理 ({{ reports.filter(r => r.status !== 'resolved').length }})
      </div>
      <div class="tab-nav-item" :class="{ active: tab === 'resolved' }" @click="tab = 'resolved'">
        ✅ 已处理 ({{ reports.filter(r => r.status === 'resolved').length }})
      </div>
    </div>

    <div class="page-body no-tab" v-if="!loading">
      <div v-if="filtered.length === 0" class="empty-state">
        <span class="icon">📭</span><span class="text">暂无上报记录</span>
      </div>

      <div v-for="rpt in filtered" :key="rpt.id" class="card report-card" :class="{ 'report-pending': rpt.status === 'pending' }">
        <div class="report-head">
          <div class="flex gap-8">
            <span class="report-type">{{ typeLabel(rpt.type) }}</span>
            <span class="badge" :class="rpt.status === 'pending' ? 'badge-danger' : 'badge-gray'">
              {{ rpt.status === 'pending' ? '待处理' : '已解决' }}
            </span>
          </div>
        </div>
        <div class="report-user mt-8">
          👤 {{ rpt.userName }} · 🕐 {{ rpt.time }} · 📍 {{ rpt.location }}
        </div>
        <p class="report-desc mt-8">{{ rpt.description }}</p>

        <div v-if="rpt.handlerNote" class="handle-reply mt-8">
          <div class="reply-label">💬 物业回复：</div>
          <div>{{ rpt.handlerNote }}</div>
        </div>

        <button v-if="rpt.status === 'pending'" class="btn btn-primary btn-block mt-12" @click="handleReport(rpt)">
          📝 处理此上报
        </button>
      </div>
    </div>

    <div v-else class="loading-container"><div class="loading-spinner"></div></div>
  </div>
</template>

<style scoped>
.tab-nav {
  display: flex;
  margin: 0 12px 8px;
  background: #fff;
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}
.tab-nav-item {
  flex: 1; text-align: center; padding: 10px; font-size: var(--font-sm);
  cursor: pointer; color: var(--text-secondary); border-bottom: 2px solid transparent; transition: all 0.2s;
}
.tab-nav-item.active { color: var(--primary); border-bottom-color: var(--primary); font-weight: 600; }

.report-card { border-left: 3px solid #eee; }
.report-card.report-pending { border-left-color: var(--primary); }
.report-type { font-weight: 600; }
.report-user { font-size: var(--font-xs); color: var(--text-hint); }
.report-desc { font-size: var(--font-md); line-height: 1.6; }
.handle-reply { padding: 10px; background: var(--success-light); border-radius: var(--radius-sm); font-size: var(--font-sm); }
.reply-label { font-weight: 600; margin-bottom: 4px; }

.empty-state { display: flex; flex-direction: column; align-items: center; padding: 48px 24px; color: var(--text-hint); }
.empty-state .icon { font-size: 48px; margin-bottom: 12px; }

.loading-container { flex: 1; display: flex; align-items: center; justify-content: center; }
.loading-spinner { width: 36px; height: 36px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
