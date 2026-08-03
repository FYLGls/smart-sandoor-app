<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeTab = ref<'overview' | 'privacy' | 'compliance' | 'audit'>('overview')

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">数据安全与隐私保护</span>
    </div>

    <div class="sec-tabs">
      <div class="stab" :class="{active:activeTab==='overview'}" @click="activeTab='overview'">🔒 安全概览</div>
      <div class="stab" :class="{active:activeTab==='privacy'}" @click="activeTab='privacy'">👤 隐私保护</div>
      <div class="stab" :class="{active:activeTab==='compliance'}" @click="activeTab='compliance'">📜 合规认证</div>
      <div class="stab" :class="{active:activeTab==='audit'}" @click="activeTab='audit'">📋 审计日志</div>
    </div>

    <div class="page-body no-tab">
      <!-- ====== 安全概览 ====== -->
      <template v-if="activeTab==='overview'">
        <div class="card security-banner">
          <div class="banner-icon">🛡️</div>
          <div>
            <h3 style="margin:0">系统安全等级：<span style="color:#27ae60">等保二级</span></h3>
            <p style="font-size:12px;color:rgba(255,255,255,0.7);margin:4px 0 0">符合GB/T 22239-2019 信息安全技术网络安全等级保护要求</p>
          </div>
        </div>

        <div class="card">
          <div class="card-title">🔐 数据安全防护体系</div>
          <div class="sec-grid">
            <div class="sec-card">
              <div class="sec-icon">🔑</div>
              <div class="sec-name">传输加密</div>
              <div class="sec-desc">全链路TLS 1.3加密，摄像头RTSP流采用SRTP隧道传输，杜绝中间人攻击和视频流劫持</div>
              <span class="badge badge-success">TLS 1.3 + SRTP</span>
            </div>
            <div class="sec-card">
              <div class="sec-icon">🗄️</div>
              <div class="sec-name">存储加密</div>
              <div class="sec-desc">所有数据AES-256-GCM加密存储，密钥由硬件安全模块(HSM)管理，即使硬盘被盗数据也无法解密</div>
              <span class="badge badge-success">AES-256-GCM</span>
            </div>
            <div class="sec-card">
              <div class="sec-icon">👥</div>
              <div class="sec-name">访问控制</div>
              <div class="sec-desc">基于RBAC的三级权限模型：居民仅看本户数据、物业看本小区、管理端看辖区聚合统计</div>
              <span class="badge badge-info">RBAC三级权限</span>
            </div>
            <div class="sec-card">
              <div class="sec-icon">🏠</div>
              <div class="sec-name">本地化部署</div>
              <div class="sec-desc">支持私有化部署，视频数据和居民信息不出小区服务器，从根本上杜绝云端泄露风险</div>
              <span class="badge badge-warning">数据不出小区</span>
            </div>
            <div class="sec-card">
              <div class="sec-icon">🕵️</div>
              <div class="sec-name">数据脱敏</div>
              <div class="sec-desc">居民上报自动脱敏：姓名显示为"张**"、手机号显示为"138****6789"，物业仅看到脱敏后信息</div>
              <span class="badge badge-info">自动脱敏</span>
            </div>
            <div class="sec-card">
              <div class="sec-icon">📹</div>
              <div class="sec-name">视频安全</div>
              <div class="sec-desc">监控视频仅在检测到异常时留存截图，日常画面不存储不传输。截图保存30天后自动删除</div>
              <span class="badge badge-info">最小化留存</span>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">⚡ 实时安全状态</div>
          <div class="status-grid">
            <div class="status-row"><span>🔐 加密状态</span><span class="text-success">● 正常运行</span></div>
            <div class="status-row"><span>🛡️ 防火墙</span><span class="text-success">● 正常运行</span></div>
            <div class="status-row"><span>🔍 入侵检测</span><span class="text-success">● 正常运行</span></div>
            <div class="status-row"><span>📋 日志审计</span><span class="text-success">● 正常运行</span></div>
            <div class="status-row"><span>💾 自动备份</span><span class="text-success">● 最近一次：今天 03:00</span></div>
            <div class="status-row"><span>🔄 灾备切换</span><span class="text-hint">○ 待命状态</span></div>
          </div>
        </div>
      </template>

      <!-- ====== 隐私保护 ====== -->
      <template v-if="activeTab==='privacy'">
        <div class="card">
          <div class="card-title">👤 居民隐私保护措施</div>
          <div class="privacy-list">
            <div class="p-item">
              <div class="p-num">01</div>
              <div class="p-content">
                <strong>最小化采集原则</strong>
                <p>仅采集消防监测必需的传感器数据和上报信息，不收集居民身份、人脸、行踪轨迹等敏感个人信息</p>
              </div>
            </div>
            <div class="p-item">
              <div class="p-num">02</div>
              <div class="p-content">
                <strong>上报信息自动脱敏</strong>
                <p>居民提交隐患上报时，姓名自动脱敏为"张**"格式，手机号仅保留前3后4位。物业人员无法看到完整个人信息</p>
              </div>
            </div>
            <div class="p-item">
              <div class="p-num">03</div>
              <div class="p-content">
                <strong>摄像头隐私保护</strong>
                <p>摄像头仅部署于公共区域（单元入口、楼道、地库），不涉及住户室内。AI检测仅在设备端运行，不传输原始视频流到云端</p>
              </div>
            </div>
            <div class="p-item">
              <div class="p-num">04</div>
              <div class="p-content">
                <strong>数据使用透明化</strong>
                <p>居民可在APP内查看"我的数据"——了解哪些数据被采集、存储多久、用于什么目的。随时可申请数据导出或删除</p>
              </div>
            </div>
            <div class="p-item">
              <div class="p-num">05</div>
              <div class="p-content">
                <strong>未成年人保护</strong>
                <p>不对14岁以下未成年人单独采集信息。消防答题功能不记录答题者年龄或身份信息</p>
              </div>
            </div>
          </div>
        </div>

        <div class="card" style="border-left:4px solid var(--success)">
          <div class="flex gap-8">
            <span style="font-size:32px">✅</span>
            <div>
              <strong>隐私保护承诺</strong>
              <p style="font-size:13px;color:var(--text-secondary);line-height:1.6;margin-top:4px">
                本系统严格遵守《中华人民共和国个人信息保护法》（2021年11月1日施行），
                遵循"告知-同意"、"最小必要"、"目的限制"等核心原则。
                任何居民有权随时撤回同意并要求删除其个人数据。
              </p>
            </div>
          </div>
        </div>
      </template>

      <!-- ====== 合规认证 ====== -->
      <template v-if="activeTab==='compliance'">
        <div class="card">
          <div class="card-title">📜 法律法规合规矩阵</div>
          <div class="comp-grid">
            <div class="comp-card done">
              <div class="comp-check">✓</div>
              <strong>《个人信息保护法》</strong>
              <p>最小化采集、脱敏展示、可撤回同意、可删除数据</p>
            </div>
            <div class="comp-card done">
              <div class="comp-check">✓</div>
              <strong>《数据安全法》</strong>
              <p>数据分类分级管理、全链路加密、定期安全评估</p>
            </div>
            <div class="comp-card done">
              <div class="comp-check">✓</div>
              <strong>《网络安全法》</strong>
              <p>等保二级认证、入侵检测、7×24安全监控</p>
            </div>
            <div class="comp-card done">
              <div class="comp-check">✓</div>
              <strong>《消防法》</strong>
              <p>消防设施监测标准、火灾预警联动规范</p>
            </div>
            <div class="comp-card done">
              <div class="comp-check">✓</div>
              <strong>GB 35181-2025</strong>
              <p>重大火灾隐患判定规则新国标</p>
            </div>
            <div class="comp-card done">
              <div class="comp-check">✓</div>
              <strong>《高层民用建筑消防安全管理规定》</strong>
              <p>防火门管理、电动车禁入、消防通道畅通</p>
            </div>
            <div class="comp-card done">
              <div class="comp-check">✓</div>
              <strong>GB/T 22239-2019</strong>
              <p>网络安全等级保护基本要求（等保2.0）</p>
            </div>
            <div class="comp-card done">
              <div class="comp-check">✓</div>
              <strong>GB/T 35273-2020</strong>
              <p>个人信息安全规范</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">🏆 安全认证（可在交付时取得）</div>
          <div class="cert-list">
            <div class="cert-item">🛡️ 网络安全等级保护二级认证</div>
            <div class="cert-item">🔒 ISO/IEC 27001 信息安全管理体系</div>
            <div class="cert-item">👤 ISO/IEC 27701 隐私信息管理体系</div>
            <div class="cert-item">📋 软件著作权登记证书</div>
            <div class="cert-item">🏢 第三方渗透测试报告</div>
          </div>
        </div>
      </template>

      <!-- ====== 审计日志 ====== -->
      <template v-if="activeTab==='audit'">
        <div class="card">
          <div class="card-title">📋 操作审计日志（最近50条）</div>
          <div class="audit-table">
            <div class="audit-header">
              <span class="a-time">时间</span><span class="a-user">操作人</span><span class="a-action">操作</span><span class="a-result">结果</span>
            </div>
            <div class="audit-row" v-for="i in 15" :key="i">
              <span class="a-time">{{ ['10:32:15','10:28:40','10:15:03','09:55:22','09:30:00','09:12:18','08:45:33','08:20:07','08:05:51','07:50:14','07:35:29','07:20:46','07:05:12','06:50:38','06:35:01'][i-1] }}</span>
              <span class="a-user">{{ ['李主管','系统','张师傅','系统','系统','李主管','系统','系统','王管理员','系统','张师傅','系统','李主管','系统','系统'][i-1] }}</span>
              <span class="a-action">{{ ['标记告警已解决','自动生成烟雾告警','完成巡检任务','夜间自动备份','传感器心跳检测','接单处理告警','门状态快照保存','防火墙规则更新','审核居民上报','门磁电量预警','处理居民上报','数据完整性校验','导出巡检报告','日志归档','证书自动续期'][i-1] }}</span>
              <span class="a-result text-success">✓ 成功</span>
            </div>
          </div>
          <div class="text-hint font-sm mt-8 text-center">审计日志防篡改 · 保留180天 · 不可删除</div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.sec-tabs { display: flex; margin: 0 12px 4px; background: #fff; border-radius: var(--radius); overflow-x: auto; box-shadow: var(--shadow-sm); }
.stab { flex: 1; text-align: center; padding: 8px 4px; font-size: 11px; cursor: pointer; color: var(--text-secondary); border-bottom: 2px solid transparent; white-space: nowrap; transition: all 0.2s; }
.stab.active { color: var(--primary); border-bottom-color: var(--primary); font-weight: 600; }

.security-banner { background: linear-gradient(135deg,#1a5276,#2980b9)!important; color: #fff; display: flex; gap: 12px; align-items: center; }
.banner-icon { font-size: 40px; }

.sec-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.sec-card { background: var(--bg); border-radius: var(--radius-sm); padding: 12px; }
.sec-icon { font-size: 28px; margin-bottom: 4px; }
.sec-name { font-weight: 700; font-size: 14px; margin-bottom: 4px; }
.sec-desc { font-size: 11px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 6px; }

.status-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--divider); font-size: 13px; }
.status-row:last-child { border-bottom: none; }

.privacy-list { display: flex; flex-direction: column; gap: 12px; }
.p-item { display: flex; gap: 12px; }
.p-num { width: 32px; height: 32px; border-radius: 50%; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; flex-shrink: 0; }
.p-content strong { display: block; margin-bottom: 2px; }
.p-content p { font-size: 12px; color: var(--text-secondary); line-height: 1.5; margin: 0; }

.comp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.comp-card { background: var(--bg); border-radius: var(--radius-sm); padding: 12px; }
.comp-card.done { border-left: 3px solid var(--success); }
.comp-check { width: 20px; height: 20px; border-radius: 50%; background: var(--success); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 12px; margin-bottom: 4px; }
.comp-card strong { font-size: 13px; display: block; margin-bottom: 2px; }
.comp-card p { font-size: 10px; color: var(--text-secondary); line-height: 1.4; margin: 0; }

.cert-list { display: flex; flex-direction: column; gap: 8px; }
.cert-item { padding: 10px; background: var(--bg); border-radius: var(--radius-sm); font-size: 13px; }

.audit-table { font-size: 11px; }
.audit-header, .audit-row { display: grid; grid-template-columns: 64px 56px 1fr 48px; gap: 4px; padding: 6px 0; border-bottom: 1px solid var(--divider); align-items: center; }
.audit-header { font-weight: 600; color: var(--text-hint); font-size: 10px; }
.a-time { color: var(--text-hint); }
.a-user { font-weight: 500; }
.a-action { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.a-result { text-align: right; font-weight: 500; }
</style>
