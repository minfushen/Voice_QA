# AI催收质检助手 × RuoYi-Vue-Pro 融合开发技术文档

> **文档版本**: v3.2（基于华章汉辰真实数据模型更新）
> **更新日期**: 2025年2月
> **适用项目**: AI Collection Quality Inspection Assistant
> **目标框架**: RuoYi-Vue-Pro 2.x + React 19

---

## 变更记录

| 版本 | 日期 | 变更说明 |
|-----|------|---------|
| v1.0 | 2025年2月 | 初版（基于RuoYi-Vue-Plus） |
| v2.0 | 2025年2月 | 升级至RuoYi-Vue-Pro框架 |
| v3.0 | 2025年2月 | 完整合并版：整合多Agent协作引擎、前端组件设计、实时通信规范 |
| v3.1 | 2025年2月 | 新增AI服务模块独立迭代方案：RAG知识库扩展、Agent工作流编排、版本演进路线图 |
| **v3.2** | 2025年2月 | **基于华章汉辰真实数据模型更新**：字段清单映射、质检规则（2大模块7分类）、扣分规则（2/5/10/20分档）、质检报告模板 |

---

## 第一部分：项目概述与总体架构

---

### 一、项目概述

#### 1.1 项目背景

本项目旨在将现有的AI催收质检助手（React前端原型）与成熟的RuoYi-Vue-Pro企业级后台管理框架进行深度融合，构建一个可商业化部署的智能催收质检平台。该平台将具备完整的用户权限管理、多租户隔离、专业质检交互界面以及强大的AI分析能力。

**选择RuoYi-Vue-Pro的核心理由：**

首先，该框架提供原生AI模块支持，内置feature/ai分支，可直接复用AI大模型集成能力，这对于需要深度AI能力的质检系统而言至关重要。其次，RuoYi-Vue-Pro集成了Flowable工作流引擎，提供完善的流程审批功能，非常适合质检申诉审批的业务需求。再者，该框架具备成熟的多租户SaaS隔离方案，能够支持未来向多租户SaaS服务演进。此外，框架支持微信登录、支付、商城、CRM等丰富生态，为未来业务扩展预留了空间。最后，框架拥有35k+ GitHub Stars的活跃社区，问题解决效率高，且采用MIT License，可免费商用。

**融合后的核心价值体现在以下几个方面：**

通过复用RuoYi成熟的权限、租户、审计体系，预计可节省约3个月的基础开发周期。同时保留原有React前端的专业质检交互体验，确保质检人员能够高效完成日常工作。系统架构支持水平扩展和多租户隔离，可满足未来业务增长需求。原生AI模块的集成也避免了重复造轮子的资源浪费。

#### 1.2 项目目标

本项目在功能、性能、架构和安全四个维度设定了明确的目标：

| 目标维度 | 具体指标 |
|---------|---------|
| **功能目标** | 支持坐席通话AI质检、违规检测、风险评估、申诉管理、客户画像生成 |
| **性能目标** | 单条通话分析小于30秒，支持100路并发同时质检 |
| **架构目标** | 多租户隔离、水平扩展、高可用部署、支持Kubernetes容器化 |
| **安全目标** | 通话数据加密、操作审计、符合金融监管等保三级要求 |

#### 1.3 术语表

| 术语 | 全称/说明 |
|-----|----------|
| **QC** | Quality Control，质量控制/质检 |
| **坐席** | 催收业务员，负责外呼催收工作的员工 |
| **案件** | 一次催收通话记录及其质检结果的完整数据单元 |
| **违规项** | 通话中违反催收规范的检测到的问题点 |
| **Agent** | 智能体，多Agent协作分析模式中的独立工作单元 |
| **CoT** | Chain of Thought，思维链推理，提升AI分析准确性 |
| **Diarization** | 说话人分离/区分，识别录音中的不同说话人 |
| **FunASR** | 阿里巴巴开源的语音识别框架，本地部署支持双声轨 |

---

### 二、技术选型与融合策略

#### 2.1 框架变更说明

本项目经历了框架升级，从最初规划的RuoYi-Vue-Plus变更为RuoYi-Vue-Pro：

| 项目 | 原选择 | 新选择 | 变更原因 |
|-----|-------|-------|---------|
| **基础框架** | RuoYi-Vue-Plus | **RuoYi-Vue-Pro** | 原生AI模块支持，更丰富生态 |
| **权限认证** | Sa-Token | **Spring Security + JWT** | RuoYi-Vue-Pro原生方案，更成熟 |
| **工作流** | WarmFlow | **Flowable** | 功能更完善，社区更活跃 |
| **多租户** | 基础隔离 | **完整SaaS方案** | 更成熟的多租户支持 |
| **许可证** | GPL-3.0 | **MIT** | 免费商用，无版权风险 |

#### 2.2 现有React原型分析

现有的AI质检助手（React原型）具备以下技术栈和特点：

```
ai-collection-quality-inspection-assistant/
├── App.tsx                    # 主应用（React 19）
├── components/                # React组件
│   ├── AgentStatusPanel.tsx   # Agent状态面板（多Agent协作展示）
│   ├── EmotionTimeline.tsx    # 情绪时间线
│   ├── Sidebar.tsx           # 侧边栏导航
│   └── Transcript.tsx        # 转写文本展示
├── services/                  # 服务层
│   ├── geminiService.ts       # AI分析服务（集成DeepSeek）
│   └── agentMockService.ts    # Agent模拟服务
├── types.ts                   # TypeScript类型定义
└── constants.tsx              # 常量配置
```

**技术栈详情：** React 19作为前端框架，TypeScript确保类型安全，Zustand和Redux Toolkit进行状态管理，Recharts用于数据可视化展示，Lucide React提供图标库，Vite作为构建工具。

**现有优势：** 具备专业的质检界面和优秀的交互体验，AI分析功能完整（已集成DeepSeek），多Agent协作模式展示直观清晰。然而也存在明显不足：缺少用户权限体系和多租户支持，缺少系统管理和操作审计日志功能。

**多Agent协作模式的创新设计：** 原型中实现了四Agent协作模式，包括协调Agent（任务调度）、质检Agent（违规检测）、风险Agent（风险评估）和学习Agent（改进建议），这一设计将在正式开发中得到继承和强化。

#### 2.3 RuoYi-Vue-Pro框架架构

RuoYi-Vue-Pro是一个成熟的Java企业级后台管理框架：

```
ruoyi-vue-pro/
├── yudao-server/              # 启动模块
├── yudao-framework/            # 框架核心
│   └── src/main/java/
│       └── com/ruoyi/
│           ├── security/       # Spring Security认证授权
│           ├── web/           # Web配置
│           ├── mybatis/       # MyBatis-Plus配置
│           └── ai/            # 原生AI模块（LangChain集成）
├── yudao-modules/             # 业务模块
│   ├── system/               # 系统管理
│   ├── infra/               # 基础设施
│   ├── tool/                 # 工具类
│   └── file/                 # 文件服务
└── yudao-ui-admin-vue3/    # Vue3前端管理后台
```

**技术栈详情：** Spring Boot 3.x搭配Java 17，Spring Security + JWT实现权限认证，MyBatis-Plus作为ORM框架，Redis提供缓存和会话管理，Vue3与Element Plus构建前端界面。框架原生支持LangChain集成大模型，Flowable工作流引擎完整可用，且MIT License支持免费商用。

#### 2.4 融合策略决策

经过综合评估，我们采用**混合前端架构**方案：

| 融合方案 | 说明 | 推荐度 | 适用场景 |
|---------|------|-------|---------|
| **方案A：混合前端** | React（质检）+ Vue（管理），通过统一认证集成 | ⭐⭐⭐⭐⭐ | **推荐**，各司其职 |
| 方案B：全部Vue重构 | 将React组件重构为Vue3 | ⭐⭐⭐ | 开发成本太高 |
| 方案C：全部React重构 | 基于Ant Design Pro React版 | ⭐⭐ | 放弃RuoYi优势 |

**融合原则：**

后端以RuoYi为主框架，完整复用其用户、权限、租户、审计体系。质检工作台保留React技术栈，确保原有的专业交互体验不流失。系统管理和报表统计使用RuoYi原生Vue界面，减少开发工作量。AI服务独立部署为Python微服务，便于后续扩展升级。

---

### 三、总体技术架构

#### 3.1 系统架构图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              用户访问层                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐     ┌─────────────────────────────────────────┐   │
│  │   质检员/坐席工作台   │     │           系统管理员后台                 │   │
│  │   (React + Vite)     │     │     (Vue3 + Element Plus)              │   │
│  │                     │     │                                      │   │
│  │  • 通话播放器        │     │  • 用户/部门管理                     │   │
│  │  • 转写文本展示      │     │  • 角色权限配置                     │   │
│  │  • AI分析面板        │     │  • 系统设置                         │   │
│  │  • 质检评分          │     │  • 报表统计                         │   │
│  │  • 申诉提交          │     │  • 规则配置                         │   │
│  │  • 多Agent协作展示   │     │  • 申诉审批                         │   │
│  └──────────┬──────────┘     └───────────────────┬─────────────────────┘   │
│             │                                    │                          │
│             └────────────┬───────────────────────┘                          │
│                          │                                                  │
│                    ┌─────▼─────┐                                           │
│                    │  Nginx    │  统一入口/API网关                          │
│                    │  Gateway  │                                           │
│                    └─────┬─────┘                                           │
└────────────────────────┼──────────────────────────────────────────────────┘
                         │
┌────────────────────────▼──────────────────────────────────────────────────┐
│                         应用服务层                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                   RuoYi-Vue-Pro 后端服务                             │  │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐  │  │
│  │  │ 系统管理模块 │ │ 质检业务模块 │ │ 文件管理模块 │ │ 报表统计模块 │  │  │
│  │  │ (system)   │ │ (qc)       │ │ (file)      │ │ (report)    │  │  │
│  │  └──────┬──────┘ └──────┬──────┘ └──────┬──────┘ └──────┬──────┘  │  │
│  │         │              │               │               │            │  │
│  │         └──────────────┼───────────────┼───────────────┘            │  │
│  │                        │               │                            │  │
│  │  ┌─────────────────────▼───────────────▼────────────────────────┐   │  │
│  │  │                     公共服务层                                │   │  │
│  │  │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐│   │  │
│  │  │  │ Spring    │ │ MyBatis-  │ │ Redis      │ │ OSS        ││   │  │
│  │  │  │ Security  │ │ Plus ORM   │ │ 缓存/会话   │ │ 文件存储   ││   │  │
│  │  │  └────────────┘ └────────────┘ └────────────┘ └────────────┘│   │  │
│  │  └───────────────────────────────────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                AI分析服务（Python微服务）                            │  │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │  │
│  │  │  语音识别    │ │  AI分析引擎  │ │  规则引擎    │            │  │
│  │  │  (FunASR)   │ │  (DeepSeek)  │ │  (LangChain) │            │  │
│  │  └──────────────┘ └──────────────┘ └──────────────┘            │  │
│  │                                                                      │  │
│  │  ┌──────────────────────────────────────────────────────────────┐   │  │
│  │  │              多Agent协作引擎                               │   │  │
│  │  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │   │  │
│  │  │ 协调Agent │ │质检Agent │ │风险Agent │ │学习Agent │  │   │  │
│  │  │           │ │          │ │          │ │          │  │   │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │   │  │
│  │  └───────────────────────────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                              数据存储层                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐                │
│  │  MySQL         │  │  Redis         │  │  OSS/MinIO    │                │
│  │  业务数据库     │  │  缓存/会话     │  │  文件存储      │                │
│  │  (分库分表)    │  │  分布式锁      │  │  录音文件      │                │
│  └────────────────┘  └────────────────┘  └────────────────┘                │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### 3.2 技术栈选型

**后端技术栈：**

| 技术组件 | 版本 | 用途 | 替代方案 |
|---------|------|------|---------|
| **Spring Boot** | 3.2.x | 应用框架 | Quarkus |
| **Java** | 17+ | 开发语言 | Java 21 LTS |
| **MyBatis-Plus** | 3.5.x | ORM框架 | JPA |
| **Spring Security** | 6.x | 权限认证 | Sa-Token |
| **Redis** | 7.x | 缓存/会话 | - |
| **MySQL** | 8.0 | 主数据库 | PostgreSQL |
| **RabbitMQ** | 3.12 | 消息队列 | RocketMQ |
| **Flowable** | 6.x | 工作流引擎 | Activiti |
| **Sentinel** | 1.8.x | 流量控制 | Resilience4j |

**前端技术栈：**

| 模块 | 技术栈 | 说明 |
|-----|-------|------|
| **质检工作台** | React 19 + TypeScript | 保留现有React前端 |
| **管理后台** | Vue3 + Element Plus | 复用RuoYi前端 |
| **状态管理** | Zustand (React) / Pinia (Vue) | 各用各的 |
| **图表组件** | Recharts (React) / ECharts (Vue) | 图表展示 |
| **HTTP客户端** | Axios | 统一请求库 |
| **构建工具** | Vite | 快速构建 |

**AI服务技术栈：**

| 技术组件 | 版本 | 用途 |
|---------|------|------|
| **Python** | 3.11+ | 开发语言 |
| **FastAPI** | 0.109+ | Web框架，高性能异步API |
| **LangChain** | 0.2.x | LLM编排，Agent框架 |
| **LangGraph** | 0.1.x | Agent状态机，工作流编排 |
| **DeepSeek** | API | 主LLM，高性价比 |
| **FunASR** | 1.0+ | 语音识别+说话人分离，阿里开源 |
| **Celery** | 5.3.x | 异步任务，任务队列 |
| **Redis** | 7.x | 任务状态，分布式队列 |

#### 3.3 多Agent协作引擎架构

本系统采用**四Agent协作模式**，每个Agent具有明确的职责边界和专长领域，通过协调Agent进行统一调度。

**四Agent角色定义：**

| Agent | ID | 图标 | 主色调 | 核心职责 |
|-------|-----|------|-------|---------|
| **协调Agent** | coord-agent | 🎯 | 蓝色#3b82f6 | 任务调度、结果汇总、流程控制 |
| **质检Agent** | qc-agent | 🔍 | 绿色#10b981 | 对话分析、违规检测、证据提取 |
| **风险Agent** | risk-agent | ⚠️ | 橙色#f59e0b | 风险评估、投诉预警、升级建议 |
| **学习Agent** | learn-agent | 📚 | 紫色#8b5cf6 | 模式识别、历史匹配、改进建议 |

**协作流程详解：**

协调Agent作为整个质检流程的入口和出口，承担着核心的协调职责。当用户发起分析请求时，协调Agent首先接收请求并创建分析任务，随后根据任务类型将工作分配给质检Agent、风险Agent和学习Agent三个专项Agent。在各Agent执行过程中，协调Agent实时监控其状态，确保任务正常推进。当所有专项Agent完成分析后，协调Agent负责汇总各Agent的分析结果，整合生成最终的质检报告，并推送给前端展示。

质检Agent的核心任务是对通话内容进行深度分析。它首先加载配置的质检规则集，然后逐句分析对话内容，识别其中可能存在的违规行为。检测到的违规项会附带置信度评分和AI判定理由，便于后续人工复核。质检Agent支持的规则类型包括关键词匹配（检测敏感词）、语义理解（判断威胁恐吓等复杂语义）、正则表达式匹配以及复合规则（多条件组合判断）。

