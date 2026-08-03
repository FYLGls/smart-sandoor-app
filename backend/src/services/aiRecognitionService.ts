/**
 * AI识别服务 — 可替换模块
 *
 * 设计原则：
 * - 当前阶段：模拟识别，输入图片/设备信息，返回预设检测结果
 * - 未来阶段：替换为真实YOLO/TensorRT推理引擎
 * - 对外接口不变：detect(image, deviceInfo) → DetectionResult[]
 *
 * 替换方式：
 * 1. 实现 RealYOLOService 类，实现相同的 detect() 接口
 * 2. 在 index.ts 中切换：new RealYOLOService() 替换 new MockAIService()
 * 3. 业务代码无需任何改动
 */

import { execute } from '../database'

let _broadcast: (type: string, data: any) => void = () => {}
export function setBroadcast(fn: (type: string, data: any) => void) { _broadcast = fn }
function broadcast(type: string, data: any) { _broadcast(type, data) }

// ====== 标准AI检测输出接口 ======
export interface DetectionResult {
  label: string           // 检测标签：fire/smoke/ebike/obstacle/door_open/person
  confidence: number      // 置信度 0-1
  bbox: [number, number, number, number]  // [x, y, w, h]
  alert: boolean          // 是否触发告警
  alertType?: string      // 告警类型
  severity?: 'critical' | 'warning' | 'info'
}

export interface DetectionRequest {
  deviceId: number
  deviceType: string      // camera / sensor / door_magnet
  doorType?: string       // unit_door / garage_door / fire_door / hallway
  imageBase64?: string    // 图片数据
  buildingId?: number
  floor?: number
  locationDesc?: string
}

// ====== AI服务接口 ======
export interface IAIRecognitionService {
  detect(req: DetectionRequest): Promise<DetectionResult[]>
  name: string
  version: string
}

// ====== 模拟AI识别服务（当前使用） ======
export class MockAIService implements IAIRecognitionService {
  name = 'MockAIService'
  version = '1.0.0-simulated'

  // 根据设备类型和门类型的检测概率分布
  private detectionPool: Record<string, { label: string; alert: boolean; freq: number; severity: 'critical'|'warning'|'info' }[]> = {
    'unit_door': [
      { label: 'ebike', alert: true, freq: 0.15, severity: 'critical' },
      { label: 'person', alert: false, freq: 0.4, severity: 'info' },
      { label: 'obstacle', alert: true, freq: 0.08, severity: 'warning' },
    ],
    'garage_door': [
      { label: 'fire', alert: true, freq: 0.03, severity: 'critical' },
      { label: 'smoke', alert: true, freq: 0.06, severity: 'critical' },
      { label: 'ebike', alert: true, freq: 0.10, severity: 'critical' },
      { label: 'obstacle', alert: true, freq: 0.05, severity: 'warning' },
    ],
    'fire_door': [
      { label: 'door_open', alert: true, freq: 0.20, severity: 'warning' },
      { label: 'obstacle', alert: true, freq: 0.05, severity: 'warning' },
      { label: 'person', alert: false, freq: 0.3, severity: 'info' },
    ],
    'hallway': [
      { label: 'obstacle', alert: true, freq: 0.12, severity: 'warning' },
      { label: 'smoke', alert: true, freq: 0.04, severity: 'critical' },
      { label: 'ebike', alert: true, freq: 0.06, severity: 'critical' },
      { label: 'person', alert: false, freq: 0.2, severity: 'info' },
    ],
    'elevator': [
      { label: 'ebike', alert: true, freq: 0.18, severity: 'critical' },
      { label: 'person', alert: false, freq: 0.5, severity: 'info' },
    ],
  }

  async detect(req: DetectionRequest): Promise<DetectionResult[]> {
    // 模拟推理延迟（真实模型约100-300ms）
    await new Promise(r => setTimeout(r, 50 + Math.random() * 150))

    const pool = this.detectionPool[req.doorType || 'hallway'] || this.detectionPool['hallway']
    const results: DetectionResult[] = []

    for (const item of pool) {
      if (Math.random() < item.freq) {
        results.push({
          label: item.label,
          confidence: +(0.65 + Math.random() * 0.34).toFixed(2),
          bbox: [80 + Math.random() * 400, 50 + Math.random() * 300, 80 + Math.random() * 180, 80 + Math.random() * 160],
          alert: item.alert,
          alertType: item.label === 'door_open' ? 'door_open' : item.label === 'ebike' ? 'ebike' : item.label === 'smoke' ? 'smoke' : item.label === 'fire' ? 'fire' : item.label,
          severity: item.severity,
        })
      }
    }

    return results
  }
}

// ====== 真实YOLO服务（未来替换） ======
// export class RealYOLOService implements IAIRecognitionService {
//   name = 'YOLOv8'
//   version = '8.2.0'
//   private model: any
//
//   constructor(modelPath: string) {
//     // 加载模型
//   }
//
//   async detect(req: DetectionRequest): Promise<DetectionResult[]> {
//     // 真实推理
//     return []
//   }
// }

// ====== AI服务工厂 ======
let aiService: IAIRecognitionService = new MockAIService()

export function getAIService(): IAIRecognitionService {
  return aiService
}

export function setAIService(service: IAIRecognitionService) {
  console.log(`[AI] 切换识别服务: ${aiService.name} → ${service.name} v${service.version}`)
  aiService = service
}

// ====== 检测并生成告警 ======
export async function detectAndAlert(req: DetectionRequest): Promise<{ detections: DetectionResult[]; alertsCreated: number }> {
  const detections = await aiService.detect(req)
  let alertsCreated = 0

  for (const d of detections) {
    if (!d.alert) continue

    const titleMap: Record<string, string> = {
      fire: 'AI检测到火焰', smoke: 'AI检测到烟雾异常', ebike: 'AI检测到电动车进入',
      door_open: 'AI检测到防火门未关闭', obstacle: 'AI检测到杂物堆积',
    }

    const result = execute(
      `INSERT INTO alerts (device_id, source_type, alert_type, severity, title, description, location_desc, building_id, floor, ai_confidence, ai_model_version, status)
       VALUES (?, 'ai_detection', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_confirm')`,
      [
        req.deviceId,
        d.alertType || d.label,
        d.severity || 'warning',
        titleMap[d.label] || ('AI检测到: ' + d.label),
        `AI识别服务(${aiService.name} v${aiService.version})检测到${d.label}，置信度${(d.confidence*100).toFixed(0)}%`,
        req.locationDesc || '',
        req.buildingId || null,
        req.floor || null,
        d.confidence,
        aiService.version,
      ]
    )

    if (result.changes > 0) {
      alertsCreated++
      broadcast('new_alert', {
        id: result.lastInsertRowid,
        type: d.alertType,
        severity: d.severity,
        label: d.label,
        confidence: d.confidence,
        deviceId: req.deviceId,
      })
    }
  }

  return { detections, alertsCreated }
}
