import { DialogueSegment, AIAnalysisResult, ViolationItem, AIPromptConfig } from "../types";

const DEEPSEEK_BASE_URL = "https://api.deepseek.com/v1";
const DEEPSEEK_API_KEY = process.env.API_KEY || "";
const DEMO_MODE = !DEEPSEEK_API_KEY;

const PROMPT_VERSIONS: Record<string, AIPromptConfig> = {
  v1: {
    version: "v1",
    name: "基础版本",
    description: "原始基础Prompt",
    temperature: 0.7,
    useCoT: false,
    useFewShot: false,
  },
  v2: {
    version: "v2",
    name: "CoT增强版本",
    description: "引入Chain of Thought思维链",
    temperature: 0.5,
    useCoT: true,
    useFewShot: false,
  },
  v3: {
    version: "v3",
    name: "完整增强版本",
    description: "CoT + Few-shot + 结构化输出",
    temperature: 0.3,
    useCoT: true,
    useFewShot: true,
  },
};

const CURRENT_PROMPT_VERSION = "v3";

const FEW_SHOT_EXAMPLES = {
  violation: `
【示例1 - 严重违规】
对话片段：
坐席：如果你再不还钱，法院会把你拉入黑名单，到时候你就坐牢吧！
客户：你们这是威胁我！

分析过程：
1. 规则理解：检查是否使用威胁性语言
2. 证据提取：坐席提到"坐牢"、"黑名单"
3. 判定分析："坐牢"属于威胁恐吓用语，违反"禁止威胁恐吓"规则
4. 结论：严重违规，扣分30分

判定结果：
{
  "isViolation": true,
  "rule": "禁止威胁恐吓",
  "severity": "严重违规",
  "deduction": 30,
  "confidence": 0.95
}

【示例2 - 合规案例】
对话片段：
坐席：您好，请问是张先生吗？我是XX银行客服中心，工号9527。关于您尾号8868的信用卡账单...
客户：是我，有什么事？

分析过程：
1. 规则理解：检查是否进行身份确认
2. 证据提取：坐席明确询问"请问是张先生吗"，并自报工号
3. 判定分析：符合身份确认规范
4. 结论：无违规

判定结果：
{
  "isViolation": false,
  "rule": null,
  "severity": null,
  "deduction": 0,
  "confidence": 0.98
}

【示例3 - 服务态度违规】
对话片段：
客户：我现在手头确实紧，能不能宽限几天？
坐席：随便你！爱还不还！

分析过程：
1. 规则理解：检查服务态度是否规范
2. 证据提取：坐席使用"随便你"、"爱还不还"等消极用语
3. 判定分析：属于服务态度恶劣，缺乏专业素养
4. 结论：一般违规，扣分15分

判定结果：
{
  "isViolation": true,
  "rule": "服务态度规范",
  "severity": "一般违规",
  "deduction": 15,
  "confidence": 0.88
}
`,

  summary: `
【示例1 - 正常还款承诺】
对话内容：客户表示明天下午5点前会还款1,200元

分析过程：
1. 客户情绪：配合、积极
2. 还款意愿：明确承诺具体时间和金额
3. 经济状况：暂时困难但可解决
4. 风险点：无明显风险

输出结果：
{
  "summary": "客户态度配合，明确承诺于明日17:00前还款1,200元。沟通顺畅，无合规风险。",
  "repaymentWill": "高",
  "riskLevel": "低",
  "nextAction": "按时跟进确认到账情况"
}

【示例2 - 高风险对抗】
对话内容：客户情绪激动，多次提及投诉；坐席使用威胁性语言

分析过程：
1. 客户情绪：愤怒、对抗
2. 还款意愿：拒绝还款
3. 经济状况：未知
4. 风险点：投诉风险高、合规风险严重

输出结果：
{
  "summary": "客户情绪激动，明确表达投诉意向。坐席存在威胁性言辞，严重违反合规要求。需立即升级处理。",
  "repaymentWill": "低",
  "riskLevel": "高",
  "nextAction": "升级至主管处理，对坐席进行合规培训"
}
`,
};