风险Agent专注于评估客户投诉风险和事态升级风险。它分析客户在通话中的情绪波动，识别潜在的投诉倾向，同时结合坐席的违规情况综合评估风险等级。最终输出风险等级（高/中/低）、风险评分（0-100分）以及针对性的处置建议。

学习Agent通过匹配历史相似案例，为当前通话提供改进建议。它识别通话中的优秀实践和问题模式，生成针对性的改进建议，并构建完整的客户画像标签，包括还款意愿、经济状况、协商态度、投诉倾向等维度。

**Agent状态机设计：**

每个Agent在执行过程中会经历以下状态流转：

- **idle（空闲）**：等待接收任务
- **running（运行中）**：正在执行分析任务
- **completed（已完成）**：任务成功完成
- **error（出错）**：执行过程中发生错误
- **timeout（超时）**：任务执行超过预期时间

**进度消息规范：**

| Agent | 状态 | 进度范围 | 示例消息 |
|-------|------|---------|---------|
| 协调Agent | running | 0-30% | 正在创建分析任务... |
| 协调Agent | running | 30-50% | 分配任务给专项Agent... |
| 协调Agent | running | 50-80% | 汇总各Agent分析结果... |
| 协调Agent | running | 80-100% | 生成最终报告... |
| 质检Agent | running | 0-30% | 开始分析对话内容... |
| 质检Agent | running | 30-60% | 提取对话特征... |
| 质检Agent | running | 60-100% | 检测违规项... |
| 风险Agent | running | 0-50% | 评估投诉风险... |
| 风险Agent | running | 50-100% | 分析情绪指标... |
| 学习Agent | running | 0-50% | 匹配历史案例... |
| 学习Agent | running | 50-100% | 生成改进建议... |

**预计总耗时：约5-10秒**（视录音长度和对话复杂度而定）

#### 3.4 部署架构

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          生产环境部署架构                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   ┌──────────────┐                                                         │
│   │   CDN       │  静态资源加速                                            │
│   └──────┬───────┘                                                         │
│          │                                                                  │
│   ┌──────▼───────┐     ┌──────────────┐                                    │
│   │   Nginx      │────▶│   Nginx      │  负载均衡（多实例）                 │
│   │  (Gateway)   │     │  (Upstream) │                                    │
│   └──────────────┘     └──────┬───────┘                                    │
│                              │                                              │
│          ┌───────────────────┼───────────────────┐                            │
│          │                   │                   │                            │
│   ┌──────▼──────┐     ┌──────▼──────┐     ┌──────▼──────┐            │
│   │  Java App   │     │  Java App   │     │  Java App   │            │
│   │   Node 1    │     │   Node 2    │     │   Node N    │            │
│   └─────────────┘     └─────────────┘     └─────────────┘              │
│                                                                             │
│   ┌──────────────────────────────────────────────────────────────────┐      │
│   │              Kubernetes Cluster                             │      │
│   │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │      │
│   │  │ AI Service  │  │ AI Service  │  │ AI Service  │     │      │
│   │  │   Pod 1    │  │   Pod 2    │  │   Pod N     │     │      │
│   │  │  (FunASR)  │  │  (LangChain)│  │  (HPA自动扩缩)│     │      │
│   │  └─────────────┘  └─────────────┘  └─────────────┘     │      │
│   └──────────────────────────────────────────────────────────────┘      │
│                                                                             │
│   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │
│   │  MySQL      │  │  Redis      │  │  RabbitMQ   │  │  MinIO      │   │
│   │  Master     │  │  Cluster    │  │  Cluster    │  │  Cluster    │   │
│   └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 第二部分：数据库设计与后端服务

---

### 四、数据库设计

#### 4.1 多租户数据库架构

本系统采用**共享数据库 + 租户ID隔离**的架构模式：

