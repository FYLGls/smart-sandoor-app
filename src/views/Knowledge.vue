<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { fetchKnowledgeList, fetchFireNews } from '@/utils/api'
import type { KnowledgeArticle } from '@/types'

const router = useRouter()
const articles = ref<KnowledgeArticle[]>([])
const fireNews = ref<KnowledgeArticle[]>([])
const loading = ref(true)
const activeCategory = ref<string>('all')

const categories = [
  { key: 'all', label: '全部', icon: '📋' },
  { key: 'hot', label: '热点', icon: '🔥' },
  { key: 'policy', label: '政策法规', icon: '📜' },
  { key: 'case', label: '火灾案例', icon: '🔥' },
  { key: 'guide', label: '安全指南', icon: '📖' },
  { key: 'tech', label: '技术前沿', icon: '🔬' },
]

const filteredArticles = computed(() => {
  if (activeCategory.value === 'hot') return fireNews.value
  if (activeCategory.value === 'all') return [...fireNews.value, ...articles.value].sort((a, b) => new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime())
  return articles.value.filter(a => a.category === activeCategory.value)
})

const isNew = (pubTime: string) => {
  const days = Math.floor((Date.now() - new Date(pubTime).getTime()) / 86400000)
  return days <= 3
}

function goDetail(id: string) { router.push(`/knowledge/${id}`) }
function goQuiz() { router.push('/quiz') }
function switchCat(key: string) { activeCategory.value = key }

const categoryLabel: Record<string, string> = { policy: '政策法规', case: '火灾案例', guide: '安全指南', tech: '技术前沿' }

onMounted(async () => {
  loading.value = true
  try {
    const [list, news] = await Promise.all([fetchKnowledgeList(), fetchFireNews()])
    articles.value = list; fireNews.value = news
  } finally { loading.value = false }
})
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="title">消防知识</span>
    </div>

    <!-- 答题入口 -->
    <div class="quiz-entry card" @click="goQuiz">
      <div class="quiz-entry-left">
        <span class="quiz-icon">🏆</span>
        <div>
          <div class="quiz-title">消防知识答题</div>
          <div class="quiz-sub">测测你的消防意识能得多少分</div>
        </div>
      </div>
      <span class="quiz-arrow">›</span>
    </div>

    <!-- 热点新闻快报 -->
    <div v-if="fireNews.length > 0" class="hot-news-bar" @click="activeCategory='hot'">
      <div class="hot-label">🔥 实时热点</div>
      <div class="hot-ticker">
        <span v-for="n in fireNews.slice(0,3)" :key="n.id" class="hot-item">{{ n.title }} · {{ n.publishTime }}</span>
      </div>
    </div>

    <!-- 分类筛选 -->
    <div class="cat-row">
      <div
        v-for="cat in categories" :key="cat.key"
        class="cat-chip" :class="{ active: activeCategory === cat.key }"
        @click="switchCat(cat.key)"
      >
        <span>{{ cat.icon }}</span>
        <span>{{ cat.label }}</span>
      </div>
    </div>

    <div class="page-body no-tab" v-if="!loading">
      <div v-if="filteredArticles.length === 0" class="empty-state">
        <span class="icon">📚</span>
        <span class="text">暂无相关内容</span>
      </div>

      <div
        v-for="article in filteredArticles" :key="article.id"
        class="article-card card"
        @click="goDetail(article.id)"
      >
        <div class="article-tag">
          <span class="badge" :class="
            article.category === 'policy' ? 'badge-info' :
            article.category === 'case' ? 'badge-danger' :
            article.category === 'guide' ? 'badge-success' : 'badge-warning'
          ">{{ categoryLabel[article.category] }}</span>
        </div>
        <h3 class="article-title"><span v-if="isNew(article.publishTime)" class="new-tag">NEW</span> {{ article.title }}</h3>
        <p class="article-summary ellipsis-2">{{ article.summary }}</p>
        <div class="article-meta">
          <span>🕐 {{ article.publishTime }}</span>
          <span>👁️ {{ article.readCount }}</span>
          <span>❤️ {{ article.likeCount }}</span>
        </div>
      </div>
    </div>

    <div v-else class="loading-container">
      <div class="loading-spinner"></div>
    </div>
  </div>
</template>

<style scoped>
.quiz-entry {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #E74C3C, #F39C12);
  color: #fff;
  cursor: pointer;
  transition: transform 0.15s;
}
.quiz-entry:active { transform: scale(0.98); }
.quiz-entry-left { display: flex; align-items: center; gap: 12px; }
.quiz-icon { font-size: 36px; }
.quiz-title { font-size: var(--font-lg); font-weight: 700; }
.quiz-sub { font-size: var(--font-sm); opacity: 0.85; margin-top: 2px; }
.quiz-arrow { font-size: 24px; opacity: 0.7; }

.cat-row {
  display: flex;
  gap: 8px;
  padding: 0 12px 10px;
  overflow-x: auto;
}
.cat-row::-webkit-scrollbar { height: 0; }
.cat-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 14px;
  border-radius: 16px;
  font-size: var(--font-sm);
  background: var(--bg-white);
  color: var(--text-secondary);
  cursor: pointer;
  white-space: nowrap;
  box-shadow: var(--shadow-sm);
  flex-shrink: 0;
  transition: all 0.2s;
}
.cat-chip.active { background: var(--secondary); color: #fff; }

.article-card { cursor: pointer; transition: transform 0.15s; }
.article-card:active { transform: scale(0.98); }
.article-tag { margin-bottom: 8px; }
.article-title { font-size: var(--font-lg); font-weight: 600; margin-bottom: 6px; line-height: 1.4; }
.article-summary { font-size: var(--font-sm); color: var(--text-secondary); line-height: 1.6; margin-bottom: 8px; }
.article-meta { display: flex; gap: 14px; font-size: var(--font-xs); color: var(--text-hint); }

.loading-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.hot-news-bar { display: flex; gap: 10px; align-items: center; padding: 10px 12px; margin: 0 12px 8px; background: linear-gradient(135deg,#fff5f5,#fef5e7); border-radius: var(--radius); cursor: pointer; overflow: hidden; border-left: 4px solid var(--primary); }
.hot-label { font-weight: 700; font-size: 13px; color: var(--primary); white-space: nowrap; flex-shrink: 0; }
.hot-ticker { overflow: hidden; flex: 1; }
.hot-item { display: block; font-size: 11px; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.new-tag { display: inline-block; padding: 1px 5px; background: var(--primary); color: #fff; font-size: 9px; border-radius: 3px; font-weight: 700; margin-right: 4px; vertical-align: middle; animation: newPulse 2s infinite; }
@keyframes newPulse { 0%,100%{opacity:1} 50%{opacity:0.6} }

.loading-spinner {
  width: 36px; height: 36px;
  border: 3px solid var(--border);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
