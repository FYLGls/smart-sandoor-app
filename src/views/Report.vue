<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { submitReport } from '@/utils/api'
import { useUserStore } from '@/stores/user'
import type { ReportType } from '@/types'

const router = useRouter()
const userStore = useUserStore()

const reportTypes: { key: ReportType; label: string; icon: string; desc: string }[] = [
  { key: 'door_not_closed', label: '防火门未关闭', icon: '🚪', desc: '常闭式防火门被阻挡或未保持关闭' },
  { key: 'obstacle', label: '楼道杂物堆积', icon: '📦', desc: '疏散通道、楼梯间堆放杂物阻碍逃生' },
  { key: 'ebike', label: '电动车进楼', icon: '🛵', desc: '电动车或电池进入楼道/电梯/室内' },
  { key: 'smoke_smell', label: '异常烟雾/气味', icon: '💨', desc: '闻到烧焦味或看到不明烟雾' },
  { key: 'cable_well', label: '电缆井问题', icon: '🔌', desc: '电缆井未封堵、井门未锁或有杂物' },
  { key: 'fire_extinguisher', label: '消防设施损坏', icon: '🧯', desc: '灭火器、消火栓、烟感器等设备损坏' },
  { key: 'other', label: '其他隐患', icon: '⚠️', desc: '其他可能影响消防安全的隐患' },
]

const selectedType = ref<ReportType | null>(null)
const description = ref('')
const location = ref('')
const submitting = ref(false)
const submitted = ref(false)

function selectType(type: ReportType) { selectedType.value = type }

const imageFiles = ref<File[]>([])
const imagePreviews = ref<string[]>([])
const fileInput = ref<HTMLInputElement | null>(null)

function triggerUpload() { fileInput.value?.click() }
function handleFileChange(e: Event) {
  const files = (e.target as HTMLInputElement).files
  if (!files) return
  for (let i = 0; i < Math.min(files.length, 3); i++) {
    imageFiles.value.push(files[i])
    const reader = new FileReader()
    reader.onload = (ev) => { imagePreviews.value.push(ev.target?.result as string) }
    reader.readAsDataURL(files[i])
  }
}
function removeImage(idx: number) { imageFiles.value.splice(idx, 1); imagePreviews.value.splice(idx, 1) }

async function handleSubmit() {
  if (!selectedType.value || !description.value.trim()) return
  submitting.value = true
  try {
    const result: any = await submitReport({
      type: selectedType.value,
      description: description.value,
      location: location.value || (userStore.user.building + userStore.user.unit + userStore.user.floor + '层'),
    })
    if (result.moderated) alert('⚠️ 内容含不当用语，已自动过滤后发送')
    submitted.value = true
    submitted.value = true
  } finally {
    submitting.value = false
  }
}