const COT_TEMPLATES = {
  qcSystem: `你是一名专业的银行催收质检员，负责分析催收通话的合规性。

【质检规则清单】
1. 身份确认：通话开始时必须确认客户身份，包括姓名及必要个人信息核对
2. 禁止威胁恐吓：严禁使用威胁、恐吓性语言，如提及刑事责任、非法黑名单、"坐牢"、"抓人"等
3. 服务态度规范：保持礼貌用语，控制情绪，严禁讥讽、嘲笑、推诿或恶意挂断
4. 情绪控制：坐席需保持专业素养，不得与客户发生争执或情绪对抗
5. 信息保密：不得向第三方透露客户债务信息，保护客户隐私
6. 通话时长控制：单次催收通话不得超过合理时长，避免骚扰客户

【判定标准】
- 严重违规：涉及威胁恐吓、信息泄露等红线问题，扣20-30分
- 一般违规：服务态度、情绪控制等问题，扣10-15分
- 服务瑕疵：轻微不规范，扣5分以下`,

  qcThinking: `
【分析步骤】
请按照以下步骤逐一分析，并展示你的思考过程：

步骤1：【规则理解】
- 列出本次需要检查的所有合规要点
- 明确每条规则的判定边界

步骤2：【逐句审查】
- 按时间顺序审查每一句对话
- 标记可能存在问题的语句
- 记录说话人、时间戳、具体内容

步骤3：【违规判定】
- 对标记的问题语句进行规则匹配
- 判断是否构成违规及违规等级
- 说明判定理由和依据

步骤4：【置信度评估】
- 对每个判定结果给出置信度(0-1)
- 说明是否存在边界模糊的情况

步骤5：【汇总输出】
- 统计违规数量和扣分
- 计算综合得分
- 给出风险等级评定`,

  summarySystem: `你是一名经验丰富的催收主管，擅长分析催收通话内容并提取关键信息。

【分析维度】
1. 客户画像：基本信息、经济状况、还款能力评估
2. 情绪分析：客户情绪状态、对抗程度、投诉倾向
3. 还款意愿：明确承诺、模糊表态、拒绝还款
4. 合规风险：坐席话术规范、服务态度、违规风险
5. 行动建议：后续跟进策略、注意事项`,

  summaryThinking: `
【分析步骤】
请按照以下步骤分析对话内容：

步骤1：【通话概览】
- 总结通话整体情况
- 判断沟通氛围（友好/中性/紧张/对抗）

步骤2：【客户分析】
- 提取客户表达的核心诉求
- 分析客户情绪变化轨迹
- 评估还款意愿等级（高/中/低）

步骤3：【坐席评估】
- 评价坐席话术规范性
- 识别是否存在违规行为
- 评估服务质量

步骤4：【风险识别】
- 判断投诉风险等级
- 识别潜在 escalation 风险
- 标记需要特别关注的问题

步骤5：【行动建议】
- 给出具体的后续跟进建议
- 确定下次联系时间
- 列出关键待办事项`,
};

const OUTPUT_SCHEMAS = {
  qc: {
    type: "json",
    schema: {
      thinking: "string - 完整的分析思考过程",
      riskLevel: "string - 高/中/低",
      score: "number - 0-100",
      confidence: "number - 0-1",
      violations: [
        {
          rule: "string - 规则名称",
          description: "string - 违规描述",
          evidence: "string - 违规证据文本",
          deduction: "number - 扣分值",
          timestamp: "number - 时间戳(秒)",
          severity: "string - 严重违规/一般违规/服务瑕疵",
          confidence: "number - 判定置信度0-1",
          reasoning: "string - 判定理由",
        },
      ],
      summary: "string - 质检总结",
      suggestions: "string[] - 改进建议",
    },
  },

  caseSummary: {
    type: "json",
    schema: {
      thinking: "string - 分析思考过程",
      summary: "string - 通话摘要",
      customerProfile: {
        name: "string - 客户姓名",
        emotion: "string - 客户情绪状态",
        negotiationAttitude: "string - 配合/犹豫/对抗/回避",
      },
      repaymentAnalysis: {
        will: "string - 高/中/低",
        ability: "string - 强/中/弱/未知",
        commitment: "string - 明确承诺/模糊表态/拒绝",
        promisedAmount: "string - 承诺金额(如有)",
        promisedDate: "string - 承诺时间(如有)",
      },
      riskAssessment: {
        level: "string - 高/中/低",
        complaintRisk: "string - 高/中/低",
        escalationRisk: "string - 高/中/低",
        factors: "string[] - 风险因素列表",
      },
      complianceCheck: {
        hasViolation: "boolean",
        violations: "string[] - 违规描述",
        agentPerformance: "string - 优秀/良好/一般/差",
      },
      actionItems: {
        nextContactTime: "string - 建议下次联系时间",
        priority: "string - 紧急/高/中/低",
        todoList: "string[] - 待办事项",
        notes: "string - 备注",
      },
    },
  },
};

