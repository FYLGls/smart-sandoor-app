import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, UserRole, QuizRecord } from '@/types'

export const useUserStore = defineStore('user', () => {
  const user = ref<User>({
    id: 'u001',
    name: '张先生',
    phone: '138****6789',
    role: 'resident',
    building: '1栋',
    unit: '2单元',
    floor: 12,
    avatar: '',
    reportCount: 5,
    creditScore: 92,
  })

  const quizRecords = ref<QuizRecord[]>([
    { date: '2026-07-10', score: 6, total: 8 },
    { date: '2026-07-05', score: 5, total: 8 },
    { date: '2026-06-28', score: 8, total: 8 },
  ])

  const isResident = computed(() => user.value.role === 'resident')
  const isProperty = computed(() => user.value.role === 'property')
  const isAdmin = computed(() => user.value.role === 'admin')

  const switchRole = (role: UserRole) => {
    user.value.role = role
    if (role === 'property') {
      user.value.name = '李主管'
      user.value.phone = '139****1234'
    } else if (role === 'admin') {
      user.value.name = '王管理员'
      user.value.phone = '136****5678'
    } else {
      user.value.name = '张先生'
      user.value.phone = '138****6789'
    }
  }

  const addQuizRecord = (score: number, total: number) => {
    quizRecords.value.unshift({
      date: new Date().toISOString().split('T')[0],
      score,
      total,
    })
    // 保留最近20条
    if (quizRecords.value.length > 20) {
      quizRecords.value = quizRecords.value.slice(0, 20)
    }
  }

  return {
    user, quizRecords,
    isResident, isProperty, isAdmin,
    switchRole, addQuizRecord,
  }
})
