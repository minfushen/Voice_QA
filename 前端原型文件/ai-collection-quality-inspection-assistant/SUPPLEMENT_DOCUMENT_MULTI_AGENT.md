# 多Agent协同工作设计规范补充文档

> **文档版本**: v1.0
> **更新日期**: 2025年2月
> **适用模块**: AI Agent协作引擎、前端组件架构、实时通信
> **关联文档**: FUSION_TECH_DOCUMENT_PART1.md、FUSION_TECH_DOCUMENT_PART2.md

---

## 目录

1. [多Agent协作引擎架构](#一多agent协作引擎架构)
2. [前端React组件设计规范](#二前端react组件设计规范)
3. [实时状态展示设计](#三实时状态展示设计)
4. [音视频交互设计](#四音视频交互设计)
5. [Mock服务与后端对接规范](#五mock服务与后端对接规范)

---

## 一、多Agent协作引擎架构

### 1.1 Agent角色定义

本系统采用**四Agent协作模式**，每个Agent具有明确的职责边界和专长领域。

#### 1.1.1 协调Agent（Coordinator Agent）

| 属性 | 说明 |
|-----|------|
| **Agent ID** | `coord-agent` |
| **Agent名称** | 协调Agent |
| **角色图标** | 🎯 |
| **主色调** | `#3b82f6`（蓝色） |
| **核心职责** | 任务调度、结果汇总、流程控制 |

**功能描述：**
- 接收用户分析请求，创建分析任务
- 根据任务类型分配给专项Agent
- 监控各Agent执行状态
- 汇总各Agent分析结果
- 生成最终质检报告

**输入：**
```typescript
interface CoordinatorInput {
  taskId: string;
  caseId: string;
  audioUrl: string;
  transcript?: DialogueSegment[];
  options: {
    analysisDepth: 'standard' | 'deep';
    outputFormat: 'summary' | 'detailed';
  };
}
```

**输出：**
```typescript
interface CoordinatorOutput {
  taskId: string;
  status: 'completed' | 'failed' | 'partial';
  agentResults: AgentResult[];
  finalReport: QCReport;
  metadata: {
    totalDuration: number;
    agentCount: number;
    confidence: number;
  };
}
```

#### 1.1.2 质检Agent（QC Agent）

| 属性 | 说明 |
|-----|------|
| **Agent ID** | `qc-agent` |
| **Agent名称** | 质检Agent |
| **角色图标** | 🔍 |
| **主色调** | `#10b981`（绿色） |
| **核心职责** | 对话分析、违规检测、证据提取 |

**功能描述：**
- 解析对话转写文本
- 按规则类型进行分类检测
- 提取违规证据片段
- 计算违规置信度
- 生成判定理由

**检测规则类型：**

| 规则类型 | 说明 | 示例 |
|---------|------|------|
| `keyword` | 关键词匹配 | 检测"坐牢"、"黑名单"等敏感词 |
| `semantic` | 语义理解 | 判断是否存在威胁、恐吓等语义 |
| `regex` | 正则表达式 | 检测特定格式内容 |
| `composite` | 复合规则 | 多条件组合判断 |

**输出数据结构：**
```typescript
interface QCAgentOutput {
  agentId: 'qc-agent';
  violations: ViolationItem[];
  analysisSteps: string[];
  totalDeduction: number;
  complianceScore: number;
  confidence: number;
}

interface ViolationItem {
  id: string;
  ruleId: string;
  ruleName: string;
  description: string;
  evidence: string;
  timestamp: number;      // 证据在音频中的时间戳
  deduction: number;
  severity: '严重违规' | '一般违规' | '服务瑕疵';
  confidence: number;
  reasoning: string;     // AI判定理由
  agentSource: '质检Agent';
}
```

#### 1.1.3 风险Agent（Risk Agent）

| 属性 | 说明 |
|-----|------|
| **Agent ID** | `risk-agent` |
| **Agent名称** | 风险Agent |
| **角色图标** | ⚠️ |
| **主色调** | `#f59e0b`（橙色） |
| **核心职责** | 风险评估、投诉预警、升级建议 |

**功能描述：**
- 评估客户投诉风险等级
- 分析情绪波动趋势
- 识别升级风险点
- 生成风险处置建议

**风险评估维度：**

| 评估维度 | 指标 | 权重 |
|---------|------|------|
| **情绪风险** | 愤怒次数、情绪强度 | 35% |
| **投诉倾向** | 提及投诉、举报、媒体 | 30% |
| **违规关联** | 坐席严重违规数 | 20% |
| **历史表现** | 客户历史投诉记录 | 15% |

**输出数据结构：**
```typescript
interface RiskAgentOutput {
  agentId: 'risk-agent';
  riskLevel: '高' | '中' | '低';
  riskScore: number;           // 0-100
  factors: RiskFactor[];
  complaintRisk: '高' | '中' | '低';
  escalationRisk: '高' | '中' | '低';
  recommendation: string;
}

interface RiskFactor {
  factor: string;
  weight: number;
  score: number;
  description: string;
}
```

#### 1.1.4 学习Agent（Learning Agent）

| 属性 | 说明 |
|-----|------|
| **Agent ID** | `learn-agent` |
| **Agent名称** | 学习Agent |
| **角色图标** | 📚 |
| **主色调** | `#8b5cf6`（紫色） |
| **核心职责** | 模式识别、历史匹配、改进建议 |

**功能描述：**
- 匹配历史相似案例
- 识别优秀实践和问题模式
- 生成针对性改进建议
- 构建客户画像标签

**输出数据结构：**
```typescript
interface LearningAgentOutput {
  agentId: 'learn-agent';
  suggestions: Suggestion[];
  similarCases: CaseMatch[];
  customerProfile: CustomerProfile;
  improvement: '优秀' | '良好' | '需重点关注';
}

interface Suggestion {
  category: '话术培训' | '情绪管理' | '沟通技巧' | '合规学习';
  content: string;
  priority: '高' | '中' | '低';
}

interface CustomerProfile {
  repaymentWill: '高' | '中' | '低';
  economicStatus: string;        // 稳定/困难/失业
  negotiationAttitude: '配合' | '犹豫' | '对抗' | '回避';
  complaintRisk: '高' | '中' | '低';
  isRefuseRepayment: boolean;
  todoItems: string;
  nextContactTime: string;
  status: string;
}
```

### 1.2 协作流程设计

#### 1.2.1 完整协作时序图

```
┌─────────┐     ┌──────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  用户   │     │ 协调Agent│     │  质检Agent  │     │  风险Agent  │     │  学习Agent  │
└────┬────┘     └────┬─────┘     └──────┬──────┘     └──────┬──────┘     └──────┬──────┘
     │               │                  │                   │                   │
     │  发起分析请求  │                  │                   │                   │
     │──────────────>│                  │                   │                   │
     │               │                  │                   │                   │
     │               │  创建任务        │                   │                   │
     │               │───────────────> │                   │                   │
     │               │                  │                   │                   │
     │               │  分配质检任务    │                   │                   │
     │               │───────────────────────────────>       │                   │
     │               │                  │                   │                   │
     │               │  分配风险任务    │                   │                   │
     │               │───────────────────────────────────────>               │
     │               │                  │                   │                   │
     │               │                  │   对话分析        │                   │
     │               │                  │   违规检测        │                   │
     │               │                  │   证据提取        │                   │
     │               │                  │<──────────────────│                   │
     │               │                  │                   │                   │
     │               │                  │                   │  风险评估         │
     │               │                  │                   │  投诉预警         │
     │               │                  │                   │<──────────────────│
     │               │                  │                   │                   │
     │               │                  │                   │                   │  案例匹配
     │               │                  │                   │                   │  建议生成
     │               │                  │                   │                   │  画像构建
     │               │                  │                   │                   │<──────────────────│
     │               │                  │                   │                   │
     │               │  汇总所有结果    │                   │                   │
     │               │<───────────────────────────────       │                   │
     │               │<───────────────────────────────────────               │
     │               │                  │                   │                   │
     │               │  生成最终报告    │                   │                   │
     │               │                  │                   │                   │
     │   分析完成    │<─────────────────│                   │                   │
     │<──────────────│                  │                   │                   │
     │               │                  │                   │                   │
```

#### 1.2.2 详细步骤说明

| 步骤 | 执行Agent | 操作描述 | 预计耗时 |
|-----|----------|---------|---------|
| Step 1 | 协调Agent | 接收分析请求，创建任务ID，初始化状态 | 100ms |
| Step 2 | 协调Agent | 分配质检任务给质检Agent | 50ms |
| Step 3 | 协调Agent | 分配风险任务给风险Agent | 50ms |
| Step 4 | 协调Agent | 分配学习任务给学习Agent | 50ms |
| Step 5 | 质检Agent | 加载质检规则配置 | 200ms |
| Step 6 | 质检Agent | 逐句分析对话内容 | 2-5s |
| Step 7 | 质检Agent | 检测违规项并计算置信度 | 500ms |
| Step 8 | 质检Agent | 返回质检结果 | 100ms |
| Step 9 | 风险Agent | 加载风险评估模型 | 300ms |
| Step 10 | 风险Agent | 分析情绪指标和投诉倾向 | 1-2s |
| Step 11 | 风险Agent | 计算风险评分和等级 | 300ms |
| Step 12 | 风险Agent | 返回风险评估结果 | 100ms |
| Step 13 | 学习Agent | 匹配历史相似案例 | 500ms |
| Step 14 | 学习Agent | 生成改进建议 | 300ms |
| Step 15 | 学习Agent | 构建客户画像 | 200ms |
| Step 16 | 学习Agent | 返回学习结果 | 100ms |
| Step 17 | 协调Agent | 汇总所有Agent结果 | 200ms |
| Step 18 | 协调Agent | 生成最终质检报告 | 300ms |
| Step 19 | 协调Agent | 推送结果给前端 | 100ms |

**总预计耗时：** 约 5-10 秒（视录音长度和对话复杂度而定）

### 1.3 Agent状态机设计

#### 1.3.1 Agent状态定义

```typescript
type AgentStatus = 'idle' | 'running' | 'completed' | 'error' | 'timeout';

interface AgentState {
  agent: MockAgent;
  status: AgentStatus;
  progress: number;        // 0-100
  message: string;         // 当前状态消息
  result?: any;           // 分析结果（完成后）
  error?: string;         // 错误信息（出错时）
  startTime?: Date;       // 开始时间
  endTime?: Date;         // 结束时间
}
```

#### 1.3.2 状态流转图

```
                    ┌─────────────────────────────────────────┐
                    │                                         │
                    ▼                                         │
            ┌──────────────┐                            ┌─────┴─────┐
            │              │                            │           │
            │    idle      │ ─────────────────────────►│  running  │
            │   (空闲)     │         接收任务            │  (运行中)  │
            │              │                            │           │
            └──────┬───────┘                            └─────┬─────┘
                   │                                          │
                   │                                          │
                   │                                          │
                   │  完成分析                                 │  出错
                   │                                          │
           ┌───────▼───────┐                            ┌─────▼─────┐
           │               │                            │           │
           │   completed   │                            │   error   │
           │    (完成)     │                            │   (错误)   │
           │               │                            │           │
           └───────┬───────┘                            └─────┬─────┘
                   │                                          │
                   │                                          │
                   │                                          │  重试
                   │                                          │
                   │                                          ▼
                   │                                  ┌──────────────┐
                   │                                  │              │
                   └─────────────────────────────────►│    retry     │
                             重置                          │   (重试中)   │
                                                          │              │
                                                          └──────┬───────┘
                                                                 │
                                                                 │  重试成功
                                                                 │
                                                                 ▼
                                                          ┌──────────────┐
                                                          │              │
                                                          │   completed  │
                                                          │              │
                                                          └──────────────┘
```

#### 1.3.3 进度消息规范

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

### 1.4 Agent间通信协议

#### 1.4.1 消息格式定义

```typescript
// 基础消息格式
interface AgentMessage {
  messageId: string;           // 消息唯一ID
  fromAgent: string;           // 发送方Agent ID
  toAgent: string;             // 接收方Agent ID
  messageType: MessageType;    // 消息类型
  payload: any;                // 消息内容
  timestamp: Date;             // 发送时间
  correlationId: string;       // 关联任务ID
}

type MessageType =
  | 'TASK_REQUEST'      // 任务请求
  | 'TASK_RESPONSE'     // 任务响应
  | 'PROGRESS_REPORT'   // 进度报告
  | 'RESULT_REPORT'     // 结果报告
  | 'ERROR_REPORT'      // 错误报告
  | 'CANCEL_REQUEST'    // 取消请求
  | 'HEARTBEAT';        // 心跳检测
```

#### 1.4.2 任务分配消息示例

**请求消息：**
```json
{
  "messageId": "msg-001",
  "fromAgent": "coord-agent",
  "toAgent": "qc-agent",
  "messageType": "TASK_REQUEST",
  "payload": {
    "taskId": "task-20250210-001",
    "taskType": "quality_check",
    "priority": "high",
    "inputData": {
      "caseId": "case-001",
      "transcript": [...],
      "audioUrl": "https://storage.example.com/audio/001.mp3"
    },
    "config": {
      "rules": ["R001", "R002", "R003"],
      "confidenceThreshold": 0.8
    }
  },
  "timestamp": "2025-02-10T10:00:00.000Z",
  "correlationId": "task-20250210-001"
}
```

**响应消息：**
```json
{
  "messageId": "msg-002",
  "fromAgent": "qc-agent",
  "toAgent": "coord-agent",
  "messageType": "TASK_RESPONSE",
  "payload": {
    "taskId": "task-20250210-001",
    "status": "completed",
    "progress": 100,
    "result": {
      "violations": [...],
      "complianceScore": 85,
      "totalDeduction": 15
    }
  },
  "timestamp": "2025-02-10T10:00:05.000Z",
  "correlationId": "task-20250210-001"
}
```

### 1.5 后端API接口设计

#### 1.5.1 分析任务API

```yaml
POST /qc/analysis/start
  功能: 发起质检分析任务
  请求参数:
    - caseId: 案件ID
    - options: 分析选项
      - analysisDepth: standard | deep
      - outputFormat: summary | detailed
  响应:
    - taskId: 任务ID
    - status: 任务状态
    - estimatedTime: 预计耗时（秒）

GET /qc/analysis/{taskId}/status
  功能: 查询任务状态
  响应:
    - taskId: 任务ID
    - status: running | completed | failed
    - progress: 完成进度
    - agentStates: 各Agent状态数组

GET /qc/analysis/{taskId}/result
  功能: 获取分析结果
  响应:
    - taskId: 任务ID
    - status: completed
    - report: 完整分析报告
      - summary: 摘要
      - violations: 违规项列表
      - riskAssessment: 风险评估
      - customerProfile: 客户画像
      - suggestions: 改进建议
```

#### 1.5.2 WebSocket实时推送

```yaml
WebSocket: /ws/analysis/{taskId}
  功能: 实时推送分析进度和结果

  消息类型:
    - task.started: 任务开始
      { type: 'task.started', taskId: 'xxx', timestamp: '...' }

    - agent.started: Agent开始执行
      { type: 'agent.started', agentId: 'qc-agent', timestamp: '...' }

    - agent.progress: Agent进度更新
      { type: 'agent.progress', agentId: 'qc-agent', progress: 50, message: '检测违规项...' }

    - agent.completed: Agent完成
      { type: 'agent.completed', agentId: 'qc-agent', result: {...} }

    - task.completed: 任务完成
      { type: 'task.completed', taskId: 'xxx', report: {...} }

    - task.error: 任务出错
      { type: 'task.error', taskId: 'xxx', error: '...' }
```

---

## 二、前端React组件设计规范

### 2.1 组件目录结构

```
ai-qc-platform/
├── src/
│   ├── components/                  # 公共组件
│   │   ├── AgentStatusPanel.tsx     # Agent状态面板
│   │   ├── EmotionTimeline.tsx      # 情绪时间线
│   │   ├── Sidebar.tsx             # 侧边栏导航
│   │   ├── Transcript.tsx          # 对话转写
│   │   ├── AudioPlayer.tsx         # 音频播放器
│   │   ├── KPICard.tsx             # KPI指标卡片
│   │   └── LoadingSpinner.tsx      # 加载动画
│   │
│   ├── pages/                       # 页面组件
│   │   ├── Dashboard.tsx           # 数据概览
│   │   ├── CaseList.tsx           # 案件列表
│   │   ├── CaseDetail.tsx         # 案件详情
│   │   ├── Appeals.tsx            # 申诉管理
│   │   └── Settings.tsx           # 系统设置
│   │
│   ├── services/                    # 服务层
│   │   ├── api.ts                 # API调用封装
│   │   ├── agentService.ts        # Agent协作服务
│   │   ├── websocket.ts           # WebSocket服务
│   │   └── storageService.ts      # 本地存储服务
│   │
│   ├── hooks/                       # 自定义Hooks
│   │   ├── useAnalysis.ts         # 分析状态Hook
│   │   ├── useAudioPlayer.ts      # 音频播放Hook
│   │   ├── useWebSocket.ts        # WebSocket Hook
│   │   └── usePermissions.ts       # 权限Hook
│   │
│   ├── store/                       # 状态管理
│   │   ├── analysisStore.ts       # 分析状态
│   │   ├── caseStore.ts          # 案件数据
│   │   └── userStore.ts           # 用户状态
│   │
│   ├── types/                       # TypeScript类型
│   │   ├── agent.ts               # Agent类型定义
│   │   ├── case.ts                # 案件类型定义
│   │   └── common.ts              # 公共类型
│   │
│   ├── utils/                       # 工具函数
│   │   ├── format.ts              # 格式化工具
│   │   ├── validator.ts           # 校验工具
│   │   └── constants.ts           # 常量定义
│   │
│   └── styles/                      # 样式文件
│       ├── global.css              # 全局样式
│       └── theme.ts                # 主题配置
```

### 2.2 组件设计原则

#### 2.2.1 组件分类规范

| 分类 | 说明 | 示例 |
|-----|------|------|
| **容器组件** | 包含业务逻辑，负责数据获取 | CaseDetail、CaseList |
| **展示组件** | 纯UI渲染，接收props | AgentStatusPanel、Transcript |
| **公共组件** | 跨页面复用 | KPICard、LoadingSpinner |
| **布局组件** | 页面结构布局 | Sidebar、Header |

#### 2.2.2 Props类型规范

```typescript
// ✅ 好的实践：明确的类型定义
interface AgentStatusPanelProps {
  agentStates: AgentState[];
  isAnalyzing: boolean;
  className?: string;
  onAgentClick?: (agentId: string) => void;
}

// ❌ 不好的实践：过于宽泛的类型
interface BadProps {
  data: any;
  callback: Function;
}
```

#### 2.2.3 事件处理规范

```typescript
// ✅ 推荐：明确的回调类型
interface TranscriptProps {
  segments: DialogueSegment[];
  activeTimestamp: number;
  onSegmentClick?: (segment: DialogueSegment) => void;
  onTimestampJump?: (timestamp: number) => void;
}

// 使用示例
const handleSegmentClick = (segment: DialogueSegment) => {
  onSegmentClick?.(segment);
  onTimestampJump?.(segment.start);
};
```

### 2.3 状态管理规范

#### 2.3.1 useState使用规范

```typescript
// ✅ 推荐：相关状态合并
const [analysisState, setAnalysisState] = useState({
  status: 'idle' as const,
  progress: 0,
  currentAgent: null as string | null,
  message: '',
  result: null as AIAnalysisResult | null,
  error: null as string | null,
});

// ❌ 不推荐：过度拆分
const [status, setStatus] = useState('idle');
const [progress, setProgress] = useState(0);
const [message, setMessage] = useState('');
```

#### 2.3.2 useEffect依赖规范

```typescript
// ✅ 推荐：完整的依赖数组
useEffect(() => {
  const subscription = websocketService.connect(taskId);
  
  return () => {
    subscription.unsubscribe();
  };
}, [taskId]); // 依赖taskId变化时重新连接

// ❌ 不推荐：空依赖数组
useEffect(() => {
  const subscription = websocketService.connect(taskId);
  return () => subscription.unsubscribe();
}, []); // taskId变化时不会重新连接
```

#### 2.3.3 自定义Hook模式

```typescript
// 分析状态Hook
export const useAnalysis = (caseId: string) => {
  const [analysisState, setAnalysisState] = useState<AnalysisState>(initialState);
  const [agentStates, setAgentStates] = useState<AgentState[]>([]);
  
  const startAnalysis = useCallback(async () => {
    const taskId = await analysisService.start(caseId);
    websocketService.subscribe(taskId, handleStateUpdate);
    setAnalysisState(prev => ({ ...prev, status: 'running' }));
  }, [caseId]);
  
  const cancelAnalysis = useCallback(() => {
    analysisService.cancel(taskId);
  }, [taskId]);
  
  return {
    analysisState,
    agentStates,
    startAnalysis,
    cancelAnalysis,
  };
};
```

### 2.4 关键组件实现规范

#### 2.4.1 AgentStatusPanel组件

```typescript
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
      {/* Agent列表 */}
      <div className="space-y-3">
        {agentStates.map((state, index) => (
          <div key={state.agent.id}>
            {/* 连接线 */}
            {index < agentStates.length - 1 && (
              <div className="absolute left-6 top-full w-0.5 h-3 bg-slate-200" />
            )}
            
            {/* Agent信息 */}
            <div className="flex items-start gap-3">
              {/* Agent图标 */}
              <div className="w-10 h-10 rounded-full flex items-center justify-center"
                   style={{ backgroundColor: `${state.agent.color}20` }}>
                {state.agent.icon}
              </div>
              
              {/* 详细信息 */}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold">{state.agent.name}</h4>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(state.status)}
                    <span className="text-xs">{getStatusText(state.status)}</span>
                  </div>
                </div>
                
                {/* 进度条 */}
                <div className="relative h-1.5 bg-slate-200 rounded-full mt-2">
                  <div className="absolute left-0 top-0 h-full rounded-full transition-all"
                       style={{ width: `${state.progress}%` }} />
                </div>
                
                {/* 状态消息 */}
                {state.message && (
                  <p className="text-xs text-slate-600 mt-1">{state.message}</p>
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

#### 2.4.2 AudioPlayer组件

```typescript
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
  
  // 播放控制
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);
  
  // 时间更新
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      onTimeUpdate?.(audioRef.current.currentTime);
    }
  };
  
  // 跳转时间
  const handleJump = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      onJump?.(time);
    }
  };
  
  return (
    <div className="audio-player">
      <audio
        ref={audioRef}
        src={src}
        onTimeUpdate={handleTimeUpdate}
        onEnded={onEnded}
      />
      
      {/* 播放控制按钮 */}
      <button onClick={() => onJump?.(Math.max(0, currentTime - 5))}>
        <Rewind size={20} />
      </button>
      
      <button onClick={() => isPlaying ? onPlayingChange(false) : onPlayingChange(true)}>
        {isPlaying ? <Pause size={24} /> : <Play size={24} />}
      </button>
      
      <button onClick={() => onJump?.(Math.min(duration, currentTime + 5))}>
        <Forward size={20} />
      </button>
      
      {/* 进度条 */}
      <input
        type="range"
        min={0}
        max={duration}
        value={currentTime}
        onChange={(e) => handleJump(Number(e.target.value))}
        className="progress-bar"
      />
      
      {/* 时间显示 */}
      <span className="time-display">
        {formatTime(currentTime)} / {formatTime(duration)}
      </span>
    </div>
  );
};
```

---

**（第一部分结束，后续将继续补充：三、实时状态展示设计；四、音视频交互设计；五、Mock服务与后端对接规范）**

---

## 三、实时状态展示设计

### 3.1 状态面板UI规范

#### 3.1.1 Agent状态面板布局

```
┌─────────────────────────────────────────────────────────────────┐
│  🎯 AI Agent 协作状态                                    ⏳ 分析中... │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ 🎯 协调Agent                              ✅ 已完成 100%    │  │
│  │    任务调度与结果汇总                                         │  │
│  │    ████████████████████████████████████████████████       │  │
│  │    汇总各Agent分析结果，完成最终报告生成                     │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                              ▼                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ 🔍 质检Agent                            ✅ 已完成 100%    │  │
│  │    对话分析与违规检测                                         │  │
│  │    ████████████████████████████████████████████████       │  │
│  │    发现 3 处违规，包含 1 项严重违规                          │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                              ▼                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ ⚠️ 风险Agent                            ✅ 已完成 100%    │  │
│  │    风险评估与预警                                             │  │
│  │    ████████████████████████████████████████████████       │  │
│  │    风险等级: 中                                              │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                              ▼                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ 📚 学习Agent                            ✅ 已完成 100%    │  │
│  │    模式识别与优化建议                                         │  │
│  │    ████████████████████████████████████████████████       │  │
│  │    生成 5 条改进建议                                          │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  💡 多Agent协作说明：                                           │
│     协调Agent负责任务分配，质检Agent分析对话内容，                │
│     风险Agent评估投诉风险，学习Agent生成改进建议。                │
│     多个Agent并行工作，共同完成质检分析。                        │
└─────────────────────────────────────────────────────────────────┘
```

#### 3.1.2 状态颜色规范

| 状态 | 背景色 | 边框色 | 进度条颜色 | 图标 |
|-----|-------|-------|----------|------|
| **空闲 (idle)** | `bg-gray-50` | `border-gray-200` | `bg-gray-300` | ⏳ 灰色时钟 |
| **运行中 (running)** | `bg-blue-50` | `border-blue-200` | `bg-blue-500` | 🔄 蓝色旋转 |
| **已完成 (completed)** | `bg-green-50` | `border-green-200` | `bg-green-500` | ✅ 绿色勾选 |
| **出错 (error)** | `bg-red-50` | `border-red-200` | `bg-red-500` | ❌ 红色警告 |

#### 3.1.3 进度条动画规范

```typescript
// 进度条组件实现
const ProgressBar: React.FC<{ progress: number; status: AgentStatus }> = ({
  progress,
  status
}) => {
  const getProgressColor = () => {
    switch (status) {
      case 'running': return 'bg-blue-500';
      case 'completed': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-300';
    }
  };
  
  return (
    <div className="relative h-1.5 bg-slate-200 rounded-full overflow-hidden">
      <div
        className={`absolute left-0 top-0 h-full rounded-full transition-all duration-500 ${getProgressColor()}`}
        style={{ width: `${progress}%` }}
      >
        {/* 动画效果 */}
        {status === 'running' && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
        )}
      </div>
    </div>
  );
};
```

### 3.2 实时消息展示

#### 3.2.1 消息气泡设计

```
┌─────────────────────────────────────────────────────────────────┐
│  时间线展示                                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  10:00:01 ─────────────────────────────────────────────────   │
│                                                                 │
│              ┌─────────────────────────┐                       │
│              │ 🔄 正在创建分析任务...   │                       │
│              │         10:00:01        │                       │
│              └─────────────────────────┘                       │
│                                                                 │
│  10:00:02 ─────────────────────────────────────────────────   │
│                                                                 │
│              ┌─────────────────────────┐                       │
│              │ 🔄 分配任务给专项Agent  │                       │
│              │         10:00:02        │                       │
│              └─────────────────────────┘                       │
│                                                                 │
│  10:00:03 ─────────────────────────────────────────────────   │
│                                                                 │
│              ┌─────────────────────────┐                       │
│              │ 🔍 质检Agent 开始分析   │                       │
│              │         10:00:03        │                       │
│              └─────────────────────────┘                       │
│                                                                 │
│  10:00:05 ─────────────────────────────────────────────────   │
│                                                                 │
│              ┌─────────────────────────┐                       │
│              │ 🔍 检测到 1 处违规     │                       │
│              │ "禁止威胁恐吓" -30分   │                       │
│              │         10:00:05        │                       │
│              └─────────────────────────┘                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

