# AI 催收实时质检助手 - 后端表结构与 API 草案

| 版本 | 日期 | 用途 |
| :--- | :--- | :--- |
| v1.0 | 2026-03-16 | 对齐后端建模、API 设计、前后端联调与百工平台集成 |

---

## 1. 文档目标

本草案用于把既有协议继续下压到交付实现层，明确：

- 应用系统后端应保留哪些核心表
- 哪些字段属于业务主数据，哪些字段属于 Agent 结果，哪些字段属于原始追溯数据
- API 应如何拆分为案件域、任务域、报告域、申诉域、配置域
- 应用系统与百工平台之间的调用和回写边界

本文档与以下文档配套使用：

- [AI催收实时质检助手-产品功能设计规格书(PRD).md](/Users/admin/Documents/test002/前端原型文件/AI催收实时质检助手-产品功能设计规格书(PRD).md)
- [AI催收实时质检助手-Agent接口协议草案.md](/Users/admin/Documents/test002/前端原型文件/AI催收实时质检助手-Agent接口协议草案.md)
- [AI催收实时质检助手-页面字段与Agent协议映射表.md](/Users/admin/Documents/test002/前端原型文件/AI催收实时质检助手-页面字段与Agent协议映射表.md)

---

## 2. 设计原则

### 2.1 数据分层原则

- 业务主表：服务页面查询、状态流转和权限控制
- 结构化结果表：服务报告、标签、问题清单、申诉分析
- 原始回包表：服务追溯、复盘、误判分析和 Agent 运营

### 2.2 API 分层原则

- 面向前端的业务 API 由应用系统提供
- 面向百工平台的集成 API 由应用系统后端调用或接收回调
- 前端不直接调用百工平台内部工作流接口

### 2.3 存储原则

- 所有 Agent 返回原始 JSON 必须保留
- 所有高风险问题必须保留证据片段和规则版本
- 所有任务必须可追踪状态变化
- 所有人工操作必须保留操作日志

---

## 3. 后端逻辑分层建议

```text
前端原型 / 业务前端
    ->
质检应用后端 API
    ->
业务数据库 + 缓存 + 文件存储
    ->
百工平台 OpenAPI / WebSocket / 回调
    ->
实时质检 Agent / 离线质检 Agent / 标签 Agent / 报告 Agent / 复核辅助 Agent
```

---

## 4. 数据库表结构草案

以下以关系型数据库为主进行设计，字段类型使用通用表达。

---

## 5. 核心业务表

### 5.1 `qc_case`

案件主表，作为所有业务对象的根表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `case_id` | varchar(64) | 案件编号，唯一 |
| `tenant_id` | varchar(64) | 租户/项目标识 |
| `session_id` | varchar(64) | 会话 ID，可空 |
| `customer_id` | varchar(64) | 客户标识，可脱敏 |
| `customer_name` | varchar(128) | 客户姓名/脱敏名 |
| `customer_phone_masked` | varchar(32) | 脱敏手机号 |
| `agent_id` | varchar(64) | 坐席工号 |
| `agent_name` | varchar(128) | 坐席姓名 |
| `team_id` | varchar(64) | 团队标识 |
| `team_name` | varchar(128) | 团队名称 |
| `call_start_time` | datetime | 通话开始时间 |
| `call_end_time` | datetime | 通话结束时间 |
| `duration_sec` | int | 通话总时长 |
| `overdue_amount` | decimal(18,2) | 逾期金额 |
| `overdue_days` | int | 逾期天数 |
| `source_type` | varchar(32) | 来源，如 `REALTIME` / `IMPORT` |
| `case_status` | varchar(32) | 业务状态 |
| `review_status` | varchar(32) | 复核状态 |
| `appeal_status` | varchar(32) | 申诉状态 |
| `risk_level` | varchar(16) | 风险等级 |
| `total_score` | decimal(8,2) | 最新总分 |
| `report_status` | varchar(32) | 报告状态 |
| `latest_task_id` | varchar(64) | 最新相关任务 ID |
| `created_at` | datetime | 创建时间 |
| `updated_at` | datetime | 更新时间 |

**索引建议**

- 唯一索引：`uk_case_id(case_id)`
- 普通索引：`idx_tenant_status(tenant_id, case_status)`
- 普通索引：`idx_agent_time(agent_id, call_start_time)`
- 普通索引：`idx_risk_level(risk_level)`

