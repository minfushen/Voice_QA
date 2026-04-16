# Agent 框架集成到主应用的设计方案

## 🎯 方案概述

基于现有代码架构，推荐 **5 层渐进式集成方案**，让 Agent 框架的能力在主应用中被用户感知。

---

## 第 1 层：Agent 状态可视化（立即可感知）

### 💡 设计思路
在界面上展示 Agent 的实时状态，让用户"看到"Agent 正在工作。

### 🎨 UI 实现

```typescript
// 在案件详情页添加 Agent 状态面板
<AgentStatusPanel>
  ┌─────────────────────────────────────┐
  │  🤖 AI Agent 工作状态                │
  ├─────────────────────────────────────┤
  │  ● 质检Agent    运行中  [正在分析...] │
  │  ● 协调Agent    待命    [等待任务]   │
  │  ● 学习Agent    运行中  [优化模型]   │
  └─────────────────────────────────────┘
</AgentStatusPanel>
```

### 📍 插入位置
在 `App.tsx` 的案件详情页顶部，与"AI分析"按钮放在一起。

### ✅ 用户感知
- 点击"AI分析"后，看到 Agent 状态从"待命"变为"运行中"
- 实时显示分析进度："正在提取对话特征..."、"正在判定违规..."

---

## 第 2 层：多 Agent 协作流程展示

### 💡 设计思路
展示多个 Agent 如何协作完成质检任务，体现 Agent 框架的核心价值。

### 🎨 UI 实现 - Agent 协作时间轴

```typescript
<AgentCollaborationTimeline>
  分析流程可视化：
  
  10:23:15  ├─ 质检Agent → 提取对话特征
  10:23:18  ├─ 协调Agent → 分配任务给风险Agent
  10:23:20  ├─ 风险Agent  → 评估投诉风险 [置信度: 92%]
  10:23:22  ├─ 学习Agent  → 匹配历史案例
  10:23:25  └─ 协调Agent → 汇总分析结果
  
  [查看详细通信日志 ↓]
</AgentCollaborationTimeline>
```

### 📍 插入位置
在 AI 分析结果卡片下方，作为"AI推理过程"的增强版。

### ✅ 用户感知
- 看到不同 Agent 的专业分工
- 了解每个 Agent 的贡献和置信度
- 可展开查看 Agent 间的消息通信内容

---

## 第 3 层：Agent 决策解释与人工干预

### 💡 设计思路
让每个 Agent 的决策都可解释、可申诉、可学习。

### 🎨 UI 实现 - Agent 决策卡片

```typescript
<AgentDecisionCard agent="风险Agent">
  ┌─────────────────────────────────────┐
  │  🎯 风险Agent 决策详情               │
  ├─────────────────────────────────────┤
  │  决策：投诉风险 - 高                  │
  │  置信度：92%                         │
  │  推理：                              │
  │    1. 检测到关键词"投诉"（权重 0.4）  │
  │    2. 情绪分析：愤怒（权重 0.35）      │
  │    3. 历史案例匹配：3个相似案例        │
  │                                     │
  │  [✓ 认同]  [✗ 申诉]  [💡 改进建议]   │
  └─────────────────────────────────────┘
</AgentDecisionCard>
```

### 📍 插入位置
在每个违规项详情中，展示是哪个 Agent 做出的判定。

### ✅ 用户感知
- 知道是哪个 Agent 发现了问题
- 理解决策依据和权重
- 可以对单个 Agent 的决策进行反馈

---

## 第 4 层：Agent 学习反馈闭环

### 💡 设计思路
用户的反馈（认同/申诉/建议）会被学习 Agent 吸收，优化未来决策。

### 🎨 UI 实现 - 反馈与学习面板

```typescript
<AgentLearningPanel>
  ┌─────────────────────────────────────┐
  │  📚 Agent 学习反馈                   │
  ├─────────────────────────────────────┤
  │  您的反馈正在帮助 AI 学习：           │
  │                                     │
  │  质检Agent 已学习：                  │
  │    ✓ 您标记的 5 个误判案例           │
  │    ✓ 采纳的 12 条改进建议            │
  │                                     │
  │  模型优化效果：                      │
  │    • 准确率提升：+3.2%               │
  │    • 误判率降低：-8.5%               │
  │                                     │
  │  [查看学习详情] [调整学习参数]        │
  └─────────────────────────────────────┘
</AgentLearningPanel>
```

### 📍 插入位置
在个人中心或系统设置页面，作为 Agent 系统的管理界面。

### ✅ 用户感知
- 看到自己的反馈被 AI 学习吸收
- 了解系统因为自己的努力而变得更好
- 有参与感和成就感

---

## 第 5 层：自定义 Agent 工作流

### 💡 设计思路
让高级用户可以配置 Agent 的协作流程，适应不同业务场景。

### 🎨 UI 实现 - Agent 工作流编排器

```typescript
<AgentWorkflowBuilder>
  ┌─────────────────────────────────────┐
  │  🔧 Agent 工作流配置                 │
  ├─────────────────────────────────────┤
  │                                     │
  │   [对话输入]                        │
  │       ↓                            │
  │   [质检Agent] ──→ [特征提取]        │
  │       ↓                            │
  │   [协调Agent] ──→ [任务分配]        │
  │       ↓                            │
  │   ┌─────────┐  ┌─────────┐         │
  │   │风险Agent│  │合规Agent│         │
  │   └────┬────┘  └────┬────┘         │
  │        └──────┬─────┘              │
  │               ↓                     │
  │          [结果汇总]                 │
  │               ↓                     │
  │          [报告生成]                 │
  │                                     │
  │  [+ 添加Agent] [配置参数] [保存]     │
  └─────────────────────────────────────┘
</AgentWorkflowBuilder>
```