#### 3.2.2 消息类型定义

```typescript
type ProgressMessageType = 'info' | 'warning' | 'success' | 'error';

interface ProgressMessage {
  id: string;
  timestamp: Date;
  type: ProgressMessageType;
  agentId: string;
  agentName: string;
  message: string;
  details?: string;
  progress?: number;
}
```

### 3.3 结果摘要展示

#### 3.3.1 Agent结果卡片

```typescript
interface AgentResultCardProps {
  agent: MockAgent;
  result: AgentResult;
  isExpanded?: boolean;
}

const AgentResultCard: React.FC<AgentResultCardProps> = ({
  agent,
  result,
  isExpanded = false
}) => {
  return (
    <div className="agent-result-card">
      {/* Agent头部 */}
      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-t-lg">
        <div className="w-10 h-10 rounded-full flex items-center justify-center"
             style={{ backgroundColor: `${agent.color}20` }}>
          {agent.icon}
        </div>
        <div className="flex-1">
          <h4 className="font-bold">{agent.name}</h4>
          <p className="text-xs text-slate-500">{agent.role}</p>
        </div>
        <Badge status={result.status} />
      </div>
      
      {/* 结果内容 */}
      <div className="p-3 border-t border-slate-100">
        {agent.id === 'qc-agent' && result.violations && (
          <div className="result-summary">
            <span className="text-slate-600">
              发现 <span className="font-bold text-red-600">{result.violations.length}</span> 处违规
            </span>
          </div>
        )}
        
        {agent.id === 'risk-agent' && result.riskLevel && (
          <div className="result-summary">
            <span className="text-slate-600">
              风险等级: <RiskLevelBadge level={result.riskLevel} />
            </span>
          </div>
        )}
        
        {agent.id === 'learn-agent' && result.suggestions && (
          <div className="result-summary">
            <span className="text-slate-600">
              生成 <span className="font-bold text-blue-600">{result.suggestions.length}</span> 条建议
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
```

