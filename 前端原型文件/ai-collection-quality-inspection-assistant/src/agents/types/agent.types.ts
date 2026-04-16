// Agent相关类型定义

export type AgentStatus = 'idle' | 'running' | 'paused' | 'error' | 'stopped' | 'stopping';

export type AgentCapability = 
  | 'quality-control' 
  | 'learning' 
  | 'coordination' 
  | 'dialogue-analysis' 
  | 'risk-assessment';

export interface AgentInfo {
  id: string;
  name: string;
  type: string;
  capabilities: AgentCapability[];
  status: AgentStatus;
  createdAt: Date;
  lastActive: Date;
}

export interface AgentMessage {
  id: string;
  sender: string;
  receiver: string | string[];
  type: string;
  payload: any;
  timestamp: Date;
  priority?: number;
}

export interface AgentResponse {
  messageId: string;
  sender: string;
  success: boolean;
  data?: any;
  error?: string;
  timestamp: Date;
}

export interface BaseAgentConfig {
  id: string;
  name: string;
  capabilities: AgentCapability[];
  maxRetries?: number;
  timeout?: number;
}

export interface DecisionContext {
  caseData: any;
  userData: any;
  systemState: any;
  history?: any[];
}

export interface DecisionResult {
  decision: string;
  confidence: number;
  reasoning: string;
  alternatives?: string[];
  metadata?: Record<string, any>;
}

export interface AgentEvent {
  type: string;
  agentId: string;
  data: any;
  timestamp: Date;
}

export interface PerformanceMetrics {
  responseTime: number;
  accuracy: number;
  errorRate: number;
  throughput: number;
  uptime: number;
}