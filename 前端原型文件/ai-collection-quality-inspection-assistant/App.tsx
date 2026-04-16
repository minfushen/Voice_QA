import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileBarChart,
  Filter,
  Gavel,
  Headphones,
  LayoutDashboard,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Tag,
  TrendingUp,
  UserCircle,
  Users,
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import {
  AGENT_PERFORMANCE,
  DASHBOARD_STATS,
  MOCK_APPEALS,
  MOCK_CASES,
  MOCK_USERS,
  QC_RULES,
  TREND_DATA,
} from './constants';
import { AppealItem, CaseData, QCConfig, RiskLevel, User, UserRole } from './types';
import { MockStreamService, StreamMessage } from './services/mockStreamService';

type AppView =
  | 'dashboard'
  | 'cases-list'
  | 'case-detail'
  | 'cases-report'
  | 'appeals'
  | 'tags'
  | 'rules'
  | 'users';

type DetailTab = 'overview' | 'live' | 'report';

interface LiveAlert {
  id: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  rule: string;
  evidence: string;
  nba: string;
  timestamp: number;
}

interface LiveTranscriptItem {
  speaker: 'agent' | 'customer';
  text: string;
  timestamp: number;
}

interface DebtorTag {
  category: string;
  label: string;
  color: string;
}

interface SopItem {
  id: string;
  label: string;
  completed: boolean;
}

const SOP_TEMPLATE: SopItem[] = [
  { id: 'IDENTITY_VERIFIED', label: '核实客户身份', completed: false },
  { id: 'DEBT_DISCLOSURE', label: '明确欠款信息', completed: false },
  { id: 'LEGAL_RIGHTS', label: '规范告知义务', completed: false },
  { id: 'REPAYMENT_PLAN', label: '确认还款安排', completed: false },
];

const buildAgentExecutionItems = (caseItem: CaseData, isLiveMode: boolean, isCallFinished: boolean) => [
  {
    name: '实时质检 Agent',
    stage: isLiveMode ? '执行中' : '待触发',
    output: '实时预警 / SOP 命中 / 纠偏建议',
    source: 'ASR 实时转写 + 规则库',
  },
  {
    name: '离线批量质检 Agent',
    stage: isCallFinished ? '已完成' : '排队中',
    output: `${caseItem.violations.length} 条问题 / ${caseItem.totalScore} 分`,
    source: '通话全文 + 评分卡模板',
  },
  {
    name: '画像标签 Agent',
    stage: isCallFinished ? '已完成' : '待执行',
    output: `${caseItem.tags.length} 个标签 / 还款意愿 ${caseItem.repaymentWill}`,
    source: '通话全文 + 标签词典',
  },
  {
    name: '报告生成 Agent',
    stage: caseItem.violations.length > 0 ? '已生成草稿' : '待生成',
    output: '质检报告 / 证据摘要 / 申诉材料',
    source: '问题清单 + 证据片段 + 人工复核记录',
  },
];