### 5.2 `qc_case_transcript_segment`

通话转写分段表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `case_id` | varchar(64) | 案件编号 |
| `session_id` | varchar(64) | 会话 ID |
| `chunk_id` | varchar(64) | 转写片段 ID |
| `speaker` | varchar(16) | `agent` / `customer` |
| `start_time_sec` | int | 开始秒数 |
| `end_time_sec` | int | 结束秒数 |
| `text` | text | 转写文本 |
| `source_type` | varchar(32) | `ASR_STREAM` / `IMPORT` |
| `created_at` | datetime | 创建时间 |

**索引建议**

- `idx_case_time(case_id, start_time_sec)`

### 5.3 `qc_case_operation_log`

案件人工操作日志表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `case_id` | varchar(64) | 案件编号 |
| `operator_id` | varchar(64) | 操作人 ID |
| `operator_name` | varchar(128) | 操作人姓名 |
| `operator_role` | varchar(32) | 角色 |
| `action_type` | varchar(64) | 动作类型 |
| `action_detail` | json / text | 动作详情 |
| `comment` | text | 备注 |
| `created_at` | datetime | 操作时间 |

---

## 6. Agent 任务与原始结果表

### 6.1 `agent_task`

Agent 任务主表，统一记录实时、离线、标签、报告、复核任务。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `task_id` | varchar(64) | 任务 ID，唯一 |
| `case_id` | varchar(64) | 关联案件 |
| `session_id` | varchar(64) | 会话 ID，可空 |
| `tenant_id` | varchar(64) | 租户/项目标识 |
| `agent_type` | varchar(64) | `realtime_qc_agent` 等 |
| `task_type` | varchar(64) | `RT_VIOLATION` / `OFFLINE_REPORT` 等 |
| `status` | varchar(32) | `PENDING` / `PROCESSING` / `SUCCESS` / `FAILED` |
| `progress` | int | 进度百分比 |
| `current_step` | varchar(128) | 当前步骤 |
| `request_payload` | json / text | 发给百工的请求参数 |
| `response_payload` | json / text | 最新结果摘要，可选 |
| `trace_id` | varchar(64) | 链路追踪 ID |
| `started_at` | datetime | 开始时间 |
| `updated_at` | datetime | 更新时间 |
| `finished_at` | datetime | 完成时间 |
| `error_code` | varchar(64) | 错误码 |
| `error_message` | text | 错误信息 |

**索引建议**

- 唯一索引：`uk_task_id(task_id)`
- 普通索引：`idx_case_agent(case_id, agent_type)`
- 普通索引：`idx_status(status, updated_at)`

### 6.2 `agent_task_event`

任务状态流转明细表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `task_id` | varchar(64) | 任务 ID |
| `case_id` | varchar(64) | 案件编号 |
| `event_type` | varchar(64) | 如 `TASK_CREATED`, `CALLBACK_RECEIVED` |
| `status` | varchar(32) | 当前状态 |
| `progress` | int | 进度 |
| `current_step` | varchar(128) | 当前步骤 |
| `payload` | json / text | 事件详情 |
| `created_at` | datetime | 事件时间 |

### 6.3 `agent_raw_message`

原始 Agent 回包表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `message_id` | varchar(64) | 消息 ID |
| `message_type` | varchar(64) | 协议类型 |
| `agent_type` | varchar(64) | Agent 类型 |
| `task_id` | varchar(64) | 任务 ID |
| `case_id` | varchar(64) | 案件编号 |
| `session_id` | varchar(64) | 会话 ID |
| `tenant_id` | varchar(64) | 租户 ID |
| `trace_id` | varchar(64) | 链路 ID |
| `status_code` | varchar(32) | 协议状态码 |
| `header_json` | json / text | 协议头原文 |
| `payload_json` | json / text | 结果原文 |
| `traceability_json` | json / text | 追溯原文 |
| `received_at` | datetime | 接收时间 |

**索引建议**

- 唯一索引：`uk_message_id(message_id)`
- 普通索引：`idx_case_message(case_id, message_type)`
- 普通索引：`idx_task_message(task_id)`

---

## 7. 结构化结果表

### 7.1 `qc_violation_detail`

