/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Layout from './components/Layout';
import type { Stage } from './components/Layout';
import Hero from './components/sections/Hero';
import AboutStage from './pages/Home';
import Projects from './pages/Projects';
import Contact from './pages/Contact';
import './portfolio.css';

const stages: Stage[] = [
  { id: 'home', label: 'Intro', content: <Hero /> },
  { id: 'projects', label: 'Work', content: <Projects /> },
  { id: 'about', label: 'About', anchors: ['education', 'skills-experience'], content: <AboutStage /> },
  { id: 'contact', label: 'Contact', content: <Contact /> },
];

export default function App() {
  return <Layout stages={stages} />;
}