### 3.4 置信度指示器

```typescript
interface ConfidenceIndicatorProps {
  confidence: number;  // 0-1
  size?: 'small' | 'medium' | 'large';
}

const ConfidenceIndicator: React.FC<ConfidenceIndicatorProps> = ({
  confidence,
  size = 'medium'
}) => {
  const getColor = () => {
    if (confidence >= 0.9) return 'bg-emerald-500';
    if (confidence >= 0.7) return 'bg-amber-500';
    return 'bg-red-500';
  };
  
  const getLabel = () => {
    if (confidence >= 0.9) return '高置信度';
    if (confidence >= 0.7) return '中置信度';
    return '低置信度';
  };
  
  const sizeClasses = {
    small: 'w-12 h-2',
    medium: 'w-16 h-2',
    large: 'w-24 h-3'
  };
  
  return (
    <div className="confidence-indicator flex items-center gap-2">
      <span className="text-xs text-slate-500">置信度</span>
      <div className={`${sizeClasses[size]} bg-slate-200 rounded-full overflow-hidden`}>
        <div
          className={`h-full ${getColor()} rounded-full transition-all`}
          style={{ width: `${confidence * 100}%` }}
        />
      </div>
      <span className="text-xs font-bold">{Math.round(confidence * 100)}%</span>
      <Badge variant={confidence >= 0.9 ? 'success' : confidence >= 0.7 ? 'warning' : 'danger'}>
        {getLabel()}
      </Badge>
    </div>
  );
};
```