### 📍 插入位置
在"质检规则配置"页面，作为高级功能。

### ✅ 用户感知
- 可以自定义 AI 的分析流程
- 根据业务需求调整 Agent 协作方式
- 完全掌控 AI 的工作逻辑

---

## 🏗️ 技术实现架构

### 1. 创建具体的 Agent 类

```typescript
// src/agents/QCAgent.ts
export class QCAgent extends BaseAgent {
  async onProcessMessage(message: AgentMessage): Promise<AgentResponse> {
    switch (message.type) {
      case 'analyze_dialogue':
        return this.analyzeDialogue(message.payload);
      case 'detect_violations':
        return this.detectViolations(message.payload);
      default:
        return this.createErrorResponse('Unknown message type');
    }
  }
  
  private async analyzeDialogue(payload: any): Promise<AgentResponse> {
    // 调用现有的 runIntelligentQC 逻辑
    const result = await runIntelligentQC(payload.segments, 'v3');
    return this.createSuccessResponse(result);
  }
}

// src/agents/RiskAssessmentAgent.ts
export class RiskAssessmentAgent extends BaseAgent {
  // 专门评估投诉风险、升级风险
}

// src/agents/LearningAgent.ts
export class LearningAgent extends BaseAgent {
  // 收集反馈，持续优化模型
}
```

### 2. 在 App.tsx 中初始化 Agent 系统

```typescript
const App: React.FC = () => {
  const [agentRegistry, setAgentRegistry] = useState<AgentRegistry | null>(null);
  const [agentStatus, setAgentStatus] = useState<AgentStatus[]>([]);

  // 初始化 Agent 框架
  useEffect(() => {
    const initAgents = async () => {
      const registry = new AgentRegistry();
      await registry.initialize();
      
      // 注册各个 Agent
      const messageBus = registry.getMessageBus();
      
      const qcAgent = new QCAgent({
        id: 'qc-agent',
        name: '质检Agent',
        capabilities: ['quality-control', 'dialogue-analysis']
      }, messageBus);
      
      const riskAgent = new RiskAssessmentAgent({
        id: 'risk-agent',
        name: '风险Agent',
        capabilities: ['risk-assessment']
      }, messageBus);
      
      const learningAgent = new LearningAgent({
        id: 'learning-agent',
        name: '学习Agent',
        capabilities: ['learning']
      }, messageBus);
      
      await registry.registerAgent(qcAgent);
      await registry.registerAgent(riskAgent);
      await registry.registerAgent(learningAgent);
      
      setAgentRegistry(registry);
      
      // 定期更新 Agent 状态
      const statusInterval = setInterval(() => {
        setAgentStatus(registry.getAllAgents());
      }, 1000);
      
      return () => clearInterval(statusInterval);
    };
    
    initAgents();
  }, []);

  // ... 其余代码
};
```

### 3. 使用 Agent 进行分析

```typescript
const handleGenerateSummary = async () => {
  setSummaryLoading(true);
  
  if (!agentRegistry) {
    // 降级到直接调用 API
    const result = await runIntelligentQC(selectedCase.segments, selectedPromptVersion);
    setAiAnalysisResult(result);
  } else {
    // 使用 Agent 框架
    const messageBus = agentRegistry.getMessageBus();
    
    // 发送消息给质检Agent
    const response = await messageBus.sendMessage({
      id: uuidv4(),
      sender: 'user',
      receiver: 'qc-agent',
      type: 'analyze_dialogue',
      payload: { segments: selectedCase.segments },
      timestamp: new Date()
    });
    
    // 质检Agent会自动协调其他Agent
    setAiAnalysisResult(response.data);
  }
  
  setSummaryLoading(false);
};
```

---

## 📊 实施优先级建议

| 层级 | 功能 | 开发成本 | 用户价值 | 建议优先级 |
|------|------|----------|----------|------------|
| 1 | Agent 状态可视化 | ⭐⭐ | ⭐⭐⭐⭐⭐ | **P0 - 立即实施** |
| 2 | 多 Agent 协作流程 | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | **P1 - 本周实施** |
| 3 | Agent 决策解释 | ⭐⭐⭐ | ⭐⭐⭐⭐ | P2 - 下周实施 |
| 4 | 学习反馈闭环 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | P3 - 下月实施 |
| 5 | 自定义工作流 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | P4 - 长期规划 |

---

## 🎁 额外建议：渐进式披露

不要一次性展示所有 Agent 技术细节，采用**渐进式披露**策略：

1. **普通用户**：只看到"AI 分析中..."和最终结果
2. **专业用户**：展开看到 Agent 协作流程
3. **管理员**：可以查看每个 Agent 的决策详情
4. **开发者**：可以调试 Agent 通信日志

这样既保证了用户体验的简洁性，又满足了不同角色的深度需求。

---

## 📁 相关文件

- `src/agents/base/BaseAgent.ts` - Agent 基类
- `src/agents/base/AgentRegistry.ts` - Agent 注册管理
- `src/agents/base/MessageBus.ts` - 消息总线
- `src/agents/types/agent.types.ts` - 类型定义
- `agent-framework-test.html` - 独立测试页面

---

*文档生成时间：2026-02-06*
