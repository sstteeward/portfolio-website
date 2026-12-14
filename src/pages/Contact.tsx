import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUp, Send } from 'lucide-react';
import ScrollReveal from '../components/react-bits/ScrollReveal';
import { CONTACT_LINKS } from '../data/contact';

const email = CONTACT_LINKS.find(link => link.title === 'EMAIL')!;
const socialLabels: Record<string, string> = { LINKEDIN: 'LinkedIn', GITHUB: 'GitHub', FACEBOOK: 'Facebook' };
const socialLinks = CONTACT_LINKS.filter(link => link.title in socialLabels);

export default function Contact() {
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'sending' | 'success' | 'unconfirmed' | 'rejected' | 'invalid'>('idle');
  const [draftLink, setDraftLink] = useState(email.href);
  const sending = submitStatus === 'sending';

  const sendEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) ?? '').trim();
    const name = field('name');
    const replyTo = field('email');
    const subject = field('subject');
    const message = field('message');
    if (!name || !replyTo || !subject || !message || field('_honey')) {
      setSubmitStatus('invalid');
      return;
    }

    const body = `${message}\n\n${name}\n${replyTo}`;
    setDraftLink(`${email.href}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    setSubmitStatus('sending');
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${email.value}`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams({
          name, email: replyTo, subject, message,
          _subject: `Portfolio inquiry: ${subject}`,
        }),
        // The relay can deliver the email before returning its confirmation.
        signal: AbortSignal.timeout(90000),
      });
      if (!response.ok) throw new Error('Submission failed');
      const result = await response.json();
      if (result.success !== true && result.success !== 'true') {
        setSubmitStatus('rejected');
        return;
      }
      form.reset();
      setSubmitStatus('success');
    } catch {
      setSubmitStatus('unconfirmed');
    }
  };

  return (
    <div className="contact-stage">
      <div className="portfolio-heading">
        <p className="portfolio-eyebrow" data-reveal="eyebrow">Contact</p>
        <ScrollReveal as="h2" id="contact-title">Get in Touch</ScrollReveal>
        <ScrollReveal>I'm open to roles and projects in web development, AI, and automation.</ScrollReveal>
      </div>

      <div className="contact-layout">
        <div data-reveal="detail">
          <dl className="contact-details">
            <div>
              <dt>Email</dt>
              <dd><a href={email.href} className="portfolio-text-link">{email.value}</a></dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>San Miguel, Bacong, Negros Oriental, Philippines</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd><a href="tel:+639659080925" className="portfolio-text-link">0965 908 0925</a></dd>
            </div>
          </dl>
          <nav className="contact-socials" aria-label="Social profiles">
            {socialLinks.map(link => (
              <a
                key={link.title}
                href={link.href}
                aria-label={socialLabels[link.title]}
                title={socialLabels[link.title]}
                target="_blank"
                rel="noopener noreferrer"
              >
                <link.icon aria-hidden="true" size={22} />
              </a>
            ))}
          </nav>
        </div>

        <form
          onSubmit={sendEmail}
          onInput={() => setSubmitStatus('idle')}
          aria-busy={sending}
          className="portfolio-form contact-form"
          data-reveal="media"
        >
          <input type="text" name="_honey" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
          <div className="contact-form-pair">
            <label>
              Name
              <input type="text" name="name" autoComplete="name" required maxLength={100} readOnly={sending} placeholder="Full name" />
            </label>
            <label>
              Email
              <input type="email" name="email" autoComplete="email" required maxLength={254} readOnly={sending} placeholder="you@example.com" />
            </label>
          </div>
          <label>
            Subject
            <input type="text" name="subject" required maxLength={150} readOnly={sending} placeholder="Project inquiry" />
          </label>
          <label>
            Message
            <textarea name="message" required rows={4} maxLength={5000} readOnly={sending} placeholder="Describe the role or project" />
          </label>
          <button type="submit" className="portfolio-button" disabled={sending}>
            {sending ? 'Sending…' : 'Send Message'} <Send aria-hidden="true" size={16} />
          </button>
          <div role="status" className="portfolio-description">
            {sending && 'Waiting for confirmation. Please keep this page open.'}
            {submitStatus === 'success' && 'Thank you. Your message was submitted.'}
            {submitStatus === 'invalid' && 'Please complete all fields before sending.'}
            {submitStatus === 'rejected' && 'Your message was not accepted. Please try again or '}
            {submitStatus === 'unconfirmed' && 'Submission could not be confirmed. Your message may have arrived. You can '}
            {(submitStatus === 'rejected' || submitStatus === 'unconfirmed') && (
              <><a className="portfolio-text-link" href={draftLink}>open your draft in email</a>.</>
            )}
          </div>
        </form>
      </div>

      <footer className="portfolio-footer">
        <div>
          <p>Building digital experiences.</p>
          <small>© {new Date().getFullYear()} Steward Humiwat. All rights reserved.</small>
        </div>
        <div className="portfolio-inline-nav">
          <a href="#home" className="portfolio-text-link">Back to top <ArrowUp aria-hidden="true" size={15} /></a>
        </div>
      </footer>
    </div>
  );
}