---

## 四、音视频交互设计

### 4.1 音频播放器控制

#### 4.1.1 播放器功能接口

```typescript
interface AudioPlayerControls {
  play: () => Promise<void>;
  pause: () => void;
  stop: () => void;
  seek: (time: number) => void;
  seekForward: (seconds: number) => void;
  seekBackward: (seconds: number) => void;
  setVolume: (volume: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getIsPlaying: () => boolean;
}
```

#### 4.1.2 播放器状态定义

```typescript
interface AudioPlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  isLoading: boolean;
  error: string | null;
}

type PlaybackRate = 0.5 | 0.75 | 1.0 | 1.25 | 1.5 | 2.0;
```

### 4.2 转写文本联动

#### 4.2.1 对话片段数据模型

```typescript
interface DialogueSegment {
  id: string;
  start: number;        // 起始时间（秒）
  end: number;          // 结束时间（秒）
  speaker: 'agent' | 'customer';
  text: string;
  emotion: Emotion;
}

type Emotion = 'neutral' | 'annoyed' | 'angry' | 'happy' | 'sad' | 'anxious';
```

#### 4.2.2 时间戳跳转实现

```typescript
interface TranscriptProps {
  segments: DialogueSegment[];
  currentTime: number;
  activeSegmentId?: string | null;
  onSegmentClick?: (segment: DialogueSegment) => void;
  onTimestampJump?: (timestamp: number) => void;
}

const Transcript: React.FC<TranscriptProps> = ({
  segments,
  currentTime,
  activeSegmentId,
  onSegmentClick,
  onTimestampJump
}) => {
  // 找到当前时间对应的片段
  const activeSegment = segments.find(
    s => currentTime >= s.start && currentTime <= s.end
  );
  
  const handleSegmentClick = (segment: DialogueSegment) => {
    onSegmentClick?.(segment);
    onTimestampJump?.(segment.start);
  };
  
  return (
    <div className="transcript-container">
      {segments.map(segment => (
        <div
          key={segment.id}
          className={`segment-item ${
            segment.id === activeSegment?.id ? 'active' : ''
          } ${segment.speaker === 'agent' ? 'agent' : 'customer'}`}
          onClick={() => handleSegmentClick(segment)}
        >
          {/* 说话人图标 */}
          <div className="speaker-icon">
            {segment.speaker === 'agent' ? <Headset /> : <User />}
          </div>
          
          {/* 时间戳 */}
          <span className="timestamp">
            {formatTime(segment.start)}
          </span>
          
          {/* 情绪标签 */}
          <EmotionBadge emotion={segment.emotion} />
          
          {/* 对话内容 */}
          <div className="segment-text">{segment.text}</div>
        </div>
      ))}
    </div>
  );
};
```