const buildTraceabilityItems = (caseItem: CaseData) => [
  {
    label: '证据来源',
    value: `通话转写 ${caseItem.segments.length} 段，命中问题 ${caseItem.violations.length} 条`,
  },
  {
    label: '规则依据',
    value: caseItem.violations.length > 0 ? caseItem.violations.map((item) => item.rule).join(' / ') : '未命中高危规则',
  },
  {
    label: '知识引用',
    value: '百工知识库：催收合规话术、评分卡规范、标签口径',
  },
  {
    label: '输出去向',
    value: '案件详情 / 质检报告 / 申诉复核 / 规则复盘',
  },
];

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('dashboard');
  const [detailTab, setDetailTab] = useState<DetailTab>('overview');
  const [currentRole, setCurrentRole] = useState<UserRole>('supervisor');
  const [selectedCaseId, setSelectedCaseId] = useState(MOCK_CASES[0]?.id ?? '1');
  const [selectedAppealId, setSelectedAppealId] = useState(MOCK_APPEALS[0]?.id ?? '');
  const [searchText, setSearchText] = useState('');
  const [riskFilter, setRiskFilter] = useState<'全部' | RiskLevel>('全部');
  const [statusFilter, setStatusFilter] = useState<'全部' | CaseData['status']>('全部');
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState<LiveTranscriptItem[]>([]);
  const [alerts, setAlerts] = useState<LiveAlert[]>([]);
  const [emotionScore, setEmotionScore] = useState(100);
  const [isCallFinished, setIsCallFinished] = useState(false);
  const [debtorProfile, setDebtorProfile] = useState<{ repaymentWill: string; ability: string; tags: DebtorTag[] } | null>(null);
  const [sopList, setSopList] = useState<SopItem[]>(SOP_TEMPLATE);

  const streamServiceRef = useRef<MockStreamService | null>(null);

  useEffect(() => {
    streamServiceRef.current = new MockStreamService((msg: StreamMessage) => {
      switch (msg.type) {
        case 'TRANSCRIPT':
          setLiveTranscript((prev) => [...prev, msg.payload]);
          break;
        case 'VIOLATION':
          setAlerts((prev) => [{ ...msg.payload, id: `${Date.now()}`, timestamp: Date.now() }, ...prev]);
          break;
        case 'EMOTION_SCORE':
          setEmotionScore(msg.payload.score);
          break;
        case 'SOP_MATCH':
          setSopList((prev) =>
            prev.map((item) => (item.id === msg.payload.key ? { ...item, completed: true } : item)),
          );
          break;
        case 'COMPLETION':
          setIsCallFinished(true);
          setTimeout(() => {
            setDebtorProfile({
              repaymentWill: '低',
              ability: '中',
              tags: [
                { category: '能力', label: '收入波动', color: 'bg-sky-100 text-sky-700' },
                { category: '风险', label: '投诉倾向高', color: 'bg-rose-100 text-rose-700' },
                { category: '风险', label: '多头借贷', color: 'bg-amber-100 text-amber-700' },
                { category: '意愿', label: '对抗情绪', color: 'bg-violet-100 text-violet-700' },
              ],
            });
          }, 1200);
          break;
        default:
          break;
      }
    });

    return () => streamServiceRef.current?.stop();
  }, []);

  const selectedCase = useMemo(
    () => MOCK_CASES.find((item) => item.id === selectedCaseId) ?? MOCK_CASES[0],
    [selectedCaseId],
  );
  const selectedAppeal = useMemo(
    () => MOCK_APPEALS.find((item) => item.id === selectedAppealId) ?? MOCK_APPEALS[0],
    [selectedAppealId],
  );

  const filteredCases = useMemo(() => {
    return MOCK_CASES.filter((item) => {
      const matchesSearch =
        searchText.trim().length === 0 ||
        item.caseNo.toLowerCase().includes(searchText.toLowerCase()) ||
        item.name.includes(searchText) ||
        item.agentName.includes(searchText);
      const matchesRisk = riskFilter === '全部' || item.riskLevel === riskFilter;
      const matchesStatus = statusFilter === '全部' || item.status === statusFilter;
      return matchesSearch && matchesRisk && matchesStatus;
    });
  }, [riskFilter, searchText, statusFilter]);

  const highRiskCases = useMemo(() => MOCK_CASES.filter((item) => item.riskLevel === '高').slice(0, 5), []);
  const pendingAppeals = useMemo(() => MOCK_APPEALS.filter((item) => item.status === 'pending'), []);

  const openCase = (caseId: string, nextTab: DetailTab = 'overview') => {
    setSelectedCaseId(caseId);
    setDetailTab(nextTab);
    setView(nextTab === 'report' ? 'cases-report' : 'case-detail');
  };

  const openAppeal = (appealId: string) => {
    setSelectedAppealId(appealId);
    setView('appeals');
  };

  const handleStartCall = () => {
    streamServiceRef.current?.stop();
    setLiveTranscript([]);
    setAlerts([]);
    setIsCallFinished(false);
    setDebtorProfile(null);
    setEmotionScore(100);
    setSopList(SOP_TEMPLATE.map((item) => ({ ...item, completed: false })));
    setIsLiveMode(true);
    setDetailTab('live');
    setView('case-detail');
    streamServiceRef.current?.startLiveSession(selectedCase.id);
  };

  const handleStopCall = () => {
    streamServiceRef.current?.stop();
    setIsLiveMode(false);
  };

  const handleViewChange = (nextView: AppView) => {
    setView(nextView);
    if (nextView === 'cases-report') {
      setDetailTab('report');
    }
    if (nextView === 'case-detail') {
      setDetailTab('overview');
    }
  };

  return (
    <div className="flex h-screen bg-[#eef3f8] text-slate-900">
      <Sidebar
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        activeView={view}
        onViewChange={handleViewChange}
        pendingAppealCount={pendingAppeals.length}
      />

      <main className="flex-1 overflow-hidden">
        <div className="flex h-full flex-col overflow-hidden p-6">
          <TopBar
            view={view}
            selectedCase={selectedCase}
            currentRole={currentRole}
            onDashboard={() => handleViewChange('dashboard')}
          />

          <div className="mt-6 flex-1 overflow-hidden">
            {view === 'dashboard' && (
              <DashboardView
                onOpenCase={openCase}
                onOpenAppeals={() => handleViewChange('appeals')}
                highRiskCases={highRiskCases}
              />
            )}

            {view === 'cases-list' && (
              <CasesListView
                cases={filteredCases}
                searchText={searchText}
                riskFilter={riskFilter}
                statusFilter={statusFilter}
                onSearchChange={setSearchText}
                onRiskChange={setRiskFilter}
                onStatusChange={setStatusFilter}
                onOpenCase={openCase}
              />
            )}

            {view === 'case-detail' && (
              <CaseDetailView
                caseItem={selectedCase}
                detailTab={detailTab}
                onTabChange={setDetailTab}
                onStartCall={handleStartCall}
                onStopCall={handleStopCall}
                onOpenReport={() => {
                  setDetailTab('report');
                  setView('cases-report');
                }}
                isLiveMode={isLiveMode}
                liveTranscript={liveTranscript}
                alerts={alerts}
                emotionScore={emotionScore}
                sopList={sopList}
                isCallFinished={isCallFinished}
                debtorProfile={debtorProfile}
              />
            )}

            {view === 'cases-report' && (
              <ReportView
                caseItem={selectedCase}
                onBackToCase={() => {
                  setView('case-detail');
                  setDetailTab('overview');
                }}
              />
            )}

            {view === 'appeals' && (
              <AppealsView appeals={MOCK_APPEALS} selectedAppeal={selectedAppeal} onSelectAppeal={setSelectedAppealId} />
            )}

            {view === 'tags' && <TagsView rules={QC_RULES} />}
            {view === 'rules' && <RulesView rules={QC_RULES} />}
            {view === 'users' && <UsersView users={MOCK_USERS} />}
          </div>
        </div>
      </main>
    </div>
  );
};

const TopBar: React.FC<{
  view: AppView;
  selectedCase: CaseData;
  currentRole: UserRole;
  onDashboard: () => void;
}> = ({ view, selectedCase, currentRole, onDashboard }) => {
  const titleMap: Record<AppView, { title: string; subtitle: string }> = {
    dashboard: { title: '质检运营驾驶舱', subtitle: '主管/质检员的日常工作入口' },
    'cases-list': { title: '案件中心', subtitle: '按队列查看高风险、待复核和待处理案件' },
    'case-detail': { title: '案件详情', subtitle: `当前处理案件：${selectedCase.caseNo}` },
    'cases-report': { title: '质检报告', subtitle: `查看正式报告与证据依据：${selectedCase.caseNo}` },
    appeals: { title: '申诉复核', subtitle: '集中处理坐席申诉，统一回写复核结论' },
    tags: { title: '标签库', subtitle: '维护债务人画像与业务分析标签' },
    rules: { title: '规则配置', subtitle: '维护实时规则、评分规则与命中样例' },
    users: { title: '用户管理', subtitle: '账号、角色、团队与数据权限管理' },
  };

  return (
    <header className="rounded-[28px] border border-slate-200 bg-white px-6 py-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-500">
            <button className="hover:text-slate-700" onClick={onDashboard}>
              运营平台
            </button>
            <ChevronRight className="h-3.5 w-3.5" />
            <span>{titleMap[view].title}</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{titleMap[view].title}</h1>
          <p className="mt-1 text-sm text-slate-500">{titleMap[view].subtitle}</p>
          <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
            百工智能体中台驱动 · 实时质检 / 离线批量质检 / 画像标签 / 报告生成
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-right">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">当前角色</div>
            <div className="mt-1 text-sm font-semibold text-slate-700">
              {currentRole === 'supervisor' ? '催收主管' : currentRole === 'admin' ? '系统管理员' : '催收坐席'}
            </div>
          </div>
          <button className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50">
            <RefreshCw className="h-4 w-4" />
            刷新数据
          </button>
        </div>
      </div>
    </header>
  );
};

