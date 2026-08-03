<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { fetchReports, likeReport, commentOnReport } from '@/utils/api'
import { useAuthStore } from '@/stores/auth'
import type { HazardReport } from '@/types'

const router = useRouter()
const authStore = useAuthStore()
const reports = ref<HazardReport[]>([])
const loading = ref(true)
const filterStatus = ref<'all' | 'pending' | 'resolved'>('all')
const expandedComments = ref<Set<string>>(new Set())
const newComments = ref<Record<string, string>>({})

const filtered = computed(() => {
  let list = reports.value
  if (filterStatus.value === 'pending') list = list.filter(r => r.status !== 'resolved')
  if (filterStatus.value === 'resolved') list = list.filter(r => r.status === 'resolved')
  return list.sort((a, b) => b.likes - a.likes)
})

const typeLabel = (t: string) => {
  const m: Record<string, string> = { door_not_closed: '🚪 防火门未关', obstacle: '📦 杂物堆积', ebike: '🛵 电动车入楼', smoke_smell: '💨 异常烟雾', cable_well: '🔌 电缆井问题', fire_extinguisher: '🧯 消防设施损坏', other: '⚠️ 其他' }
  return m[t] || t
}

const isProperty = computed(() => authStore.userRole === 'property' || authStore.userRole === 'admin')

async function handleLike(rpt: any) {
  try {
    const result = await likeReport(rpt.id)
    rpt.likes = result.likes
  } catch (e: any) { alert('点赞失败：' + e.message) }
}

function toggleComments(id: string) { const s = new Set(expandedComments.value); if (s.has(id)) s.delete(id); else s.add(id); expandedComments.value = s }

async function submitComment(rpt: any) {
  const content = newComments.value[rpt.id]?.trim()
  if (!content) return
  try {
    const result = await commentOnReport(rpt.id, content)
    if (result.warning) alert('⚠️ ' + result.warning)
    rpt.comments.push({
      id: result.id,
      displayName: authStore.isProperty ? authStore.userName : authStore.userName.slice(0,1) + '**',
      userName: authStore.userName,
      content: content,
      time: new Date().toLocaleTimeString('zh-CN', {hour:'2-digit',minute:'2-digit'}),
      isProperty: authStore.isProperty,
    })
    newComments.value[rpt.id] = ''
  } catch (e: any) { alert('评论失败：' + e.message) }
}

function goReport() { router.push('/report') }

onMounted(async () => {
  loading.value = true
  try { reports.value = await fetchReports() } finally { loading.value = false }
})
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="title">社区动态</span>
      <button class="btn btn-sm btn-primary" style="position:absolute;right:12px;font-size:11px" @click="goReport">+ 上报</button>
    </div>

    <!-- 筛选 + 说明 -->
    <div class="comm-bar">
      <div class="filter-row">
        <div class="fchip" :class="{active:filterStatus==='all'}" @click="filterStatus='all'">全部</div>
        <div class="fchip" :class="{active:filterStatus==='pending'}" @click="filterStatus='pending'">处理中</div>
        <div class="fchip" :class="{active:filterStatus==='resolved'}" @click="filterStatus='resolved'">已解决</div>
      </div>
      <div class="privacy-hint">
        🔒 邻居之间匿名展示 · 物业实名可见 · 你的身份安全有保障
      </div>
    </div>

    <div class="page-body no-tab" v-if="!loading">
      <div v-if="filtered.length === 0" class="empty-state">
        <span class="icon">📭</span><span class="text">暂无动态</span>
      </div>

      <!-- 动态卡片 -->
      <div v-for="rpt in filtered" :key="rpt.id" class="card feed-card">
        <!-- 头部：匿名用户信息 -->
        <div class="feed-head">
          <div class="feed-user">
            <div class="feed-avatar">{{ rpt.displayName.slice(0,1) }}</div>
            <div>
              <div class="feed-name">
                {{ isProperty ? rpt.userName : rpt.displayName }}
                <span v-if="isProperty" class="text-hint font-sm">({{ rpt.displayName }})</span>
              </div>
              <div class="feed-time">{{ rpt.time }}</div>
            </div>
          </div>
          <span class="badge" :class="rpt.status==='resolved'?'badge-success':rpt.status==='processing'?'badge-warning':'badge-danger'">
            {{ rpt.status==='resolved'?'✅ 已解决':rpt.status==='processing'?'🔄 处理中':'⏳ 待处理' }}
          </span>
        </div>

        <!-- 内容 -->
        <div class="feed-type mt-8">{{ typeLabel(rpt.type) }} · 📍 {{ rpt.location }}</div>
        <p class="feed-desc mt-8">{{ rpt.description }}</p>

        <!-- 物业回复 -->
        <div v-if="rpt.handlerNote" class="handler-reply mt-8">
          <div class="reply-label">💬 物业回复：</div>
          <div>{{ rpt.handlerNote }}</div>
        </div>

        <!-- 互动栏 -->
        <div class="feed-actions mt-12">
          <div class="action-btn" @click="handleLike(rpt)">
            ❤️ <span>{{ rpt.likes || 0 }}</span>
          </div>
          <div class="action-btn" @click="toggleComments(rpt.id)">
            💬 <span>{{ rpt.comments.length }}</span>
          </div>
        </div>

        <!-- 评论区 -->
        <div v-if="expandedComments.has(rpt.id)" class="comments-section mt-8">
          <div v-for="c in rpt.comments" :key="c.id" class="comment-item" :class="{prop:c.isProperty}">
            <div class="comment-head">
              <span class="comment-name" :class="{'prop-name':c.isProperty}">
                {{ isProperty ? c.userName : (c.isProperty ? c.userName : c.displayName) }}
              </span>
              <span v-if="c.isProperty" class="prop-badge">🏢 物业</span>
              <span class="comment-time">{{ c.time }}</span>
            </div>
            <p class="comment-content">{{ c.content }}</p>
          </div>

          <!-- 写评论 -->
          <div class="comment-input mt-8">
            <input
              v-model="newComments[rpt.id]"
              :placeholder="isProperty ? '以物业身份回复...' : '发表你的看法...'"
              @keyup.enter="submitComment(rpt)"
            />
            <button class="btn btn-sm btn-primary" @click="submitComment(rpt)">发送</button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="loading-container"><div class="loading-spinner"></div></div>
  </div>
