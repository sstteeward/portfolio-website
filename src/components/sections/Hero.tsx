import { ArrowDown, ArrowUpRight } from 'lucide-react';
import profileImg from '../../assets/images/profile.jpg';
import ScrollReveal from '../react-bits/ScrollReveal';
import MagneticLink from '../react-bits/MagneticLink';
import { pathForAnchor } from '../../site';

const firstName = 'Steward';

export default function Hero() {
  return (
    <div className="intro-stage">
      <div className="intro-copy">
        <h1 id="home-title">
          <span className="intro-greeting" data-reveal="heading">Hi, I’m</span>
          <span className="intro-name-line" aria-hidden="true">
            {Array.from(firstName, (letter, index) => (
              <span key={index} style={{ animationDelay: `${170 + index * 42}ms` }}>{letter}</span>
            ))}
          </span>
          <span className="sr-only">Steward S. Humiwat</span>
        </h1>
        <ScrollReveal className="intro-description">
          I develop web and mobile applications and explore AI-powered automation. This portfolio brings together my projects, work history, and résumé.
        </ScrollReveal>
        <div className="intro-actions" data-reveal="detail">
          <MagneticLink href={pathForAnchor('projects')}>
            Explore Projects &amp; Works <ArrowDown aria-hidden="true" size={17} />
          </MagneticLink>
          <a href={pathForAnchor('contact')} className="portfolio-text-link">
            Get In Touch <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </div>
      </div>
      <figure className="intro-photo" data-reveal="media">
        <img src={profileImg} alt="Portrait of Steward S. Humiwat" width={1720} height={2661} fetchPriority="high" />
      </figure>
    </div>
  );
}
