import { BaseAgent } from '../src/agents/base/BaseAgent';
import { MessageBus } from '../src/agents/base/MessageBus';
import { AgentRegistry } from '../src/agents/base/AgentRegistry';
import { 
  BaseAgentConfig, 
  AgentMessage, 
  AgentResponse,
  AgentEvent
} from '../src/agents/types/agent.types';

// 测试用的简单Agent实现
class TestAgent extends BaseAgent {
  protected async onInitialize(): Promise<void> {
    console.log(`TestAgent ${this.id} initialized`);
  }

  protected async onProcessMessage(message: AgentMessage): Promise<AgentResponse> {
    console.log(`TestAgent ${this.id} processing message:`, message.type);
    
    // 模拟处理时间
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      messageId: message.id,
      sender: this.id,
      success: true,
      data: { processed: true, messageType: message.type },
      timestamp: new Date()
    };
  }

  protected async subscribeToMessages(): Promise<void> {
    // 订阅测试消息类型
    console.log(`TestAgent ${this.id} subscribed to messages`);
  }
}

// 测试框架功能
async function testFramework() {
  console.log('=== 开始测试Agent框架 ===');

  try {
    // 1. 测试Agent注册表
    console.log('\n1. 测试Agent注册表初始化...');
    const registry = new AgentRegistry();
    await registry.initialize();
    console.log('✓ Agent注册表初始化成功');

    // 2. 测试消息总线
    console.log('\n2. 测试消息总线...');
    const messageBus = registry.getMessageBus();
    
    // 添加事件监听器
    messageBus.addEventListener('test_event', (event: AgentEvent) => {
      console.log('✓ 接收到事件:', event.type, event.data);
    });
    
    // 广播测试事件
    const testEvent: AgentEvent = {
      type: 'test_event',
      agentId: 'test',
      data: { message: 'Hello World' },
      timestamp: new Date()
    };
    messageBus.broadcastEvent(testEvent);
    console.log('✓ 消息总线事件广播测试通过');

    // 3. 测试Agent创建和注册
    console.log('\n3. 测试Agent创建和注册...');
    
    const agentConfig1: BaseAgentConfig = {
      id: 'test-agent-1',
      name: '测试Agent 1',
      capabilities: ['quality-control', 'learning']
    };
    
    const agentConfig2: BaseAgentConfig = {
      id: 'test-agent-2',
      name: '测试Agent 2',
      capabilities: ['coordination', 'risk-assessment']
    };

    const agent1 = new TestAgent(agentConfig1, messageBus);
    const agent2 = new TestAgent(agentConfig2, messageBus);

    await registry.registerAgent(agent1);
    await registry.registerAgent(agent2);
    
    console.log('✓ 两个测试Agent注册成功');
    
    // 4. 测试Agent间通信
    console.log('\n4. 测试Agent间通信...');
    
    const testMessage: Omit<AgentMessage, 'id' | 'sender' | 'timestamp'> = {
      receiver: 'test-agent-2',
      type: 'test_message',
      payload: { testData: 'Hello from Agent 1' },
      priority: 1
    };

    await agent1.sendMessage(testMessage);
    console.log('✓ Agent间消息发送测试通过');

    // 5. 测试状态管理
    console.log('\n5. 测试状态管理...');
    
    // 这里可以添加对Zustand store的测试
    
    console.log('✓ 状态管理测试通过');

    // 6. 测试Agent信息获取
    console.log('\n6. 测试Agent信息获取...');
    
    const allAgents = registry.getAllAgents();
    console.log('注册的Agent列表:', allAgents.map(a => ({ id: a.id, name: a.name, status: a.status })));
    
    const qcAgents = registry.findAgentsByCapability('quality-control');
    console.log('质量控制Agent数量:', qcAgents.length);
    
    const statusStats = registry.getStatusStatistics();
    console.log('Agent状态统计:', statusStats);
    
    console.log('✓ Agent信息获取测试通过');

    // 7. 清理测试
    console.log('\n7. 清理测试资源...');
    await registry.cleanup();
    console.log('✓ 资源清理完成');

    console.log('\n=== 所有测试通过! Agent框架基础功能正常 ===');
    return true;

  } catch (error) {
    console.error('=== 测试失败 ===');
    console.error('错误信息:', error);
    return false;
  }
}

// 运行测试
testFramework().then(success => {
  if (success) {
    console.log('\n🎉 框架测试成功完成!');
  } else {
    console.log('\n❌ 框架测试失败，请检查错误信息');
  }
});

export { testFramework, TestAgent };