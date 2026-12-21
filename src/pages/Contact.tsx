import { useEffect, useRef, useState } from 'react';
import type { FocusEvent, FormEvent } from 'react';
import { ArrowDown, ArrowUp, Check, CircleAlert, CircleCheck, Copy, Send } from 'lucide-react';
import ScrollReveal from '../components/react-bits/ScrollReveal';
import { CONTACT_LINKS, SOCIAL_LINKS } from '../data/contact';

const email = CONTACT_LINKS.find(link => link.title === 'EMAIL')!;
const topics = [
  { label: 'Job opportunity', subject: 'Job opportunity', prompt: 'What would the role involve?' },
  { label: 'Web project', subject: 'Web development inquiry', prompt: 'What should visitors be able to do on your site?' },
  { label: 'Mobile app', subject: 'Mobile app project', prompt: 'Who is the app for, and what should it help them do?' },
  { label: 'AI & automation', subject: 'AI and automation inquiry', prompt: 'Which task would you like to automate?' },
];
const requiredMessages = {
  name: 'Enter your name.',
  email: 'Enter your email address.',
  subject: 'Add a subject.',
  message: 'Write a message.',
};
type Field = keyof typeof requiredMessages;
type Errors = Partial<Record<Field, string>>;
type Status = 'idle' | 'sending' | 'success' | 'unconfirmed' | 'rejected' | 'invalid';

function fieldError(control: HTMLInputElement | HTMLTextAreaElement) {
  if (!control.value.trim()) return requiredMessages[control.name as Field];
  if (control.validity.typeMismatch) return 'Use an address like you@example.com.';
}

