import React from 'react';
import {
  AlertTriangle,
  ChevronDown,
  FileBarChart,
  Gavel,
  LayoutDashboard,
  ShieldCheck,
  Tag,
  Users,
} from 'lucide-react';
import { UserRole } from '../types';

type AppView =
  | 'dashboard'
  | 'cases-list'
  | 'case-detail'
  | 'cases-report'
  | 'appeals'
  | 'tags'
  | 'rules'
  | 'users';

interface SidebarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  pendingAppealCount?: number;
}

const Sidebar: React.FC<SidebarProps> = ({
  currentRole,
  onRoleChange,
  activeView,
  onViewChange,
  pendingAppealCount = 0,
}) => {
  const isAdmin = currentRole === 'admin';
  const isCaseRelated = activeView === 'cases-list' || activeView === 'case-detail' || activeView === 'cases-report';

  const cycleRole = () => {
    const roles: UserRole[] = ['supervisor', 'admin', 'agent'];
    const currentIndex = roles.indexOf(currentRole);
    onRoleChange(roles[(currentIndex + 1) % roles.length]);
  };

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-slate-200 bg-[#f7fafc] px-4 py-5">
      <div className="rounded-[28px] border border-slate-200 bg-white px-5 py-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-slate-900 p-3 text-white">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="text-lg font-semibold tracking-tight text-slate-900">AI 质检运营平台</div>
            <div className="mt-1 text-[11px] uppercase tracking-[0.18em] text-slate-400">Collection QC Workspace</div>
          </div>
        </div>
      </div>

      <button
        onClick={cycleRole}
        className="mt-4 flex items-center justify-between rounded-[24px] border border-slate-200 bg-white px-4 py-4 text-left shadow-sm transition hover:border-slate-300"
      >
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-slate-400">当前角色</div>
          <div className="mt-1 text-sm font-semibold text-slate-800">
            {currentRole === 'supervisor' ? '催收主管' : currentRole === 'admin' ? '系统管理员' : '催收坐席'}
          </div>
        </div>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>

      <nav className="mt-5 flex-1 space-y-4 overflow-auto">
        <NavGroup title="工作台">
          <NavItem
            icon={<LayoutDashboard className="h-4 w-4" />}
            label="数据概览"
            active={activeView === 'dashboard'}
            onClick={() => onViewChange('dashboard')}
          />
          <NavItem
            icon={<FileBarChart className="h-4 w-4" />}
            label="案件中心"
            active={isCaseRelated}
            onClick={() => onViewChange('cases-list')}
          />
          {isCaseRelated && (
            <div className="mt-2 space-y-2 pl-10">
              <SubNavItem label="案件列表" active={activeView === 'cases-list'} onClick={() => onViewChange('cases-list')} />
              <SubNavItem label="案件详情" active={activeView === 'case-detail'} onClick={() => onViewChange('case-detail')} />
              <SubNavItem label="质检报告" active={activeView === 'cases-report'} onClick={() => onViewChange('cases-report')} />
            </div>
          )}
          <NavItem
            icon={<Gavel className="h-4 w-4" />}
            label="申诉复核"
            active={activeView === 'appeals'}
            onClick={() => onViewChange('appeals')}
            badge={pendingAppealCount > 0 ? pendingAppealCount : undefined}
          />
        </NavGroup>

        <NavGroup title="规则与配置">
          <NavItem
            icon={<Tag className="h-4 w-4" />}
            label="标签库"
            active={activeView === 'tags'}
            onClick={() => onViewChange('tags')}
          />
          <NavItem
            icon={<AlertTriangle className="h-4 w-4" />}
            label="规则配置"
            active={activeView === 'rules'}
            onClick={() => onViewChange('rules')}
          />
          {isAdmin && (
            <NavItem
              icon={<Users className="h-4 w-4" />}
              label="用户管理"
              active={activeView === 'users'}
              onClick={() => onViewChange('users')}
            />
          )}
        </NavGroup>
      </nav>

      <div className="rounded-[24px] border border-slate-200 bg-white px-4 py-4 shadow-sm">
        <div className="text-xs uppercase tracking-[0.18em] text-slate-400">今日重点</div>
        <div className="mt-3 space-y-3 text-sm text-slate-600">
          <div className="rounded-2xl bg-slate-50 px-3 py-3">
            高风险案件优先进入主管复核队列，减少投诉升级。
          </div>
          <div className="rounded-2xl bg-slate-50 px-3 py-3">
            申诉结果需同步回写评分与规则复盘建议。
          </div>
        </div>
      </div>
    </aside>
  );
};

const NavGroup: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="rounded-[28px] border border-slate-200 bg-white p-3 shadow-sm">
    <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">{title}</div>
    <div className="space-y-1">{children}</div>
  </div>
);

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
  badge?: number;
}> = ({ icon, label, active, onClick, badge }) => (
  <button
    onClick={onClick}
    className={`flex w-full items-center gap-3 rounded-[18px] px-3 py-3 text-sm font-medium transition ${
      active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
    }`}
  >
    {icon}
    <span className="flex-1 text-left">{label}</span>
    {badge !== undefined && <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-semibold text-white">{badge}</span>}
  </button>
);

const SubNavItem: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`block w-full rounded-2xl px-3 py-2 text-left text-xs font-medium transition ${
      active ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:bg-slate-50'
    }`}
  >
    {label}
  </button>
);

export default Sidebar;
