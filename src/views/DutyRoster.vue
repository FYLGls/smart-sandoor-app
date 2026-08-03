<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const isProperty = computed(() => authStore.userRole === 'property' || authStore.userRole === 'admin')
const editMode = ref(false)

// 日期导航
const weekOffset = ref(0)
const today = new Date()
const weekStart = computed(() => {
  const d = new Date(today); d.setDate(d.getDate() - d.getDay() + 1 + weekOffset.value * 7); return d
})
const weekDays = computed(() => {
  const days = []; for (let i = 0; i < 7; i++) { const d = new Date(weekStart.value); d.setDate(d.getDate() + i); days.push(d) }; return days
})
const formatDate = (d: Date) => `${d.getMonth()+1}/${d.getDate()}`
const isToday = (d: Date) => d.toDateString() === today.toDateString()
const weekLabel = computed(() => {
  const s = weekStart.value; const e = new Date(s); e.setDate(e.getDate() + 6)
  return `${s.getMonth()+1}月${s.getDate()}日 - ${e.getMonth()+1}月${e.getDate()}日`
})

// 值班人员库
interface Staff { id: string; name: string; role: string; phone: string; avatar: string; area: string }
const staffList = ref<Staff[]>([
  { id: 's1', name: '李建国', role: '物业主管', phone: '139****1234', avatar: '李', area: '全小区' },
  { id: 's2', name: '张德发', role: '工程维修', phone: '139****5678', avatar: '张', area: '1栋/3栋' },
  { id: 's3', name: '王保安', role: '安保巡逻', phone: '139****9012', avatar: '王', area: '2栋/地库' },
  { id: 's4', name: '赵清洁', role: '环境保洁', phone: '139****3456', avatar: '赵', area: '1栋/2栋' },
  { id: 's5', name: '陈电工', role: '电气维护', phone: '139****7890', avatar: '陈', area: '全小区' },
])

// 值班表
interface DutySlot { staffId: string; shift: 'morning' | 'afternoon' | 'night'; task: string }
const dutySchedule = ref<Record<string, DutySlot[]>>({
  [new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay() + 1).toDateString()]: [
    { staffId: 's1', shift: 'morning', task: '全小区巡查+消防设施检查' },
    { staffId: 's2', shift: 'morning', task: '1栋防火门闭门器检修+3栋8F灭火器更换复核' },
    { staffId: 's3', shift: 'afternoon', task: '晚高峰电动车入楼管控+地库巡逻' },
  ],
  [new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay() + 2).toDateString()]: [
    { staffId: 's1', shift: 'morning', task: '工单复核+居民上报回复' },
    { staffId: 's4', shift: 'morning', task: '1栋10F楼道杂物清理+全楼消防通道检查' },
    { staffId: 's5', shift: 'afternoon', task: '电缆井防火封堵复查（2栋）+配电房巡检' },
  ],
  [today.toDateString()]: [
    { staffId: 's1', shift: 'morning', task: '全小区巡查+今日工单分派' },
    { staffId: 's3', shift: 'morning', task: '消防通道占用排查+电动车停放检查' },
    { staffId: 's2', shift: 'afternoon', task: '3栋15F防火门闭门器更换（WO-001）' },
    { staffId: 's5', shift: 'afternoon', task: '消防栓水压测试（全小区）' },
    { staffId: 's3', shift: 'night', task: '夜间安保巡逻+地库充电桩巡查' },
  ],
})

function getStaff(id: string) { return staffList.value.find(s => s.id === id) }
function getShifts(date: Date): DutySlot[] { return dutySchedule.value[date.toDateString()] || [] }
function getShiftLabel(s: string) { const m: Record<string,string> = { morning:'☀️ 早班(8-16)', afternoon:'🌤️ 中班(14-22)', night:'🌙 晚班(22-8)' }; return m[s]||s }

// 物业联系方式
const propertyContact = { phone: '010-8888-9999', address: '阳光花园小区物业服务中心（1栋1层）', hours: '24小时值班' }

// 编辑相关
const editingDate = ref<string>('')
const editSlot = ref<DutySlot>({ staffId: '', shift: 'morning', task: '' })
function startEdit(date: Date) { editingDate.value = date.toDateString(); editSlot.value = { staffId: staffList.value[0].id, shift: 'morning', task: '' } }
function saveSlot() {
  if (!editSlot.value.staffId) return
  const key = editingDate.value
  if (!dutySchedule.value[key]) dutySchedule.value[key] = []
  dutySchedule.value[key].push({ ...editSlot.value })
  editingDate.value = ''
}
function removeSlot(date: Date, idx: number) { const key = date.toDateString(); if (dutySchedule.value[key]) dutySchedule.value[key].splice(idx, 1) }

