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
  headline: 'Cloud, DevOps and software projects, built and run end to end.',
  location: '', // e.g. 'Manchester, UK'
  intro:
    "I'm Martyn. This site is my living CV: the things I've built, how I built them and what I learned along the way. Every project here runs on infrastructure I designed, deployed from code and keep an eye on myself, so the site is part of the evidence.",
  about: [
    'I like taking an idea all the way from a blank repository to something running in public, with the unglamorous parts done properly: infrastructure as code, automated deployments, monitoring, security and a close eye on cost.',
    'Each project has its own case study covering the problem, the architecture, the trade offs and what it costs to run. Some have live demos backed by real APIs and databases, always with synthetic data.',
  ],
  // Shown on the home page and the CV. Only list what you are happy to be asked about in an interview.
  skills: [
    { name: 'Cloud', items: ['Microsoft Azure', 'Static Web Apps', 'Azure DNS', 'Azure Policy', 'Cost Management'] },
    { name: 'Infrastructure as code', items: ['Bicep', 'Azure CLI', 'Bash'] },
    { name: 'Delivery', items: ['GitHub Actions', 'Branch protection', 'Dependabot', 'Secret scanning'] },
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
