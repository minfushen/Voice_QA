import { AgentMessage, AgentEvent, AgentResponse } from '../types/agent.types';
import { BaseAgent } from './BaseAgent';

/**
 * Agent间通信消息总线
 * 实现发布订阅模式，支持点对点和广播通信
 */
export class MessageBus {
  private agents: Map<string, BaseAgent> = new Map();
  private eventListeners: Map<string, ((event: AgentEvent) => void)[]> = new Map();
  private messageQueue: AgentMessage[] = [];
  private isProcessing: boolean = false;

  /**
   * 注册Agent到消息总线
   */
  registerAgent(agentId: string, agent: BaseAgent): void {
    this.agents.set(agentId, agent);
    console.log(`[MessageBus] Agent ${agentId} registered`);
  }

  /**
   * 从消息总线注销Agent
   */
  unregisterAgent(agentId: string): void {
    this.agents.delete(agentId);
    console.log(`[MessageBus] Agent ${agentId} unregistered`);
  }

  /**
   * 发送消息到指定Agent
   */
  async sendMessage(message: AgentMessage): Promise<void> {
    const receivers = Array.isArray(message.receiver) ? message.receiver : [message.receiver];
    
    for (const receiverId of receivers) {
      const receiverAgent = this.agents.get(receiverId);
      if (receiverAgent) {
        try {
          await receiverAgent.processMessage(message);
        } catch (error) {
          console.error(`[MessageBus] Failed to deliver message to ${receiverId}:`, error);
          // 可以在这里实现重试机制或死信队列
        }
      } else {
        console.warn(`[MessageBus] Receiver ${receiverId} not found for message ${message.id}`);
      }
    }
  }

  /**
   * 广播事件给所有监听器
   */
  broadcastEvent(event: AgentEvent): void {
    const listeners = this.eventListeners.get(event.type) || [];
    listeners.forEach(listener => {
      try {
        listener(event);
      } catch (error) {
        console.error(`[MessageBus] Error in event listener for ${event.type}:`, error);
      }
    });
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
   * 获取所有注册的Agent信息
   */
  getRegisteredAgents(): { id: string; name: string; type: string }[] {
    return Array.from(this.agents.entries()).map(([id, agent]) => ({
      id,
      name: agent.getInfo().name,
      type: agent.getInfo().type
    }));
  }

  /**
   * 将消息加入队列（异步处理）
   */
  enqueueMessage(message: AgentMessage): void {
    this.messageQueue.push(message);
    if (!this.isProcessing) {
      this.processQueue();
    }
  }

  /**
   * 处理消息队列
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.messageQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        await this.sendMessage(message);
      }
    }

    this.isProcessing = false;
  }

  /**
   * 清空消息队列
   */
  clearQueue(): void {
    this.messageQueue = [];
    this.isProcessing = false;
  }

  /**
   * 获取队列状态
   */
  getQueueStatus(): { length: number; isProcessing: boolean } {
    return {
      length: this.messageQueue.length,
      isProcessing: this.isProcessing
    };
  }
}