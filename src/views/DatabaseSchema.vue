<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeTable = ref('users')

interface TableColumn { name: string; type: string; comment: string; key: string }
interface DbTable { name: string; label: string; desc: string; columns: TableColumn[]; rows: string }

const tables: DbTable[] = [
  {
    name: 'users', label: '👤 用户表', desc: '居民、物业人员、管理员统一存储，通过role字段区分身份',
    columns: [
      { name: 'id', type: 'BIGINT PK', comment: '用户ID，自增主键', key: 'PK' },
      { name: 'phone', type: 'VARCHAR(20)', comment: '手机号（脱敏存储前6位+后4位）', key: 'UQ' },
      { name: 'name', type: 'VARCHAR(50)', comment: '真实姓名（前台脱敏展示）', key: '' },
      { name: 'role', type: "ENUM('resident','property','admin')", comment: '角色：居民/物业/管理员', key: 'IDX' },
      { name: 'building_id', type: 'BIGINT FK', comment: '关联楼栋（居民）或管辖小区（物业/管理）', key: 'FK' },
      { name: 'unit', type: 'VARCHAR(20)', comment: '单元号', key: '' },
      { name: 'floor', type: 'INT', comment: '楼层', key: '' },
      { name: 'password_hash', type: 'VARCHAR(255)', comment: 'bcrypt加密的密码哈希', key: '' },
      { name: 'credit_score', type: 'INT DEFAULT 100', comment: '消防信用积分', key: '' },
      { name: 'avatar_url', type: 'VARCHAR(500)', comment: '头像URL', key: '' },
      { name: 'created_at', type: 'DATETIME', comment: '注册时间', key: 'IDX' },
      { name: 'updated_at', type: 'DATETIME', comment: '更新时间', key: '' },
      { name: 'is_deleted', type: 'TINYINT DEFAULT 0', comment: '软删除标记', key: '' },
    ],
    rows: '~1,500/小区（80%注册率）',
  },
  {
    name: 'buildings', label: '🏢 楼栋表', desc: '小区楼栋基础信息',
    columns: [
      { name: 'id', type: 'BIGINT PK', comment: '楼栋ID', key: 'PK' },
      { name: 'community_id', type: 'BIGINT FK', comment: '所属小区', key: 'FK' },
      { name: 'name', type: 'VARCHAR(50)', comment: '楼栋名称（如"1栋"）', key: '' },
      { name: 'total_floors', type: 'INT', comment: '总层数', key: '' },
      { name: 'units_per_floor', type: 'INT', comment: '每层户数', key: '' },
      { name: 'building_type', type: "ENUM('tower','slab','mixed')", comment: '建筑类型', key: '' },
      { name: 'has_fire_elevator', type: 'TINYINT', comment: '是否有消防电梯', key: '' },
      { name: 'created_at', type: 'DATETIME', comment: '创建时间', key: '' },
    ],
    rows: '每小区6-10栋',
  },
  {
    name: 'door_devices', label: '🚪 三门设备表', desc: '防火门/单元门/地库门的门磁传感器设备',
    columns: [
      { name: 'id', type: 'BIGINT PK', comment: '设备ID', key: 'PK' },
      { name: 'device_sn', type: 'VARCHAR(64)', comment: '设备序列号（NB-IoT IMEI）', key: 'UQ' },
      { name: 'name', type: 'VARCHAR(100)', comment: '设备名称', key: '' },
      { name: 'door_type', type: "ENUM('fire_door','unit_door','garage_door')", comment: '门的类型', key: 'IDX' },
      { name: 'building_id', type: 'BIGINT FK', comment: '所在楼栋', key: 'FK' },
      { name: 'floor', type: 'INT', comment: '所在楼层（-1=地库）', key: '' },
      { name: 'location_desc', type: 'VARCHAR(200)', comment: '位置描述', key: '' },
      { name: 'status', type: "ENUM('normal','abnormal','offline')", comment: '设备状态', key: 'IDX' },
      { name: 'is_closed', type: 'TINYINT', comment: '当前是否关闭（0开启/1关闭）', key: '' },
      { name: 'open_duration', type: 'INT DEFAULT 0', comment: '当前开启时长（秒）', key: '' },
      { name: 'temperature', type: 'DECIMAL(5,2)', comment: '温度传感器读数（°C）', key: '' },
      { name: 'smoke_ppm', type: 'DECIMAL(6,2)', comment: '烟雾传感器读数（ppm）', key: '' },
      { name: 'battery_pct', type: 'TINYINT', comment: '电池电量百分比', key: '' },
      { name: 'signal_strength', type: 'TINYINT', comment: 'NB-IoT信号强度', key: '' },
      { name: 'firmware_ver', type: 'VARCHAR(20)', comment: '固件版本', key: '' },
      { name: 'install_date', type: 'DATE', comment: '安装日期', key: '' },
      { name: 'last_heartbeat', type: 'DATETIME', comment: '最后心跳时间', key: 'IDX' },
      { name: 'mqtt_topic', type: 'VARCHAR(200)', comment: 'MQTT订阅主题', key: '' },
    ],
    rows: '~180个/小区（6栋×28层+单元门+地库）',
  },
  {
    name: 'alerts', label: '🔔 告警记录表', desc: '系统自动告警+AI检测告警，全生命周期跟踪',
    columns: [
      { name: 'id', type: 'BIGINT PK', comment: '告警ID', key: 'PK' },
      { name: 'alert_type', type: "ENUM('fire','smoke','door_open','obstacle','ebike','cable_well','temperature','battery_low')", comment: '告警类型', key: 'IDX' },
      { name: 'severity', type: "ENUM('critical','warning','info')", comment: '严重程度', key: 'IDX' },
      { name: 'title', type: 'VARCHAR(200)', comment: '告警标题', key: '' },
      { name: 'description', type: 'TEXT', comment: '告警描述', key: '' },
      { name: 'location', type: 'VARCHAR(200)', comment: '发生位置', key: '' },
      { name: 'door_device_id', type: 'BIGINT FK', comment: '关联门设备（可为空）', key: 'FK' },
      { name: 'camera_id', type: 'BIGINT FK', comment: '关联摄像头（可为空）', key: 'FK' },
      { name: 'ai_confidence', type: 'DECIMAL(3,2)', comment: 'AI检测置信度', key: '' },
      { name: 'screenshot_url', type: 'VARCHAR(500)', comment: '现场截图（30天自动删除）', key: '' },
      { name: 'status', type: "ENUM('pending','processing','resolved')", comment: '处理状态', key: 'IDX' },
      { name: 'assigned_to', type: 'BIGINT FK', comment: '指派处理人（物业人员ID）', key: 'FK' },
      { name: 'handle_note', type: 'TEXT', comment: '处理说明', key: '' },
      { name: 'handle_time', type: 'DATETIME', comment: '处理完成时间', key: '' },
      { name: 'escalated', type: 'TINYINT DEFAULT 0', comment: '是否已上报119', key: '' },
      { name: 'created_at', type: 'DATETIME', comment: '告警生成时间', key: 'IDX' },
    ],
    rows: '~100-150条/月/小区',
  },
  {
    name: 'camera_devices', label: '📹 摄像头设备表', desc: '7种协议接入的摄像头统一管理',
    columns: [
      { name: 'id', type: 'BIGINT PK', comment: '摄像头ID', key: 'PK' },
      { name: 'name', type: 'VARCHAR(100)', comment: '摄像头名称', key: '' },
      { name: 'location', type: 'VARCHAR(200)', comment: '安装位置', key: '' },
      { name: 'camera_type', type: "ENUM('unit','garage','fire_door','hallway')", comment: '监控类型', key: '' },
      { name: 'protocol', type: "ENUM('RTSP','ONVIF','RTMP','MJPEG','GB28181','HIK_SDK','DAHUA_SDK')", comment: '接入协议', key: '' },
      { name: 'ip_address', type: 'VARCHAR(45)', comment: 'IP地址', key: '' },
      { name: 'port', type: 'INT', comment: '端口', key: '' },
      { name: 'stream_url', type: 'VARCHAR(500)', comment: '拉流地址（加密存储）', key: '' },
      { name: 'brand', type: 'VARCHAR(50)', comment: '品牌', key: '' },
      { name: 'resolution', type: 'VARCHAR(20)', comment: '分辨率', key: '' },
      { name: 'fps', type: 'TINYINT', comment: '帧率', key: '' },
      { name: 'status', type: "ENUM('online','offline','maintenance')", comment: '状态', key: 'IDX' },
      { name: 'last_online', type: 'DATETIME', comment: '最后在线时间', key: '' },
    ],
    rows: '~22路/小区',
  },
  {
    name: 'hazard_reports', label: '📸 居民上报表', desc: '居民手机端提交的隐患上报（姓名手机号脱敏）',
    columns: [
      { name: 'id', type: 'BIGINT PK', comment: '上报ID', key: 'PK' },
      { name: 'user_id', type: 'BIGINT FK', comment: '上报人ID（仅内部关联用）', key: 'FK' },
      { name: 'display_name', type: 'VARCHAR(10)', comment: '展示名（脱敏，如"张**"）', key: '' },
      { name: 'report_type', type: "ENUM('door_not_closed','obstacle','ebike','smoke_smell','cable_well','fire_extinguisher','other')", comment: '上报类型', key: 'IDX' },
      { name: 'description', type: 'TEXT', comment: '详情描述', key: '' },
      { name: 'location', type: 'VARCHAR(200)', comment: '位置', key: '' },
      { name: 'images', type: 'JSON', comment: '图片URL列表（最多3张）', key: '' },
      { name: 'status', type: "ENUM('pending','processing','resolved')", comment: '处理状态', key: 'IDX' },
      { name: 'handler_note', type: 'TEXT', comment: '物业回复', key: '' },
      { name: 'created_at', type: 'DATETIME', comment: '上报时间', key: 'IDX' },
    ],
    rows: '~15-20条/月/小区',
  },
  {
    name: 'audit_logs', label: '📋 审计日志表', desc: '所有操作留痕，防篡改，保留180天',
    columns: [
      { name: 'id', type: 'BIGINT PK', comment: '日志ID', key: 'PK' },
      { name: 'user_id', type: 'BIGINT', comment: '操作人ID', key: 'IDX' },
      { name: 'user_name', type: 'VARCHAR(50)', comment: '操作人姓名', key: '' },
      { name: 'action', type: 'VARCHAR(100)', comment: '操作类型', key: 'IDX' },
      { name: 'detail', type: 'TEXT', comment: '操作详情', key: '' },
      { name: 'ip_address', type: 'VARCHAR(45)', comment: '操作IP', key: '' },
      { name: 'user_agent', type: 'VARCHAR(500)', comment: '设备信息', key: '' },
      { name: 'created_at', type: 'DATETIME', comment: '操作时间', key: 'IDX' },
    ],
    rows: '~500-1000条/天/小区',
  },
  {
    name: 'coordination_rules', label: '🔗 联动规则表', desc: '三门摄像头联动规则引擎配置',
    columns: [
      { name: 'id', type: 'BIGINT PK', comment: '规则ID', key: 'PK' },
      { name: 'name', type: 'VARCHAR(100)', comment: '规则名称', key: '' },
      { name: 'trigger_type', type: 'VARCHAR(50)', comment: '触发类型（fire/ebike/obstacle...）', key: 'IDX' },
      { name: 'trigger_camera_ids', type: 'JSON', comment: '触发摄像头ID列表', key: '' },
      { name: 'linked_camera_ids', type: 'JSON', comment: '联动摄像头ID列表', key: '' },
      { name: 'actions', type: 'JSON', comment: '联动动作序列', key: '' },
      { name: 'is_enabled', type: 'TINYINT DEFAULT 1', comment: '是否启用', key: '' },
      { name: 'priority', type: 'TINYINT', comment: '优先级（1最高）', key: '' },
    ],
    rows: '预设4条+自定义',
  },
]

