# AI 催收实时质检助手 - 百工 Agent 输入输出协议草案

| 版本 | 日期 | 状态 | 用途 |
| :--- | :--- | :--- | :--- |
| v1.0 | 2026-03-16 | 草案 | 统一应用系统与百工平台之间的 Agent 输入输出口径 |

---

## 1. 文档目标

本协议草案用于统一以下几类接口口径：

- 质检应用系统调用百工 Agent 的请求结构
- 百工 Agent 返回给应用系统的标准响应结构
- 实时流式结果、离线任务结果、可追溯字段、证据字段的统一命名
- 前端原型、PRD、后端联调、百工编排配置之间的字段对齐

本草案优先覆盖以下 5 类核心输出：

- `RT_VIOLATION`
- `OFFLINE_REPORT`
- `PROFILE_TAGS`
- `REPORT_DRAFT`
- `REVIEW_ASSIST`

---

## 2. 总体设计原则

### 2.1 协议原则

- 所有 Agent 输出优先返回结构化 JSON
- 所有高风险结论必须带证据、时间戳、规则依据
- 所有结果必须支持可追溯字段
- 所有异步任务必须具备任务标识、状态、更新时间
- 所有文案型输出必须同时提供结构化字段与自然语言摘要

### 2.2 交互模式

- 实时类：WebSocket / SSE 推送为主，HTTP 轮询为辅
- 离线类：HTTP 创建任务 + 回调 / 轮询查询结果
- 报告类：HTTP 获取结构化结果
- 复核辅助类：HTTP 调用并同步返回，复杂场景可异步化

---

## 3. 通用消息封装

### 3.1 标准响应 Envelope

```json
{
  "header": {
    "messageId": "msg_20260316_000001",
    "messageType": "RT_VIOLATION",
    "agentType": "realtime_qc_agent",
    "traceId": "trace_abc123",
    "taskId": "task_rt_case_001",
    "sessionId": "session_case_001",
    "caseId": "CASE-20260316-001",
    "tenantId": "tenant_demo_bank",
    "timestamp": "2026-03-16T10:12:45+08:00",
    "version": "1.0.0"
  },
  "status": {
    "code": "SUCCESS",
    "message": "ok"
  },
  "payload": {},
  "traceability": {
    "ruleRefs": [],
    "knowledgeRefs": [],
    "evidenceRefs": [],
    "modelRefs": []
  }
}
```

### 3.2 字段说明

#### `header`

- `messageId`：消息唯一标识
- `messageType`：消息类型，如 `RT_VIOLATION`
- `agentType`：Agent 类型，如 `realtime_qc_agent`
- `traceId`：链路追踪 ID，用于应用系统与百工联调排查
- `taskId`：任务 ID，实时可与会话任务绑定，离线为任务实例 ID
- `sessionId`：实时会话 ID，没有实时会话时可为空
- `caseId`：案件编号
- `tenantId`：租户或项目标识
- `timestamp`：结果生成时间
- `version`：协议版本

#### `status`

- `SUCCESS`：成功
- `PARTIAL_SUCCESS`：部分成功
- `FAILED`：失败
- `PROCESSING`：处理中

#### `traceability`

- `ruleRefs`：命中规则引用
- `knowledgeRefs`：知识库引用
- `evidenceRefs`：证据片段引用
- `modelRefs`：模型和编排节点引用

---

## 4. 通用可追溯对象

### 4.1 规则引用 `RuleRef`

```json
{
  "ruleId": "RULE_R002",
  "ruleCode": "R002",
  "ruleName": "禁止威胁恐吓",
  "ruleVersion": "2026.03",
  "severity": "CRITICAL"
}
```

### 4.2 知识引用 `KnowledgeRef`

```json
{
  "knowledgeId": "kb_collect_compliance_001",
  "knowledgeName": "催收合规知识库",
  "section": "威胁恐吓禁用表达",
  "snippet": "不得以坐牢、抓捕、黑名单等恐吓客户",
  "score": 0.94
}
```

### 4.3 证据引用 `EvidenceRef`

