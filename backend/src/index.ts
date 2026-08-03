import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { WebSocketServer, WebSocket } from 'ws'
import http from 'http'
import path from 'path'
import fs from 'fs'
import multer from 'multer'
import { initDatabase } from './database'
import authRoutes from './routes/auth'
import apiRoutes, { setBroadcast as setApiBroadcast } from './routes/api'
import { requireAuth } from './middleware/auth'
import { setBroadcast as setAiBroadcast } from './services/aiRecognitionService'

const PORT = parseInt(process.env.PORT || '3000')
const app = express()
const server = http.createServer(app)

// 上传目录
const uploadsDir = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

// ====== 中间件 ======
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({ origin: process.env.CORS_ORIGIN || '*', credentials: true }))
app.use(express.json({ limit: '10mb' }))
app.use(morgan('short'))
app.use('/uploads', express.static(uploadsDir))

// 图片上传配置
const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg'
    cb(null, `upload_${Date.now()}_${Math.random().toString(36).slice(2,8)}${ext}`)
  },
})
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (_req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true)
  else cb(new Error('仅支持图片文件'))
}})

// ====== 图片上传接口 ======
app.post('/api/upload', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: '请选择图片文件' })
  const url = `/uploads/${req.file.filename}`
  res.json({ url, filename: req.file.filename, size: req.file.size })
})

// ====== 路由 ======
app.use('/api/auth', authRoutes)
app.use('/api', apiRoutes)

// ====== WebSocket：实时推送告警和设备状态 ======
const wss = new WebSocketServer({ server, path: '/ws' })
const clients = new Set<WebSocket>()

wss.on('connection', (ws: WebSocket, req) => {
  clients.add(ws)
  console.log(`[WS] 客户端连接 (在线: ${clients.size})`)

  ws.on('close', () => { clients.delete(ws); console.log(`[WS] 客户端断开 (在线: ${clients.size})`) })
  ws.on('error', () => { clients.delete(ws) })

  // 发送初始连接确认
  ws.send(JSON.stringify({ type: 'connected', message: '已连接到高层住宅智慧消防监测系统', timestamp: new Date().toISOString() }))
})

// 广播消息给所有客户端
export function broadcast(type: string, data: any) {
  const msg = JSON.stringify({ type, data, timestamp: new Date().toISOString() })
  clients.forEach(client => { if (client.readyState === WebSocket.OPEN) client.send(msg) })
}

// 注入broadcast到需要的模块
setApiBroadcast(broadcast)
setAiBroadcast(broadcast)

// 模拟实时告警推送（每30秒随机推送一次）
setInterval(() => {
  if (clients.size > 0 && Math.random() > 0.5) {
    const alertTypes = ['door_open', 'smoke', 'ebike', 'temperature']
    const type = alertTypes[Math.floor(Math.random() * alertTypes.length)]
    broadcast('alert', {
      type,
      severity: type === 'smoke' ? 'critical' : 'warning',
      message: `实时告警：${type === 'door_open' ? '防火门未关闭' : type === 'smoke' ? '烟雾浓度异常' : type === 'ebike' ? '电动车进入楼道' : '温度偏高'}`,
      location: `${Math.floor(Math.random() * 6) + 1}栋${Math.floor(Math.random() * 28) + 1}F`,
    })
  }
}, 30000)

// ====== 启动 ======
initDatabase()

server.listen(PORT, () => {
  console.log(`\n🏢 高层住宅智慧消防监测系统 - 后端服务`)
  console.log(`   HTTP API:  http://localhost:${PORT}/api`)
  console.log(`   WebSocket: ws://localhost:${PORT}/ws`)
  console.log(`   健康检查:  http://localhost:${PORT}/api/health\n`)
})

export { app, server }