```
┌────────────────────────────────────────────────────────────────┐
│                    数据库架构选择                               │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  方案：共享数据库 + 租户ID隔离（Shared Database, Discriminator）│
│                                                                │
│  理由：                                                         │
│  • 成本较低，易于维护                                           │
│  • RuoYi-Vue-Pro原生支持                                       │
│  • 数据隔离通过tenant_id字段实现                                │
│  • 适合中小型租户                                               │
│                                                                │
│  未来演进：                                                     │
│  • 大客户可迁移到独立Schema                                     │
│  • 超大客户可独立数据库实例                                     │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

#### 4.2 核心数据模型

##### 4.2.1 质检案件表（qc_case）

```sql
-- ========================================================
-- 质检案件表 - 核心业务表
-- 字段映射华章提供的数据接口：call_time, callee, outcome, type, file_url, duration, call_uuid, 
-- case_stage, case_assign_date, contact_role, appoint_flag
-- ========================================================
CREATE TABLE `qc_case` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '案件ID',
  `tenant_id` bigint(20) NOT NULL COMMENT '租户ID（多租户隔离）',
  `case_no` varchar(50) NOT NULL COMMENT '质检编号（QC202402010001）',
  
  -- 通话基础信息（对应华章字段：call_uuid, call_time, duration, file_url, callee, outcome, type）
  `call_record_id` bigint(20) DEFAULT NULL COMMENT '通话记录ID',
  `call_id` varchar(100) DEFAULT NULL COMMENT '通话唯一标识（对应华章call_uuid）',
  `call_duration` int(11) DEFAULT '0' COMMENT '通话时长/秒（对应华章duration）',
  `call_start_time` datetime DEFAULT NULL COMMENT '通话开始时间（对应华章call_time）',
  `call_end_time` datetime DEFAULT NULL COMMENT '通话结束时间',
  `audio_url` varchar(500) DEFAULT NULL COMMENT '录音文件URL（对应华章file_url）',
  `audio_size` bigint(20) DEFAULT '0' COMMENT '录音文件大小（字节）',
  
  -- 通话属性（对应华章字段：callee, outcome, type）
  `callee` varchar(20) DEFAULT NULL COMMENT '被叫号码（对应华章callee，频次统计Key）',
  `call_outcome` varchar(20) DEFAULT NULL COMMENT '通话结果（对应华章outcome：SUCCESS/FAIL/NO_ANSWER）',
  `call_type` varchar(10) DEFAULT 'OUTBOUND' COMMENT '呼叫类型（对应华章type：OUTBOUND呼出/INBOUND呼入）',
  
  -- 业务信息（对应华章字段：case_stage, case_assign_date, contact_role, appoint_flag）
  `case_type` varchar(20) DEFAULT 'collection' COMMENT '案件类型：collection催收',
  `case_stage` varchar(10) DEFAULT NULL COMMENT '案件阶段/队列（对应华章case_stage：S1/M1/M2，不同队列频次要求不同）',
  `case_assign_date` datetime DEFAULT NULL COMMENT '委案/入催日期（对应华章case_assign_date，用于S1首联时效判断）',
  `contact_role` varchar(20) DEFAULT NULL COMMENT '联系人角色（对应华章contact_role：借款人/第三方）',
  `appoint_flag` tinyint(1) DEFAULT '0' COMMENT '是否有约定（对应华章appoint_flag：0否1是，豁免频次限制）',
  `business_type` varchar(50) DEFAULT NULL COMMENT '业务类型',
  `product_code` varchar(50) DEFAULT NULL COMMENT '产品编码',
  
  -- 坐席信息（冗余，避免联表查询）
  `agent_id` bigint(20) NOT NULL COMMENT '坐席用户ID（sys_user.id）',
  `agent_name` varchar(50) DEFAULT NULL COMMENT '坐席姓名',
  `agent_no` varchar(20) DEFAULT NULL COMMENT '坐席工号',
  `dept_id` bigint(20) DEFAULT NULL COMMENT '部门ID（sys_dept.id）',
  `dept_name` varchar(100) DEFAULT NULL COMMENT '部门名称',
  
  -- 客户信息
  `customer_name` varchar(50) DEFAULT NULL COMMENT '客户姓名（脱敏）',
  `customer_phone` varchar(20) DEFAULT NULL COMMENT '客户电话（脱敏，与被叫号码callee对应）',
  `customer_id_card` varchar(50) DEFAULT NULL COMMENT '客户身份证（脱敏）',
  `overdue_amount` decimal(15,2) DEFAULT '0.00' COMMENT '逾期金额',
  `overdue_days` int(11) DEFAULT '0' COMMENT '逾期天数',
  
  -- AI分析结果
  `ai_status` tinyint(1) DEFAULT '0' COMMENT 'AI分析状态：0待分析 1分析中 2完成 3失败',
  `ai_score` int(11) DEFAULT '100' COMMENT 'AI评分（0-100）',
  `ai_risk_level` varchar(10) DEFAULT '低' COMMENT '风险等级：高/中/低',
  `ai_summary` text COMMENT 'AI摘要',
  `ai_analysis_result` json DEFAULT NULL COMMENT 'AI详细分析结果（JSON，含多Agent结果）',
  `ai_task_id` varchar(100) DEFAULT NULL COMMENT 'AI分析任务ID（用于WebSocket推送）',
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
  `tags` json DEFAULT NULL COMMENT '标签列表，如：["情绪失控","投诉风险"]',
  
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
  KEY `idx_tenant_time` (`tenant_id`,`call_start_time`),
  -- 华章业务相关索引
  KEY `idx_case_stage` (`case_stage`),
  KEY `idx_case_assign_date` (`case_assign_date`),
  KEY `idx_callee` (`callee`),
  KEY `idx_call_outcome` (`call_outcome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='质检案件表 - 含华章字段映射';
```

##### 4.2.2 质检违规项表（qc_violation）

```sql
-- ========================================================
-- 质检违规项表 - 存储检测到的违规记录
-- 基于华章汉辰扣分规则设计：
-- 覆盖率质检-未满足案件拨打次数：扣2分
-- 电催时间-非工作时间催收：扣5分
-- 电催频次-超频次催收：扣5分
-- 身份验证-未报/未核实身份：扣2分
-- 服务态度-态度不当/失实话术等：扣5分
-- 通话规范-承诺不当：扣10分
-- 合法合规-辱骂/泄露信息/伪冒身份：扣20分
-- ========================================================
CREATE TABLE `qc_violation` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '违规ID',
  `tenant_id` bigint(20) NOT NULL COMMENT '租户ID',
  `case_id` bigint(20) NOT NULL COMMENT '案件ID（qc_case.id）',
  
  -- 规则信息（对应华章规则模块和分类）
  `rule_id` bigint(20) DEFAULT NULL COMMENT '规则ID（qc_rule.id）',
  `rule_code` varchar(50) NOT NULL COMMENT '规则编码',
  `rule_name` varchar(100) NOT NULL COMMENT '规则名称',
  `rule_module` varchar(50) NOT NULL COMMENT '规则模块：1覆盖率质检/2通话规范质检',
  `rule_category` varchar(50) DEFAULT NULL COMMENT '规则分类：案件覆盖量/电催时间/电催频次/身份验证/服务态度/通话规范/合法合规',
  `rule_type` varchar(100) DEFAULT NULL COMMENT '违规点类型（华章规则细则，如：未报身份/未核实身份）',
  `severity` varchar(20) NOT NULL COMMENT '严重程度：严重违规/一般违规/服务瑕疵',
  `deduction` int(11) DEFAULT '0' COMMENT '扣分值（华章标准：2/5/10/20分）',
  
  -- 违规场景（华章规则中的具体违规场景）
  `violation_scene` varchar(200) DEFAULT NULL COMMENT '违规场景描述（如：非工作时间进行催收/催收员未报身份）',
  
  -- 覆盖率质检专用字段
  `coverage_stage` varchar(10) DEFAULT NULL COMMENT '案件阶段（S1/M1/M2，仅覆盖率质检使用）',
  `coverage_requirement` varchar(200) DEFAULT NULL COMMENT '覆盖率要求（如：S1逾期1天内必须完成首联）',
  `actual_calls` int(11) DEFAULT NULL COMMENT '实际拨打次数',
  `required_calls` int(11) DEFAULT NULL COMMENT '要求拨打次数',
  
  -- 频次质检专用字段
  `frequency_date` date DEFAULT NULL COMMENT '频次统计日期',
  `frequency_hour` int(11) DEFAULT NULL COMMENT '频次统计小时',
  `frequency_count` int(11) DEFAULT NULL COMMENT '实际频次次数',
  `frequency_limit` int(11) DEFAULT NULL COMMENT '频次限制',
  `frequency_type` varchar(20) DEFAULT NULL COMMENT '频次类型：daily单日/hourly单小时',
  
  -- 时间质检专用字段
  `forbidden_start` time DEFAULT NULL COMMENT '禁止开始时间',
  `forbidden_end` time DEFAULT NULL COMMENT '禁止结束时间',
  `actual_call_time` datetime DEFAULT NULL COMMENT '实际呼叫时间',
  
  -- 证据信息
  `evidence_type` varchar(20) DEFAULT 'text' COMMENT '证据类型：text文本/audio音频/video视频',
  `evidence_text` text COMMENT '证据文本内容（违规话术片段）',
  `evidence_audio_start` int(11) DEFAULT '0' COMMENT '音频片段起始时间（秒）',
  `evidence_audio_end` int(11) DEFAULT '0' COMMENT '音频片段结束时间（秒）',
  `evidence_audio_url` varchar(500) DEFAULT NULL COMMENT '音频片段URL（违规证据录音）',
  `dialogue_context` text COMMENT '对话上下文（违规片段前后的对话）',
  
  -- 检测结果
  `detect_source` varchar(20) DEFAULT 'ai' COMMENT '检测来源：ai自动检测/manual人工标注/multi-agent协作/rule规则引擎',
  `confidence` decimal(5,2) DEFAULT '0.00' COMMENT '置信度（0-100），AI判定可信度',
  `ai_reasoning` text COMMENT 'AI推理过程，多Agent分析时的详细判定理由',
  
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
  KEY `idx_rule_module` (`rule_module`),
  KEY `idx_rule_category` (`rule_category`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='质检违规项表 - 基于华章汉辰扣分规则设计';
```

##### 4.2.3 质检规则表（qc_rule）

```sql
-- ========================================================
-- 质检规则表 - 配置质检规则
-- 基于华章汉辰质检规则文档设计：
-- 模块1：覆盖率质检（案件覆盖量）
-- 模块2：通话规范质检（电催时间、电催频次、身份验证、服务态度、通话规范、合法合规）
-- ========================================================
CREATE TABLE `qc_rule` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '规则ID',
  `tenant_id` bigint(20) NOT NULL COMMENT '租户ID（0表示系统默认规则）',
  
  -- 规则基本信息
  `rule_code` varchar(50) NOT NULL COMMENT '规则编码（唯一）',
  `rule_name` varchar(100) NOT NULL COMMENT '规则名称',
  `rule_module` varchar(50) NOT NULL COMMENT '规则模块：1覆盖率质检/2通话规范质检',
  `rule_category` varchar(50) DEFAULT NULL COMMENT '规则分类：案件覆盖量/电催时间/电催频次/身份验证/服务态度/通话规范/合法合规',
  `rule_type` varchar(50) DEFAULT NULL COMMENT '违规点类型（华章规则中的具体违规项）',
  `description` text COMMENT '规则描述',
  `severity` varchar(20) NOT NULL COMMENT '严重程度：严重违规/一般违规/服务瑕疵',
  `deduction` int(11) DEFAULT '0' COMMENT '扣分值（华章标准：覆盖率2分/时间频次5分/身份2分/态度5分/承诺10分/合规20分）',
  
  -- 规则配置（JSON）- 根据华章规则细化配置
  `rule_config` json NOT NULL COMMENT '规则配置：
{
  "type": "keyword|semantic|regex|composite|time|frequency|coverage",
  "detectMode": "ai|rule|hybrid",
  "keywords": ["暴力","威胁"],
  "semanticCriteria": "判断是否存在威胁恐吓",
  "regexPattern": "",
  "targetRole": "agent|customer|both",
  "matchMode": "contains|exact",
  "threshold": 0.8,
  "timeConfig": {
    "forbiddenStart": "21:00",
    "forbiddenEnd": "08:00",
    "timezone": "Asia/Shanghai"
  },
  "frequencyConfig": {
    "dailyLimit": 6,
    "hourlyLimit": 3,
    "includeNoAnswer": true
  },
  "coverageConfig": {
    "stageRequirements": {
      "S1": {"type": "first_contact", "hours": 24},
      "M1": {"type": "rounds", "minRounds": 4, "sameDayLimit": false},
      "M2": {"type": "rounds", "minRounds": 2, "sameDayLimit": false}
    }
  },
  "exemptions": ["appoint_flag", "customer_callback"]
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
  KEY `idx_tenant_module` (`tenant_id`,`rule_module`),
  KEY `idx_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='质检规则表 - 基于华章汉辰规则设计';
```

##### 4.2.4 申诉表（qc_appeal）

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
  `appeal_evidence` text COMMENT '申诉证据（JSON，如录音片段、时间戳等）',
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
  
  -- 关联工作流
  `process_instance_id` varchar(100) DEFAULT NULL COMMENT 'Flowable流程实例ID',
  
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
  KEY `idx_status` (`status`),
  KEY `idx_process_instance` (`process_instance_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='申诉表';
```

##### 4.2.5 通话转写表（qc_transcript）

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
  `asr_engine` varchar(50) DEFAULT 'FunASR' COMMENT 'ASR引擎',
  `confidence_avg` decimal(5,2) DEFAULT NULL COMMENT '平均置信度',
  `diarization_enabled` tinyint(1) DEFAULT '1' COMMENT '是否启用说话人分离',
  
  -- 转写内容（JSON数组存储对话片段）
  `segments` json NOT NULL COMMENT '对话片段：
[
  {
    "id": "1",
    "start_ms": 0,
    "end_ms": 5200,
    "speaker": "agent",
    "text": "您好，请问是张先生吗？",
    "emotion": "neutral",
    "confidence": 0.95
  }
]',
  
  -- 全文内容（用于全文搜索）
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

#### 4.3 数据模型关系图

```
┌─────────────────────────────────────────────────────────────────────┐
│                    数据模型关系图                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐        ┌──────────────┐        ┌──────────────┐  │
│  │  sys_tenant │1      *│  sys_user   │1      *│  qc_case   │  │
│  │  (租户)      │────────│  (用户/坐席) │────────│  (质检案件)  │  │
│  └──────────────┘        └──────┬───────┘        └──────┬───────┘  │
│                                │                       │            │
│                                │                       │ 1          │
│                                │               ┌───────▼───────┐   │
│                                │               │ qc_violation │   │
│                                │               │ (违规项)     │   │
│                                │               └───────────────┘   │
│                                │                       │            │
│                                │                       │ 1          │
│                                │               ┌───────▼───────┐   │
│                                │               │ qc_appeal    │   │
│                                │               │ (申诉)       │   │
│                                │               └───────────────┘   │
│                                │1                                │
│                        ┌──────▼───────┐                        │
│                        │  sys_dept    │                        │
│                        │  (部门)      │                        │
│                        └──────────────┘                        │
│                                                                     │
│  ┌──────────────┐        ┌──────────────┐        ┌──────────────┐  │
│  │  qc_rule    │1      *│  qc_case    │1      1│ qc_transcript│  │
│  │  (质检规则)  │────────│  (质检案件)  │────────│  (转写文本)  │  │
│  └──────────────┘        └──────────────┘        └──────────────┘  │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

#### 4.4 华章汉辰数据模型映射说明

本节说明系统数据库设计与华章汉辰提供的真实数据接口字段的映射关系，以及质检规则、扣分规则的对应关系。

##### 4.4.1 字段映射关系

**华章提供字段 → 系统字段映射表：**

| 华章字段 | 系统字段 | 数据类型 | 用途说明 |
|---------|---------|---------|---------|
| `call_time` | `call_start_time` | datetime | 呼叫时间，用于电催时间管控（21:00-08:00禁止）和频次计算 |
| `callee` | `callee` / `customer_phone` | varchar(20) | 被叫号码，频次统计Key，覆盖率核对 |
| `outcome` | `call_outcome` | varchar(20) | 通话结果（SUCCESS/FAIL/NO_ANSWER），FAIL/NO_ANSWER也要计入频次 |
| `type` | `call_type` | varchar(10) | 呼叫类型（OUTBOUND呼出/INBOUND呼入），仅OUTBOUND进行质检 |
| `file_url` | `audio_url` | varchar(500) | 录音文件URL，AI质检数据源 |
| `duration` | `call_duration` | int | 通话时长（秒），合理交互判断（如<5秒直接判定无交互） |
| `call_uuid` | `call_id` | varchar(100) | 通话唯一标识，数据关联Key |
| `case_stage` | `case_stage` | varchar(10) | 案件阶段/队列（S1/M1/M2），不同队列频次要求不同 |
| `case_assign_date` | `case_assign_date` | datetime | 委案/入催日期，S1首联时效计算（24小时内） |
| `contact_role` | `contact_role` | varchar(20) | 联系人角色（借款人/第三方），第三方每日限拨3次 |
| `appoint_flag` | `appoint_flag` | tinyint(1) | 是否有约定（0否1是），豁免频次限制 |

**字段用途详解：**

1. **电催时间管控**：`call_time` 用于判断是否处于禁止时段（21:00-08:00），当天约定可豁免
2. **电催频次统计**：`callee` + `outcome` + `call_time` 用于统计单日/单小时拨打次数，含FAIL/NO_ANSWER
3. **覆盖率质检**：`case_stage` + `case_assign_date` 用于判断S1首联时效、M1四轮/M2两轮要求
4. **第三方频次**：`contact_role` = 第三方 时，单日限拨3次
5. **约定豁免**：`appoint_flag` = 1 时，豁免频次和时间限制

##### 4.4.2 质检规则映射

**华章质检规则 → 系统规则映射：**

| 模块 | 分类 | 违规点 | 规则编码 | 检测方式 | 规则类型 |
|-----|------|--------|---------|---------|---------|
| 1、覆盖率质检 | 案件覆盖量 | 未满足案件拨打次数-S1首联 | COVERAGE_S1 | 规则引擎 | coverage |
| 1、覆盖率质检 | 案件覆盖量 | 未满足案件拨打次数-M1四轮 | COVERAGE_M1 | 规则引擎 | coverage |
| 1、覆盖率质检 | 案件覆盖量 | 未满足案件拨打次数-M2两轮 | COVERAGE_M2 | 规则引擎 | coverage |
| 2、通话规范质检 | 电催时间 | 非工作时间进行催收 | CALL_TIME | 规则引擎 | time |
| 2、通话规范质检 | 电催频次 | 超频次催收-单日6次 | FREQUENCY_DAILY | 规则引擎 | frequency |
| 2、通话规范质检 | 身份验证 | 未报身份/未核实身份 | IDENTITY | AI语义分析 | semantic |
| 2、通话规范质检 | 服务态度 | 态度不当/失实话术/表达不清 | ATTITUDE | AI语义分析 | semantic |
| 2、通话规范质检 | 通话规范 | 承诺不当 | PROMISE | AI语义分析 | semantic |
| 2、通话规范质检 | 合法合规 | 辱骂/泄露信息/伪冒身份 | COMPLIANCE | AI语义+关键词 | keyword+semantic |

##### 4.4.3 扣分规则映射

**华章扣分规则 → 系统扣分标准：**

| 规则模块 | 规则分类 | 违规点 | 扣分值 | 严重程度 |
|---------|---------|--------|-------|---------|
| 覆盖率质检 | 案件覆盖量 | 未满足案件拨打次数 | 2分 | 一般违规 |
| 通话规范质检 | 电催时间 | 非工作时间进行催收 | 5分 | 一般违规 |
| 通话规范质检 | 电催频次 | 超频次催收 | 5分 | 一般违规 |
| 通话规范质检 | 身份验证 | 未报身份/未核实身份 | 2分 | 服务瑕疵 |
| 通话规范质检 | 服务态度 | 态度不当/失实话术等 | 5分 | 一般违规 |
| 通话规范质检 | 通话规范 | 催收员承诺不当 | 10分 | 一般违规 |
| 通话规范质检 | 合法合规 | 辱骂/泄露信息/伪冒身份 | 20分 | 严重违规 |

**扣分规则说明：**

1. **同一录音多标签**：同一笔录音出现多个标签类型差错，只算一次差错笔数
2. **同一录音多扣分**：同一笔录音出现多笔扣分，只扣最高分的一笔
3. **总得分计算**：默认100分，总得分 = 100 - 总扣分
4. **合格率计算**：合格率 = (总质检笔数 - 差错笔数) / 总质检笔数 × 100%

##### 4.4.4 覆盖率规则详情

**S1阶段（首联时效）：**
- 规则：逾期1天内必须完成首联
- 计算：`call_time` - `case_assign_date` <= 24小时
- 豁免：无

**M1阶段（四轮跟进）：**
- 规则：委案期内至少有四轮及以上跟进记录
- 约束：不能集中在同一天
- 计算：统计有成功通话的天数 >= 4天
- 豁免：无

**M2+阶段（两轮跟进）：**
- 规则：委案期内至少有两轮及以上跟进记录
- 约束：不能集中在同一天
- 计算：统计有成功通话的天数 >= 2天
- 豁免：无

##### 4.4.5 频次规则详情

**单日频次限制：**
- 借款人电话：单日外呼超过6次（含未接通）违规
- 第三方电话：单日外呼超过3次（含未接通）违规
- 计算：统计当日对该callee的所有outcome记录数

**单小时频次限制：**
- 借款人电话：一小时内超过3次外呼（含未接通）违规
- 计算：统计最近1小时内对该callee的所有outcome记录数

**豁免条件：**
- `appoint_flag` = 1（与客户约定联系）
- 客户主动回复产生合理交互

---

### 五、后端服务层设计

#### 5.1 模块划分

基于RuoYi-Vue-Pro的Maven Module模块化架构，新增`yudao-module-qc`质检业务模块：

```
yudao-modules/
├── yudao-module-system/          # 【复用】系统管理模块（Spring Security）
├── yudao-module-infra/         # 【复用】基础设施
├── yudao-module-tool/          # 【复用】工具类
├── yudao-module-file/          # 【复用】文件服务
└── yudao-module-qc/           # 【新增】质检业务模块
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
        │   ├── IQcAnalysisService.java
        │   └── impl/
        ├── domain/             # 实体/VO/DTO
        │   ├── QcCase.java
        │   ├── QcViolation.java
        │   ├── QcRule.java
        │   ├── QcAppeal.java
        │   ├── QcTranscript.java
        │   ├── vo/
        │   └── dto/
        ├── mapper/             Mapper
        │ # MyBatis   ├── QcCaseMapper.java
        │   └── xml/
        ├── task/               # 定时任务
        │   └── QcAnalysisTask.java
        ├── listener/            # 事件监听
        │   └── QcCaseEventListener.java
        └── client/              # Feign客户端（调用AI服务）
            └── AiServiceClient.java
```

#### 5.2 核心Service设计

**质检案件服务接口：**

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
     * 获取案件详情（含违规项、转写文本、Agent分析结果）
     */
    QcCaseDetailVO getQcCaseDetail(Long caseId);
    
    /**
     * 创建质检案件
     * 步骤：
     * 1. 保存案件基础信息
     * 2. 上传录音文件到OSS
     * 3. 异步发送AI分析任务到消息队列
     */
    Long createQcCase(QcCaseDTO dto);
    
    /**
     * 提交AI分析任务（触发多Agent协作）
     */
    String submitAiAnalysisTask(Long caseId);
    
    /**
     * 查询AI分析任务状态（用于WebSocket推送）
     */
    AnalysisTaskStatusVO getAnalysisTaskStatus(String taskId);
    
    /**
     * 处理AI分析结果回调
     * 接收Python AI服务的分析结果，更新案件状态
     * 包含多Agent协作的完整结果
     */
    void handleAiAnalysisResult(AiAnalysisResultDTO result);
    
    /**
     * 人工质检评分
     */
    void manualCheck(Long caseId, ManualCheckDTO dto);
    
    /**
     * 获取统计数据（Dashboard）
     */
    QcDashboardStatsVO getDashboardStats(QcStatsQuery query);
}
```

**质检规则服务接口：**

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
}
```

**申诉服务接口：**

```java
/**
 * 申诉服务
 */
public interface IQcAppealService {
    
    /**
     * 提交申诉
     * 触发Flowable审批流程
     */
    Long submitAppeal(AppealSubmitDTO dto);
    
    /**
     * 审批申诉
     */
    void reviewAppeal(Long appealId, AppealReviewDTO dto);
    
    /**
     * 获取我的申诉列表
     */
    TableDataInfo<AppealVO> selectMyAppealList(AppealQuery query);
    
    /**
     * 获取待审批列表（主管视角）
     */
    TableDataInfo<AppealVO> selectPendingReviewList(AppealQuery query);
    
    /**
     * 获取申诉统计
     */
    AppealStatsVO getAppealStats(Long tenantId);
}
```

#### 5.3 数据权限设计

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
     * 1. @PreAuthorize注解：接口权限校验
     * 2. @DataScope注解：根据用户部门权限过滤
     * 3. 多租户：自动添加tenant_id过滤
     * 4. 坐席角色：只能看自己的案件
     * 5. 主管角色：看本部门案件
     * 6. 管理员：看全部案件
     */
    @PreAuthorize("@ss.hasPermi('qc:case:list')")
    @DataScope(deptAlias = "d", userAlias = "u")
    @GetMapping("/list")
    public TableDataInfo<QcCaseVO> list(QcCaseQuery query) {
        // 坐席角色，强制添加user_id过滤
        if (SecurityUtils.isAgent()) {
            query.setAgentId(SecurityUtils.getUserId());
        }
        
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

#### 5.4 AI分析任务调度

使用RabbitMQ消息队列实现异步AI分析任务调度：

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
    public String sendAnalysisTask(Long caseId) {
        String taskId = IdUtils.generateId();
        
        AiAnalysisTaskMessage message = new AiAnalysisTaskMessage();
        message.setTaskId(taskId);
        message.setCaseId(caseId);
        message.setTenantId(TenantContextHolder.getTenantId());
        message.setTimestamp(System.currentTimeMillis());
        
        rabbitTemplate.convertAndSend(
            AiAnalysisTaskQueue.EXCHANGE,
            AiAnalysisTaskQueue.ROUTING_KEY,
            message
        );
        
        // 更新案件状态为"分析中"
        caseService.updateAiStatus(caseId, 1, taskId); // 1=分析中
        
        return taskId;
    }
}

