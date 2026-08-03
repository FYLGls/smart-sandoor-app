import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'fire_safety.db')
const dataDir = path.dirname(DB_PATH)
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

const db = new Database(DB_PATH)
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

export function initDatabase() {
  db.exec(`

    -- ====== 小区/楼栋 ======
    CREATE TABLE IF NOT EXISTS communities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name VARCHAR(100) NOT NULL,
      address VARCHAR(200),
      total_buildings INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS buildings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      community_id INTEGER NOT NULL,
      name VARCHAR(50) NOT NULL,
      total_floors INTEGER NOT NULL DEFAULT 28,
      units_per_floor INTEGER NOT NULL DEFAULT 4,
      building_type TEXT CHECK(building_type IN ('tower','slab','mixed')) DEFAULT 'tower',
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (community_id) REFERENCES communities(id)
    );

    -- ====== 用户表 ======
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone VARCHAR(20) UNIQUE NOT NULL,
      name VARCHAR(50) NOT NULL,
      display_name VARCHAR(10) NOT NULL,
      role TEXT CHECK(role IN ('resident','property','admin')) NOT NULL DEFAULT 'resident',
      community_id INTEGER,
      building_id INTEGER,
      unit VARCHAR(20),
      floor INTEGER,
      password_hash VARCHAR(255) NOT NULL,
      credit_score INTEGER DEFAULT 100,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      updated_at DATETIME DEFAULT (datetime('now','localtime')),
      is_deleted INTEGER DEFAULT 0,
      FOREIGN KEY (community_id) REFERENCES communities(id),
      FOREIGN KEY (building_id) REFERENCES buildings(id)
    );

    -- ====== 统一设备表（摄像头/传感器/门磁） ======
    CREATE TABLE IF NOT EXISTS devices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_sn VARCHAR(64) UNIQUE NOT NULL,
      device_name VARCHAR(100) NOT NULL,
      device_type TEXT CHECK(device_type IN ('camera','sensor','door_magnet','smoke_detector','temperature_sensor')) NOT NULL,
      vendor VARCHAR(50),
      model VARCHAR(50),
      community_id INTEGER,
      building_id INTEGER,
      location_desc VARCHAR(200),
      door_type TEXT CHECK(door_type IN ('unit_door','garage_door','fire_door','hallway','elevator','other')),
      floor INTEGER,
      -- 视频源（camera专用）
      stream_url VARCHAR(500),
      stream_protocol TEXT CHECK(stream_protocol IN ('RTSP','ONVIF','RTMP','MJPEG','GB28181','HIK_SDK','DAHUA_SDK','LOCAL_CAM','LOCAL_VIDEO','IMAGE_SEQ')),
      -- 状态
      status TEXT CHECK(status IN ('online','offline','maintenance','unconfigured')) DEFAULT 'unconfigured',
      battery_pct INTEGER,
      signal_strength INTEGER,
      -- 识别策略（camera专用）
      detection_enabled INTEGER DEFAULT 0,
      detection_types TEXT DEFAULT '["fire","smoke","ebike","obstacle","door_open"]',
      alert_threshold REAL DEFAULT 0.75,
      -- 心跳与元数据
      last_heartbeat DATETIME,
      firmware_ver VARCHAR(20),
      mqtt_topic VARCHAR(200),
      remark TEXT,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      updated_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (community_id) REFERENCES communities(id),
      FOREIGN KEY (building_id) REFERENCES buildings(id)
    );

    -- ====== 统一告警表（标准化AI输出接口） ======
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      -- 来源
      device_id INTEGER,
      source_type TEXT CHECK(source_type IN ('ai_detection','sensor_trigger','resident_report','manual','third_party','system')) NOT NULL DEFAULT 'ai_detection',
      -- 告警内容
      alert_type TEXT NOT NULL,
      severity TEXT CHECK(severity IN ('critical','warning','info')) NOT NULL DEFAULT 'warning',
      title VARCHAR(200) NOT NULL,
      description TEXT,
      location_desc VARCHAR(200),
      building_id INTEGER,
      floor INTEGER,
      -- AI检测结果
      ai_confidence REAL,
      ai_model_version VARCHAR(20),
      screenshot_url VARCHAR(500),
      raw_detection_data TEXT,
      -- 处置状态机：pending_confirm→pending_dispatch→processing→pending_review→completed/false_alarm/overdue
      status TEXT CHECK(status IN ('pending_confirm','pending_dispatch','processing','pending_review','completed','false_alarm','overdue')) DEFAULT 'pending_confirm',
      -- 处置记录
      assigned_to INTEGER,
      handle_note TEXT,
      fix_images TEXT DEFAULT '[]',
      handle_time DATETIME,
      review_by INTEGER,
      review_note TEXT,
      review_time DATETIME,
      escalated INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      updated_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (device_id) REFERENCES devices(id),
      FOREIGN KEY (building_id) REFERENCES buildings(id),
      FOREIGN KEY (assigned_to) REFERENCES users(id),
      FOREIGN KEY (review_by) REFERENCES users(id)
    );

    -- ====== 隐患上报表 ======
    CREATE TABLE IF NOT EXISTS hazard_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      display_name VARCHAR(10) NOT NULL,
      report_type TEXT NOT NULL,
      description TEXT NOT NULL,
      location_desc VARCHAR(200),
      images TEXT DEFAULT '[]',
      status TEXT CHECK(status IN ('pending','processing','resolved')) DEFAULT 'pending',
      handler_note TEXT,
      likes INTEGER DEFAULT 0,
      liked_by TEXT DEFAULT '[]',
      is_moderated INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- ====== 评论表 ======
    CREATE TABLE IF NOT EXISTS report_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      display_name VARCHAR(10) NOT NULL,
      content TEXT NOT NULL,
      is_property INTEGER DEFAULT 0,
      is_moderated INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (report_id) REFERENCES hazard_reports(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- ====== 审计日志 ======
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      user_name VARCHAR(50),
      action VARCHAR(100) NOT NULL,
      detail TEXT,
      ip_address VARCHAR(45),
      created_at DATETIME DEFAULT (datetime('now','localtime'))
    );

    -- ====== 值班表 ======
    CREATE TABLE IF NOT EXISTS duty_roster (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      staff_id INTEGER NOT NULL,
      shift TEXT CHECK(shift IN ('morning','afternoon','night')) NOT NULL,
      task TEXT,
      duty_date DATE NOT NULL,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (staff_id) REFERENCES users(id)
    );

    -- ====== 视频源配置表（与devices解耦，一个设备可配置多路视频源） ======
    CREATE TABLE IF NOT EXISTS device_streams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER NOT NULL,
      stream_name VARCHAR(100),
      stream_url VARCHAR(500),
      stream_protocol TEXT CHECK(stream_protocol IN ('RTSP','ONVIF','RTMP','MJPEG','GB28181','HIK_SDK','DAHUA_SDK','LOCAL_CAM','LOCAL_VIDEO','IMAGE_SEQ','WEBRTC')),
      resolution VARCHAR(20) DEFAULT '1080P',
      fps INTEGER DEFAULT 25,
      is_primary INTEGER DEFAULT 1,
      username VARCHAR(50),
      password VARCHAR(100),
      status TEXT CHECK(status IN ('active','inactive','error')) DEFAULT 'active',
      last_test_time DATETIME,
      test_latency_ms INTEGER,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (device_id) REFERENCES devices(id)
    );

    -- ====== 工单日志表（记录工单每一步流转） ======
    CREATE TABLE IF NOT EXISTS work_order_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      work_order_id INTEGER NOT NULL,
      from_status VARCHAR(30),
      to_status VARCHAR(30) NOT NULL,
      action VARCHAR(100) NOT NULL,
      operator_id INTEGER,
      operator_name VARCHAR(50),
      note TEXT,
      images TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (work_order_id) REFERENCES alerts(id),
      FOREIGN KEY (operator_id) REFERENCES users(id)
    );

    -- ====== 消防知识文章表 ======
    CREATE TABLE IF NOT EXISTS knowledge_articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title VARCHAR(200) NOT NULL,
      summary VARCHAR(500),
      content TEXT NOT NULL,
      category TEXT CHECK(category IN ('policy','case','guide','tech','hot_news')) DEFAULT 'guide',
      cover_image VARCHAR(500),
      source VARCHAR(100),
      author VARCHAR(50),
      publish_time DATETIME DEFAULT (datetime('now','localtime')),
      read_count INTEGER DEFAULT 0,
      like_count INTEGER DEFAULT 0,
      is_published INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      updated_at DATETIME DEFAULT (datetime('now','localtime'))
    );

    -- ====== 巡检记录表 ======
    CREATE TABLE IF NOT EXISTS inspection_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inspector_id INTEGER NOT NULL,
      device_id INTEGER,
      building_id INTEGER,
      location_desc VARCHAR(200),
      inspection_type TEXT CHECK(inspection_type IN ('daily','weekly','monthly','special','emergency')) DEFAULT 'daily',
      check_items TEXT NOT NULL DEFAULT '[]',
      result TEXT CHECK(result IN ('pass','fail','partial','na')) DEFAULT 'pass',
      issues_found TEXT,
      actions_taken TEXT,
      images TEXT DEFAULT '[]',
      inspected_at DATETIME DEFAULT (datetime('now','localtime')),
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (inspector_id) REFERENCES users(id),
      FOREIGN KEY (device_id) REFERENCES devices(id),
      FOREIGN KEY (building_id) REFERENCES buildings(id)
    );

    -- ====== 激励政策表 ======
    CREATE TABLE IF NOT EXISTS policy_incentives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      policy_name VARCHAR(200) NOT NULL,
      policy_type TEXT CHECK(policy_type IN ('subsidy','tax_reduction','insurance','credit','reward','special_fund')) NOT NULL,
      authority VARCHAR(100),
      description TEXT NOT NULL,
      condition_text TEXT,
      benefit_detail TEXT,
      status TEXT CHECK(status IN ('active','pilot','pending','expired')) DEFAULT 'active',
      applicable_objects TEXT DEFAULT '["property","resident","community","third_party"]',
      effective_date DATE,
      expiry_date DATE,
      created_at DATETIME DEFAULT (datetime('now','localtime'))
    );

    -- ====== 插入演示数据 ======
    -- ====== 答题题库表 ======
    CREATE TABLE IF NOT EXISTS quiz_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      options TEXT NOT NULL,
      correct_index INTEGER NOT NULL,
      explanation TEXT,
      category TEXT CHECK(category IN ('escape','prevention','equipment','regulation','daily')) DEFAULT 'prevention',
      difficulty TEXT CHECK(difficulty IN ('easy','medium','hard')) DEFAULT 'medium',
      source VARCHAR(200),
      created_at DATETIME DEFAULT (datetime('now','localtime'))
    );

    -- ====== 楼道传感器数据表（mock真实结构） ======
    CREATE TABLE IF NOT EXISTS hallway_sensors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      building_id INTEGER NOT NULL,
      floor INTEGER NOT NULL,
      location_desc VARCHAR(200),
      smoke_ppm REAL DEFAULT 0,
      temperature REAL DEFAULT 25,
      has_obstacle INTEGER DEFAULT 0,
      has_ebike INTEGER DEFAULT 0,
      cable_well_status TEXT CHECK(cable_well_status IN ('sealed','damaged','open')) DEFAULT 'sealed',
      door_closed INTEGER DEFAULT 1,
      battery_pct INTEGER DEFAULT 85,
      signal_strength INTEGER DEFAULT 90,
      recorded_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (building_id) REFERENCES buildings(id)
    );

    -- ====== 监督台账表 ======
    CREATE TABLE IF NOT EXISTS supervision_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      community_id INTEGER NOT NULL,
      item_type TEXT CHECK(item_type IN ('alert_overdue','device_offline','inspection_missed','report_unhandled','rectification_overdue','other')) NOT NULL,
      severity TEXT CHECK(severity IN ('critical','warning','info')) DEFAULT 'warning',
      title VARCHAR(200) NOT NULL,
      detail TEXT,
      deadline DATE,
      status TEXT CHECK(status IN ('pending','overdue','processing','done')) DEFAULT 'pending',
      responsible_person VARCHAR(50),
      handle_note TEXT,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      updated_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (community_id) REFERENCES communities(id)
    );

    -- ====== 政策模拟方案存储表 ======
    CREATE TABLE IF NOT EXISTS policy_simulations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name VARCHAR(200) NOT NULL,
      subsidy_rate REAL DEFAULT 50,
      coverage_rate REAL DEFAULT 60,
      penalty_factor REAL DEFAULT 1,
      result_json TEXT,
      created_by INTEGER,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    -- ====== 项目进度表 ======
    CREATE TABLE IF NOT EXISTS project_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phase_name VARCHAR(100) NOT NULL,
      description TEXT,
      progress_pct REAL DEFAULT 0,
      status TEXT CHECK(status IN ('not_started','in_progress','completed','blocked')) DEFAULT 'not_started',
      assignee VARCHAR(50),
      start_date DATE,
      end_date DATE,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      updated_at DATETIME DEFAULT (datetime('now','localtime'))
    );

    -- ====== 系统性能指标表 ======
    CREATE TABLE IF NOT EXISTS system_metrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      metric_name VARCHAR(50) NOT NULL,
      metric_value REAL,
      unit VARCHAR(20),
      recorded_at DATETIME DEFAULT (datetime('now','localtime'))
    );

    -- ====== 通知推送表 ======
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      title VARCHAR(200) NOT NULL,
      content TEXT,
      type TEXT CHECK(type IN ('alert','reminder','notice','system')) DEFAULT 'notice',
      is_read INTEGER DEFAULT 0,
      related_id INTEGER,
      related_type VARCHAR(50),
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- ====== 多小区数据 ======
    INSERT OR IGNORE INTO communities (id, name, address, total_buildings) VALUES
      (1, '阳光花园小区', 'XX市XX区阳光路100号', 6),
      (2, '翠苑新城', 'XX市XX区翠苑路50号', 4),
      (3, '锦绣花园', 'XX市XX区锦绣路88号', 8),
      (4, '金域华府', 'XX市XX区金域路20号', 3),
      (5, '龙湖名邸', 'XX市XX区龙湖路66号', 5);

    INSERT OR IGNORE INTO buildings (id, community_id, name, total_floors, units_per_floor) VALUES
      (1, 1, '1栋', 28, 4), (2, 1, '2栋', 28, 4), (3, 1, '3栋', 28, 4),
      (4, 2, '1栋', 26, 4), (5, 2, '2栋', 26, 4),
      (6, 3, '1栋', 32, 4), (7, 3, '2栋', 32, 4), (8, 3, '3栋', 30, 4),
      (9, 4, '1栋', 18, 4), (10, 5, '1栋', 24, 6);

    INSERT OR IGNORE INTO users (id, phone, name, display_name, role, community_id, password_hash) VALUES
      (1, '13800000001', '张先生', '张**', 'resident', 1, '$2a$10$dummy'),
      (2, '13900000001', '李主管', '李主管', 'property', 1, '$2a$10$dummy'),
      (3, '13600000001', '王管理员', '王管理员', 'admin', 1, '$2a$10$dummy');

    -- 演示设备：8台
    INSERT OR IGNORE INTO devices (id, device_sn, device_name, device_type, vendor, model, community_id, building_id, location_desc, door_type, floor, stream_protocol, status, detection_enabled) VALUES
      (1, 'CAM-001', '1栋单元门摄像头', 'camera', '海康威视', 'DS-2CD2047G2-L', 1, 1, '1栋1层单元入口', 'unit_door', 1, 'RTSP', 'online', 1),
      (2, 'CAM-002', '地库入口摄像头', 'camera', '大华', 'IPC-HDW5442TM-AS', 1, 2, 'B1层地库入口', 'garage_door', -1, 'RTSP', 'online', 1),
      (3, 'CAM-003', '3栋8F防火门摄像头', 'camera', '宇视', 'IPC-B1241-I', 1, 3, '3栋8F电梯前室', 'fire_door', 8, 'ONVIF', 'online', 1),
      (4, 'CAM-004', '1栋15F楼道摄像头', 'camera', '海康威视', 'DS-2CD2047G2-L', 1, 1, '1栋15F楼道', 'hallway', 15, 'RTSP', 'maintenance', 1),
      (5, 'SENSOR-001', '1栋8F防火门门磁', 'door_magnet', '小米', 'MJ-DoorSensor', 1, 1, '1栋8F电梯前室防火门', 'fire_door', 8, NULL, 'online', 0),
      (6, 'SENSOR-002', '3栋15F烟感', 'smoke_detector', '海康威视', 'NP-FY200', 1, 3, '3栋15F走廊', 'hallway', 15, NULL, 'online', 0),
      (7, 'SENSOR-003', '2栋B1温感', 'temperature_sensor', '大华', 'DHI-HY-SM01', 1, 2, '2栋B1层地库', 'garage_door', -1, NULL, 'online', 0),
      (8, 'CAM-005', '2栋5F电梯厅摄像头', 'camera', 'TP-Link', 'TL-IPC546HP', 1, 2, '2栋5F电梯厅', 'elevator', 5, 'RTSP', 'offline', 0);

    -- 演示告警
    INSERT OR IGNORE INTO alerts (id, device_id, source_type, alert_type, severity, title, description, location_desc, building_id, floor, ai_confidence, status, assigned_to, created_at) VALUES
      (1, 3, 'ai_detection', 'door_open', 'warning', '防火门长时间未关闭', '3栋8F防火门持续开启超1小时，存在烟囱效应风险', '3栋8F电梯前室', 3, 8, 0.91, 'processing', 2, '2026-07-13 09:00:00'),
      (2, 1, 'ai_detection', 'ebike', 'critical', '电动车进入楼道', '1栋单元门检测到电动车进入', '1栋1层单元入口', 1, 1, 0.88, 'pending_dispatch', NULL, '2026-07-13 08:30:00'),
      (3, 2, 'ai_detection', 'smoke', 'warning', '地库烟雾浓度异常', 'B1地库烟雾传感器浓度偏高', 'B1层地库', 2, -1, 0.76, 'pending_confirm', NULL, '2026-07-13 10:00:00');

    -- 工单日志演示
    INSERT OR IGNORE INTO work_order_logs (id, work_order_id, from_status, to_status, action, operator_id, operator_name, note) VALUES
      (1, 1, NULL, 'pending_confirm', 'AI检测生成告警', NULL, '系统', '置信度0.91，自动标记为待确认'),
      (2, 1, 'pending_confirm', 'pending_dispatch', '确认为真实告警', 2, '李主管', '确认为防火门物理损坏'),
      (3, 1, 'pending_dispatch', 'processing', '指派张师傅处理', 2, '李主管', '限期2小时内修复');

    -- 知识文章演示
    INSERT OR IGNORE INTO knowledge_articles (id, title, summary, content, category, source, author, publish_time, read_count, like_count) VALUES
      (1, 'GB 35181—2025《重大火灾隐患判定规则》解读', '新国标全面收紧高层建筑隐患定级标准', '详细内容略...', 'policy', '应急管理部', '系统', '2025-12-01', 2356, 189),
      (2, '南京"2·23"火灾事故：电动车电池热失控的致命后果', '2024年南京明尚西苑小区因电动车锂电池热失控引发重大火灾', '详细内容略...', 'case', '央视新闻', '系统', '2024-06-15', 5680, 432),
      (3, '高层住宅防火门：生命之门为何必须常闭？', '防火门是阻止火势和烟气蔓延的关键屏障', '详细内容略...', 'guide', '消防协会', '系统', '2026-05-20', 3892, 567);

    -- 巡检记录演示
    INSERT OR IGNORE INTO inspection_records (id, inspector_id, device_id, building_id, location_desc, inspection_type, check_items, result, issues_found, inspected_at) VALUES
      (1, 2, 1, 1, '1栋单元门', 'daily', '["门禁正常","闭门器正常","摄像头清洁"]', 'pass', NULL, '2026-07-13 08:00:00'),
      (2, 2, 3, 3, '3栋8F防火门', 'daily', '["防火门关闭","闭门器正常","无杂物阻挡"]', 'fail', '闭门器弹簧断裂，门无法自动关闭', '2026-07-13 08:30:00'),
      (3, 2, NULL, 2, '2栋全楼消防通道', 'weekly', '["通道畅通","应急灯正常","疏散指示清晰"]', 'partial', '5层通道堆放装修材料', '2026-07-12 10:00:00');

    -- 激励政策演示
    INSERT OR IGNORE INTO policy_incentives (id, policy_name, policy_type, authority, description, condition_text, benefit_detail, status) VALUES
      (1, '消防设施改造补贴', 'subsidy', '住建局/财政局', '高层住宅防火门更换补贴50%、消防设施更新补贴30%，单小区上限50万元', '纳入智慧消防监测系统+年度安全评估达标', '最高50万元/小区', 'active'),
      (2, '物业消防管理税收加计扣除', 'tax_reduction', '税务局', '物业企业消防管理支出按150%加计扣除', '年度无重大消防事故+系统在线率>95%', '年均减税2-5万元', 'active'),
      (3, '居民消防积分激励', 'credit', '社区/物业', '上报隐患+5分，完成答题+10分，家庭自查达标+20分/月，100分=50元物业费抵扣', '积分当年有效', '年均200-500元/户', 'pilot'),
      (4, '消防保险联动优惠', 'insurance', '保险公司', '接入智慧消防系统的小区，火灾保险费率下浮10-15%', '系统连续运行6个月以上', '保费下降10-15%', 'active');

    -- ====== 题库数据（20道，来源标注官方渠道） ======
    INSERT OR IGNORE INTO quiz_questions (id, question, options, correct_index, explanation, category, difficulty, source) VALUES
      (1, '高层住宅发生火灾时，以下哪种做法是正确的？', '["乘坐电梯快速下楼","用湿毛巾捂住口鼻走疏散楼梯","跳窗逃生","躲在衣柜里等待救援"]', 1, '火灾时电梯可能断电导致被困，应使用疏散楼梯逃生。湿毛巾可过滤部分有毒烟气。', 'escape', 'medium', '应急管理部《高层建筑火灾逃生指南》'),
      (2, '常闭式防火门在平时应该保持什么状态？', '["保持敞开","保持关闭","用砖头顶住","拆掉闭门器"]', 1, '常闭式防火门必须保持关闭状态，才能在火灾时阻止烟气和火势蔓延。', 'prevention', 'easy', 'GB 50016《建筑设计防火规范》'),
      (3, '电动车应该在哪里充电？', '["推进家里","在楼道里","在指定集中充电桩","从窗户拉电线"]', 2, '电动车应在指定集中充电区域充电，严禁进楼入户、飞线充电。', 'prevention', 'easy', '应急管理部《高层民用建筑消防安全管理规定》'),
      (4, '发现楼道有杂物堵塞消防通道，应该怎么办？', '["无所谓","拍照上报物业","自己也放点","等别人处理"]', 1, '消防通道必须保持畅通。发现堵塞应及时向物业反映或通过正规渠道上报。', 'prevention', 'easy', '《消防法》第28条'),
      (5, '电缆井防火封堵的主要作用是？', '["美观","阻止火势和烟气向上蔓延","隔音","防老鼠"]', 1, '电缆井是高层建筑的竖向通道，若防火封堵不到位，会产生"烟囱效应"。', 'prevention', 'medium', 'GB 50217《电力工程电缆设计规范》'),
      (6, '以下哪种物品不应放在疏散楼梯间？', '["灭火器","应急灯","旧家具和纸箱","疏散指示标志"]', 2, '疏散楼梯间严禁堆放杂物，旧家具和纸箱等可燃物会阻碍逃生并增加火灾风险。', 'prevention', 'easy', '《消防法》第28条'),
      (7, '高层住宅外墙保温材料应选用？', '["越便宜越好","易燃材料","不燃或难燃材料","泡沫塑料"]', 2, '根据GB 50016，高层住宅外墙保温材料必须使用A级(不燃)或B1级(难燃)材料。', 'regulation', 'medium', 'GB 50016《建筑设计防火规范》'),
      (8, '闻到楼道有烧焦味或看到烟雾，首先应该？', '["开门查看","立即拨打119并通知物业","不管继续睡","发朋友圈"]', 1, '发现异常应立即报警并通知物业，同时做好自身防护。切勿盲目开门查看。', 'escape', 'easy', '应急管理部消防局宣传资料'),
      (9, '灭火器压力表指针在什么区域表示正常？', '["红色","绿色","黄色","蓝色"]', 1, '灭火器压力表指针在绿色区域表示压力正常，可以使用。', 'equipment', 'easy', 'GA 95《灭火器维修与报废规程》'),
      (10, '高层住宅室内消火栓应多久检查一次？', '["每月","每季度","每年","不用检查"]', 1, '根据规定，室内消火栓应每月进行一次外观检查和放水试验。', 'equipment', 'medium', 'GB 50974《消防给水及消火栓系统技术规范》'),
      (11, '火灾时，以下哪种门可以阻止烟火蔓延？', '["普通木门","防火门","玻璃门","卷帘门"]', 1, '防火门具有一定耐火极限，可在一定时间内阻止火势和烟气蔓延。', 'prevention', 'easy', 'GB 12955《防火门》'),
      (12, '家庭中应配备哪种消防器材？', '["灭火器","防烟面罩","灭火毯","以上都是"]', 3, '家庭应配备灭火器、防烟面罩、灭火毯等基本消防器材，并定期检查有效期。', 'equipment', 'medium', '中国消防协会《家庭消防安全指南》'),
      (13, '高层住宅火灾中，烟气上升速度约为？', '["0.5米/秒","1-2米/秒","3-5米/秒","10米/秒"]', 2, '烟气在楼梯间等竖向通道中上升速度可达3-5米/秒，远超人的爬楼速度。', 'escape', 'hard', '中国科学技术大学火灾科学国家重点实验室'),
      (14, '电器着火时，首先应该？', '["用水泼","切断电源","用灭火器","逃跑"]', 1, '电器着火必须先切断电源，再用干粉灭火器或灭火毯扑救。严禁用水扑救带电火灾。', 'escape', 'medium', '应急管理部消防局'),
      (15, '以下哪项不是火灾逃生的正确做法？', '["低姿匍匐前进","用湿毛巾捂口鼻","乘坐电梯","沿疏散指示逃生"]', 2, '火灾时严禁乘坐电梯，电梯井是烟气扩散的主要通道，且可能断电被困。', 'escape', 'easy', '应急管理部《高层建筑火灾逃生指南》'),
      (16, '高层住宅消防控制室应保证几人值班？', '["1人","2人","3人","不需要"]', 1, '消防控制室应保证24小时双人值班，且值班人员须持证上岗。', 'regulation', 'hard', 'GB 25201《建筑消防设施的维护管理》'),
      (17, '使用灭火器灭火时，应对准火焰的什么部位？', '["顶部","中部","根部","任意部位"]', 2, '使用灭火器应对准火焰根部喷射，由近及远，左右扫射，快速推进。', 'equipment', 'medium', '中国消防协会培训教材'),
      (18, '以下哪种行为容易引发高层住宅火灾？', '["卧床吸烟","私拉电线","使用劣质充电器","以上都是"]', 3, '卧床吸烟、私拉乱接电线、使用劣质充电器都可能引发火灾。', 'prevention', 'easy', '应急管理部消防局历年火灾统计'),
      (19, '高层住宅防火检查中，"三清三关"指的是？', '["清走道、清阳台、清厨房；关火源、关电源、关气源","不清楚","清垃圾、清杂物、清水源","关门、关窗、关灯"]', 0, '"三清三关"是家庭防火的基本要求：清走道、清阳台、清厨房；关火源、关电源、关气源。', 'daily', 'easy', '应急管理部消防局宣传资料'),
      (20, '火灾发生后，以下哪项描述是正确的？', '["浓烟主要在上层","贴近地面的空气相对清洁","应直立快速奔跑","开门前不需要试探门把手温度"]', 1, '火灾时烟气上升聚集在上层，贴近地面约30cm处空气相对清洁，应低姿匍匐前进。', 'escape', 'hard', '中国科学技术大学火灾科学国家重点实验室');

    -- ====== 楼道传感器mock数据（3栋楼×28层=84条记录，代表性数据） ======
    INSERT OR IGNORE INTO hallway_sensors (id, building_id, floor, location_desc, smoke_ppm, temperature, has_obstacle, has_ebike, cable_well_status, door_closed, battery_pct, signal_strength, recorded_at) VALUES
      (1, 1, 1, '1栋1F走廊', 0.5, 28.2, 0, 0, 'sealed', 1, 92, 95, datetime('now','localtime')),
      (2, 1, 5, '1栋5F走廊', 0.8, 27.5, 0, 0, 'sealed', 1, 88, 91, datetime('now','localtime')),
      (3, 1, 8, '1栋8F电梯前室', 1.2, 27.1, 0, 0, 'sealed', 0, 72, 88, datetime('now','localtime')),
      (4, 1, 10, '1栋10F楼梯间', 1.0, 26.8, 1, 0, 'sealed', 1, 85, 90, datetime('now','localtime')),
      (5, 1, 12, '1栋12F走廊', 0.9, 27.0, 1, 0, 'damaged', 1, 80, 85, datetime('now','localtime')),
      (6, 1, 15, '1栋15F电梯前室', 1.5, 27.8, 0, 0, 'sealed', 1, 78, 90, datetime('now','localtime')),
      (7, 1, 20, '1栋20F走廊', 0.6, 26.5, 0, 0, 'sealed', 1, 91, 93, datetime('now','localtime')),
      (8, 2, 1, '2栋1F单元入口', 1.8, 30.5, 0, 1, 'sealed', 1, 85, 89, datetime('now','localtime')),
      (9, 2, 5, '2栋5F走廊', 4.2, 28.5, 0, 0, 'sealed', 1, 82, 86, datetime('now','localtime')),
      (10, 2, 8, '2栋8F电梯前室', 1.0, 27.2, 0, 0, 'damaged', 1, 75, 82, datetime('now','localtime')),
      (11, 2, -1, '2栋B1地库通道', 6.5, 32.1, 1, 0, 'open', 0, 65, 72, datetime('now','localtime')),
      (12, 3, 3, '3栋3F走廊', 0.7, 26.8, 0, 0, 'sealed', 1, 90, 94, datetime('now','localtime')),
      (13, 3, 5, '3栋5F走廊', 2.5, 27.8, 0, 1, 'sealed', 1, 83, 87, datetime('now','localtime')),
      (14, 3, 8, '3栋8F电梯前室', 1.1, 27.0, 0, 0, 'sealed', 1, 87, 90, datetime('now','localtime')),
      (15, 3, 15, '3栋15F走廊', 0.9, 26.9, 0, 0, 'sealed', 1, 79, 84, datetime('now','localtime')),
      (16, 3, 20, '3栋20F电梯前室', 0.5, 26.3, 0, 0, 'sealed', 0, 45, 62, datetime('now','localtime'));

    -- ====== 监督台账mock数据 ======
    INSERT OR IGNORE INTO supervision_ledger (id, community_id, item_type, severity, title, detail, deadline, status, responsible_person) VALUES
      (1, 3, 'alert_overdue', 'critical', '锦绣花园3栋B1地库门异常开启超48小时', '告警#3持续未处理，地库防火门长期开启存在烟囱效应风险', '2026-07-11', 'overdue', '锦绣花园物业'),
      (2, 2, 'device_offline', 'warning', '翠苑新城2栋8F传感器离线超7天', '设备SENSOR-002 电池耗尽，多次提醒未更换', '2026-07-08', 'overdue', '翠苑新城物业'),
      (3, 5, 'inspection_missed', 'warning', '龙湖名邸本周防火门巡检任务未完成', '按计划应于7月12日前完成全楼防火门巡检，至今未提交记录', '2026-07-12', 'pending', '龙湖名邸物业'),
      (4, 1, 'report_unhandled', 'warning', '阳光花园1栋10F杂物堆积上报3天未回复', '居民陈先生于7月9日上报，至今未处理', '2026-07-10', 'overdue', '李主管'),
      (5, 3, 'rectification_overdue', 'critical', '锦绣花园3栋20F传感器电池耗尽', '设备离线超4天，多次派单未响应', '2026-07-09', 'overdue', '锦绣花园物业'),
      (6, 4, 'alert_overdue', 'info', '金域华府消防演练报告已归档', '本月消防疏散演练完成，演练报告审核通过', '2026-07-05', 'done', '金域华府物业'),
      (7, 5, 'rectification_overdue', 'warning', '龙湖名邸5栋消防栓水压不足', '维修申请已提交，待审批', '2026-07-20', 'pending', '龙湖名邸物业'),
      (8, 2, 'inspection_missed', 'info', '翠苑新城上月电缆井整改已复查验收', '封堵材料更换完毕，复查合格', '2026-07-15', 'done', null);

    -- ====== 项目进度 ======
    INSERT OR IGNORE INTO project_progress (id, phase_name, description, progress_pct, status, start_date, end_date) VALUES
      (1, '需求调研', '完成5个小区调研+4套问卷', 100, 'completed', '2026-01-15', '2026-03-31'),
      (2, '原型设计', '前端30页+后端API设计', 100, 'completed', '2026-04-01', '2026-05-31'),
      (3, 'MVP开发', '前端后端联调+设备管理+告警闭环', 80, 'in_progress', '2026-06-01', '2026-08-31'),
      (4, '试点部署', '阳光花园小区试点+用户测试', 10, 'not_started', '2026-09-01', '2026-10-31'),
      (5, '推广运营', '5个小区推广+保险联动', 0, 'not_started', '2026-11-01', '2026-12-31');

    -- ====== 系统性能指标 ======
    INSERT OR IGNORE INTO system_metrics (metric_name, metric_value, unit, recorded_at) VALUES
      ('api_avg_response_ms', 8.5, 'ms', datetime('now','localtime')),
      ('db_size_mb', 2.4, 'MB', datetime('now','localtime')),
      ('ws_connections', 0, '个', datetime('now','localtime')),
      ('uptime_hours', 48, 'h', datetime('now','localtime'));

    -- ====== 通知推送 ======
    INSERT OR IGNORE INTO notifications (id, user_id, title, content, type, related_id, related_type) VALUES
      (1, 2, '新告警待确认', '3栋8F防火门AI检测到门未关闭（置信度91%）', 'alert', 1, 'alert'),
      (2, 2, '工单超期提醒', 'WO-003 1栋10F杂物清理工单已超期，请尽快处理', 'reminder', 3, 'work_order'),
      (3, 1, '上报处理完成', '您7月10日上报的3栋15F防火门问题已修复', 'notice', 1, 'report');
  `)

  console.log('✅ 数据库初始化完成')
}

// ====== 查询辅助函数 ======
export function query<T = any>(sql: string, params: any[] = []): T[] {
  return db.prepare(sql).all(...params) as T[]
}

export function queryOne<T = any>(sql: string, params: any[] = []): T | undefined {
  return db.prepare(sql).get(...params) as T | undefined
}

export function execute(sql: string, params: any[] = []): { changes: number; lastInsertRowid: number | bigint } {
  return db.prepare(sql).run(...params)
}

// db is internal; use query/queryOne/execute for all DB access
