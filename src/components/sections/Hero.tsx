import { ArrowDown, ArrowUpRight } from 'lucide-react';
import profileImg from '../../assets/images/profile.jpg';
import ScrollReveal from '../react-bits/ScrollReveal';
import MagneticLink from '../react-bits/MagneticLink';

const firstName = 'Steward';

export default function Hero() {
  return (
    <div className="intro-stage">
      <div className="intro-copy">
        <h1 id="home-title" aria-label={`Hi, I’m ${firstName}`}>
          <span className="intro-greeting" data-reveal="heading" aria-hidden="true">Hi, I’m</span>
          <span className="intro-name-line" aria-hidden="true">
            {Array.from(firstName, (letter, index) => (
              <span key={index} style={{ animationDelay: `${170 + index * 42}ms` }}>{letter}</span>
            ))}
          </span>
        </h1>
        <ScrollReveal className="intro-description">
          I develop web and mobile applications and explore AI-powered automation.
        </ScrollReveal>
        <div className="intro-actions" data-reveal="detail">
          <MagneticLink href="#projects">
            Explore Projects &amp; Works <ArrowDown aria-hidden="true" size={17} />
          </MagneticLink>
          <a href="#contact" className="portfolio-text-link">
            Get In Touch <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </div>
      </div>
      <figure className="intro-photo" data-reveal="media">
        <img src={profileImg} alt="Steward" fetchPriority="high" />
      </figure>
    </div>
  );
}
