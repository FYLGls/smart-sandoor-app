<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeTab = ref<'readiness' | 'arch' | 'roadmap'>('readiness')

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header"><span class="back-btn" @click="goBack">←</span><span class="title">落地就绪评估</span></div>

    <div class="dg-tabs">
      <div class="dgt" :class="{active:activeTab==='readiness'}" @click="activeTab='readiness'">✅ 就绪清单</div>
      <div class="dgt" :class="{active:activeTab==='arch'}" @click="activeTab='arch'">🏗️ 生产架构</div>
      <div class="dgt" :class="{active:activeTab==='roadmap'}" @click="activeTab='roadmap'">🗺️ 落地路线图</div>
    </div>

    <div class="page-body no-tab">
      <!-- ====== 就绪清单 ====== -->
      <template v-if="activeTab==='readiness'">
        <div class="card" style="background:linear-gradient(135deg,#1a1a2e,#2c3e50);color:#fff">
          <h3 style="margin:0;color:#fff">📊 当前就绪度评估</h3>
          <div class="score-big mt-8">{{ 75 }}%</div>
          <p style="font-size:13px;opacity:0.7;margin:4px 0 0">前端原型已完成 · 后端待开发 · 可进入MVP开发阶段</p>
        </div>

        <div class="card">
          <div class="card-title">✅ 已完成（前端）</div>
          <div class="checklist">
            <div class="cl-item done"><span>✓</span> 三端UI：居民端10页 + 物业端9页 + 管理端4页 + 通用7页 = 30页</div>
            <div class="cl-item done"><span>✓</span> 登录鉴权：三端统一登录 + 角色路由守卫 + 会话持久化</div>
            <div class="cl-item done"><span>✓</span> 三门监测：防火门/单元门/地库门实时状态+传感器数据</div>
            <div class="cl-item done"><span>✓</span> AI监控界面：实时画面+检测框+4路通道+6类目标检测UI</div>
            <div class="cl-item done"><span>✓</span> 告警闭环：工单中心（判级→分派→整改→复核→销项）</div>
            <div class="cl-item done"><span>✓</span> 社区互动：匿名上报+点赞+评论+物业回复</div>
            <div class="cl-item done"><span>✓</span> 财税激励：政策库+激励对象+治理成效+投入收益测算</div>
            <div class="cl-item done"><span>✓</span> 政策模拟：补贴/覆盖率/处罚力度可调节+效果预测</div>
            <div class="cl-item done"><span>✓</span> 三门联动：4个联动场景+跨摄像头协作流程</div>
            <div class="cl-item done"><span>✓</span> 值班管理：排班日历+责任到人+通讯录</div>
            <div class="cl-item done"><span>✓</span> 数据安全：8表设计+安全中心+隐私保护+审计日志</div>
            <div class="cl-item done"><span>✓</span> 系统架构：容量计算+扩展方案+协议支持</div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">🔧 待开发（后端/基础设施）</div>
          <div class="checklist">
            <div class="cl-item pending"><span>⟳</span> <strong>后端API服务</strong>：Node.js/Python FastAPI，RESTful + WebSocket</div>
            <div class="cl-item pending"><span>⟳</span> <strong>数据库部署</strong>：MySQL 8.0 + Redis 7 + InfluxDB（时序数据）</div>
            <div class="cl-item pending"><span>⟳</span> <strong>用户认证系统</strong>：JWT + bcrypt + 短信验证码 + 微信授权登录</div>
            <div class="cl-item pending"><span>⟳</span> <strong>摄像头接入层</strong>：MediaMTX/FFmpeg转码RTSP → WebRTC，对接海康/大华SDK</div>
            <div class="cl-item pending"><span>⟳</span> <strong>AI检测引擎</strong>：YOLOv8训练+部署（火焰/烟雾/电动车/杂物/门状态）</div>
            <div class="cl-item pending"><span>⟳</span> <strong>消息推送</strong>：WebSocket实时推送 + 微信小程序订阅消息 + 短信</div>
            <div class="cl-item pending"><span>⟳</span> <strong>物联网接入</strong>：MQTT Broker（EMQX），NB-IoT门磁设备对接</div>
            <div class="cl-item pending"><span>⟳</span> <strong>内容管理系统</strong>：消防知识/政策新闻后台编辑+定时发布</div>
            <div class="cl-item pending"><span>⟳</span> <strong>云部署</strong>：阿里云/腾讯云ECS + CDN + SSL + 等保二级认证</div>
            <div class="cl-item pending"><span>⟳</span> <strong>消防119接口</strong>：对接消防指挥中心API（需要政府协调）</div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">💡 可以直接用于</div>
          <div class="use-cases">
            <div class="uc">🏆 <strong>挑战杯/大创答辩演示</strong> — 前端完整，打开即用，30个页面覆盖全流程</div>
            <div class="uc">📝 <strong>软件著作权申请</strong> — 代码量远超3000行门槛，功能模块完整</div>
            <div class="uc">🎤 <strong>项目路演/投资人展示</strong> — 交互原型可直接演示核心功能</div>
            <div class="uc">📋 <strong>需求验证/用户测试</strong> — 可找物业公司进行可用性测试</div>
            <div class="uc">🔬 <strong>论文/研究报告</strong> — 财税激励+三门治理的研究已有产品化呈现</div>
          </div>
        </div>
      </template>

      <!-- ====== 生产架构 ====== -->
      <template v-if="activeTab==='arch'">
        <div class="card">
          <div class="card-title">🏗️ 生产环境部署架构</div>
          <div class="arch-diagram">
            <div class="arch-layer client">
              <div class="arch-label">客户端层</div>
              <div class="arch-boxes">
                <div class="ab">微信小程序</div><div class="ab">APP (uni-app)</div><div class="ab">PC网页</div>
              </div>
            </div>
            <div class="arch-arrow">↓ HTTPS/TLS 1.3 + WSS</div>
            <div class="arch-layer gateway">
              <div class="arch-label">接入层</div>
              <div class="arch-boxes">
                <div class="ab">Nginx反向代理</div><div class="ab">CDN加速</div><div class="ab">SSL证书</div>
              </div>
            </div>
            <div class="arch-arrow">↓</div>
            <div class="arch-layer service">
              <div class="arch-label">服务层（可横向扩展）</div>
              <div class="arch-boxes">
                <div class="ab">API服务<br>(Node/FastAPI)</div><div class="ab">WebSocket<br>实时推送</div><div class="ab">AI推理<br>(YOLO+GPU)</div><div class="ab">MQTT Broker<br>(EMQX)</div>
              </div>
            </div>
            <div class="arch-arrow">↓</div>
            <div class="arch-layer data">
              <div class="arch-label">数据层</div>
              <div class="arch-boxes">
                <div class="ab">MySQL 8.0<br>业务数据</div><div class="ab">Redis 7<br>缓存/会话</div><div class="ab">InfluxDB<br>传感器时序</div><div class="ab">MinIO<br>截图/文件</div>
              </div>
            </div>
            <div class="arch-arrow">↓</div>
            <div class="arch-layer device">
              <div class="arch-label">设备层</div>
              <div class="arch-boxes">
                <div class="ab">IP摄像头<br>(RTSP/ONVIF)</div><div class="ab">NB-IoT门磁</div><div class="ab">烟感/温感</div>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">💻 推荐技术栈</div>
          <div class="tech-table">
            <div class="trow"><span>前端</span><span>Vue 3 + TypeScript + Vite（已完成） → 打包为H5/小程序/APP</span></div>
            <div class="trow"><span>后端</span><span>Node.js (Express/Fastify) 或 Python (FastAPI)</span></div>
            <div class="trow"><span>数据库</span><span>MySQL 8.0 + Redis 7 + InfluxDB</span></div>
            <div class="trow"><span>视频</span><span>MediaMTX(RTSP→WebRTC) + FFmpeg</span></div>
            <div class="trow"><span>AI</span><span>YOLOv8 (PyTorch) + TensorRT加速</span></div>
            <div class="trow"><span>IoT</span><span>EMQX MQTT Broker</span></div>
            <div class="trow"><span>部署</span><span>Docker + K8s（可先单机Docker Compose）</span></div>
            <div class="trow"><span>监控</span><span>Prometheus + Grafana</span></div>
          </div>
        </div>

        <div class="card" style="border-left:4px solid var(--warning)">
          <strong>💡 最低可运行部署（MVP）</strong>
          <p style="font-size:13px;line-height:1.6;color:var(--text-secondary);margin:6px 0 0">
            一台4核8G云服务器 + Docker Compose 即可运行：<br>
            • Nginx + API服务 + MySQL + Redis<br>
            • 1路摄像头接入（RTSP拉流 + 截图AI分析）<br>
            • 微信小程序前端（H5打包）<br>
            • 总成本：约 300-500元/月（云服务器）
          </p>
        </div>
      </template>

      <!-- ====== 落地路线图 ====== -->
      <template v-if="activeTab==='roadmap'">
        <div class="card" v-for="(phase, idx) in [
          { name:'第1阶段：MVP（1-2个月）', icon:'🚀', items:['搭建后端API框架（FastAPI/Express）','MySQL建表+基础CRUD','用户注册登录+JWT认证','1-2路摄像头RTSP接入+截图','AI火焰/烟雾检测模型部署','消防知识CMS后台','微信小程序打包上线','阳光花园小区试点部署'] },
          { name:'第2阶段：完善（3-4个月）', icon:'🔧', items:['全量摄像头接入+三门联动','MQTT门磁设备对接+实时告警','工单闭环流程上线','财税激励模块数据对接','居民积分系统上线','数据安全+审计日志完善','3-5个小区推广'] },
          { name:'第3阶段：规模化（5-8个月）', icon:'📈', items:['管理端辖区大屏上线','政策模拟沙盘正式版','多小区数据分析+排名','维保单位管理+考核','保险联动接口对接','20+小区覆盖','等保二级认证+渗透测试'] },
        ]" :key="phase.name">
          <div class="card-title">{{ phase.icon }} {{ phase.name }}</div>
          <div class="phase-items">
            <div v-for="(item, i) in phase.items" :key="i" class="phase-item">
              <span class="phase-num">{{ i+1 }}</span><span>{{ item }}</span>
            </div>
          </div>
        </div>

        <div class="card" style="border-left:4px solid var(--success)">
          <strong>🎯 当前状态</strong>
          <p style="font-size:13px;line-height:1.6;color:var(--text-secondary);margin:6px 0 0">
            前端原型已100%完成（30页面·135模块·10000+行代码）。后端开发可在1-2个月内完成MVP。课程项目/比赛答辩可直接使用现有前端演示。如需真实部署，建议从MVP阶段启动。
          </p>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.dg-tabs { display: flex; margin: 0 12px 4px; background: #fff; border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow-sm); }
.dgt { flex: 1; text-align: center; padding: 8px; font-size: 12px; cursor: pointer; color: var(--text-secondary); border-bottom: 2px solid transparent; transition: all 0.2s; }
.dgt.active { color: #1a5276; border-bottom-color: #1a5276; font-weight: 600; }

.score-big { font-size: 56px; font-weight: 700; }

.checklist { display: flex; flex-direction: column; gap: 6px; }
.cl-item { display: flex; gap: 8px; padding: 6px 0; font-size: 13px; border-bottom: 1px solid var(--divider); align-items: flex-start; }
.cl-item:last-child { border-bottom: none; }
.cl-item span { width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0; }
.cl-item.done span { background: var(--success-light); color: var(--success); }
.cl-item.pending span { background: #fef5e7; color: var(--warning); }

.use-cases { display: flex; flex-direction: column; gap: 8px; }
.uc { padding: 10px; background: var(--bg); border-radius: 8px; font-size: 13px; line-height: 1.5; }

.arch-diagram { font-size: 12px; }
.arch-layer { margin-bottom: 8px; padding: 10px; background: var(--bg); border-radius: 8px; }
.arch-label { font-size: 10px; color: var(--text-hint); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 1px; }
.arch-boxes { display: flex; gap: 6px; flex-wrap: wrap; }
.ab { padding: 8px 10px; background: #fff; border-radius: 6px; text-align: center; font-size: 11px; font-weight: 500; box-shadow: var(--shadow-sm); white-space: pre-line; line-height: 1.4; flex: 1; min-width: 60px; }
.arch-arrow { text-align: center; color: var(--text-hint); padding: 4px 0; font-size: 14px; }
.arch-layer.client { border-left: 3px solid var(--secondary); }
.arch-layer.gateway { border-left: 3px solid #9b59b6; }
.arch-layer.service { border-left: 3px solid var(--warning); }
.arch-layer.data { border-left: 3px solid var(--success); }
.arch-layer.device { border-left: 3px solid var(--primary); }

.tech-table { display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
.trow { display: grid; grid-template-columns: 60px 1fr; gap: 8px; padding: 8px 0; border-bottom: 1px solid var(--divider); }
.trow span:first-child { font-weight: 600; color: var(--text-hint); }

.phase-items { display: flex; flex-direction: column; gap: 6px; }
.phase-item { display: flex; gap: 8px; align-items: flex-start; font-size: 13px; padding: 4px 0; }
.phase-num { width: 22px; height: 22px; border-radius: 50%; background: var(--secondary); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
</style>