离线质检问题明细表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `case_id` | varchar(64) | 案件编号 |
| `task_id` | varchar(64) | 来源任务 ID |
| `violation_id` | varchar(64) | 问题 ID |
| `rule_id` | varchar(64) | 规则 ID |
| `rule_code` | varchar(64) | 规则编码 |
| `rule_name` | varchar(128) | 规则名称 |
| `severity` | varchar(32) | 严重级别 |
| `risk_level` | varchar(16) | 风险等级 |
| `deduction` | decimal(8,2) | 扣分值 |
| `start_time_sec` | int | 证据开始秒数 |
| `end_time_sec` | int | 证据结束秒数 |
| `evidence_text` | text | 证据文本 |
| `explanation` | text | 问题解释 |
| `suggestion` | text | 建议 |
| `review_result` | varchar(32) | 人工复核结果 |
| `created_at` | datetime | 创建时间 |
| `updated_at` | datetime | 更新时间 |

### 7.2 `qc_profile_tag_result`

画像标签结果表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `case_id` | varchar(64) | 案件编号 |
| `task_id` | varchar(64) | 来源任务 ID |
| `summary` | text | 标签摘要 |
| `repayment_ability_label` | varchar(64) | 还款能力标签 |
| `repayment_ability_confidence` | decimal(5,4) | 置信度 |
| `repayment_willingness_label` | varchar(64) | 还款意愿标签 |
| `repayment_willingness_confidence` | decimal(5,4) | 置信度 |
| `communication_style_label` | varchar(64) | 沟通风格 |
| `communication_style_confidence` | decimal(5,4) | 置信度 |
| `result_tag_label` | varchar(64) | 结果标签 |
| `result_tag_confidence` | decimal(5,4) | 置信度 |
| `raw_tags_json` | json / text | 完整标签 JSON |
| `created_at` | datetime | 创建时间 |
| `updated_at` | datetime | 更新时间 |

### 7.3 `qc_report`

报告主表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `report_id` | varchar(64) | 报告 ID |
| `case_id` | varchar(64) | 案件编号 |
| `task_id` | varchar(64) | 报告生成任务 ID |
| `offline_task_id` | varchar(64) | 上游离线质检任务 |
| `profile_task_id` | varchar(64) | 上游画像任务 |
| `report_status` | varchar(32) | `DRAFT` / `CONFIRMED` / `APPEALED` |
| `risk_level` | varchar(16) | 风险等级 |
| `total_score` | decimal(8,2) | 总分 |
| `summary` | text | 报告摘要 |
| `recommendation` | text | 处理建议 |
| `report_json` | json / text | 报告完整结构 |
| `confirmed_by` | varchar(64) | 确认人 |
| `confirmed_at` | datetime | 确认时间 |
| `created_at` | datetime | 创建时间 |
| `updated_at` | datetime | 更新时间 |

### 7.4 `qc_report_section`

报告章节表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `report_id` | varchar(64) | 报告 ID |
| `section_code` | varchar(64) | 章节编码 |
| `section_name` | varchar(128) | 章节名称 |
| `content_text` | text | 章节内容摘要 |
| `sort_order` | int | 排序 |
| `created_at` | datetime | 创建时间 |

---

## 8. 申诉与复核表

### 8.1 `qc_appeal`

申诉主表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `appeal_id` | varchar(64) | 申诉编号 |
| `case_id` | varchar(64) | 案件编号 |
| `report_id` | varchar(64) | 关联报告 |
| `agent_id` | varchar(64) | 发起申诉坐席 |
| `agent_name` | varchar(128) | 坐席姓名 |
| `appeal_reason` | text | 申诉理由 |
| `appeal_status` | varchar(32) | `PENDING` / `APPROVED` / `REJECTED` |
| `current_reviewer_id` | varchar(64) | 当前复核人 |
| `current_reviewer_name` | varchar(128) | 当前复核人姓名 |
| `submitted_at` | datetime | 提交时间 |
| `reviewed_at` | datetime | 处理时间 |
| `final_comment` | text | 最终意见 |
| `created_at` | datetime | 创建时间 |
| `updated_at` | datetime | 更新时间 |

### 8.2 `qc_review_assist_result`

