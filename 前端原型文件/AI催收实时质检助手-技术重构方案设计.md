# AI 催收实时质检助手 - 技术重构与双轨制架构方案

| 维度 | 描述 |
| :--- | :--- |
| **目标** | 实现实时流式阻断与离线深度审计的双轨协同 |
| **核心挑战** | 降低实时判定延迟 (<1s)，提升长上下文语义理解精度 |

---

## 1. 技术栈选型 (Technology Stack)

- **前端**: React 18 (TypeScript) + Vite
- **状态管理**: Zustand (轻量、原生支持订阅，适合高频实时更新)
- **实时通信**: WebSocket (基于 Socket.io 或原生 WS)
- **AI 模型**: 
  - **实时轨**: Gemini 1.5 Flash (快速、低成本)
  - **离线轨**: Gemini 1.5 Pro (长上下文、高推理能力)
- **样式**: Tailwind CSS (遵循 rounded-3xl 与 Indigo 规范)

---

## 2. 核心模块设计 (Module Design)

### 2.1 实时流处理服务 (Real-time Stream Service)
- **功能**: 处理来自 ASR 引擎的流式文本，并分发给实时 AI 判定引擎。
- **策略**: 
    - 采用“滑动窗口”模式，每隔 2 句对话或 5 秒钟进行一次增量上下文分析。
    - 预警逻辑前置：敏感词库过滤 (Trie 树) + LLM 意图识别。

### 2.2 离线深度分析引擎 (Offline Deep Engine)
- **功能**: 通话结束后，处理全量文本，生成深度质检报告与债务人画像。
- **策略**:
    - **逻辑审计**: 检查坐席承诺、政策宣导、还款协议的合规性。
    - **画像建模**: 提取结构化标签（还款能力、意愿、风险点）。

### 2.3 状态管理架构 (State Management)
```typescript
interface InspectionState {
  isLive: boolean;
  transcripts: DialogueSegment[]; // 实时文本
  realTimeAlerts: AlertItem[];    // 实时预警
  offlineReport: AuditReport | null; // 离线报告
  debtorProfile: Profile | null;   // 债务人画像
  actions: {
    addTranscript: (segment: DialogueSegment) => void;
    pushAlert: (alert: AlertItem) => void;
    completeSession: (fullText: string) => void;
  }
}
```

---

## 3. 数据协议定义 (Data Protocols)

### 3.1 实时违规消息 (RT_VIOLATION)
```json
{
  "header": { "msgType": "RT_VIOLATION", "timestamp": 167890123 },
  "payload": {
    "ruleId": "RL-001",
    "severity": "CRITICAL",
    "evidence": "如果你不还钱就坐牢吧",
    "nba": "请纠正：建议引导客户了解正式的法律后果，避免恐吓性词汇。"
  }
}
```

### 3.2 离线画像消息 (OFFLINE_PROFILE)
```json
{
  "header": { "msgType": "OFFLINE_PROFILE" },
  "payload": {
    "tags": {
      "repayment_ability": "LOW",
      "income_source": "临时工",
      "risk_points": ["失业", "多头借贷"],
      "willingness": "MEDIUM"
    },
    "summary": "客户目前处于失业状态，还款意愿尚可但能力严重受限。"
  }
}
```

---

## 4. 演进路线 (Roadmap)

1.  **Phase 1 (Infrastructure)**: 重构 `App.tsx`，引入 Zustand 状态管理与 WebSocket 基础框架。
2.  **Phase 2 (Real-time)**: 集成流式 ASR 模拟器与 Gemini Flash 实时判定逻辑。
3.  **Phase 3 (Offline & Profile)**: 开发基于 Gemini Pro 的离线分析与画像提取模块。
4.  **Phase 4 (UI/UX)**: 按照 `rounded-3xl` 规范完善实时预警弹窗与画像卡片视图。
