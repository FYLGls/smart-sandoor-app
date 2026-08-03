<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const tab = ref<'dispatch' | 'messages' | 'notice'>('dispatch')

const events = ref([
  { id: 'EV-001', title: '3栋15F防火门严重告警', level: '一级', time: '今天 10:30', status: '处置中',
    dispatch: [
      { role: '👤 15F居民', action: '收到APP推送：本层防火门异常，请勿惊慌，物业已接单', time: '10:31' },
      { role: '🏢 物业·李主管', action: '接单并分派张师傅，设置2小时整改期限', time: '10:32' },
      { role: '👷 张师傅·工程部', action: '到达现场，确认为闭门器弹簧断裂，申请配件', time: '10:50' },
      { role: '🛡️ 管理端', action: '监督平台自动跟踪：超时未完成将升级告警', time: '实时' },
    ] },
  { id: 'EV-002', title: '2栋楼道电动车充电举报', level: '特级', time: '今天 08:00', status: '已闭环',
    dispatch: [
      { role: '👤 刘洋·2栋居民', action: '社区动态发帖举报+拍照上传', time: '08:00' },
      { role: '👥 邻居·李美玲', action: '跟评确认："我也看到了"', time: '08:10' },
      { role: '🏢 物业·李主管', action: '收到告警+查看社区动态，分派王保安', time: '08:12' },
      { role: '👮 王保安·安保部', action: '现场处置，制止充电+没收设备', time: '08:25' },
      { role: '👤 刘洋·举报人', action: '收到APP推送："您举报的问题已处理"', time: '09:00' },
    ] },
])

const notices = ref([
  { title: '关于开展高层住宅消防安全专项整治的通知', from: '区消防大队', time: '2026-07-10', level: '重要' },
  { title: '关于组织物业消防管理人员培训的通知', from: '市住建局', time: '2026-07-08', level: '普通' },
  { title: '关于做好夏季高温火灾防控工作的通知', from: '街道办', time: '2026-07-05', level: '紧急' },
])

const messages = ref([
  { from: '李主管·物业', to: '张师傅·工程部', content: 'WO-001工单请优先处理，15F防火门影响整栋楼安全', time: '10:35' },
  { from: '王管理员·消防大队', to: '李主管·物业', content: '你小区3栋20F设备离线7天，请本周内修复并反馈', time: '昨天' },
  { from: '张师傅·工程部', to: '李主管·物业', content: 'WO-004灭火器更换已完成，请安排复核', time: '昨天' },
])

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header"><span class="back-btn" @click="goBack">←</span><span class="title">协同处置中心</span></div>

    <div class="co-tabs">
      <div class="cot" :class="{active:tab==='dispatch'}" @click="tab='dispatch'">⚡ 联动指挥</div>
      <div class="cot" :class="{active:tab==='messages'}" @click="tab='messages'">💬 跨角色消息</div>
      <div class="cot" :class="{active:tab==='notice'}" @click="tab='notice'">📢 通知公告</div>
    </div>

    <div class="page-body no-tab">
      <template v-if="tab==='dispatch'">
        <div v-for="ev in events" :key="ev.id" class="card event-card" :class="{'event-active':ev.status==='处置中'}">
          <div class="flex-between mb-8"><span class="font-bold">{{ ev.id }} · {{ ev.title }}</span><span class="badge" :class="ev.level==='特级'?'badge-danger':'badge-warning'">{{ ev.level }}响应</span></div>
          <div class="dispatch-flow">
            <div v-for="(d,i) in ev.dispatch" :key="i" class="df-step">
              <div class="df-dot" :class="{done:i<ev.dispatch.length-1,current:i===ev.dispatch.length-1}"></div>
              <div v-if="i<ev.dispatch.length-1" class="df-line"></div>
              <div class="df-content">
                <strong>{{ d.role }}</strong>
                <p>{{ d.action }}</p>
                <span class="text-hint font-sm">{{ d.time }}</span>
              </div>
            </div>
          </div>
        </div>
      </template>

      <template v-if="tab==='messages'">
        <div v-for="(m,i) in messages" :key="i" class="card msg-card">
          <div class="flex-between mb-4"><span class="font-bold">{{ m.from }}</span><span class="text-hint font-sm">{{ m.time }}</span></div>
          <div class="msg-to text-hint font-sm mb-4">→ {{ m.to }}</div>
          <p style="font-size:13px;margin:0;line-height:1.5">{{ m.content }}</p>
        </div>
      </template>

      <template v-if="tab==='notice'">
        <div v-for="n in notices" :key="n.title" class="card notice-card" :class="{'notice-urgent':n.level==='紧急','notice-important':n.level==='重要'}">
          <div class="flex-between mb-4"><span class="badge" :class="n.level==='紧急'?'badge-danger':n.level==='重要'?'badge-warning':'badge-info'">{{ n.level }}</span><span class="text-hint font-sm">{{ n.time }}</span></div>
          <strong>{{ n.title }}</strong>
          <p class="text-hint font-sm mt-2">发布单位：{{ n.from }}</p>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.co-tabs { display: flex; margin: 0 12px 4px; background: #fff; border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow-sm); }
.cot { flex: 1; text-align: center; padding: 8px; font-size: 12px; cursor: pointer; color: var(--text-secondary); border-bottom: 2px solid transparent; transition: all 0.2s; }
.cot.active { color: var(--primary); border-bottom-color: var(--primary); font-weight: 600; }

.event-card { border-left: 3px solid #eee; }
.event-card.event-active { border-left-color: var(--primary); }

.dispatch-flow { position: relative; padding-left: 14px; }
.df-step { position: relative; padding-bottom: 12px; padding-left: 16px; }
.df-dot { position: absolute; left: -8px; top: 4px; width: 12px; height: 12px; border-radius: 50%; border: 2px solid #ddd; background: #fff; }
.df-dot.done { background: var(--success); border-color: var(--success); }
.df-dot.current { background: var(--primary); border-color: var(--primary); box-shadow: 0 0 6px var(--primary); }
.df-line { position: absolute; left: -3px; top: 16px; width: 2px; height: calc(100% - 16px); background: #ddd; }
.df-content strong { font-size: 13px; }
.df-content p { font-size: 12px; color: var(--text-secondary); margin: 2px 0; line-height: 1.4; }

.msg-card { border-left: 3px solid var(--secondary); }
.msg-to { }

.notice-card { border-left: 3px solid #eee; }
.notice-urgent { border-left-color: var(--primary); background: #fff5f5; }
.notice-important { border-left-color: var(--warning); }
</style>
