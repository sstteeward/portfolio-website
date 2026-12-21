import { ArrowDown, ArrowRight, ArrowUpRight, CodeXml, MapPin } from 'lucide-react';
import profileImg from '../../assets/images/profile.jpg';
import ScrollReveal from '../react-bits/ScrollReveal';
import MagneticLink from '../react-bits/MagneticLink';
import { SOCIAL_LINKS } from '../../data/contact';
import { pathForAnchor } from '../../site';

function Portrait() {
  return (
    <figure className="intro-photo" data-reveal="media">
      <svg className="contours" aria-hidden="true" viewBox="0 0 800 640" fill="none" stroke="currentColor">
        {Array.from({ length: 34 }, (_, i) => (
          <path key={i} d={`M0 ${460 + i * 5} C230 ${450 + i * 7} 190 ${280 - i * 6} 415 ${280 - i * 3} S620 ${120 + i * 11} 800 ${32 + i * 12}`} />
        ))}
      </svg>
      <div className="portrait-crop">
        <img src={profileImg} alt="Steward S. Humiwat in a suit and tie" width={1720} height={2661} fetchPriority="high" />
      </div>
      <a className="intro-seal" href={pathForAnchor('contact')} aria-label="Open to work — get in touch">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <path id="seal-ring" d="M60 60m-42 0a42 42 0 1 1 84 0a42 42 0 1 1 -84 0" />
          </defs>
          <text><textPath href="#seal-ring" startOffset="25%">OPEN TO WORK</textPath></text>
          <text><textPath href="#seal-ring" startOffset="75%">OPEN TO WORK</textPath></text>
          <circle cx="14" cy="60" r="2.1" />
          <circle cx="106" cy="60" r="2.1" />
        </svg>
        <CodeXml size={46} strokeWidth={1.4} aria-hidden="true" />
      </a>
    </figure>
  );
}

export default function Hero() {
  return (
    <div className="intro-stage">
      <div className="intro-hero">
        <div className="intro-copy">
          <p className="portfolio-eyebrow">Web &amp; Mobile Developer</p>
          <h1 id="home-title">
            <span>Steward</span>{' '}
            <span className="sr-only">S. </span>
            <em>Humiwat</em>
          </h1>
          <ScrollReveal className="intro-description">
            I build websites and mobile apps for everyday tasks, from tracking student internships to organizing screenshots.
          </ScrollReveal>
          <div className="intro-actions">
            <MagneticLink href={pathForAnchor('projects')}>
              View projects <ArrowRight aria-hidden="true" size={19} />
            </MagneticLink>
            <a href={pathForAnchor('contact')} className="portfolio-text-link">
              Get in touch <ArrowUpRight aria-hidden="true" size={18} />
            </a>
          </div>
        </div>
        <Portrait />
      </div>
      <div className="intro-footer">
        <div className="intro-location"><MapPin size={17} aria-hidden="true" /> Bacong, Philippines</div>
        <nav className="social-links" aria-label="Social profiles">
          {SOCIAL_LINKS.map(link => (
            <a key={link.title} href={link.href} aria-label={link.label} title={link.label} target="_blank" rel="noopener noreferrer">
              <link.icon aria-hidden="true" size={20} />
            </a>
          ))}
        </nav>
        <a href={pathForAnchor('projects')} className="scroll-cue">
          Scroll to explore <ArrowDown size={17} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