</template>

<style scoped>
.comm-bar { padding: 0 12px 6px; }
.filter-row { display: flex; gap: 6px; margin-bottom: 4px; }
.fchip { padding: 5px 12px; border-radius: 14px; font-size: 12px; background: #fff; cursor: pointer; transition: all 0.2s; box-shadow: var(--shadow-sm); }
.fchip.active { background: var(--primary); color: #fff; }
.privacy-hint { font-size: 10px; color: var(--text-hint); text-align: center; padding: 6px; background: #f0fdf4; border-radius: 8px; margin-top: 4px; }

.feed-card { cursor: default; }
.feed-head { display: flex; justify-content: space-between; align-items: flex-start; }
.feed-user { display: flex; gap: 10px; align-items: center; }
.feed-avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px; }
.feed-name { font-size: 14px; font-weight: 600; }
.feed-time { font-size: 11px; color: var(--text-hint); }

.feed-type { font-size: 12px; color: var(--text-secondary); }
.feed-desc { font-size: 14px; line-height: 1.6; }

.handler-reply { padding: 10px; background: var(--success-light); border-radius: 8px; font-size: 13px; }
.reply-label { font-weight: 600; margin-bottom: 2px; color: var(--success); }

.feed-actions { display: flex; gap: 20px; border-top: 1px solid var(--divider); padding-top: 10px; }
.action-btn { display: flex; align-items: center; gap: 3px; cursor: pointer; font-size: 14px; padding: 4px 8px; border-radius: 6px; transition: all 0.15s; user-select: none; }
.action-btn:active { background: var(--bg); }
.action-btn.liked { color: var(--primary); }

.comments-section { border-top: 1px solid var(--divider); padding-top: 10px; }
.comment-item { padding: 8px 0; border-bottom: 1px solid #f5f5f5; }
.comment-item.prop { background: #f8fdf5; margin: 0 -8px; padding: 8px; border-radius: 6px; }
.comment-head { display: flex; align-items: center; gap: 6px; margin-bottom: 3px; }
.comment-name { font-size: 12px; font-weight: 600; }
.comment-name.prop-name { color: var(--success); }
.prop-badge { font-size: 10px; background: var(--success-light); color: var(--success); padding: 1px 6px; border-radius: 8px; }
.comment-time { font-size: 10px; color: var(--text-hint); }
.comment-content { font-size: 13px; line-height: 1.5; margin: 0; }

.comment-input { display: flex; gap: 6px; }
.comment-input input { flex: 1; padding: 8px 10px; border: 1px solid var(--border); border-radius: 16px; font-size: 13px; background: var(--bg); }
.comment-input input:focus { border-color: var(--secondary); outline: none; }

.loading-container { flex: 1; display: flex; align-items: center; justify-content: center; }
.loading-spinner { width: 36px; height: 36px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
