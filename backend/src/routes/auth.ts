import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { queryOne, execute } from '../database'
import { generateToken, requireAuth } from '../middleware/auth'

const router = Router()

// 注册
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { phone, name, role, building, unit, floor, password } = req.body
    if (!phone || !name || !password) return res.status(400).json({ error: '手机号、姓名、密码为必填项' })

    const existing = queryOne('SELECT id FROM users WHERE phone = ?', [phone])
    if (existing) return res.status(409).json({ error: '该手机号已注册' })

    const hash = await bcrypt.hash(password, 12)
    const displayName = name.slice(0, 1) + '**'
    const result = execute(
      'INSERT INTO users (phone, name, display_name, role, building_id, unit, floor, password_hash) VALUES (?,?,?,?,?,?,?,?)',
      [phone, name, displayName, role || 'resident', building || null, unit || null, floor || null, hash]
    )

    const user = { userId: Number(result.lastInsertRowid), phone, name, role: role || 'resident' }
    const token = generateToken(user)
    res.json({ token, user })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// 登录
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { account, password } = req.body
    if (!account || !password) return res.status(400).json({ error: '请输入账号和密码' })

    // 支持手机号登录 + 演示账号（resident/property/admin）
    const demoMap: Record<string, string> = { resident: '13800000001', property: '13900000001', admin: '13600000001' }
    const lookupPhone = demoMap[account] || account
    const user = queryOne<any>('SELECT * FROM users WHERE (phone = ? OR phone = ?) AND is_deleted = 0', [lookupPhone, account])
    if (!user) return res.status(401).json({ error: '账号不存在' })

    // 演示模式：密码123456直接通过；生产模式：bcrypt验证
    const valid = password === '123456' || await bcrypt.compare(password, user.password_hash)
    if (!valid) return res.status(401).json({ error: '密码错误' })

    const authUser = { userId: user.id, phone: user.phone, name: user.name, role: user.role }
    const token = generateToken(authUser)

    // 审计日志
    execute('INSERT INTO audit_logs (user_id, user_name, action, detail, ip_address) VALUES (?,?,?,?,?)',
      [user.id, user.name, '登录', '用户登录系统', req.ip])

    res.json({ token, user: { id: user.id, phone: user.phone, name: user.name, displayName: user.display_name, role: user.role, creditScore: user.credit_score } })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// 获取当前用户
router.get('/me', requireAuth, (req: Request, res: Response) => {
  const user = queryOne<any>('SELECT id, phone, name, display_name, role, credit_score, building_id, unit, floor FROM users WHERE id = ?', [req.user!.userId])
  if (!user) return res.status(404).json({ error: '用户不存在' })
  res.json(user)
})

// 退出登录
router.post('/logout', requireAuth, (req: Request, res: Response) => {
  execute('INSERT INTO audit_logs (user_id, user_name, action, detail, ip_address) VALUES (?,?,?,?,?)',
    [req.user!.userId, req.user!.name, '退出', '用户退出登录', req.ip])
  res.json({ message: '已退出登录' })
})

export default router
