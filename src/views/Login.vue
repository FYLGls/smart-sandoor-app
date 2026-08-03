<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const mode = ref<'login' | 'register'>('login')
const account = ref('property')
const password = ref('123456')
const phone = ref('')
const name = ref('')
const regPassword = ref('')
const errorMsg = ref('')
const loading = ref(false)

const quickAccounts = [
  { key: 'resident', label: '👤 居民', desc: '张先生', hint: 'resident / 123456' },
  { key: 'property', label: '🏢 物业', desc: '李主管', hint: 'property / 123456' },
  { key: 'admin', label: '🛡️ 管理', desc: '王管理员', hint: 'admin / 123456' },
]

function quickLogin(key: string) { account.value = key; password.value = '123456'; mode.value = 'login' }

async function handleLogin() {
  errorMsg.value = ''
  if (!account.value || !password.value) { errorMsg.value = '请输入账号和密码'; return }
  loading.value = true
  const ok = await authStore.login(account.value, password.value)
  loading.value = false
  if (!ok) { errorMsg.value = authStore.error || '登录失败'; return }

  if (authStore.userRole === 'property') router.push('/property/home')
  else if (authStore.userRole === 'admin') router.push('/gov/overview')
  else router.push('/home')
}

async function handleRegister() {
  errorMsg.value = ''
  if (!phone.value || !name.value || !regPassword.value) { errorMsg.value = '请填写所有字段'; return }
  if (phone.value.length < 11) { errorMsg.value = '请输入正确的手机号'; return }
  if (regPassword.value.length < 6) { errorMsg.value = '密码至少6位'; return }
  loading.value = true
  const ok = await authStore.register({ phone: phone.value, name: name.value, password: regPassword.value, role: 'resident' })
  loading.value = false
  if (!ok) { errorMsg.value = authStore.error || '注册失败'; return }
  router.push('/home')
}
</script>

<template>
  <div class="login-bg">
    <div class="login-card">
      <div class="login-header">
        <div class="login-icon">🏢</div>
        <h1>高层住宅智慧消防监测系统</h1>
        <p>Smart Fire Safety Monitoring System</p>
      </div>

      <!-- 登录/注册切换 -->
      <div class="mode-tabs">
        <div class="mode-tab" :class="{active:mode==='login'}" @click="mode='login'">🔑 登录</div>
        <div class="mode-tab" :class="{active:mode==='register'}" @click="mode='register'">📝 注册</div>
      </div>

      <!-- 登录模式 -->
      <template v-if="mode==='login'">
        <div class="quick-login">
          <div v-for="acc in quickAccounts" :key="acc.key" class="quick-card" :class="{active:account===acc.key}" @click="quickLogin(acc.key)">
            <div class="quick-label">{{ acc.label }}</div>
            <div class="quick-desc">{{ acc.hint }}</div>
          </div>
        </div>

        <div class="login-form">
          <div class="form-group">
            <label>账号（手机号或演示账号）</label>
            <input v-model="account" type="text" placeholder="property / resident / admin" @keyup.enter="handleLogin" />
          </div>
          <div class="form-group">
            <label>密码</label>
            <input v-model="password" type="password" placeholder="演示密码：123456" @keyup.enter="handleLogin" />
          </div>
          <div v-if="errorMsg" class="error-msg">❌ {{ errorMsg }}</div>
          <button class="login-btn" :class="{loading}" @click="handleLogin" :disabled="loading">
            {{ loading ? '登录中...' : '登录系统' }}
          </button>
        </div>
      </template>

      <!-- 注册模式 -->
      <template v-if="mode==='register'">
        <div class="login-form">
          <div class="form-group"><label>手机号</label><input v-model="phone" type="tel" placeholder="输入手机号" maxlength="11" /></div>
          <div class="form-group"><label>姓名</label><input v-model="name" type="text" placeholder="输入真实姓名" /></div>
          <div class="form-group"><label>密码（至少6位）</label><input v-model="regPassword" type="password" placeholder="设置登录密码" /></div>
          <div v-if="errorMsg" class="error-msg">❌ {{ errorMsg }}</div>
          <button class="login-btn" :class="{loading}" @click="handleRegister" :disabled="loading">
            {{ loading ? '注册中...' : '注册并登录' }}
          </button>
          <p class="text-hint font-sm text-center mt-8">注册后自动以居民身份登录</p>
        </div>
      </template>

      <div class="login-footer"><p>三端统一认证 · 数据加密传输 · 隐私安全有保障</p></div>
    </div>
  </div>
</template>

<style scoped>
.login-bg { min-height: 100vh; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%); display: flex; align-items: center; justify-content: center; padding: 20px; }
.login-card { width: 100%; max-width: 400px; background: #fff; border-radius: 16px; padding: 28px 24px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
.login-header { text-align: center; margin-bottom: 16px; }
.login-icon { font-size: 48px; margin-bottom: 8px; }
.login-header h1 { font-size: 18px; font-weight: 700; color: #1a1a2e; margin: 0; }
.login-header p { font-size: 11px; color: #999; margin: 4px 0 0; }

.mode-tabs { display: flex; margin-bottom: 14px; background: #f5f5f5; border-radius: 10px; overflow: hidden; }
.mode-tab { flex: 1; text-align: center; padding: 10px; font-size: 14px; cursor: pointer; transition: all 0.2s; font-weight: 500; color: #999; }
.mode-tab.active { background: var(--primary); color: #fff; }

.quick-login { display: flex; gap: 6px; margin-bottom: 14px; }
.quick-card { flex: 1; padding: 8px 4px; border-radius: 8px; text-align: center; cursor: pointer; border: 2px solid #eee; transition: all 0.2s; background: #fafafa; }
.quick-card.active { border-color: var(--primary); background: var(--primary-light); }
.quick-label { font-size: 12px; font-weight: 600; }
.quick-desc { font-size: 9px; color: #999; margin-top: 2px; }

.login-form { display: flex; flex-direction: column; gap: 10px; }
.form-group { display: flex; flex-direction: column; gap: 3px; }
.form-group label { font-size: 12px; color: var(--text-secondary); font-weight: 500; }
.form-group input { padding: 10px 12px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; background: #fafafa; }
.form-group input:focus { border-color: var(--primary); background: #fff; outline: none; }

.error-msg { padding: 8px 12px; background: #fff5f5; color: var(--primary); border-radius: 8px; font-size: 13px; }

.login-btn { padding: 12px; background: var(--primary); color: #fff; border: none; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
.login-btn:hover { background: #c0392b; }
.login-btn:active { transform: scale(0.98); }
.login-btn.loading { opacity: 0.6; pointer-events: none; }
.login-btn:disabled { opacity: 0.5; }

.login-footer { text-align: center; margin-top: 14px; padding-top: 10px; border-top: 1px solid #eee; }
.login-footer p { font-size: 10px; color: #bbb; margin: 0; }
</style>