复核辅助 Agent 结果表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `appeal_id` | varchar(64) | 申诉编号 |
| `case_id` | varchar(64) | 案件编号 |
| `task_id` | varchar(64) | 复核辅助任务 ID |
| `appeal_summary` | text | 申诉摘要 |
| `controversy_points_json` | json / text | 争议点数组 |
| `recommendation` | text | 推荐处理结论 |
| `recommended_action` | varchar(32) | 建议动作 |
| `similar_cases_json` | json / text | 相似案例数组 |
| `created_at` | datetime | 创建时间 |
| `updated_at` | datetime | 更新时间 |

---

## 9. 配置与规则表

### 9.1 `qc_rule`

规则主表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `rule_id` | varchar(64) | 规则 ID |
| `rule_code` | varchar(64) | 规则编码 |
| `rule_name` | varchar(128) | 规则名称 |
| `rule_category` | varchar(64) | 规则分类 |
| `severity` | varchar(32) | 严重等级 |
| `deduction` | decimal(8,2) | 扣分 |
| `status` | varchar(32) | 启用状态 |
| `version` | varchar(32) | 版本号 |
| `description` | text | 规则说明 |
| `keywords_json` | json / text | 关键词 |
| `created_at` | datetime | 创建时间 |
| `updated_at` | datetime | 更新时间 |

### 9.2 `qc_tag_taxonomy`

标签字典表。

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | bigint / uuid | 主键 |
| `tag_code` | varchar(64) | 标签编码 |
| `tag_name` | varchar(128) | 标签名称 |
| `tag_category` | varchar(64) | 标签分类 |
| `description` | text | 说明 |
| `status` | varchar(32) | 状态 |
| `created_at` | datetime | 创建时间 |
| `updated_at` | datetime | 更新时间 |

---

## 10. API 列表草案

API 以“应用系统后端对前端提供业务接口”为主，同时保留“应用系统后端对百工平台”的集成接口视角。

---

## 11. 面向前端的业务 API

### 11.1 仪表盘与统计

#### `GET /api/dashboard/summary`

用途：获取首页核心指标。

响应示例：

```json
{
  "totalCases": 28491,
  "pendingReviewCases": 128,
  "highRiskCases": 12,
  "pendingAppeals": 5,
  "complianceRate": 96.2
}
```

#### `GET /api/dashboard/high-risk-cases`

用途：获取高风险案件列表。

---

### 11.2 案件域

#### `GET /api/cases`

用途：分页查询案件列表。

查询参数建议：

- `page`
- `pageSize`
- `caseId`
- `agentId`
- `teamId`
- `riskLevel`
- `caseStatus`
- `reviewStatus`
- `appealStatus`
- `dateFrom`
- `dateTo`

#### `GET /api/cases/{caseId}`

用途：获取案件基础信息和摘要。

#### `GET /api/cases/{caseId}/transcript`

用途：获取转写分段。

#### `GET /api/cases/{caseId}/violations`

用途：获取问题明细和证据时间轴。

#### `GET /api/cases/{caseId}/agent-tasks`

用途：获取该案件关联的 Agent 执行状态列表。

#### `POST /api/cases/{caseId}/review`

用途：提交人工复核结论。

请求体建议：

```json
{
  "reviewResult": "CONFIRMED",
  "reviewComment": "确认高危问题成立",
  "scoreAdjustment": 0
}
```

---

### 11.3 实时质检域

#### `POST /api/realtime/sessions`

用途：创建实时质检会话。

#### `GET /api/realtime/sessions/{sessionId}`

用途：获取实时会话状态。

#### `GET /api/realtime/sessions/{sessionId}/alerts`

用途：获取实时预警列表。

#### `GET /api/realtime/sessions/{sessionId}/transcript`

用途：获取实时转写增量或全量。

#### `POST /api/realtime/sessions/{sessionId}/stop`

用途：结束实时会话并转入离线处理。

---

### 11.4 报告域

#### `GET /api/reports/{reportId}`

用途：获取报告详情。

#### `GET /api/cases/{caseId}/report`

用途：按案件获取最新报告。

#### `POST /api/reports/{reportId}/confirm`

用途：确认报告。

#### `POST /api/reports/{reportId}/export`

用途：导出 PDF / Word。

---

### 11.5 申诉域

#### `GET /api/appeals`

用途：查询申诉列表。

#### `GET /api/appeals/{appealId}`

