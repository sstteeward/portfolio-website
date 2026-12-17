export const SITE_ORIGIN = 'https://stewardhumiwat.vercel.app';

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  crumbs: { name: string; path: string }[];
}

const home = { name: 'Home', path: '/' };
const about = { name: 'About', path: '/about' };

export const PAGE_META: Record<string, PageMeta> = {
  home: {
    path: '/',
    title: 'Steward S. Humiwat | Web Developer, AI & Automation',
    description: 'Web developer in Bacong, Negros Oriental, with experience in WordPress, Webflow, web applications, AI training, and workflow automation. Explore Steward Humiwat’s projects and work.',
    crumbs: [home],
  },
  projects: {
    path: '/projects',
    title: 'Projects and Works — Steward S. Humiwat',
    description: 'Projects and client websites by Steward S. Humiwat, including OBE Organic, Loans Australia, and the Digital Industry Training Monitoring System.',
    crumbs: [home, { name: 'Projects and Works', path: '/projects' }],
  },
  about: {
    path: '/about',
    title: 'About — Steward S. Humiwat',
    description: 'Steward S. Humiwat studies BS Information Technology at Asian College of Science and Technology and completed a Diploma in Information Technology in 2026.',
    crumbs: [home, about],
  },
  education: {
    path: '/about',
    title: 'About — Steward S. Humiwat',
    description: 'Steward S. Humiwat studies BS Information Technology at Asian College of Science and Technology and completed a Diploma in Information Technology in 2026.',
    crumbs: [home, about],
  },
  'skills-experience': {
    path: '/about/work',
    title: 'Work History — Steward S. Humiwat',
    description: 'Work history of Steward S. Humiwat, from junior web development at Sites at Scale to internships in IT support, AI training, and data annotation.',
    crumbs: [home, about, { name: 'Work History', path: '/about/work' }],
  },
  certifications: {
    path: '/about/certifications',
    title: 'Certifications — Steward S. Humiwat',
    description: 'TESDA national certificates, internship credentials, and freeCodeCamp certifications earned by Steward S. Humiwat.',
    crumbs: [home, about, { name: 'Certifications', path: '/about/certifications' }],
  },
  'tech-stack': {
    path: '/about/tech-stack',
    title: 'Tech Stack — Steward S. Humiwat',
    description: 'Technologies Steward S. Humiwat uses, including React, JavaScript, PHP, MySQL, WordPress, Supabase, and React Native.',
    crumbs: [home, about, { name: 'Tech Stack', path: '/about/tech-stack' }],
  },
  contact: {
    path: '/contact',
    title: 'Contact — Steward S. Humiwat',
    description: 'Contact Steward S. Humiwat about web development, AI, and automation. Based in San Miguel, Bacong, Negros Oriental, Philippines.',
    crumbs: [home, { name: 'Contact', path: '/contact' }],
  },
};

export function pathForAnchor(anchor: string) {
  return PAGE_META[anchor]?.path ?? '/';
}

export function anchorFromPath(pathname: string) {
  const path = decodeURI(pathname).replace(/\/index\.html$/, '').replace(/\/$/, '') || '/';
  switch (path) {
    case '/': return 'home';
    case '/projects': return 'projects';
    case '/about': return 'education';
    case '/about/work': return 'skills-experience';
    case '/about/certifications': return 'certifications';
    case '/about/tech-stack': return 'tech-stack';
    case '/contact': return 'contact';
    default: return null;
  }
}

export function applyPageMeta(anchor: string) {
  const page = PAGE_META[anchor] ?? PAGE_META.home;
  const url = `${SITE_ORIGIN}${page.path}`;
  document.title = page.title;

  const setContent = (selector: string, value: string) => {
    document.head.querySelector(selector)?.setAttribute('content', value);
  };
  setContent('meta[name="description"]', page.description);
  setContent('meta[property="og:title"]', page.title);
  setContent('meta[property="og:description"]', page.description);
  setContent('meta[property="og:url"]', url);
  setContent('meta[name="twitter:title"]', page.title);
  setContent('meta[name="twitter:description"]', page.description);
  document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute('href', url);

  let script = document.getElementById('breadcrumb-jsonld');
  if (!script) {
    script = document.createElement('script');
    script.id = 'breadcrumb-jsonld';
    script.setAttribute('type', 'application/ld+json');
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: page.crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${SITE_ORIGIN}${crumb.path}`,
    })),
  });
}