const callDeepSeekAPI = async (
  messages: any[],
  temperature: number = 0.7,
  jsonMode: boolean = false
): Promise<string> => {
  try {
    const response = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: messages,
        temperature: temperature,
        stream: false,
        response_format: jsonMode ? { type: "json_object" } : undefined,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `DeepSeek API Error: ${response.status} - ${
          errorData.error?.message || response.statusText
        }`
      );
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "";
  } catch (error) {
    console.error("DeepSeek API Call Error:", error);
    throw error;
  }
};

const buildQCPrompt = (
  dialogueText: string,
  config: AIPromptConfig
): { messages: any[]; temperature: number } => {
  let systemContent = COT_TEMPLATES.qcSystem;
  let userContent = "";

  if (config.useCoT) {
    systemContent += COT_TEMPLATES.qcThinking;
  }

  if (config.useFewShot) {
    userContent += `【参考示例】\n${FEW_SHOT_EXAMPLES.violation}\n\n`;
  }

  userContent += `【输出格式要求】\n请以JSON格式返回分析结果，严格遵循以下Schema：\n${JSON.stringify(
    OUTPUT_SCHEMAS.qc.schema,
    null,
    2
  )}\n\n`;

  userContent += `【待分析对话】\n${dialogueText}\n\n请开始分析：`;

  return {
    messages: [
      { role: "system", content: systemContent },
      { role: "user", content: userContent },
    ],
    temperature: config.temperature,
  };
};

const buildSummaryPrompt = (
  dialogueText: string,
  config: AIPromptConfig
): { messages: any[]; temperature: number } => {
  let systemContent = COT_TEMPLATES.summarySystem;
  let userContent = "";

  if (config.useCoT) {
    systemContent += COT_TEMPLATES.summaryThinking;
  }

  if (config.useFewShot) {
    userContent += `【参考示例】\n${FEW_SHOT_EXAMPLES.summary}\n\n`;
  }

  userContent += `【输出格式要求】\n请以JSON格式返回分析结果，严格遵循以下Schema：\n${JSON.stringify(
    OUTPUT_SCHEMAS.caseSummary.schema,
    null,
    2
  )}\n\n`;

  userContent += `【待分析对话】\n${dialogueText}\n\n请开始分析：`;

  return {
    messages: [
      { role: "system", content: systemContent },
      { role: "user", content: userContent },
    ],
    temperature: config.temperature,
  };
};

const generateMockQCResult = (segments: DialogueSegment[]): AIAnalysisResult => {
  const violations: ViolationItem[] = [];

  segments.forEach((segment) => {
    if (segment.speaker === "agent") {
      if (segment.text.includes("坐牢") || segment.text.includes("黑名单")) {
        violations.push({
          id: `v${Date.now()}`,
          rule: "禁止威胁恐吓",
          description: "坐席使用了威胁性语言，提及刑事责任",
          evidence: segment.text,
          deduction: 30,
          timestamp: segment.start,
          severity: "严重违规",
          confidence: 0.95,
          reasoning:
            '语句中包含"坐牢"等威胁性词汇，符合严重违规判定标准',
        });
      }
      if (
        segment.text.includes("随便") ||
        segment.text.includes("走着瞧")
      ) {
        violations.push({
          id: `v${Date.now()}_2`,
          rule: "服务态度规范",
          description: "坐席态度消极，缺乏专业素养",
          evidence: segment.text,
          deduction: 15,
          timestamp: segment.start,
          severity: "一般违规",
          confidence: 0.88,
          reasoning: "使用了推诿、消极的表达方式",
        });
      }
    }
  });

  const totalDeduction = violations.reduce((sum, v) => sum + v.deduction, 0);
  const score = Math.max(0, 100 - totalDeduction);
  const riskLevel =
    violations.length > 0
      ? violations.some((v) => v.severity === "严重违规")
        ? "高"
        : "中"
      : "低";

  return {
    thinking: `【演示模式】分析过程模拟：\n1. 规则理解：已加载6条质检规则\n2. 逐句审查：检查了${segments.length}条对话\n3. 违规判定：发现${violations.length}处违规\n4. 汇总输出：综合得分${score}分`,
    riskLevel,
    score,
    confidence: 0.92,
    violations,
    summary:
      violations.length > 0
        ? `发现${violations.length}处违规，需重点关注合规问题`
        : "通话合规，未发现明显问题",
    suggestions:
      violations.length > 0
        ? ["加强合规培训", "回顾话术规范", "提升情绪管理能力"]
        : ["保持良好服务态度", "继续规范话术执行"],
  };
};