export default function Contact() {
  const [submitStatus, setSubmitStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Errors>({});
  const [draftLink, setDraftLink] = useState(email.href);
  const [topic, setTopic] = useState<typeof topics[number] | null>(null);
  const [customSubject, setCustomSubject] = useState('');
  const [messageLength, setMessageLength] = useState(0);
  const [copyStatus, setCopyStatus] = useState('');
  const inFlight = useRef(false);
  const attempted = useRef(false);
  const feedback = useRef<HTMLDivElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const sending = submitStatus === 'sending';
  const failed = submitStatus === 'rejected' || submitStatus === 'unconfirmed';

  useEffect(() => {
    if (submitStatus !== 'idle' && submitStatus !== 'invalid' && !feedback.current?.closest('[inert]')) {
      feedback.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [submitStatus]);

  useEffect(() => {
    if (!copyStatus) return;
    const timer = window.setTimeout(() => setCopyStatus(''), 3500);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email.value);
      setCopyStatus('Copied');
    } catch {
      setCopyStatus('Select the address to copy it.');
    }
  }

  function fieldProps(name: Field) {
    return {
      id: `contact-${name}`,
      name,
      required: true,
      readOnly: sending,
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? `${name}-error` : undefined,
      onFocus(event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
        // Native Tab scrolling can leave just the top edge of the message field visible.
        event.currentTarget.scrollIntoView({ block: 'nearest' });
      },
      onChange(event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) {
        if (name === 'message') setMessageLength(event.currentTarget.value.length);
        if (name === 'subject') {
          setTopic(null);
          setCustomSubject(event.currentTarget.value);
        }
        if (attempted.current) setErrors({ ...errors, [name]: fieldError(event.currentTarget) });
        if (!sending) setSubmitStatus('idle');
      },
    };
  }

  function chooseTopic(choice: typeof topics[number]) {
    if (inFlight.current) return;
    // Keep a typed draft available when a suggestion is toggled off.
    const next = choice === topic ? null : choice;
    setTopic(next);
    setErrors(previous => ({
      ...previous,
      subject: attempted.current && !next && !customSubject.trim() ? requiredMessages.subject : undefined,
    }));
    setSubmitStatus('idle');
  }

  const sendEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlight.current) return;

    const form = event.currentTarget;
    attempted.current = true;
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) ?? '').trim();
    const invalid: Errors = {};
    let first: HTMLInputElement | HTMLTextAreaElement | undefined;
    for (const key of Object.keys(requiredMessages) as Field[]) {
      const input = form.elements.namedItem(key) as HTMLInputElement | HTMLTextAreaElement;
      const error = fieldError(input);
      if (error) {
        invalid[key] = error;
        first ??= input;
      }
    }
    setErrors(invalid);
    if (first || field('_honey')) {
      setSubmitStatus('invalid');
      first?.focus();
      return;
    }

    const name = field('name');
    const replyTo = field('email');
    const subject = field('subject');
    const message = field('message');
    const body = `${message}\n\n${name}\n${replyTo}`;
    setDraftLink(`${email.href}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    inFlight.current = true;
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
      attempted.current = false;
      setMessageLength(0);
      setCustomSubject('');
      setDraftLink(email.href);
      setTopic(null);
      setSubmitStatus('success');
    } catch {
      setSubmitStatus('unconfirmed');
    } finally {
      inFlight.current = false;
    }
  };

  return (
    <div className="contact-stage">
      <div className="contact-layout">
        <div className="portfolio-heading">
          <p className="portfolio-eyebrow">Contact</p>
          <ScrollReveal as="h1" id="contact-title">Get in <em>touch</em></ScrollReveal>
          <ScrollReveal className="portfolio-description">I’m open to roles and projects in web development, AI and automation.</ScrollReveal>
          <button type="button" className="portfolio-text-link write-message" aria-controls="contact-name"
            onClick={() => {
              nameField.current?.focus({ preventScroll: true });
              nameField.current?.form?.scrollIntoView({ block: 'start' });
            }}>
            Write a message <ArrowDown aria-hidden="true" size={16} />
          </button>
          <dl className="contact-details">
            <div>
              <dt>Email</dt>
              <dd className="contact-address">
                <a href={email.href} className="portfolio-text-link">{email.value}</a>
                <button type="button" aria-label="Copy email address" title="Copy email address" onClick={copyEmail}>
                  {copyStatus === 'Copied' ? <Check aria-hidden="true" size={18} /> : <Copy aria-hidden="true" size={18} />}
                </button>
                <span role="status">{copyStatus}</span>
              </dd>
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
          <nav className="social-links" aria-label="Social profiles">
            {SOCIAL_LINKS.map(link => (
              <a key={link.title} href={link.href} aria-label={link.label} title={link.label} target="_blank" rel="noopener noreferrer">
                <link.icon aria-hidden="true" size={21} />
              </a>
            ))}
          </nav>
        </div>

        <div className="contact-compose" data-reveal="detail">
          <form onSubmit={sendEmail} noValidate aria-busy={sending} aria-label="Send a message" className="contact-form">
            <input type="text" name="_honey" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
            <div className="compose-heading">
              <h2>Send a message</h2>
              <p>Name, email, subject and message are required.</p>
            </div>
            <div className="contact-form-pair">
              <div>
                <label htmlFor="contact-name">Name</label>
                <input type="text" ref={nameField} {...fieldProps('name')} autoComplete="name" maxLength={100} placeholder="Full name" />
                <span id="name-error">{errors.name}</span>
              </div>
              <div>
                <label htmlFor="contact-email">Email</label>
                <input type="email" {...fieldProps('email')} autoComplete="email" maxLength={254} placeholder="you@example.com" />
                <span id="email-error">{errors.email}</span>
              </div>
            </div>
            <fieldset className="topic-choices" disabled={sending}>
              <legend>Topic <span>(optional)</span></legend>
              <div>
                {topics.map(choice => (
                  <button
                    key={choice.label}
                    type="button"
                    aria-pressed={topic === choice}
                    aria-controls="contact-subject"
                    onClick={() => chooseTopic(choice)}
                  >
                    {topic === choice && <Check size={15} aria-hidden="true" />}
                    {choice.label}
                  </button>
                ))}
              </div>
              <p role="status" aria-atomic="true">
                {topic
                  ? customSubject ? 'Select again to restore your subject.' : 'Subject filled in. You can edit it below.'
                  : 'Choose a topic to fill in the subject, or write your own.'}
              </p>
            </fieldset>
            <div>
              <label htmlFor="contact-subject">Subject</label>
              <input type="text" {...fieldProps('subject')} value={topic?.subject ?? customSubject} maxLength={150} placeholder="Project inquiry" />
              <span id="subject-error">{errors.subject}</span>
            </div>
            <div>
              <div className="message-label">
                <label htmlFor="contact-message">Message</label>
                <span id="message-count">{messageLength.toLocaleString()} / 5,000</span>
              </div>
              <textarea {...fieldProps('message')} aria-describedby={errors.message ? 'message-error message-count' : 'message-count'}
                rows={4} maxLength={5000} placeholder={topic?.prompt ?? 'Describe the role or project'} />
              <span id="message-error">{errors.message}</span>
            </div>
            <button type="submit" className="portfolio-button" aria-disabled={sending}>
              {sending ? 'Sending…' : 'Send message'} <Send aria-hidden="true" size={16} />
            </button>
          </form>
          <div ref={feedback} role="status" aria-atomic="true" className="form-status" data-status={submitStatus}>
            {sending && 'Waiting for confirmation. Please keep this page open.'}
            {submitStatus === 'success' && <><CircleCheck aria-hidden="true" size={18} /> Thank you. Your message was submitted.</>}
            {submitStatus === 'invalid' && 'Please check the highlighted fields.'}
            {failed && (
              <>
                <CircleAlert aria-hidden="true" size={18} />
                {submitStatus === 'rejected'
                  ? 'Your message was not accepted. Please try again or '
                  : 'Delivery is unconfirmed. Your message may have arrived. You can '}
                <a href={draftLink}>open your draft in email</a>.
              </>
            )}
          </div>
        </div>
      </div>

      <footer className="portfolio-footer">
        <small>© {new Date().getFullYear()} Steward Humiwat. All rights reserved.</small>
        <a href="/" className="portfolio-text-link">Back to top <ArrowUp aria-hidden="true" size={16} /></a>
      </footer>
    </div>
  );
}
