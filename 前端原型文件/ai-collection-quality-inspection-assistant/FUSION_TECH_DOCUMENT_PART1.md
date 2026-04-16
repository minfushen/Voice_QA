# AI催收质检助手 × RuoYi-Vue-Pro 融合开发技术文档

> **文档版本**: v2.0  
> **更新日期**: 2025年2月  
> **适用项目**: AI Collection Quality Inspection Assistant  
> **目标框架**: RuoYi-Vue-Pro 2.x

---

## 框架变更说明

| 项目 | 原选择 | 新选择 | 变更原因 |
|-----|-------|-------|---------|
| **基础框架** | RuoYi-Vue-Plus | **RuoYi-Vue-Pro** | 原生AI模块支持，更丰富生态 |
| **权限认证** | Sa-Token | **Spring Security + JWT** | RuoYi-Vue-Pro原生方案 |
| **工作流** | WarmFlow | **Flowable** | 功能更完善 |
| **多租户** | 基础隔离 | **完整SaaS方案** | 更成熟的多租户支持 |

**变更日期**: 2025年2月10日

---

---

## 目录

1. [项目概述](#一项目概述)
2. [融合策略分析](#二融合策略分析)
3. [总体技术架构](#三总体技术架构)
4. [数据库设计](#四数据库设计)
5. [后端服务层设计](#五后端服务层设计)
6. [前端架构设计](#六前端架构设计)
7. [AI服务层设计](#七ai服务层设计)
8. [安全与权限设计](#八安全与权限设计)
9. [实施路线图](#九实施路线图)
10. [附录](#十附录)

---

## 一、项目概述

### 1.1 项目背景

本项目是将现有的 **AI催收质检助手**（React前端原型）与成熟的 **RuoYi-Vue-Pro**（企业级后台管理框架）进行深度融合，构建一个可商业化部署的智能催收质检平台。

**选择 RuoYi-Vue-Pro 的理由：**
- ✅ **原生AI模块支持**：内置 feature/ai 分支，可直接复用AI大模型集成
- ✅ **Flowable工作流**：完善的流程审批引擎，适合质检申诉审批
- ✅ **多租户SaaS**：成熟的多租户隔离方案
- ✅ **丰富生态**：支持微信登录/支付、商城、CRM等，未来可扩展
- ✅ **社区活跃**：35k+ GitHub Stars，问题解决快

**融合价值：**
- 复用RuoYi成熟的权限、租户、审计体系（节省约3个月开发周期）
- 保留原有React前端的专业质检交互体验
- 构建可扩展的SaaS化多租户架构
- 复用原生AI模块，无需重复造轮子

### 1.2 项目目标

| 目标维度 | 具体指标 |
|---------|---------|
| **功能目标** | 支持坐席通话AI质检、违规检测、风险评估、申诉管理 |
| **性能目标** | 单条通话分析<30秒，并发支持100路同时质检 |
| **架构目标** | 多租户隔离、水平扩展、高可用部署 |
| **安全目标** | 通话数据加密、操作审计、符合金融监管要求 |

### 1.3 术语表

| 术语 | 说明 |
|-----|------|
| QC | Quality Control（质量控制/质检） |
| 坐席 | 催收业务员，负责外呼催收 |
| 案件 | 一次催收通话记录及其质检结果 |
| 违规项 | 通话中违反催收规范的检测项 |
| Agent | 智能体，多Agent协作分析模式 |
| CoT | Chain of Thought，思维链推理 |

---

## 二、融合策略分析

### 2.1 现状对比

#### 2.1.1 现有AI质检助手（React原型）

```
ai-collection-quality-inspection-assistant/
├── App.tsx                    # 主应用（React 19）
├── components/                # React组件
│   ├── AgentStatusPanel.tsx   # Agent状态面板
│   ├── EmotionTimeline.tsx    # 情绪时间线
│   ├── Sidebar.tsx            # 侧边栏
│   └── Transcript.tsx         # 转写文本
├── services/                  # 服务层
│   ├── geminiService.ts       # AI分析服务
│   └── agentMockService.ts    # Agent模拟
├── types.ts                   # TypeScript类型定义
└── constants.tsx              # 常量配置
```

**技术栈：**
- React 19 + TypeScript
- Zustand + Redux Toolkit（状态管理）
- Recharts（图表）
- Lucide React（图标）
- Vite（构建）

**特点：**
- ✅ 专业质检界面，交互体验好
- ✅ AI分析功能完整（DeepSeek集成）
- ✅ Agent协作模式展示
- ❌ 缺少用户权限、多租户支持
- ❌ 缺少系统管理、审计日志

#### 2.1.2 RuoYi-Vue-Pro 框架

```
ruoyi-vue-pro/
├── yudao-server/              # 启动模块
├── yudao-framework/            # 框架核心
│   └── src/main/java/
│       └── com/ruoyi/
│           ├── security/      # Spring Security认证
│           ├── web/          # Web配置
│           └── mybatis/      # MyBatis-Plus配置
├── yudao-modules/             # 业务模块
│   ├── system/               # 系统管理
│   ├── infra/               # 基础设施
│   ├── tool/                 # 工具类
│   └── file/                 # 文件服务
└── yudao-ui-admin-vue3/      # Vue3前端
```

**技术栈：**
- Spring Boot 3.x + Java 17
- Spring Security + JWT（权限认证）
- MyBatis-Plus（ORM）
- Redis（缓存）
- Vue3 + Element Plus（前端）
- **AI模块**：原生支持 LangChain + 大模型集成
- **工作流**：Flowable 流程引擎

**核心优势：**
- ✅ 企业级权限体系（RBAC + 数据权限）
- ✅ SaaS多租户（字段隔离/数据库隔离）
- ✅ 原生AI模块（feature/ai分支）
- ✅ Flowable工作流（流程设计器）
- ✅ 丰富生态（微信登录/支付、商城、CRM）
- ✅ MIT License（免费商用）
- ✅ 代码生成器、操作日志、接口文档

### 2.2 融合策略决策

#### 2.2.1 融合原则

1. **后端以RuoYi为主**：复用其用户、权限、租户、审计体系
2. **前端保留React**：质检工作台保持原有专业交互
3. **管理后台用Vue**：系统管理、报表统计使用RuoYi原生界面
4. **AI服务独立**：Python AI服务作为独立微服务

#### 2.2.2 融合方案选择

| 融合方案 | 说明 | 推荐度 | 适用场景 |
|---------|------|--------|---------|
| **方案A：混合前端** | React（质检）+ Vue（管理），通过统一认证集成 | ⭐⭐⭐⭐⭐ | **推荐**，各司其职 |
| 方案B：全部Vue重构 | 将React组件重构为Vue3 | ⭐⭐⭐ | 开发成本太高 |
| 方案C：全部React重构 | 基于Ant Design Pro React版 | ⭐⭐ | 放弃RuoYi优势 |

**决策：采用方案A（混合前端）**

---

## 三、总体技术架构

### 3.1 系统架构图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              用户访问层                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐     ┌─────────────────────────────────────────┐   │
│  │  质检员/坐席工作台   │     │        系统管理员后台                    │   │
│  │  (React + Vite)     │     │   (Vue3 + Element Plus)                 │   │
│  │                     │     │                                         │   │
│  │  • 通话播放器        │     │   • 用户/部门管理                        │   │
│  │  • 转写文本展示      │     │   • 角色权限配置                         │   │
│  │  • AI分析面板        │     │   • 系统设置                             │   │
│  │  • 质检评分          │     │   • 报表统计                             │   │
│  │  • 申诉提交          │     │                                         │   │
│  └──────────┬──────────┘     └───────────────────┬─────────────────────┘   │
│             │                                    │                         │
│             └────────────┬───────────────────────┘                         │
│                          │                                                  │
│                    ┌─────▼─────┐                                            │
│                    │  Nginx    │  统一入口/API网关                          │
│                    │  Gateway  │                                            │
│                    └─────┬─────┘                                            │
└──────────────────────────┼──────────────────────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────────────────────┐
│                              应用服务层                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                    RuoYi-Vue-Pro 后端服务                            │  │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐    │  │
│  │  │ 系统管理模块 │ │ 质检业务模块 │ │ 文件管理模块 │ │ 报表统计模块 │    │  │
│  │  │ (system)    │ │ (qc)        │ │ (file)      │ │ (report)    │    │  │
│  │  └──────┬──────┘ └──────┬──────┘ └──────┬──────┘ └──────┬──────┘    │  │
│  │         │              │               │               │            │  │
│  │         └──────────────┼───────────────┼───────────────┘            │  │
│  │                        │               │                            │  │
│  │  ┌─────────────────────▼───────────────▼────────────────────────┐   │  │
│  │  │                    公共服务层                                   │   │  │
│  │  │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐  │   │  │
│  │  │  │ Spring     │ │ MyBatis-   │ │ Redis      │ │ OSS        │  │   │  │
│  │  │  │ Security   │ │ Plus ORM   │ │ 缓存服务   │ │ 文件存储   │  │   │  │
│  │  │  └────────────┘ └────────────┘ └────────────┘ └────────────┘  │   │  │
│  │  └────────────────────────────────────────────────────────────────┘   │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │                    AI分析服务（Python微服务）                           │  │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐  │  │
│  │  │  语音识别    │ │  AI分析引擎  │ │  规则引擎    │ │  情绪分析    │  │  │
│  │  │  (ASR)       │ │  (DeepSeek)  │ │  (Drools)    │ │  (NLP)       │  │  │
│  │  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘  │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                              数据存储层                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐                │
│  │  MySQL         │  │  Redis         │  │  OSS/MinIO     │                │
│  │  业务数据库     │  │  缓存/会话     │  │  文件存储      │                │
│  │  (分库分表)     │  │  分布式锁      │  │  录音文件      │                │
│  └────────────────┘  └────────────────┘  └────────────────┘                │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 技术栈选型

#### 3.2.1 后端技术栈

| 技术组件 | 版本 | 用途 | 替代方案 |
|---------|------|------|---------|
| **Spring Boot** | 3.2.x | 应用框架 | Quarkus |
| **Java** | 17+ | 开发语言 | Java 21 LTS |
| **MyBatis-Plus** | 3.5.x | ORM框架 | JPA |
| **Spring Security** | 6.x | 权限认证 | Sa-Token |
| **Redis** | 7.x | 缓存/会话 | - |
| **MySQL** | 8.0 | 主数据库 | PostgreSQL |
| **RabbitMQ** | 3.12 | 消息队列 | RocketMQ |
| **Drools** | 8.x | 规则引擎 | Easy Rules |
| **XXL-JOB** | 2.4.x | 定时任务 | PowerJob |
| **Sentinel** | 1.8.x | 流量控制 | Hystrix |

#### 3.2.2 前端技术栈

| 模块 | 技术栈 | 说明 |
|-----|-------|------|
| **质检工作台** | React 19 + TypeScript | 保留现有React前端 |
| **管理后台** | Vue3 + Element Plus | 复用RuoYi前端 |
| **状态管理** | Zustand (React) / Pinia (Vue) | 各用各的 |
| **图表组件** | Recharts (React) / ECharts (Vue) | 图表展示 |
| **HTTP客户端** | Axios | 统一请求库 |
| **构建工具** | Vite | 快速构建 |

#### 3.2.3 AI服务技术栈

| 技术组件 | 版本 | 用途 |
|---------|------|------|
| **Python** | 3.11+ | 开发语言 |
| **FastAPI** | 0.104+ | Web框架 |
| **DeepSeek** | API | AI大模型分析 |
| **Whisper** | 3.x | 语音识别 |
| **LangChain** | 0.1.x | LLM编排框架 |
| **Celery** | 5.3.x | 异步任务队列 |
| **PostgreSQL** | 15.x | AI结果存储 |
| **Redis** | 7.x | 任务队列 |

### 3.3 部署架构

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              生产环境部署架构                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   ┌──────────────┐                                                         │
│   │   CDN        │  静态资源加速                                            │
│   └──────┬───────┘                                                         │
│          │                                                                  │
│   ┌──────▼───────┐     ┌──────────────┐                                    │
│   │   Nginx      │────▶│   Nginx      │  负载均衡（多实例）                 │
│   │  (Gateway)   │     │  (Upstream)  │                                    │
│   └──────────────┘     └──────┬───────┘                                    │
│                               │                                             │
│           ┌───────────────────┼───────────────────┐                        │
│           │                   │                   │                        │
│    ┌──────▼──────┐     ┌──────▼──────┐     ┌──────▼──────┐               │
│    │  Java App   │     │  Java App   │     │  Java App   │               │
│    │   Node 1    │     │   Node 2    │     │   Node N    │               │
│    └─────────────┘     └─────────────┘     └─────────────┘               │
│                                                                             │
│    ┌──────────────────────────────────────────────────────────────────┐   │
│    │                    Kubernetes Cluster                           │   │
│    │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │   │
│    │  │  AI Service │  │  AI Service │  │  AI Service │  (HPA自动扩缩) │   │
│    │  │   Pod 1     │  │   Pod 2     │  │   Pod N     │              │   │
│    │  └─────────────┘  └─────────────┘  └─────────────┘              │   │
│    └──────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│    ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │
│    │  MySQL      │  │  Redis      │  │  RabbitMQ   │  │  MinIO      │   │
│    │  Master     │  │  Cluster    │  │  Cluster    │  │  Cluster    │   │
│    └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 四、数据库设计

### 4.1 数据库架构

采用**多租户数据库架构**：

```
┌────────────────────────────────────────────────────────────────┐
│                    数据库架构选择                               │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  方案：共享数据库 + 租户ID隔离（Shared Database, Discriminator）│
│                                                                 │
│  理由：                                                         │
│  • 成本较低，易于维护                                           │
│  • RuoYi-Vue-Pro原生支持                                       │
│  • 数据隔离通过tenant_id字段实现                                │
│  • 适合中小型租户                                               │
│                                                                 │
│  未来演进：                                                     │
│  • 大客户可迁移到独立Schema                                     │
│  • 超大客户可独立数据库实例                                     │
│                                                                 │
└────────────────────────────────────────────────────────────────┘
```

### 4.2 核心数据模型

#### 4.2.1 质检案件表（qc_case）

```sql
-- ========================================================
-- 质检案件表 - 核心业务表
-- ========================================================
CREATE TABLE `qc_case` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '案件ID',
  `tenant_id` bigint(20) NOT NULL COMMENT '租户ID（多租户）',
  `case_no` varchar(50) NOT NULL COMMENT '质检编号（QC202402010001）',
  
  -- 通话基础信息
  `call_record_id` bigint(20) DEFAULT NULL COMMENT '通话记录ID',
  `call_id` varchar(100) DEFAULT NULL COMMENT '通话唯一标识（外系统）',
  `call_duration` int(11) DEFAULT '0' COMMENT '通话时长（秒）',
  `call_start_time` datetime DEFAULT NULL COMMENT '通话开始时间',
  `call_end_time` datetime DEFAULT NULL COMMENT '通话结束时间',
  `audio_url` varchar(500) DEFAULT NULL COMMENT '录音文件URL',
  `audio_size` bigint(20) DEFAULT '0' COMMENT '录音文件大小（字节）',
  
  -- 业务信息
  `case_type` varchar(20) DEFAULT 'collection' COMMENT '案件类型：collection催收',
  `business_type` varchar(50) DEFAULT NULL COMMENT '业务类型',
  `product_code` varchar(50) DEFAULT NULL COMMENT '产品编码',
  
  -- 坐席信息（冗余，避免联表）
  `agent_id` bigint(20) NOT NULL COMMENT '坐席用户ID（sys_user.id）',
  `agent_name` varchar(50) DEFAULT NULL COMMENT '坐席姓名',
  `agent_no` varchar(20) DEFAULT NULL COMMENT '坐席工号',
  `dept_id` bigint(20) DEFAULT NULL COMMENT '部门ID（sys_dept.id）',
  `dept_name` varchar(100) DEFAULT NULL COMMENT '部门名称',
  
  -- 客户信息
  `customer_name` varchar(50) DEFAULT NULL COMMENT '客户姓名',
  `customer_phone` varchar(20) DEFAULT NULL COMMENT '客户电话（脱敏）',
  `customer_id_card` varchar(50) DEFAULT NULL COMMENT '客户身份证（脱敏）',
  `overdue_amount` decimal(15,2) DEFAULT '0.00' COMMENT '逾期金额',
  `overdue_days` int(11) DEFAULT '0' COMMENT '逾期天数',
  
  -- AI分析结果
  `ai_status` tinyint(1) DEFAULT '0' COMMENT 'AI分析状态：0待分析 1分析中 2完成 3失败',
  `ai_score` int(11) DEFAULT '100' COMMENT 'AI评分（0-100）',
  `ai_risk_level` varchar(10) DEFAULT '低' COMMENT '风险等级：高/中/低',
  `ai_summary` text COMMENT 'AI摘要',
  `ai_analysis_result` json DEFAULT NULL COMMENT 'AI详细分析结果（JSON）',
  `ai_task_id` varchar(100) DEFAULT NULL COMMENT 'AI分析任务ID',
  `ai_finish_time` datetime DEFAULT NULL COMMENT 'AI分析完成时间',
  
  -- 人工质检结果
  `manual_status` tinyint(1) DEFAULT '0' COMMENT '人工质检状态：0待质检 1质检中 2完成',
  `manual_score` int(11) DEFAULT NULL COMMENT '人工评分',
  `manual_checker_id` bigint(20) DEFAULT NULL COMMENT '质检员ID',
  `manual_checker_name` varchar(50) DEFAULT NULL COMMENT '质检员姓名',
  `manual_check_time` datetime DEFAULT NULL COMMENT '人工质检时间',
  `manual_comment` text COMMENT '质检备注',
  
  -- 综合结果
  `final_score` int(11) DEFAULT NULL COMMENT '最终评分（AI/人工）',
  `final_result` varchar(20) DEFAULT NULL COMMENT '最终结果：pass通过/fail不通过',
  `violation_count` int(11) DEFAULT '0' COMMENT '违规项数量',
  `violation_level` varchar(20) DEFAULT NULL COMMENT '违规等级：严重/一般/轻微',
  
  -- 客户画像（AI生成）
  `customer_emotion` varchar(20) DEFAULT NULL COMMENT '客户情绪',
  `repayment_will` varchar(10) DEFAULT NULL COMMENT '还款意愿：高/中/低',
  `negotiation_attitude` varchar(20) DEFAULT NULL COMMENT '谈判态度：配合/犹豫/对抗/回避',
  `complaint_risk` varchar(10) DEFAULT '低' COMMENT '投诉风险：高/中/低',
  `economic_status` varchar(200) DEFAULT NULL COMMENT '经济状况描述',
  `next_contact_time` datetime DEFAULT NULL COMMENT '建议下次联系时间',
  `todo_items` text COMMENT '待办事项',
  
  -- 标签（JSON数组）
  `tags` json DEFAULT NULL COMMENT '标签列表',
  
  -- 状态流转
  `status` varchar(20) DEFAULT 'pending' COMMENT '状态：pending待处理/processing处理中/completed已完成/archived已归档',
  `is_appealed` tinyint(1) DEFAULT '0' COMMENT '是否已申诉：0否 1是',
  `appeal_id` bigint(20) DEFAULT NULL COMMENT '关联申诉ID',
  
  -- RuoYi标准字段
  `create_by` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_by` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  `del_flag` tinyint(1) DEFAULT '0' COMMENT '删除标志（0代表存在 1代表删除）',
  
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_case_no` (`case_no`),
  KEY `idx_tenant_id` (`tenant_id`),
  KEY `idx_agent_id` (`agent_id`),
  KEY `idx_status` (`status`),
  KEY `idx_call_time` (`call_start_time`),
  KEY `idx_ai_status` (`ai_status`),
  KEY `idx_tenant_agent` (`tenant_id`,`agent_id`),
  KEY `idx_tenant_time` (`tenant_id`,`call_start_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='质检案件表';
```

#### 4.2.2 质检违规项表（qc_violation）

```sql
-- ========================================================
-- 质检违规项表 - 存储检测到的违规记录
-- ========================================================
CREATE TABLE `qc_violation` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '违规ID',
  `tenant_id` bigint(20) NOT NULL COMMENT '租户ID',
  `case_id` bigint(20) NOT NULL COMMENT '案件ID（qc_case.id）',
  
  -- 规则信息
  `rule_id` bigint(20) DEFAULT NULL COMMENT '规则ID（qc_rule.id）',
  `rule_code` varchar(50) NOT NULL COMMENT '规则编码',
  `rule_name` varchar(100) NOT NULL COMMENT '规则名称',
  `rule_category` varchar(50) DEFAULT NULL COMMENT '规则分类',
  `severity` varchar(20) NOT NULL COMMENT '严重程度：严重违规/一般违规/服务瑕疵',
  `deduction` int(11) DEFAULT '0' COMMENT '扣分值',
  
  -- 证据信息
  `evidence_type` varchar(20) DEFAULT 'text' COMMENT '证据类型：text文本/audio音频/video视频',
  `evidence_text` text COMMENT '证据文本内容',
  `evidence_audio_start` int(11) DEFAULT '0' COMMENT '音频片段起始时间（秒）',
  `evidence_audio_end` int(11) DEFAULT '0' COMMENT '音频片段结束时间（秒）',
  `evidence_audio_url` varchar(500) DEFAULT NULL COMMENT '音频片段URL',
  `dialogue_context` text COMMENT '对话上下文',
  
  -- 检测结果
  `detect_source` varchar(20) DEFAULT 'ai' COMMENT '检测来源：ai自动检测/manual人工标注',
  `confidence` decimal(5,2) DEFAULT '0.00' COMMENT '置信度（0-100）',
  `ai_reasoning` text COMMENT 'AI推理过程',
  
  -- 申诉相关
  `is_appealed` tinyint(1) DEFAULT '0' COMMENT '是否申诉',
  `appeal_id` bigint(20) DEFAULT NULL COMMENT '申诉ID',
  `appeal_status` varchar(20) DEFAULT NULL COMMENT '申诉状态',
  
  -- RuoYi标准字段
  `create_by` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_by` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  `del_flag` tinyint(1) DEFAULT '0' COMMENT '删除标志',
  
  PRIMARY KEY (`id`),
  KEY `idx_tenant_case` (`tenant_id`,`case_id`),
  KEY `idx_rule_id` (`rule_id`),
  KEY `idx_severity` (`severity`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='质检违规项表';
```

#### 4.2.3 质检规则表（qc_rule）

```sql
-- ========================================================
-- 质检规则表 - 配置质检规则
-- ========================================================
CREATE TABLE `qc_rule` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '规则ID',
  `tenant_id` bigint(20) NOT NULL COMMENT '租户ID（0表示系统默认规则）',
  
  -- 规则基本信息
  `rule_code` varchar(50) NOT NULL COMMENT '规则编码（唯一）',
  `rule_name` varchar(100) NOT NULL COMMENT '规则名称',
  `rule_category` varchar(50) DEFAULT NULL COMMENT '规则分类：言语规范/流程合规/服务态度/信息保护',
  `description` text COMMENT '规则描述',
  `severity` varchar(20) NOT NULL COMMENT '严重程度：严重违规/一般违规/服务瑕疵',
  `deduction` int(11) DEFAULT '0' COMMENT '默认扣分值',
  
  -- 规则配置（JSON）
  `rule_config` json NOT NULL COMMENT '规则配置：\n{
    "type": "keyword|semantic|regex|composite",
    "keywords": ["暴力","威胁"],
    "semanticCriteria": "判断是否存在威胁恐吓",
    "regexPattern": "",
    "targetRole": "agent|customer|both",
    "matchMode": "contains|exact",
    "threshold": 0.8
  }',
  
  -- 规则状态
  `is_system` tinyint(1) DEFAULT '0' COMMENT '是否系统规则（不可删除）',
  `is_active` tinyint(1) DEFAULT '1' COMMENT '是否启用',
  `priority` int(11) DEFAULT '0' COMMENT '优先级（数字越大优先级越高）',
  `effective_date` date DEFAULT NULL COMMENT '生效日期',
  `expiry_date` date DEFAULT NULL COMMENT '失效日期',
  
  -- 统计信息
  `hit_count` bigint(20) DEFAULT '0' COMMENT '命中次数',
  `last_hit_time` datetime DEFAULT NULL COMMENT '最后命中时间',
  
  -- RuoYi标准字段
  `create_by` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_by` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  `del_flag` tinyint(1) DEFAULT '0' COMMENT '删除标志',
  
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tenant_code` (`tenant_id`,`rule_code`),
  KEY `idx_tenant_category` (`tenant_id`,`rule_category`),
  KEY `idx_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='质检规则表';
```

#### 4.2.4 申诉表（qc_appeal）

```sql
-- ========================================================
-- 申诉表 - 坐席对质检结果申诉
-- ========================================================
CREATE TABLE `qc_appeal` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '申诉ID',
  `tenant_id` bigint(20) NOT NULL COMMENT '租户ID',
  `case_id` bigint(20) NOT NULL COMMENT '案件ID',
  `violation_id` bigint(20) NOT NULL COMMENT '违规项ID',
  
  -- 申诉信息
  `appeal_no` varchar(50) NOT NULL COMMENT '申诉编号',
  `agent_id` bigint(20) NOT NULL COMMENT '申诉人（坐席ID）',
  `agent_name` varchar(50) DEFAULT NULL COMMENT '申诉人姓名',
  `appeal_reason` text NOT NULL COMMENT '申诉理由',
  `appeal_evidence` text COMMENT '申诉证据（JSON）',
  `appeal_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '申诉时间',
  
  -- 审批信息
  `status` varchar(20) DEFAULT 'pending' COMMENT '状态：pending待审批/approved通过/rejected驳回',
  `reviewer_id` bigint(20) DEFAULT NULL COMMENT '审批人ID',
  `reviewer_name` varchar(50) DEFAULT NULL COMMENT '审批人姓名',
  `review_comment` text COMMENT '审批意见',
  `review_time` datetime DEFAULT NULL COMMENT '审批时间',
  
  -- 结果
  `result_type` varchar(20) DEFAULT NULL COMMENT '结果类型：maintain维持/revoke撤销/modify修改',
  `original_deduction` int(11) DEFAULT NULL COMMENT '原扣分',
  `final_deduction` int(11) DEFAULT NULL COMMENT '最终扣分',
  
  -- RuoYi标准字段
  `create_by` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_by` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  `del_flag` tinyint(1) DEFAULT '0' COMMENT '删除标志',
  
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_appeal_no` (`appeal_no`),
  KEY `idx_tenant_case` (`tenant_id`,`case_id`),
  KEY `idx_agent_id` (`agent_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='申诉表';
```

#### 4.2.5 通话转写表（qc_transcript）

```sql
-- ========================================================
-- 通话转写表 - 存储ASR转写结果
-- ========================================================
CREATE TABLE `qc_transcript` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '转写ID',
  `tenant_id` bigint(20) NOT NULL COMMENT '租户ID',
  `case_id` bigint(20) NOT NULL COMMENT '案件ID',
  
  -- 转写基本信息
  `transcript_no` varchar(50) DEFAULT NULL COMMENT '转写批次号',
  `language` varchar(10) DEFAULT 'zh-CN' COMMENT '语言',
  `asr_engine` varchar(50) DEFAULT NULL COMMENT 'ASR引擎',
  `confidence_avg` decimal(5,2) DEFAULT NULL COMMENT '平均置信度',
  
  -- 转写内容（JSON数组存储对话片段）
  `segments` json NOT NULL COMMENT '对话片段：[\n  {\n    "id": "1",\n    "start": 0,\n    "end": 5.2,\n    "speaker": "agent|customer",\n    "text": "您好，请问是张先生吗？",\n    "emotion": "neutral",\n    "confidence": 0.95\n  }\n]',
  
  -- 全文内容（用于搜索）
  `full_text` longtext COMMENT '完整转写文本',
  `agent_text` longtext COMMENT '坐席话术文本',
  `customer_text` longtext COMMENT '客户话术文本',
  
  -- 情绪统计
  `emotion_stats` json DEFAULT NULL COMMENT '情绪统计：{neutral: 10, angry: 2}',
  
  -- RuoYi标准字段
  `create_by` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_by` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  `del_flag` tinyint(1) DEFAULT '0' COMMENT '删除标志',
  
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_case_id` (`case_id`),
  KEY `idx_tenant_id` (`tenant_id`),
  FULLTEXT KEY `ft_full_text` (`full_text`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通话转写表';
```

### 4.3 与RuoYi现有表的关系

```
┌─────────────────────────────────────────────────────────────────────┐
│                    数据模型关系图                                    │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐        ┌──────────────┐        ┌──────────────┐  │
│  │  sys_tenant  │1      *│  sys_user    │1      *│  qc_case     │  │
│  │  (租户)       │────────│  (用户/坐席)  │────────│  (质检案件)   │  │
│  └──────────────┘        └──────┬───────┘        └──────┬───────┘  │
│                                 │                      │            │
│                                 │                      │ 1          │
│                                 │              ┌───────▼───────┐   │
│                                 │              │  qc_violation │   │
│                                 │              │  (违规项)     │   │
│                                 │              └───────────────┘   │
│                                 │                      │            │
│                                 │                      │ 1          │
│                                 │              ┌───────▼───────┐   │
│                                 │              │  qc_appeal    │   │
│                                 │              │  (申诉)       │   │
│                                 │              └───────────────┘   │
│                                 │                                   │
│                                 │ 1                                 │
│                        ┌────────▼───────┐                          │
│                        │  sys_dept      │                          │
│                        │  (部门)        │                          │
│                        └────────────────┘                          │
│                                                                     │
│  ┌──────────────┐        ┌──────────────┐        ┌──────────────┐  │
│  │  qc_rule     │1      *│  qc_case     │1      1│ qc_transcript│  │
│  │  (质检规则)   │────────│  (质检案件)   │────────│  (转写文本)   │  │
│  └──────────────┘        └──────────────┘        └──────────────┘  │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 五、后端服务层设计

### 5.1 模块划分

基于RuoYi-Vue-Pro的模块化架构（Maven Module），新增`qc`（质检）模块：

```
yudao-modules/
├── yudao-module-system/          # 【复用】系统管理模块（Spring Security）
├── yudao-module-infra/         # 【复用】基础设施
├── yudao-module-tool/          # 【复用】工具类
└── yudao-module-qc/            # 【新增】质检业务模块
    └── src/main/java/com/ruoyi/qc/
        ├── controller/          # 控制器层
        │   ├── QcCaseController.java
        │   ├── QcViolationController.java
        │   ├── QcRuleController.java
        │   ├── QcAppealController.java
        │   ├── QcDashboardController.java
        │   └── QcAnalysisController.java
        ├── service/             # 服务层
        │   ├── IQcCaseService.java
        │   ├── IQcViolationService.java
        │   ├── IQcRuleService.java
        │   ├── IQcAppealService.java
        │   └── impl/
        ├── domain/             # 实体/VO/DTO
        │   ├── QcCase.java
        │   ├── QcViolation.java
        │   ├── QcRule.java
        │   ├── QcAppeal.java
        │   ├── vo/
        │   └── dto/
        ├── mapper/             # MyBatis Mapper
        │   ├── QcCaseMapper.java
        │   └── xml/
        ├── task/               # 定时任务
        │   └── QcAnalysisTask.java
        └── listener/            # 事件监听
            └── QcCaseEventListener.java
```

### 5.2 核心Service设计

#### 5.2.1 质检案件服务（QcCaseService）

```java
/**
 * 质检案件服务接口
 */
public interface IQcCaseService {
    
    /**
     * 分页查询质检案件
     * 支持数据权限：只能查询本部门/本租户数据
     */
    TableDataInfo<QcCaseVO> selectQcCaseList(QcCaseQuery query);
    
    /**
     * 获取案件详情（含违规项、转写文本）
     */
    QcCaseDetailVO getQcCaseDetail(Long caseId);
    
    /**
     * 创建质检案件
     * 步骤：
     * 1. 保存案件基础信息
     * 2. 上传录音文件到OSS
     * 3. 发送AI分析任务到MQ
     */
    Long createQcCase(QcCaseDTO dto);
    
    /**
     * 提交AI分析任务
     */
    void submitAiAnalysisTask(Long caseId);
    
    /**
     * 处理AI分析结果回调
     * 接收Python AI服务的分析结果，更新案件状态
     */
    void handleAiAnalysisResult(Long caseId, AiAnalysisResultDTO result);
    
    /**
     * 人工质检评分
     */
    void manualCheck(Long caseId, ManualCheckDTO dto);
    
    /**
     * 批量下载录音
     */
    void batchDownloadAudio(List<Long> caseIds, HttpServletResponse response);
    
    /**
     * 获取统计数据（Dashboard）
     */
    QcDashboardStatsVO getDashboardStats(QcStatsQuery query);
}
```

#### 5.2.2 质检规则服务（QcRuleService）

```java
/**
 * 质检规则服务
 */
public interface IQcRuleService {
    
    /**
     * 获取当前租户的质检规则列表
     */
    List<QcRuleVO> selectRuleList(QcRuleQuery query);
    
    /**
     * 创建规则
     */
    Long createRule(QcRuleDTO dto);
    
    /**
     * 更新规则
     */
    void updateRule(QcRuleDTO dto);
    
    /**
     * 启用/禁用规则
     */
    void toggleRuleStatus(Long ruleId, Boolean isActive);
    
    /**
     * 复制系统默认规则到当前租户
     * 租户初始化时调用
     */
    void copySystemRulesToTenant(Long tenantId);
    
    /**
     * 规则命中测试
     * 用于规则配置时测试效果
     */
    RuleTestResultVO testRule(Long ruleId, String testText);
    
    /**
     * 获取规则的命中统计
     */
    RuleStatsVO getRuleStats(Long ruleId, Date startDate, Date endDate);
}
```

#### 5.2.3 申诉服务（QcAppealService）

```java
/**
 * 申诉服务
 */
public interface IQcAppealService {
    
    /**
     * 提交申诉
     */
    Long submitAppeal(AppealSubmitDTO dto);
    
    /**
     * 审批申诉
     */
    void reviewAppeal(Long appealId, AppealReviewDTO dto);
    
    /**
     * 获取申诉列表（质检员视角）
     */
    TableDataInfo<AppealVO> selectAppealListByAgent(AppealQuery query);
    
    /**
     * 获取申诉列表（主管审批视角）
     */
    TableDataInfo<AppealVO> selectAppealListForReview(AppealQuery query);
    
    /**
     * 获取申诉统计
     */
    AppealStatsVO getAppealStats(Long tenantId);
}
```

### 5.3 数据权限设计

继承RuoYi的@DataScope注解，实现质检数据隔离：

```java
/**
 * 质检案件Controller
 */
@RestController
@RequestMapping("/qc/case")
public class QcCaseController extends BaseController {
    
    @Autowired
    private IQcCaseService caseService;
    
    /**
     * 查询质检案件列表
     * 
     * 权限控制：
     * 1. @DataScope注解：根据用户部门权限过滤
     * 2. 多租户：自动添加tenant_id过滤
     * 3. 坐席角色：只能看自己案件
     * 4. 主管角色：看本部门案件
     * 5. 管理员：看全部案件
     */
    @PreAuthorize("@ss.hasPermi('qc:case:list')")
    @DataScope(deptAlias = "d", userAlias = "u")
    @GetMapping("/list")
    public TableDataInfo<QcCaseVO> list(QcCaseQuery query) {
        // 坐席角色，强制添加user_id过滤
        if (SecurityUtils.isAgent()) {
            query.setAgentId(SecurityUtils.getUserId());
        }
        
        // 主管角色，添加dept_id过滤（@DataScope已处理）
        
        return caseService.selectQcCaseList(query);
    }
    
    /**
     * 获取案件详情
     * 权限校验：只能查看有权限的案件
     */
    @PreAuthorize("@ss.hasPermi('qc:case:query')")
    @GetMapping("/{caseId}")
    public AjaxResult getInfo(@PathVariable Long caseId) {
        // 校验数据权限
        QcCase qcCase = caseService.getById(caseId);
        if (!DataScopeUtil.hasDataPermission(qcCase)) {
            return AjaxResult.error("无权访问该案件");
        }
        
        return AjaxResult.success(caseService.getQcCaseDetail(caseId));
    }
}
```

### 5.4 AI分析任务调度

使用RabbitMQ + XXL-JOB实现异步AI分析：

```java
/**
 * AI分析任务生产者
 */
@Component
public class AiAnalysisTaskProducer {
    
    @Autowired
    private RabbitTemplate rabbitTemplate;
    
    /**
     * 发送AI分析任务到队列
     */
    public void sendAnalysisTask(Long caseId) {
        AiAnalysisTaskMessage message = new AiAnalysisTaskMessage();
        message.setCaseId(caseId);
        message.setTenantId(TenantContextHolder.getTenantId());
        message.setTimestamp(System.currentTimeMillis());
        
        rabbitTemplate.convertAndSend(
            "qc.exchange",
            "qc.analysis.routing.key",
            message
        );
        
        // 更新案件状态为"分析中"
        caseService.updateAiStatus(caseId, 1); // 1=分析中
    }
}

/**
 * AI分析任务消费者
 */
@Component
@RabbitListener(queues = "qc.analysis.queue")
public class AiAnalysisTaskConsumer {
    
    @Autowired
    private IQcCaseService caseService;
    
    @Autowired
    private AiServiceClient aiServiceClient;
    
    @RabbitHandler
    public void handleAnalysisTask(AiAnalysisTaskMessage message) {
        Long caseId = message.getCaseId();
        
        try {
            // 1. 获取案件信息
            QcCaseDetailVO caseDetail = caseService.getQcCaseDetail(caseId);
            
            // 2. 调用AI服务进行分析
            AiAnalysisRequest request = buildAiRequest(caseDetail);
            AiAnalysisResultDTO result = aiServiceClient.analyze(request);
            
            // 3. 处理AI分析结果
            caseService.handleAiAnalysisResult(caseId, result);
            
            // 4. 更新状态为"已完成"
            caseService.updateAiStatus(caseId, 2); // 2=完成
            
        } catch (Exception e) {
            log.error("AI分析失败, caseId={}", caseId, e);
            // 更新状态为"失败"
            caseService.updateAiStatus(caseId, 3); // 3=失败
            // 重试机制（最多3次）
        }
    }
}
```

---

## 六、前端架构设计

### 6.1 混合前端架构

```
┌─────────────────────────────────────────────────────────────────────┐
│                          前端架构                                    │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│   ┌──────────────────────────────────────────────────────────────┐ │
│   │                     Nginx 统一入口                            │ │
│   │              (反向代理 + 静态资源服务)                         │ │
│   └──────────────────────────┬───────────────────────────────────┘ │
│                              │                                      │
│           ┌──────────────────┼──────────────────┐                  │
│           │                  │                  │                  │
│    ┌──────▼──────┐    ┌──────▼──────┐    ┌──────▼──────┐        │
│    │             │    │             │    │             │        │
│    │  React App  │    │  Vue App    │    │  Login Page │        │
│    │  (质检工作台)│    │  (管理后台)  │    │  (统一登录) │        │
│    │             │    │             │    │             │        │
│    │  Port: 5173 │    │  Port: 80   │    │  Port: 8080 │        │
│    │             │    │             │    │             │        │
│    │  Routes:    │    │  Routes:    │    │             │        │
│    │  /qc/*      │    │  /admin/*   │    │  /login     │        │
│    │             │    │             │    │             │        │
│    └──────┬──────┘    └──────┬──────┘    └─────────────┘        │
│           │                  │                                    │
│           └──────────────────┼──────────────────┘                  │
│                              │                                    │
│                    ┌─────────▼─────────┐                         │
│                    │  Java Backend API │                         │
│                    │    Port: 8080     │                         │
│                    └───────────────────┘                         │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 6.2 React质检工作台（保留）

```
ai-qc-frontend/
├── src/
│   ├── components/              # 组件
│   │   ├── AudioPlayer/         # 音频播放器（核心组件）
│   │   │   ├── index.tsx
│   │   │   ├── Waveform.tsx     # 波形展示
│   │   │   └── Controls.tsx     # 播放控制
│   │   ├── Transcript/          # 转写文本
│   │   │   ├── index.tsx
│   │   │   └── Segment.tsx      # 对话片段
│   │   ├── EmotionTimeline/     # 情绪时间线
│   │   ├── ViolationPanel/      # 违规项面板
│   │   ├── AgentStatus/         # Agent状态
│   │   └── Dashboard/           # Dashboard组件
│   │
│   ├── pages/                   # 页面
│   │   ├── Login/               # 登录页（集成Spring Security JWT）
│   │   ├── Dashboard/           # 工作台首页
│   │   ├── CaseList/            # 案件列表
│   │   ├── CaseDetail/          # 案件详情（核心页面）
│   │   ├── Appeal/              # 申诉页面
│   │   └── Profile/             # 个人中心
│   │
│   ├── services/                # API服务
│   │   ├── api.ts               # Axios封装
│   │   ├── auth.ts              # 认证相关
│   │   ├── case.ts              # 案件API
│   │   ├── analysis.ts          # AI分析API
│   │   └── appeal.ts            # 申诉API
│   │
│   ├── store/                   # Zustand状态管理
│   │   ├── auth.ts              # 认证状态
│   │   ├── case.ts              # 案件状态
│   │   ├── player.ts            # 播放器状态
│   │   └── agent.ts             # Agent状态
│   │
│   ├── hooks/                   # 自定义Hooks
│   │   ├── useAuth.ts           # 认证Hook
│   │   ├── useCase.ts           # 案件Hook
│   │   └── useAudio.ts          # 音频Hook
│   │
│   ├── utils/                   # 工具函数
│   │   ├── auth.ts              # Token处理
│   │   ├── format.ts            # 格式化
│   │   └── constants.ts         # 常量
│   │
│   └── App.tsx                  # 主应用
│
├── public/
│   └── config.js                # 运行时配置（API地址等）
│
└── vite.config.ts
```

### 6.3 与RuoYi认证体系集成

```typescript
// services/auth.ts
import axios from 'axios';
import { useAuthStore } from '../store/auth';

/**
 * 登录 - 调用RuoYi后端
 */
export async function login(username: string, password: string) {
  const response = await axios.post('/api/auth/login', {
    username,
    password
  });
  
  const { token, user } = response.data;
  
  // 存储Token（JWT格式）
  localStorage.setItem('token', token);
  
  // 更新全局状态
  useAuthStore.getState().setUser(user);
  
  return user;
}

/**
 * 获取当前用户信息
 */
export async function getCurrentUser() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  
  const response = await axios.get('/api/auth/getInfo', {
    headers: {
      'Authorization': `Bearer ${token}`  // JWT标准Header
    }
  });
  
  return response.data;
}

/**
 * Axios拦截器 - 自动添加Token
 */
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token过期，跳转到登录页
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### 6.4 核心页面：案件详情页

```typescript
// pages/CaseDetail/index.tsx
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import AudioPlayer from '../../components/AudioPlayer';
import Transcript from '../../components/Transcript';
import EmotionTimeline from '../../components/EmotionTimeline';
import ViolationPanel from '../../components/ViolationPanel';
import AgentStatusPanel from '../../components/AgentStatusPanel';
import { useCaseStore } from '../../store/case';

/**
 * 案件详情页 - 核心工作界面
 * 布局：
 * ┌──────────────────────────────────────────────────┐
 * │  案件基本信息 (客户、坐席、通话时长)               │
 * ├──────────────────────────────────────────────────┤
 * │  ┌──────────────┐  ┌──────────────────────────┐ │
 * │  │              │  │                          │ │
 * │  │  音频播放器   │  │    转写文本              │ │
 * │  │  + 波形图     │  │    + 时间戳跳转          │ │
 * │  │              │  │                          │ │
 * │  └──────────────┘  └──────────────────────────┘ │
 * ├──────────────────────────────────────────────────┤
 * │  情绪时间线                                       │
 * ├──────────────────────────────────────────────────┤
 * │  ┌────────────────────┐  ┌───────────────────┐  │
 * │  │  AI分析摘要         │  │  违规项列表       │  │
 * │  │  + 客户画像         │  │  + 申诉按钮       │  │
 * │  │  + 建议话术         │  │                   │  │
 * │  └────────────────────┘  └───────────────────┘  │
 * ├──────────────────────────────────────────────────┤
 * │  Agent协作状态面板 (可选)                         │
 * └──────────────────────────────────────────────────┘
 */
const CaseDetailPage: React.FC = () => {
  const { caseId } = useParams<{ caseId: string }>();
  const { currentCase, fetchCaseDetail, loading } = useCaseStore();
  
  useEffect(() => {
    if (caseId) {
      fetchCaseDetail(caseId);
    }
  }, [caseId]);
  
  if (loading) return <div>加载中...</div>;
  if (!currentCase) return <div>案件不存在</div>;
  
  return (
    <div className="case-detail-page">
      {/* 案件头部信息 */}
      <CaseHeader case={currentCase} />
      
      {/* 主体区域 */}
      <div className="main-content">
        {/* 左侧：音频播放器 */}
        <div className="left-panel">
          <AudioPlayer 
            audioUrl={currentCase.audioUrl}
            waveformData={currentCase.waveformData}
          />
        </div>
        
        {/* 右侧：转写文本 */}
        <div className="right-panel">
          <Transcript 
            segments={currentCase.transcript?.segments}
            onSegmentClick={handleSegmentClick}
          />
        </div>
      </div>
      
      {/* 情绪时间线 */}
      <EmotionTimeline emotions={currentCase.emotionTimeline} />
      
      {/* AI分析和违规项 */}
      <div className="analysis-section">
        <AIAnalysisPanel analysis={currentCase.aiAnalysis} />
        <ViolationPanel 
          violations={currentCase.violations}
          onAppeal={handleAppeal}
        />
      </div>
      
      {/* Agent状态（可选） */}
      {currentCase.useAgentMode && <AgentStatusPanel />}
    </div>
  );
};

export default CaseDetailPage;
```

---

（文档第一部分结束，包含项目概述、融合策略、架构设计、数据库设计、后端设计、前端设计。第二部分将包含AI服务层设计、安全设计、实施路线图和附录。）