### 4.3 情绪时间线设计

#### 4.3.1 情绪色块渲染

```typescript
interface EmotionTimelineProps {
  segments: DialogueSegment[];
  currentTime: number;
  duration: number;
  onJump?: (timestamp: number) => void;
}

const EmotionTimeline: React.FC<EmotionTimelineProps> = ({
  segments,
  currentTime,
  duration,
  onJump
}) => {
  const totalDuration = duration || Math.max(...segments.map(s => s.end), 60);
  
  return (
    <div className="emotion-timeline">
      {/* 情绪图例 */}
      <div className="legend">
        {['neutral', 'annoyed', 'angry', 'anxious'].map(emotion => (
          <div key={emotion} className="legend-item">
            <div className="color-dot" style={{ backgroundColor: EMOTION_COLORS[emotion] }} />
            <span>{EMOTION_LABELS[emotion]}</span>
          </div>
        ))}
      </div>
      
      {/* 情绪色块 */}
      <div className="timeline-container">
        <div className="timeline-track">
          {segments.map(segment => {
            const width = ((segment.end - segment.start) / totalDuration) * 100;
            const left = (segment.start / totalDuration) * 100;
            const isActive = currentTime >= segment.start && currentTime <= segment.end;
            
            return (
              <div
                key={segment.id}
                className={`emotion-block ${isActive ? 'active' : ''}`}
                style={{
                  left: `${left}%`,
                  width: `${width}%`,
                  backgroundColor: EMOTION_COLORS[segment.emotion]
                }}
                onClick={() => onJump?.(segment.start)}
              />
            );
          })}
        </div>
        
        {/* 播放指针 */}
        <div
          className="playhead"
          style={{ left: `${(currentTime / totalDuration) * 100}%` }}
        />
      </div>
    </div>
  );
};
```

#### 4.3.2 情绪颜色定义