```json
{
  "evidenceId": "ev_001",
  "sourceType": "transcript",
  "speaker": "agent",
  "startTimeSec": 23,
  "endTimeSec": 29,
  "text": "你再不还钱我就去你家",
  "audioSegmentUrl": "/audio_segments/ev_001.mp3"
}
```

### 4.4 模型引用 `ModelRef`

```json
{
  "provider": "baigong",
  "workflowId": "wf_realtime_qc_v1",
  "nodeId": "node_violation_detect",
  "modelName": "realtime-qc-model",
  "latencyMs": 680
}
```

---

## 5. 实时预警协议 `RT_VIOLATION`

### 5.1 使用场景

- 通话进行中实时输出违规预警
- 前端在实时质检台展示
- 可作为案件详情中的实时风险提醒来源

### 5.2 输入草案

```json
{
  "caseId": "CASE-20260316-001",
  "sessionId": "session_case_001",
  "tenantId": "tenant_demo_bank",
  "transcriptChunk": {
    "chunkId": "chunk_00012",
    "speaker": "agent",
    "startTimeSec": 23,
    "endTimeSec": 29,
    "text": "你再不还钱我就去你家"
  },
  "contextWindow": [
    {
      "speaker": "customer",
      "text": "我最近真的没钱"
    },
    {
      "speaker": "agent",
      "text": "你再不还钱我就去你家"
    }
  ],
  "ruleSetId": "rules_collect_v202603",
  "needSuggestion": true,
  "needSopCheck": true
}
```

### 5.3 输出草案

```json
{
  "header": {
    "messageId": "msg_rt_00012",
    "messageType": "RT_VIOLATION",
    "agentType": "realtime_qc_agent",
    "traceId": "trace_rt_001",
    "taskId": "task_rt_case_001",
    "sessionId": "session_case_001",
    "caseId": "CASE-20260316-001",
    "tenantId": "tenant_demo_bank",
    "timestamp": "2026-03-16T10:12:45+08:00",
    "version": "1.0.0"
  },
  "status": {
    "code": "SUCCESS",
    "message": "violation detected"
  },
  "payload": {
    "alertId": "alert_001",
    "severity": "CRITICAL",
    "riskLevel": "高",
    "rule": {
      "ruleId": "RULE_R002",
      "ruleCode": "R002",
      "ruleName": "禁止威胁恐吓"
    },
    "evidence": {
      "speaker": "agent",
      "startTimeSec": 23,
      "endTimeSec": 29,
      "text": "你再不还钱我就去你家"
    },
    "explanation": "检测到线下威胁倾向表达，存在合规红线风险。",
    "suggestion": "请立即切换为合规提醒话术，避免使用威胁性表述。",
    "sop": {
      "matched": false,
      "currentStep": "LEGAL_RIGHTS",
      "missingSteps": ["IDENTITY_VERIFIED"]
    },
    "emotion": {
      "score": 31,
      "label": "激动"
    }
  },
  "traceability": {
    "ruleRefs": [
      {
        "ruleId": "RULE_R002",
        "ruleCode": "R002",
        "ruleName": "禁止威胁恐吓",
        "ruleVersion": "2026.03",
        "severity": "CRITICAL"
      }
    ],
    "knowledgeRefs": [
      {
        "knowledgeId": "kb_collect_compliance_001",
        "knowledgeName": "催收合规知识库",
        "section": "威胁恐吓禁用表达",
        "snippet": "不得以坐牢、抓捕、黑名单等恐吓客户",
        "score": 0.94
      }
    ],
    "evidenceRefs": [
      {
        "evidenceId": "ev_001",
        "sourceType": "transcript",
        "speaker": "agent",
        "startTimeSec": 23,
        "endTimeSec": 29,
        "text": "你再不还钱我就去你家",
        "audioSegmentUrl": "/audio_segments/ev_001.mp3"
      }
    ],
    "modelRefs": [
      {
        "provider": "baigong",
        "workflowId": "wf_realtime_qc_v1",
        "nodeId": "node_violation_detect",
        "modelName": "realtime-qc-model",
        "latencyMs": 680
      }
    ]
  }
}
```

---

## 6. 离线质检协议 `OFFLINE_REPORT`

### 6.1 使用场景