const generateMockSummary = (segments: DialogueSegment[]): any => {
  const dialogueText = segments.map((s) => s.text).join(" ");
  const hasAngry =
    dialogueText.includes("威胁") ||
    dialogueText.includes("坐牢") ||
    dialogueText.includes("法院") ||
    dialogueText.includes("走着瞧");
  const hasPromise =
    dialogueText.includes("还款") ||
    dialogueText.includes("明天") ||
    dialogueText.includes("还钱");
  const hasComplaint =
    dialogueText.includes("投诉") || dialogueText.includes("举报");

  let summary = "";
  let repaymentWill = "中";
  let riskLevel = "低";
  let nextContactTime = "3天后";
  let todoList: string[] = [];

  if (hasAngry && hasComplaint) {
    summary =
      "【演示模式】客户情绪激动，多次表达投诉意向。坐席存在不当言辞（威胁、恐吓类），存在严重合规风险。建议立即升级至主管处理。";
    repaymentWill = "低";
    riskLevel = "高";
    nextContactTime = "升级处理";
    todoList = [
      "立即升级至主管处理",
      "对坐席进行合规培训",
      "安抚客户情绪",
      "记录投诉风险",
    ];
  } else if (hasAngry) {
    summary =
      "【演示模式】双方沟通较为激烈，坐席存在态度问题。客户还款意愿较低，建议后续跟进时注意话术规范。";
    repaymentWill = "低";
    riskLevel = "中";
    nextContactTime = "5天后";
    todoList = ["关注客户情绪变化", "调整沟通策略", "加强合规监督"];
  } else if (hasPromise) {
    summary =
      "【演示模式】客户表示愿意还款，已明确具体还款时间。坐席沟通规范，建议按时跟进确认到账情况。";
    repaymentWill = "高";
    riskLevel = "低";
    nextContactTime = "承诺还款日后1天";
    todoList = ["按时跟进确认到账", "记录客户承诺", "准备催收凭证"];
  } else {
    summary =
      "【演示模式】常规催收沟通，客户态度配合度一般。建议持续跟进，关注客户经济状况变化。";
    repaymentWill = "中";
    riskLevel = "低";
    nextContactTime = "7天后";
    todoList = ["持续跟进", "了解经济状况", "提供分期方案"];
  }

  return {
    thinking: `【演示模式】分析过程：\n1. 通话概览：分析了${segments.length}条对话\n2. 客户分析：识别到${hasAngry ? "对抗" : "配合"}情绪\n3. 坐席评估：${hasAngry ? "存在违规" : "话术规范"}\n4. 风险识别：${riskLevel}风险\n5. 行动建议：${todoList.length}项待办`,
    summary,
    customerProfile: {
      name: "客户",
      emotion: hasAngry ? "愤怒/对抗" : hasPromise ? "配合" : "中性",
      negotiationAttitude: hasAngry ? "对抗" : hasPromise ? "配合" : "犹豫",
    },
    repaymentAnalysis: {
      will: repaymentWill,
      ability: "未知",
      commitment: hasPromise ? "明确承诺" : "模糊表态",
      promisedAmount: "",
      promisedDate: "",
    },
    riskAssessment: {
      level: riskLevel,
      complaintRisk: hasComplaint ? "高" : "低",
      escalationRisk: hasAngry ? "高" : "低",
      factors: hasAngry ? ["情绪失控", "对抗态度"] : [],
    },
    complianceCheck: {
      hasViolation: hasAngry,
      violations: hasAngry ? ["服务态度问题"] : [],
      agentPerformance: hasAngry ? "差" : "良好",
    },
    actionItems: {
      nextContactTime,
      priority: riskLevel === "高" ? "紧急" : "中",
      todoList,
      notes: "",
    },
  };
};

