import { LuBuilding2, LuLayoutTemplate, LuUserCog } from 'react-icons/lu';

export const SHOWCASE = {
  cardTitle: 'Launch a school in minutes',
  cardText: 'Everything a new institution needs, set up from one place.',
  title: 'One console for every school',
  text: 'Create tenants, publish landing pages and hand each school its own admin, all without touching a server.',
  features: [
    { icon: LuBuilding2, title: 'Create tenants', text: 'Each school gets its own sub-domain.' },
    { icon: LuLayoutTemplate, title: 'Design landing pages', text: 'Build, preview and publish.' },
    { icon: LuUserCog, title: 'Assign admins', text: 'One admin per school, ready to sign in.' },
  ],
} as const;
