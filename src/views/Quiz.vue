<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { fetchQuizQuestions } from '@/utils/api'
import { useUserStore } from '@/stores/user'
import type { QuizQuestion } from '@/types'

const router = useRouter()
const userStore = useUserStore()
const questions = ref<QuizQuestion[]>([])
const loading = ref(true)
const currentIndex = ref(0)
const selectedAnswer = ref<number | null>(null)
const answered = ref(false)
const answers = ref<number[]>([])
const quizFinished = ref(false)

const currentQuestion = computed(() => questions.value[currentIndex.value])
const totalQuestions = computed(() => questions.value.length)
const progress = computed(() => ((currentIndex.value + (answered.value ? 1 : 0)) / totalQuestions.value) * 100)

const correctCount = computed(() => {
  let count = 0
  answers.value.forEach((ans, idx) => {
    if (ans === questions.value[idx].correctIndex) count++
  })
  return count
})

const scoreText = computed(() => {
  const rate = correctCount.value / totalQuestions.value
  if (rate >= 0.9) return '🏆 消防达人！'
  if (rate >= 0.7) return '👍 安全意识良好'
  if (rate >= 0.5) return '📚 还需加强学习'
  return '⚠️ 消防安全知识薄弱，请认真学习'
})

function selectAnswer(index: number) {
  if (answered.value) return
  selectedAnswer.value = index
  answered.value = true
  answers.value.push(index)
}

function nextQuestion() {
  if (currentIndex.value < totalQuestions.value - 1) {
    currentIndex.value++
    selectedAnswer.value = null
    answered.value = false
  } else {
    quizFinished.value = true
    userStore.addQuizRecord(correctCount.value, totalQuestions.value)
  }
}

function restart() {
  currentIndex.value = 0
  selectedAnswer.value = null
  answered.value = false
  answers.value = []
  quizFinished.value = false
}

function goBack() { router.back() }

onMounted(async () => {
  try { questions.value = await fetchQuizQuestions() } finally { loading.value = false }
})
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">消防知识答题</span>
    </div>

    <div class="page-body no-tab" v-if="!loading">
      <!-- 结果页 -->
      <div v-if="quizFinished" class="card result-card">
        <div class="result-icon">{{ correctCount / totalQuestions >= 0.7 ? '🎉' : '📚' }}</div>
        <div class="result-score">{{ correctCount }} / {{ totalQuestions }}</div>
        <div class="result-text">{{ scoreText }}</div>
        <div class="result-bar">
          <div class="result-fill" :style="{ width: (correctCount / totalQuestions * 100) + '%' }"></div>
        </div>
        <button class="btn btn-primary btn-block mt-16" @click="restart">🔄 再来一次</button>
        <button class="btn btn-outline btn-block mt-8" @click="goBack">返回知识页</button>
      </div>

      <!-- 答题页 -->
      <template v-else-if="currentQuestion">
        <!-- 进度条 -->
        <div class="quiz-progress card">
          <div class="progress-info flex-between">
            <span>第 {{ currentIndex + 1 }} / {{ totalQuestions }} 题</span>
            <span>{{ Math.round(progress) }}%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: progress + '%' }"></div>
          </div>
        </div>

        <!-- 题目 -->
        <div class="card">
          <div class="question-number">Q{{ currentIndex + 1 }}</div>
          <h3 class="question-text">{{ currentQuestion.question }}</h3>

          <div class="options-list">
            <div
              v-for="(opt, idx) in currentQuestion.options" :key="idx"
              class="option-item"
              :class="{
                'selected': selectedAnswer === idx,
                'correct': answered && idx === currentQuestion.correctIndex,
                'wrong': answered && selectedAnswer === idx && idx !== currentQuestion.correctIndex,
                'disabled': answered
              }"
              @click="selectAnswer(idx)"
            >
              <span class="option-letter">{{ String.fromCharCode(65 + idx) }}</span>
              <span class="option-text">{{ opt }}</span>
              <span v-if="answered && idx === currentQuestion.correctIndex" class="option-mark">✓</span>
              <span v-if="answered && selectedAnswer === idx && idx !== currentQuestion.correctIndex" class="option-mark wrong-mark">✗</span>
            </div>
          </div>

          <!-- 解析 -->
          <div v-if="answered" class="explanation">
            <div class="explanation-header">
              <span>{{ selectedAnswer === currentQuestion.correctIndex ? '✅ 回答正确！' : '❌ 回答错误' }}</span>
            </div>
            <p>{{ currentQuestion.explanation }}</p>
          </div>

          <button v-if="answered" class="btn btn-primary btn-block mt-16" @click="nextQuestion">
            {{ currentIndex < totalQuestions - 1 ? '下一题 ›' : '查看结果 📊' }}
          </button>
        </div>
      </template>
    </div>

    <div v-else class="loading-container">
      <div class="loading-spinner"></div>
    </div>
  </div>
</template>

<style scoped>
.quiz-progress { margin-bottom: 4px; }
.progress-info { margin-bottom: 8px; font-size: var(--font-sm); color: var(--text-secondary); }
.progress-bar {
  height: 6px;
  background: var(--bg);
  border-radius: 3px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary), var(--warning));
  border-radius: 3px;
  transition: width 0.3s;
}

.question-number {
  display: inline-block;
  background: var(--primary);
  color: #fff;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: var(--font-sm);
  font-weight: 700;
  margin-bottom: 10px;
}
.question-text {
  font-size: var(--font-lg);
  font-weight: 600;
  line-height: 1.5;
  margin-bottom: 16px;
}

.options-list { display: flex; flex-direction: column; gap: 10px; }
.option-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border-radius: var(--radius);
  background: var(--bg);
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
  position: relative;
}
.option-item:active { transform: scale(0.98); }
.option-item.selected { border-color: var(--secondary); background: var(--secondary-light); }
.option-item.correct { border-color: var(--success); background: var(--success-light); }
.option-item.wrong { border-color: var(--primary); background: var(--primary-light); }
.option-item.disabled { pointer-events: none; }

.option-letter {
  width: 28px; height: 28px;
  border-radius: 50%;
  background: var(--bg-white);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: var(--font-sm);
  flex-shrink: 0;
  border: 1px solid var(--border);
}
.option-text { flex: 1; font-size: var(--font-md); }
.option-mark { font-size: 18px; font-weight: 700; color: var(--success); flex-shrink: 0; }
.option-mark.wrong-mark { color: var(--primary); }

.explanation {
  margin-top: 14px;
  padding: 12px;
  background: var(--bg);
  border-radius: var(--radius-sm);
}
.explanation-header { font-size: var(--font-md); font-weight: 600; margin-bottom: 6px; }
.explanation p { font-size: var(--font-sm); color: var(--text-secondary); line-height: 1.6; }

/* 结果页 */
.result-card { text-align: center; padding: 32px 16px; }
.result-icon { font-size: 56px; margin-bottom: 12px; }
.result-score { font-size: 48px; font-weight: 700; color: var(--primary); margin-bottom: 8px; }
.result-text { font-size: var(--font-lg); color: var(--text-secondary); margin-bottom: 16px; }
.result-bar {
  height: 10px;
  background: var(--bg);
  border-radius: 5px;
  overflow: hidden;
  margin: 0 24px;
}
.result-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--success), var(--primary));
  border-radius: 5px;
  transition: width 0.5s ease;
}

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
