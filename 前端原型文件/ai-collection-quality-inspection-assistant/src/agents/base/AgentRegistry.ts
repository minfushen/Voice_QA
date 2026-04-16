import { BaseAgent } from './BaseAgent';
import { MessageBus } from './MessageBus';
import { AgentInfo, AgentStatus } from '../types/agent.types';

/**
 * Agent注册和管理器
 * 负责Agent的生命周期管理和协调
 */
export class AgentRegistry {
  private agents: Map<string, BaseAgent> = new Map();
  private messageBus: MessageBus;
  private isInitialized: boolean = false;

  constructor() {
    this.messageBus = new MessageBus();
  }

  /**
   * 初始化Agent注册表
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.warn('[AgentRegistry] Already initialized');
      return;
    }

    try {
      console.log('[AgentRegistry] Initializing...');
      
      // 初始化消息总线
      // 这里可以添加更多初始化逻辑
      
      this.isInitialized = true;
      console.log('[AgentRegistry] Initialized successfully');
    } catch (error) {
      console.error('[AgentRegistry] Initialization failed:', error);
      throw error;
    }
  }

  /**
   * 注册一个新的Agent
   */
  async registerAgent(agent: BaseAgent): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('AgentRegistry not initialized');
    }

    const agentId = agent.getInfo().id;
    
    if (this.agents.has(agentId)) {
      console.warn(`[AgentRegistry] Agent ${agentId} already registered`);
      return;
    }

    try {
      // 初始化Agent
      await agent.initialize();
      
      // 注册到内部映射
      this.agents.set(agentId, agent);
      
      console.log(`[AgentRegistry] Agent ${agentId} registered successfully`);
    } catch (error) {
      console.error(`[AgentRegistry] Failed to register agent ${agentId}:`, error);
      throw error;
    }
  }

  /**
   * 注销Agent
   */
  async unregisterAgent(agentId: string): Promise<void> {
    const agent = this.agents.get(agentId);
    if (!agent) {
      console.warn(`[AgentRegistry] Agent ${agentId} not found`);
      return;
    }

    try {
      await agent.shutdown();
      this.agents.delete(agentId);
      console.log(`[AgentRegistry] Agent ${agentId} unregistered successfully`);
    } catch (error) {
      console.error(`[AgentRegistry] Failed to unregister agent ${agentId}:`, error);
      throw error;
    }
  }

  /**
   * 获取Agent实例
   */
  getAgent<T extends BaseAgent>(agentId: string): T | undefined {
    return this.agents.get(agentId) as T | undefined;
  }

  /**
   * 获取所有注册的Agent信息
   */
  getAllAgents(): AgentInfo[] {
    return Array.from(this.agents.values()).map(agent => ({
      ...agent.getInfo(),
      createdAt: agent['createdAt'],
      lastActive: agent['lastActive']
    }));
  }

  /**
   * 根据能力查找Agent
   */
  findAgentsByCapability(capability: string): BaseAgent[] {
    return Array.from(this.agents.values()).filter(agent => 
      agent.getInfo().capabilities.includes(capability as any)
    );
  }

  /**
   * 获取Agent状态统计
   */
  getStatusStatistics(): Record<AgentStatus, number> {
    const stats: Record<AgentStatus, number> = {
      idle: 0,
      running: 0,
      paused: 0,
      error: 0,
      stopped: 0,
      stopping: 0
    };

    this.agents.forEach(agent => {
      const status = agent.getInfo().status;
      stats[status] = (stats[status] || 0) + 1;
    });

    return stats;
  }

  /**
   * 批量启动Agent
   */
  async startAllAgents(): Promise<void> {
    const startPromises = Array.from(this.agents.values()).map(async (agent) => {
      try {
        if (agent.getInfo().status === 'stopped') {
          await agent.initialize();
        }
      } catch (error) {
        console.error(`[AgentRegistry] Failed to start agent ${agent.getInfo().id}:`, error);
      }
    });

    await Promise.all(startPromises);
  }

  /**
   * 批量停止Agent
   */
  async stopAllAgents(): Promise<void> {
    const stopPromises = Array.from(this.agents.values()).map(async (agent) => {
      try {
        if (agent.getInfo().status !== 'stopped') {
          await agent.shutdown();
        }
      } catch (error) {
        console.error(`[AgentRegistry] Failed to stop agent ${agent.getInfo().id}:`, error);
      }
    });

    await Promise.all(stopPromises);
  }

  /**
   * 获取消息总线实例
   */
  getMessageBus(): MessageBus {
    return this.messageBus;
  }

  /**
   * 检查是否已初始化
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * 清理所有资源
   */
  async cleanup(): Promise<void> {
    console.log('[AgentRegistry] Cleaning up...');

    // 停止所有Agent
    await this.stopAllAgents();

    // 清理消息总线
    this.messageBus.clearQueue();

    // 清空Agent映射
    this.agents.clear();

    this.isInitialized = false;
    console.log('[AgentRegistry] Cleanup completed');
  }
}