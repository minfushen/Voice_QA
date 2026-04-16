/**
 * Agent Status Panel - Agent 状态面板组件
 * 
 * 功能：
 * 1. 展示多 Agent 协作状态
 * 2. 显示每个 Agent 的工作进度
 * 3. 可视化协作流程时间轴
 * 
 * 说明：纯前端演示组件，无后端依赖
 */

import React from 'react';
import { AgentState, MockAgent } from '../services/agentMockService';
import { Bot, CheckCircle2, Loader2, Clock, AlertCircle } from 'lucide-react';

interface AgentStatusPanelProps {
  agentStates: AgentState[];
  isAnalyzing: boolean;
  className?: string;
}

const AgentStatusPanel: React.FC<AgentStatusPanelProps> = ({
  agentStates,
  isAnalyzing,
  className = ''
}) => {
  // 状态图标映射
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />;
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  // 状态文本映射
  const getStatusText = (status: string) => {
    switch (status) {
      case 'running':
        return '运行中';
      case 'completed':
        return '已完成';
      case 'error':
        return '出错';
      default:
        return '等待中';
    }
  };

  // 状态颜色映射
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-blue-50 border-blue-200';
      case 'completed':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  // 进度条颜色
  const getProgressColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-blue-500';
      case 'completed':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gray-300';
    }
  };

  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm p-4 ${className}`}>
      {/* 标题 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-800">AI Agent 协作状态</h3>
        </div>
        {isAnalyzing && (
          <span className="text-xs text-blue-600 animate-pulse flex items-center gap-1">
            <Loader2 className="w-3 h-3 animate-spin" />
            分析中...
          </span>
        )}
      </div>

      {/* Agent 列表 */}
      <div className="space-y-3">
        {agentStates.map((state, index) => (
          <div
            key={state.agent.id}
            className={`relative p-3 rounded-lg border transition-all duration-300 ${getStatusColor(
              state.status
            )}`}
          >
            {/* 连接线（除了最后一个） */}
            {index < agentStates.length - 1 && (
              <div className="absolute left-6 top-full w-0.5 h-3 bg-slate-200" />
            )}

            <div className="flex items-start gap-3">
              {/* Agent 图标 */}
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
                style={{ backgroundColor: `${state.agent.color}20` }}
              >
                {state.agent.icon}
              </div>

              {/* Agent 信息 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-bold text-slate-800">
                    {state.agent.name}
                  </h4>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(state.status)}
                    <span className="text-xs text-slate-500">
                      {getStatusText(state.status)}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-500 mb-2">{state.agent.role}</p>

                {/* 进度条 */}
                <div className="relative h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`absolute left-0 top-0 h-full rounded-full transition-all duration-500 ${getProgressColor(
                      state.status
                    )}`}
                    style={{ width: `${state.progress}%` }}
                  />
                </div>

                {/* 状态消息 */}
                {state.message && (
                  <p className="text-xs text-slate-600 mt-1.5">{state.message}</p>
                )}

                {/* 结果摘要（已完成时显示） */}
                {state.status === 'completed' && state.result && (
                  <div className="mt-2 p-2 bg-white/50 rounded text-xs">
                    {state.agent.id === 'qc-agent' && state.result.violations && (
                      <span className="text-slate-600">
                        发现 <span className="font-bold text-red-600">{state.result.violations.length}</span> 处违规
                      </span>
                    )}
                    {state.agent.id === 'risk-agent' && state.result.level && (
                      <span className="text-slate-600">
                        风险等级: <span className={`font-bold ${state.result.level === '高' ? 'text-red-600' : state.result.level === '中' ? 'text-yellow-600' : 'text-green-600'}`}>{state.result.level}</span>
                      </span>
                    )}
                    {state.agent.id === 'learn-agent' && state.result.suggestions && (
                      <span className="text-slate-600">
                        生成 <span className="font-bold text-blue-600">{state.result.suggestions.length}</span> 条建议
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 协作说明 */}
      <div className="mt-4 p-3 bg-slate-50 rounded-lg">
        <p className="text-xs text-slate-500 leading-relaxed">
          <span className="font-bold text-slate-700">💡 多 Agent 协作说明：</span>
          协调Agent负责任务分配，质检Agent分析对话内容，风险Agent评估投诉风险，学习Agent生成改进建议。多个 Agent 并行工作，共同完成质检分析。
        </p>
      </div>
    </div>
  );
};

export default AgentStatusPanel;