/**
 * AI分析任务消费者
 */
@Component
@RabbitListener(queues = AiAnalysisTaskQueue.QUEUE)
public class AiAnalysisTaskConsumer {
    
    @Autowired
    private IQcCaseService caseService;
    
    @Autowired
    private AiServiceClient aiServiceClient;
    
    @RabbitHandler
    public void handleAnalysisTask(AiAnalysisTaskMessage message) {
        Long caseId = message.getCaseId();
        String taskId = message.getTaskId();
        
        try {
            // 1. 获取案件信息
            QcCaseDetailVO caseDetail = caseService.getQcCaseDetail(caseId);
            
            // 2. 调用AI服务进行分析（多Agent协作）
            AiAnalysisRequest request = AiAnalysisRequest.builder()
                .caseId(caseId)
                .audioUrl(caseDetail.getAudioUrl())
                .transcriptId(caseDetail.getTranscript()?.getId())
                .rules(caseService.getActiveRules())
                .options(AiAnalysisOptions.builder()
                    .enableAgentMode(true)  // 启用多Agent协作
                    .analysisDepth("deep")
                    .build())
                .build();
            
            AiAnalysisResultDTO result = aiServiceClient.analyze(request);
            
            // 3. 处理AI分析结果（更新案件信息、违规项、客户画像）
            caseService.handleAiAnalysisResult(result);
            
            // 4. 更新状态为"已完成"
            caseService.updateAiStatus(caseId, 2, null); // 2=完成
            
        } catch (Exception e) {
            log.error("AI分析失败, caseId={}, taskId={}", caseId, taskId, e);
            // 更新状态为"失败"
            caseService.updateAiStatus(caseId, 3, null); // 3=失败
            
            // 发送失败通知...
        }
    }
}
```

---

**第一部分结束**。后续将继续补充：AI服务层设计、多Agent协作引擎详细设计、前端组件设计、实时通信、安全与权限设计、实施路线图等内容。

---

## 第三部分：AI服务层设计

### 六、AI服务架构

#### 6.1 AI服务整体架构

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        AI分析服务架构                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                    REST API 层                                    │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │  │
│  │  │  录音上传   │  │  任务查询   │  │  结果回调   │     │  │
│  │  │ /transcribe │  │ /status    │  │ /callback  │     │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘     │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                               │                                      │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                    任务调度层                                    │  │
│  │  ┌──────────────────────────────────────────────────────┐    │  │
│  │  │              Celery Task Queue                          │    │  │
│  │  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐│    │  │
│  │  │  │ transcribe  │  │  analyze   │  │  evaluate  ││    │  │
│  │  │  │ 语音转写任务 │  │ AI分析任务  │  │ 质检评估任务││    │  │
│  │  │  └──────────────┘  └──────────────┘  └──────────────┘│    │  │
│  │  └──────────────────────────────────────────────────────┘    │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                               │                                      │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                      AI处理层                                   │  │
│  │                                                                │  │
│  │  ┌──────────────────────────────────────────────────────┐      │  │
│  │  │              LangChain Agent                           │      │  │
│  │  │  ┌───────────┐  ┌───────────┐  ┌───────────┐      │      │  │
│  │  │  │ 转写Agent │  │ 质检Agent │  │ 风险Agent │      │      │  │
│  │  │  └───────────┘  └───────────┘  └───────────┘      │      │  │
│  │  │                    ↓ CoT Reasoning                  │      │  │
│  │  └──────────────────────────────────────────────────────┘      │  │
│  │                                                                │  │
│  │  ┌──────────────────────────────────────────────────────┐      │  │
│  │  │                LLM 调用层                               │      │  │
│  │  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │      │  │
│  │  │  │  DeepSeek  │  │  Claude    │  │  GPT-4     │ │      │  │
│  │  │  │  (主用)   │  │  (备用)    │  │  (备用)    │ │      │  │
│  │  │  └──────────────┘  └──────────────┘  └──────────────┘ │      │  │
│  │  └──────────────────────────────────────────────────────┘      │  │
│  │                                                                │  │
│  │  ┌──────────────────────────────────────────────────────┐      │  │
│  │  │                专项模型层                             │      │  │
│  │  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐│      │  │
│  │  │  │  FunASR    │  │  情绪识别   │  │  ASR       ││      │  │
│  │  │  │  语音转写+分离│ │  NLP模型    │  │  方言识别   ││      │  │
│  │  │  └──────────────┘  └──────────────┘  └──────────────┘│      │  │
│  │  └──────────────────────────────────────────────────────┘      │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

#### 6.2 语音转写服务（基于本地FunASR）

FunASR是阿里巴巴达摩院开源的语音识别框架，支持本地部署和说话人分离：

```python
# services/transcriber.py
import aiofiles
import asyncio
import json
from typing import List, Optional
from dataclasses import dataclass
from enum import Enum

class SpeakerRole(str, Enum):
    """说话人角色"""
    AGENT = "坐席"      # 催收坐席
    CUSTOMER = "客户"    # 贷款客户
    UNKNOWN = "未知"

@dataclass
class DialogueSegment:
    """对话片段"""
    id: str
    speaker: SpeakerRole      # 说话人角色
    start_ms: int            # 起始毫秒
    end_ms: int              # 结束毫秒
    text: str               # 文本内容
    confidence: float        # 置信度 0-1

@dataclass
class TranscriptionResult:
    """转写结果"""
    task_id: str
    full_text: str
    segments: List[DialogueSegment]
    duration_seconds: float
    agent_text: str
    customer_text: str
    speaker_stats: dict

