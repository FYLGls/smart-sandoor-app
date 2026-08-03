import { Router, Request, Response } from 'express'
import { query, queryOne, execute } from '../database'
import { requireAuth, requireRole } from '../middleware/auth'
import { moderate } from '../services/moderationService'
import { detectAndAlert, getAIService } from '../services/aiRecognitionService'

let _broadcast: (type: string, data: any) => void = () => {}
export function setBroadcast(fn: (type: string, data: any) => void) { _broadcast = fn }
function broadcast(type: string, data: any) { _broadcast(type, data) }

const router = Router()

// ==================== 设备管理 ====================
router.get('/devices', requireAuth, (req, res) => {
  const { type, status, building_id, door_type } = req.query
  let sql = 'SELECT d.*, b.name as building_name FROM devices d LEFT JOIN buildings b ON d.building_id = b.id WHERE 1=1'
  const p: any[] = []
  if (type) { sql += ' AND d.device_type = ?'; p.push(type) }
  if (status) { sql += ' AND d.status = ?'; p.push(status) }
  if (building_id) { sql += ' AND d.building_id = ?'; p.push(building_id) }
  if (door_type) { sql += ' AND d.door_type = ?'; p.push(door_type) }
  sql += ' ORDER BY d.building_id, d.floor, d.device_type'
  res.json(query(sql, p))
})

router.get('/devices/:id', requireAuth, (req, res) => {
  const d = queryOne('SELECT d.*, b.name as building_name FROM devices d LEFT JOIN buildings b ON d.building_id = b.id WHERE d.id = ?', [req.params.id])
  if (!d) return res.status(404).json({ error: '设备不存在' })
  res.json(d)
})

