# AI 催收实时质检助手 - 页面字段与 Agent 协议映射表

| 版本 | 日期 | 用途 |
| :--- | :--- | :--- |
| v1.0 | 2026-03-16 | 对齐原型页面字段、百工 Agent 协议字段、后端落库字段 |

---

## 1. 文档目的

本表用于回答 3 个问题：

- 页面上看到的字段，来自哪一个 Agent 协议
- 协议里的字段，应该显示在哪个页面模块
- 哪些字段只用于展示，哪些字段需要后端落库和回写

建议联调时按“页面模块 -> 协议字段 -> 后端对象”顺序核对。

---

## 2. 映射原则

### 2.1 字段分层

- 页面展示字段：前端渲染使用
- 业务对象字段：应用系统数据库落库使用
- Agent 原始字段：保留百工返回原始 JSON，便于追溯

### 2.2 映射优先级

- 优先直接映射协议字段
- 页面展示需要格式化时，仅做显示层转换，不改原始语义
- 对于多个 Agent 合并后的页面模块，必须标明主来源协议和补充来源协议

---

## 3. 页面总映射概览

| 页面 | 模块 | 主来源协议 | 补充来源协议 |
| :--- | :--- | :--- | :--- |
| 数据概览 | 风险指标 / 待办 / 高风险案件 | `OFFLINE_REPORT` | `TASK_STATUS` |
| 案件列表 | 分数 / 风险 / 状态 / 违规数 | `OFFLINE_REPORT` | `PROFILE_TAGS` |
| 案件详情 | 证据时间轴 / 结论摘要 | `OFFLINE_REPORT` | `RT_VIOLATION`, `PROFILE_TAGS` |
| 实时质检台 | 实时预警 / SOP / 情绪 / 建议 | `RT_VIOLATION` | `TASK_STATUS` |
| 质检报告 | 报告草稿 / 证据依据 / 评分卡 | `REPORT_DRAFT` | `OFFLINE_REPORT`, `PROFILE_TAGS` |
| 申诉复核 | 争议摘要 / 处理建议 / 相似案例 | `REVIEW_ASSIST` | `REPORT_DRAFT` |
| 标签库 | 标签内容 / 标签置信度来源 | `PROFILE_TAGS` | 无 |
| Agent 执行总览 | 任务状态 / 当前步骤 / 更新时间 | `TASK_STATUS` | 各协议 `header` |

---

## 4. 数据概览页映射

### 4.1 核心指标卡

| 页面字段 | 协议字段 | 协议来源 | 说明 |
| :--- | :--- | :--- | :--- |
| 本月质检总量 | 聚合统计，不直接来自单条协议 | 后端聚合 | 由后端汇总 `OFFLINE_REPORT` 任务结果 |
| 待复核案件数 | `payload.reviewPriority` + 业务状态 | `OFFLINE_REPORT` | `P1/P2` 且未人工确认的案件数 |
| 高风险案件数 | `payload.riskLevel` | `OFFLINE_REPORT` | `高` 的案件汇总 |
| 待处理申诉数 | 业务申诉状态 | 业务库 + `REVIEW_ASSIST` | 以申诉工单状态为准 |

### 4.2 高风险案件列表

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 案件编号 | `header.caseId` | `OFFLINE_REPORT` |
| 风险等级 | `payload.riskLevel` | `OFFLINE_REPORT` |
| 质检得分 | `payload.totalScore` | `OFFLINE_REPORT` |
| 最新处理时间 | `header.timestamp` | `OFFLINE_REPORT` |
| 当前任务状态 | `status.code` / `TASK_STATUS.status` | `OFFLINE_REPORT`, `TASK_STATUS` |

---

## 5. 案件列表页映射

### 5.1 表格字段

| 页面字段 | 协议字段 | 协议来源 | 后端建议字段 |
| :--- | :--- | :--- | :--- |
| 案件编号 | `header.caseId` | `OFFLINE_REPORT` | `case_id` |
| 质检得分 | `payload.totalScore` | `OFFLINE_REPORT` | `total_score` |
| 风险等级 | `payload.riskLevel` | `OFFLINE_REPORT` | `risk_level` |
| 违规数 | `payload.violations.length` | `OFFLINE_REPORT` | `violation_count` |
| 复核优先级 | `payload.reviewPriority` | `OFFLINE_REPORT` | `review_priority` |
| 标签摘要 | `payload.tags.*` | `PROFILE_TAGS` | `profile_summary_json` |
| 更新时间 | `header.timestamp` | `OFFLINE_REPORT` | `agent_updated_at` |

### 5.2 行操作

| 页面动作 | 依赖协议 | 说明 |
| :--- | :--- | :--- |
| 查看详情 | `OFFLINE_REPORT` | 展示问题、证据和结论摘要 |
| 查看报告 | `REPORT_DRAFT` | 打开报告页 |
| 查看 Agent 状态 | `TASK_STATUS` | 查看离线任务状态和执行步骤 |

