import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserRole } from '@/types'
import { apiLogin, apiRegister } from '@/utils/api'

export const useAuthStore = defineStore('auth', () => {
  const isLoggedIn = ref(false)
  const userId = ref(0)
  const userName = ref('')
  const userPhone = ref('')
  const userRole = ref<UserRole>('resident')
  const token = ref('')
  const loading = ref(false)
  const error = ref('')

  const isResident = computed(() => userRole.value === 'resident')
  const isProperty = computed(() => userRole.value === 'property')
  const isAdmin = computed(() => userRole.value === 'admin')

  async function login(account: string, password: string): Promise<boolean> {
    loading.value = true; error.value = ''
    try {
      const result = await apiLogin(account, password)
      userId.value = result.user.id
      userName.value = result.user.name
      userPhone.value = result.user.phone
      userRole.value = result.user.role as UserRole
      token.value = result.token
      isLoggedIn.value = true

      localStorage.setItem('auth', JSON.stringify({
        userId: userId.value, userName: userName.value,
        userPhone: userPhone.value, userRole: userRole.value, token: token.value,
      }))
      return true
    } catch (e: any) {
      error.value = e.message || '登录失败'
      return false
    } finally { loading.value = false }
  }

  async function register(data: { phone: string; name: string; password: string; role?: string }): Promise<boolean> {
    loading.value = true; error.value = ''
    try {
      const result = await apiRegister(data)
      userId.value = result.user.id
      userName.value = result.user.name
      userPhone.value = result.user.phone
      userRole.value = (result.user.role || 'resident') as UserRole
      token.value = result.token
      isLoggedIn.value = true

      localStorage.setItem('auth', JSON.stringify({
        userId: userId.value, userName: userName.value,
        userPhone: userPhone.value, userRole: userRole.value, token: token.value,
      }))
      return true
    } catch (e: any) {
      error.value = e.message || '注册失败'
      return false
    } finally { loading.value = false }
  }

  function logout() {
    isLoggedIn.value = false; userId.value = 0; userName.value = ''
    userPhone.value = ''; userRole.value = 'resident'; token.value = ''
    localStorage.removeItem('auth')
  }

  function restoreSession(): boolean {
    const saved = localStorage.getItem('auth')
    if (!saved) return false
    try {
      const data = JSON.parse(saved)
      if (!data.token) return false
      userId.value = data.userId; userName.value = data.userName
      userPhone.value = data.userPhone; userRole.value = data.userRole
      token.value = data.token; isLoggedIn.value = true
      return true
    } catch { return false }
  }

  return {
    isLoggedIn, userId, userName, userPhone, userRole, token, loading, error,
    isResident, isProperty, isAdmin,
    login, register, logout, restoreSession,
  }
})