function copyPhone(phone: string) {
  const cleaned = phone.replace(/\*/g, '')
  navigator.clipboard?.writeText(cleaned).catch(() => {
    const input = document.createElement('input'); input.value = cleaned; document.body.appendChild(input); input.select(); document.execCommand('copy'); document.body.removeChild(input)
  })
}

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">值班管理</span>
      <button v-if="isProperty" class="btn btn-sm" :class="editMode?'btn-primary':'btn-outline'" style="position:absolute;right:12px;font-size:11px" @click="editMode=!editMode">{{ editMode?'完成':'✏️ 编辑' }}</button>
    </div>

    <div class="page-body no-tab">
      <!-- 物业联系方式卡片（所有人可见） -->
      <div class="card contact-card">
        <div class="flex gap-10">
          <div class="contact-icon">📞</div>
          <div>
            <strong style="font-size:15px">物业服务中心</strong>
            <div class="contact-phone mt-4" @click="copyPhone(propertyContact.phone)">☎️ {{ propertyContact.phone }}</div>
            <div class="text-hint font-sm mt-2">📍 {{ propertyContact.address }}</div>
            <div class="text-hint font-sm">🕐 {{ propertyContact.hours }}</div>
          </div>
        </div>
      </div>

      <!-- 今日值班（重点突出） -->
      <div class="card today-card">
        <div class="card-title">📋 今日值班（{{ formatDate(today) }}）</div>
        <div v-if="getShifts(today).length === 0" class="text-hint font-sm text-center" style="padding:12px">今日暂无排班记录</div>
        <div v-for="(slot, idx) in getShifts(today)" :key="idx" class="today-slot">
          <div class="slot-shift">{{ getShiftLabel(slot.shift) }}</div>
          <div class="slot-person" v-if="getStaff(slot.staffId)">
            <span class="slot-avatar">{{ getStaff(slot.staffId)!.avatar }}</span>
            <div>
              <strong>{{ getStaff(slot.staffId)!.name }}</strong>
              <span class="badge badge-info ml-4">{{ getStaff(slot.staffId)!.role }}</span>
            </div>
            <div class="slot-phone ml-auto" @click="copyPhone(getStaff(slot.staffId)!.phone)">
              📱 {{ getStaff(slot.staffId)!.phone }}
            </div>
          </div>
          <div class="slot-task mt-4">📝 {{ slot.task }}</div>
          <button v-if="isProperty && editMode" class="btn btn-sm btn-outline mt-4" @click="removeSlot(today, idx)" style="color:var(--primary);border-color:var(--primary)">删除</button>
        </div>
        <button v-if="isProperty && editMode" class="btn btn-sm btn-primary mt-8" @click="startEdit(today)">+ 添加值班</button>
      </div>

      <!-- 本周值班表 -->
      <div class="card">
        <div class="flex-between mb-8">
          <span class="card-title" style="margin-bottom:0">📅 本周值班表</span>
          <div class="flex gap-8">
            <button class="btn btn-sm btn-outline" @click="weekOffset--" :disabled="weekOffset <= -4">←</button>
            <span class="font-sm" style="line-height:30px">{{ weekLabel }}</span>
            <button class="btn btn-sm btn-outline" @click="weekOffset++" :disabled="weekOffset >= 4">→</button>
          </div>
        </div>

        <div class="week-grid">
          <div v-for="d in weekDays" :key="d.toDateString()" class="week-day" :class="{ today: isToday(d), empty: getShifts(d).length === 0 }">
            <div class="day-header">
              <span class="day-name">{{ ['一','二','三','四','五','六','日'][d.getDay()===0?6:d.getDay()-1] }}</span>
              <span class="day-date" :class="{ 'today-badge': isToday(d) }">{{ formatDate(d) }}</span>
            </div>
            <div class="day-slots">
              <div v-if="getShifts(d).length === 0" class="day-empty">—</div>
              <div v-for="(slot, idx) in getShifts(d)" :key="idx" class="day-slot" @click="isProperty && (copyPhone(getStaff(slot.staffId)?.phone||''))">
                <div class="ds-name">{{ getStaff(slot.staffId)?.name || '未知' }}</div>
                <div class="ds-task">{{ slot.task.length > 12 ? slot.task.slice(0,12)+'...' : slot.task }}</div>
              </div>
            </div>
            <button v-if="isProperty && editMode" class="btn btn-sm btn-outline mt-4" style="font-size:10px;padding:2px 6px" @click="startEdit(d)">+</button>
          </div>
        </div>
      </div>

      <!-- 编辑弹窗 -->
      <div v-if="editingDate" class="edit-overlay" @click.self="editingDate=''">
        <div class="edit-card">
          <h4>添加值班 · {{ editingDate }}</h4>
          <div class="form-group"><label>值班人员</label>
            <select v-model="editSlot.staffId" class="fi">
              <option v-for="s in staffList" :key="s.id" :value="s.id">{{ s.name }} - {{ s.role }}</option>
            </select>
          </div>
          <div class="form-group"><label>班次</label>
            <select v-model="editSlot.shift" class="fi">
              <option value="morning">☀️ 早班 (8:00-16:00)</option>
              <option value="afternoon">🌤️ 中班 (14:00-22:00)</option>
              <option value="night">🌙 晚班 (22:00-8:00)</option>
            </select>
          </div>
          <div class="form-group"><label>值班任务</label>
            <input v-model="editSlot.task" class="fi" placeholder="如：消防通道巡查+防火门检查">
          </div>
          <div class="flex gap-8 mt-12">
            <button class="btn btn-primary btn-block" @click="saveSlot()">保存</button>
            <button class="btn btn-outline btn-block" @click="editingDate=''">取消</button>
          </div>
        </div>
      </div>

      <!-- 人员通讯录 -->
      <div class="card">
        <div class="card-title">👥 物业人员通讯录</div>
        <div class="staff-grid">
          <div v-for="s in staffList" :key="s.id" class="staff-card" @click="copyPhone(s.phone)">
            <div class="staff-avatar">{{ s.avatar }}</div>
            <div class="staff-name">{{ s.name }}</div>
            <div class="staff-role">{{ s.role }}</div>
            <div class="staff-area text-hint font-sm">📍 {{ s.area }}</div>
            <div class="staff-phone mt-4">📱 {{ s.phone }}</div>
          </div>
        </div>
        <div class="text-hint font-sm text-center mt-8">👆 点击任意人员可复制电话号码</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.contact-card { background: linear-gradient(135deg,#eaf2f8,#d6eaf8); border-left: 4px solid var(--secondary); }
.contact-icon { font-size: 36px; }
.contact-phone { font-size: 18px; font-weight: 700; color: var(--secondary); cursor: pointer; user-select: all; }

.today-card { border-left: 4px solid var(--success); background: #f8fdf5; }
.today-slot { padding: 12px; background: #fff; border-radius: 8px; margin-bottom: 6px; box-shadow: var(--shadow-sm); }
.slot-shift { font-size: 11px; color: var(--text-hint); margin-bottom: 6px; }
.slot-person { display: flex; align-items: center; gap: 8px; }
.slot-avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; }
.slot-phone { font-size: 12px; color: var(--secondary); cursor: pointer; user-select: all; padding: 4px 8px; background: #eaf2f8; border-radius: 12px; }
.slot-task { font-size: 13px; color: var(--text-secondary); }

.week-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
.week-day { padding: 6px 3px; border-radius: 6px; background: var(--bg); text-align: center; min-height: 80px; }
.week-day.today { background: #eaf2f8; border: 1px solid var(--secondary); }
.week-day.empty { opacity: 0.5; }
.day-header { display: flex; flex-direction: column; gap: 2px; margin-bottom: 4px; }
.day-name { font-size: 10px; color: var(--text-hint); }
.day-date { font-size: 11px; font-weight: 600; }
.today-badge { display: inline-block; width: 22px; height: 22px; border-radius: 50%; background: var(--primary); color: #fff; line-height: 22px; margin: 0 auto; }
.day-empty { font-size: 14px; color: #ddd; padding: 8px 0; }
.day-slot { padding: 3px 4px; margin: 2px 0; background: #fff; border-radius: 3px; cursor: pointer; font-size: 9px; }
.ds-name { font-weight: 600; font-size: 10px; }
.ds-task { color: var(--text-hint); font-size: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.edit-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 999; display: flex; align-items: center; justify-content: center; padding: 20px; }
.edit-card { background: #fff; border-radius: 12px; padding: 20px; width: 100%; max-width: 360px; }
.edit-card h4 { margin: 0 0 12px; }
.form-group { margin-bottom: 8px; }
.form-group label { display: block; font-size: 11px; color: var(--text-hint); margin-bottom: 3px; }
.fi { width: 100%; padding: 8px 10px; border: 1px solid var(--border); border-radius: 6px; font-size: 13px; background: var(--bg); }

.staff-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.staff-card { text-align: center; padding: 14px 8px; background: var(--bg); border-radius: 8px; cursor: pointer; transition: all 0.15s; }
.staff-card:active { background: #eaf2f8; transform: scale(0.96); }
.staff-avatar { width: 40px; height: 40px; border-radius: 50%; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 700; margin: 0 auto 6px; }
.staff-name { font-size: 14px; font-weight: 600; }
.staff-role { font-size: 11px; color: var(--text-hint); }
.staff-area { font-size: 10px; }
.staff-phone { font-size: 12px; color: var(--secondary); font-weight: 500; }
</style>
