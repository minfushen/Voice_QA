# Platform Prototype Restructure Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild the prototype around a supervisor/QC-led operations platform, with dashboard, case list, case detail, report, and realtime inspection tab aligned to the approved PRD.

**Architecture:** Keep the existing React + Vite single-app prototype, but replace the current single live-monitor layout with task-driven platform views. Reuse the existing mock datasets in `constants.tsx` and `types.ts`, simplify navigation, and centralize page rendering inside `App.tsx` plus a corrected `Sidebar.tsx`.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind utility classes, lucide-react

---

### Task 1: Create the implementation scaffold

**Files:**
- Modify: `App.tsx`
- Modify: `components/Sidebar.tsx`
- Test: `npm run build`

**Step 1: Define the target view model**

- Add a stable view union for: `dashboard`, `cases-list`, `case-detail`, `cases-report`, `appeals`, `tags`, `rules`, `users`
- Track current role, selected case, selected appeal, and live session state in `App.tsx`

**Step 2: Fix navigation contract**

- Align `Sidebar` props with actual usage from `App.tsx`
- Keep role switcher, active navigation, and pending appeal badge working

**Step 3: Verify build**

Run: `npm run build`
Expected: build succeeds without TypeScript prop mismatch errors

### Task 2: Rebuild the dashboard as the homepage

**Files:**
- Modify: `App.tsx`
- Reference: `constants.tsx`
- Test: `npm run build`

**Step 1: Create dashboard sections**

- Add header with filters and summary context
- Add KPI cards using `DASHBOARD_STATS`
- Add risk focus panels using `TREND_DATA`, `AGENT_PERFORMANCE`, and `MOCK_CASES`

**Step 2: Add task-driven actions**

- Dashboard cards and tables should navigate into case detail or case list views
- Prioritize “高风险案件” and “待申诉” entry points

**Step 3: Verify build**

Run: `npm run build`
Expected: build succeeds and dashboard renders as the default view

### Task 3: Rebuild the case list as the daily work queue

**Files:**
- Modify: `App.tsx`
- Reference: `constants.tsx`
- Test: `npm run build`

**Step 1: Add filter state**

- Add search, risk level, status, and manual-review style filters in-memory

**Step 2: Add queue table**

- Render case table with columns for case number, customer, agent, duration, score, risk, appeal status, and action buttons

**Step 3: Wire row actions**

- “查看详情” opens case detail
- “查看报告” opens report for selected case

**Step 4: Verify build**

Run: `npm run build`
Expected: build succeeds and list interactions compile cleanly

### Task 4: Build the case detail workspace

**Files:**
- Modify: `App.tsx`
- Reference: `constants.tsx`
- Reference: `types.ts`
- Test: `npm run build`

**Step 1: Create detail summary layout**

- Add breadcrumb, case summary bar, and top-right actions
- Add three-column workspace: timeline/basic info, transcript/evidence, conclusion/actions

**Step 2: Add sub-tabs**

- Add `概览`, `实时质检台`, `质检报告` tabs inside the detail workflow
- Keep selected case context shared across tabs

**Step 3: Verify build**

Run: `npm run build`
Expected: build succeeds and tabs switch without missing-state errors

### Task 5: Re-scope the realtime page into a detail tab

**Files:**
- Modify: `App.tsx`
- Reference: `services/mockStreamService.ts`
- Test: `npm run build`

**Step 1: Reuse existing live session logic**

- Preserve transcript, alerts, SOP, emotion, and completion behavior
- Render it as a tab under case detail instead of a standalone homepage

**Step 2: Add contextual chrome**

- Show selected case metadata, session state, and report-entry action

**Step 3: Verify build**

Run: `npm run build`
Expected: build succeeds and realtime tab still compiles with stream mock service

### Task 6: Rebuild report, appeals, tags, rules, and users as operational pages

**Files:**
- Modify: `App.tsx`
- Reference: `constants.tsx`
- Test: `npm run build`

**Step 1: Report view**

- Render report summary, scoring breakdown, violation list, and evidence references for the selected case

**Step 2: Appeals queue**

- Render list and detail panel using `MOCK_APPEALS`

**Step 3: Config views**

- Render lightweight but structured tags, rules, and users tables using existing mock data

**Step 4: Verify build**

Run: `npm run build`
Expected: build succeeds and all main navigation targets render

### Task 7: Final cleanup and verification

**Files:**
- Modify: `App.tsx`
- Modify: `components/Sidebar.tsx`
- Test: `npm run build`

**Step 1: UI cleanup**

- Reduce demo-style chrome, reinforce business layout, standardize badges and action bars

**Step 2: Regression pass**

- Check role switching, dashboard navigation, selected case flows, report flow, and appeal queue rendering

**Step 3: Final verification**

Run: `npm run build`
Expected: production build succeeds

**Step 4: Commit**

```bash
git add App.tsx components/Sidebar.tsx docs/plans/2026-03-16-platform-prototype-restructure.md
git commit -m "feat: restructure prototype into qc operations platform"
```
