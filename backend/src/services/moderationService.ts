/**
 * 内容审核服务 — 敏感词过滤 + 违规内容自动屏蔽
 *
 * 策略：
 * 1. 精确匹配敏感词 → 替换为 ***
 * 2. 正则匹配变体（如拼音、拆字） → 自动屏蔽
 * 3. 连续多次违规 → 临时禁言
 * 4. 审核日志记录
 */

// ====== 敏感词库 ======
const SENSITIVE_WORDS = [
  // 人身攻击/辱骂
  '傻逼', '脑残', '废物', '垃圾人', '变态', '人渣', '去死', '畜牲', '畜生',
  '混蛋', '王八蛋', '他妈的', '你妈的', '操你', 'fuck', 'shit', 'bitch',
  // 歧视性词汇
  '残疾', '弱智', '智障', '神经病', '疯子', '白痴', '蠢货',
  // 广告/引流
  '加微信', '加我wx', '加我QQ', '扫码', '私聊有优惠', '兼职赚钱',
  '免费领取', '点击链接', '关注公众号',
  // 违法违规
  '卖枪', '毒品', '赌博', '嫖娼', '招嫖', '办证', '发票代开',
  // 谣言/恐慌
  '要炸了', '烧死人了', '快跑', '恐怖袭击',
]

// 正则模式（匹配变体，如中间加空格/符号）
const SENSITIVE_PATTERNS = [
  /傻\s*[逼bī]|傻\s*[吊屌]|傻\s*叉/i,
  /[操草艹]\s*(你|尼|拟)\s*(妈|马|玛)/i,
  /[fF][uU][cC][kK]/,
  /[sS][hH][iI][tT]/,
  /[死屎]\s*(全|一)\s*家/,
  /(卖|代|办)\s*(枪|毒|发票|证)/,
  /微信\s*[:：]\s*\w+/,
  /加\s*(我|俺)\s*(微信|wx|v信|QQ)/i,
]

// 用户违规记录（生产环境存Redis）
const violationRecords = new Map<string, { count: number; lastTime: number; mutedUntil?: number }>()

const MAX_VIOLATIONS = 5          // 连续5次违规 → 禁言
const MUTE_DURATION = 30 * 60 * 1000  // 禁言30分钟

export interface ModerationResult {
  passed: boolean
  filteredContent: string
  originalContent: string
  violations: string[]
  isMuted: boolean
  reason?: string
}

export function moderate(userId: string, content: string): ModerationResult {
  const violations: string[] = []
  let filteredContent = content

  // 1. 检查是否被禁言
  const record = violationRecords.get(userId)
  if (record?.mutedUntil && Date.now() < record.mutedUntil) {
    const remaining = Math.ceil((record.mutedUntil - Date.now()) / 60000)
    return {
      passed: false, filteredContent: '', originalContent: content,
      violations: [], isMuted: true,
      reason: `您因多次违规发言被临时禁言，剩余 ${remaining} 分钟`,
    }
  }

  // 2. 精确匹配敏感词
  for (const word of SENSITIVE_WORDS) {
    if (content.includes(word)) {
      violations.push(word)
      filteredContent = filteredContent.replaceAll(word, '***')
    }
  }

  // 3. 正则匹配变体
  for (const pattern of SENSITIVE_PATTERNS) {
    const match = content.match(pattern)
    if (match) {
      violations.push(match[0])
      filteredContent = filteredContent.replace(pattern, '***')
    }
  }

  // 4. 如果内容被修改过，记录违规
  if (violations.length > 0) {
    const rec = violationRecords.get(userId) || { count: 0, lastTime: 0 }
    rec.count++
    rec.lastTime = Date.now()

    if (rec.count >= MAX_VIOLATIONS) {
      rec.mutedUntil = Date.now() + MUTE_DURATION
      return {
        passed: false, filteredContent, originalContent: content,
        violations, isMuted: true,
        reason: `您已累计违规 ${rec.count} 次，禁言30分钟`,
      }
    }

    violationRecords.set(userId, rec)
  } else {
    // 清空违规计数（一次正常发言重置）
    if (violationRecords.has(userId)) {
      const rec = violationRecords.get(userId)!
      if (Date.now() - rec.lastTime > 3600000) {
        violationRecords.delete(userId)
      }
    }
  }

  return {
    passed: violations.length === 0,
    filteredContent: violations.length > 0 ? filteredContent : content,
    originalContent: content,
    violations,
    isMuted: false,
  }
}

// 获取用户违规状态
export function getUserViolationStatus(userId: string) {
  const rec = violationRecords.get(userId)
  if (!rec) return { count: 0, isMuted: false }
  return {
    count: rec.count,
    isMuted: !!(rec.mutedUntil && Date.now() < rec.mutedUntil),
    mutedUntil: rec.mutedUntil,
  }
}

// 管理员解除禁言
export function unmuteUser(userId: string) {
  violationRecords.delete(userId)
}
