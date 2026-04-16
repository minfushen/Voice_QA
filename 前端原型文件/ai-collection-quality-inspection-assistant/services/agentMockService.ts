/**
 * Agent Mock Service - 纯前端演示用 Agent 模拟服务
 * 
 * 功能：
 * 1. 模拟多 Agent 协作流程
 * 2. 生成带 Agent 信息的 Mock 分析结果
 * 3. 提供 Agent 状态管理
 * 
 * 说明：此服务仅用于前端演示，无后端依赖
 */

import { AIAnalysisResult, ViolationItem, DialogueSegment } from '../types';

// Agent 定义
export interface MockAgent {
  id: string;
  name: string;
  role: string;
  icon: string;
  color: string;
}

// Agent 状态
export type AgentStatus = 'idle' | 'running' | 'completed' | 'error';

export interface AgentState {
  agent: MockAgent;
  status: AgentStatus;
  progress: number;
  message: string;
  result?: any;
}

// 预设 Agent 列表
export const MOCK_AGENTS: MockAgent[] = [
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

// 延迟函数
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * 模拟 Agent 协作分析流程
 * 
 * @param segments 对话片段
 * @param onStatusUpdate 状态更新回调
 * @returns 分析结果
 */
export const mockAgentCollaboration = async (
  segments: DialogueSegment[],
  onStatusUpdate?: (states: AgentState[]) => void
): Promise<AIAnalysisResult> => {
  // 初始化所有 Agent 状态
  const agentStates: AgentState[] = MOCK_AGENTS.map(agent => ({
    agent,
    status: 'idle',
    progress: 0,
    message: '等待任务...'
  }));

  // 更新状态辅助函数
  const updateAgentStatus = (
    agentId: string,
    status: AgentStatus,
    progress: number,
    message: string,
    result?: any
  ) => {
    const index = agentStates.findIndex(s => s.agent.id === agentId);
    if (index !== -1) {
      agentStates[index] = {
        ...agentStates[index],
        status,
        progress,
        message,
        result
      };
      onStatusUpdate?.([...agentStates]);
    }
  };

  // Step 1: 协调Agent 启动
  updateAgentStatus('coord-agent', 'running', 10, '正在创建分析任务...');
  await delay(400);
  updateAgentStatus('coord-agent', 'running', 30, '分配任务给专项Agent...');
  await delay(300);

  // Step 2: 质检Agent 分析
  updateAgentStatus('qc-agent', 'running', 0, '开始分析对话内容...');
  await delay(500);
  updateAgentStatus('qc-agent', 'running', 30, '提取对话特征...');
  await delay(400);
  updateAgentStatus('qc-agent', 'running', 60, '检测违规项...');
  
  // 生成质检结果
  const qcResult = generateMockQCResult(segments);
  updateAgentStatus('qc-agent', 'completed', 100, `发现 ${qcResult.violations.length} 处违规`, qcResult);
  await delay(200);

  // Step 3: 风险Agent 评估
  updateAgentStatus('risk-agent', 'running', 0, '评估投诉风险...');
  await delay(400);
  updateAgentStatus('risk-agent', 'running', 50, '分析情绪指标...');
  await delay(400);
  
  const riskResult = generateMockRiskResult(segments, qcResult);
  updateAgentStatus('risk-agent', 'completed', 100, `风险等级: ${riskResult.level}`, riskResult);
  await delay(200);

  // Step 4: 学习Agent 优化建议
  updateAgentStatus('learn-agent', 'running', 0, '匹配历史案例...');
  await delay(400);
  updateAgentStatus('learn-agent', 'running', 50, '生成改进建议...');
  await delay(400);
  
  const learnResult = generateMockLearnResult(qcResult);
  updateAgentStatus('learn-agent', 'running', 60, '生成客户画像标签...');
  await delay(300);
  
  // 生成客户画像
  const customerProfile = generateCustomerProfile(segments, qcResult);
  updateAgentStatus('learn-agent', 'completed', 100, `生成 ${learnResult.suggestions.length} 条建议`, learnResult);
  await delay(200);

  // Step 5: 协调Agent 汇总
  updateAgentStatus('coord-agent', 'running', 60, '汇总各Agent分析结果...');
  await delay(400);
  updateAgentStatus('coord-agent', 'running', 90, '生成最终报告...');
  await delay(300);
  updateAgentStatus('coord-agent', 'completed', 100, '分析完成');

  // 返回完整结果（包含客户画像）
  return {
    ...qcResult,
    riskLevel: riskResult.level,
    suggestions: learnResult.suggestions,
    customerProfile,
    agentMetadata: {
      coordination: '多Agent协作完成',
      agents: MOCK_AGENTS.map(a => a.name),
      timestamp: new Date().toISOString()
    }
  } as AIAnalysisResult;
};

/**
 * 生成 Mock 质检结果
 */
const generateMockQCResult = (segments: DialogueSegment[]): any => {
  const violations: ViolationItem[] = [];
  const thinkingSteps: string[] = [];

  thinkingSteps.push('步骤1：【规则理解】已加载6条质检规则，包括服务态度、合规话术、威胁恐吓等');
  thinkingSteps.push(`步骤2：【逐句审查】开始检查 ${segments.length} 条对话记录`);

  segments.forEach((segment, index) => {
    if (segment.speaker === 'agent') {
      // 检测威胁恐吓
      if (segment.text.includes('坐牢') || segment.text.includes('黑名单') || segment.text.includes('法院') || segment.text.includes('起诉')) {
        violations.push({
          id: `v${Date.now()}_${index}`,
          rule: '禁止威胁恐吓',
          description: '坐席使用了威胁性语言，提及法律责任',
          evidence: segment.text,
          deduction: 30,
          timestamp: segment.start,
          severity: '严重违规',
          confidence: 0.95,
          reasoning: '语句中包含"坐牢"、"法院"、"起诉"等威胁性词汇，违反《催收业务合规规范》第3.2条',
          agentSource: '质检Agent'
        });
        thinkingSteps.push(`步骤2.${index + 1}：发现严重违规 - "${segment.text.substring(0, 20)}..."`);
      }
      
      // 检测服务态度
      if (segment.text.includes('随便') || segment.text.includes('走着瞧') || segment.text.includes('爱咋咋地')) {
        violations.push({
          id: `v${Date.now()}_2_${index}`,
          rule: '服务态度规范',
          description: '坐席态度消极，缺乏专业素养',
          evidence: segment.text,
          deduction: 15,
          timestamp: segment.start,
          severity: '一般违规',
          confidence: 0.88,
          reasoning: '使用了推诿、消极的表达方式，不符合专业服务标准',
          agentSource: '质检Agent'
        });
        thinkingSteps.push(`步骤2.${index + 1}：发现服务态度问题 - "${segment.text.substring(0, 20)}..."`);
      }

      // 检测情绪失控
      if (segment.emotion === 'angry' && segment.text.length > 15) {
        violations.push({
          id: `v${Date.now()}_3_${index}`,
          rule: '情绪管理规范',
          description: '坐席情绪失控，语气激动',
          evidence: segment.text,
          deduction: 10,
          timestamp: segment.start,
          severity: '服务瑕疵',
          confidence: 0.82,
          reasoning: '检测到愤怒情绪，且语句较长，可能存在情绪失控',
          agentSource: '质检Agent'
        });
      }
    }
  });

  const totalDeduction = violations.reduce((sum, v) => sum + v.deduction, 0);
  const score = Math.max(0, 100 - totalDeduction);
  const riskLevel = violations.length > 0
    ? violations.some((v) => v.severity === '严重违规') ? '高' : '中'
    : '低';

  thinkingSteps.push(`步骤3：【违规判定】共发现 ${violations.length} 处违规，扣分 ${totalDeduction} 分`);
  thinkingSteps.push(`步骤4：【置信度评估】整体置信度 92%，主要违规项置信度 > 85%`);
  thinkingSteps.push(`步骤5：【汇总输出】综合得分 ${score} 分，风险等级 ${riskLevel}`);

  return {
    thinking: thinkingSteps.join('\n\n'),
    riskLevel,
    score,
    confidence: 0.92,
    violations,
    summary: violations.length > 0
      ? `【AI分析】发现 ${violations.length} 处违规，包括${violations.filter(v => v.severity === '严重违规').length}项严重违规。建议加强合规培训，重点关注威胁性话术。`
      : '【AI分析】通话合规，未发现明显违规。坐席服务态度良好，话术规范。',
    suggestions: violations.length > 0
      ? ['加强合规培训，重点学习《催收业务合规规范》', '回顾标准话术，避免使用威胁性语言', '提升情绪管理能力，保持专业态度']
      : ['保持良好服务态度', '继续规范话术执行', '可作为优秀案例分享']
  };
};

/**
 * 生成 Mock 风险评估结果
 */
const generateMockRiskResult = (segments: DialogueSegment[], qcResult: any): any => {
  const customerSegments = segments.filter(s => s.speaker === 'customer');
  const angryCount = customerSegments.filter(s => s.emotion === 'angry').length;
  const complaintKeywords = ['投诉', '举报', '媒体', '曝光', '银保监会'];
  const hasComplaintIntent = customerSegments.some(s => 
    complaintKeywords.some(kw => s.text.includes(kw))
  );

  let level = '低';
  let score = 20;
  const factors: string[] = [];

  if (hasComplaintIntent) {
    level = '高';
    score = 85;
    factors.push('客户明确提及投诉');
  } else if (angryCount >= 3) {
    level = '高';
    score = 75;
    factors.push('客户多次情绪激动');
  } else if (angryCount >= 1) {
    level = '中';
    score = 45;
    factors.push('客户出现愤怒情绪');
  }

  if (qcResult.violations.some((v: any) => v.severity === '严重违规')) {
    score += 15;
    factors.push('坐席存在严重违规');
  }

  return {
    level: score > 60 ? '高' : score > 30 ? '中' : '低',
    score: Math.min(100, score),
    factors,
    recommendation: score > 60 
      ? '建议立即升级处理，由资深专员跟进'
      : score > 30 
        ? '建议关注后续通话，做好服务补救'
        : '正常跟进即可'
  };
};

/**
 * 生成 Mock 学习建议
 */
const generateMockLearnResult = (qcResult: any): any => {
  const suggestions: string[] = [];
  
  if (qcResult.violations.some((v: any) => v.rule === '禁止威胁恐吓')) {
    suggestions.push('【话术培训】加强合规话术培训，重点强调禁止威胁性语言（如"坐牢"、"黑名单"等）');
    suggestions.push('【案例学习】学习优秀案例：如何在坚持原则的同时保持专业态度');
  }
  
  if (qcResult.violations.some((v: any) => v.rule === '服务态度规范')) {
    suggestions.push('【情绪管理】学习情绪管理技巧，面对客户质疑时保持冷静');
    suggestions.push('【沟通技巧】培训积极倾听和共情表达技巧');
  }

  if (qcResult.violations.length === 0) {
    suggestions.push('【优秀实践】本次通话可作为优秀案例，分享话术技巧');
    suggestions.push('【持续保持】继续保持专业服务态度和合规话术');
  }

  return {
    suggestions,
    similarCases: 3,
    improvement: qcResult.violations.length > 0 ? '需重点关注' : '表现优秀'
  };
};

/**
 * 生成客户画像标签 - 基于对话内容分析
 */
const generateCustomerProfile = (segments: DialogueSegment[], qcResult: any): any => {
  const customerSegments = segments.filter(s => s.speaker === 'customer');
  const agentSegments = segments.filter(s => s.speaker === 'agent');
  
  // 分析还款意愿
  let repaymentWill = '中';
  const hasRepaymentPromise = customerSegments.some(s => 
    s.text.includes('还') && (s.text.includes('明天') || s.text.includes('后天') || s.text.includes('发工资'))
  );
  const hasRefusal = customerSegments.some(s => 
    s.text.includes('没钱') || s.text.includes('还不了') || s.text.includes('爱咋咋地')
  );
  if (hasRepaymentPromise) repaymentWill = '高';
  else if (hasRefusal) repaymentWill = '低';
  
  // 分析经济状况
  let economicStatus = '一般';
  const hasEconomicDifficulty = customerSegments.some(s => 
    s.text.includes('失业') || s.text.includes('困难') || s.text.includes('没钱') || 
    s.text.includes('生意失败') || s.text.includes('裁员')
  );
  const hasStableIncome = customerSegments.some(s => 
    s.text.includes('发工资') || s.text.includes('工资')
  );
  if (hasEconomicDifficulty) economicStatus = '困难';
  else if (hasStableIncome) economicStatus = '稳定';
  
  // 分析协商态度
  let negotiationAttitude = '犹豫';
  const isCooperative = customerSegments.some(s => 
    s.text.includes('谢谢') || s.text.includes('好的') || s.text.includes('配合') ||
    (s.text.includes('还') && s.emotion === 'neutral')
  );
  const isConfrontational = customerSegments.some(s => 
    s.text.includes('投诉') || s.text.includes('威胁') || s.emotion === 'angry'
  );
  const isAvoidant = customerSegments.some(s => 
    s.text.includes('不方便') || s.text.includes('在忙')
  );
  if (isCooperative) negotiationAttitude = '配合';
  else if (isConfrontational) negotiationAttitude = '对抗';
  else if (isAvoidant) negotiationAttitude = '回避';
  
  // 分析投诉倾向
  let complaintRisk = '低';
  const hasComplaintIntent = customerSegments.some(s => 
    s.text.includes('投诉') || s.text.includes('银监会') || s.text.includes('举报')
  );
  const isAngry = customerSegments.filter(s => s.emotion === 'angry').length >= 2;
  if (hasComplaintIntent) complaintRisk = '高';
  else if (isAngry) complaintRisk = '中';
  
  // 分析是否拒绝还款
  const isRefuseRepayment = customerSegments.some(s => 
    s.text.includes('爱咋咋地') || s.text.includes('不还') || s.text.includes('随便你')
  );
  
  // 生成待办事项
  let todoItems = '按时跟进还款进度';
  if (qcResult.violations.some((v: any) => v.severity === '严重违规')) {
    todoItems = '坐席存在严重违规，建议升级至主管处理';
  } else if (complaintRisk === '高') {
    todoItems = '客户投诉风险高，需重点关注并安抚';
  } else if (repaymentWill === '高') {
    todoItems = '客户承诺还款，按时跟进确认到账';
  } else if (repaymentWill === '低') {
    todoItems = '客户还款意愿低，需持续跟进';
  }
  
  // 生成下次联系时间
  let nextContactTime = '2026-02-08 10:00';
  if (repaymentWill === '高') {
    nextContactTime = '2026-02-07 18:00'; // 客户承诺还款后第二天跟进
  } else if (complaintRisk === '高') {
    nextContactTime = '2026-02-07 14:00'; // 高风险客户尽快跟进
  }
  
  return {
    repaymentWill,
    economicStatus,
    negotiationAttitude,
    complaintRisk,
    isRefuseRepayment,
    todoItems,
    nextContactTime,
    status: 'AI分析已完成'
  };
};

/**
 * 快速模拟 - 用于演示时快速展示结果
 */
export const quickMockAnalysis = (segments: DialogueSegment[]): AIAnalysisResult => {
  return generateMockQCResult(segments) as AIAnalysisResult;
};

export default {
  MOCK_AGENTS,
  mockAgentCollaboration,
  quickMockAnalysis
};