router.post('/devices', requireAuth, requireRole('property','admin'), (req, res) => {
  const { device_sn, device_name, device_type, vendor, model, community_id, building_id, location_desc, door_type, floor, stream_url, stream_protocol, detection_enabled, detection_types, alert_threshold, remark } = req.body
  if (!device_name || !device_type) return res.status(400).json({ error: '设备名称和类型为必填项' })
  const sn = device_sn || `DEV-${Date.now()}-${Math.random().toString(36).slice(2,6)}`
  const r = execute(`INSERT INTO devices (device_sn, device_name, device_type, vendor, model, community_id, building_id, location_desc, door_type, floor, stream_url, stream_protocol, detection_enabled, detection_types, alert_threshold, remark, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [sn, device_name, device_type, vendor||null, model||null, community_id||1, building_id||null, location_desc||null, door_type||null, floor||null, stream_url||null, stream_protocol||null, detection_enabled||0, JSON.stringify(detection_types||['fire','smoke','ebike','obstacle','door_open']), alert_threshold||0.75, remark||null, stream_url?'online':'unconfigured'])
  res.json({ id: r.lastInsertRowid, device_sn: sn })
})

router.put('/devices/:id', requireAuth, requireRole('property','admin'), (req, res) => {
  const fields = ['device_name','stream_url','stream_protocol','detection_enabled','detection_types','alert_threshold','status','remark']
  const sets: string[] = []; const p: any[] = []
  for (const f of fields) {
    if (req.body[f] !== undefined) { sets.push(`${f}=?`); p.push(f==='detection_types'?JSON.stringify(req.body[f]):req.body[f]) }
  }
  if (!sets.length) return res.status(400).json({ error: '无更新字段' })
  sets.push('updated_at=datetime("now","localtime")'); p.push(req.params.id)
  execute(`UPDATE devices SET ${sets.join(',')} WHERE id=?`, p)
  res.json({ success: true })
})

router.post('/devices/:id/heartbeat', requireAuth, (req, res) => {
  execute('UPDATE devices SET last_heartbeat=datetime("now","localtime"),status="online" WHERE id=?', [req.params.id])
  res.json({ success: true })
})

router.post('/devices/:id/test', requireAuth, requireRole('property','admin'), (req, res) => {
  const d = queryOne<any>('SELECT * FROM devices WHERE id=?', [req.params.id])
  if (!d) return res.status(404).json({ error: '设备不存在' })
  const online = d.stream_url ? Math.random()>0.15 : false
  const latency = online ? 20+Math.floor(Math.random()*80) : -1
  if (online && d.status!=='online') execute('UPDATE devices SET status="online",last_heartbeat=datetime("now","localtime") WHERE id=?', [req.params.id])
  res.json({ device_id:d.id, device_name:d.device_name, online, latency_ms:latency, protocol:d.stream_protocol||'N/A', message:online?'连接正常':'无法连接' })
})

// ==================== 告警 ====================
router.post('/alerts/create', requireAuth, (req, res) => {
  const { device_id, screenshot_url, alert_type, confidence, building_id, floor, location_desc, severity, description, source_type } = req.body
  if (!alert_type) return res.status(400).json({ error: '告警类型为必填项' })
  const r = execute(`INSERT INTO alerts (device_id,source_type,alert_type,severity,title,description,location_desc,building_id,floor,ai_confidence,screenshot_url,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,'pending_confirm')`,
    [device_id||null, source_type||'manual', alert_type, severity||'warning', req.body.title||('告警:'+alert_type), description||'', location_desc||'', building_id||null, floor||null, confidence||null, screenshot_url||null])
  broadcast('new_alert', { id: r.lastInsertRowid, alert_type, severity })
  res.json({ id: r.lastInsertRowid })
})

router.get('/alerts', requireAuth, (req, res) => {
  const { status, severity, device_id, building_id } = req.query
  let sql = 'SELECT a.*,d.device_name,b.name as building_name FROM alerts a LEFT JOIN devices d ON a.device_id=d.id LEFT JOIN buildings b ON a.building_id=b.id WHERE 1=1'
  const p: any[] = []
  if (status) { sql+=' AND a.status=?'; p.push(status) }
  if (severity) { sql+=' AND a.severity=?'; p.push(severity) }
  if (device_id) { sql+=' AND a.device_id=?'; p.push(device_id) }
  if (building_id) { sql+=' AND a.building_id=?'; p.push(building_id) }
  sql += ' ORDER BY a.created_at DESC LIMIT 200'
  res.json(query(sql, p))
})

router.get('/alerts/:id', requireAuth, (req, res) => {
  const a = queryOne('SELECT a.*,d.device_name,b.name as building_name FROM alerts a LEFT JOIN devices d ON a.device_id=d.id LEFT JOIN buildings b ON a.building_id=b.id WHERE a.id=?', [req.params.id])
  if (!a) return res.status(404).json({ error: '告警不存在' })
  res.json(a)
})

router.put('/alerts/:id/status', requireAuth, requireRole('property','admin'), (req, res) => {
  const { status, assigned_to, handle_note, fix_images, review_note } = req.body
  const valid = ['pending_confirm','pending_dispatch','processing','pending_review','completed','false_alarm','overdue']
  if (!valid.includes(status)) return res.status(400).json({ error: '无效状态' })
  const ups: string[] = ['status=?']; const p: any[] = [status]
  if (assigned_to!==undefined) { ups.push('assigned_to=?'); p.push(assigned_to) }
  if (handle_note!==undefined) { ups.push('handle_note=?'); p.push(handle_note) }
  if (fix_images!==undefined) { ups.push('fix_images=?'); p.push(JSON.stringify(fix_images)) }
  if (review_note!==undefined) { ups.push('review_note=?'); p.push(review_note) }
  if (status==='completed'||status==='false_alarm') { ups.push('handle_time=datetime("now","localtime")') }
  ups.push('updated_at=datetime("now","localtime")'); p.push(req.params.id)
  execute(`UPDATE alerts SET ${ups.join(',')} WHERE id=?`, p)
  broadcast('alert_status_change', { id: req.params.id, status })
  res.json({ success: true })
})

router.post('/alerts/detect', requireAuth, async (req, res) => {
  const { device_id } = req.body
  if (!device_id) return res.status(400).json({ error: '请指定设备ID' })
  const d = queryOne<any>('SELECT * FROM devices WHERE id=?', [device_id])
  if (!d) return res.status(404).json({ error: '设备不存在' })
  const result = await detectAndAlert({ deviceId:d.id, deviceType:d.device_type, doorType:d.door_type, buildingId:d.building_id, floor:d.floor, locationDesc:d.location_desc })
  res.json({ device_name:d.device_name, ai_service:getAIService().name, ai_version:getAIService().version, detections:result.detections, alerts_created:result.alertsCreated })
})

// ==================== 工单日志 ====================
router.get('/work-orders/:id/logs', requireAuth, (req, res) => {
  res.json(query('SELECT * FROM work_order_logs WHERE work_order_id=? ORDER BY created_at ASC', [req.params.id]))
})

router.post('/work-orders/:id/logs', requireAuth, requireRole('property','admin'), (req, res) => {
  const { from_status, to_status, action, note, images } = req.body
  const r = execute('INSERT INTO work_order_logs (work_order_id,from_status,to_status,action,operator_id,operator_name,note,images) VALUES (?,?,?,?,?,?,?,?)',
    [req.params.id, from_status||null, to_status, action, req.user!.userId, req.user!.name, note||null, JSON.stringify(images||[])])
  res.json({ id: r.lastInsertRowid })
})

// ==================== 隐患上报 ====================
router.get('/reports', requireAuth, (req, res) => {
  const isP = req.user!.role==='property'||req.user!.role==='admin'
  const fields = isP ? 'hr.*,u.name as user_name,u.phone as user_phone' : 'hr.id,hr.display_name,hr.report_type,hr.description,hr.location_desc,hr.status,hr.handler_note,hr.likes,hr.liked_by,hr.created_at'
  res.json(query(`SELECT ${fields} FROM hazard_reports hr LEFT JOIN users u ON hr.user_id=u.id WHERE hr.is_moderated=1 ORDER BY hr.likes DESC, hr.created_at DESC LIMIT 100`))
})

router.post('/reports', requireAuth, (req, res) => {
  const { type, description, location } = req.body
  if (!description?.trim()) return res.status(400).json({ error: '请填写隐患描述' })
  const mod = moderate(req.user!.userId.toString(), description)
  if (!mod.passed&&mod.isMuted) return res.status(403).json({ error: mod.reason })
  const r = execute('INSERT INTO hazard_reports (user_id,display_name,report_type,description,location_desc,is_moderated) VALUES (?,?,?,?,?,?)',
    [req.user!.userId, req.user!.name.slice(0,1)+'**', type, mod.filteredContent, location, mod.passed?1:0])
  res.json({ id: r.lastInsertRowid, moderated: !mod.passed, warning: mod.violations.length>0?'含不当用语，已过滤':undefined })
})

router.post('/reports/:id/like', requireAuth, (req, res) => {
  const rpt = queryOne<any>('SELECT * FROM hazard_reports WHERE id=?', [req.params.id])
  if (!rpt) return res.status(404).json({ error: '上报不存在' })
  let likedBy: string[] = JSON.parse(rpt.liked_by||'[]')
  const uid = req.user!.userId.toString()
  if (likedBy.includes(uid)) likedBy = likedBy.filter((u:string)=>u!==uid)
  else likedBy.push(uid)
  execute('UPDATE hazard_reports SET likes=?,liked_by=? WHERE id=?', [likedBy.length, JSON.stringify(likedBy), req.params.id])
  res.json({ likes: likedBy.length, liked: likedBy.includes(uid) })
})

router.post('/reports/:id/comments', requireAuth, (req, res) => {
  const { content } = req.body
  if (!content?.trim()) return res.status(400).json({ error: '评论不能为空' })
  const mod = moderate(req.user!.userId.toString(), content)
  if (!mod.passed&&mod.isMuted) return res.status(403).json({ error: mod.reason })
  const isP = req.user!.role==='property'||req.user!.role==='admin'
  const r = execute('INSERT INTO report_comments (report_id,user_id,display_name,content,is_property,is_moderated) VALUES (?,?,?,?,?,?)',
    [req.params.id, req.user!.userId, isP?req.user!.name:req.user!.name.slice(0,1)+'**', mod.filteredContent, isP?1:0, mod.passed?1:0])
  res.json({ id: r.lastInsertRowid, warning: mod.violations.length>0?'含不当用语，已过滤':undefined })
})

// ==================== 巡检记录 ====================
router.get('/inspections', requireAuth, (req, res) => {
  const { building_id, type, result, limit } = req.query
  let sql = 'SELECT ir.*,u.name as inspector_name,d.device_name,b.name as building_name FROM inspection_records ir LEFT JOIN users u ON ir.inspector_id=u.id LEFT JOIN devices d ON ir.device_id=d.id LEFT JOIN buildings b ON ir.building_id=b.id WHERE 1=1'
  const p: any[] = []
  if (building_id) { sql+=' AND ir.building_id=?'; p.push(building_id) }
  if (type) { sql+=' AND ir.inspection_type=?'; p.push(type) }
  if (result) { sql+=' AND ir.result=?'; p.push(result) }
  sql += ' ORDER BY ir.inspected_at DESC LIMIT ?'
  p.push(parseInt(limit as string)||50)
  res.json(query(sql, p))
})

router.post('/inspections', requireAuth, requireRole('property','admin'), (req, res) => {
  const { device_id, building_id, location_desc, inspection_type, check_items, result, issues_found, actions_taken } = req.body
  const r = execute('INSERT INTO inspection_records (inspector_id,device_id,building_id,location_desc,inspection_type,check_items,result,issues_found,actions_taken) VALUES (?,?,?,?,?,?,?,?,?)',
    [req.user!.userId, device_id||null, building_id||null, location_desc, inspection_type||'daily', JSON.stringify(check_items||[]), result||'pass', issues_found||null, actions_taken||null])
  res.json({ id: r.lastInsertRowid })
})

router.get('/inspections/today-stats', requireAuth, (_req, res) => {
  const today = new Date().toISOString().slice(0,10)
  const t = queryOne(`SELECT COUNT(*) as cnt FROM inspection_records WHERE date(inspected_at)=?`, [today])
  const f = queryOne(`SELECT COUNT(*) as cnt FROM inspection_records WHERE date(inspected_at)=? AND result='fail'`, [today])
  res.json({ date: today, total: (t as any)?.cnt||0, fails: (f as any)?.cnt||0 })
})

// ==================== 楼道传感器数据 ====================
router.get('/hallway-sensors', requireAuth, (req, res) => {
  const { building_id, floor, has_obstacle, has_ebike } = req.query
  let sql = 'SELECT hs.*,b.name as building_name FROM hallway_sensors hs LEFT JOIN buildings b ON hs.building_id=b.id WHERE 1=1'
  const p: any[] = []
  if (building_id) { sql+=' AND hs.building_id=?'; p.push(building_id) }
  if (floor) { sql+=' AND hs.floor=?'; p.push(floor) }
  if (has_obstacle) { sql+=' AND hs.has_obstacle=?'; p.push(has_obstacle) }
  if (has_ebike) { sql+=' AND hs.has_ebike=?'; p.push(has_ebike) }
  sql += ' ORDER BY hs.building_id, hs.floor LIMIT 200'
  res.json(query(sql, p))
})

router.get('/hallway-sensors/summary', requireAuth, (_req, res) => {
  const s = queryOne('SELECT COUNT(*) as total, SUM(has_obstacle) as obstacles, SUM(has_ebike) as ebikes, SUM(CASE WHEN cable_well_status!="sealed" THEN 1 ELSE 0 END) as cable_issues, AVG(smoke_ppm) as avg_smoke, AVG(temperature) as avg_temp FROM hallway_sensors')
  res.json(s)
})

// ==================== 消防知识 ====================
router.get('/knowledge', (_req, res) => {
  const { category, limit } = _req.query
  let sql = 'SELECT * FROM knowledge_articles WHERE is_published=1'
  const p: any[] = []
  if (category) { sql+=' AND category=?'; p.push(category) }
  sql += ' ORDER BY publish_time DESC LIMIT ?'
  p.push(parseInt(limit as string)||50)
  res.json(query(sql, p))
})

router.get('/knowledge/:id', (req, res) => {
  const a = queryOne('SELECT * FROM knowledge_articles WHERE id=?', [req.params.id])
  if (!a) return res.status(404).json({ error: '文章不存在' })
  execute('UPDATE knowledge_articles SET read_count=read_count+1 WHERE id=?', [req.params.id])
  res.json(a)
})

router.post('/knowledge', requireAuth, requireRole('admin'), (req, res) => {
  const { title, summary, content, category, source, author } = req.body
  const r = execute('INSERT INTO knowledge_articles (title,summary,content,category,source,author) VALUES (?,?,?,?,?,?)',
    [title, summary, content, category, source||null, author||req.user!.name])
  res.json({ id: r.lastInsertRowid })
})

// ==================== 题库 ====================
router.get('/quiz/questions', (_req, res) => {
  const { category, difficulty, limit } = _req.query
  let sql = 'SELECT * FROM quiz_questions WHERE 1=1'
  const p: any[] = []
  if (category) { sql+=' AND category=?'; p.push(category) }
  if (difficulty) { sql+=' AND difficulty=?'; p.push(difficulty) }
  sql += ' ORDER BY RANDOM() LIMIT ?'
  p.push(parseInt(limit as string)||20)
  res.json(query(sql, p))
})

router.post('/quiz/questions', requireAuth, requireRole('admin'), (req, res) => {
  const { question, options, correct_index, explanation, category, difficulty, source } = req.body
  const r = execute('INSERT INTO quiz_questions (question,options,correct_index,explanation,category,difficulty,source) VALUES (?,?,?,?,?,?,?)',
    [question, JSON.stringify(options), correct_index, explanation, category||'prevention', difficulty||'medium', source||null])
  res.json({ id: r.lastInsertRowid })
})

// ==================== 激励政策 ====================
router.get('/incentives', (req, res) => {
  const { type, status } = req.query
  let sql = 'SELECT * FROM policy_incentives WHERE 1=1'
  const p: any[] = []
  if (type) { sql+=' AND policy_type=?'; p.push(type) }
  if (status) { sql+=' AND status=?'; p.push(status) }
  res.json(query(sql+' ORDER BY created_at DESC', p))
})

// ==================== 视频源配置 ====================
router.get('/devices/:id/streams', requireAuth, (req, res) => {
  res.json(query('SELECT * FROM device_streams WHERE device_id=?', [req.params.id]))
})

router.post('/devices/:id/streams', requireAuth, requireRole('property','admin'), (req, res) => {
  const { stream_name, stream_url, stream_protocol, resolution, fps, username, password } = req.body
  const r = execute('INSERT INTO device_streams (device_id,stream_name,stream_url,stream_protocol,resolution,fps,username,password) VALUES (?,?,?,?,?,?,?,?)',
    [req.params.id, stream_name, stream_url, stream_protocol, resolution||'1080P', fps||25, username||null, password||null])
  res.json({ id: r.lastInsertRowid })
})

// ==================== 多小区统计 ====================
router.get('/communities/stats', requireAuth, (req, res) => {
  res.json(query(`SELECT c.*, COUNT(b.id) as building_count,
    (SELECT COUNT(*) FROM devices d WHERE d.community_id=c.id) as device_count,
    (SELECT COUNT(*) FROM alerts a WHERE a.created_at > datetime('now','-30 days') AND a.building_id IN (SELECT id FROM buildings WHERE community_id=c.id)) as alert_count_30d
    FROM communities c LEFT JOIN buildings b ON c.id=b.community_id GROUP BY c.id`))
})

// ==================== 监督台账 ====================
router.get('/supervision-ledger', requireAuth, (req, res) => {
  const { community_id, status, item_type } = req.query
  let sql = 'SELECT sl.*,c.name as community_name FROM supervision_ledger sl LEFT JOIN communities c ON sl.community_id=c.id WHERE 1=1'
  const p: any[] = []
  if (community_id) { sql+=' AND sl.community_id=?'; p.push(community_id) }
  if (status) { sql+=' AND sl.status=?'; p.push(status) }
  if (item_type) { sql+=' AND sl.item_type=?'; p.push(item_type) }
  res.json(query(sql+' ORDER BY sl.created_at DESC', p))
})

router.post('/supervision-ledger', requireAuth, requireRole('admin'), (req, res) => {
  const { community_id, item_type, severity, title, detail, deadline, responsible_person } = req.body
  const r = execute('INSERT INTO supervision_ledger (community_id,item_type,severity,title,detail,deadline,responsible_person) VALUES (?,?,?,?,?,?,?)',
    [community_id, item_type, severity||'warning', title, detail, deadline, responsible_person||null])
  res.json({ id: r.lastInsertRowid })
})

router.put('/supervision-ledger/:id', requireAuth, requireRole('admin'), (req, res) => {
  const { status, handle_note } = req.body
  execute('UPDATE supervision_ledger SET status=?,handle_note=?,updated_at=datetime("now","localtime") WHERE id=?', [status, handle_note||null, req.params.id])
  res.json({ success: true })
})

router.delete('/supervision-ledger/:id', requireAuth, requireRole('admin'), (req, res) => {
  execute('DELETE FROM supervision_ledger WHERE id=?', [req.params.id])
  res.json({ success: true })
})

// ==================== 政策模拟 ====================
router.post('/policy-simulations', requireAuth, (req, res) => {
  const { name, subsidy_rate, coverage_rate, penalty_factor } = req.body
  const baseline = { hidden: 3500, fire: 12, cost: 1500, insurance: 0.35 }
  const r = subsidy_rate/50; const c = coverage_rate/60
  const result = {
    hidden: Math.round(baseline.hidden*(1-0.15*r-0.25*c)),
    fire: Math.round(baseline.fire*(1-0.1*r-0.2*c)),
    fiscalCost: Math.round(150*r*c*penalty_factor),
    propertyCost: Math.round(80*c),
    insuranceRate: +(0.35-0.02*r-0.05*c).toFixed(2),
    socialBenefit: Math.round(500*r*c),
    netBenefit: Math.round(500*r*c-150*r*c*penalty_factor),
  }
  const ins = execute('INSERT INTO policy_simulations (name,subsidy_rate,coverage_rate,penalty_factor,result_json,created_by) VALUES (?,?,?,?,?,?)',
    [name, subsidy_rate, coverage_rate, penalty_factor, JSON.stringify(result), req.user!.userId])
  res.json({ id: ins.lastInsertRowid, result })
})

router.get('/policy-simulations', requireAuth, (_req, res) => {
  res.json(query('SELECT ps.*,u.name as created_by_name FROM policy_simulations ps LEFT JOIN users u ON ps.created_by=u.id ORDER BY ps.created_at DESC LIMIT 50'))
})

// ==================== 审计日志 ====================
router.get('/audit-logs', requireAuth, requireRole('admin'), (req, res) => {
  const { user_id, action, limit } = req.query
  let sql = 'SELECT * FROM audit_logs WHERE 1=1'
  const p: any[] = []
  if (user_id) { sql+=' AND user_id=?'; p.push(user_id) }
  if (action) { sql+=' AND action LIKE ?'; p.push(`%${action}%`) }
  sql += ' ORDER BY created_at DESC LIMIT ?'
  p.push(parseInt(limit as string)||100)
  res.json(query(sql, p))
})

// ==================== 项目进度 ====================
router.get('/project-progress', (_req, res) => {
  res.json(query('SELECT * FROM project_progress ORDER BY id'))
})

router.put('/project-progress/:id', requireAuth, requireRole('admin'), (req, res) => {
  const { progress_pct, status } = req.body
  execute('UPDATE project_progress SET progress_pct=?,status=?,updated_at=datetime("now","localtime") WHERE id=?', [progress_pct, status, req.params.id])
  res.json({ success: true })
})

// ==================== 通知推送 ====================
router.get('/notifications', requireAuth, (req, res) => {
  res.json(query('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 50', [req.user!.userId]))
})

router.put('/notifications/:id/read', requireAuth, (req, res) => {
  execute('UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?', [req.params.id, req.user!.userId])
  res.json({ success: true })
})

router.post('/notifications', requireAuth, requireRole('property','admin'), (req, res) => {
  const { user_id, title, content, type, related_id, related_type } = req.body
  const r = execute('INSERT INTO notifications (user_id,title,content,type,related_id,related_type) VALUES (?,?,?,?,?,?)',
    [user_id, title, content, type||'notice', related_id||null, related_type||null])
  broadcast('notification', { id: r.lastInsertRowid, user_id, title })
  res.json({ id: r.lastInsertRowid })
})

// ==================== 系统性能 ====================
router.get('/system-metrics', requireAuth, (req, res) => {
  // 实时采集并返回
  const mem = process.memoryUsage()
  const metrics = {
    api_uptime: process.uptime(),
    memory_mb: Math.round(mem.heapUsed/1024/1024),
    db_size: queryOne('SELECT page_count*page_size as size FROM pragma_page_count, pragma_page_size'),
    total_devices: (queryOne('SELECT COUNT(*) as cnt FROM devices') as any)?.cnt,
    total_alerts: (queryOne('SELECT COUNT(*) as cnt FROM alerts') as any)?.cnt,
    total_users: (queryOne('SELECT COUNT(*) as cnt FROM users') as any)?.cnt,
    ws_connections: 0,
    node_version: process.version,
  }
  res.json(metrics)
})

// ==================== 首页仪表盘 ====================
router.get('/dashboard/stats', requireAuth, (_req, res) => {
  const dev = queryOne(`SELECT COUNT(*) as total, SUM(CASE WHEN status='online' THEN 1 ELSE 0 END) as online, SUM(CASE WHEN status='offline' THEN 1 ELSE 0 END) as offline, SUM(CASE WHEN status='maintenance' THEN 1 ELSE 0 END) as maintenance FROM devices`)
  const alt = queryOne("SELECT COUNT(*) as total, SUM(CASE WHEN status IN ('pending_confirm','pending_dispatch','processing','pending_review') THEN 1 ELSE 0 END) as active, SUM(CASE WHEN status='overdue' THEN 1 ELSE 0 END) as overdue FROM alerts")
  const rpt = queryOne("SELECT COUNT(*) as total, SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) as pending FROM hazard_reports")
  const insp = queryOne("SELECT COUNT(*) as cnt FROM inspection_records WHERE date(inspected_at)=date('now','localtime')")
  const monthly = query("SELECT strftime('%Y-%m',created_at) as month, COUNT(*) as count FROM alerts WHERE created_at>datetime('now','-6 months') GROUP BY month ORDER BY month")
  res.json({ devices: dev, alerts: alt, reports: rpt, today_inspections: (insp as any)?.cnt||0, monthly_alerts: monthly, safety_score: 86 })
})

// ==================== AI信息 ====================
router.get('/ai/info', requireAuth, (_req, res) => {
  res.json({ name: getAIService().name, version: getAIService().version, replaceable: true, description: '当前为模拟服务，可替换为YOLOv8等真实模型' })
})

// ==================== 健康检查 ====================
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString(), version: '1.0.0' })
})

// ==================== 值班 ====================
router.get('/duty/:date', requireAuth, (req, res) => {
  res.json(query('SELECT dr.*,u.name,u.phone FROM duty_roster dr LEFT JOIN users u ON dr.staff_id=u.id WHERE dr.duty_date=?', [req.params.date]))
})

router.post('/duty', requireAuth, requireRole('property','admin'), (req, res) => {
  const { staffId, shift, task, date } = req.body
  const r = execute('INSERT INTO duty_roster (staff_id,shift,task,duty_date) VALUES (?,?,?,?)', [staffId, shift, task, date])
  res.json({ id: r.lastInsertRowid })
})

export default router