function goBack() { router.back() }
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <span class="back-btn" @click="goBack">←</span>
      <span class="title">数据库架构设计</span>
    </div>

    <div class="page-body no-tab">
      <!-- 架构概览 -->
      <div class="card" style="background:linear-gradient(135deg,#1a1a2e,#2c3e50);color:#fff">
        <div class="card-title" style="color:#fff">🗄️ 数据库架构概览</div>
        <div class="db-overview">
          <div class="db-item"><span class="db-num">8</span><span>核心业务表</span></div>
          <div class="db-item"><span class="db-num">MySQL 8.0</span><span>关系型数据库</span></div>
          <div class="db-item"><span class="db-num">Redis 7</span><span>缓存+会话</span></div>
          <div class="db-item"><span class="db-num">InfluxDB</span><span>时序数据（传感器）</span></div>
        </div>
        <p style="font-size:12px;opacity:0.7;margin-top:8px">读写分离 · 主从复制 · 每日增量备份 · 30天全量归档</p>
      </div>

      <!-- 数据安全说明 -->
      <div class="card" style="border-left:4px solid var(--success)">
        <div class="flex gap-8">
          <span style="font-size:28px">🔐</span>
          <div style="font-size:13px;line-height:1.6">
            <strong>数据安全措施</strong>
            <p style="color:var(--text-secondary);margin:4px 0 0">
              • 密码：bcrypt加盐哈希（cost=12），不可逆<br>
              • 手机号：AES-256-GCM加密存储，前台脱敏展示<br>
              • 视频截图：独立存储卷，30天自动过期删除<br>
              • 审计日志：append-only写入，物理不可删除<br>
              • 传输：全链路TLS 1.3 + API签名校验
            </p>
          </div>
        </div>
      </div>

      <!-- 表列表 -->
      <div class="card">
        <div class="card-title">📊 数据表结构</div>
        <div class="table-tabs">
          <div v-for="t in tables" :key="t.name" class="ttab" :class="{active:activeTable===t.name}" @click="activeTable=t.name">
            {{ t.label.split(' ')[1] }}
          </div>
        </div>

        <div v-for="t in tables.filter(x=>x.name===activeTable)" :key="t.name">
          <div class="table-header mt-8">
            <span class="table-name">{{ t.label }}</span>
            <span class="badge badge-info">{{ t.rows }}</span>
          </div>
          <p class="table-desc">{{ t.desc }}</p>

          <div class="column-table">
            <div class="col-header">
              <span class="col-name">字段名</span><span class="col-type">类型</span><span class="col-comment">说明</span>
            </div>
            <div v-for="c in t.columns" :key="c.name" class="col-row">
              <span class="col-name">
                <span v-if="c.key==='PK'" class="key-badge pk">PK</span>
                <span v-else-if="c.key==='FK'" class="key-badge fk">FK</span>
                <span v-else-if="c.key==='UQ'" class="key-badge uq">UQ</span>
                <span v-else-if="c.key==='IDX'" class="key-badge idx">IDX</span>
                {{ c.name }}
              </span>
              <span class="col-type"><code>{{ c.type }}</code></span>
              <span class="col-comment">{{ c.comment }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 索引策略 -->
      <div class="card">
        <div class="card-title">⚡ 索引与性能策略</div>
        <div class="idx-list">
          <div class="idx-item">🔍 高频查询字段（role, status, alert_type, created_at）均建立B+Tree索引</div>
          <div class="idx-item">📊 告警表按月分区（PARTITION BY RANGE），历史数据自动归档</div>
          <div class="idx-item">💾 Redis缓存热点数据：设备最新状态、用户会话、未处理告警数</div>
          <div class="idx-item">⏱️ InfluxDB存储传感器时序数据（温度/烟雾），支持毫秒级聚合查询</div>
          <div class="idx-item">🗂️ 审计日志表append-only设计，无UPDATE/DELETE操作，写入性能极优化</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.db-overview { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 8px; }
.db-item { display: flex; flex-direction: column; align-items: center; padding: 10px 4px; background: rgba(255,255,255,0.08); border-radius: 8px; }
.db-num { font-size: 18px; font-weight: 700; }
.db-item span:last-child { font-size: 10px; opacity: 0.6; margin-top: 2px; }

.table-tabs { display: flex; gap: 4px; flex-wrap: wrap; }
.ttab { padding: 4px 10px; font-size: 11px; border-radius: 12px; background: var(--bg); cursor: pointer; transition: all 0.2s; }
.ttab.active { background: var(--primary); color: #fff; }

.table-header { display: flex; align-items: center; gap: 8px; }
.table-name { font-size: 16px; font-weight: 700; }
.table-desc { font-size: 12px; color: var(--text-secondary); margin: 6px 0 10px; line-height: 1.5; }

.column-table { font-size: 12px; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; }
.col-header, .col-row { display: grid; grid-template-columns: 1.5fr 1.5fr 2fr; gap: 4px; padding: 7px 8px; align-items: center; }
.col-header { background: #f8f9fa; font-weight: 600; font-size: 11px; color: var(--text-hint); }
.col-row { border-top: 1px solid var(--divider); }
.col-row:hover { background: #fafafa; }
.col-type code { font-size: 10px; background: #f0f0f0; padding: 2px 5px; border-radius: 3px; word-break: break-all; }
.col-comment { color: var(--text-secondary); font-size: 11px; }

.key-badge { display: inline-block; padding: 1px 4px; border-radius: 3px; font-size: 9px; font-weight: 700; margin-right: 4px; }
.pk { background: #fdebd0; color: #e67e22; }
.fk { background: #d5f5e3; color: #27ae60; }
.uq { background: #d6eaf8; color: #2980b9; }
.idx { background: #f5eef8; color: #8e44ad; }

.idx-list { display: flex; flex-direction: column; gap: 8px; }
.idx-item { padding: 10px; background: var(--bg); border-radius: 6px; font-size: 13px; line-height: 1.5; }
</style>