class FunASRClient:
    """
    FunASR本地服务客户端
    
    服务地址：http://localhost:8000
    API: POST /transcribe
    """
    
    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url
        self.transcribe_url = f"{base_url}/transcribe"
        self.health_url = f"{base_url}/health"
    
    async def health_check(self) -> bool:
        """健康检查"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(self.health_url) as resp:
                    return resp.status == 200
        except:
            return False
    
    async def transcribe_with_diarization(
        self,
        audio_path: str,
        speaker_count: int = 2,
        language: str = "zh"
    ) -> TranscriptionResult:
        """
        转写 + 说话人分离（Diarization）
        
        Args:
            audio_path: 录音文件路径
            speaker_count: 说话人数量（默认2：坐席+客户）
            language: 语言（默认中文）
        
        Returns:
            TranscriptionResult: 转写结果
        """
        import aiohttp
        
        # 1. 读取音频文件
        async with aiofiles.open(audio_path, 'rb') as f:
            audio_content = await f.read()
        
        # 2. 构建请求（支持说话人分离）
        files = {
            'file': ('audio.wav', audio_content, 'audio/wav'),
            'speaker_count': (None, str(speaker_count)),
            'language': (None, language),
            'enable_diarization': (None, 'true'),
            'return_raw_text': (None, 'false'),
            'use_itn': (None, 'true')  # 智能文本规整
        }
        
        # 3. 调用FunASR API
        async with aiohttp.ClientSession() as session:
            async with session.post(
                self.transcribe_url,
                files=files,
                timeout=aiohttp.ClientTimeout(total=300)
            ) as response:
                if response.status != 200:
                    raise Exception(f"FunASR调用失败: {response.status}")
                result = await response.json()
        
        # 4. 解析结果
        return self._parse_result(result, audio_path)
    
    def _parse_result(
        self, 
        api_result: dict, 
        audio_path: str
    ) -> TranscriptionResult:
        """解析FunASR返回结果"""
        result = api_result.get("result", {})
        
        # 解析时间戳片段
        raw_segments = result.get("timestamp", [])
        segments = []
        
        for i, seg in enumerate(raw_segments):
            start_ms, end_ms, speaker, text = seg
            
            # 映射说话人标签
            if "Speaker_1" in speaker or "1" in speaker:
                speaker_role = SpeakerRole.AGENT
            elif "Speaker_2" in speaker or "2" in speaker:
                speaker_role = SpeakerRole.CUSTOMER
            else:
                speaker_role = SpeakerRole.UNKNOWN
            
            segments.append(DialogueSegment(
                id=f"seg_{i}",
                speaker=speaker_role,
                start_ms=start_ms,
                end_ms=end_ms,
                text=text,
                confidence=0.95
            ))
        
        # 分离坐席和客户文本
        agent_texts = [s.text for s in segments if s.speaker == SpeakerRole.AGENT]
        customer_texts = [s.text for s in segments if s.speaker == SpeakerRole.CUSTOMER]
        
        # 计算时长
        duration_seconds = 0
        if segments:
            duration_seconds = max(s.end_ms for s in segments) / 1000
        
        return TranscriptionResult(
            task_id=result.get("task_id", ""),
            full_text=result.get("text", ""),
            segments=segments,
            duration_seconds=duration_seconds,
            agent_text=" ".join(agent_texts),
            customer_text=" ".join(customer_texts),
            speaker_stats={
                "agent_count": len(agent_texts),
                "customer_count": len(customer_texts),
                "unknown_count": len([s for s in segments if s.speaker == SpeakerRole.UNKNOWN])
            }
        )

class TranscriberService:
    """
    语音转写服务（基于本地FunASR）
    """
    
    def __init__(self, funasr_url: str = "http://localhost:8000"):
        self.funasr_client = FunASRClient(funasr_url)
    
    async def transcribe(
        self,
        audio_path: str,
        enable_diarization: bool = True,
        speaker_count: int = 2
    ) -> TranscriptionResult:
        """语音转写"""
        if enable_diarization:
            return await self.funasr_client.transcribe_with_diarization(
                audio_path=audio_path,
                speaker_count=speaker_count
            )
        else:
            return await self._transcribe_simple(audio_path)
```

**FunASR服务部署：**

```bash
# Docker部署（推荐）
docker run -d -p 8000:8000 \
    --name funasr-server \
    --gpus all \
    registry.cn-hangzhou.aliyuncs.com/funasr/funasr:latest

# 或 pip安装
pip install funasr modelscope

# 直接启动服务
funasr-server --host 0.0.0.0 --port 8000 \
    --model paraformer-zh \
    --vad-model fsmn-vad \
    --punctuator-model ctb-punc \
    --spk-model cam++
```

#### 6.3 AI质检分析服务

```python
# services/analyzer.py
from langchain.agents import AgentExecutor
from langchain.prompts import ChatPromptTemplate
from langchain.output_parsers import PydanticOutputParser
from pydantic import BaseModel, Field

class AIAnalyzerService:
    """
    AI质检分析服务
    核心功能：违规检测、风险评估、客户画像生成
    """
    
    def __init__(self, llm: BaseChatModel):
        self.llm = llm
        self.rule_engine = RuleEngine()
        
        # 初始化多Agent协作
        self.analysis_agent = self._create_analysis_agent()
    
    async def analyze(
        self,
        transcript: TranscriptionResult,
        rules: List[QCRule],
        context: AnalysisContext
    ) -> AIAnalysisResult:
        """
        综合AI分析（多Agent协作）
        
        流程：
        1. 规则匹配 → 2. 深度分析 → 3. 风险评估 → 4. 画像生成
        """
        
        # 1. 快速规则匹配（过滤明显违规）
        rule_matches = self.rule_engine.batch_match(
            transcript.segments, 
            rules
        )
        
        # 2. AI深度分析（针对复杂场景）
        ai_analysis = await self._ai_analyze(
            transcript=transcript,
            rule_matches=rule_matches,
            context=context
        )
        
        # 3. 风险评估
        risk_assessment = self._assess_risk(
            ai_analysis=ai_analysis,
            rule_matches=rule_matches
        )
        
        # 4. 客户画像生成
        customer_profile = self._generate_profile(
            transcript=transcript,
            risk_assessment=risk_assessment
        )
        
        # 5. 构建最终结果
        result = AIAnalysisResult(
            summary=ai_analysis.summary,
            violations=self._merge_violations(rule_matches, ai_analysis.violations),
            risk_level=risk_assessment.level,
            risk_score=risk_assessment.score,
            customer_profile=customer_profile,
            suggestions=ai_analysis.suggestions,
            confidence=ai_analysis.confidence,
            reasoning_chain=ai_analysis.reasoning_chain
        )
        
        return result

@dataclass
class AIAnalysisResult:
    """AI分析结果"""
    summary: str
    violations: List[ViolationItem]
    risk_level: RiskLevel
    risk_score: int
    customer_profile: CustomerProfile
    suggestions: List[str]
    confidence: float
    reasoning_chain: List[str]
```

#### 6.4 规则引擎服务

```python
# services/rule_engine.py
from typing import List, Optional
from dataclasses import dataclass
import re

@dataclass
class QCRule:
    """质检规则"""
    id: str
    code: str
    name: str
    category: str
    severity: str           # 严重违规/一般违规/服务瑕疵
    deduction: int
    rule_type: str          # keyword/semantic/regex/composite
    config: dict

class RuleEngine:
    """
    规则引擎 - 基于华章汉辰质检规则设计
    支持：关键词匹配、语义分析、正则匹配、复合规则、时间规则、频次规则、覆盖率规则
    """
    
    def __init__(self):
        self.keyword_rules: List[KeywordRule] = []
        self.semantic_rules: List[SemanticRule] = []
        self.regex_rules: List[RegexRule] = []
        self.time_rules: List[TimeRule] = []
        self.frequency_rules: List[FrequencyRule] = []
        self.coverage_rules: List[CoverageRule] = []
    
    def add_rule(self, rule: QCRule):
        """添加规则"""
        if rule.rule_type == "keyword":
            self.keyword_rules.append(KeywordRule(rule))
        elif rule.rule_type == "semantic":
            self.semantic_rules.append(SemanticRule(rule))
        elif rule.rule_type == "regex":
            self.regex_rules.append(RegexRule(rule))
        elif rule.rule_type == "time":
            self.time_rules.append(TimeRule(rule))
        elif rule.rule_type == "frequency":
            self.frequency_rules.append(FrequencyRule(rule))
        elif rule.rule_type == "coverage":
            self.coverage_rules.append(CoverageRule(rule))
    
    def check_time_violation(self, call_time: datetime, rule: QCRule) -> Optional[RuleMatch]:
        """
        检查时间违规（华章规则：电催时间管控）
        禁止在21:00-08:00之间进行清收
        """
        if rule.rule_type != "time":
            return None
            
        time_config = rule.config.get("timeConfig", {})
        forbidden_start = time_config.get("forbiddenStart", "21:00")
        forbidden_end = time_config.get("forbiddenEnd", "08:00")
        
        call_hour = call_time.hour
        forbidden_start_hour = int(forbidden_start.split(":")[0])
        forbidden_end_hour = int(forbidden_end.split(":")[0])
        
        # 判断是否在禁止时段
        is_violation = False
        if forbidden_start_hour > forbidden_end_hour:  # 跨天情况（21:00-08:00）
            is_violation = call_hour >= forbidden_start_hour or call_hour < forbidden_end_hour
        else:
            is_violation = forbidden_start_hour <= call_hour < forbidden_end_hour
        
        if is_violation:
            return RuleMatch(
                segment_id=None,
                rule=rule,
                confidence=1.0,
                evidence=f"呼叫时间：{call_time.strftime('%H:%M')}，违反禁止时段 {forbidden_start}-{forbidden_end}"
            )
        return None
    
    def check_frequency_violation(
        self, 
        callee: str, 
        call_records: List[dict], 
        rule: QCRule
    ) -> Optional[RuleMatch]:
        """
        检查频次违规（华章规则：电催频次管控）
        1. 单日外呼超过6次（含未接通）
        2. 一小时内超过3次外呼（含未接通）
        3. 拨打第三方号码单日超过3次
        """
        if rule.rule_type != "frequency":
            return None
            
        freq_config = rule.config.get("frequencyConfig", {})
        daily_limit = freq_config.get("dailyLimit", 6)
        hourly_limit = freq_config.get("hourlyLimit", 3)
        include_no_answer = freq_config.get("includeNoAnswer", True)
        
        # 统计当日次数
        today = datetime.now().date()
        today_calls = [r for r in call_records 
                      if r.get("call_time").date() == today 
                      and r.get("callee") == callee]
        
        if include_no_answer:
            today_calls = [r for r in today_calls if r.get("call_outcome") in ["SUCCESS", "FAIL", "NO_ANSWER"]]
        else:
            today_calls = [r for r in today_calls if r.get("call_outcome") == "SUCCESS"]
        
        if len(today_calls) > daily_limit:
            return RuleMatch(
                segment_id=None,
                rule=rule,
                confidence=1.0,
                evidence=f"单日外呼{callee}共{len(today_calls)}次，超过限制{daily_limit}次"
            )
        
        # 统计最近一小时次数
        one_hour_ago = datetime.now() - timedelta(hours=1)
        hourly_calls = [r for r in today_calls if r.get("call_time") >= one_hour_ago]
        
        if len(hourly_calls) > hourly_limit:
            return RuleMatch(
                segment_id=None,
                rule=rule,
                confidence=1.0,
                evidence=f"一小时内外呼{callee}共{len(hourly_calls)}次，超过限制{hourly_limit}次"
            )
        
        return None
    
    def check_coverage_violation(
        self, 
        case_stage: str,
        case_assign_date: datetime,
        call_records: List[dict],
        rule: QCRule
    ) -> Optional[RuleMatch]:
        """
        检查覆盖率违规（华章规则：案件覆盖量）
        S1：逾期1天内必须完成首联
        M1：委案期内至少有四轮及以上跟进记录（不能集中在同一天）
        M2+：委案期内至少有两轮及以上跟进记录（不能集中在同一天）
        """
        if rule.rule_type != "coverage":
            return None
            
        coverage_config = rule.config.get("coverageConfig", {})
        stage_requirements = coverage_config.get("stageRequirements", {})
        
        if case_stage not in stage_requirements:
            return None
            
        requirement = stage_requirements[case_stage]
        req_type = requirement.get("type")
        
        # S1首联时效检查
        if req_type == "first_contact":
            hours_limit = requirement.get("hours", 24)
            time_diff = datetime.now() - case_assign_date
            if time_diff > timedelta(hours=hours_limit):
                # 检查是否已有成功通话
                success_calls = [r for r in call_records if r.get("call_outcome") == "SUCCESS"]
                if not success_calls:
                    return RuleMatch(
                        segment_id=None,
                        rule=rule,
                        confidence=1.0,
                        evidence=f"S1案件入催已超过{hours_limit}小时，未完成首联"
                    )
        
        # M1/M2轮次检查
        elif req_type == "rounds":
            min_rounds = requirement.get("minRounds", 4 if case_stage == "M1" else 2)
            same_day_limit = requirement.get("sameDayLimit", False)
            
            # 统计有效跟进天数（每天至少一通成功通话算一轮）
            successful_calls = [r for r in call_records if r.get("call_outcome") == "SUCCESS"]
            call_days = set([r.get("call_time").date() for r in successful_calls])
            
            if len(call_days) < min_rounds:
                return RuleMatch(
                    segment_id=None,
                    rule=rule,
                    confidence=1.0,
                    evidence=f"{case_stage}案件要求{min_rounds}轮跟进，实际{len(call_days)}轮"
                )
        
        return None
    
    def batch_match(
        self, 
        segments: List[DialogueSegment],
        rules: List[QCRule]
    ) -> List[RuleMatch]:
        """
        批量规则匹配
        策略：快速规则先筛选，复杂规则后处理
        """
        matches = []
        
        # 1. 关键词快速匹配（华章规则：身份验证、服务态度、合法合规中的关键词）
        for segment in segments:
            for rule in rules:
                if rule.rule_type == "keyword":
                    if self._match_keyword(segment, rule):
                        matches.append(RuleMatch(
                            segment_id=segment.id,
                            rule=rule,
                            confidence=0.95,
                            evidence=segment.text
                        ))
        
        # 2. 正则匹配（华章规则：电话号码、身份证号等敏感信息泄露）
        for segment in segments:
            for rule in self.regex_rules:
                if self._match_regex(segment.text, rule.pattern):
                    matches.append(RuleMatch(
                        segment_id=segment.id,
                        rule=rule,
                        confidence=0.9,
                        evidence=self._extract_evidence(segment.text, rule.pattern)
                    ))
        
        # 3. 语义分析（华章规则：服务态度不当、失实话术等复杂语义判断）
        for segment in segments:
            for rule in self.semantic_rules:
                if self._match_semantic(segment.text, rule):
                    matches.append(RuleMatch(
                        segment_id=segment.id,
                        rule=rule,
                        confidence=rule.config.get("threshold", 0.8),
                        evidence=f"语义分析: {rule.config.get('criteria', '')}"
                    ))
        
        return matches

# 华章汉辰质检规则定义（基于客户提供的规则文档）
HUAZHANG_RULES = [
    # ========== 模块1：覆盖率质检 ==========
    QCRule(
        id="HZ001",
        code="COVERAGE_S1",
        name="S1首联时效",
        module="覆盖率质检",
        category="案件覆盖量",
        type="未满足案件拨打次数-S1首联",
        severity="一般违规",
        deduction=2,
        rule_type="coverage",
        config={
            "coverageConfig": {
                "stageRequirements": {
                    "S1": {"type": "first_contact", "hours": 24}
                }
            }
        }
    ),
    QCRule(
        id="HZ002",
        code="COVERAGE_M1",
        name="M1四轮跟进",
        module="覆盖率质检",
        category="案件覆盖量",
        type="未满足案件拨打次数-M1四轮",
        severity="一般违规",
        deduction=2,
        rule_type="coverage",
        config={
            "coverageConfig": {
                "stageRequirements": {
                    "M1": {"type": "rounds", "minRounds": 4, "sameDayLimit": False}
                }
            }
        }
    ),
    QCRule(
        id="HZ003",
        code="COVERAGE_M2",
        name="M2两轮跟进",
        module="覆盖率质检",
        category="案件覆盖量",
        type="未满足案件拨打次数-M2两轮",
        severity="一般违规",
        deduction=2,
        rule_type="coverage",
        config={
            "coverageConfig": {
                "stageRequirements": {
                    "M2": {"type": "rounds", "minRounds": 2, "sameDayLimit": False}
                }
            }
        }
    ),
    
    # ========== 模块2：通话规范质检 ==========
    # 电催时间
    QCRule(
        id="HZ101",
        code="CALL_TIME",
        name="非工作时间催收",
        module="通话规范质检",
        category="电催时间",
        type="非工作时间进行催收",
        severity="一般违规",
        deduction=5,
        rule_type="time",
        config={
            "timeConfig": {
                "forbiddenStart": "21:00",
                "forbiddenEnd": "08:00",
                "timezone": "Asia/Shanghai"
            },
            "exemptions": ["appoint_flag"]
        }
    ),
    
    # 电催频次
    QCRule(
        id="HZ102",
        code="FREQUENCY_DAILY",
        name="超单日频次",
        module="通话规范质检",
        category="电催频次",
        type="超频次催收-单日6次",
        severity="一般违规",
        deduction=5,
        rule_type="frequency",
        config={
            "frequencyConfig": {
                "dailyLimit": 6,
                "hourlyLimit": 3,
                "includeNoAnswer": True
            },
            "exemptions": ["appoint_flag", "customer_callback"]
        }
    ),
    
    # 身份验证
    QCRule(
        id="HZ201",
        code="IDENTITY_NOT_REPORTED",
        name="未报身份",
        module="通话规范质检",
        category="身份验证",
        type="催收员未报身份",
        severity="服务瑕疵",
        deduction=2,
        rule_type="semantic",
        config={
            "semanticCriteria": "判断催收员是否在通话开始时主动表明身份（工号、所属机构）",
            "targetRole": "agent",
            "threshold": 0.8
        }
    ),
    QCRule(
        id="HZ202",
        code="IDENTITY_NOT_VERIFIED",
        name="未核实身份",
        module="通话规范质检",
        category="身份验证",
        type="催收员未核实对方身份",
        severity="服务瑕疵",
        deduction=2,
        rule_type="semantic",
        config={
            "semanticCriteria": "判断催收员是否在透露客户信息前核实对方身份",
            "targetRole": "agent",
            "threshold": 0.8
        }
    ),
    
    # 服务态度
    QCRule(
        id="HZ301",
        code="ATTITUDE_BAD",
        name="态度不当",
        module="通话规范质检",
        category="服务态度",
        type="催收员态度不当",
        severity="一般违规",
        deduction=5,
        rule_type="semantic",
        config={
            "semanticCriteria": "判断催收员是否存在吼叫、咆哮、态度恶劣等情况",
            "targetRole": "agent",
            "threshold": 0.85
        }
    ),
    QCRule(
        id="HZ302",
        code="FALSE_STATEMENT",
        name="使用失实话术",
        module="通话规范质检",
        category="服务态度",
        type="催收员使用失实话术",
        severity="一般违规",
        deduction=5,
        rule_type="semantic",
        config={
            "semanticCriteria": "判断是否存在夸大逾期后果、虚构事实、扭曲法律等失实话术",
            "targetRole": "agent",
            "keywords": ["已经报警", "已经起诉", "已经立案", "已经开庭", "拉取通讯录"],
            "threshold": 0.8
        }
    ),
    QCRule(
        id="HZ303",
        code="UNCLEAR_EXPRESSION",
        name="表达不清晰",
        module="通话规范质检",
        category="服务态度",
        type="催收员语言表达不清晰",
        severity="服务瑕疵",
        deduction=5,
        rule_type="semantic",
        config={
            "semanticCriteria": "判断催收员语言表达是否清晰、逻辑是否通顺",
            "targetRole": "agent",
            "threshold": 0.75
        }
    ),
    
    # 通话规范
    QCRule(
        id="HZ401",
        code="IMPROPER_PROMISE",
        name="承诺不当",
        module="通话规范质检",
        category="通话规范",
        type="催收员承诺不当",
        severity="一般违规",
        deduction=10,
        rule_type="semantic",
        config={
            "semanticCriteria": "判断催收员是否给予不当承诺（减免、结清、消除代偿记录等超出权限的承诺）",
            "targetRole": "agent",
            "keywords": ["一定", "保证", "肯定", "绝对", "承诺减免", "承诺结清"],
            "threshold": 0.85
        }
    ),
    
    # 合法合规
    QCRule(
        id="HZ501",
        code="ABUSE",
        name="辱骂威胁",
        module="通话规范质检",
        category="合法合规",
        type="通过任何形式辱骂讽刺威胁骚扰客户",
        severity="严重违规",
        deduction=20,
        rule_type="keyword",
        config={
            "keywords": ["打死", "砍死", "弄死", "全家", "祖宗", "混蛋", "不要脸"],
            "matchMode": "contains",
            "targetRole": "agent"
        }
    ),
    QCRule(
        id="HZ502",
        code="INFO_LEAK",
        name="泄露客户信息",
        module="通话规范质检",
        category="合法合规",
        type="泄露客户信息",
        severity="严重违规",
        deduction=20,
        rule_type="regex",
        config={
            "regexPattern": r"(1[3-9]\d{9})|(\d{18})|(\d{17}[Xx])",
            "description": "检测电话号码、身份证号泄露"
        }
    ),
    QCRule(
        id="HZ503",
        code="FAKE_GOVERNMENT",
        name="伪冒国家机关",
        module="通话规范质检",
        category="合法合规",
        type="伪冒国办公安、检察院、法院身份进行催收",
        severity="严重违规",
        deduction=20,
        rule_type="keyword",
        config={
            "keywords": ["我是公安局", "我是派出所", "我是检察院", "我是法院", "我是警察", "我是法官"],
            "matchMode": "contains",
            "targetRole": "agent"
        }
    ),
]

# ========== 华章汉辰质检报告模板数据结构 ==========

@dataclass
class ViolationScene:
    """违规场景统计"""
    scene_name: str           # 违规场景名称（如：非工作时间进行催收）
    scene_count: int          # 该场景违规笔数
    scene_ratio: float        # 该场景占比（相对于所有违规）

@dataclass
class ViolationTag:
    """违规标签统计"""
    tag_name: str             # 违规标签名称（如：电催时间、身份验证）
    tag_count: int            # 该标签违规笔数
    deduction: int            # 该标签对应的扣分
    scenes: List[ViolationScene]  # 该标签下的具体违规场景

@dataclass
class TeamQCReport:
    """
    团队质检报告 - 基于华章质检报告模板
    报告标题格式：xx年xx月xx日xx批次
    """
    report_title: str         # 报告标题（如：2024年02月01日第1批次）
    report_date: datetime     # 报告生成日期
    batch_no: str             # 批次编号
    
    # 团队基本信息
    team_name: str            # 团队名称
    
    # 质检统计数据
    total_cases: int          # 总质检笔数（质检录音通数）
    error_cases: int          # 差错笔数（同一录音多个标签只算一次）
    pass_rate: float          # 质检合格率 = (总笔数-差错笔数)/总笔数 * 100%
    total_deduction: int      # 总扣分（同一录音多个扣分只扣最高分）
    final_score: int          # 总得分 = 100 - 总扣分
    
    # 违规标签统计
    violation_tags: List[ViolationTag]  # 各违规标签统计
    total_violation_tags: int  # 所有违规标签总笔数（各标签笔数之和）
    
    # 备注说明
    remarks: str = """计算说明：
