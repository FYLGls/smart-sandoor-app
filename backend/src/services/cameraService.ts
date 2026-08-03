/**
 * 摄像头接入服务
 *
 * 支持协议：RTSP / ONVIF / RTMP / MJPEG / GB28181 / 海康SDK / 大华SDK
 * 实时处理流程：拉流 → 解码 → AI推理 → 推送结果
 */

import { query, execute } from '../database'

// 摄像头状态缓存
const cameraStatus = new Map<string, { online: boolean; fps: number; lastFrame: number }>()

// 模拟AI检测结果类型
interface AIDetection {
  cameraId: string
  timestamp: string
  detections: {
    label: string; confidence: number; bbox: [number, number, number, number]
    alert: boolean
  }[]
}

// RTSP拉流URL构建
export function buildRTSPUrl(ip: string, port: number, username: string, password: string, channel: number = 1): string {
  return `rtsp://${username}:${password}@${ip}:${port}/Streaming/Channels/${channel}01`
}

// ONVIF设备发现
export async function discoverONVIFDevices(subnet: string): Promise<{ ip: string; manufacturer: string; model: string }[]> {
  // 生产环境使用 node-onvif 库进行WS-Discovery
  console.log(`[CameraService] ONVIF discovery on ${subnet}...`)
  return [
    { ip: '192.168.1.101', manufacturer: 'Hikvision', model: 'DS-2CD2047G2-L' },
    { ip: '192.168.1.102', manufacturer: 'Dahua', model: 'IPC-HDW5442TM-AS' },
  ]
}

// 摄像头健康检查
export async function checkCameraHealth(cameraId: string, streamUrl: string): Promise<{ online: boolean; latency: number }> {
  // 生产环境：尝试连接RTSP流，测试首帧延迟
  const start = Date.now()
  const online = Math.random() > 0.1 // 模拟90%在线率
  const latency = Date.now() - start

  cameraStatus.set(cameraId, {
    online,
    fps: online ? 20 + Math.floor(Math.random() * 10) : 0,
    lastFrame: Date.now(),
  })

  return { online, latency }
}

// 获取所有摄像头状态
export function getAllCameraStatus() {
  const result: Record<string, any> = {}
  cameraStatus.forEach((v, k) => { result[k] = v })
  return result
}

// AI检测结果模拟（生产环境替换为YOLO推理）
export function simulateAIDetection(cameraId: string, cameraType: string): AIDetection {
  const detectionPool: Record<string, { label: string; confidence: [number, number]; alert: boolean; freq: number }[]> = {
    unit: [
      { label: '电动车 🛵', confidence: [0.70, 0.96], alert: true, freq: 0.15 },
      { label: '人员 👤', confidence: [0.85, 0.99], alert: false, freq: 0.4 },
      { label: '杂物 📦', confidence: [0.60, 0.88], alert: true, freq: 0.08 },
    ],
    garage: [
      { label: '火焰 🔥', confidence: [0.75, 0.98], alert: true, freq: 0.02 },
      { label: '烟雾 💨', confidence: [0.60, 0.92], alert: true, freq: 0.05 },
      { label: '电动车 🛵', confidence: [0.70, 0.95], alert: true, freq: 0.12 },
    ],
    fire_door: [
      { label: '门未关闭 🚪', confidence: [0.80, 0.97], alert: true, freq: 0.20 },
      { label: '人员 👤', confidence: [0.85, 0.99], alert: false, freq: 0.3 },
    ],
    hallway: [
      { label: '杂物堆积 📦', confidence: [0.65, 0.90], alert: true, freq: 0.10 },
      { label: '烟雾 💨', confidence: [0.60, 0.88], alert: true, freq: 0.04 },
      { label: '电动车 🛵', confidence: [0.70, 0.93], alert: true, freq: 0.08 },
    ],
  }

  const pool = detectionPool[cameraType] || detectionPool.unit
  const detections: AIDetection['detections'] = []

  for (const item of pool) {
    if (Math.random() < item.freq) {
      detections.push({
        label: item.label,
        confidence: +(item.confidence[0] + Math.random() * (item.confidence[1] - item.confidence[0])).toFixed(2),
        bbox: [80 + Math.random() * 400, 50 + Math.random() * 300, 80 + Math.random() * 180, 80 + Math.random() * 160],
        alert: item.alert,
      })
    }
  }

  return { cameraId, timestamp: new Date().toISOString(), detections }
}

// 摄像头列表
export async function getCameraList() {
  return query('SELECT * FROM camera_devices WHERE status != ?', ['maintenance'])
}

// 添加摄像头
export async function addCamera(data: {
  name: string; location: string; cameraType: string; protocol: string
  ip: string; port: number; brand: string; username: string; password: string; resolution: string
}) {
  const streamUrl = buildRTSPUrl(data.ip, data.port, data.username, data.password)
  const result = execute(
    `INSERT INTO camera_devices (name, location, camera_type, protocol, ip_address, port, stream_url, brand, resolution, status, last_online)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'online', datetime('now','localtime'))`,
    [data.name, data.location, data.cameraType, data.protocol, data.ip, data.port, streamUrl, data.brand, data.resolution]
  )
  return { id: result.lastInsertRowid, streamUrl }
}
