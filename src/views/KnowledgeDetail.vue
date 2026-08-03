<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchKnowledgeById } from '@/utils/api'
import type { KnowledgeArticle } from '@/types'

const route = useRoute()
const router = useRouter()
const article = ref<KnowledgeArticle | null>(null)
const loading = ref(true)

const categoryLabel: Record<string, string> = { policy: '政策法规', case: '火灾案例', guide: '安全指南', tech: '技术前沿' }

onMounted(async () => {
  const id = route.params.id as string
  try { article.value = await fetchKnowledgeById(id) || null } finally { loading.value = false }
})

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">知识详情</span>
    </div>

    <div class="page-body no-tab" v-if="!loading && article">
      <div class="card">
        <div class="detail-tag mb-8">
          <span class="badge" :class="
            article.category === 'policy' ? 'badge-info' :
            article.category === 'case' ? 'badge-danger' :
            article.category === 'guide' ? 'badge-success' : 'badge-warning'
          ">{{ categoryLabel[article.category] }}</span>
        </div>
        <h1 class="detail-title">{{ article.title }}</h1>
        <div class="detail-meta">
          <span>🕐 {{ article.publishTime }}</span>
          <span>👁️ {{ article.readCount }} 阅读</span>
          <span>❤️ {{ article.likeCount }} 点赞</span>
        </div>
        <div class="divider"></div>
        <div class="detail-content" v-html="article.content.replace(/\n/g, '<br/>')"></div>
      </div>
    </div>

    <div v-else class="loading-container">
      <div class="loading-spinner"></div>
    </div>
  </div>
</template>

<style scoped>
.detail-title { font-size: var(--font-xxl); font-weight: 700; line-height: 1.4; margin-bottom: 8px; }
.detail-meta { display: flex; gap: 14px; font-size: var(--font-xs); color: var(--text-hint); }
.detail-content { font-size: var(--font-md); line-height: 1.9; color: var(--text-primary); white-space: pre-wrap; }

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