用途：获取申诉详情。

#### `POST /api/appeals`

用途：坐席发起申诉。

请求体建议：

```json
{
  "caseId": "CASE-20260316-001",
  "reportId": "report_case_001_v1",
  "appealReason": "该表述属于后果说明，不属于威胁。"
}
```

#### `POST /api/appeals/{appealId}/review`

用途：提交申诉复核结论。

---

### 11.6 标签与规则域

#### `GET /api/tags`

用途：查询标签字典。

#### `GET /api/rules`

用途：查询规则列表。

#### `POST /api/rules`

用途：新建规则。

#### `PUT /api/rules/{ruleId}`

用途：修改规则。

---

### 11.7 用户域

#### `GET /api/users`

用途：查询用户列表。

#### `POST /api/users`

用途：新增用户。

#### `PUT /api/users/{userId}`

用途：编辑用户。

---

## 12. 应用系统对百工平台的集成 API 视角

以下不是前端直接调用，而是应用系统后端对百工平台的集成调用抽象。

### 12.1 实时质检 Agent

#### `POST /integration/baigong/realtime-qc`

用途：发送实时转写片段，请求实时预警结果。

输入：参考 `RT_VIOLATION` 输入草案  
输出：参考 `RT_VIOLATION` 输出草案

### 12.2 离线质检 Agent

#### `POST /integration/baigong/offline-report`

用途：提交离线质检任务。

#### `GET /integration/baigong/tasks/{taskId}`

用途：查询任务状态。

#### `POST /integration/baigong/callback/offline-report`

用途：接收百工平台离线质检回调。

### 12.3 画像标签 Agent

#### `POST /integration/baigong/profile-tags`

用途：请求画像标签提取。

#### `POST /integration/baigong/callback/profile-tags`

用途：接收画像结果回调。

### 12.4 报告生成 Agent

#### `POST /integration/baigong/report-draft`

用途：请求生成报告草稿。

#### `POST /integration/baigong/callback/report-draft`

用途：接收报告草稿回调。

### 12.5 复核辅助 Agent

#### `POST /integration/baigong/review-assist`

用途：请求申诉复核辅助结果。

#### `POST /integration/baigong/callback/review-assist`

用途：接收复核辅助回调。

---

## 13. API 返回结构建议

### 13.1 对前端业务 API 统一返回

```json
{
  "code": 0,
  "message": "ok",
  "data": {},
  "requestId": "req_001"
}
```

### 13.2 分页返回

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [],
    "page": 1,
    "pageSize": 20,
    "total": 128
  },
  "requestId": "req_002"
}
```

### 13.3 业务 API 与 Agent 原始协议关系

- 前端业务 API 返回的是“映射后的业务字段”
- 后端同时保留 Agent 原始协议数据
- 页面“查看依据 / 查看链路”时再展开原始追溯字段

---

## 14. 关键状态枚举建议

### 14.1 案件状态

- `PENDING`
- `PROCESSING`
- `COMPLETED`
- `ARCHIVED`

### 14.2 报告状态

- `DRAFT`
- `CONFIRMED`
- `APPEALED`
- `UPDATED`

### 14.3 申诉状态

- `PENDING`
- `APPROVED`
- `REJECTED`

### 14.4 Agent 任务状态

- `PENDING`
- `PROCESSING`
- `SUCCESS`
- `FAILED`
- `CANCELLED`

---

## 15. 联调实施建议

### 15.1 第一阶段

- 打通案件主表、任务主表、原始回包表
- 打通 `RT_VIOLATION` 与 `OFFLINE_REPORT`
- 页面先能展示任务状态、问题清单、证据片段

### 15.2 第二阶段

- 接入 `PROFILE_TAGS` 与 `REPORT_DRAFT`
- 完成案件详情、报告页、标签页联动

### 15.3 第三阶段

- 接入 `REVIEW_ASSIST`
- 完成申诉复核辅助和相似案例推荐

### 15.4 第四阶段

- 补充任务重试、失败告警、运营巡检和评测闭环

---

## 16. 结论

这套后端表结构与 API 草案的核心目标，是把“百工 Agent 驱动的质检能力”稳定沉淀到应用系统的数据层和接口层。这样前端看到的不是零散 AI 结果，而是一套可追溯、可回写、可复核、可运营的业务系统。
