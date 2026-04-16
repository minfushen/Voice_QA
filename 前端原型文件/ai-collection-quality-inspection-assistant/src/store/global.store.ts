import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AgentInfo, PerformanceMetrics } from '../agents/types/agent.types';

// Store动作接口定义
interface StoreActions {
  // Agent管理动作
  setRegistryReady: (ready: boolean) => void;
  updateAgentStatus: (agentId: string, status: any) => void;
  setActiveAgents: (agents: AgentInfo[]) => void;
  
  // 质量控制动作
  addAnalysisResult: (caseId: string, result: any) => void;
  updateRuleConfidence: (ruleId: string, confidence: number) => void;
  addDecisionHistory: (decision: any) => void;
  
  // 学习系统动作
  addFeedback: (feedback: any) => void;
  updateModelWeights: (weights: Record<string, number>) => void;
  addImprovementSuggestion: (suggestion: any) => void;
  
  // 系统监控动作
  updateHealthStatus: (status: any) => void;
  updatePerformanceMetrics: (metrics: Partial<PerformanceMetrics>) => void;
  addAuditLog: (log: any) => void;
  
  // 重置动作
  resetState: () => void;
}

// 全局状态接口定义
interface GlobalState {
  // Agent管理状态
  agents: {
    activeAgents: AgentInfo[];
    agentStatus: Record<string, any>;
    registryReady: boolean;
  };
  
  // 质量控制状态
  qualityControl: {
    analysisResults: Record<string, any>;
    ruleConfidence: Record<string, number>;
    decisionHistory: any[];
  };
  
  // 学习系统状态
  learning: {
    feedbackData: any[];
    modelWeights: Record<string, number>;
    improvementSuggestions: any[];
  };
  
  // 系统监控状态
  system: {
    healthStatus: any;
    performanceMetrics: PerformanceMetrics;
    auditLogs: any[];
  };
  
  // Store动作
  actions: StoreActions;
}

// Zustand Store定义
export const useGlobalStore = create<GlobalState>()(
  persist(
    (set, get) => ({
      // Agent管理初始状态
      agents: {
        activeAgents: [],
        agentStatus: {},
        registryReady: false
      },
      
      // 质量控制初始状态
      qualityControl: {
        analysisResults: {},
        ruleConfidence: {},
        decisionHistory: []
      },
      
      // 学习系统初始状态
      learning: {
        feedbackData: [],
        modelWeights: {},
        improvementSuggestions: []
      },
      
      // 系统监控初始状态
      system: {
        healthStatus: {
          overall: 'healthy',
          components: {}
        },
        performanceMetrics: {
          responseTime: 0,
          accuracy: 0,
          errorRate: 0,
          throughput: 0,
          uptime: 0
        },
        auditLogs: []
      },

      // Actions
      actions: {
        // Agent管理动作
        setRegistryReady: (ready: boolean) => set(state => ({
          agents: { ...state.agents, registryReady: ready }
        })),

        updateAgentStatus: (agentId: string, status: any) => set(state => ({
          agents: {
            ...state.agents,
            agentStatus: {
              ...state.agents.agentStatus,
              [agentId]: status
            }
          }
        })),

        setActiveAgents: (agents: AgentInfo[]) => set(state => ({
          agents: { ...state.agents, activeAgents: agents }
        })),

        // 质量控制动作
        addAnalysisResult: (caseId: string, result: any) => set(state => ({
          qualityControl: {
            ...state.qualityControl,
            analysisResults: {
              ...state.qualityControl.analysisResults,
              [caseId]: result
            }
          }
        })),

        updateRuleConfidence: (ruleId: string, confidence: number) => set(state => ({
          qualityControl: {
            ...state.qualityControl,
            ruleConfidence: {
              ...state.qualityControl.ruleConfidence,
              [ruleId]: confidence
            }
          }
        })),

        addDecisionHistory: (decision: any) => set(state => ({
          qualityControl: {
            ...state.qualityControl,
            decisionHistory: [...state.qualityControl.decisionHistory, decision]
          }
        })),

        // 学习系统动作
        addFeedback: (feedback: any) => set(state => ({
          learning: {
            ...state.learning,
            feedbackData: [...state.learning.feedbackData, feedback]
          }
        })),

        updateModelWeights: (weights: Record<string, number>) => set(state => ({
          learning: {
            ...state.learning,
            modelWeights: { ...state.learning.modelWeights, ...weights }
          }
        })),

        addImprovementSuggestion: (suggestion: any) => set(state => ({
          learning: {
            ...state.learning,
            improvementSuggestions: [...state.learning.improvementSuggestions, suggestion]
          }
        })),

        // 系统监控动作
        updateHealthStatus: (status: any) => set(state => ({
          system: {
            ...state.system,
            healthStatus: status
          }
        })),

        updatePerformanceMetrics: (metrics: Partial<PerformanceMetrics>) => set(state => ({
          system: {
            ...state.system,
            performanceMetrics: {
              ...state.system.performanceMetrics,
              ...metrics
            }
          }
        })),

        addAuditLog: (log: any) => set(state => ({
          system: {
            ...state.system,
            auditLogs: [...state.system.auditLogs, log]
          }
        })),

        // 重置状态
        resetState: () => set({
          agents: {
            activeAgents: [],
            agentStatus: {},
            registryReady: false
          },
          qualityControl: {
            analysisResults: {},
            ruleConfidence: {},
            decisionHistory: []
          },
          learning: {
            feedbackData: [],
            modelWeights: {},
            improvementSuggestions: []
          },
          system: {
            healthStatus: {
              overall: 'healthy',
              components: {}
            },
            performanceMetrics: {
              responseTime: 0,
              accuracy: 0,
              errorRate: 0,
              throughput: 0,
              uptime: 0
            },
            auditLogs: []
          }
        })
      }
    }),
    {
      name: 'ai-qc-agent-storage', // localStorage key
      partialize: (state) => ({
        // 只持久化需要的部分状态
        learning: state.learning,
        qualityControl: {
          ruleConfidence: state.qualityControl.ruleConfidence
        },
        system: {
          performanceMetrics: state.system.performanceMetrics
        }
      })
    }
  )
);

// 导出hooks便于使用
export const useAgentState = () => useGlobalStore(state => state.agents);
export const useQualityControlState = () => useGlobalStore(state => state.qualityControl);
export const useLearningState = () => useGlobalStore(state => state.learning);
export const useSystemState = () => useGlobalStore(state => state.system);
export const useStoreActions = () => useGlobalStore(state => state.actions);