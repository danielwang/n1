import dashboard from '../../assets/management/dashboard.svg';
import agents from '../../assets/management/agents.svg';
import fileLibraries from '../../assets/management/file-libraries.svg';
import connections from '../../assets/management/connections.svg';
import skills from '../../assets/management/skills.svg';
import agentBrands from '../../assets/management/agent-brands.svg';
import guidelines from '../../assets/management/guidelines.svg';
import moderation from '../../assets/management/moderation.svg';
import users from '../../assets/management/users.svg';
import apiProfiles from '../../assets/management/api-profiles.svg';
import foundry from '../../assets/management/foundry.svg';
import audit from '../../assets/management/audit.svg';
import settings from '../../assets/management/settings.svg';
import chevron from '../../assets/management/chevron.svg';

export const managementChevron = chevron;

export const managementAgentChildren = [
  { id: 'official', label: 'Official' },
  { id: 'personal', label: 'Personal' },
] as const;

export const managementItems = [
  { id: 'dashboard', label: 'Dashboard', group: 'agents', icon: dashboard },
  {
    id: 'agents', label: 'Agents', group: 'agents', icon: agents,
    description: 'Create, configure, manage, and publish AI agents that help users complete everyday tasks across your organisation.',
  },
  {
    id: 'file-libraries', label: 'File Libraries', group: 'agents', icon: fileLibraries,
    description: 'Organise and manage files, documents, and knowledge sources that agents can securely use to provide relevant answers.',
  },
  {
    id: 'connections', label: 'Connections', group: 'agents', icon: connections,
    description: 'Connect agents with external applications, services, and organisational data sources to access information and perform useful tasks.',
  },
  {
    id: 'skills', label: 'Skills', group: 'agents', icon: skills,
    description: 'Manage reusable capabilities that extend what agents can do and help them perform specific tasks more effectively.',
  },
  {
    id: 'agent-brands', label: 'Agent Brands', group: 'agents', icon: agentBrands,
    description: 'Create and manage agent branding, including visual identities that help distinguish different agents across your organisation.',
  },
  {
    id: 'guidelines', label: 'Guidelines', group: 'agents', icon: guidelines,
    description: 'Define organisation-wide instructions, policies, and guardrails that guide how AI behaves and responds to your users.',
  },
  {
    id: 'moderation', label: 'Moderation', group: 'agents', icon: moderation,
    description: 'Review flagged conversations and content, understand why they were flagged, and take appropriate moderation actions when needed.',
  },
  {
    id: 'users-management', label: 'Users Management', pageTitle: 'User Management', group: 'admin', icon: users, hasChildren: true,
    description: 'Manage users, roles, groups, access, and permissions to control who can use and manage different N1 capabilities.',
  },
  {
    id: 'api-access-profiles', label: 'API Access Profiles', group: 'admin', icon: apiProfiles,
    description: 'Create and manage access profiles that control how users and applications can access N1 services through APIs.',
  },
  {
    id: 'foundry-models', label: 'Foundry Models', group: 'admin', icon: foundry,
    description: 'Manage which AI models are available in N1 and control the model choices that users and agents can access.',
  },
  {
    id: 'audit-logs', label: 'Audit Logs', group: 'admin', icon: audit,
    description: 'Review system activity, administrative actions, and configuration changes to support troubleshooting, security, governance, and compliance.',
  },
  {
    id: 'instance-settings', label: 'Instance Settings', group: 'admin', icon: settings,
    description: 'Configure organisation-wide settings and preferences that determine how your N1 environment is set up and operates.',
  },
] as const;

export type ManagementItem = (typeof managementItems)[number];