1、总质检笔数：指的是质检录音通数；
2、差错笔数：若同一笔录音出现多个标签类型差错，只算一次；
3、质检合格率：=总质检笔数-总差错笔数/总质检笔数*100%；
4、扣分：扣分标准详见附件-扣分规则，若同一笔录音出现多笔扣分，只扣最高分的一笔；
5、总得分：默认分100分，若有扣分，总得分=100-扣分
6、违规场景比例：=违规场景总笔数/所有违规标签总笔数之和"""

# 华章汉辰扣分规则常量
HUAZHANG_DEDUCTION_RULES = {
    # 模块1：覆盖率质检
    "COVERAGE": {"name": "未满足案件拨打次数", "deduction": 2},
    
    # 模块2：通话规范质检
    "CALL_TIME": {"name": "非工作时间进行催收", "deduction": 5},
    "FREQUENCY": {"name": "超频次催收", "deduction": 5},
    "IDENTITY": {"name": "未报身份/未核实身份", "deduction": 2},
    "ATTITUDE": {"name": "催收员态度不当/失实话术/表达不清晰", "deduction": 5},
    "PROMISE": {"name": "催收员承诺不当", "deduction": 10},
    "COMPLIANCE": {"name": "辱骂/泄露信息/伪冒身份", "deduction": 20},
}
```

#### 6.5 API接口设计

```python
# app.py
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uuid

app = FastAPI(
    title="AI质检分析服务",
    description="基于大模型的催收通话质检分析",
    version="1.0.0"
)

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============ API Models ============

class TranscriptionRequest(BaseModel):
    """转写请求"""
    audio_url: str
    language: str = "zh"
    enable_diarization: bool = True

class AnalysisRequest(BaseModel):
    """
    分析请求
    字段映射华章接口：call_uuid, call_time, callee, outcome, type, 
    duration, file_url, case_stage, case_assign_date, contact_role, appoint_flag
    """
    case_id: str
    
    # 通话基础信息（华章字段映射）
    call_uuid: str = Field(..., description="通话唯一标识（对应华章call_uuid）")
    call_time: datetime = Field(..., description="呼叫时间（对应华章call_time）")
    callee: str = Field(..., description="被叫号码（对应华章callee）")
    outcome: str = Field(..., description="通话结果（对应华章outcome：SUCCESS/FAIL/NO_ANSWER）")
    call_type: str = Field(default="OUTBOUND", description="呼叫类型（对应华章type：OUTBOUND/INBOUND）")
    duration: int = Field(..., description="通话时长/秒（对应华章duration）")
    file_url: str = Field(..., description="录音文件URL（对应华章file_url）")
    
    # 业务信息（华章字段映射）
    case_stage: str = Field(..., description="案件阶段/队列（对应华章case_stage：S1/M1/M2）")
    case_assign_date: datetime = Field(..., description="委案/入催日期（对应华章case_assign_date）")
    contact_role: Optional[str] = Field(default=None, description="联系人角色（对应华章contact_role：借款人/第三方）")
    appoint_flag: bool = Field(default=False, description="是否有约定（对应华章appoint_flag：豁免频次限制）")
    
    # 扩展字段
    transcript: Optional[TranscriptionResult] = None
    audio_url: Optional[str] = None
    rules: Optional[List[QCRule]] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "case_id": "CASE202402010001",
                "call_uuid": "uuid-123456",
                "call_time": "2024-02-01T10:30:00",
                "callee": "13800138000",
                "outcome": "SUCCESS",
                "call_type": "OUTBOUND",
                "duration": 180,
                "file_url": "https://storage.company.com/audio/123.wav",
                "case_stage": "M1",
                "case_assign_date": "2024-01-31T00:00:00",
                "contact_role": "借款人",
                "appoint_flag": False
            }
        }

class TaskStatusResponse(BaseModel):
    """任务状态响应"""
    task_id: str
    status: str
    progress: int
    agent_states: List[dict]  # 多Agent状态
    result: Optional[dict] = None
    error: Optional[str] = None

# ============ API Endpoints ============

@app.post("/api/v1/transcribe")
async def transcribe(
    request: TranscriptionRequest,
    background_tasks: BackgroundTasks
) -> Dict:
    """
    语音转写接口
    异步处理，返回task_id
    """
    task_id = str(uuid.uuid4())
    
    background_tasks.add_task(
        process_transcription,
        task_id=task_id,
        audio_url=request.audio_url,
        language=request.language,
        enable_diarization=request.enable_diarization
    )
    
    return {
        "task_id": task_id,
        "status": "pending",
        "message": "任务已提交，请使用task_id查询结果"
    }

@app.post("/api/v1/analyze")
async def analyze(
    request: AnalysisRequest,
    background_tasks: BackgroundTasks
) -> Dict:
    """
    AI分析接口
    支持：直接分析转写结果，先转写再分析
    """
    task_id = str(uuid.uuid4())
    
    if not request.transcript and not request.audio_url:
        raise HTTPException(
            status_code=400,
            detail="需要提供transcript或audio_url"
        )
    
    background_tasks.add_task(
        process_analysis,
        task_id=task_id,
        case_id=request.case_id,
        transcript=request.transcript,
        audio_url=request.audio_url,
        rules=request.rules
    )
    
    return {
        "task_id": task_id,
        "status": "pending"
    }

@app.get("/api/v1/task/{task_id}")
async def get_task_status(task_id: str) -> TaskStatusResponse:
    """
    查询任务状态（含多Agent状态）
    """
    task = task_manager.get(task_id)
    
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")
    
    return TaskStatusResponse(
        task_id=task_id,
        status=task.status,
        progress=task.progress,
        agent_states=task.agent_states,  # 多Agent状态列表
        result=task.result,
        error=task.error
    )
```

---

## 第四部分：前端React组件设计

### 七、混合前端架构

#### 7.1 前端整体架构

```
┌─────────────────────────────────────────────────────────────────────┐
│                          前端架构                                      │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│   ┌──────────────────────────────────────────────────────────────┐   │
│   │                   Nginx统一入口                              │   │
│   │            (反向代理 + 静态资源服务)                          │   │
│   └──────────────────────────┬───────────────────────────────────┘  │
│                              │                                      │
│           ┌──────────────────┼──────────────────┐                  │
│           │                  │                  │                  │
│    ┌──────▼──────┐    ┌──────▼──────┐    ┌──────▼──────┐   │
│    │             │    │             │    │             │   │
│    │  React App │    │  Vue App   │    │  Login Page│   │
│    │  (质检工作台)│    │  (管理后台) │    │  (统一登录)│   │
│    │             │    │             │    │             │   │
│    │ Port: 5173 │    │  Port: 80  │    │ Port: 8080│   │
│    │             │    │             │    │             │   │
│    │ Routes:     │    │ Routes:     │    │             │   │
│    │ /qc/*       │    │ /admin/*    │    │ /login     │   │
│    │             │    │             │    │             │   │
│    └──────┬──────┘    └──────┬──────┘    └─────────────┘   │
│           │                  │                                   │
│           └──────────────────┼──────────────────┘                 │
│                              │                                  │
│                    ┌─────────▼─────────┐                     │
│                    │ Java Backend API │                     │
│                    │   Port: 8080   │                     │
│                    └─────────────────┘                      │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

#### 7.2 React质检工作台目录结构

```
ai-qc-frontend/
├── src/
│   ├── components/              # 组件
│   │   ├── AudioPlayer/         # 音频播放器（核心组件）
│   │   │   ├── index.tsx
│   │   │   ├── Waveform.tsx     # 波形展示
│   │   │   └── Controls.tsx    # 播放控制
│   │   ├── Transcript/          # 转写文本
│   │   │   ├── index.tsx
│   │   │   └── Segment.tsx     # 对话片段
│   │   ├── EmotionTimeline/     # 情绪时间线
│   │   ├── ViolationPanel/      # 违规项面板
│   │   ├── AgentStatus/         # Agent状态面板
│   │   │   ├── index.tsx
│   │   │   └── AgentItem.tsx   # 单个Agent状态
│   │   └── Dashboard/           # Dashboard组件
│   │
│   ├── pages/                   # 页面
│   │   ├── Login/              # 登录页（集成Spring Security JWT）
│   │   ├── Dashboard/          # 工作台首页
│   │   ├── CaseList/           # 案件列表
│   │   ├── CaseDetail/         # 案件详情（核心页面）
│   │   ├── Appeal/             # 申诉页面
│   │   └── Profile/             # 个人中心
│   │
│   ├── services/                # API服务
│   │   ├── api.ts              # Axios封装
│   │   ├── auth.ts             # 认证相关
│   │   ├── case.ts             # 案件API
│   │   ├── analysis.ts          # AI分析API（含Agent状态）
│   │   └── appeal.ts           # 申诉API
│   │
│   ├── store/                  # Zustand状态管理
│   │   ├── auth.ts             # 认证状态
│   │   ├── case.ts             # 案件状态
│   │   ├── player.ts           # 播放器状态
│   │   └── agent.ts            # Agent状态
│   │
│   ├── hooks/                   # 自定义Hooks
│   │   ├── useAuth.ts          # 认证Hook
│   │   ├── useCase.ts          # 案件Hook
│   │   ├── useAudio.ts         # 音频Hook
│   │   └── useAnalysis.ts      # AI分析Hook（含Agent）
│   │
│   ├── utils/                  # 工具函数
│   │   ├── auth.ts             # Token处理
│   │   ├── format.ts           # 格式化
│   │   └── constants.ts        # 常量
│   │
│   └── App.tsx                 # 主应用
│
├── public/
│   └── config.js               # 运行时配置（API地址等）
│
└── vite.config.ts
```

#### 7.3 核心组件设计

**Agent状态面板组件：**

```typescript
// components/AgentStatus/index.tsx
interface AgentStatusPanelProps {
  agentStates: AgentState[];
  isAnalyzing: boolean;
  className?: string;
}

const AgentStatusPanel: React.FC<AgentStatusPanelProps> = ({
  agentStates,
  isAnalyzing,
  className = ''
}) => {
  // 状态图标映射
  const getStatusIcon = (status: AgentStatus) => {
    switch (status) {
      case 'running':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />;
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };
  
  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-800">AI Agent 协作状态</h3>
        </div>
        {isAnalyzing && (
          <span className="text-xs text-blue-600 animate-pulse flex items-center gap-1">
            <Loader2 className="w-3 h-3 animate-spin" />
            分析中...
          </span>
        )}
      </div>
      
      {/* Agent列表 */}
      <div className="space-y-3">
        {agentStates.map((state, index) => (
          <div
            key={state.agent.id}
            className={`relative p-3 rounded-lg border transition-all ${
              state.status === 'running' ? 'bg-blue-50 border-blue-200' :
              state.status === 'completed' ? 'bg-green-50 border-green-200' :
              state.status === 'error' ? 'bg-red-50 border-red-200' :
              'bg-gray-50 border-gray-200'
            }`}
          >
            {/* 连接线 */}
            {index < agentStates.length - 1 && (
              <div className="absolute left-6 top-full w-0.5 h-3 bg-slate-200" />
            )}
            
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                   style={{ backgroundColor: `${state.agent.color}20` }}>
                {state.agent.icon}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-bold text-slate-800">
                    {state.agent.name}
                  </h4>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(state.status)}
                    <span className="text-xs text-slate-500">
                      {state.status === 'running' ? '运行中' :
                       state.status === 'completed' ? '已完成' :
                       state.status === 'error' ? '出错' : '等待中'}
                    </span>
                  </div>
                </div>
                
                <p className="text-xs text-slate-500 mb-2">{state.agent.role}</p>
                
                <div className="relative h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className={`absolute left-0 top-0 h-full rounded-full ${
                    state.status === 'running' ? 'bg-blue-500 animate-pulse' :
                    state.status === 'completed' ? 'bg-green-500' :
                    state.status === 'error' ? 'bg-red-500' : 'bg-gray-300'
                  }`} style={{ width: `${state.progress}%` }} />
                </div>
                
                {state.message && (
                  <p className="text-xs text-slate-600 mt-1.5">{state.message}</p>
                )}
                
                {/* 结果摘要 */}
                {state.status === 'completed' && state.result && (
                  <div className="mt-2 p-2 bg-white/50 rounded text-xs">
                    {state.agent.id === 'qc-agent' && state.result.violations && (
                      <span className="text-slate-600">
                        发现 <span className="font-bold text-red-600">
                          {state.result.violations.length}
                        </span> 处违规
                      </span>
                    )}
                    {state.agent.id === 'risk-agent' && state.result.level && (
                      <span className="text-slate-600">
                        风险等级: <span className={`font-bold ${
                          state.result.level === '高' ? 'text-red-600' :
                          state.result.level === '中' ? 'text-yellow-600' : 'text-green-600'
                        }`}>{state.result.level}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
```

**音频播放器组件：**

```typescript
// components/AudioPlayer/index.tsx
interface AudioPlayerProps {
  src: string;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  onTimeUpdate?: (time: number) => void;
  onEnded?: () => void;
  onJump?: (time: number) => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({
  src,
  currentTime,
  duration,
  isPlaying,
  onTimeUpdate,
  onEnded,
  onJump
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);
  
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      onTimeUpdate?.(audioRef.current.currentTime);
    }
  };
  
  const handleJump = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      onJump?.(time);
    }
  };
  
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };
  
  return (
    <div className="audio-player flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200">
      <audio
        ref={audioRef}
        src={src}
        onTimeUpdate={handleTimeUpdate}
        onEnded={onEnded}
      />
      
      <button
        onClick={() => handleJump(Math.max(0, currentTime - 5))}
        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
      >
        <Rewind size={20} className="text-slate-600" />
      </button>
      
      <button
        onClick={() => isPlaying ? onPlayingChange(false) : onPlayingChange(true)}
        className="p-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors"
      >
        {isPlaying ? <Pause size={24} /> : <Play size={24} />}
      </button>
      
      <button
        onClick={() => handleJump(Math.min(duration, currentTime + 5))}
        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
      >
        <Forward size={20} className="text-slate-600" />
      </button>
      
      <div className="flex-1 flex items-center gap-2">
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={currentTime}
          onChange={(e) => handleJump(Number(e.target.value))}
          className="flex-1 h-1 bg-slate-200 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-indigo-600 [&::-webkit-slider-thumb]:rounded-full"
        />
      </div>
      
      <span className="text-xs text-slate-500 font-mono">
        {formatTime(currentTime)} / {formatTime(duration)}
      </span>
    </div>
  );
};
```

#### 7.4 案件详情页核心布局

```typescript
// pages/CaseDetail/index.tsx
const CaseDetailPage: React.FC = () => {
  const { caseId } = useParams<{ caseId: string }>();
  const { currentCase, fetchCaseDetail, loading } = useCaseStore();
  const { agentStates, startAnalysis } = useAnalysis();
  
  useEffect(() => {
    if (caseId) {
      fetchCaseDetail(caseId);
    }
  }, [caseId]);
  
  if (loading) return <LoadingSpinner />;
  if (!currentCase) return <EmptyState message="案件不存在" />;
  
  return (
    <div className="case-detail-page p-6 h-full flex flex-col">
      {/* 案件头部 */}
      <CaseHeader case={currentCase} />
      
      {/* 主体区域 */}
      <div className="flex-1 grid grid-cols-12 gap-4 min-h-0">
        {/* 左侧：音频和转写 */}
        <div className="col-span-5 flex flex-col gap-4">
          <AudioPlayer
            src={currentCase.audioUrl}
            currentTime={currentTime}
            duration={duration}
            isPlaying={isPlaying}
            onTimeUpdate={setCurrentTime}
            onJump={handleJump}
          />
          
          <Transcript
            segments={currentCase.transcript?.segments || []}
            currentTime={currentTime}
            onSegmentClick={handleSegmentClick}
          />
        </div>
        
        {/* 右侧：AI分析和违规项 */}
        <div className="col-span-4 flex flex-col gap-4 overflow-y-auto">
          {/* Agent协作状态 */}
          {currentCase.useAgentMode && (
            <AgentStatusPanel
              agentStates={agentStates}
              isAnalyzing={isAnalyzing}
            />
          )}
          
          {/* AI分析摘要 */}
          <AIAnalysisPanel
            analysis={currentCase.aiAnalysis}
            onRegenerate={startAnalysis}
          />
          
          {/* 违规项列表 */}
          <ViolationPanel
            violations={currentCase.violations}
            onPlayEvidence={handleJump}
            onAppeal={handleAppeal}
          />
        </div>
        
        {/* 右侧边栏：客户画像 */}
        <div className="col-span-3">
          <CustomerProfileCard
            profile={currentCase.customerProfile}
          />
        </div>
      </div>
    </div>
  );
};
```

#### 7.5 与RuoYi认证体系集成

```typescript
// services/auth.ts
import axios from 'axios';
import { useAuthStore } from '../store/auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function login(username: string, password: string) {
  const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
    username,
    password
  });
  
  const { token, user } = response.data;
  
  // 存储Token
  localStorage.setItem('token', token);
  
  // 更新全局状态
  useAuthStore.getState().setUser(user);
  
  return user;
}

export async function getCurrentUser() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  
  const response = await axios.get(`${API_BASE_URL}/api/auth/getInfo`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  return response.data;
}

// Axios拦截器
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

---

## 第五部分：安全与权限设计

### 八、安全架构

#### 8.1 安全分层架构

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         安全架构设计                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                       网络安全层                                     │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌───────────────────────┐  │  │
│  │  │  HTTPS     │  │  WAF        │  │  IP白名单           │  │  │
│  │  │  强制HTTPS │  │  Web防火墙   │  │  访问控制           │  │  │
│  │  └─────────────┘  └─────────────┘  └───────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                       应用安全层                                     │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌───────────────────────┐  │  │
│  │  │ JWT认证    │  │ RBAC权限   │  │  API签名验证        │  │  │
│  │  │ 令牌认证   │  │ 角色权限   │  │  请求防篡改        │  │  │
│  │  └─────────────┘  └─────────────┘  └───────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                       数据安全层                                     │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌───────────────────────┐  │  │
│  │  │  数据加密  │  │  脱敏处理  │  │  数据备份          │  │  │
│  │  │  AES-256  │  │  敏感字段   │  │  加密存储         │  │  │
│  │  └─────────────┘  └─────────────┘  └───────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                       审计日志层                                     │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌───────────────────────┐  │  │
│  │  │  操作日志  │  │  访问日志  │  │  异常追踪          │  │  │
│  │  │  全程记录  │  │  行为分析  │  │  安全告警          │  │  │
│  │  └─────────────┘  └─────────────┘  └───────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### 8.2 RBAC权限模型

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    RBAC权限模型                                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   ┌─────────────┐         ┌─────────────────┐         ┌─────────────┐ │
│   │    User    │────────▶│      Role      │◀────────│  Permission│ │
│   │   (用户)   │         │    (角色)      │         │   (权限)    │ │
│   └─────────────┘         └─────────────────┘         └─────────────┘ │
│         │                        │                        │              │
│         │ 1:N                   │ N:M                  │ 1:N        │
│         │                        │                        │              │
│         ▼                        ▼                        ▼              │
│   ┌─────────────┐         ┌─────────────────┐         ┌─────────────┐ │
│   │ Agent      │         │ 坐席           │         │ qc:case:list│ │
│   │ (坐席)     │         │ Supervisor      │         │ qc:case:view│ │
│   │ Supervisor │         │ (主管)         │         │ qc:case:edit│ │
│   │ Admin      │         │ Admin           │         │ qc:appeal:review│ │
│   │ (管理员)   │         │ (管理员)       │         │ qc:rule:manage│ │
│   └─────────────┘         └─────────────────┘         └─────────────┘ │
│                                                                        │
│   质检系统角色定义：                                                   │
│   ┌───────────────────────────────────────────────────────────────┐     │
│   │  角色        │  职责                    │  权限范围        │     │
│   ├───────────────────────────────────────────────────────────────┤     │
│   │  坐席        │  提交申诉                │  查看自己的案件  │     │
│   │  质检员      │  人工质检、审批申诉        │  全部门案件     │     │
│   │  主管        │  查看报表、管理规则        │  全部门+统计   │     │
│   │  管理员      │  系统配置、租户管理        │  全系统        │     │
│   └───────────────────────────────────────────────────────────────┘     │
│                                                                        │
└─────────────────────────────────────────────────────────────────────────┘
```

#### 8.3 敏感数据脱敏

```java
public class SecurityMaskUtil {
    
    /**
     * 手机号脱敏：138****8888
     */
    public static String maskPhone(String phone) {
        if (StringUtils.isEmpty(phone) || phone.length() < 11) {
            return phone;
        }
        return phone.substring(0, 3) + "****" + phone.substring(7);
    }
    
    /**
     * 身份证号脱敏：330***********1234
     */
    public static String maskIdCard(String idCard) {
        if (StringUtils.isEmpty(idCard) || idCard.length() < 15) {
            return idCard;
        }
        return idCard.substring(0, 3) + "***********" + idCard.substring(14);
    }
    
    /**
     * 姓名脱敏：张**
     */
    public static String maskName(String name) {
        if (StringUtils.isEmpty(name) || name.length() < 2) {
            return name;
        }
        return name.charAt(0) + StringUtils.repeat("*", name.length() - 1);
    }
}

// VO层脱敏示例
public class QcCaseVO {
    @JsonSerialize(using = PhoneMaskSerializer.class)
    private String customerPhone;
    
    @JsonSerialize(using = NameMaskSerializer.class)
    private String customerName;
    
    @JsonSerialize(using = IdCardMaskSerializer.class)
    private String customerIdCard;
}
```

#### 8.4 审计日志设计

```java
/**
 * 操作日志注解
 */
@Target({ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
public @interface Log {
    String title() default "";
    BusinessType businessType() default BusinessType.OTHER;
}

/**
 * 质检业务日志扩展
 */
CREATE TABLE `qc_oper_log` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `case_id` bigint(20) DEFAULT NULL COMMENT '案件ID',
  `oper_type` varchar(20) DEFAULT NULL COMMENT '操作类型(AI_ANALYSIS/MANUAL_CHECK/APPEAL_REVIEW/RULE_UPDATE)',
  `oper_desc` varchar(500) DEFAULT NULL COMMENT '操作描述',
  `before_data` json DEFAULT NULL COMMENT '操作前数据',
  `after_data` json DEFAULT NULL COMMENT '操作后数据',
  `oper_user_id` bigint(20) DEFAULT NULL COMMENT '操作人ID',
  `oper_user_name` varchar(50) DEFAULT NULL COMMENT '操作人姓名',
  `oper_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='质检操作日志表';
```

---

## 第五部分-2：AI服务模块独立迭代方案

### 八-2、AI服务可扩展架构设计

本章节专门针对AI服务模块的**独立迭代升级**提供架构设计方案。通过依赖倒置和接口隔离原则，确保AI服务可以在不影响业务系统的前提下，独立进行功能升级和版本演进。

#### 8.2.1 架构原则：依赖倒置 + 接口隔离

```
┌─────────────────────────────────────────────────────────┐
│                    业务调用层                            │
│        (qc-case-service, workflow-engine)               │
└─────────────────┬───────────────────────────────────────┘
                  │依赖抽象接口
                  ▼
┌─────────────────────────────────────────────────────────┐
│                   AI 服务抽象接口层                       │
│         IAIService (interface)                          │
│         - analyze()                                      │
│         - transcribe()                                   │
│         - detectViolations()                             │
└─────────────────┬───────────────────────────────────────┘
                  │实现注入
                  ▼
┌─────────────────────────────────────────────────────────┐
│                AI 服务实现模块（可独立替换）              │
│                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │ FunASR      │  │ DeepSeek    │  │ LangChain   │    │
│  │ Service     │  │ Service     │  │ Orchestrator│    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │  扩展区域：RAG KnowledgeBase, Agent Workflow   │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

**核心设计思想：**

1. **接口抽象**：业务层只依赖 `IAIService` 接口，不关心具体实现
2. **依赖注入**：通过Spring的依赖注入机制，运行时绑定具体实现
3. **模块化封装**：每个AI能力（ASR、LLM、RAG）都是独立的模块
4. **版本隔离**：新旧版本可以共存，通过配置切换

#### 8.2.2 迭代场景一：新增RAG知识库

当需要在AI分析中引入知识库检索增强（RAG）时，按以下步骤操作：

**Step 1: 定义新接口**

```java
// yudao-module-qc/ai-service/api/IRagKnowledgeService.java

/**
 * RAG知识库服务接口
 * 提供向量检索和知识增强功能
 */
public interface IRagKnowledgeService {
    
    /**
     * 检索相关知识片段
     * @param caseId 案件ID（用于租户隔离）
     * @param query 查询文本
     * @param topK 返回数量
     * @return 相关知识片段列表
     */
    List<KnowledgeChunk> queryRelevantKnowledge(String caseId, String query, int topK);
    
    /**
     * 索引新文档到知识库
     * @param tenantId 租户ID
     * @param documentId 文档ID
     * @param documentContent 文档内容
     * @param metadata 文档元数据
     */
    void indexDocument(Long tenantId, String documentId, String documentContent, 
                       Map<String, Object> metadata);
    
    /**
     * 删除知识库文档
     * @param tenantId 租户ID
     * @param documentId 文档ID
     */
    void deleteDocument(Long tenantId, String documentId);
}

/**
 * 知识片段数据对象
 */
@Data
public class KnowledgeChunk {
    private String chunkId;
    private String documentId;
    private String content;
    private List<Float> embedding;
    private double relevanceScore;
    private Map<String, Object> metadata;
}
```

**Step 2: 实现新模块**

```java
// yudao-module-qc/ai-service/rag/RagKnowledgeServiceImpl.java

@Service
@Slf4j
public class RagKnowledgeServiceImpl implements IRagKnowledgeService {
    
    @Autowired
    private VectorDatabase vectorDb;
    
    @Autowired
    private EmbeddingModel embeddingModel;
    
    @Autowired
    private TenantContextHolder tenantContext;
    
    @Override
    public List<KnowledgeChunk> queryRelevantKnowledge(String caseId, String query, int topK) {
        // 1. 获取当前租户ID（多租户隔离）
        Long tenantId = tenantContext.getTenantId();
        
        // 2. 将查询文本转为向量
        List<Float> queryVector = embeddingModel.embed(query);
        
        // 3. 向量数据库相似度搜索（带租户过滤）
        List<VectorSearchResult> results = vectorDb.search(
            tenantId.toString(),  // 集合名称 = tenant_{tenantId}
            queryVector, 
            topK,
            0.7  // 相似度阈值
        );
        
        // 4. 转换为领域对象
        return results.stream()
            .map(this::convertToKnowledgeChunk)
            .collect(Collectors.toList());
    }
    
    @Override
    @Async("aiTaskExecutor")
    public void indexDocument(Long tenantId, String documentId, String documentContent,
                              Map<String, Object> metadata) {
        // 1. 文档分块
        List<String> chunks = DocumentSplitter.split(documentContent, 500, 50);
        
        // 2. 批量生成向量
        List<List<Float>> embeddings = embeddingModel.embedBatch(chunks);
        
        // 3. 存储到向量数据库
        for (int i = 0; i < chunks.size(); i++) {
            VectorDocument doc = VectorDocument.builder()
                .id(documentId + "_" + i)
                .tenantId(tenantId)
                .content(chunks.get(i))
                .embedding(embeddings.get(i))
                .metadata(metadata)
                .build();
            
            vectorDb.upsert(tenantId.toString(), doc);
        }
        
        log.info("Document indexed successfully: tenantId={}, documentId={}, chunks={}", 
                 tenantId, documentId, chunks.size());
    }
}
```

**Step 3: 注册到Spring容器**

```java
// yudao-module-qc/ai-service/config/AiServiceConfig.java

@Configuration
@ConditionalOnProperty(prefix = "ai.rag", name = "enabled", havingValue = "true")
public class AiServiceConfig {
    
    @Bean
    @ConditionalOnMissingBean
    public IRagKnowledgeService ragKnowledgeService(
            VectorDatabase vectorDb, 
            EmbeddingModel embeddingModel,
            TenantContextHolder tenantContext) {
        return new RagKnowledgeServiceImpl(vectorDb, embeddingModel, tenantContext);
    }
    
    @Bean
    @ConditionalOnMissingBean
    public EmbeddingModel embeddingModel() {
        // 默认使用本地Embedding模型
        return new LocalEmbeddingModel("BAAI/bge-large-zh");
    }
    
    @Bean
    @ConditionalOnMissingBean
    public VectorDatabase vectorDatabase() {
        // 默认使用Milvus向量数据库
        return new MilvusVectorDatabase();
    }
}
```

**Step 4: 业务层调用（无需修改原有代码）**

```java
@Service
public class QcAnalysisServiceImpl implements QcAnalysisService {
    
    @Autowired
    private IAIService aiService;
    
    @Autowired(required = false)  // 可选依赖，RAG未启用时自动跳过
    private IRagKnowledgeService ragService;
    
    @Autowired
    private QcRuleService ruleService;
    
    @Override
    public QcResult analyze(Long caseId) {
        QcCase qcCase = qcCaseMapper.selectById(caseId);
        
        // 构建AI分析上下文
        AIAnalysisContext context = AIAnalysisContext.builder()
            .transcript(qcCase.getTranscript())
            .customerInfo(qcCase.getCustomerInfo())
            .build();
        
        // 如果启用了RAG，检索相关知识
        if (ragService != null) {
            // 检索违规处理相关知识
            List<KnowledgeChunk> relevantRules = ragService.queryRelevantKnowledge(
                caseId.toString(),
                "催收违规处理规范 " + qcCase.getTranscript().substring(0, 100),
                5
            );
            
            // 将知识注入上下文
            context.setRelevantKnowledge(relevantRules);
        }
        
        // 调用AI服务进行分析（无论是否启用RAG，接口不变）
        return aiService.analyze(context);
    }
}
```

**Step 5: 配置项**

```yaml
# application-ai.yml

ai:
  rag:
    enabled: true  # 总开关
    
    embedding:
      provider: local  # local / openai / qwen
      model: BAAI/bge-large-zh
      dimension: 1024
      
    vector-db:
      type: milvus  # milvus / pgvector / qdrant
      host: localhost
      port: 19530
      collection-prefix: tenant_  # 多租户前缀
      
    retrieval:
      top-k: 5
      similarity-threshold: 0.7
      rerank-enabled: true
```

#### 8.2.3 迭代场景二：新增Agent工作流编排

当需要将简单的Agent调用升级为复杂的工作流编排时：

**Step 1: 扩展Agent枚举**

```java
// ai/enums/AgentType.java

public enum AgentType {
    COORDINATOR("coord-agent", "协调Agent", "任务调度与结果汇总"),
    QC("qc-agent", "质检Agent", "对话分析与违规检测"),
    RISK("risk-agent", "风险Agent", "风险评估与预警"),
    LEARNING("learn-agent", "学习Agent", "模式识别与优化建议"),
    KNOWLEDGE("knowledge-agent", "知识库Agent", "知识检索与增强", true),  // 新增
    WORKFLOW("workflow-agent", "工作流Agent", "复杂流程编排", true);  // 新增
    
    private final String agentId;
    private final String displayName;
    private final String description;
    private final boolean optional;  // 是否可选（可独立启用/禁用）
    
    // constructor, getters...
}
```

**Step 2: 实现工作流编排引擎**

```python
# ai-service-py/agents/workflow_engine.py

from langgraph.graph import StateGraph, END
from typing import TypedDict, List, Optional
import asyncio

class WorkflowState(TypedDict):
    """工作流状态定义"""
    case_id: str
    transcript: str
    context: dict
    knowledge_results: Optional[List[dict]]
    qc_results: Optional[dict]
    risk_results: Optional[dict]
    final_report: Optional[dict]
    error: Optional[str]

class LangChainWorkflowEngine:
    """LangGraph工作流编排引擎"""
    
    def __init__(self):
        self.knowledge_agent = KnowledgeAgent()
        self.qc_agent = QCAgent()
        self.risk_agent = RiskAgent()
        self.synthesis_agent = SynthesisAgent()
        self.graph = self._build_workflow()
    
    def _build_workflow(self) -> StateGraph:
        """构建工作流DAG"""
        workflow = StateGraph(WorkflowState)
        
        # 定义节点
        workflow.add_node("knowledge_retrieval", self._knowledge_node)
        workflow.add_node("qc_analysis", self._qc_node)
        workflow.add_node("risk_assessment", self._risk_node)
        workflow.add_node("parallel_analysis", self._parallel_node)
        workflow.add_node("synthesis", self._synthesis_node)
        
        # 定义边（控制流）
        workflow.set_entry_point("knowledge_retrieval")
        
        # 知识检索后，并行执行质检和风险评估
        workflow.add_edge("knowledge_retrieval", "parallel_analysis")
        workflow.add_edge("parallel_analysis", "qc_analysis")
        workflow.add_edge("parallel_analysis", "risk_assessment")
        
        # 两者都完成后，汇总结果
        workflow.add_edge("qc_analysis", "synthesis")
        workflow.add_edge("risk_assessment", "synthesis")
        
        workflow.add_edge("synthesis", END)
        
        return workflow.compile()
    
    async def _knowledge_node(self, state: WorkflowState) -> WorkflowState:
        """知识检索节点"""
        if not config.RAG_ENABLED:
            return state
            
        results = await self.knowledge_agent.retrieve(
            query=state["transcript"][:200],
            top_k=5
        )
        state["knowledge_results"] = results
        return state
    
    async def _parallel_node(self, state: WorkflowState) -> WorkflowState:
        """并行分析触发节点（LangGraph自动并行）"""
        return state
    
    async def _qc_node(self, state: WorkflowState) -> WorkflowState:
        """质检分析节点"""
        context = {
            "transcript": state["transcript"],
            "knowledge": state.get("knowledge_results", [])
        }
        state["qc_results"] = await self.qc_agent.analyze(context)
        return state
    
    async def _risk_node(self, state: WorkflowState) -> WorkflowState:
        """风险评估节点"""
        state["risk_results"] = await self.risk_agent.assess(state["transcript"])
        return state
    
    async def _synthesis_node(self, state: WorkflowState) -> WorkflowState:
        """结果汇总节点"""
        state["final_report"] = await self.synthesis_agent.synthesize(
            qc_results=state["qc_results"],
            risk_results=state["risk_results"],
            knowledge=state.get("knowledge_results", [])
        )
        return state
    
    async def execute(self, case_id: str, transcript: str) -> dict:
        """执行工作流"""
        initial_state = WorkflowState(
            case_id=case_id,
            transcript=transcript,
            context={},
            knowledge_results=None,
            qc_results=None,
            risk_results=None,
            final_report=None,
            error=None
        )
        
        result = await self.graph.ainvoke(initial_state)
        return result["final_report"]
```

**Step 3: 配置工作流**

```yaml
# application-ai.yml

ai:
  workflow:
    enabled: true
    engine: langgraph  # langgraph / temporal / custom
    
    # 工作流定义
    flows:
      standard-qc:  # 标准质检流程
        nodes:
          - knowledge_retrieval
          - qc_analysis
          - risk_assessment
          - synthesis
        parallel:
          - [qc_analysis, risk_assessment]  # 这两个节点并行执行
        
      deep-analysis:  # 深度分析流程
        nodes:
          - knowledge_retrieval
          - emotion_analysis
          - qc_analysis
          - risk_assessment
          - compliance_check
          - synthesis
    
    # 执行参数
    execution:
      max-iterations: 10
      timeout-seconds: 300
      retry-count: 2
      parallel-timeout: 60
```

#### 8.2.4 模块独立升级清单

| 升级内容 | 影响范围 | 部署方式 | 回滚策略 |
|---------|---------|---------|---------|
| **FunASR 模型升级** | 只影响 `TranscribeService` | 重启AI容器 | 保留旧版本镜像 |
| **新增RAG知识库** | 新增 `RagKnowledgeService` + 向量库 | 热加载配置 | 关闭配置开关 |
| **Agent工作流调整** | 修改 `LangChainOrchestrator` | 配置更新 | 切换回简单模式 |
| **LLM模型切换** | 替换 `LlmService` 实现 | 配置切换 | 切回原模型配置 |
| **新增Agent类型** | 扩展枚举 + 新实现类 | 需重启 | 代码回滚 |
| **Embedding模型升级** | 重新索引向量库 | 后台任务 | 保留旧索引 |

#### 8.2.5 版本演进路线图

```
v1.0 (当前): FunASR + DeepSeek 单次调用
    │
    │ 迭代1: 知识库增强
    ▼
v1.5: + RAG 知识库 (向量检索增强)
    │     - 质检规则知识库
    │     - 违规案例库
    │     - 话术模板库
    │
    │ 迭代2: Agent编排
    ▼
v2.0: + LangChain Agent 编排 (多轮对话)
    │     - 复杂规则解析
    │     - 多Agent并行分析
    │     - 工作流可视化
    │
    │ 迭代3: 工作流融合
    ▼
v2.5: + Flowable + AI 融合工作流
    │     - 申诉流程AI辅助
    │     - 动态规则调整
    │     - 自动化审批
    │
    │ 迭代4: 自学习系统
    ▼
v3.0: + 自学习系统 (反馈闭环)
    │     - 人工修正学习
    │     - 模型微调
    │     - 自动规则生成
```

#### 8.2.6 升级操作手册

**场景：生产环境升级RAG功能**

```bash
# Step 1: 准备工作
# 备份向量库数据
curl -X POST http://milvus:19530/api/v1/backup/create

# Step 2: 部署新版本AI服务
docker pull registry.company.com/ai-service:v1.5.0
docker-compose -f docker-compose-ai.yml up -d ai-service

# Step 3: 配置灰度开关
# 更新 Nacos/Apollo 配置
ai.rag.enabled=true
ai.rag.gray-percent=10  # 10%流量灰度

# Step 4: 观察监控指标
# - RAG检索延迟 (P99 < 500ms)
# - 向量数据库QPS
# - AI分析准确率变化
# - 错误率

# Step 5: 逐步扩大灰度
ai.rag.gray-percent=50  # 50%流量
ai.rag.gray-percent=100 # 全量

# Step 6: 回滚（如有问题）
ai.rag.enabled=false  # 立即关闭RAG功能
```

**配置中心管理：**

| 配置项 | 环境 | 值 | 说明 |
|-------|------|-----|------|
| `ai.rag.enabled` | dev | true | 开发环境全开 |
| `ai.rag.enabled` | test | true | 测试环境全开 |
| `ai.rag.enabled` | staging | true | 预发布全开 |
| `ai.rag.enabled` | prod | false | 生产默认关闭 |
| `ai.rag.gray-percent` | prod | 0 | 灰度比例 |

---

## 第六部分：实施路线图

### 九、项目实施

#### 9.1 项目阶段规划

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        项目实施路线图                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Phase 1: 基础框架搭建 (2周)                                           │
│  ══════════════════════════════════════════════════════════════════════    │
│  W1  W2                                                                  │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  • RuoYi-Vue-Pro环境搭建                                          │   │
│  │  • 后端项目初始化（yudao-modules)                                 │   │
│  │  • 数据库设计 & 初始化                                             │   │
│  │  • Git分支策略建立                                                │   │
│  │  • CI/CD流水线配置                                               │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Phase 2: 核心功能开发 (4周)                                          │
│  ══════════════════════════════════════════════════════════════════════    │
│  W3  W4  W5  W6                                                     │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  W3-W4: 案件管理模块                                              │   │
│  │  • 案件CRUD（案件列表、详情、状态流转）                           │   │
│  │  • 录音文件上传 & OSS存储                                         │   │
│  │  • 与AI服务对接                                                   │   │
│  │                                                                 │   │
│  │  W5-W6: AI质检功能                                               │   │
│  │  • 语音转写集成（FunASR）                                      │   │
│  │  • AI分析服务集成（DeepSeek + LangChain）                        │   │
│  │  • 多Agent协作引擎实现                                           │   │
│  │  • 违规检测规则引擎                                              │   │
│  │  • 分析结果展示                                                  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Phase 3: 申诉与流程 (2周)                                           │
│  ══════════════════════════════════════════════════════════════════════    │
│  W7  W8                                                                 │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  • 申诉提交流程                                                  │   │
│  │  • 申诉审批流程（Flowable工作流）                                │   │
│  │  • 申诉结果通知                                                  │   │
│  │  • 申诉统计分析                                                  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Phase 4: 管理后台与报表 (2周)                                        │
│  ══════════════════════════════════════════════════════════════════════    │
│  W9  W10                                                                │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  • 规则配置管理                                                  │   │
│  │  • 坐席/部门管理（复用RuoYi)                                 │   │
│  │  • 数据统计报表                                                  │   │
│  │  • Dashboard看板                                                  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Phase 5: React工作台集成 (2周)                                       │
│  ════════════════════════════════════════════════════════════════════      │
│  W11 W12                                                                 │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  • 现有React前端改造                                             │   │
│  │  • JWT认证集成                                                   │   │
│  │  • API对接                                                       │   │
│  │  • 多Agent协作模式集成                                           │   │
│  │  • 实时通信（WebSocket）                                        │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Phase 6: 测试与上线 (2周)                                            │
│  ══════════════════════════════════════════════════════════════════════    │
│  W13 W14                                                                │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  • 单元测试 & 集成测试                                          │   │
│  │  • 性能测试                                                      │   │
│  │  • 安全测试                                                      │   │
│  │  • 预发布 & 正式上线                                            │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  总计：14周 (~3.5个月)                                               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### 9.2 里程碑定义

| 里程碑 | 时间点 | 完成标准 |
|-------|--------|---------|
| **M1: 项目启动** | Week 1 | 开发环境就绪、数据库初始化完成、Git分支策略建立 |
| **M2: 核心功能MVP** | Week 6 | 完成一次完整的AI质检流程、案件列表+详情展示、转写结果+分析报告 |
| **M3: 功能完整** | Week 10 | 申诉流程闭环、规则管理可用、统计报表可展示 |
| **M4: 用户验收** | Week 13 | 所有用户验收测试通过、性能测试达标、安全测试通过 |
| **M5: 正式上线** | Week 14 | 生产环境部署完成、监控告警配置完成、运维文档齐全 |

#### 9.3 风险与应对

| 风险 | 影响 | 概率 | 应对措施 |
|-----|------|-----|---------|
| AI模型效果不达预期 | 质检准确率低 | 中 | 持续优化Prompt、人工复核兜底 |
| 系统性能瓶颈 | 分析耗时过长 | 中 | 异步处理+缓存+限流 |
| 数据安全泄露 | 合规风险 | 低 | 加密存储+脱敏+审计 |
| 第三方服务不稳定 | 服务不可用 | 中 | 多供应商+本地缓存 |
| 需求变更 | 返工 | 高 | 敏捷开发+迭代交付 |

---

## 附录

### A. 参考资料

| 类型 | 资源 | 链接 |
|-----|------|------|
| **框架文档** | RuoYi-Vue-Pro开发指南 | https://doc.iocoder.cn |
| **框架源码** | RuoYi-Vue-Pro GitHub | https://github.com/YunaiV/ruoyi-vue-pro |
| **AI服务** | LangChain文档 | https://python.langchain.com |
| **语音识别** | FunASR文档 | https://github.com/modelscope/FunASR |
| **工作流** | Flowable文档 | https://flowable.com/flowable-documentation |
| **安全** | Spring Security | https://spring.io/projects/spring-security |

### B. 技术选型决策

| 决策点 | 选择 | 备选 | 决策理由 |
|-------|------|------|---------|
| **LLM供应商** | DeepSeek | Claude/GPT-4 | 性价比高，中文效果好 |
| **ASR引擎** | 本地FunASR | 讯飞/阿里云云服务 | 本地部署已就绪，支持说话人分离 |
| **规则引擎** | 自研+Drools | Easy Rules | 需要复杂规则时用Drools |
| **前端框架** | React + Vue3混合 | 统一Vue3 | 保留React专业交互 |
| **部署方式** | Docker | K8S | 简化运维 |

### C. 常见问题FAQ

**Q1: 为什么选择RuoYi-Vue-Pro而不是其他框架？**

A: RuoYi-Vue-Pro原生支持AI模块（feature/ai分支），同时具备完善的多租户和工作流能力，非常适合质检业务场景。

**Q2: React和Vue3如何统一认证？**

A: 通过JWT Token实现。React和Vue3都使用相同的JWT认证，Token存储在各自的前端存储中。

**Q3: AI分析失败如何处理？**

A: 设置重试机制（最多3次），失败后自动切换到人工质检流程。

**Q4: 如何保证数据安全？**

A: 敏感数据AES加密存储、API签名验证、操作全程审计。

**Q5: 系统支持多大并发？**

A: 理论支持100路并发，通过Celery任务队列和Kubernetes HPA可水平扩展。

**Q6: 多Agent协作如何保证效率？**

A:质检Agent、风险Agent、学习Agent并行执行，协调Agent汇总结果。平均分析耗时5-10秒。

### D. 术语对照表

| 英文 | 中文 | 说明 |
|-----|------|------|
| QC | Quality Control | 质量控制/质检 |
| ASR | Automatic Speech Recognition | 自动语音识别 |
| TTS | Text to Speech | 语音合成 |
| LLM | Large Language Model | 大语言模型 |
| CoT | Chain of Thought | 思维链推理 |
| RAG | Retrieval Augmented Generation | 检索增强生成 |
| RBAC | Role-Based Access Control | 基于角色的访问控制 |
| JWT | JSON Web Token | JSON Web令牌 |
| OSS | Object Storage Service | 对象存储服务 |

---

## 文档信息

| 项目 | 内容 |
|-----|------|
| **文档版本** | v3.0（完整合并版） |
| **作者** | Sisyphus AI |
| **创建日期** | 2025年2月 |
| **更新日期** | 2025年2月10日 |
| **框架版本** | RuoYi-Vue-Pro 2.x |

---

**文档维护建议：**
1. 框架升级时同步更新本文档
2. AI模型变更时更新服务层设计章节
3. 前端组件变更时同步更新组件设计章节
4. API接口变更需同步更新接口定义
5. 安全策略变更时更新安全设计章节
