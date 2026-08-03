import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { DoorDevice, DoorType } from '@/types'
import { fetchDoors, fetchDoorsByType } from '@/utils/api'

export const useDoorStore = defineStore('door', () => {
  const doors = ref<DoorDevice[]>([])
  const loading = ref(false)
  const selectedType = ref<DoorType | 'all'>('all')

  const fireDoors = computed(() => doors.value.filter(d => d.type === 'fire_door'))
  const unitDoors = computed(() => doors.value.filter(d => d.type === 'unit_door'))
  const garageDoors = computed(() => doors.value.filter(d => d.type === 'garage_door'))

  const normalDoors = computed(() => doors.value.filter(d => d.status === 'normal'))
  const abnormalDoors = computed(() => doors.value.filter(d => d.status === 'abnormal'))
  const offlineDoors = computed(() => doors.value.filter(d => d.status === 'offline'))

  const filteredDoors = computed(() => {
    if (selectedType.value === 'all') return doors.value
    return doors.value.filter(d => d.type === selectedType.value)
  })

  const doorTypeLabel = (type: DoorType): string => {
    const labels: Record<DoorType, string> = {
      fire_door: '防火门',
      unit_door: '单元门',
      garage_door: '地库门',
    }
    return labels[type]
  }

  const doorStatusLabel = (status: string): string => {
    const labels: Record<string, string> = {
      normal: '正常',
      abnormal: '异常',
      offline: '离线',
    }
    return labels[status] || status
  }

  const doorStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      normal: '#27AE60',
      abnormal: '#E74C3C',
      offline: '#95A5A6',
    }
    return colors[status] || '#95A5A6'
  }

  const loadDoors = async () => {
    loading.value = true
    try {
      doors.value = await fetchDoors()
    } finally {
      loading.value = false
    }
  }

  const loadDoorsByType = async (type: DoorType) => {
    loading.value = true
    try {
      doors.value = await fetchDoorsByType(type)
    } finally {
      loading.value = false
    }
  }

  return {
    doors, loading, selectedType,
    fireDoors, unitDoors, garageDoors,
    normalDoors, abnormalDoors, offlineDoors, filteredDoors,
    doorTypeLabel, doorStatusLabel, doorStatusColor,
    loadDoors, loadDoorsByType,
  }
})
