import allFlooringAdelaideImg from '../assets/images/all-flooring-adelaide.jpg';
import obeOrganicImg from '../assets/images/obe-organic.jpg';
import loansAustraliaImg from '../assets/images/loans-australia.jpg';
import complianceServicesImg from '../assets/images/compliance-services.jpg';
import trainingMonitoringImg from '../assets/images/itms-asian-college.jpg';
import asianCollegeEisImg from '../assets/images/Asian College EIS.png';
import asianCollegeSpeechImg from '../assets/images/Asian College Speech Recognition Software.png';
import orderManagementImg from '../assets/images/Ordering System.png';
import portfolioWebsiteImg from '../assets/images/Portfolio Website.png';

export interface Project {
  title: string;
  category: 'Projects' | 'Works';
  role?: string;
  problem?: string;
  summary: string;
  desc: string;
  tech: string[];
  link: string;
  github: string;
  color: string;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
}

export const PROJECTS: Project[] = [
  {
    title: 'All Flooring Adelaide',
    problem: 'How can homeowners and businesses explore flooring options and get advice for their space?',
    summary: 'My first major Webflow task helps Adelaide customers explore flooring options and ask for advice.',
    category: 'Works',
    role: 'Web Developer',
    desc: 'All Flooring Adelaide was my first major Webflow task. The site guides visitors through carpet, vinyl, timber and laminate options, with links to contact the team about installation or repairs.',
    tech: ['Webflow'],
    link: 'https://all-flooring-adelaide.webflow.io/',
    github: '#',
    color: 'from-neutral-500/10 to-transparent',
    image: allFlooringAdelaideImg,
    imageWidth: 1360,
    imageHeight: 765,
  },
  {
    title: 'OBE Organic',
    problem: 'How can buyers check beef products and organic certifications before contacting the export team?',
    summary: 'Buyers can check organic beef certifications and reach the export team from the product website.',
    category: 'Works',
    role: 'Partner Developer',
    desc: 'I worked with a senior developer on OBE Organic’s website. Buyers can explore Australian organic beef products, review certifications, and contact the export team.',
    tech: ['WordPress'],
    link: 'https://www.obeorganic.com/',
    github: '#',
    color: 'from-neutral-500/10 to-transparent',
    image: obeOrganicImg,
    imageWidth: 1360,
    imageHeight: 765,
  },
  {
    title: 'Loans Australia',
    problem: 'How can homebuyers and investors explore lending options before booking a consultation?',
    summary: 'Homebuyers and investors can explore lending options, use loan calculators and book a consultation.',
    category: 'Works',
    role: 'Partner Developer',
    desc: 'I collaborated with a senior developer on the Loans Australia website, where homebuyers and investors can explore lending options, use loan calculators, and book a consultation.',
    tech: ['WordPress'],
    link: 'https://www.loansaustralia.com.au/',
    github: '#',
    color: 'from-neutral-500/10 to-transparent',
    image: loansAustraliaImg,
    imageWidth: 1360,
    imageHeight: 765,
  },
  {
    title: 'Compliance Services Australia',
    problem: 'How can property managers find the right compliance service, request a quote or return to their client portal?',
    summary: 'Property managers can find fire safety services, request a quote and access their client portal.',
    category: 'Works',
    role: 'Partner Developer',
    desc: 'I worked alongside a senior developer on the Compliance Services Australia website. Property managers can explore fire safety and building compliance services, request a quote, and access the client portal.',
    tech: ['WordPress'],
    link: 'https://www.complianceservices.com.au/',
    github: '#',
    color: 'from-neutral-500/10 to-transparent',
    image: complianceServicesImg,
    imageWidth: 1360,
    imageHeight: 765,
  },
  {
    title: 'Digital Industry Training Monitoring System',
    problem: 'How can students document their industry training while advisers, coordinators and company supervisors review different parts of it?',
    role: 'Web Developer',
    summary: 'Students log attendance and journals in one place, where advisers and supervisors can review their training.',
    category: 'Projects',
    desc: 'I built this platform for Asian College so students can find training placements, log attendance, and submit journals. Advisers review time records, coordinators manage approvals, and company supervisors verify entries and evaluate students.',
    tech: ['React', 'JavaScript', 'CSS', 'Supabase'],
    link: 'https://itms-asiancollege.vercel.app/',
    github: '#',
    color: 'from-neutral-500/10 to-transparent',
    image: trainingMonitoringImg,
    imageWidth: 1440,
    imageHeight: 810,
  },
  {
    title: 'SnapSort – Screenshot Organizer',
    problem: 'How can someone find a particular screenshot in their photo library using a topic or a note?',
    role: 'Mobile Developer',
    summary: 'To find a saved screenshot, group images by category or search titles, tags and notes on the device.',
    category: 'Projects',
    desc: 'A mobile app I built in 2026 to organize screenshots from the photo library into categories. It stores screenshot details on the device with SQLite and supports search by title, tag, note, or category.',
    tech: ['React Native', 'Expo', 'SQLite'],
    link: '#',
    github: '#',
    color: 'from-neutral-500/10 to-transparent',
  },
  {
    title: 'Asian College EIS',
    problem: 'How can a school handle enrollment and manage student information through a website?',
    role: 'Web Developer',
    summary: 'A Web Design course project for enrolling students and managing their information.',
    category: 'Projects',
    desc: 'A functional Enrollment Information System (EIS) website built for my Web Design subject. Features student enrollment workflows and information management, built with PHP and CSS.',
    tech: ['PHP', 'CSS', 'HTML'],
    link: '#',
    github: '#',
    color: 'from-neutral-500/10 to-transparent',
    image: asianCollegeEisImg,
    imageWidth: 1919,
    imageHeight: 913,
  },
  {
    title: 'Asian College Speech Recognition Software',
    problem: 'How can someone dictate text and have it read aloud in a browser?',
    role: 'Web Developer',
    summary: 'A browser app for converting speech to text and reading text aloud.',
    category: 'Projects',
    desc: 'A speech recognition web application built with vanilla JavaScript, HTML, and CSS. Deployed live on Vercel.',
    tech: ['JavaScript', 'HTML', 'CSS'],
    link: '#',
    github: '#',
    color: 'from-neutral-500/10 to-transparent',
    image: asianCollegeSpeechImg,
    imageWidth: 1055,
    imageHeight: 820,
  },
  {
    title: 'Order Management System',
    problem: 'How could students sign in and place a cafeteria order on a phone?',
    role: 'UI Design',
    summary: 'A Figma wireframe and flowchart for a cafeteria ordering app.',
    category: 'Projects',
    desc: 'The AC Cafeteria design includes an order management flowchart and a mobile wireframe in Figma, with sign-up and sign-in options for students.',
    tech: ['Figma', 'Flowchart', 'Wireframe'],
    link: '#',
    github: '#',
    color: 'from-neutral-500/10 to-transparent',
    image: orderManagementImg,
    imageWidth: 389,
    imageHeight: 773,
  },
  {
    title: 'Portfolio Website',
    problem: 'How can visitors explore my projects and find my contact information in one place?',
    role: 'Web Development',
    summary: 'A React portfolio created as a laboratory activity.',
    category: 'Projects',
    desc: 'This laboratory activity used React, HTML and CSS to present my profile, projects and contact information.',
    tech: ['React', 'HTML', 'CSS'],
    link: '#',
    github: '#',
    color: 'from-neutral-500/10 to-transparent',
    image: portfolioWebsiteImg,
    imageWidth: 1899,
    imageHeight: 912,
  },
];
