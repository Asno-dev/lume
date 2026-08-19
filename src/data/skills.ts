export interface SkillItem {
  id: string;
  name: string;
  description: string;
}

export const ALL_SKILLS: SkillItem[] = [
  {
    id: 'agentic-build-loop',
    name: 'Agentic Build Loop',
    description: 'Enforces professional build cycles: understand, plan slices, build, verify, repair, and ship.'
  },
  {
    id: 'strict-design-system-director',
    name: 'Strict Design System Director',
    description: 'Prevents generic AI slop by requiring premium layouts, color tokens, typography rules, and custom micro-interactions.'
  },
  {
    id: 'ui-generation-engine',
    name: 'High-Fidelity UI Generation',
    description: 'Generates gorgeous, mobile-responsive, and fully keyboard-accessible interactive user interfaces.'
  },
  {
    id: 'durable-database-sync',
    name: 'Durable Database Sync',
    description: 'Optimizes local/cloud database connections, automatic schema updates, and offline-first state synchronizations.'
  },
  {
    id: 'google-workspace-integrator',
    name: 'Google Workspace Integrator',
    description: 'Coordinates calendar planning, spreadsheet analysis, document compiling, and email notifications.'
  },
  {
    id: 'api-gateway-builder',
    name: 'API Gateway Builder',
    description: 'Builds secure backend routes, lazy-initializes secrets, and hides critical keys from the client.'
  },
  {
    id: 'real-time-multiplayer-hub',
    name: 'Real-Time Multiplayer Hub',
    description: 'Sets up real-time canvas coordination, event loops, and full websocket syncing across sessions.'
  }
];