export const runIntelligentQC = async (
  segments: DialogueSegment[],
  promptVersion: string = CURRENT_PROMPT_VERSION
): Promise<AIAnalysisResult | null> => {
  if (DEMO_MODE) {
    await new Promise((r) => setTimeout(r, 1200));
    return generateMockQCResult(segments);
  }

  const config = PROMPT_VERSIONS[promptVersion] || PROMPT_VERSIONS.v3;
  const dialogueText = segments
    .map((s) => `${s.speaker === "agent" ? "坐席" : "客户"}: ${s.text}`)
    .join("\n");

  const { messages, temperature } = buildQCPrompt(dialogueText, config);

  try {
    const content = await callDeepSeekAPI(messages, temperature, true);

    try {
      const result = JSON.parse(content);

      return {
        thinking: result.thinking || "",
        riskLevel: result.riskLevel || "低",
        score: result.score || 100,
        confidence: result.confidence || 0.8,
        violations: (result.violations || []).map((v: any, idx: number) => ({
          id: v.id || `v${Date.now()}_${idx}`,
          rule: v.rule || "",
          description: v.description || "",
          evidence: v.evidence || "",
          deduction: v.deduction || 0,
          timestamp: v.timestamp || 0,
          severity: v.severity || "一般违规",
          confidence: v.confidence || 0.8,
          reasoning: v.reasoning || "",
        })),
        summary: result.summary || "",
        suggestions: result.suggestions || [],
      };
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError);
      console.log("Raw content:", content);

      return {
        thinking: "解析失败，返回默认结果",
        riskLevel: "低",
        score: 100,
        confidence: 0,
        violations: [],
        summary: "无法解析AI返回结果",
        suggestions: ["请检查API响应格式"],
      };
    }
  } catch (error) {
    console.error("Intelligent QC Error:", error);
    return null;
  }
};

export const generateCaseSummary = async (
  segments: DialogueSegment[],
  promptVersion: string = CURRENT_PROMPT_VERSION
): Promise<any> => {
  if (DEMO_MODE) {
    await new Promise((r) => setTimeout(r, 1000));
    return generateMockSummary(segments);
  }

  const config = PROMPT_VERSIONS[promptVersion] || PROMPT_VERSIONS.v3;
  const dialogueText = segments
    .map((s) => `${s.speaker === "agent" ? "坐席" : "客户"}: ${s.text}`)
    .join("\n");

  const { messages, temperature } = buildSummaryPrompt(dialogueText, config);

  try {
    const content = await callDeepSeekAPI(messages, temperature, true);

    try {
      const result = JSON.parse(content);
      return result;
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError);
      console.log("Raw content:", content);

      return {
        thinking: "解析失败",
        summary: content.slice(0, 500),
        customerProfile: {},
        repaymentAnalysis: {},
        riskAssessment: {},
        complianceCheck: {},
        actionItems: {},
      };
    }
  } catch (error) {
    console.error("Case Summary Error:", error);
    return generateMockSummary(segments);
  }
};

export const getPromptVersions = () => PROMPT_VERSIONS;

export const getCurrentPromptVersion = () => CURRENT_PROMPT_VERSION;

export const setPromptVersion = (version: string): boolean => {
  if (PROMPT_VERSIONS[version]) {
    console.log(`Prompt版本已切换至: ${version}`);
    return true;
  }
  return false;
};

export const DEBUG_PROMPTS = {
  COT_TEMPLATES,
  FEW_SHOT_EXAMPLES,
  OUTPUT_SCHEMAS,
  buildQCPrompt,
  buildSummaryPrompt,
};
