import { useState, useCallback, useRef } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Screen {
  id: string;
  title: string;
  note: string;
  imageDataUrl: string;
}

interface QuickWin {
  problem: string;
  solution: string;
  why: string;
  imageDataUrl: string;
}

type SectionTag = "tag-flow" | "tag-issue" | "tag-win" | "tag-screen";

interface Section {
  id: string;
  title: string;
  tag: SectionTag;
  label: string;
  content?: string;
  isQW?: boolean;
  wins?: QuickWin[];
  isScreens?: boolean;
  screens?: Screen[];
}

interface Feature {
  icon: string;
  title: string;
  meta: string;
  sections: Section[];
}

interface NavChild {
  id: string;
  label: string;
  icon: string;
}

interface NavNode {
  id: string;
  label: string;
  icon: string;
  children?: NavChild[];
}

// ─── SVG Icons ────────────────────────────────────────────────────────────────

const svgIcon = (path: string) =>
  `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;

const ICONS = {
  overview: svgIcon('<polygon points="3 11 22 2 13 21 11 13 3 11"/>'),
  dashboard: svgIcon(
    '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>'
  ),
  plans: svgIcon(
    '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="2"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/>'
  ),
  runs: svgIcon('<polygon points="5 3 19 12 5 21 5 3"/>'),
  bot: svgIcon(
    '<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/>'
  ),
  schedules: svgIcon(
    '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>'
  ),
  projects: svgIcon(
    '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>'
  ),
  help: svgIcon(
    '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
  ),
  results: svgIcon('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>'),
  sim: svgIcon(
    '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>'
  ),
  child: svgIcon('<circle cx="12" cy="12" r="3"/>'),
  menu: svgIcon(
    '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>'
  ),
  save: svgIcon(
    '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>'
  ),
  check: svgIcon('<polyline points="20 6 9 17 4 12"/>'),
  collapse: svgIcon(
    '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="12" y2="18"/>'
  ),
};

// ─── Nav Tree ─────────────────────────────────────────────────────────────────

const NAV_TREE: NavNode[] = [
  { id: "loader-overview", label: "Overview", icon: ICONS.overview },
  { id: "loader-dashboard", label: "Dashboard", icon: ICONS.dashboard },
  {
    id: "loader-test-plans",
    label: "Test Plans",
    icon: ICONS.plans,
    children: [
      { id: "loader-test-plan-add", label: "Add test plan", icon: ICONS.child },
      { id: "loader-test-plan-runs", label: "Test plan runs", icon: ICONS.child },
      { id: "loader-test-plan-manage", label: "Manage test jobs", icon: ICONS.child },
    ],
  },
  {
    id: "loader-test-runs",
    label: "Test Runs",
    icon: ICONS.runs,
    children: [
      { id: "loader-results", label: "Results", icon: ICONS.results },
      { id: "loader-simulations", label: "Simulations", icon: ICONS.sim },
    ],
  },
  { id: "loader-botmanager", label: "BotManager", icon: ICONS.bot },
  {
    id: "loader-schedules",
    label: "Schedules",
    icon: ICONS.schedules,
    children: [
      { id: "loader-add-schedule", label: "Add schedule", icon: ICONS.child },
      { id: "loader-schedule-items", label: "List of schedule items", icon: ICONS.child },
      { id: "loader-reuse", label: "Reuse", icon: ICONS.child },
    ],
  },
  { id: "loader-projects", label: "Projects", icon: ICONS.projects },
  { id: "loader-help", label: "Help", icon: ICONS.help },
];

// ─── Feature Data ─────────────────────────────────────────────────────────────

const FEATURES: Record<string, Feature> = {
  "loader-overview": {
    icon: ICONS.overview,
    title: "Automai Loader",
    meta: "product · sitemap · 7 modules",
    sections: [
      {
        id: "sitemap",
        title: "Product Sitemap",
        tag: "tag-flow",
        label: "STRUCTURE",
        content: `<ol class="flow-steps">
          <li>Dashboard — entry point, test run overview &amp; metrics</li>
          <li>Test Plans — create &amp; manage test configurations</li>
          <li>Test Runs — execute tests, view results &amp; simulations</li>
          <li>BotManager — manage bot agents &amp; distribution</li>
          <li>Schedules — define when tests execute</li>
          <li>Projects — group test plans by project</li>
          <li>Help — documentation &amp; support</li>
        </ol>`,
      },
      {
        id: "users",
        title: "Target Users",
        tag: "tag-flow",
        label: "CONTEXT",
        content: `<div class="obs-item">Performance Engineers — configure test plans, analyse run results, tune simulations</div>
          <div class="obs-item">Product Managers — monitor test pass rates, trends, and schedule reports</div>
          <div class="obs-item">Developers / QA — investigate failures, compare runs, drill into simulation data</div>`,
      },
      {
        id: "screens",
        title: "Sitemap Screenshot",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [
          {
            id: "s1",
            title: "Automai Loader Sitemap",
            note: "Full product sitemap showing all modules and their relationships.",
            imageDataUrl: "",
          },
        ],
      },
      { id: "qw", title: "Quick Wins", tag: "tag-win", label: "QUICK WINS", isQW: true, wins: [] },
    ],
  },

  "loader-dashboard": {
    icon: ICONS.dashboard,
    title: "Dashboard",
    meta: "module · entry point",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "PURPOSE",
        content: `<div class="obs-item note">Entry point after login. Provides an at-a-glance operational view — test run status, recent activity, and key metrics.</div>`,
      },
      {
        id: "flow",
        title: "User Flow",
        tag: "tag-flow",
        label: "FLOW",
        content: `<ol class="flow-steps">
          <li>User lands on Dashboard after login</li>
          <li>Sees summary of recent test runs and status indicators</li>
          <li>Can navigate directly to Test Plans, Test Runs, or Schedules</li>
        </ol>`,
      },
      {
        id: "observations",
        title: "Observations / Issues",
        tag: "tag-issue",
        label: "ISSUES",
        content: `<div class="obs-item issue">Onboarding guide directs users to START_AUTOMAI page rather than providing specific in-product guidance — no clear next action.</div>
          <div class="obs-item issue">Two separate report types exist with no explanation of the difference at the decision point.</div>
          <div class="obs-item issue">"New User Metrics" only appears at the module level — should be accessible at finer granularity.</div>
          <div class="obs-item">Multiple navigation entry points create inconsistency in how users discover modules.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [{ id: "s1", title: "Dashboard", note: "", imageDataUrl: "" }],
      },
      {
        id: "qw",
        title: "Quick Wins",
        tag: "tag-win",
        label: "QUICK WINS",
        isQW: true,
        wins: [
          {
            problem:
              "Onboarding guide points to START_AUTOMAI with no specific action — users don't know what to do next.",
            solution:
              "Replace generic link with a contextual checklist: Create Test Plan → Add BotManager → Run Test → View Results.",
            why: "Removes ambiguity on first visit. Users can self-serve setup without leaving the product.",
            imageDataUrl: "",
          },
          {
            problem:
              "Two report types exist with no explanation of the difference at the decision point.",
            solution:
              "Add inline tooltip: Quick Report = current run summary, Full Report = historical comparison.",
            why: "Single sentence of context eliminates the wrong choice. Zero dev effort.",
            imageDataUrl: "",
          },
        ],
      },
    ],
  },

  "loader-test-plans": {
    icon: ICONS.plans,
    title: "Test Plans",
    meta: "module · 3 flows · 4 screens",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "PURPOSE",
        content: `<div class="obs-item note">Core configuration module. A Test Plan defines what to test, how many virtual users, ramp-up strategy, duration, and which bots to use.</div>`,
      },
      {
        id: "flow",
        title: "User Flow",
        tag: "tag-flow",
        label: "FLOW",
        content: `<ol class="flow-steps">
          <li>User navigates to Test Plans list</li>
          <li>Creates a new plan — fills name, project, script, virtual users, duration</li>
          <li>Assigns BotManager and distribution type</li>
          <li>Optionally links to a schedule</li>
          <li>Saves plan → appears in Test Plans list</li>
          <li>User can run plan directly → navigates to Test Runs</li>
          <li>User can manage existing test jobs from the list</li>
        </ol>`,
      },
      {
        id: "observations",
        title: "Observations / Issues",
        tag: "tag-issue",
        label: "ISSUES",
        content: `<div class="obs-item issue">Add test plan takes user to a new page — breaks context, no stepper to show progress.</div>
          <div class="obs-item issue">Manage BotManager process columns: Distribution Type / All bots / Project / BotManager — relationship between these fields is unclear.</div>
          <div class="obs-item issue">Distribution Type labels need clarification — what does each option do?</div>
          <div class="obs-item issue">Test Runs columns — no summary totals visible at list level.</div>
          <div class="obs-item">Manage Test Jobs section provides limited bulk actions.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [
          { id: "s1", title: "Test Plans List", note: "", imageDataUrl: "" },
          { id: "s2", title: "Add Test Plan", note: "", imageDataUrl: "" },
          { id: "s3", title: "Test Plan Runs", note: "", imageDataUrl: "" },
          { id: "s4", title: "Manage Test Jobs", note: "", imageDataUrl: "" },
        ],
      },
      {
        id: "qw",
        title: "Quick Wins",
        tag: "tag-win",
        label: "QUICK WINS",
        isQW: true,
        wins: [
          {
            problem:
              "No stepper or progress indicator when creating a test plan — users don't know how long the form is.",
            solution:
              "Add a 3-step progress indicator: Plan Details → Bot Assignment → Review.",
            why: "Reduces abandonment. Sets clear expectations upfront.",
            imageDataUrl: "",
          },
          {
            problem:
              "Distribution Type options have no explanation — users don't know which to choose.",
            solution:
              "Add inline descriptions or a comparison tooltip for each distribution type option.",
            why: "Prevents misconfiguration. Reduces support escalation.",
            imageDataUrl: "",
          },
        ],
      },
    ],
  },

  "loader-test-plan-add": {
    icon: ICONS.plans,
    title: "Add Test Plan",
    meta: "screen · form",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "CONTEXT",
        content: `<div class="obs-item note">Form for creating a new test plan. Full page redirect. Fields: name, project, script, virtual users, ramp-up, duration, bot assignment.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [{ id: "s1", title: "Add Test Plan form", note: "", imageDataUrl: "" }],
      },
      { id: "qw", title: "Quick Wins", tag: "tag-win", label: "QUICK WINS", isQW: true, wins: [] },
    ],
  },

  "loader-test-plan-runs": {
    icon: ICONS.runs,
    title: "Test Plan Runs",
    meta: "screen · list view",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "CONTEXT",
        content: `<div class="obs-item note">Lists all runs associated with a specific Test Plan. Columns: Distribution Type, All Bots, Status, Failures, Passes, Duration, Date.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [{ id: "s1", title: "Test Plan Runs list", note: "", imageDataUrl: "" }],
      },
      { id: "qw", title: "Quick Wins", tag: "tag-win", label: "QUICK WINS", isQW: true, wins: [] },
    ],
  },

  "loader-test-plan-manage": {
    icon: ICONS.plans,
    title: "Manage Test Jobs",
    meta: "screen · management",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "CONTEXT",
        content: `<div class="obs-item note">Management view for test jobs linked to a plan. Limited bulk actions available.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [{ id: "s1", title: "Manage Test Jobs", note: "", imageDataUrl: "" }],
      },
      { id: "qw", title: "Quick Wins", tag: "tag-win", label: "QUICK WINS", isQW: true, wins: [] },
    ],
  },

  "loader-test-runs": {
    icon: ICONS.runs,
    title: "Test Runs",
    meta: "module · 2 views · results + simulations",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "PURPOSE",
        content: `<div class="obs-item note">Shows all active and completed test executions. Two primary sub-views: Results (pass/fail data) and Simulations (load distribution and performance metrics).</div>`,
      },
      {
        id: "flow",
        title: "User Flow",
        tag: "tag-flow",
        label: "FLOW",
        content: `<ol class="flow-steps">
          <li>User navigates to Test Runs</li>
          <li>Filters by status, date, or test plan</li>
          <li>Selects a run to view detail</li>
          <li>Results tab — sees pass/fail breakdown per test case</li>
          <li>Simulations tab — sees load graph, response times, virtual user ramp</li>
          <li>Can export or share run report</li>
        </ol>`,
      },
      {
        id: "observations",
        title: "Observations / Issues",
        tag: "tag-issue",
        label: "ISSUES",
        content: `<div class="obs-item issue">Filter dialogue allows selecting project, name, or test — relationship between filters is unclear (AND vs OR logic).</div>
          <div class="obs-item issue">"Run test" vs "Test run group" — distinction is not explained anywhere in the UI.</div>
          <div class="obs-item issue">No comparison mode — users cannot diff two test run results.</div>
          <div class="obs-item">Start test: run with all bots, specific bots, BotManager, or scheduled — same ambiguity as Test Plans bot selection.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [
          { id: "s1", title: "Test Runs list", note: "", imageDataUrl: "" },
          { id: "s2", title: "Run Detail", note: "", imageDataUrl: "" },
        ],
      },
      {
        id: "qw",
        title: "Quick Wins",
        tag: "tag-win",
        label: "QUICK WINS",
        isQW: true,
        wins: [
          {
            problem:
              "No way to compare two test runs side by side — users manually diff results.",
            solution:
              "Add a "Compare runs" action: select 2 runs → diff view showing Δ pass/fail/response time.",
            why: "Critical for regression testing. Most load testing tools offer this natively.",
            imageDataUrl: "",
          },
          {
            problem:
              '"Run test group" vs "Run test" distinction is undefined — users pick randomly.',
            solution:
              'Add a one-line explanation: "Test group = parallel execution across multiple bots."',
            why: "Prevents misuse of the feature. One sentence, zero dev effort.",
            imageDataUrl: "",
          },
          {
            problem:
              "Filter logic (AND/OR) is not communicated — users don't know if multiple filters narrow or expand results.",
            solution:
              'Show active filter summary: e.g. "Showing runs matching: Project A AND Status: Failed."',
            why: "Eliminates confusion about empty result states.",
            imageDataUrl: "",
          },
        ],
      },
    ],
  },

  "loader-results": {
    icon: ICONS.results,
    title: "Results",
    meta: "screen · test run detail",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "CONTEXT",
        content: `<div class="obs-item note">Displays pass/fail breakdown per test item within a run. Shows list of run test items for the same test.</div>`,
      },
      {
        id: "observations",
        title: "Observations / Issues",
        tag: "tag-issue",
        label: "ISSUES",
        content: `<div class="obs-item issue">No cross-run comparison available in this view.</div>
          <div class="obs-item issue">"Test run" and "Test run group" used interchangeably without distinction.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [{ id: "s1", title: "Results view", note: "", imageDataUrl: "" }],
      },
      { id: "qw", title: "Quick Wins", tag: "tag-win", label: "QUICK WINS", isQW: true, wins: [] },
    ],
  },

  "loader-simulations": {
    icon: ICONS.sim,
    title: "Simulations",
    meta: "screen · load simulation detail",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "CONTEXT",
        content: `<div class="obs-item note">Displays load simulation data: virtual user ramp, response times, throughput, error rates. Visual graphs of test execution over time.</div>`,
      },
      {
        id: "observations",
        title: "Observations / Issues",
        tag: "tag-issue",
        label: "ISSUES",
        content: `<div class="obs-item issue">Columns: "validated", "Not validated", "Not run" — non-standard terminology confuses users expecting Pass/Fail/Skip.</div>
          <div class="obs-item issue">START_AUTOMAI label appears in simulation results — context is confusing.</div>
          <div class="obs-item">Simulations and Results views use different terminology for the same concepts — creates cognitive overhead when switching tabs.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [{ id: "s1", title: "Simulations view", note: "", imageDataUrl: "" }],
      },
      {
        id: "qw",
        title: "Quick Wins",
        tag: "tag-win",
        label: "QUICK WINS",
        isQW: true,
        wins: [
          {
            problem:
              '"Validated", "Not validated", "Not run" — non-standard terminology confuses users expecting Pass/Fail/Skip.',
            solution:
              "Rename to: Passed / Failed / Not run. Or add a legend explaining the difference.",
            why: "Standard terminology reduces cognitive load. Matches user expectations from other test tools.",
            imageDataUrl: "",
          },
        ],
      },
    ],
  },

  "loader-botmanager": {
    icon: ICONS.bot,
    title: "BotManager",
    meta: "module · bot management",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "PURPOSE",
        content: `<div class="obs-item note">Manages bot agents used for load distribution. Users configure bot groups, assign bots to test plans, and monitor agent status.</div>`,
      },
      {
        id: "flow",
        title: "User Flow",
        tag: "tag-flow",
        label: "FLOW",
        content: `<ol class="flow-steps">
          <li>User navigates to BotManager</li>
          <li>Sees list of configured bot agents</li>
          <li>Selects action: edit, remove, add process, BotManager</li>
          <li>Can create new bot group or assign existing bots to test plans</li>
        </ol>`,
      },
      {
        id: "observations",
        title: "Observations / Issues",
        tag: "tag-issue",
        label: "ISSUES",
        content: `<div class="obs-item issue">Action dropdown includes "BotManager" as an action inside the BotManager module — circular naming creates deep confusion.</div>
          <div class="obs-item issue">Relationship between BotManager, bots, and test plans is not explained — prerequisite knowledge required.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [{ id: "s1", title: "BotManager list", note: "", imageDataUrl: "" }],
      },
      {
        id: "qw",
        title: "Quick Wins",
        tag: "tag-win",
        label: "QUICK WINS",
        isQW: true,
        wins: [
          {
            problem:
              '"BotManager" appears as both a module name and an action inside its own dropdown.',
            solution:
              'Rename the action to "Manage bot group" or "Configure distribution". Keep "BotManager" only for the top-level module.',
            why: "Eliminates the circular naming. Trivial rename.",
            imageDataUrl: "",
          },
        ],
      },
    ],
  },

  "loader-schedules": {
    icon: ICONS.schedules,
    title: "Schedules",
    meta: "module · scheduling",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "PURPOSE",
        content: `<div class="obs-item note">Defines when test plans execute automatically. Users create schedules, link them to test plans, and optionally reuse schedule configurations.</div>`,
      },
      {
        id: "flow",
        title: "User Flow",
        tag: "tag-flow",
        label: "FLOW",
        content: `<ol class="flow-steps">
          <li>User navigates to Schedules</li>
          <li>Adds a new schedule (name, recurrence, time window)</li>
          <li>Links schedule to one or more test plans</li>
          <li>Optionally reuses existing schedule from list</li>
          <li>Schedule fires test run at defined time</li>
        </ol>`,
      },
      {
        id: "observations",
        title: "Observations / Issues",
        tag: "tag-issue",
        label: "ISSUES",
        content: `<div class="obs-item issue">3 separate steps: Add schedule → List of schedule items → Reuse — relationship and order of these steps is not clear from the UI.</div>
          <div class="obs-item">Compared to Automai Watcher: Watcher has Schedule + Maintenance Calendar as separate concepts. Loader combines them differently, increasing learning curve for cross-product users.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [
          { id: "s1", title: "Schedules list", note: "", imageDataUrl: "" },
          { id: "s2", title: "Add schedule", note: "", imageDataUrl: "" },
        ],
      },
      {
        id: "qw",
        title: "Quick Wins",
        tag: "tag-win",
        label: "QUICK WINS",
        isQW: true,
        wins: [
          {
            problem:
              "Schedules flow has 3 disconnected steps with no linking UI — users don't know the intended sequence.",
            solution:
              'Show a mini-flow inline: "1. Add schedule → 2. Assign to test plan → 3. Activate."',
            why: "Makes the mental model explicit. Reduces trial-and-error.",
            imageDataUrl: "",
          },
        ],
      },
    ],
  },

  "loader-add-schedule": {
    icon: ICONS.schedules,
    title: "Add Schedule",
    meta: "screen · form",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "CONTEXT",
        content: `<div class="obs-item note">Form for creating a new schedule. Fields: name, recurrence type, time window, and linked test plans.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [{ id: "s1", title: "Add Schedule form", note: "", imageDataUrl: "" }],
      },
      { id: "qw", title: "Quick Wins", tag: "tag-win", label: "QUICK WINS", isQW: true, wins: [] },
    ],
  },

  "loader-schedule-items": {
    icon: ICONS.schedules,
    title: "List of Schedule Items",
    meta: "screen · list view",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "CONTEXT",
        content: `<div class="obs-item note">Lists all configured schedule items. Each row shows schedule name, recurrence, linked plan, and next run time.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [{ id: "s1", title: "Schedule items list", note: "", imageDataUrl: "" }],
      },
      { id: "qw", title: "Quick Wins", tag: "tag-win", label: "QUICK WINS", isQW: true, wins: [] },
    ],
  },

  "loader-reuse": {
    icon: ICONS.schedules,
    title: "Reuse",
    meta: "screen · schedule reuse",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "CONTEXT",
        content: `<div class="obs-item note">Allows users to reuse existing schedule configurations across multiple test plans.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [{ id: "s1", title: "Reuse schedule", note: "", imageDataUrl: "" }],
      },
      { id: "qw", title: "Quick Wins", tag: "tag-win", label: "QUICK WINS", isQW: true, wins: [] },
    ],
  },

  "loader-projects": {
    icon: ICONS.projects,
    title: "Projects",
    meta: "module · project grouping",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "PURPOSE",
        content: `<div class="obs-item note">Groups test plans and runs by project. Similar concept to Automai Watcher's Projects module but applied to test plans rather than process monitors.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [{ id: "s1", title: "Projects list", note: "", imageDataUrl: "" }],
      },
      { id: "qw", title: "Quick Wins", tag: "tag-win", label: "QUICK WINS", isQW: true, wins: [] },
    ],
  },

  "loader-help": {
    icon: ICONS.help,
    title: "Help",
    meta: "module · support",
    sections: [
      {
        id: "overview",
        title: "Overview",
        tag: "tag-flow",
        label: "PURPOSE",
        content: `<div class="obs-item note">Documentation and support entry point. Currently links to START_AUTOMAI page. Content and structure to be reviewed.</div>`,
      },
      {
        id: "observations",
        title: "Observations / Issues",
        tag: "tag-issue",
        label: "ISSUES",
        content: `<div class="obs-item issue">Automai Loader Open dialog is displayed in the same context as Help — creates jarring context switch. Users may be confused about which product they are getting help for.</div>
          <div class="obs-item issue">Help page content is not product-specific — no distinction between Watcher and Loader documentation.</div>`,
      },
      {
        id: "screens",
        title: "Screens",
        tag: "tag-screen",
        label: "SCREENS",
        isScreens: true,
        screens: [{ id: "s1", title: "Help page", note: "", imageDataUrl: "" }],
      },
      {
        id: "qw",
        title: "Quick Wins",
        tag: "tag-win",
        label: "QUICK WINS",
        isQW: true,
        wins: [
          {
            problem:
              '"Automai Loader Open" dialog shown inside Help — confuses product context.',
            solution:
              "Move the Loader Open dialog to the Dashboard or entry screen. Help should only contain support content.",
            why: "Separates concerns. Users go to Help for answers, not to open the product.",
            imageDataUrl: "",
          },
        ],
      },
    ],
  },
};

// ─── Utility ──────────────────────────────────────────────────────────────────

function newScreen(): Screen {
  return { id: `s${Date.now()}`, title: "New Screen", note: "", imageDataUrl: "" };
}
function newWin(): QuickWin {
  return { problem: "", solution: "", why: "", imageDataUrl: "" };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface ScreenCardProps {
  screen: Screen;
  index: number;
  onUpdate: (s: Screen) => void;
  onDelete: () => void;
}

function ScreenCard({ screen, index, onUpdate, onDelete }: ScreenCardProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title: screen.title, note: screen.note });
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onUpdate({ ...screen, imageDataUrl: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  const save = () => {
    onUpdate({ ...screen, title: draft.title, note: draft.note });
    setEditing(false);
  };

  return (
    <div style={styles.screenCard}>
      {/* Image side */}
      <div
        style={{
          ...styles.imageSide,
          background: screen.imageDataUrl ? "#1a1917" : "#f2efe9",
          cursor: screen.imageDataUrl ? "default" : "pointer",
        }}
        onClick={() => !screen.imageDataUrl && fileRef.current?.click()}
      >
        {screen.imageDataUrl ? (
          <>
            <img src={screen.imageDataUrl} alt={screen.title} style={styles.screenImg} />
            <button
              style={styles.removeImgBtn}
              onClick={(e) => { e.stopPropagation(); onUpdate({ ...screen, imageDataUrl: "" }); }}
            >
              ✕ remove
            </button>
          </>
        ) : (
          <>
            <span style={{ fontSize: 28, opacity: 0.4 }}>🖼</span>
            <span style={styles.uploadHint}>Click to upload screenshot</span>
          </>
        )}
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImage} />
      </div>

      {/* Note side */}
      <div style={styles.noteSide}>
        <div style={styles.noteLabel}>Screen {index + 1}</div>
        {editing ? (
          <div style={styles.noteEditor}>
            <input
              style={styles.noteInput}
              value={draft.title}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              placeholder="Screen title"
            />
            <textarea
              style={styles.noteTextarea}
              value={draft.note}
              onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))}
              placeholder="Add annotation…"
            />
            <div style={styles.noteActions}>
              <button style={styles.btnSave} onClick={save}>Save</button>
              <button style={styles.btnCancel} onClick={() => { setDraft({ title: screen.title, note: screen.note }); setEditing(false); }}>Cancel</button>
              <button style={{ ...styles.btnCancel, marginLeft: "auto", color: "#d94040" }} onClick={onDelete}>Delete</button>
            </div>
          </div>
        ) : (
          <>
            <div style={styles.noteTitle}>{screen.title}</div>
            <div style={{ ...styles.noteBody, ...(screen.note ? {} : styles.noteBodyEmpty) }}>
              {screen.note || "No note — click Edit to add one"}
            </div>
            <div style={styles.noteActions}>
              <button style={styles.btnEdit} onClick={() => { setDraft({ title: screen.title, note: screen.note }); setEditing(true); }}>
                ✎ Edit note
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface QuickWinCardProps {
  win: QuickWin;
  index: number;
  onUpdate: (w: QuickWin) => void;
  onDelete: () => void;
}

function QuickWinCard({ win, index, onUpdate, onDelete }: QuickWinCardProps) {
  const [editing, setEditing] = useState(!win.problem && !win.solution);
  const [draft, setDraft] = useState({ problem: win.problem, solution: win.solution, why: win.why });
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onUpdate({ ...win, imageDataUrl: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  const save = () => {
    onUpdate({ ...win, ...draft });
    setEditing(false);
  };

  return (
    <div style={styles.qwCard}>
      {/* Image side */}
      <div
        style={{
          ...styles.imageSide,
          background: win.imageDataUrl ? "#1a1917" : "#f2efe9",
          cursor: win.imageDataUrl ? "default" : "pointer",
        }}
        onClick={() => !win.imageDataUrl && fileRef.current?.click()}
      >
        {win.imageDataUrl ? (
          <>
            <img src={win.imageDataUrl} alt={`Win ${index + 1}`} style={styles.screenImg} />
            <button
              style={styles.removeImgBtn}
              onClick={(e) => { e.stopPropagation(); onUpdate({ ...win, imageDataUrl: "" }); }}
            >
              ✕ remove
            </button>
          </>
        ) : (
          <>
            <span style={{ fontSize: 24, opacity: 0.4 }}>🖼</span>
            <span style={styles.uploadHint}>Attach screenshot</span>
          </>
        )}
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImage} />
      </div>

      {/* Content side */}
      <div style={styles.noteSide}>
        <div style={{ ...styles.noteLabel, color: "#2da05a", display: "flex", justifyContent: "space-between" }}>
          ⚡ Quick Win
          <button style={{ background: "none", border: "none", cursor: "pointer", color: "#aaa89f", fontSize: 14 }} onClick={onDelete}>🗑</button>
        </div>

        {editing ? (
          <div style={styles.noteEditor}>
            <div>
              <div style={{ ...styles.editorLabel, color: "#d94040" }}>Issue</div>
              <textarea style={styles.noteTextarea} value={draft.problem} onChange={(e) => setDraft((d) => ({ ...d, problem: e.target.value }))} placeholder="Describe the UX issue…" />
            </div>
            <div>
              <div style={{ ...styles.editorLabel, color: "#4f7ef7" }}>Solution</div>
              <textarea style={styles.noteTextarea} value={draft.solution} onChange={(e) => setDraft((d) => ({ ...d, solution: e.target.value }))} placeholder="What should change?" />
            </div>
            <div>
              <div style={{ ...styles.editorLabel, color: "#aaa89f" }}>Why?</div>
              <textarea style={styles.noteTextarea} value={draft.why} onChange={(e) => setDraft((d) => ({ ...d, why: e.target.value }))} placeholder="Why this decision?" />
            </div>
            <div style={styles.noteActions}>
              <button style={styles.btnSave} onClick={save}>Save</button>
              <button style={styles.btnCancel} onClick={() => { setDraft({ problem: win.problem, solution: win.solution, why: win.why }); setEditing(false); }}>Cancel</button>
            </div>
          </div>
        ) : (
          <>
            <div style={styles.qwFields}>
              <div style={styles.qwFieldRow}>
                <div style={{ ...styles.qwFieldLabel, color: "#d94040" }}>Issue</div>
                <div style={win.problem ? styles.qwFieldValue : styles.qwFieldEmpty}>{win.problem || "No issue yet"}</div>
              </div>
              <div style={styles.qwFieldRow}>
                <div style={{ ...styles.qwFieldLabel, color: "#4f7ef7" }}>Solution</div>
                <div style={win.solution ? styles.qwFieldValue : styles.qwFieldEmpty}>{win.solution || "No solution yet"}</div>
              </div>
              <div style={styles.qwFieldRow}>
                <div style={{ ...styles.qwFieldLabel, color: "#aaa89f" }}>Why?</div>
                <div style={win.why ? styles.qwFieldValue : styles.qwFieldEmpty}>{win.why || "No reasoning"}</div>
              </div>
            </div>
            <div style={styles.noteActions}>
              <button style={styles.btnEdit} onClick={() => { setDraft({ problem: win.problem, solution: win.solution, why: win.why }); setEditing(true); }}>✎ Edit</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AutomaiLoader() {
  const [currentId, setCurrentId] = useState<string>("loader-overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({ sitemap: true, overview: true });
  const [screens, setScreens] = useState<Record<string, Screen[]>>({});
  const [wins, setWins] = useState<Record<string, QuickWin[]>>({});
  const [toast, setToast] = useState(false);

  const feature = FEATURES[currentId];

  const getScreens = useCallback(
    (fid: string, sectionId: string, def: Screen[]): Screen[] => {
      const key = `${fid}::${sectionId}`;
      return screens[key] ?? def.map((s) => ({ ...s }));
    },
    [screens]
  );

  const setScreensFor = (fid: string, sectionId: string, next: Screen[]) => {
    setScreens((prev) => ({ ...prev, [`${fid}::${sectionId}`]: next }));
  };

  const getWins = useCallback(
    (fid: string, def: QuickWin[]): QuickWin[] => {
      return wins[fid] ?? def.map((w) => ({ ...w }));
    },
    [wins]
  );

  const setWinsFor = (fid: string, next: QuickWin[]) => {
    setWins((prev) => ({ ...prev, [fid]: next }));
  };

  const toggleSection = (id: string) =>
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));

  const navigate = (id: string) => {
    setCurrentId(id);
    setOpenSections({ overview: true });
  };

  const showToast = () => {
    setToast(true);
    setTimeout(() => setToast(false), 2500);
  };

  const tagColors: Record<SectionTag, { bg: string; color: string }> = {
    "tag-flow": { bg: "#eef2ff", color: "#4f7ef7" },
    "tag-issue": { bg: "#fdeaea", color: "#d94040" },
    "tag-win": { bg: "#e6f7ed", color: "#2da05a" },
    "tag-screen": { bg: "#fdf3e0", color: "#c47b1a" },
  };

  return (
    <div style={styles.app}>
      {/* Topbar */}
      <div style={styles.topbar}>
        <button style={styles.topbarToggle} onClick={() => setSidebarOpen((v) => !v)}>
          <span dangerouslySetInnerHTML={{ __html: ICONS.menu }} />
        </button>
        <div style={styles.topbarLogo}>
          <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#ffffff20" />
            <path d="M8 22L13 12L16 18L19 14L24 22" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16" cy="10" r="2" fill="#4f7ef7" />
          </svg>
          <span style={styles.topbarProduct}>Automai Loader</span>
        </div>
        <span style={styles.topbarSep}>/</span>
        <span style={styles.topbarCrumb}>{feature?.title ?? ""}</span>
        <div style={styles.topbarRight}>
          <span style={styles.topbarVersion}>UX Docs · v1</span>
          <button style={styles.btnSaveDoc} onClick={showToast}>
            <span dangerouslySetInnerHTML={{ __html: ICONS.save }} />
            Save
          </button>
        </div>
      </div>

      <div style={styles.body}>
        {/* Sidebar */}
        <div style={{ ...styles.sidebar, width: sidebarOpen ? 252 : 0, opacity: sidebarOpen ? 1 : 0, padding: sidebarOpen ? "12px 0 20px" : 0, pointerEvents: sidebarOpen ? "auto" : "none" }}>
          <div style={styles.sidebarSection}>Navigation</div>
          {NAV_TREE.map((node) => (
            <div key={node.id}>
              <div
                style={{ ...styles.treeNode, ...(currentId === node.id ? styles.treeNodeActive : {}) }}
                onClick={() => navigate(node.id)}
              >
                <span style={styles.nodeIcon} dangerouslySetInnerHTML={{ __html: node.icon }} />
                <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis" }}>{node.label}</span>
              </div>
              {node.children?.map((child) => (
                <div
                  key={child.id}
                  style={{ ...styles.treeNode, ...styles.treeNodeChild, ...(currentId === child.id ? styles.treeNodeActive : {}) }}
                  onClick={() => navigate(child.id)}
                >
                  <span style={styles.nodeIcon} dangerouslySetInnerHTML={{ __html: child.icon }} />
                  <span>{child.label}</span>
                </div>
              ))}
            </div>
          ))}

          <div style={styles.sidebarFooter}>
            <div style={styles.sidebarFooterLabel}>Automai Loader · UX Docs</div>
            <button
              style={styles.collapseBtn}
              onClick={() => setSidebarOpen(false)}
              onMouseOver={(e) => { (e.currentTarget.style.borderColor = "#4f7ef7"); (e.currentTarget.style.color = "#4f7ef7"); }}
              onMouseOut={(e) => { (e.currentTarget.style.borderColor = "#e4e0d8"); (e.currentTarget.style.color = "#aaa89f"); }}
            >
              ← Collapse
            </button>
          </div>
        </div>

        {/* Detail */}
        <div style={styles.detail}>
          {feature && (
            <>
              <div style={styles.featureHeader}>
                <div style={styles.featureIcon} dangerouslySetInnerHTML={{ __html: feature.icon }} />
                <div>
                  <div style={styles.featureTitle}>{feature.title}</div>
                  <div style={styles.featureMeta}>{feature.meta}</div>
                </div>
              </div>

              {feature.sections.map((sec) => {
                const isOpen = openSections[sec.id] ?? false;
                const tag = tagColors[sec.tag];
                const sectionScreens = sec.isScreens ? getScreens(currentId, sec.id, sec.screens ?? []) : [];
                const sectionWins = sec.isQW ? getWins(currentId, sec.wins ?? []) : [];

                return (
                  <div key={sec.id} style={styles.section}>
                    <div style={styles.sectionHeader} onClick={() => toggleSection(sec.id)}>
                      <span style={{ ...styles.chevron, transform: isOpen ? "rotate(90deg)" : "rotate(0deg)" }}>▶</span>
                      <span style={styles.sectionTitle}>{sec.title}</span>
                      <span style={{ ...styles.sectionTag, background: tag.bg, color: tag.color }}>{sec.label}</span>
                    </div>

                    {isOpen && (
                      <div style={styles.sectionBody}>
                        {/* Static HTML content */}
                        {sec.content && (
                          <div
                            style={styles.contentArea}
                            dangerouslySetInnerHTML={{ __html: sec.content }}
                          />
                        )}

                        {/* Screens */}
                        {sec.isScreens && (
                          <>
                            {sectionScreens.map((screen, i) => (
                              <ScreenCard
                                key={screen.id}
                                screen={screen}
                                index={i}
                                onUpdate={(updated) => {
                                  const next = [...sectionScreens];
                                  next[i] = updated;
                                  setScreensFor(currentId, sec.id, next);
                                }}
                                onDelete={() => {
                                  setScreensFor(currentId, sec.id, sectionScreens.filter((_, j) => j !== i));
                                }}
                              />
                            ))}
                            <button
                              style={styles.addBtn}
                              onMouseOver={(e) => { (e.currentTarget.style.borderColor = "#4f7ef7"); (e.currentTarget.style.color = "#4f7ef7"); (e.currentTarget.style.background = "#eef2ff"); }}
                              onMouseOut={(e) => { (e.currentTarget.style.borderColor = "#e4e0d8"); (e.currentTarget.style.color = "#aaa89f"); (e.currentTarget.style.background = "transparent"); }}
                              onClick={() => setScreensFor(currentId, sec.id, [...sectionScreens, newScreen()])}
                            >
                              ＋ add screen
                            </button>
                          </>
                        )}

                        {/* Quick Wins */}
                        {sec.isQW && (
                          <>
                            {sectionWins.map((win, i) => (
                              <QuickWinCard
                                key={i}
                                win={win}
                                index={i}
                                onUpdate={(updated) => {
                                  const next = [...sectionWins];
                                  next[i] = updated;
                                  setWinsFor(currentId, next);
                                }}
                                onDelete={() => setWinsFor(currentId, sectionWins.filter((_, j) => j !== i))}
                              />
                            ))}
                            <button
                              style={styles.addBtn}
                              onMouseOver={(e) => { (e.currentTarget.style.borderColor = "#4f7ef7"); (e.currentTarget.style.color = "#4f7ef7"); (e.currentTarget.style.background = "#eef2ff"); }}
                              onMouseOut={(e) => { (e.currentTarget.style.borderColor = "#e4e0d8"); (e.currentTarget.style.color = "#aaa89f"); (e.currentTarget.style.background = "transparent"); }}
                              onClick={() => setWinsFor(currentId, [...sectionWins, newWin()])}
                            >
                              ＋ add quick win
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={styles.toast}>
          <span dangerouslySetInnerHTML={{ __html: ICONS.check }} />
          Documentation saved
        </div>
      )}

      {/* Global content styles injected via style tag */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600&display=swap');
        .flow-steps { list-style: none; counter-reset: step; padding: 0; margin: 0; }
        .flow-steps li { counter-increment: step; display: flex; gap: 12px; align-items: flex-start; margin-bottom: 12px; font-size: 13.5px; line-height: 1.6; }
        .flow-steps li::before { content: counter(step); font-size: 11px; font-weight: 700; color: #4f7ef7; background: #eef2ff; padding: 2px 7px; border-radius: 20px; flex-shrink: 0; margin-top: 2px; }
        .obs-item { padding: 11px 14px; background: #f2efe9; border-radius: 7px; margin-bottom: 8px; font-size: 13px; line-height: 1.55; border-left: 3px solid #c47b1a; }
        .obs-item.issue { border-left-color: #d94040; background: #fdeaea; }
        .obs-item.note { border-left-color: #aaa89f; }
      `}</style>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  app: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    fontFamily: "'IBM Plex Sans', sans-serif",
    background: "#faf8f5",
    color: "#2c2a26",
    overflow: "hidden",
  },
  topbar: {
    height: 50,
    background: "#2c2a26",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    padding: "0 14px 0 12px",
    gap: 10,
    flexShrink: 0,
    fontSize: 13,
  },
  topbarToggle: {
    width: 30, height: 30,
    border: "none",
    background: "rgba(255,255,255,.08)",
    borderRadius: 6,
    color: "#ccc",
    cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 15,
    flexShrink: 0,
  },
  topbarLogo: { display: "flex", alignItems: "center", gap: 8 },
  topbarProduct: { fontWeight: 600, fontSize: 14, color: "#fff", letterSpacing: -0.01 },
  topbarSep: { color: "#444" },
  topbarCrumb: { color: "#999", fontSize: 13 },
  topbarRight: { marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 },
  topbarVersion: { color: "#555", fontSize: 11 },
  btnSaveDoc: {
    display: "flex", alignItems: "center", gap: 6,
    padding: "6px 14px",
    background: "#2da05a",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    fontSize: 12.5,
    fontWeight: 500,
    cursor: "pointer",
  },
  body: { display: "flex", flex: 1, overflow: "hidden" },
  sidebar: {
    flexShrink: 0,
    background: "#f2efe9",
    borderRight: "1px solid #e4e0d8",
    overflowY: "auto",
    overflowX: "hidden",
    transition: "width .25s ease, opacity .2s ease",
    display: "flex",
    flexDirection: "column",
  },
  sidebarSection: {
    padding: "0 14px 5px 14px",
    fontSize: 10,
    fontWeight: 700,
    color: "#aaa89f",
    letterSpacing: ".09em",
    textTransform: "uppercase",
    marginTop: 12,
  },
  treeNode: {
    padding: "7px 12px 7px 18px",
    fontSize: 13,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 8,
    color: "#6b6760",
    borderLeft: "3px solid transparent",
    transition: "all .12s",
    whiteSpace: "nowrap",
    overflow: "hidden",
  },
  treeNodeChild: { paddingLeft: 32, fontSize: 12.5 },
  treeNodeActive: {
    background: "#fff",
    color: "#4f7ef7",
    borderLeftColor: "#4f7ef7",
    fontWeight: 600,
  },
  nodeIcon: { fontSize: 13, opacity: 0.6, flexShrink: 0, display: "flex", alignItems: "center" },
  sidebarFooter: { marginTop: "auto", padding: "16px 14px 4px", borderTop: "1px solid #e4e0d8" },
  sidebarFooterLabel: { fontSize: 11, color: "#aaa89f", lineHeight: 1.5 },
  collapseBtn: {
    marginTop: 10,
    width: "100%",
    padding: "7px 10px",
    border: "1.5px solid #e4e0d8",
    borderRadius: 6,
    background: "none",
    fontSize: 12,
    color: "#aaa89f",
    cursor: "pointer",
    textAlign: "left",
    transition: "all .12s",
  },
  detail: { flex: 1, overflowY: "auto", padding: "28px 32px", background: "#fff" },
  featureHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: 16,
    marginBottom: 28,
    paddingBottom: 20,
    borderBottom: "1px solid #e4e0d8",
  },
  featureIcon: {
    width: 44, height: 44,
    background: "#2c2a26",
    color: "#fff",
    borderRadius: 10,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 20,
    flexShrink: 0,
  },
  featureTitle: { fontSize: 22, fontWeight: 600, letterSpacing: -0.02 },
  featureMeta: { fontSize: 13, color: "#aaa89f", marginTop: 4 },
  section: {
    border: "1px solid #e4e0d8",
    borderRadius: 8,
    marginBottom: 12,
    overflow: "hidden",
  },
  sectionHeader: {
    padding: "13px 16px",
    display: "flex",
    alignItems: "center",
    gap: 10,
    cursor: "pointer",
    background: "#f2efe9",
    userSelect: "none",
  },
  chevron: { fontSize: 10, color: "#aaa89f", transition: "transform .2s", display: "inline-block" },
  sectionTitle: { fontSize: 13, fontWeight: 600, color: "#2c2a26" },
  sectionTag: { fontSize: 10, fontWeight: 600, padding: "2px 9px", borderRadius: 20, marginLeft: "auto" },
  sectionBody: { padding: 18 },
  contentArea: { marginBottom: 8 },
  screenCard: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    marginBottom: 14,
    border: "1px solid #e4e0d8",
    borderRadius: 8,
    overflow: "hidden",
    background: "#fff",
    boxShadow: "0 1px 4px rgba(0,0,0,.04)",
  },
  qwCard: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    marginBottom: 12,
    border: "1px solid #e4e0d8",
    borderRadius: 8,
    overflow: "hidden",
    background: "#fff",
    boxShadow: "0 1px 4px rgba(0,0,0,.04)",
  },
  imageSide: {
    minHeight: 160,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
    gap: 10,
    position: "relative",
    overflow: "hidden",
    borderRight: "1px solid #e4e0d8",
    transition: "background .15s",
  },
  screenImg: { width: "100%", height: "auto", display: "block", objectFit: "contain" },
  uploadHint: { fontSize: 12, color: "#aaa89f", textAlign: "center", padding: "0 20px", lineHeight: 1.5 },
  removeImgBtn: {
    position: "absolute", top: 8, right: 8,
    background: "rgba(0,0,0,.6)", color: "#fff",
    border: "none", borderRadius: 6,
    fontSize: 11, padding: "4px 10px",
    cursor: "pointer",
  },
  noteSide: { padding: 16, display: "flex", flexDirection: "column", gap: 8 },
  noteLabel: { fontSize: 10, fontWeight: 700, letterSpacing: ".06em", color: "#aaa89f", textTransform: "uppercase" },
  noteTitle: { fontSize: 14, fontWeight: 600, color: "#2c2a26", lineHeight: 1.3 },
  noteBody: { flex: 1, fontSize: 13, lineHeight: 1.6, color: "#6b6760", whiteSpace: "pre-wrap" },
  noteBodyEmpty: { color: "#aaa89f", fontStyle: "italic", fontSize: 12 },
  noteEditor: { display: "flex", flexDirection: "column", gap: 8, flex: 1 },
  editorLabel: { fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 2 },
  noteInput: {
    fontFamily: "inherit",
    fontSize: 14, fontWeight: 600,
    padding: "6px 10px",
    border: "1.5px solid #e4e0d8",
    borderRadius: 6,
    background: "#faf8f5",
    color: "#2c2a26",
    outline: "none",
    width: "100%",
  },
  noteTextarea: {
    fontFamily: "inherit",
    fontSize: 13,
    padding: "7px 10px",
    border: "1.5px solid #e4e0d8",
    borderRadius: 6,
    background: "#faf8f5",
    color: "#2c2a26",
    outline: "none",
    resize: "vertical",
    minHeight: 60,
    width: "100%",
    lineHeight: 1.5,
  },
  noteActions: { display: "flex", gap: 6, marginTop: "auto", paddingTop: 10, borderTop: "1px solid #e4e0d8" },
  btnSave: { padding: "6px 14px", background: "#2c2a26", color: "#fff", border: "none", borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: "pointer" },
  btnCancel: { padding: "6px 12px", background: "none", color: "#aaa89f", border: "1.5px solid #e4e0d8", borderRadius: 6, fontSize: 12, cursor: "pointer" },
  btnEdit: { fontSize: 12, padding: "5px 12px", border: "1.5px solid #e4e0d8", background: "#f2efe9", borderRadius: 6, cursor: "pointer", color: "#6b6760", fontWeight: 500 },
  qwFields: { display: "flex", flexDirection: "column", gap: 8, flex: 1 },
  qwFieldRow: { display: "flex", flexDirection: "column", gap: 3 },
  qwFieldLabel: { fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em" },
  qwFieldValue: { fontSize: 13, lineHeight: 1.5, color: "#6b6760" },
  qwFieldEmpty: { fontSize: 12, color: "#aaa89f", fontStyle: "italic" },
  addBtn: {
    width: "100%", padding: 12,
    border: "2px dashed #e4e0d8",
    background: "transparent",
    borderRadius: 8,
    fontSize: 13,
    color: "#aaa89f",
    cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center",
    gap: 7, marginTop: 4,
    fontWeight: 500,
    transition: "all .15s",
    fontFamily: "inherit",
  },
  toast: {
    position: "fixed", bottom: 24, left: "50%",
    transform: "translateX(-50%)",
    background: "#2c2a26", color: "#fff",
    padding: "10px 22px", borderRadius: 10,
    fontSize: 13, fontWeight: 500,
    boxShadow: "0 4px 16px rgba(0,0,0,.2)",
    display: "flex", alignItems: "center", gap: 8,
    zIndex: 999,
    animation: "fadeUp .25s ease",
  },
};