```typescript
export const EMOTION_COLORS: Record<Emotion, string> = {
  neutral: '#94a3b8',    // 中性 - 灰色
  annoyed: '#fbbf24',    // 烦躁 - 黄色
  angry: '#ef4444',      // 愤怒 - 红色
  happy: '#10b981',      // 积极 - 绿色
  sad: '#6366f1',       // 低落 - 靛蓝
  anxious: '#f97316'    // 焦虑 - 橙色
};

export const EMOTION_LABELS: Record<Emotion, string> = {
  neutral: '中性/正常',
  annoyed: '烦躁/频频',
  angry: '愤怒/激动',
  happy: '积极/配合',
  sad: '低落',
  anxious: '焦虑'
};
```

### 4.4 违规证据定位

```typescript
interface ViolationEvidence {
  id: string;
  ruleName: string;
  description: string;
  evidence: string;
  timestamp: number;
  severity: '严重违规' | '一般违规' | '服务瑕疵';
  deduction: number;
  confidence: number;
  reasoning: string;
}

interface ViolationCardProps {
  violation: ViolationEvidence;
  onPlayEvidence: (timestamp: number) => void;
  onAppeal?: (violationId: string) => void;
}

const ViolationCard: React.FC<ViolationCardProps> = ({
  violation,
  onPlayEvidence,
  onAppeal
}) => {
  const severityColors = {
    '严重违规': 'bg-rose-100 text-rose-600',
    '一般违规': 'bg-amber-100 text-amber-600',
    '服务瑕疵': 'bg-slate-100 text-slate-600'
  };
  
  return (
    <div className="violation-card p-4 border border-slate-200 rounded-lg">
      {/* 头部：规则名称和严重程度 */}
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="font-bold text-slate-800">{violation.ruleName}</h4>
          <span className={`text-xs px-2 py-0.5 rounded ${severityColors[violation.severity]}`}>
            {violation.severity}
          </span>
        </div>
        <div className="text-right">
          <span className="px-2 py-0.5 bg-rose-100 text-rose-600 rounded text-xs font-bold">
            -{violation.deduction}分
          </span>
        </div>
      </div>
      
      {/* 证据文本 */}
      <div className="bg-gray-50 p-3 rounded-lg mb-2">
        <p className="text-sm text-slate-700">{violation.evidence}</p>
      </div>
      
      {/* AI判定理由 */}
      {violation.reasoning && (
        <div className="p-2 bg-amber-50 rounded border border-amber-100 mb-2">
          <p className="text-xs text-amber-800">
            <span className="font-bold">判定理由：</span>{violation.reasoning}
          </p>
        </div>
      )}
      
      {/* 操作按钮 */}
      <div className="flex gap-3 mt-3">
        <button
          className="flex items-center gap-1 text-xs text-blue-600 font-bold hover:underline"
          onClick={() => onPlayEvidence(violation.timestamp)}
        >
          <Play size={12} />
          定位到录音
        </button>
        <button
          className="flex items-center gap-1 text-xs text-amber-600 font-bold hover:underline"
          onClick={() => onAppeal?.(violation.id)}
        >
          <FileText size={12} />
          申诉
        </button>
      </div>
    </div>
  );
};
```

### 4.5 音频片段提取

```typescript
/**
 * 提取违规证据音频片段
 */
async function extractEvidenceClip(
  audioUrl: string,
  startTime: number,
  endTime: number
): Promise<Blob> {
  const audioContext = new AudioContext();
  const response = await fetch(audioUrl);
  const arrayBuffer = await response.arrayBuffer();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  
  // 计算采样点
  const startSample = Math.floor(startTime * audioBuffer.sampleRate);
  const endSample = Math.floor(endTime * audioBuffer.sampleRate);
  const length = endSample - startSample;
  
  // 创建单声道片段
  const channels = [];
  for (let i = 0; i < audioBuffer.numberOfChannels; i++) {
    const channelData = audioBuffer.getChannelData(i);
    channels.push(channelData.slice(startSample, endSample));
  }
  
  // 转换为WAV格式
  const wavBlob = audioBufferToWav({
    sampleRate: audioBuffer.sampleRate,
    numberOfChannels: audioBuffer.numberOfChannels,
    getChannelData: (i) => channels[i]
  });
  
  return wavBlob;
}

/**
 * 音频转WAV格式
 */
function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1;  // PCM
  const bitDepth = 16;
  
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;
  
  const dataLength = buffer.length * blockAlign;
  const bufferLength = 44 + dataLength;
  
  const arrayBuffer = new ArrayBuffer(bufferLength);
  const view = new DataView(arrayBuffer);
  
  // 写入WAV头
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true);
  
  // 写入音频数据
  const channels = [];
  for (let i = 0; i < numChannels; i++) {
    channels.push(buffer.getChannelData(i));
  }
  
  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let channel = 0; channel < numChannels; channel++) {
      const sample = Math.max(-1, Math.min(1, channels[channel][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
      offset += 2;
    }
  }
  
  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}
```

---

## 五、Mock服务与后端对接规范

### 5.1 Agent模拟服务架构

#### 5.1.1 服务接口定义

```typescript
// Agent模拟服务接口
interface AgentMockService {
  // 模拟Agent协作分析
  mockAgentCollaboration(
    segments: DialogueSegment[],
    onStatusUpdate?: (states: AgentState[]) => void
  ): Promise<AIAnalysisResult>;
  
  // 快速模拟（用于演示）
  quickMockAnalysis(segments: DialogueSegment[]): AIAnalysisResult;
  
  // 获取Agent列表
  getAgentList(): MockAgent[];
  
  // 重置所有Agent状态
  resetAllAgents(): void;
}

// MockAgent定义
interface MockAgent {
  id: string;
  name: string;
  role: string;
  icon: string;
  color: string;
}

// Agent状态定义
interface AgentState {
  agent: MockAgent;
  status: AgentStatus;
  progress: number;
  message: string;
  result?: any;
}
```

#### 5.1.2 模拟服务实现

