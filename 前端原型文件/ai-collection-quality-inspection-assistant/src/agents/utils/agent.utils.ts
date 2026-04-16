import { v4 as uuidv4 } from 'uuid';
import { AgentMessage, AgentEvent } from '../types/agent.types';

/**
 * 生成唯一的Agent ID
 */
export function generateAgentId(prefix: string = 'agent'): string {
  return `${prefix}_${uuidv4().substring(0, 8)}`;
}

/**
 * 生成唯一的消息ID
 */
export function generateMessageId(): string {
  return `msg_${uuidv4()}`;
}

/**
 * 延迟执行函数
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 重试执行函数
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> {
  let lastError: unknown;
  
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < maxRetries) {
        console.warn(`Attempt ${i + 1} failed, retrying in ${delayMs}ms...`);
        await delay(delayMs);
      }
    }
  }
  
  throw lastError;
}

/**
 * 超时执行函数
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutMessage: string = 'Operation timed out'
): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]);
}

/**
 * 深度克隆对象
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime()) as unknown as T;
  }
  
  if (obj instanceof Array) {
    return obj.map(item => deepClone(item)) as unknown as T;
  }
  
  if (typeof obj === 'object') {
    const clonedObj = {} as T;
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        (clonedObj as any)[key] = deepClone((obj as any)[key]);
      }
    }
    return clonedObj;
  }
  
  return obj;
}

/**
 * 防抖函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    
    if (timeout) {
      clearTimeout(timeout);
    }
    
    timeout = setTimeout(later, wait);
  };
}

/**
 * 节流函数
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * 格式化时间戳
 */
export function formatTimestamp(timestamp: Date | string | number): string {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

/**
 * 计算两个时间点之间的时间差
 */
export function timeDiff(start: Date | string | number, end: Date | string | number): number {
  return new Date(end).getTime() - new Date(start).getTime();
}

/**
 * 验证消息格式
 */
export function validateMessage(message: Partial<AgentMessage>): message is AgentMessage {
  return !!(
    message.id &&
    message.sender &&
    message.receiver &&
    message.type &&
    message.payload !== undefined &&
    message.timestamp
  );
}

/**
 * 验证事件格式
 */
export function validateEvent(event: Partial<AgentEvent>): event is AgentEvent {
  return !!(
    event.type &&
    event.agentId &&
    event.data !== undefined &&
    event.timestamp
  );
}

/**
 * 创建标准的成功响应
 */
export function createSuccessResponse(
  messageId: string,
  sender: string,
  data?: any
): any {
  return {
    messageId,
    sender,
    success: true,
    data,
    timestamp: new Date()
  };
}

/**
 * 创建标准的错误响应
 */
export function createErrorResponse(
  messageId: string,
  sender: string,
  error: string
): any {
  return {
    messageId,
    sender,
    success: false,
    error,
    timestamp: new Date()
  };
}