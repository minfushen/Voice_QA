# AI 催收实时质检助手 - 系统交互与数据流图 (Design Specs)

本文件作为 PRD v2.0 的补充材料，详细说明了系统的交互逻辑与数据流向。

---

## 1. 系统交互流程 (System Interaction Flow)

该流程展示了从音频流输入、ASR 转写、LLM 实时判定到坐席反馈的端到端逻辑。

```mermaid
sequenceDiagram
    autonumber
    participant C as 客户 (Customer)
    participant A as 坐席 (Agent)
    participant F as 前端 UI (Frontend)
    participant WS as WebSocket 消息网关
    participant ASR as ASR 实时语音转写
    participant LLM as LLM 大模型 (流式)
    participant DB as 业务数据库/CRM

    Note over C, A: 通话建立 (SIP/RTC)
    A->>F: 开启实时质检挂件
    F->>WS: 建立 WebSocket 长连接
    
    rect rgb(240, 248, 255)
        Note right of ASR: 实时转写与判定阶段
        C-->>ASR: 双路音频流 (语音网关推送)
        A-->>ASR: 双路音频流
        ASR->>WS: 实时转写文本流 (JSON)
        WS->>F: 推送 ASR 实时文本渲染
        WS->>LLM: 异步发送实时对话片段
        LLM-->>WS: 实时合规判定结果 (违规类型/情绪/NBA)
        WS->>F: 【实时预警】推送违规弹窗/话术导航
        F->>A: 坐席接收警告并手动确认/纠偏
    end

    Note over C, A: 通话结束
    F->>WS: 发送通话结束指令
    WS->>LLM: 触发【事后全量画像分析】
    LLM-->>WS: 结构化债务人画像标签 (JSON)
    WS->>F: 推送画像变更卡片
    A->>F: 确认/微调标签
    F->>DB: 提交画像与质检结果入库
    DB-->>A: 反馈保存成功
```

---

## 2. 数据流转逻辑 (Data Flow Logic)

数据从非结构化的语音流转化为结构化的决策标签的路径如下：

```mermaid
flowchart TD
    subgraph Input_Layer [输入层]
        A1[坐席语音流] --> P1[音频预处理]
        A2[客户语音流] --> P1
    end

    subgraph Analysis_Layer [核心分析层]
        P1 --> ASR[ASR 实时识别引擎]
        ASR --> |实时文本流| Buffer[对话滑动窗口缓存]
        
        Buffer --> |每 2-3 句| LLM_RT[流式 LLM - 实时合规引擎]
        LLM_RT --> |风险判定| Alert[实时预警逻辑]
        LLM_RT --> |情绪分析| Emotion[动态情绪指数]
        
        Buffer --> |通话全文| LLM_Batch[批处理 LLM - 画像提取引擎]
    end

    subgraph Output_Layer [输出层]
        Alert --> UI1[前端实时弹窗]
        Emotion --> UI2[实时情绪曲线图]
        
        LLM_Batch --> Tag1[还款能力标签]
        LLM_Batch --> Tag2[还款意愿标签]
        LLM_Batch --> Tag3[风险点标签]
        
        Tag1 & Tag2 & Tag3 --> CRM[CRM/业务系统持久化]
    end

    style Alert fill:#f96,stroke:#333,stroke-width:2px
    style UI1 fill:#f96,stroke:#333,stroke-width:2px
    style LLM_Batch fill:#bbf,stroke:#333,stroke-width:2px
```

---

## 3. 关键性能指标 (KPIs)

- **WebSocket 帧延迟**: < 100ms
- **LLM 实时违规判定延迟**: < 1.0s (从文本生成到判定结果)
- **画像分析完整度**: 标签需覆盖 PRD 中定义的所有 4 大维度、12 个二级维度。