function reset() {
  selectedType.value = null
  description.value = ''
  location.value = ''
  submitted.value = false
}
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="title">隐患上报</span>
    </div>

    <div class="page-body no-tab">
      <!-- 提交成功 -->
      <div v-if="submitted" class="card success-card">
        <div class="success-icon">✅</div>
        <h3>上报成功！</h3>
        <p>您提交的隐患信息已发送至物业管理系统，工作人员将尽快处理。感谢您为小区消防安全做出的贡献！</p>
        <div class="success-actions">
          <button class="btn btn-primary" @click="reset">继续上报</button>
          <button class="btn btn-outline" @click="router.push('/home')">返回首页</button>
        </div>
      </div>

      <template v-else>
        <!-- 提示卡片 -->
        <div class="card tip-card">
          <div class="tip-icon">💡</div>
          <div class="tip-content">
            <strong>消防安全，人人有责</strong>
            <p>如果您发现楼道内有消防安全隐患，请及时拍照上报。您的每一次上报，都是在守护邻居的生命安全。</p>
          </div>
        </div>

        <!-- 隐患类型选择 -->
        <div class="card">
          <div class="card-title">📌 选择隐患类型</div>
          <div class="type-grid">
            <div
              v-for="rt in reportTypes" :key="rt.key"
              class="type-item"
              :class="{ selected: selectedType === rt.key }"
              @click="selectType(rt.key)"
            >
              <span class="type-icon">{{ rt.icon }}</span>
              <span class="type-label">{{ rt.label }}</span>
              <span class="type-desc">{{ rt.desc }}</span>
            </div>
          </div>
        </div>

        <!-- 详细描述 -->
        <div class="card">
          <div class="card-title">✏️ 详细描述</div>
          <textarea
            v-model="description"
            class="report-textarea"
            placeholder="请描述您发现的隐患情况，包括具体位置、严重程度等信息..."
            rows="4"
          ></textarea>

          <div class="form-group mt-12">
            <label class="form-label">📍 具体位置</label>
            <input
              v-model="location"
              class="form-input"
              :placeholder="userStore.user.building + userStore.user.unit + userStore.user.floor + '层'"
            />
          </div>

          <!-- 拍照/选图 -->
          <input ref="fileInput" type="file" accept="image/*" multiple capture="environment" style="display:none" @change="handleFileChange" />
          <div class="upload-area mt-12">
            <div v-for="(preview, idx) in imagePreviews" :key="idx" class="preview-item">
              <img :src="preview" class="preview-img" />
              <span class="preview-remove" @click="removeImage(idx)">✕</span>
            </div>
            <div v-if="imagePreviews.length < 3" class="upload-btn" @click="triggerUpload">
              <span>📷</span>
              <span>{{ imagePreviews.length ? '继续添加' : '拍照/选图上传' }}</span>
              <span class="text-hint font-sm">最多3张 · 支持拍照</span>
            </div>
          </div>
        </div>

        <!-- 提交按钮 -->
        <div style="padding: 0 12px 20px;">
          <button
            class="btn btn-primary btn-block"
            :class="{ 'btn-disabled': !selectedType || !description.trim() || submitting }"
            @click="handleSubmit"
            :disabled="!selectedType || !description.trim() || submitting"
          >
            {{ submitting ? '提交中...' : '📤 提交上报' }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.tip-card {
  display: flex;
  gap: 12px;
  background: linear-gradient(135deg, #FFF9E6, #FFF3CD);
  border-left: 4px solid var(--warning);
}
.tip-icon { font-size: 32px; flex-shrink: 0; }
.tip-content strong { display: block; margin-bottom: 4px; }
.tip-content p { font-size: var(--font-sm); color: var(--text-secondary); line-height: 1.5; }

.type-grid { display: flex; flex-direction: column; gap: 8px; }
.type-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border-radius: var(--radius-sm);
  background: var(--bg);
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
}
.type-item.selected {
  background: var(--primary-light);
  border-color: var(--primary);
}
.type-icon { font-size: 24px; flex-shrink: 0; }
.type-label { font-weight: 600; font-size: var(--font-md); flex-shrink: 0; min-width: 90px; }
.type-desc { font-size: var(--font-xs); color: var(--text-hint); }

.report-textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: var(--font-md);
  resize: vertical;
  background: var(--bg);
  font-family: inherit;
}

.form-group { margin-top: 12px; }
.form-label { display: block; font-size: var(--font-sm); color: var(--text-secondary); margin-bottom: 6px; font-weight: 500; }
.form-input {
  width: 100%;
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: var(--font-md);
  background: var(--bg);
}

.upload-area { display: flex; gap: 8px; }
.upload-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 16px 24px;
  border: 2px dashed var(--border);
  border-radius: var(--radius);
  cursor: pointer;
  font-size: var(--font-sm);
  color: var(--text-secondary);
  transition: border-color 0.2s;
}
.upload-btn:active { border-color: var(--secondary); }

.preview-item { position: relative; display: inline-block; }
.preview-img { width: 80px; height: 80px; object-fit: cover; border-radius: 8px; }
.preview-remove { position: absolute; top: -6px; right: -6px; width: 20px; height: 20px; border-radius: 50%; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 11px; cursor: pointer; }

.success-card { text-align: center; padding: 32px 16px; }
.success-icon { font-size: 56px; margin-bottom: 12px; }
.success-card h3 { font-size: var(--font-xl); margin-bottom: 8px; }
.success-card p { font-size: var(--font-md); color: var(--text-secondary); line-height: 1.6; margin-bottom: 20px; }
.success-actions { display: flex; gap: 10px; justify-content: center; }
</style>