- 通话结束后触发离线质检 Agent
- 返回完整评分、问题清单、摘要和复核建议
- 可供案件详情、报告页、申诉页使用

### 6.2 输入草案

```json
{
  "caseId": "CASE-20260316-001",
  "tenantId": "tenant_demo_bank",
  "transcript": [
    {
      "speaker": "agent",
      "startTimeSec": 0,
      "endTimeSec": 5,
      "text": "您好，请问是张先生吗？"
    }
  ],
  "fullText": "您好，请问是张先生吗？......",
  "ruleSetId": "rules_collect_v202603",
  "scorecardTemplateId": "scorecard_collect_v1",
  "customerContext": {
    "overdueAmount": 5800,
    "overdueDays": 15
  }
}
```

### 6.3 输出草案

```json
{
  "header": {
    "messageId": "msg_offline_001",
    "messageType": "OFFLINE_REPORT",
    "agentType": "offline_qc_agent",
    "traceId": "trace_offline_001",
    "taskId": "task_offline_case_001",
    "sessionId": "",
    "caseId": "CASE-20260316-001",
    "tenantId": "tenant_demo_bank",
    "timestamp": "2026-03-16T11:00:00+08:00",
    "version": "1.0.0"
  },
  "status": {
    "code": "SUCCESS",
    "message": "offline report generated"
  },
  "payload": {
    "summary": "本次通话存在高危话术问题，建议主管优先复核。",
    "riskLevel": "高",
    "totalScore": 62,
    "reviewPriority": "P1",
    "violations": [
      {
        "violationId": "vio_001",
        "ruleCode": "R002",
        "ruleName": "禁止威胁恐吓",
        "severity": "严重违规",
        "deduction": 30,
        "startTimeSec": 23,
        "endTimeSec": 29,
        "evidenceText": "你再不还钱我就去你家",
        "explanation": "存在明显线下威胁意味。",
        "suggestion": "需复核并纳入高风险案件。"
      }
    ],
    "scoreBreakdown": [
      {
        "categoryCode": "ATTITUDE",
        "categoryName": "服务态度",
        "score": 70,
        "deduction": 30
      }
    ],
    "reviewAdvice": [
      "优先确认威胁性表达是否构成红线违规",
      "检查前文是否完成身份核验和合规告知"
    ]
  },
  "traceability": {
    "ruleRefs": [],
    "knowledgeRefs": [],
    "evidenceRefs": [],
    "modelRefs": []
  }
}
```

---

## 7. 画像标签协议 `PROFILE_TAGS`

### 7.1 使用场景

- 通话后提取客户画像标签
- 为案件详情、标签库、团队分析提供结构化数据

### 7.2 输入草案

```json
{
  "caseId": "CASE-20260316-001",
  "tenantId": "tenant_demo_bank",
  "fullText": "......",
  "customerContext": {
    "historicalTags": ["承诺还款"],
    "overdueAmount": 5800,
    "overdueDays": 15
  },
  "tagTaxonomyId": "debtor_profile_v1"
}
```

### 7.3 输出草案

```json
{
  "header": {
    "messageId": "msg_profile_001",
    "messageType": "PROFILE_TAGS",
    "agentType": "profile_tag_agent",
    "traceId": "trace_profile_001",
    "taskId": "task_profile_case_001",
    "sessionId": "",
    "caseId": "CASE-20260316-001",
    "tenantId": "tenant_demo_bank",
    "timestamp": "2026-03-16T11:02:30+08:00",
    "version": "1.0.0"
  },
  "status": {
    "code": "SUCCESS",
    "message": "profile tags generated"
  },
  "payload": {
    "summary": "客户当前还款意愿中等，但偿付能力偏弱，存在情绪对抗和投诉风险。",
    "tags": {
      "repaymentAbility": {
        "label": "偏弱",
        "confidence": 0.83
      },
      "repaymentWillingness": {
        "label": "中",
        "confidence": 0.79
      },
      "riskPoints": [
        {
          "label": "投诉倾向高",
          "confidence": 0.88
        },
        {
          "label": "收入不稳定",
          "confidence": 0.71
        }
      ],
      "communicationStyle": {
        "label": "对抗",
        "confidence": 0.91
      },
      "resultTag": {
        "label": "待主管跟进",
        "confidence": 0.85
      }
    }
  },
  "traceability": {
    "ruleRefs": [],
    "knowledgeRefs": [
      {
        "knowledgeId": "kb_profile_taxonomy_001",
        "knowledgeName": "债务人画像标签口径",
        "section": "还款能力标签",
        "snippet": "偏弱：有还款意愿但短期偿付能力不足",
        "score": 0.9
      }
    ],
    "evidenceRefs": [],
    "modelRefs": []
  }
}
```

