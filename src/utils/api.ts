/**
 * API层 — 统一调用后端接口
 * 开发模式: Vite代理 /api → localhost:3000
 * 生产模式: Nginx代理 /api → 后端服务
 */

const BASE = '/api'

// 通用请求
async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('auth')
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...((options.headers as Record<string, string>) || {}) }
  if (token) {
    try { headers['Authorization'] = `Bearer ${JSON.parse(token).token}` } catch {}
  }

  const res = await fetch(BASE + url, { ...options, headers })
  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.error || `请求失败 (${res.status})`)
  }
  return data as T
}

// ==================== 认证 ====================
export async function apiLogin(account: string, password: string) {
  return request<{ token: string; user: any }>('/auth/login', {
    method: 'POST', body: JSON.stringify({ account, password }),
  })
}

export async function apiRegister(data: { phone: string; name: string; password: string; role?: string; building?: string; unit?: string; floor?: number }) {
  return request<{ token: string; user: any }>('/auth/register', {
    method: 'POST', body: JSON.stringify(data),
  })
}

export async function apiGetMe() {
  return request<any>('/auth/me')
}

// ==================== 告警 ====================
export async function fetchAlerts(filter?: { status?: string; severity?: string }) {
  const params = new URLSearchParams()
  if (filter?.status) params.set('status', filter.status)
  if (filter?.severity) params.set('severity', filter.severity)
  return request<any[]>('/alerts?' + params.toString())
}

export async function fetchAlertById(id: string) {
  const alerts = await fetchAlerts()
  return alerts.find((a: any) => a.id === id || a.id.toString() === id)
}

export async function resolveAlert(id: string, note: string) {
  return request<any>(`/alerts/${id}/resolve`, { method: 'PUT', body: JSON.stringify({ note }) })
}

// ==================== 三门设备 ====================
export async function fetchDoors(type?: string) {
  const params = type ? '?type=' + type : ''
  return request<any[]>('/doors' + params)
}

export async function fetchDoorsByType(type: string) {
  return fetchDoors(type)
}

export async function fetchDoorById(id: string) {
  return request<any>(`/doors/${id}`)
}

// ==================== 隐患上报 ====================
export async function fetchReports() {
  return request<any[]>('/reports')
}

export async function submitReport(data: { type: string; description: string; location: string }) {
  return request<any>('/reports', { method: 'POST', body: JSON.stringify(data) })
}

export async function likeReport(reportId: string) {
  return request<{ likes: number; liked: boolean }>(`/reports/${reportId}/like`, { method: 'POST' })
}

export async function commentOnReport(reportId: string, content: string) {
  return request<any>(`/reports/${reportId}/comments`, { method: 'POST', body: JSON.stringify({ content }) })
}

export async function flagComment(reportId: string, commentId: string) {
  return request<any>(`/reports/${reportId}/comments/${commentId}/flag`, { method: 'POST' })
}

// ==================== 统一设备管理 ====================
export async function fetchDevices(params?: Record<string,string>) {
  const qs = params ? '?' + new URLSearchParams(params).toString() : ''
  return request<any[]>('/devices' + qs)
}

export async function fetchDeviceById(id: number) {
  return request<any>(`/devices/${id}`)
}

export async function addDevice(data: any) {
  return request<any>('/devices', { method: 'POST', body: JSON.stringify(data) })
}

export async function testDeviceConnection(id: number) {
  return request<any>(`/devices/${id}/test`, { method: 'POST' })
}

export async function detectFromDevice(id: number) {
  return request<any>('/alerts/detect', { method: 'POST', body: JSON.stringify({ device_id: id }) })
}

// 统一告警接口
export async function createAlert(data: {
  device_id?: number; alert_type: string; severity?: string; description?: string
  location_desc?: string; building_id?: number; floor?: number; confidence?: number
  screenshot_url?: string; source_type?: string
}) {
  return request<any>('/alerts/create', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateAlertStatus(id: number, data: {
  status: string; assigned_to?: number; handle_note?: string; fix_images?: string[]; review_note?: string
}) {
  return request<any>(`/alerts/${id}/status`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function fetchAIInfo() {
  return request<any>('/ai/info')
}

// 兼容旧API
export async function fetchCameras() { return fetchDevices({ type: 'camera' }) }
export async function addCamera(data: any) { return addDevice({ ...data, device_type: 'camera' }) }
export async function checkCameraHealth(id: string) { return testDeviceConnection(parseInt(id)) }

// ==================== 值班表 ====================
export async function fetchDuty(date: string) {
  return request<any[]>(`/duty/${date}`)
}

export async function addDuty(data: { staffId: number; shift: string; task: string; date: string }) {
  return request<any>('/duty', { method: 'POST', body: JSON.stringify(data) })
}

// ==================== 图片上传 ====================
export async function uploadImage(file: File): Promise<string> {
  const token = localStorage.getItem('auth')
  const headers: Record<string, string> = {}
  if (token) {
    try { headers['Authorization'] = `Bearer ${JSON.parse(token).token}` } catch {}
  }
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch(BASE + '/upload', { method: 'POST', headers, body: formData })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || '上传失败')
  return data.url
}

// ==================== 仪表盘（后端暂未实现，使用mock） ====================
import { mockDashboardStats, mockKnowledge, mockQuizQuestions, mockDoors, mockHallways } from './mock'
import type { DashboardStats, KnowledgeArticle, QuizQuestion, DoorDevice, HallwayMonitor } from '@/types'

export async function fetchDashboardStats(): Promise<DashboardStats> {
  return JSON.parse(JSON.stringify(mockDashboardStats))
}

// ==================== 消防知识（后端暂未实现） ====================
export async function fetchKnowledgeList(): Promise<KnowledgeArticle[]> {
  return JSON.parse(JSON.stringify(mockKnowledge))
}

export async function fetchKnowledgeById(id: string): Promise<KnowledgeArticle | undefined> {
  return mockKnowledge.find(k => k.id === id)
}

export async function fetchFireNews(): Promise<KnowledgeArticle[]> {
  const { mockFireNews } = await import('./mock')
  return JSON.parse(JSON.stringify(mockFireNews))
}

export async function fetchQuizQuestions(): Promise<QuizQuestion[]> {
  return JSON.parse(JSON.stringify(mockQuizQuestions))
}

// ==================== 楼道监测 ====================
export async function fetchHallways(): Promise<HallwayMonitor[]> {
  return JSON.parse(JSON.stringify(mockHallways))
}

// ==================== 模拟AI检测（演示用） ====================
export interface AIDetectionResult {
  hasFire: boolean; hasSmoke: boolean; hasEbike: boolean; hasObstacle: boolean
  confidence: number; description: string
}

export async function simulateAIDetection(_imageBase64: string): Promise<AIDetectionResult> {
  const results: AIDetectionResult[] = [
    { hasFire: false, hasSmoke: false, hasEbike: false, hasObstacle: true, confidence: 0.92, description: '检测到楼道杂物堆积，请及时清理' },
    { hasFire: false, hasSmoke: false, hasEbike: true, hasObstacle: false, confidence: 0.88, description: '检测到电动车进入楼道，存在严重安全隐患' },
    { hasFire: false, hasSmoke: true, hasEbike: false, hasObstacle: false, confidence: 0.75, description: '检测到异常烟雾，建议立即排查' },
  ]
  return results[Math.floor(Math.random() * results.length)]
}
