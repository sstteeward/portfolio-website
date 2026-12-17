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
    title: 'OBE Organic',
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
    category: 'Projects',
    desc: 'A mobile app I built in 2026 to organize screenshots from the photo library into categories. It stores screenshot details on the device with SQLite and supports search by title, tag, note, or category.',
    tech: ['React Native', 'Expo', 'SQLite'],
    link: '#',
    github: '#',
    color: 'from-neutral-500/10 to-transparent',
  },
  {
    title: 'Asian College EIS',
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
    category: 'Projects',
    desc: 'This is a project is made to layout the order management system.',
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
    category: 'Projects',
    desc: 'This is a laboratory activity.',
    tech: ['React', 'HTML', 'CSS'],
    link: '#',
    github: '#',
    color: 'from-neutral-500/10 to-transparent',
    image: portfolioWebsiteImg,
    imageWidth: 1899,
    imageHeight: 912,
  },
];