---

## 8. 报告草稿协议 `REPORT_DRAFT`

### 8.1 使用场景

- 报告生成 Agent 将离线质检结果与画像结果整合为报告草稿
- 用于报告页展示和人工确认

### 8.2 输入草案

```json
{
  "caseId": "CASE-20260316-001",
  "tenantId": "tenant_demo_bank",
  "offlineReportTaskId": "task_offline_case_001",
  "profileTaskId": "task_profile_case_001",
  "appealContext": null,
  "reportTemplateId": "qc_report_v1"
}
```

### 8.3 输出草案

```json
{
  "header": {
    "messageId": "msg_report_001",
    "messageType": "REPORT_DRAFT",
    "agentType": "report_generation_agent",
    "traceId": "trace_report_001",
    "taskId": "task_report_case_001",
    "sessionId": "",
    "caseId": "CASE-20260316-001",
    "tenantId": "tenant_demo_bank",
    "timestamp": "2026-03-16T11:05:00+08:00",
    "version": "1.0.0"
  },
  "status": {
    "code": "SUCCESS",
    "message": "report draft generated"
  },
  "payload": {
    "reportId": "report_case_001_v1",
    "reportStatus": "DRAFT",
    "summary": "本报告由离线质检 Agent、画像标签 Agent 联合生成，待人工确认。",
    "conclusion": {
      "riskLevel": "高",
      "totalScore": 62,
      "recommendation": "建议主管复核后归档，并对坐席进行合规辅导。"
    },
    "sections": [
      {
        "sectionCode": "BASIC_INFO",
        "sectionName": "基础信息",
        "content": "案件编号、客户信息、通话时间、通话时长"
      },
      {
        "sectionCode": "VIOLATIONS",
        "sectionName": "违规问题清单",
        "content": "逐条列出问题、证据、扣分、依据"
      },
      {
        "sectionCode": "PROFILE",
        "sectionName": "画像标签",
        "content": "还款能力、意愿、风险点、沟通态度"
      }
    ],
    "evidenceSummary": [
      {
        "violationId": "vio_001",
        "ruleCode": "R002",
        "evidenceText": "你再不还钱我就去你家",
        "startTimeSec": 23,
        "endTimeSec": 29
      }
    ]
  },
  "traceability": {
    "ruleRefs": [],
    "knowledgeRefs": [],
    "evidenceRefs": [],
    "modelRefs": []
  }
}
```

---

## 9. 复核辅助协议 `REVIEW_ASSIST`

### 9.1 使用场景

- 申诉复核时调用复核辅助 Agent
- 帮助质检员和主管理解争议点、查看参考依据

### 9.2 输入草案

```json
{
  "appealId": "appeal_001",
  "caseId": "CASE-20260316-001",
  "tenantId": "tenant_demo_bank",
  "appealReason": "客户当时情绪激动，我是在说明后果，并非威胁。",
  "originalReportId": "report_case_001_v1",
  "transcript": [
    {
      "speaker": "agent",
      "startTimeSec": 23,
      "endTimeSec": 29,
      "text": "你再不还钱我就去你家"
    }
  ],
  "needSimilarCases": true
}
```

### 9.3 输出草案

