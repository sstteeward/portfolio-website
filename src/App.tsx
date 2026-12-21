/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Layout from './components/Layout';
import type { Stage } from './components/Layout';
import Hero from './components/sections/Hero';
import AboutStage, { aboutAnchors } from './pages/Home';
import Projects from './pages/Projects';
import Contact from './pages/Contact';
import './portfolio.css';

const stages: Stage[] = [
  { id: 'home', label: 'Intro', content: <Hero /> },
  { id: 'projects', label: 'Projects & Works', content: <Projects /> },
  { id: 'about', label: 'About', anchors: aboutAnchors, content: anchor => <AboutStage anchor={anchor} /> },
  // Keep drafts and pending submissions in this tab while visitors move between sections.
  { id: 'contact', label: 'Contact', keepMounted: true, content: <Contact /> },
];

export default function App() {
  return <Layout stages={stages} />;
}
