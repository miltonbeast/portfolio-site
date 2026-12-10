// Everything about me that the site shows, in one place.
// Anything left empty ('' or []) is hidden on the site, so nothing
// half written goes live. Fill in a field and it appears.

export interface Role {
  title: string;
  organisation: string;
  start: string; // e.g. 'Mar 2021'
  end?: string; // leave out for a current role
  summary: string;
  highlights?: string[];
}

export interface Qualification {
  name: string;
  issuer: string;
  year?: string;
}

export interface SkillGroup {
  name: string;
  items: string[];
}

export const profile = {
  name: 'Martyn East',
  headline: 'I build AI and automation that makes it from proof of concept to production.',
  location: '', // e.g. 'Manchester, UK'
  intro:
    "I'm Martyn, an infrastructure engineer who now builds with AI. This site is my living CV. In about a month I've used AI to design, build and ship four working projects, from a cloud practice management concept for a dental group to the Azure platform this site runs on. Each one is in source control, deployed through CI/CD and documented, so the site is part of the evidence.",
  about: [
    'My background is IT infrastructure for a large multi-site organisation, where reliability, security and change control are part of the job. I bring that discipline to AI. AI lets one person move at the pace of a small team; the engineering around it is what makes that speed safe to rely on.',
    'I treat AI as a capable build partner, not an autopilot. It drafts and I set the direction, review every change and decide what ships. Guardrails catch the rest: code review on every pull request, an automated build, a protected main branch, previews before any infrastructure change, and budgets with alerts.',
    'I like starting with the people who will use something. A clickable concept in days rather than months means a process can be understood and an idea tested with real users before time and money are committed, and then taken properly into production.',
  ],
  // Numbers on the home page. Keep each one true and checkable from the projects on the site.
  proof: [
    { value: '4', label: 'working projects designed and shipped with AI in about a month' },
    { value: '0', label: 'manual deployments: every change goes through review and an automated build' },
    { value: '0', label: 'real patient or customer records used: made up or public data only' },
    { value: 'Under £1', label: 'a month to host this site, inside a £10 budget with alerts' },
  ] as { value: string; label: string }[],
  // How I work with AI, shown on the home page.
  approach: [
    {
      title: 'Start with the people and the process',
      body: 'Understand how the work is really done before automating it, then put something clickable in front of the people who will use it. {my}practice and the Firebird concept went from an idea to a working site people could try in days.',
    },
    {
      title: 'Proof of concept to production',
      body: 'A demo is the start, not the finish. Deployment, monitoring, cost control and documentation are part of the build from day one, so a prototype has a clear path to running reliably.',
    },
    {
      title: 'Engineering standards built in',
      body: 'Git and pull requests for everything, code review, CI/CD, infrastructure as code, separate resources per project and written standards. AI writes faster when the guardrails are already there.',
    },
    {
      title: 'Safe with data by default',
      body: 'Made up or public data only, personal accounts only, no secrets in code, and private demos behind signed invite links that can be switched off. Information governance comes first, not last.',
    },
    {
      title: 'Explain it in plain language',
      body: 'Every case study has a layered diagram with a Simply and a Technically view, so a director and an engineer can read the same page and leave with the same understanding.',
    },
  ] as { title: string; body: string }[],
  // Shown on the home page and the CV. Only list what you are happy to be asked about in an interview.
  skills: [
    { name: 'AI and automation', items: ['Claude', 'Claude Code', 'AI assisted design and build', 'Prompt and context design', 'Human in the loop review', 'Workflow automation'] },
    { name: 'Cloud', items: ['Microsoft Azure', 'Static Web Apps', 'Azure DNS', 'Azure Policy', 'Cost Management'] },
    { name: 'Infrastructure as code', items: ['Bicep', 'Azure CLI', 'Bash'] },
    { name: 'Delivery', items: ['Git', 'Pull requests and code review', 'CI/CD', 'GitHub Actions', 'Branch protection', 'Dependabot', 'Secret scanning'] },
    { name: 'Web', items: ['Astro', 'TypeScript', 'HTML', 'CSS', 'Accessibility'] },
  ] satisfies SkillGroup[],
  experience: [
    // {
    //   title: 'Job title',
    //   organisation: 'Company',
    //   start: 'Jan 2022',
    //   summary: 'One or two sentences on the role.',
    //   highlights: ['A result you are proud of, with a number if you have one'],
    // },
  ] as Role[],
  qualifications: [] as Qualification[],
  links: {
    github: 'https://github.com/miltonbeast',
    linkedin: 'https://www.linkedin.com/in/martyn-east-5838972b/',
    email: 'hello@martyneast.co.uk', // public alias only: ImprovMX forwards it to a private inbox
  },
};