---

## 6. 案件详情页映射

### 6.1 结论摘要模块

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 总分 | `payload.totalScore` | `OFFLINE_REPORT` |
| 风险等级 | `payload.riskLevel` | `OFFLINE_REPORT` |
| 复核建议 | `payload.reviewAdvice[]` | `OFFLINE_REPORT` |
| 画像标签摘要 | `payload.summary` | `PROFILE_TAGS` |

### 6.2 证据时间轴

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 违规名称 | `payload.violations[].ruleName` | `OFFLINE_REPORT` |
| 违规等级 | `payload.violations[].severity` | `OFFLINE_REPORT` |
| 扣分值 | `payload.violations[].deduction` | `OFFLINE_REPORT` |
| 开始时间 | `payload.violations[].startTimeSec` | `OFFLINE_REPORT` |
| 结束时间 | `payload.violations[].endTimeSec` | `OFFLINE_REPORT` |
| 证据文本 | `payload.violations[].evidenceText` | `OFFLINE_REPORT` |
| 规则解释 | `payload.violations[].explanation` | `OFFLINE_REPORT` |

### 6.3 Agent 执行链路

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| Agent 名称 | `header.agentType` | 各协议 `header` |
| 当前状态 | `status.code` / `TASK_STATUS.status` | 各协议 / `TASK_STATUS` |
| 当前任务 | `header.taskId` | 各协议 `header` |
| 最新更新时间 | `header.timestamp` / `TASK_STATUS.updatedAt` | 各协议 / `TASK_STATUS` |

### 6.4 证据来源与可追溯

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 规则依据 | `traceability.ruleRefs[]` | 各协议 |
| 知识引用 | `traceability.knowledgeRefs[]` | 各协议 |
| 证据片段 | `traceability.evidenceRefs[]` | 各协议 |
| 模型链路 | `traceability.modelRefs[]` | 各协议 |

---

## 7. 实时质检台映射

### 7.1 实时预警卡

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 预警等级 | `payload.severity` | `RT_VIOLATION` |
| 风险等级 | `payload.riskLevel` | `RT_VIOLATION` |
| 规则名称 | `payload.rule.ruleName` | `RT_VIOLATION` |
| 证据文本 | `payload.evidence.text` | `RT_VIOLATION` |
| 纠偏建议 | `payload.suggestion` | `RT_VIOLATION` |
| 解释说明 | `payload.explanation` | `RT_VIOLATION` |

### 7.2 SOP 模块

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 当前步骤 | `payload.sop.currentStep` | `RT_VIOLATION` |
| 是否命中 | `payload.sop.matched` | `RT_VIOLATION` |
| 缺失步骤 | `payload.sop.missingSteps[]` | `RT_VIOLATION` |

### 7.3 情绪模块

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 情绪分值 | `payload.emotion.score` | `RT_VIOLATION` |
| 情绪标签 | `payload.emotion.label` | `RT_VIOLATION` |

### 7.4 实时追溯

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 命中规则 | `traceability.ruleRefs[]` | `RT_VIOLATION` |
| 知识引用 | `traceability.knowledgeRefs[]` | `RT_VIOLATION` |
| 证据片段 | `traceability.evidenceRefs[]` | `RT_VIOLATION` |
| 模型节点 | `traceability.modelRefs[]` | `RT_VIOLATION` |

---

## 8. 质检报告页映射

### 8.1 报告头部

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 报告编号 | `payload.reportId` | `REPORT_DRAFT` |
| 报告状态 | `payload.reportStatus` | `REPORT_DRAFT` |
| 报告摘要 | `payload.summary` | `REPORT_DRAFT` |
| 风险等级 | `payload.conclusion.riskLevel` | `REPORT_DRAFT` |
| 总分 | `payload.conclusion.totalScore` | `REPORT_DRAFT` |

### 8.2 章节区

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 章节编码 | `payload.sections[].sectionCode` | `REPORT_DRAFT` |
| 章节名称 | `payload.sections[].sectionName` | `REPORT_DRAFT` |
| 章节内容摘要 | `payload.sections[].content` | `REPORT_DRAFT` |

### 8.3 证据依据区

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 问题规则 | `payload.evidenceSummary[].ruleCode` | `REPORT_DRAFT` |
| 证据文本 | `payload.evidenceSummary[].evidenceText` | `REPORT_DRAFT` |
| 开始时间 | `payload.evidenceSummary[].startTimeSec` | `REPORT_DRAFT` |
| 结束时间 | `payload.evidenceSummary[].endTimeSec` | `REPORT_DRAFT` |

### 8.4 报告 Agent 链路

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 报告生成任务 | `header.taskId` | `REPORT_DRAFT` |
| 报告生成时间 | `header.timestamp` | `REPORT_DRAFT` |
| 上游任务关联 | `offlineReportTaskId` / `profileTaskId` | `REPORT_DRAFT` 输入侧，建议落库 |

