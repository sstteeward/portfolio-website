import { ArrowDown, ArrowUpRight } from 'lucide-react';
import profileImg from '../../assets/images/profile.jpg';
import ScrollReveal from '../react-bits/ScrollReveal';
import MagneticLink from '../react-bits/MagneticLink';

export default function Hero() {
  return (
    <div className="intro-stage">
      <div className="intro-copy">
        <p className="portfolio-eyebrow" data-reveal="eyebrow">Portfolio</p>
        <ScrollReveal as="h1" id="home-title">steward<br />humiwat</ScrollReveal>
        <ScrollReveal className="intro-description">
          I focus on full-stack web development, AI training, and workflow automation.
        </ScrollReveal>
        <div className="intro-actions" data-reveal="detail">
          <MagneticLink href="#projects">
            Explore Projects <ArrowDown aria-hidden="true" size={17} />
          </MagneticLink>
          <a href="#contact" className="portfolio-text-link">
            Get In Touch <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </div>
      </div>
      <figure className="intro-photo" data-reveal="media">
        <img src={profileImg} alt="Steward Humiwat" fetchPriority="high" />
      </figure>
    </div>
  );
}