```typescript
/**
 * Agent模拟服务实现
 * 用于前端演示，无需后端依赖
 */
class AgentMockServiceImpl implements AgentMockService {
  private agents: MockAgent[] = [
    {
      id: 'coord-agent',
      name: '协调Agent',
      role: '任务调度与结果汇总',
      icon: '🎯',
      color: '#3b82f6'
    },
    {
      id: 'qc-agent',
      name: '质检Agent',
      role: '对话分析与违规检测',
      icon: '🔍',
      color: '#10b981'
    },
    {
      id: 'risk-agent',
      name: '风险Agent',
      role: '风险评估与预警',
      icon: '⚠️',
      color: '#f59e0b'
    },
      {
      id: 'learn-agent',
      name: '学习Agent',
      role: '模式识别与优化建议',
      icon: '📚',
      color: '#8b5cf6'
    }
  ];
  
  async mockAgentCollaboration(
    segments: DialogueSegment[],
    onStatusUpdate?: (states: AgentState[]) => void
  ): Promise<AIAnalysisResult> {
    // 初始化状态
    const agentStates = this.agents.map(agent => ({
      agent,
      status: 'idle' as const,
      progress: 0,
      message: '等待任务...'
    }));
    
    // 模拟协调Agent启动
    this.updateState(agentStates, 'coord-agent', 'running', 10, '正在创建分析任务...');
    onStatusUpdate?.([...agentStates]);
    await this.delay(400);
    
    this.updateState(agentStates, 'coord-agent', 'running', 30, '分配任务给专项Agent...');
    onStatusUpdate?.([...agentStates]);
    await this.delay(300);
    
    // 并行执行质检、风险、学习Agent
    await Promise.all([
      this.runQCAgent(agentStates, segments, onStatusUpdate),
      this.runRiskAgent(agentStates, segments, onStatusUpdate),
      this.runLearnAgent(agentStates, segments, onStatusUpdate)
    ]);
    
    // 协调Agent汇总结果
    this.updateState(agentStates, 'coord-agent', 'running', 60, '汇总各Agent分析结果...');
    onStatusUpdate?.([...agentStates]);
    await this.delay(400);
    
    this.updateState(agentStates, 'coord-agent', 'running', 90, '生成最终报告...');
    onStatusUpdate?.([...agentStates]);
    await this.delay(300);
    
    this.updateState(agentStates, 'coord-agent', 'completed', 100, '分析完成');
    onStatusUpdate?.([...agentStates]);
    
    // 返回完整结果
    return this.generateFinalResult(agentStates);
  }
  
  private async runQCAgent(
    states: AgentState[],
    segments: DialogueSegment[],
    onUpdate?: (s: AgentState[]) => void
  ): Promise<void> {
    this.updateState(states, 'qc-agent', 'running', 0, '开始分析对话内容...');
    onUpdate?.([...states]);
    await this.delay(500);
    
    this.updateState(states, 'qc-agent', 'running', 30, '提取对话特征...');
    onUpdate?.([...states]);
    await this.delay(400);
    
    this.updateState(states, 'qc-agent', 'running', 60, '检测违规项...');
    const result = this.generateQCResult(segments);
    this.updateState(states, 'qc-agent', 'completed', 100, `发现 ${result.violations.length} 处违规`, result);
    onUpdate?.([...states]);
    await this.delay(200);
  }
  
  private async runRiskAgent(
    states: AgentState[],
    segments: DialogueSegment[],
    onUpdate?: (s: AgentState[]) => void
  ): Promise<void> {
    this.updateState(states, 'risk-agent', 'running', 0, '评估投诉风险...');
    onUpdate?.([...states]);
    await this.delay(400);
    
    this.updateState(states, 'risk-agent', 'running', 50, '分析情绪指标...');
    onUpdate?.([...states]);
    await this.delay(400);
    
    const result = this.generateRiskResult(segments);
    this.updateState(states, 'risk-agent', 'completed', 100, `风险等级: ${result.level}`, result);
    onUpdate?.([...states]);
    await this.delay(200);
  }
  
  private async runLearnAgent(
    states: AgentState[],
    segments: DialogueSegment[],
    onUpdate?: (s: AgentState[]) => void
  ): Promise<void> {
    this.updateState(states, 'learn-agent', 'running', 0, '匹配历史案例...');
    onUpdate?.([...states]);
    await this.delay(400);
    
    this.updateState(states, 'learn-agent', 'running', 50, '生成改进建议...');
    onUpdate?.([...states]);
    await this.delay(400);
    
    const result = this.generateLearnResult(segments);
    this.updateState(states, 'learn-agent', 'completed', 100, `生成 ${result.suggestions.length} 条建议`, result);
    onUpdate?.([...states]);
    await this.delay(200);
  }
  
  private updateState(
    states: AgentState[],
    agentId: string,
    status: AgentStatus,
    progress: number,
    message: string,
    result?: any
  ): void {
    const index = states.findIndex(s => s.agent.id === agentId);
    if (index !== -1) {
      states[index] = { ...states[index], status, progress, message, result };
    }
  }
  
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  private generateQCResult(segments: DialogueSegment[]): any {
    // 实际实现参考agentMockService.ts
    return { violations: [], summary: '' };
  }
  
  private generateRiskResult(segments: DialogueSegment[]): any {
    return { level: '中', score: 50, factors: [] };
  }
  
  private generateLearnResult(segments: DialogueSegment[]): any {
    return { suggestions: [], improvement: '良好' };
  }
  
  private generateFinalResult(states: AgentState[]): AIAnalysisResult {
    const qcResult = states.find(s => s.agent.id === 'qc-agent')?.result;
    const riskResult = states.find(s => s.agent.id === 'risk-agent')?.result;
    const learnResult = states.find(s => s.agent.id === 'learn-agent')?.result;
    
    return {
      thinking: '',
      riskLevel: riskResult?.level || '中',
      score: qcResult?.score || 85,
      confidence: 0.92,
      violations: qcResult?.violations || [],
      summary: qcResult?.summary || '',
      suggestions: learnResult?.suggestions || [],
      customerProfile: learnResult?.customerProfile
    };
  }
  
  getAgentList(): MockAgent[] {
    return this.agents;
  }
  
  resetAllAgents(): void {
    // 重置逻辑
  }
}

// 导出单例
export const agentMockService = new AgentMockServiceImpl();
```

### 5.2 后端API适配层

#### 5.2.1 API服务封装

```typescript
/**
 * API服务封装
 * 适配真实后端接口
 */
class ApiService {
  private baseUrl: string;
  private accessToken: string | null = null;
  
  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl;
  }
  
  setAccessToken(token: string): void {
    this.accessToken = token;
  }
  
  private async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    endpoint: string,
    data?: any
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    
    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }
    
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined
    });
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    return response.json();
  }
  
  // ========== 分析任务API ==========
  
  async startAnalysis(caseId: string, options?: AnalysisOptions): Promise<AnalysisTask> {
    return this.request('POST', '/qc/analysis/start', { caseId, ...options });
  }
  
  async getTaskStatus(taskId: string): Promise<AnalysisTaskStatus> {
    return this.request('GET', `/qc/analysis/${taskId}/status`);
  }
  
  async getTaskResult(taskId: string): Promise<AIAnalysisResult> {
    return this.request('GET', `/qc/analysis/${taskId}/result`);
  }
  
  async cancelAnalysis(taskId: string): Promise<void> {
    return this.request('DELETE', `/qc/analysis/${taskId}`);
  }
  
  // ========== 案件管理API ==========
  
  async getCaseList(params: CaseListParams): Promise<CaseListResponse> {
    const query = new URLSearchParams(params as any).toString();
    return this.request('GET', `/qc/cases?${query}`);
  }
  
  async getCaseDetail(caseId: string): Promise<CaseData> {
    return this.request('GET', `/qc/cases/${caseId}`);
  }
  
  async uploadAudio(file: File, caseId: string): Promise<UploadResult> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('caseId', caseId);
    
    const response = await fetch(`${this.baseUrl}/qc/cases/${caseId}/audio`, {
      method: 'POST',
      headers: {
        'Authorization': this.accessToken ? `Bearer ${this.accessToken}` : ''
      },
      body: formData
    });
    
    return response.json();
  }
  
  // ========== 申诉管理API ==========
  
  async submitAppeal(appealData: AppealData): Promise<Appeal> {
    return this.request('POST', '/qc/appeals', appealData);
  }
  
  async getAppealList(params: AppealListParams): Promise<AppealListResponse> {
    const query = new URLSearchParams(params as any).toString();
    return this.request('GET', `/qc/appeals?${query}`);
  }
  
  async reviewAppeal(appealId: string, decision: AppealDecision): Promise<Appeal> {
    return this.request('POST', `/qc/appeals/${appealId}/review`, decision);
  }
}

export const apiService = new ApiService();
```

