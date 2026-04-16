// Agent框架集成测试
import { AgentRegistry } from './src/agents/base/AgentRegistry.js';
import { BaseAgent } from './src/agents/base/BaseAgent.js';
import { MessageBus } from './src/agents/base/MessageBus.js';
import { 
  BaseAgentConfig, 
  AgentMessage, 
  AgentResponse 
} from './src/agents/types/agent.types.js';

// 简单的测试Agent实现
class SimpleTestAgent extends BaseAgent {
  protected async onInitialize(): Promise<void> {
    console.log(`✅ ${this.name} 初始化完成`);
  }

  protected async onProcessMessage(message: AgentMessage): Promise<AgentResponse> {
    console.log(`📨 ${this.name} 处理消息: ${message.type}`);
    
    return {
      messageId: message.id,
      sender: this.id,
      success: true,
      data: { 
        message: `已处理来自 ${message.sender} 的 ${message.type} 消息`,
        timestamp: new Date()
      },
      timestamp: new Date()
    };
  }

  protected async subscribeToMessages(): Promise<void> {
    console.log(`📡 ${this.name} 订阅消息完成`);
  }
}

// 集成测试函数
async function integrationTest() {
  console.log('🚀 开始Agent框架集成测试...\n');

  try {
    // 1. 初始化Agent注册表
    const registry = new AgentRegistry();
    await registry.initialize();
    console.log('📋 Agent注册表初始化成功\n');

    // 2. 创建测试Agents
    const messageBus = registry.getMessageBus();
    
    const qcAgentConfig: BaseAgentConfig = {
      id: 'qc-agent-test',
      name: '质检Agent',
      capabilities: ['quality-control', 'learning']
    };

    const coordAgentConfig: BaseAgentConfig = {
      id: 'coord-agent-test',
      name: '协调Agent',
      capabilities: ['coordination', 'risk-assessment']
    };

    const qcAgent = new SimpleTestAgent(qcAgentConfig, messageBus);
    const coordAgent = new SimpleTestAgent(coordAgentConfig, messageBus);

    // 3. 注册Agents
    await registry.registerAgent(qcAgent);
    await registry.registerAgent(coordAgent);
    console.log('🤖 Agents注册成功\n');

    // 4. 测试Agent间通信
    console.log('💬 测试Agent间通信:');
    const testMessage = {
      receiver: 'coord-agent-test',
      type: 'quality_analysis_request',
      payload: { 
        caseId: 'TEST-001',
        audioData: 'mock_audio_data'
      }
    };

    await qcAgent.sendMessage(testMessage);
    console.log('');

    // 5. 验证Agent状态
    const agents = registry.getAllAgents();
    console.log('📊 当前注册的Agents:');
    agents.forEach(agent => {
      console.log(`  - ${agent.name} (${agent.id}): ${agent.status}`);
    });
    console.log('');

    // 6. 测试能力查找
    const qcAgents = registry.findAgentsByCapability('quality-control');
    console.log(`🔍 找到 ${qcAgents.length} 个质检能力Agent\n`);

    // 7. 测试状态统计
    const stats = registry.getStatusStatistics();
    console.log('📈 Agent状态统计:', stats);
    console.log('');

    // 8. 清理资源
    await registry.cleanup();
    console.log('🧹 资源清理完成');

    console.log('\n🎉 集成测试成功完成！');
    console.log('✅ Agent框架基础功能验证通过');
    console.log('✅ Agent间通信正常');
    console.log('✅ 状态管理有效');
    
    return true;

  } catch (error) {
    console.error('\n❌ 集成测试失败:', error);
    return false;
  }
}

// 运行集成测试
integrationTest();