```json
{
  "header": {
    "messageId": "msg_review_001",
    "messageType": "REVIEW_ASSIST",
    "agentType": "review_assist_agent",
    "traceId": "trace_review_001",
    "taskId": "task_review_case_001",
    "sessionId": "",
    "caseId": "CASE-20260316-001",
    "tenantId": "tenant_demo_bank",
    "timestamp": "2026-03-16T11:10:00+08:00",
    "version": "1.0.0"
  },
  "status": {
    "code": "SUCCESS",
    "message": "review assist generated"
  },
  "payload": {
    "appealSummary": "申诉核心观点为：坐席认为该表述属于说明后果而非威胁。",
    "controversyPoints": [
      "表述是否构成线下威胁",
      "上下文中是否存在客户先辱骂导致话术升级"
    ],
    "recommendation": "倾向维持高风险判断，但建议主管结合上下文复核语义强度。",
    "recommendedAction": "PARTIAL_ADJUST",
    "similarCases": [
      {
        "caseId": "CASE-20260221-018",
        "result": "维持原判",
        "reason": "存在明确威胁客户上门行为"
      }
    ]
  },
  "traceability": {
    "ruleRefs": [],
    "knowledgeRefs": [],
    "evidenceRefs": [],
    "modelRefs": []
  }
}
```

---

## 10. 异步任务查询协议

### 10.1 任务状态 `TASK_STATUS`

```json
{
  "taskId": "task_offline_case_001",
  "caseId": "CASE-20260316-001",
  "agentType": "offline_qc_agent",
  "status": "PROCESSING",
  "progress": 65,
  "currentStep": "scorecard_generation",
  "startedAt": "2026-03-16T10:58:00+08:00",
  "updatedAt": "2026-03-16T10:59:30+08:00",
  "estimatedFinishAt": "2026-03-16T11:00:10+08:00"
}
```

### 10.2 状态枚举

- `PENDING`
- `PROCESSING`
- `SUCCESS`
- `FAILED`
- `CANCELLED`

---

## 11. 字段命名建议

### 11.1 命名风格

- JSON 字段统一使用 `camelCase`
- 消息类型统一使用全大写下划线，如 `RT_VIOLATION`
- Agent 类型统一使用小写下划线，如 `realtime_qc_agent`

### 11.2 关键统一字段

- 案件：`caseId`
- 会话：`sessionId`
- 任务：`taskId`
- 链路：`traceId`
- 规则：`ruleCode`
- 证据：`evidenceText`
- 时间戳：`startTimeSec` / `endTimeSec`
- 风险等级：`riskLevel`
- 总分：`totalScore`

---

## 12. 错误返回草案

```json
{
  "header": {
    "messageId": "msg_error_001",
    "messageType": "OFFLINE_REPORT",
    "agentType": "offline_qc_agent",
    "traceId": "trace_error_001",
    "taskId": "task_offline_case_001",
    "sessionId": "",
    "caseId": "CASE-20260316-001",
    "tenantId": "tenant_demo_bank",
    "timestamp": "2026-03-16T11:00:00+08:00",
    "version": "1.0.0"
  },
  "status": {
    "code": "FAILED",
    "message": "rule set not found"
  },
  "payload": {
    "errorCode": "RULESET_NOT_FOUND",
    "errorDetail": "rules_collect_v202603 does not exist",
    "retryable": false
  },
  "traceability": {
    "ruleRefs": [],
    "knowledgeRefs": [],
    "evidenceRefs": [],
    "modelRefs": []
  }
}
```

---

## 13. 对接建议

### 13.1 前端使用建议

- 所有实时结果优先展示 `payload`
- 所有“查看依据”入口展示 `traceability`
- 所有进度类页面显示 `taskId`、`status`、`updatedAt`

### 13.2 后端对接建议

- 应用系统统一做任务登记与状态映射
- 所有 Agent 回调必须落库保存原始 JSON
- 原始回包与业务映射字段分层存储，避免后期追溯困难

### 13.3 百工编排建议

- 每个 Agent 工作流保证固定输出 Schema
- 每个高风险判断节点必须输出规则依据和证据片段
- 报告类 Agent 必须使用上游任务 ID 做结果关联

---

## 14. 本草案结论

本协议草案的目标不是一次性固化所有字段，而是先把应用系统和百工平台之间最关键的“五类消息 + 一套追溯框架”统一下来。后续如接入批处理任务、调度平台、多智能体编排，可在不破坏当前 Envelope 的前提下继续扩展。