const DashboardView: React.FC<{
  onOpenCase: (caseId: string, nextTab?: DetailTab) => void;
  onOpenAppeals: () => void;
  highRiskCases: CaseData[];
}> = ({ onOpenCase, onOpenAppeals, highRiskCases }) => {
  return (
    <div className="grid h-full grid-cols-[1.55fr_1fr] gap-6 overflow-hidden">
      <section className="flex min-h-0 flex-col gap-6 overflow-hidden">
        <div className="grid grid-cols-4 gap-4">
          <StatCard label="本月质检总量" value={String(DASHBOARD_STATS.totalCases)} delta={DASHBOARD_STATS.totalCasesTrend} tone="blue" icon={<LayoutDashboard className="h-5 w-5" />} />
          <StatCard label="待复核案件" value={String(DASHBOARD_STATS.pendingAppeals)} delta="+12 单需处理" tone="amber" icon={<Gavel className="h-5 w-5" />} />
          <StatCard label="高风险案件" value={String(DASHBOARD_STATS.highRiskCases)} delta={DASHBOARD_STATS.highRiskCasesTrend} tone="rose" icon={<AlertTriangle className="h-5 w-5" />} />
          <StatCard label="团队合规率" value={`${DASHBOARD_STATS.complianceRate}%`} delta={DASHBOARD_STATS.complianceRateTrend} tone="emerald" icon={<ShieldCheck className="h-5 w-5" />} />
        </div>

        <Panel
          title="风险走势与质检吞吐"
          extra={<span className="text-xs text-slate-400">最近 7 天</span>}
          className="min-h-0 flex-1"
        >
          <div className="grid h-full grid-cols-[1.2fr_0.8fr] gap-5">
            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-800">合规得分趋势</div>
                  <div className="text-xs text-slate-500">用于主管快速判断团队波动区间</div>
                </div>
                <TrendingUp className="h-4 w-4 text-sky-600" />
              </div>
              <div className="space-y-3">
                {TREND_DATA.slice(-7).map((item) => (
                  <div key={item.date} className="grid grid-cols-[72px_1fr_58px] items-center gap-3">
                    <span className="text-xs text-slate-500">{item.date.slice(5)}</span>
                    <div className="h-2 rounded-full bg-white">
                      <div className="h-2 rounded-full bg-sky-500" style={{ width: `${item.score}%` }} />
                    </div>
                    <span className="text-right text-xs font-semibold text-slate-700">{item.score}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-[24px] border border-slate-200 bg-[#fffaf5] p-5">
              <div>
                <div className="text-sm font-semibold text-slate-800">今日重点待办</div>
                <div className="text-xs text-slate-500">优先处理高风险与申诉积压</div>
              </div>
              <ActionCard
                tone="rose"
                title="高风险案件优先处理"
                description="把高风险案件作为主管晨会后的第一处理队列。"
                actionLabel="查看案件"
                onClick={() => onOpenCase(highRiskCases[0]?.id ?? MOCK_CASES[0].id)}
              />
              <ActionCard
                tone="amber"
                title="申诉复核待办"
                description="当前有多条申诉等待主管或质检员复核。"
                actionLabel="进入复核"
                onClick={onOpenAppeals}
              />
              <ActionCard
                tone="blue"
                title="低分坐席辅导"
                description="结合报告证据，针对性复盘服务态度与高危话术问题。"
                actionLabel="查看排行"
                onClick={() => onOpenCase(MOCK_CASES[1]?.id ?? MOCK_CASES[0].id)}
              />
            </div>
          </div>
        </Panel>
      </section>

      <section className="flex min-h-0 flex-col gap-6 overflow-hidden">
        <Panel title="百工 Agent 执行总览" extra={<span className="text-xs text-slate-400">应用系统消费智能体结果</span>}>
          <AgentStatusBoard items={buildAgentExecutionItems(MOCK_CASES[0], true, true)} />
        </Panel>

        <Panel title="团队表现排行" extra={<span className="text-xs text-slate-400">按平均得分</span>} className="min-h-0 flex-1">
          <div className="space-y-3">
            {AGENT_PERFORMANCE.slice(0, 5).map((item) => (
              <div key={item.agentId} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <div className="text-sm font-semibold text-slate-800">{item.agentName}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    合规率 {item.complianceRate}% · 处理 {item.totalCases} 单
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold text-slate-900">{item.avgScore}</div>
                  <div className="text-xs text-slate-400">平均分</div>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="高风险案件队列" extra={<span className="text-xs text-slate-400">点击进入详情</span>} className="min-h-0 flex-[1.2]">
          <div className="space-y-3">
            {highRiskCases.map((item) => (
              <button
                key={item.id}
                onClick={() => onOpenCase(item.id)}
                className="flex w-full items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-4 text-left transition hover:border-rose-300 hover:bg-rose-100/60"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">{item.caseNo}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    {item.name} · {item.agentName} · {item.callDate}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge tone="rose">{item.riskLevel}风险</Badge>
                  <span className="text-sm font-semibold text-rose-700">{item.totalScore} 分</span>
                </div>
              </button>
            ))}
          </div>
        </Panel>
      </section>
    </div>
  );
};

const CasesListView: React.FC<{
  cases: CaseData[];
  searchText: string;
  riskFilter: '全部' | RiskLevel;
  statusFilter: '全部' | CaseData['status'];
  onSearchChange: (value: string) => void;
  onRiskChange: (value: '全部' | RiskLevel) => void;
  onStatusChange: (value: '全部' | CaseData['status']) => void;
  onOpenCase: (caseId: string, nextTab?: DetailTab) => void;
}> = ({ cases, searchText, riskFilter, statusFilter, onSearchChange, onRiskChange, onStatusChange, onOpenCase }) => {
  return (
    <div className="flex h-full flex-col gap-5 overflow-hidden">
      <Panel title="筛选与批量处理" extra={<span className="text-xs text-slate-400">共 {cases.length} 条结果</span>}>
        <div className="grid grid-cols-[1.6fr_repeat(2,180px)_auto] gap-4">
          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={searchText}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="搜索案件编号 / 客户 / 坐席"
              className="h-12 w-full bg-transparent text-sm outline-none"
            />
          </label>

          <Select
            icon={<Filter className="h-4 w-4" />}
            value={riskFilter}
            onChange={(event) => onRiskChange(event.target.value as '全部' | RiskLevel)}
            options={['全部', '高', '中', '低']}
          />
          <Select
            icon={<Clock3 className="h-4 w-4" />}
            value={statusFilter}
            onChange={(event) => onStatusChange(event.target.value as '全部' | CaseData['status'])}
            options={['全部', '待处理', '处理中', '已完成', '已归档']}
          />
          <div className="flex items-center justify-end gap-3">
            <button className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50">重置筛选</button>
            <button className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white">导出报告</button>
          </div>
        </div>
      </Panel>

      <Panel title="案件工作队列" className="min-h-0 flex-1">
        <div className="min-h-0 overflow-auto">
          <table className="min-w-full border-separate border-spacing-y-3 text-left">
            <thead className="text-xs uppercase tracking-[0.18em] text-slate-400">
              <tr>
                <th className="px-4 py-2 font-semibold">案件编号</th>
                <th className="px-4 py-2 font-semibold">客户</th>
                <th className="px-4 py-2 font-semibold">坐席</th>
                <th className="px-4 py-2 font-semibold">通话</th>
                <th className="px-4 py-2 font-semibold">分数</th>
                <th className="px-4 py-2 font-semibold">风险</th>
                <th className="px-4 py-2 font-semibold">状态</th>
                <th className="px-4 py-2 font-semibold">操作</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((item) => (
                <tr key={item.id} className="rounded-2xl bg-white shadow-sm">
                  <td className="rounded-l-2xl px-4 py-4">
                    <div className="font-semibold text-slate-800">{item.caseNo}</div>
                    <div className="mt-1 text-xs text-slate-500">{item.callDate}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-medium text-slate-700">{item.name}</div>
                    <div className="mt-1 text-xs text-slate-500">{item.phone}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-sm font-medium text-slate-700">{item.agentName}</div>
                    <div className="mt-1 text-xs text-slate-500">{item.agentId}</div>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    <div>{item.duration}</div>
                    <div className="mt-1 text-xs text-slate-500">{item.callTime}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-lg font-semibold text-slate-900">{item.totalScore}</div>
                  </td>
                  <td className="px-4 py-4">
                    <Badge tone={riskTone(item.riskLevel)}>{item.riskLevel}风险</Badge>
                  </td>
                  <td className="px-4 py-4">
                    <Badge tone="slate">{item.status}</Badge>
                  </td>
                  <td className="rounded-r-2xl px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => onOpenCase(item.id)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                        查看详情
                      </button>
                      <button onClick={() => onOpenCase(item.id, 'report')} className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white">
                        查看报告
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
};

const CaseDetailView: React.FC<{
  caseItem: CaseData;
  detailTab: DetailTab;
  onTabChange: (tab: DetailTab) => void;
  onStartCall: () => void;
  onStopCall: () => void;
  onOpenReport: () => void;
  isLiveMode: boolean;
  liveTranscript: LiveTranscriptItem[];
  alerts: LiveAlert[];
  emotionScore: number;
  sopList: SopItem[];
  isCallFinished: boolean;
  debtorProfile: { repaymentWill: string; ability: string; tags: DebtorTag[] } | null;
}> = ({
  caseItem,
  detailTab,
  onTabChange,
  onStartCall,
  onStopCall,
  onOpenReport,
  isLiveMode,
  liveTranscript,
  alerts,
  emotionScore,
  sopList,
  isCallFinished,
  debtorProfile,
}) => {
  return (
    <div className="flex h-full flex-col gap-5 overflow-hidden">
      <Panel title="案件摘要与处理动作">
        <div className="grid grid-cols-[1.35fr_1fr] gap-5">
          <div className="grid grid-cols-4 gap-3">
            <MetricBox label="案件编号" value={caseItem.caseNo} />
            <MetricBox label="客户" value={caseItem.name} />
            <MetricBox label="质检得分" value={`${caseItem.totalScore} 分`} />
            <MetricBox label="风险等级" value={`${caseItem.riskLevel}风险`} />
          </div>
          <div className="flex items-center justify-end gap-3">
            <button onClick={onOpenReport} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
              查看质检报告
            </button>
            {!isLiveMode ? (
              <button onClick={onStartCall} className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white">
                <Phone className="h-4 w-4" />
                进入实时质检台
              </button>
            ) : (
              <button onClick={onStopCall} className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-4 py-3 text-sm font-medium text-white">
                <AlertTriangle className="h-4 w-4" />
                结束会话
              </button>
            )}
          </div>
        </div>
      </Panel>

      <div className="flex items-center gap-2 rounded-[24px] border border-slate-200 bg-white p-2 shadow-sm">
        <DetailTabButton active={detailTab === 'overview'} label="概览" onClick={() => onTabChange('overview')} />
        <DetailTabButton active={detailTab === 'live'} label="实时质检台" onClick={() => onTabChange('live')} />
        <DetailTabButton active={detailTab === 'report'} label="质检报告" onClick={onOpenReport} />
      </div>

      {detailTab === 'overview' && (
        <div className="grid min-h-0 flex-1 grid-cols-[0.9fr_1.25fr_0.9fr] gap-5 overflow-hidden">
          <Panel title="基础信息与时间轴" className="min-h-0">
            <div className="space-y-5">
              <InfoBlock
                items={[
                  ['坐席', `${caseItem.agentName} / ${caseItem.agentId}`],
                  ['所属团队', '催收一部'],
                  ['通话时间', `${caseItem.callDate} ${caseItem.callTime}`],
                  ['通话时长', caseItem.duration],
                  ['欠款金额', `${caseItem.overdueAmount.toLocaleString()} 元`],
                  ['逾期天数', `${caseItem.overdueDays} 天`],
                ]}
              />
              <div>
                <div className="mb-3 text-sm font-semibold text-slate-800">证据时间轴</div>
                <div className="space-y-3">
                  {caseItem.violations.length > 0 ? (
                    caseItem.violations.map((item) => (
                      <div key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-slate-800">{item.rule}</span>
                          <Badge tone={severityTone(item.severity)}>{item.severity}</Badge>
                        </div>
                        <div className="mt-2 text-xs text-slate-500">发生时间 {item.timestamp}s</div>
                        <p className="mt-3 text-sm text-slate-700">{item.evidence}</p>
                      </div>
                    ))
                  ) : (
                    <EmptyState title="暂无违规项" description="该案件当前未发现明显高危违规，可继续抽检与复核。" />
                  )}
                </div>
              </div>
            </div>
          </Panel>

          <Panel title="通话转写与证据片段" className="min-h-0">
            <div className="space-y-3 overflow-auto">
              {caseItem.segments.map((segment) => (
                <div
                  key={segment.id}
                  className={`rounded-[22px] border px-4 py-4 ${
                    segment.speaker === 'agent'
                      ? 'border-sky-200 bg-sky-50'
                      : 'border-emerald-200 bg-emerald-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      {segment.speaker === 'agent' ? '坐席发言' : '客户发言'}
                    </span>
                    <span className="text-xs text-slate-500">{segment.start}s - {segment.end}s</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-800">{segment.text}</p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="结论摘要与处理动作" className="min-h-0">
            <div className="space-y-4">
              <div className="rounded-[24px] border border-slate-200 bg-[#f8fbff] p-4">
                <div className="text-sm font-semibold text-slate-800">Agent 执行链路</div>
                <div className="mt-3">
                  <AgentStatusBoard items={buildAgentExecutionItems(caseItem, isLiveMode, isCallFinished)} compact />
                </div>
              </div>

              <div className="rounded-[24px] border border-slate-200 bg-[#f7fafc] p-4">
                <div className="text-sm font-semibold text-slate-800">系统初判</div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <InfoMini label="总分" value={`${caseItem.totalScore} 分`} />
                  <InfoMini label="风险等级" value={`${caseItem.riskLevel}风险`} />
                  <InfoMini label="还款意愿" value={caseItem.repaymentWill} />
                  <InfoMini label="投诉风险" value={caseItem.complaintRisk} />
                </div>
              </div>

              <div className="rounded-[24px] border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-800">画像标签</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {caseItem.tags.map((tagItem) => (
                    <span key={tagItem} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {tagItem}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-[24px] border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-800">处理建议</div>
                <ul className="mt-3 space-y-3 text-sm text-slate-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
                    优先确认高危话术是否构成红线违规。
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
                    若客户已投诉，建议升级主管复核并补充备注。
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
                    对误判项需保留证据并同步回写规则优化建议。
                  </li>
                </ul>
              </div>

              <div className="rounded-[24px] border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-800">证据来源与可追溯</div>
                <div className="mt-3">
                  <TraceabilityPanel items={buildTraceabilityItems(caseItem)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  保存草稿
                </button>
                <button className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white">提交复核结论</button>
              </div>
            </div>
          </Panel>
        </div>
      )}

      {detailTab === 'live' && (
        <LiveWorkbench
          caseItem={caseItem}
          isLiveMode={isLiveMode}
          liveTranscript={liveTranscript}
          alerts={alerts}
          emotionScore={emotionScore}
          sopList={sopList}
          isCallFinished={isCallFinished}
          debtorProfile={debtorProfile}
          onStartCall={onStartCall}
          onStopCall={onStopCall}
        />
      )}
    </div>
  );
};

const LiveWorkbench: React.FC<{
  caseItem: CaseData;
  isLiveMode: boolean;
  liveTranscript: LiveTranscriptItem[];
  alerts: LiveAlert[];
  emotionScore: number;
  sopList: SopItem[];
  isCallFinished: boolean;
  debtorProfile: { repaymentWill: string; ability: string; tags: DebtorTag[] } | null;
  onStartCall: () => void;
  onStopCall: () => void;
}> = ({ caseItem, isLiveMode, liveTranscript, alerts, emotionScore, sopList, isCallFinished, debtorProfile, onStartCall, onStopCall }) => {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[1.4fr_0.95fr] gap-5 overflow-hidden">
      <section className="flex min-h-0 flex-col gap-5 overflow-hidden">
        <Panel title="实时作业上下文" extra={<span className="text-xs text-slate-400">{caseItem.caseNo}</span>}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-semibold text-slate-900">{caseItem.name}</div>
              <div className="mt-1 text-sm text-slate-500">
                坐席 {caseItem.agentName} · 逾期 {caseItem.overdueDays} 天 · 金额 {caseItem.overdueAmount.toLocaleString()} 元
              </div>
            </div>
            {!isLiveMode ? (
              <button onClick={onStartCall} className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white">
                <Headphones className="h-4 w-4" />
                开始监听
              </button>
            ) : (
              <button onClick={onStopCall} className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-4 py-3 text-sm font-medium text-white">
                <AlertTriangle className="h-4 w-4" />
                暂停监听
              </button>
            )}
          </div>
        </Panel>

        <Panel title="SOP 执行进度" className="shrink-0">
          <div className="grid grid-cols-4 gap-3">
            {sopList.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl border px-4 py-3 ${item.completed ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}
              >
                <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                  {item.completed ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Clock3 className="h-4 w-4 text-slate-400" />}
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="实时转写流" extra={<span className="text-xs text-slate-400">非模态提醒，不遮挡主要作业区</span>} className="min-h-0 flex-1">
          <div className="space-y-3 overflow-auto">
            {liveTranscript.length > 0 ? (
              liveTranscript.map((item, index) => (
                <div
                  key={`${item.timestamp}-${index}`}
                  className={`rounded-[22px] border px-4 py-4 ${
                    item.speaker === 'agent' ? 'border-sky-200 bg-sky-50' : 'border-emerald-200 bg-emerald-50'
                  }`}
                >
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    {item.speaker === 'agent' ? '坐席发言' : '客户发言'}
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-800">{item.text}</p>
                </div>
              ))
            ) : (
              <EmptyState title="等待接入通话流" description="开始监听后，实时转写、预警和情绪分值会同步显示。" />
            )}
          </div>
        </Panel>
      </section>

      <section className="flex min-h-0 flex-col gap-5 overflow-hidden">
        <Panel title="实时预警与纠偏建议" className="min-h-0 flex-1">
          <div className="space-y-3 overflow-auto">
            {alerts.length > 0 ? (
              alerts.map((item) => (
                <div key={item.id} className="rounded-[24px] border border-rose-200 bg-rose-50 p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold text-rose-700">{item.rule}</div>
                    <Badge tone="rose">严重预警</Badge>
                  </div>
                  <p className="mt-3 text-sm text-slate-700">{item.evidence}</p>
                  <div className="mt-3 rounded-2xl border border-indigo-100 bg-white/80 p-3 text-sm text-indigo-700">
                    <span className="font-semibold">纠偏建议：</span>
                    {item.nba}
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="暂无实时预警" description="当前会话中尚未命中高危规则。" />
            )}
          </div>
        </Panel>

        <Panel title="情绪、画像与 Agent 来源" className="min-h-0 flex-[0.95]">
          <div className="space-y-4">
            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between text-sm font-medium text-slate-700">
                <span>实时情绪压力</span>
                <span>{emotionScore}</span>
              </div>
              <div className="mt-3 h-3 rounded-full bg-white">
                <div
                  className={`h-3 rounded-full ${emotionScore > 60 ? 'bg-emerald-500' : emotionScore > 40 ? 'bg-amber-500' : 'bg-rose-500'}`}
                  style={{ width: `${emotionScore}%` }}
                />
              </div>
            </div>

            {isCallFinished && debtorProfile ? (
              <div className="rounded-[24px] border border-slate-200 bg-[#f8fbff] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <BrainCircuit className="h-4 w-4 text-sky-600" />
                  离线画像摘要
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <InfoMini label="还款意愿" value={debtorProfile.repaymentWill} />
                  <InfoMini label="偿付能力" value={debtorProfile.ability} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {debtorProfile.tags.map((item) => (
                    <span key={item.label} className={`rounded-full px-3 py-1 text-xs font-medium ${item.color}`}>
                      {item.category} · {item.label}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState title="通话后画像待生成" description="结束会话后自动生成离线画像与补充标签。" />
            )}

            <div className="rounded-[24px] border border-slate-200 bg-white p-4">
              <div className="text-sm font-semibold text-slate-800">可追溯来源</div>
              <div className="mt-3">
                <TraceabilityPanel items={buildTraceabilityItems(caseItem)} compact />
              </div>
            </div>
          </div>
        </Panel>
      </section>
    </div>
  );
};

const ReportView: React.FC<{ caseItem: CaseData; onBackToCase: () => void }> = ({ caseItem, onBackToCase }) => {
  return (
    <div className="flex h-full flex-col gap-5 overflow-hidden">
      <Panel
        title="正式质检报告"
        extra={
          <button onClick={onBackToCase} className="rounded-2xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
            返回案件详情
          </button>
        }
      >
        <div className="grid grid-cols-4 gap-4">
          <MetricBox label="报告状态" value="人工复核中" />
          <MetricBox label="案件编号" value={caseItem.caseNo} />
          <MetricBox label="总分" value={`${caseItem.totalScore} 分`} />
          <MetricBox label="风险" value={`${caseItem.riskLevel}风险`} />
        </div>
      </Panel>

      <div className="grid min-h-0 flex-1 grid-cols-[0.9fr_1.1fr_1fr] gap-5 overflow-hidden">
        <Panel title="评分与结论摘要" className="min-h-0">
          <div className="space-y-4">
            <InfoBlock
              items={[
                ['系统初判', caseItem.riskLevel === '高' ? '建议主管优先复核' : '建议常规抽检'],
                ['还款意愿', caseItem.repaymentWill],
                ['投诉风险', caseItem.complaintRisk],
                ['后续动作', caseItem.todoItems],
              ]}
            />
            <button className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white">确认报告</button>
          </div>
        </Panel>

        <Panel title="违规项与证据依据" className="min-h-0">
          <div className="space-y-3 overflow-auto">
            {caseItem.violations.length > 0 ? (
              caseItem.violations.map((item) => (
                <div key={item.id} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-slate-800">{item.rule}</div>
                      <div className="mt-1 text-xs text-slate-500">扣分 {item.deduction} 分 · {item.timestamp}s</div>
                    </div>
                    <Badge tone={severityTone(item.severity)}>{item.severity}</Badge>
                  </div>
                  <p className="mt-3 text-sm text-slate-700">{item.description}</p>
                  <div className="mt-3 rounded-2xl border border-white bg-white px-3 py-3 text-sm text-slate-700">{item.evidence}</div>
                </div>
              ))
            ) : (
              <EmptyState title="暂无扣分项" description="当前案件未发现可确认的违规证据。" />
            )}
          </div>
        </Panel>

        <Panel title="复核记录与申诉准备" className="min-h-0">
          <div className="space-y-4">
            <div className="rounded-[24px] border border-slate-200 bg-[#f8fbff] p-4">
              <div className="text-sm font-semibold text-slate-800">报告 Agent 链路</div>
              <div className="mt-3">
                <AgentStatusBoard items={buildAgentExecutionItems(caseItem, false, true)} compact />
              </div>
            </div>
            <div className="rounded-[24px] border border-slate-200 bg-white p-4">
              <div className="text-sm font-semibold text-slate-800">证据来源与知识引用</div>
              <div className="mt-3">
                <TraceabilityPanel items={buildTraceabilityItems(caseItem)} compact />
              </div>
            </div>
            <TimelineItem
              title="系统初判生成"
              time={`${caseItem.callDate} ${caseItem.callTime}`}
              description="自动生成评分明细、风险等级和画像标签。"
            />
            <TimelineItem title="质检员待确认" time="待处理" description="请逐条确认高危问题与扣分依据。" />
            <TimelineItem title="坐席可申诉" time="确认后开放" description="报告确认后对本人案件开放申诉入口。" />
          </div>
        </Panel>
      </div>
    </div>
  );
};

const AppealsView: React.FC<{
  appeals: AppealItem[];
  selectedAppeal: AppealItem;
  onSelectAppeal: (appealId: string) => void;
}> = ({ appeals, selectedAppeal, onSelectAppeal }) => {
  return (
    <div className="grid h-full grid-cols-[0.95fr_1.15fr] gap-5 overflow-hidden">
      <Panel title="申诉队列" extra={<Badge tone="amber">{appeals.filter((item) => item.status === 'pending').length} 待处理</Badge>} className="min-h-0">
        <div className="space-y-3 overflow-auto">
          {appeals.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelectAppeal(item.id)}
              className={`w-full rounded-[24px] border px-4 py-4 text-left transition ${
                item.id === selectedAppeal.id ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">{item.caseNo}</div>
                <span className={`text-xs ${item.id === selectedAppeal.id ? 'text-slate-300' : 'text-slate-400'}`}>{item.submitTime}</span>
              </div>
              <div className={`mt-2 text-sm ${item.id === selectedAppeal.id ? 'text-slate-200' : 'text-slate-600'}`}>
                {item.agentName} · {item.ruleName}
              </div>
            </button>
          ))}
        </div>
      </Panel>

      <Panel title="申诉详情与复核结论" className="min-h-0">
        <div className="grid h-full grid-rows-[auto_auto_1fr_auto] gap-4">
          <div className="grid grid-cols-3 gap-4">
            <MetricBox label="申诉单号" value={selectedAppeal.id} />
            <MetricBox label="关联案件" value={selectedAppeal.caseNo} />
            <MetricBox label="当前状态" value={appealStatusLabel(selectedAppeal.status)} />
          </div>

          <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
            <div className="text-sm font-semibold text-slate-800">申诉理由</div>
            <p className="mt-3 text-sm leading-6 text-slate-700">{selectedAppeal.appealReason ?? '该申诉已完成处理，详见复核意见。'}</p>
          </div>

          <div className="grid min-h-0 grid-cols-2 gap-4 overflow-hidden">
            <div className="rounded-[24px] border border-slate-200 bg-white p-4">
              <div className="text-sm font-semibold text-slate-800">原证据片段</div>
              <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">{selectedAppeal.evidence}</div>
            </div>
            <div className="rounded-[24px] border border-slate-200 bg-white p-4">
              <div className="text-sm font-semibold text-slate-800">复核意见</div>
              <textarea
                defaultValue={selectedAppeal.reviewComment ?? '建议主管结合录音与上下文判断是否维持原判。'}
                className="mt-3 h-44 w-full rounded-2xl border border-slate-200 p-4 text-sm outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3">
            <button className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700">退回补充说明</button>
            <button className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700">维持原判</button>
            <button className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700">部分调整</button>
            <button className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white">提交复核结果</button>
          </div>
        </div>
      </Panel>
    </div>
  );
};

const TagsView: React.FC<{ rules: QCConfig[] }> = ({ rules }) => {
  const tags = Array.from(new Set(rules.flatMap((item) => item.linkedTags ?? [])));

  return (
    <Panel title="标签资产清单" extra={<button className="rounded-2xl bg-slate-900 px-4 py-2 text-xs font-medium text-white">新建标签</button>} className="h-full">
      <div className="grid grid-cols-3 gap-4">
        {tags.map((tagItem) => (
          <div key={tagItem} className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900">{tagItem}</div>
              <Tag className="h-4 w-4 text-slate-400" />
            </div>
            <div className="mt-3 text-xs leading-5 text-slate-500">用于画像展示、规则关联和质检报告中的业务解释。</div>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
              <span>启用状态</span>
              <Badge tone="emerald">已启用</Badge>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
};

const RulesView: React.FC<{ rules: QCConfig[] }> = ({ rules }) => {
  return (
    <Panel title="质检规则配置" extra={<button className="rounded-2xl bg-slate-900 px-4 py-2 text-xs font-medium text-white">新建规则</button>} className="h-full">
      <div className="overflow-auto">
        <table className="min-w-full border-separate border-spacing-y-3">
          <thead className="text-left text-xs uppercase tracking-[0.18em] text-slate-400">
            <tr>
              <th className="px-4 py-2">规则编码</th>
              <th className="px-4 py-2">规则名称</th>
              <th className="px-4 py-2">级别</th>
              <th className="px-4 py-2">扣分</th>
              <th className="px-4 py-2">关联标签</th>
              <th className="px-4 py-2">状态</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((item) => (
              <tr key={item.id} className="bg-slate-50">
                <td className="rounded-l-2xl px-4 py-4 text-sm font-semibold text-slate-800">{item.code}</td>
                <td className="px-4 py-4">
                  <div className="text-sm font-medium text-slate-800">{item.name}</div>
                  <div className="mt-1 text-xs text-slate-500">{item.desc}</div>
                </td>
                <td className="px-4 py-4">
                  <Badge tone={severityTone(item.severity)}>{item.severity}</Badge>
                </td>
                <td className="px-4 py-4 text-sm text-slate-700">{item.deduction} 分</td>
                <td className="px-4 py-4 text-sm text-slate-600">{(item.linkedTags ?? []).join(' / ') || '未关联'}</td>
                <td className="rounded-r-2xl px-4 py-4">
                  <Badge tone={item.isActive ? 'emerald' : 'slate'}>{item.isActive ? '启用中' : '未启用'}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
};

const UsersView: React.FC<{ users: User[] }> = ({ users }) => {
  return (
    <Panel title="用户与权限管理" extra={<button className="rounded-2xl bg-slate-900 px-4 py-2 text-xs font-medium text-white">新增用户</button>} className="h-full">
      <div className="overflow-auto">
        <table className="min-w-full border-separate border-spacing-y-3">
          <thead className="text-left text-xs uppercase tracking-[0.18em] text-slate-400">
            <tr>
              <th className="px-4 py-2">姓名</th>
              <th className="px-4 py-2">账号</th>
              <th className="px-4 py-2">角色</th>
              <th className="px-4 py-2">部门</th>
              <th className="px-4 py-2">状态</th>
              <th className="px-4 py-2">最近登录</th>
            </tr>
          </thead>
          <tbody>
            {users.map((item) => (
              <tr key={item.id} className="bg-slate-50">
                <td className="rounded-l-2xl px-4 py-4">
                  <div className="text-sm font-semibold text-slate-800">{item.name}</div>
                  <div className="mt-1 text-xs text-slate-500">{item.phone}</div>
                </td>
                <td className="px-4 py-4 text-sm text-slate-700">{item.username}</td>
                <td className="px-4 py-4 text-sm text-slate-700">{roleLabel(item.role)}</td>
                <td className="px-4 py-4 text-sm text-slate-700">{item.department}</td>
                <td className="px-4 py-4">
                  <Badge tone={item.status === 'active' ? 'emerald' : 'slate'}>{item.status === 'active' ? '启用中' : '停用中'}</Badge>
                </td>
                <td className="rounded-r-2xl px-4 py-4 text-sm text-slate-700">{item.lastLogin}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
};

const Panel: React.FC<{
  title: string;
  extra?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}> = ({ title, extra, className = '', children }) => (
  <section className={`rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
    <div className="mb-5 flex items-center justify-between gap-3">
      <div className="text-sm font-semibold text-slate-900">{title}</div>
      {extra}
    </div>
    <div className="min-h-0">{children}</div>
  </section>
);

const StatCard: React.FC<{
  label: string;
  value: string;
  delta: string;
  tone: 'blue' | 'rose' | 'amber' | 'emerald';
  icon: React.ReactNode;
}> = ({ label, value, delta, tone, icon }) => {
  const toneClass = {
    blue: 'bg-sky-50 text-sky-700',
    rose: 'bg-rose-50 text-rose-700',
    amber: 'bg-amber-50 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
  }[tone];

  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className={`rounded-2xl p-3 ${toneClass}`}>{icon}</div>
        <span className="text-xs font-medium text-slate-400">{delta}</span>
      </div>
      <div className="mt-5 text-sm text-slate-500">{label}</div>
      <div className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</div>
    </div>
  );
};

const ActionCard: React.FC<{
  tone: 'blue' | 'rose' | 'amber';
  title: string;
  description: string;
  actionLabel: string;
  onClick: () => void;
}> = ({ tone, title, description, actionLabel, onClick }) => {
  const toneClass = {
    blue: 'border-sky-200 bg-sky-50',
    rose: 'border-rose-200 bg-rose-50',
    amber: 'border-amber-200 bg-amber-50',
  }[tone];

  return (
    <div className={`rounded-[24px] border p-4 ${toneClass}`}>
      <div className="text-sm font-semibold text-slate-900">{title}</div>
      <div className="mt-2 text-xs leading-5 text-slate-600">{description}</div>
      <button onClick={onClick} className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-slate-900">
        {actionLabel}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
};

const Select: React.FC<{
  icon: React.ReactNode;
  value: string;
  onChange: React.ChangeEventHandler<HTMLSelectElement>;
  options: string[];
}> = ({ icon, value, onChange, options }) => (
  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-600">
    {icon}
    <select value={value} onChange={onChange} className="h-12 w-full bg-transparent outline-none">
      {options.map((item) => (
        <option key={item} value={item}>
          {item}
        </option>
      ))}
    </select>
  </label>
);

const Badge: React.FC<{ tone: 'slate' | 'rose' | 'amber' | 'emerald' | 'sky'; children: React.ReactNode }> = ({
  tone,
  children,
}) => {
  const toneClass = {
    slate: 'bg-slate-100 text-slate-700',
    rose: 'bg-rose-100 text-rose-700',
    amber: 'bg-amber-100 text-amber-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    sky: 'bg-sky-100 text-sky-700',
  }[tone];

  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${toneClass}`}>{children}</span>;
};

const MetricBox: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4">
    <div className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</div>
    <div className="mt-2 text-sm font-semibold text-slate-900">{value}</div>
  </div>
);

const InfoBlock: React.FC<{ items: [string, string][] }> = ({ items }) => (
  <div className="space-y-3">
    {items.map(([label, value]) => (
      <div key={label} className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <span className="text-sm text-slate-500">{label}</span>
        <span className="text-right text-sm font-medium text-slate-800">{value}</span>
      </div>
    ))}
  </div>
);

const InfoMini: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3">
    <div className="text-xs text-slate-400">{label}</div>
    <div className="mt-1 text-sm font-semibold text-slate-800">{value}</div>
  </div>
);

const TimelineItem: React.FC<{ title: string; time: string; description: string }> = ({ title, time, description }) => (
  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
    <div className="flex items-center justify-between">
      <div className="text-sm font-semibold text-slate-800">{title}</div>
      <div className="text-xs text-slate-500">{time}</div>
    </div>
    <p className="mt-3 text-sm text-slate-600">{description}</p>
  </div>
);

const EmptyState: React.FC<{ title: string; description: string }> = ({ title, description }) => (
  <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-[24px] border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
    <MessageSquare className="h-10 w-10 text-slate-300" />
    <div className="mt-4 text-sm font-semibold text-slate-700">{title}</div>
    <div className="mt-2 max-w-sm text-sm leading-6 text-slate-500">{description}</div>
  </div>
);

const AgentStatusBoard: React.FC<{
  items: { name: string; stage: string; output: string; source: string }[];
  compact?: boolean;
}> = ({ items, compact = false }) => (
  <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-1'}`}>
    {items.map((item) => (
      <div key={item.name} className="rounded-[20px] border border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-semibold text-slate-800">{item.name}</div>
          <Badge tone={agentStageTone(item.stage)}>{item.stage}</Badge>
        </div>
        <div className="mt-2 text-xs text-slate-500">输入来源：{item.source}</div>
        <div className="mt-2 text-sm text-slate-700">输出对象：{item.output}</div>
      </div>
    ))}
  </div>
);

const TraceabilityPanel: React.FC<{ items: { label: string; value: string }[]; compact?: boolean }> = ({ items, compact = false }) => (
  <div className={compact ? 'space-y-2' : 'space-y-3'}>
    {items.map((item) => (
      <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
        <div className="text-xs uppercase tracking-[0.16em] text-slate-400">{item.label}</div>
        <div className="mt-2 text-sm leading-6 text-slate-700">{item.value}</div>
      </div>
    ))}
  </div>
);

const DetailTabButton: React.FC<{ active: boolean; label: string; onClick: () => void }> = ({ active, label, onClick }) => (
  <button
    onClick={onClick}
    className={`rounded-[18px] px-5 py-3 text-sm font-medium transition ${
      active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
    }`}
  >
    {label}
  </button>
);

const roleLabel = (role: UserRole) => {
  if (role === 'supervisor') return '催收主管';
  if (role === 'admin') return '系统管理员';
  return '催收坐席';
};

const riskTone = (risk: RiskLevel): 'rose' | 'amber' | 'sky' => {
  if (risk === '高') return 'rose';
  if (risk === '中') return 'amber';
  return 'sky';
};

const severityTone = (severity: string): 'rose' | 'amber' | 'slate' => {
  if (severity.includes('严重')) return 'rose';
  if (severity.includes('一般')) return 'amber';
  return 'slate';
};

const appealStatusLabel = (status: AppealItem['status']) => {
  if (status === 'pending') return '待处理';
  if (status === 'approved') return '已通过';
  return '已驳回';
};

const agentStageTone = (stage: string): 'emerald' | 'amber' | 'sky' | 'slate' => {
  if (stage.includes('完成') || stage.includes('生成')) return 'emerald';
  if (stage.includes('执行') || stage.includes('排队')) return 'amber';
  if (stage.includes('待触发') || stage.includes('待执行')) return 'sky';
  return 'slate';
};

export default App;
