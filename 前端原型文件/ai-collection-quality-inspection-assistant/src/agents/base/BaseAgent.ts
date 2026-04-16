import { v4 as uuidv4 } from 'uuid';
import { 
  AgentStatus, 
  AgentCapability, 
  BaseAgentConfig, 
  AgentEvent,
  AgentMessage,
  AgentResponse
} from '../types/agent.types';
import { MessageBus } from './MessageBus';

/**
 * Agent基类 - 所有Agent的抽象基类
 */
export abstract class BaseAgent {
  protected id: string;
  protected name: string;
  protected type: string;
  protected status: AgentStatus = 'idle';
  protected capabilities: AgentCapability[];
  protected createdAt: Date;
  protected lastActive: Date;
  protected messageBus: MessageBus;
  protected maxRetries: number = 3;
  protected timeout: number = 5000;
  protected eventListeners: Map<string, ((event: AgentEvent) => void)[]> = new Map();

  constructor(config: BaseAgentConfig, messageBus: MessageBus) {
    this.id = config.id || uuidv4();
    this.name = config.name;
    this.type = this.constructor.name;
    this.capabilities = config.capabilities;
    this.createdAt = new Date();
    this.lastActive = new Date();
    this.messageBus = messageBus;
    
    if (config.maxRetries !== undefined) {
      this.maxRetries = config.maxRetries;
    }
    if (config.timeout !== undefined) {
      this.timeout = config.timeout;
    }

    // 注册到消息总线
    this.messageBus.registerAgent(this.id, this);
  }

  /**
   * 初始化Agent
   */
  async initialize(): Promise<void> {
    try {
      this.updateStatus('running');
      this.logActivity('initialize', { message: 'Agent initializing' });
      
      // 订阅相关消息类型
      await this.subscribeToMessages();
      
      await this.onInitialize();
      this.logActivity('initialized', { message: 'Agent initialized successfully' });
    } catch (error) {
      this.handleError('initialization', error);
      throw error;
    }
  }

  /**
   * 处理接收到的消息
   */
  async processMessage(message: AgentMessage): Promise<AgentResponse> {
    this.updateLastActive();
    
    try {
      this.logActivity('processing_message', { 
        messageId: message.id, 
        type: message.type 
      });

      const response = await this.onProcessMessage(message);
      
      this.logActivity('message_processed', { 
        messageId: message.id, 
        success: true 
      });

      return response;
    } catch (error) {
      this.handleError('message_processing', error, { messageId: message.id });
      
      return {
        messageId: message.id,
        sender: this.id,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date()
      };
    }
  }

  /**
   * 发送消息到其他Agent
   */
  async sendMessage(message: Omit<AgentMessage, 'id' | 'sender' | 'timestamp'>): Promise<void> {
    const fullMessage: AgentMessage = {
      ...message,
      id: uuidv4(),
      sender: this.id,
      timestamp: new Date()
    };

    await this.messageBus.sendMessage(fullMessage);
    this.logActivity('message_sent', { 
      messageId: fullMessage.id, 
      receivers: Array.isArray(fullMessage.receiver) ? fullMessage.receiver : [fullMessage.receiver]
    });
  }

  /**
   * 广播事件
   */
  broadcastEvent(eventType: string, data: any = {}): void {
    const event: AgentEvent = {
      type: eventType,
      agentId: this.id,
      data,
      timestamp: new Date()
    };

    this.messageBus.broadcastEvent(event);
    this.logActivity('event_broadcasted', { eventType, data });
  }

  /**
   * 添加事件监听器
   */
  addEventListener(eventType: string, listener: (event: AgentEvent) => void): void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, []);
    }
    this.eventListeners.get(eventType)?.push(listener);
  }

  /**
   * 移除事件监听器
   */
  removeEventListener(eventType: string, listener: (event: AgentEvent) => void): void {
    const listeners = this.eventListeners.get(eventType);
    if (listeners) {
      const index = listeners.indexOf(listener);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  /**
   * 获取Agent信息
   */
  getInfo(): { id: string; name: string; type: string; capabilities: AgentCapability[]; status: AgentStatus } {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      capabilities: [...this.capabilities],
      status: this.status
    };
  }

  /**
   * 更新Agent状态
   */
  protected updateStatus(newStatus: AgentStatus): void {
    const oldStatus = this.status;
    this.status = newStatus;
    this.logActivity('status_changed', { from: oldStatus, to: newStatus });
  }

  /**
   * 更新最后活跃时间
   */
  protected updateLastActive(): void {
    this.lastActive = new Date();
  }

  /**
   * 记录活动日志
   */
  protected logActivity(activity: string, data?: any): void {
    const logEntry = {
      timestamp: new Date(),
      agentId: this.id,
      activity,
      data
    };
    
    // 这里可以集成到全局日志系统
    console.log(`[Agent:${this.name}] ${activity}`, data);
    
    // 广播活动事件
    this.broadcastEvent('activity_log', logEntry);
  }

  /**
   * 处理错误
   */
  protected handleError(context: string, error: unknown, additionalData?: any): void {
    const errorData = {
      context,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      additionalData,
      timestamp: new Date()
    };

    this.logActivity('error_occurred', errorData);
    this.broadcastEvent('agent_error', errorData);

    // 如果是致命错误，更新状态
    if (context === 'initialization') {
      this.updateStatus('error');
    }
  }

  /**
   * 子类必须实现的方法
   */
  protected abstract onInitialize(): Promise<void>;
  protected abstract onProcessMessage(message: AgentMessage): Promise<AgentResponse>;
  protected abstract subscribeToMessages(): Promise<void>;

  /**
   * 优雅关闭
   */
  async shutdown(): Promise<void> {
    try {
      this.updateStatus('stopping');
      this.logActivity('shutdown_started');
      
      // 清理资源
      this.messageBus.unregisterAgent(this.id);
      this.eventListeners.clear();
      
      await this.onShutdown();
      this.updateStatus('stopped');
      this.logActivity('shutdown_completed');
    } catch (error) {
      this.handleError('shutdown', error);
    }
  }

  protected async onShutdown(): Promise<void> {
    // 子类可以重写此方法进行清理工作
  }
}