
export type Speaker = 'agent' | 'customer';

export type Emotion = 'neutral' | 'annoyed' | 'angry' | 'happy' | 'sad' | 'anxious';

export type RiskLevel = '高' | '中' | '低';
export type RepaymentWill = '低' | '中' | '高';
export type NegotiationAttitude = '配合' | '犹豫' | '对抗' | '回避';
export type CaseStatus = '待处理' | '处理中' | '已完成' | '已归档';
export type UserRole = 'admin' | 'supervisor' | 'agent';
export type UserStatus = 'active' | 'inactive' | 'suspended';

export interface DialogueSegment {
  id: string;
  start: number;
  end: number;
  speaker: Speaker;
  text: string;
  emotion: Emotion;
}

export interface QCItem {
  id: string;
  rule: string;
  description: string;
  evidence: string;
  deduction: number;
  timestamp: number;
  severity: '严重违规' | '一般违规' | '服务瑕疵';
}

export interface CaseData {
  id: string;
  caseNo: string;
  name: string;
  phone: string;
  idCard: string;
  duration: string;
  durationSeconds: number;
  type: 'AI识别' | '人工导入';
  audioSrc: string;
  segments: DialogueSegment[];
  summary?: string;
  riskLevel: RiskLevel;
  totalScore: number;
  violations: QCItem[];
  repaymentWill: RepaymentWill;
  economicStatus: string;
  complaintRisk: RiskLevel;
  negotiationAttitude: NegotiationAttitude;
  status: CaseStatus;
  agentName: string;
  agentId: string;
  callTime: string;
  callDate: string;
  overdueAmount: number;
  overdueDays: number;
  nextContactTime: string;
  todoItems: string;
  isRefuseRepayment: boolean;
  tags: string[];
}

export interface QCConfig {
  id: string;
  code: string;
  name: string;
  desc: string;
  deduction: number;
  keywords: string[];
  severity: '严重违规' | '一般违规' | '服务瑕疵';
  isActive: boolean;
  linkedTags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export type AppealStatus = 'pending' | 'approved' | 'rejected';

export interface AppealItem {
  id: string;
  caseId: string;
  caseNo: string;
  ruleName: string;
  agentName: string;
  agentId: string;
  score: number;
  evidence: string;
  submitTime: string;
  status: AppealStatus;
  appealReason?: string;
  audioSrc: string;
  duration: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewComment?: string;
  customerName: string;
}

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  department: string;
  joinDate: string;
  lastLogin: string;
  totalCases: number;
  complianceRate: number;
  avatar?: string;
}

export interface DashboardStats {
  totalCases: number;
  totalCasesTrend: string;
  complianceRate: number;
  complianceRateTrend: string;
  highRiskCases: number;
  highRiskCasesTrend: string;
  avgDuration: string;
  avgDurationTrend: string;
  pendingAppeals: number;
  todayCases: number;
  weekCases: number;
  monthCases: number;
}

export interface ChartData {
  name: string;
  value: number;
  score?: number;
  date?: string;
}

export interface TrendData {
  date: string;
  score: number;
  cases: number;
  violations: number;
}

export interface AgentPerformance {
  agentId: string;
  agentName: string;
  totalCases: number;
  avgScore: number;
  complianceRate: number;
  violationCount: number;
  rank: number;
}

export interface AIPromptConfig {
  version: string;
  name: string;
  description: string;
  temperature: number;
  useCoT: boolean;
  useFewShot: boolean;
}

export interface ViolationItem extends QCItem {
  confidence: number;
  reasoning: string;
  agentSource?: string;
}

export interface AIAnalysisResult {
  thinking: string;
  riskLevel: RiskLevel;
  score: number;
  confidence: number;
  violations: ViolationItem[];
  summary: string;
  suggestions: string[];
  customerProfile?: {
    repaymentWill: string;
    economicStatus: string;
    negotiationAttitude: string;
    complaintRisk: string;
    isRefuseRepayment: boolean;
    todoItems: string;
    nextContactTime: string;
    status: string;
  };
}

export interface CustomerProfile {
  name: string;
  emotion: string;
  negotiationAttitude: NegotiationAttitude;
}

export interface RepaymentAnalysis {
  will: RepaymentWill;
  ability: string;
  commitment: string;
  promisedAmount: string;
  promisedDate: string;
}

export interface RiskAssessment {
  level: RiskLevel;
  complaintRisk: RiskLevel;
  escalationRisk: RiskLevel;
  factors: string[];
}

export interface ComplianceCheck {
  hasViolation: boolean;
  violations: string[];
  agentPerformance: string;
}

export interface ActionItems {
  nextContactTime: string;
  priority: string;
  todoList: string[];
  notes: string;
}

export interface AICaseSummary {
  thinking: string;
  summary: string;
  customerProfile: CustomerProfile;
  repaymentAnalysis: RepaymentAnalysis;
  riskAssessment: RiskAssessment;
  complianceCheck: ComplianceCheck;
  actionItems: ActionItems;
}