### 5.3 WebSocket实时通信

#### 5.3.1 WebSocket服务封装

```typescript
/**
 * WebSocket实时通信服务
 */
class WebSocketService {
  private socket: WebSocket | null = null;
  private taskId: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();
  
  // 连接WebSocket
  connect(taskId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.taskId = taskId;
      this.socket = new WebSocket(`${WS_BASE_URL}/ws/analysis/${taskId}`);
      
      this.socket.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        resolve();
      };
      
      this.socket.onmessage = (event) => {
        const message = JSON.parse(event.data);
        this.handleMessage(message);
      };
      
      this.socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        reject(error);
      };
      
      this.socket.onclose = () => {
        console.log('WebSocket disconnected');
        this.handleReconnect();
      };
    });
  }
  
  // 断开连接
  disconnect(): void {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
      this.taskId = null;
    }
  }
  
  // 订阅消息
  subscribe(event: string, callback: (data: any) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
    
    // 返回取消订阅函数
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }
  
  // 处理消息
  private handleMessage(message: WebSocketMessage): void {
    const eventType = message.type;
    const listeners = this.listeners.get(eventType);
    
    if (listeners) {
      listeners.forEach(callback => callback(message.payload));
    }
    
    // 同时触发通用事件
    const通用Listeners = this.listeners.get('*');
    if (通用Listeners) {
      通用Listeners.forEach(callback => callback(message));
    }
  }
  
  // 重连机制
  private handleReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts && this.taskId) {
      this.reconnectAttempts++;
      console.log(`Reconnecting... attempt ${this.reconnectAttempts}`);
      
      setTimeout(() => {
        this.connect(this.taskId!);
      }, Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000));
    }
  }
  
  // 发送消息
  send(message: any): void {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    }
  }
}

export const websocketService = new WebSocketService();
```

#### 5.3.2 React Hook封装

```typescript
/**
 * WebSocket Hook
 */
export const useWebSocket = (taskId: string | null) => {
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [lastMessage, setLastMessage] = useState<any>(null);
  
  useEffect(() => {
    if (!taskId) return;
    
    setConnectionStatus('connecting');
    
    const connect = async () => {
      try {
        await websocketService.connect(taskId);
        setConnectionStatus('connected');
      } catch (error) {
        console.error('WebSocket connection failed:', error);
        setConnectionStatus('disconnected');
      }
    };
    
    connect();
    
    // 订阅消息
    const unsubTaskStarted = websocketService.subscribe('task.started', (data) => {
      console.log('Task started:', data);
      setLastMessage({ type: 'task.started', data });
    });
    
    const unsubAgentProgress = websocketService.subscribe('agent.progress', (data) => {
      console.log('Agent progress:', data);
      setLastMessage({ type: 'agent.progress', data });
    });
    
    const unsubTaskCompleted = websocketService.subscribe('task.completed', (data) => {
      console.log('Task completed:', data);
      setLastMessage({ type: 'task.completed', data });
    });
    
    const unsubError = websocketService.subscribe('task.error', (data) => {
      console.error('Task error:', data);
      setLastMessage({ type: 'task.error', data });
    });
    
    return () => {
      unsubTaskStarted();
      unsubAgentProgress();
      unsubTaskCompleted();
      unsubError();
      websocketService.disconnect();
      setConnectionStatus('disconnected');
    };
  }, [taskId]);
  
  return {
    connectionStatus,
    lastMessage,
    disconnect: () => websocketService.disconnect()
  };
};
```

### 5.4 服务切换策略

```typescript
/**
 * 服务切换策略
 * 根据环境自动选择Mock服务或真实API
 */
class ServiceFactory {
  private static instance: ServiceFactory;
  private useMockService: boolean;
  
  private constructor() {
    // 根据环境变量判断
    this.useMockService = import.meta.env.VITE_USE_MOCK === 'true';
  }
  
  static getInstance(): ServiceFactory {
    if (!ServiceFactory.instance) {
      ServiceFactory.instance = new ServiceFactory();
    }
    return ServiceFactory.instance;
  }
  
  getAnalysisService(): AgentAnalysisService {
    if (this.useMockService) {
      return agentMockService;
    }
    return apiService;
  }
  
  getWebSocketService(): WebSocketService {
    return websocketService;
  }
}

// 使用示例
const serviceFactory = ServiceFactory.getInstance();
const analysisService = serviceFactory.getAnalysisService();

// 在React组件中使用
const CaseDetailPage: React.FC = () => {
  const analysisService = useMemo(
    () => ServiceFactory.getInstance().getAnalysisService(),
    []
  );
  
  const handleAnalyze = async () => {
    const result = await analysisService.mockAgentCollaboration(
      segments,
      setAgentStates
    );
    setAnalysisResult(result);
  };
};
```

### 5.5 环境配置

```typescript
// .env.development
VITE_API_BASE_URL=http://localhost:8080
VITE_WS_URL=ws://localhost:8080
VITE_USE_MOCK=true  // 使用Mock服务

// .env.production
VITE_API_BASE_URL=https://api.example.com
VITE_WS_URL=wss://api.example.com
VITE_USE_MOCK=false  // 使用真实API
```

---

## 附录

### A. 前端组件Props类型速查表

| 组件 | 关键Props | 说明 |
|-----|----------|------|
| AgentStatusPanel | agentStates, isAnalyzing | Agent状态展示 |
| Transcript | segments, currentTime | 对话转写 |
| EmotionTimeline | segments, currentTime | 情绪时间线 |
| AudioPlayer | src, isPlaying, currentTime | 音频播放 |
| ViolationCard | violation, onPlayEvidence | 违规证据 |
| Sidebar | currentRole, activeView | 侧边导航 |

### B. 状态颜色速查表

| 状态 | 颜色代码 | CSS类名 |
|-----|---------|---------|
| 成功/完成 | `#10b981` | `text-emerald-500` |
| 进行中 | `#3b82f6` | `text-blue-500` |
| 警告 | `#f59e0b` | `text-amber-500` |
| 错误 | `#ef4444` | `text-red-500` |
| 中性 | `#94a3b8` | `text-slate-400` |

### C. 相关文件索引

| 文件路径 | 说明 |
|---------|------|
| `components/AgentStatusPanel.tsx` | Agent状态面板组件 |
| `components/Transcript.tsx` | 对话转写组件 |
| `components/EmotionTimeline.tsx` | 情绪时间线组件 |
| `services/agentMockService.ts` | Agent模拟服务 |
| `services/websocket.ts` | WebSocket服务 |
| `types/agent.ts` | Agent类型定义 |
| `hooks/useAnalysis.ts` | 分析状态Hook |
| `hooks/useAudioPlayer.ts` | 音频播放Hook |

---

> **文档维护建议**：
> 1. 前端组件变更时同步更新本文档
> 2. 新增Agent角色时需在本文档中添加角色定义
> 3. API接口变更需同步更新5.2节接口定义
> 4. 样式变更需更新对应的颜色规范