---

## 9. 申诉复核页映射

### 9.1 申诉摘要区

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 争议摘要 | `payload.appealSummary` | `REVIEW_ASSIST` |
| 争议点 | `payload.controversyPoints[]` | `REVIEW_ASSIST` |
| 推荐处理结论 | `payload.recommendation` | `REVIEW_ASSIST` |
| 建议动作 | `payload.recommendedAction` | `REVIEW_ASSIST` |

### 9.2 相似案例区

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 相似案件编号 | `payload.similarCases[].caseId` | `REVIEW_ASSIST` |
| 处理结论 | `payload.similarCases[].result` | `REVIEW_ASSIST` |
| 参考原因 | `payload.similarCases[].reason` | `REVIEW_ASSIST` |

### 9.3 原始报告关联

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 原报告编号 | `originalReportId` | `REVIEW_ASSIST` 输入侧，建议落库 |
| 原违规项 | `REPORT_DRAFT` / `OFFLINE_REPORT` | 报告与离线结果 |
| 原证据片段 | `traceability.evidenceRefs[]` | `REPORT_DRAFT`, `OFFLINE_REPORT` |

---

## 10. 标签库页映射

### 10.1 标签展示

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 还款能力 | `payload.tags.repaymentAbility.label` | `PROFILE_TAGS` |
| 还款意愿 | `payload.tags.repaymentWillingness.label` | `PROFILE_TAGS` |
| 风险点 | `payload.tags.riskPoints[].label` | `PROFILE_TAGS` |
| 沟通风格 | `payload.tags.communicationStyle.label` | `PROFILE_TAGS` |
| 结果标签 | `payload.tags.resultTag.label` | `PROFILE_TAGS` |

### 10.2 标签置信度

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 单标签置信度 | `payload.tags.*.confidence` | `PROFILE_TAGS` |
| 标签摘要 | `payload.summary` | `PROFILE_TAGS` |

---

## 11. Agent 执行态面板映射

### 11.1 执行总览

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| Agent 名称 | `header.agentType` | 各协议 |
| 任务 ID | `header.taskId` | 各协议 |
| 会话 ID | `header.sessionId` | 各协议 |
| 当前状态 | `status.code` / `TASK_STATUS.status` | 各协议 / `TASK_STATUS` |
| 当前步骤 | `TASK_STATUS.currentStep` | `TASK_STATUS` |
| 进度 | `TASK_STATUS.progress` | `TASK_STATUS` |
| 更新时间 | `TASK_STATUS.updatedAt` / `header.timestamp` | `TASK_STATUS` / 各协议 |

### 11.2 可追溯总览

| 页面字段 | 协议字段 | 协议来源 |
| :--- | :--- | :--- |
| 规则引用数 | `traceability.ruleRefs.length` | 各协议 |
| 知识引用数 | `traceability.knowledgeRefs.length` | 各协议 |
| 证据片段数 | `traceability.evidenceRefs.length` | 各协议 |
| 模型节点数 | `traceability.modelRefs.length` | 各协议 |

---

## 12. 后端落库建议

### 12.1 建议保留 3 层数据

#### A. 业务主表

- `case_id`
- `risk_level`
- `total_score`
- `review_priority`
- `report_status`
- `appeal_status`

#### B. 结构化明细表

- `violation_detail`
- `profile_tags`
- `report_sections`
- `review_suggestions`
- `task_status`

#### C. Agent 原始回包表

- `message_id`
- `message_type`
- `agent_type`
- `trace_id`
- `task_id`
- `raw_payload_json`
- `raw_traceability_json`
- `created_at`

### 12.2 不建议只存页面字段

如果只保存页面最终展示字段，会丢失：

- 规则版本
- 知识引用
- 证据片段原文
- 模型节点链路
- Agent 任务状态变化

这会直接影响后续申诉复核、误判分析和 Agent 运营。

---

## 13. 联调建议顺序

建议按以下顺序联调：

1. `RT_VIOLATION`
2. `OFFLINE_REPORT`
3. `PROFILE_TAGS`
4. `REPORT_DRAFT`
5. `REVIEW_ASSIST`
6. `TASK_STATUS`

原因：

- 前两者决定实时与离线主链路
- `PROFILE_TAGS` 和 `REPORT_DRAFT` 建立完整报告闭环
- `REVIEW_ASSIST` 再补申诉复核能力
- `TASK_STATUS` 最后统一到前端执行态展示

---

## 14. 本表结论

页面字段不应与 Agent 协议字段脱节。推荐做法是：页面展示字段从协议字段映射而来，业务库保留结构化字段，原始 Agent 回包完整留存。这样既能支持业务操作，也能支持百工 Agent 的追溯、评估和持续优化。
