import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Alert, AlertStatus, AlertSeverity } from '@/types'
import { fetchAlerts, resolveAlert as apiResolveAlert } from '@/utils/api'

export const useAlertStore = defineStore('alert', () => {
  const alerts = ref<Alert[]>([])
  const loading = ref(false)
  const statusFilter = ref<AlertStatus | 'all'>('all')
  const severityFilter = ref<AlertSeverity | 'all'>('all')

  const pendingAlerts = computed(() => alerts.value.filter(a => a.status === 'pending'))
  const processingAlerts = computed(() => alerts.value.filter(a => a.status === 'processing'))
  const resolvedAlerts = computed(() => alerts.value.filter(a => a.status === 'resolved'))

  const criticalAlerts = computed(() => alerts.value.filter(a => a.severity === 'critical'))

  const filteredAlerts = computed(() => {
    let result = alerts.value
    if (statusFilter.value !== 'all') {
      result = result.filter(a => a.status === statusFilter.value)
    }
    if (severityFilter.value !== 'all') {
      result = result.filter(a => a.severity === severityFilter.value)
    }
    return result.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
  })

  const severityLabel = (s: AlertSeverity): string => {
    const labels: Record<AlertSeverity, string> = { critical: '严重', warning: '警告', info: '提示' }
    return labels[s]
  }

  const severityColor = (s: AlertSeverity): string => {
    const colors: Record<AlertSeverity, string> = { critical: '#E74C3C', warning: '#F39C12', info: '#3498DB' }
    return colors[s]
  }

  const typeLabel = (t: string): string => {
    const labels: Record<string, string> = {
      fire: '火情', smoke: '烟雾', door_open: '门未关闭', obstacle: '杂物堆积',
      ebike: '电动车', cable_well: '电缆井', temperature: '温度异常', battery_low: '电量低', other: '其他',
    }
    return labels[t] || t
  }

  const statusLabel = (s: AlertStatus): string => {
    const labels: Record<AlertStatus, string> = { pending: '待处理', processing: '处理中', resolved: '已解决' }
    return labels[s]
  }

  const loadAlerts = async () => {
    loading.value = true
    try {
      alerts.value = await fetchAlerts()
    } finally {
      loading.value = false
    }
  }

  const resolveAlert = async (id: string, note: string) => {
    const success = await apiResolveAlert(id, note)
    if (success) {
      const alert = alerts.value.find(a => a.id === id)
      if (alert) {
        alert.status = 'resolved'
        alert.handleNote = note
        alert.handleTime = new Date().toISOString()
      }
    }
    return success
  }

  return {
    alerts, loading, statusFilter, severityFilter,
    pendingAlerts, processingAlerts, resolvedAlerts, criticalAlerts, filteredAlerts,
    severityLabel, severityColor, typeLabel, statusLabel,
    loadAlerts, resolveAlert,
  }
})
