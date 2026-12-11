import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Send } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

interface FeedbackEntry {
  id: string;
  name: string;
  message: string;
  created_at: string;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Feedback() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [feedbacks, setFeedbacks] = useState<FeedbackEntry[]>([]);
  const [loadingFeedbacks, setLoadingFeedbacks] = useState(!!supabase);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let cancelled = false;
    const loadFeedback = async () => {
      try {
        const { data, error } = await client.from('feedback')
          .select('id, name, message, created_at')
          .order('created_at', { ascending: false });
        if (cancelled) return;
        if (error) throw error;
        setFeedbacks(previous => {
          const entries = data || [];
          const known = new Set(previous.map(entry => entry.id));
          return [...previous, ...entries.filter(entry => !known.has(entry.id))];
        });
      } catch (error) {
        if (!cancelled) console.error('Error fetching feedbacks:', error);
      } finally {
        if (!cancelled) setLoadingFeedbacks(false);
      }
    };
    loadFeedback();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (submitStatus === 'success' || submitStatus === 'error') {
      const timer = window.setTimeout(() => setSubmitStatus('idle'), submitStatus === 'success' ? 3000 : 4000);
      return () => window.clearTimeout(timer);
    }
  }, [submitStatus]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !message.trim() || submitStatus === 'loading') return;

    setSubmitStatus('loading');
    try {
      const { data, error } = await supabase.from('feedback')
        .insert([{ name: name.trim() || 'Anonymous', message: message.trim() }])
        .select();
      if (error) throw error;
      const entry = data?.[0];
      if (entry) setFeedbacks(previous => [entry, ...previous.filter(item => item.id !== entry.id)]);
      setName('');
      setMessage('');
      setSubmitStatus('success');
    } catch (error) {
      console.error('Error submitting feedback:', error);
      setSubmitStatus('error');
    }
  };

  if (!supabase) {
    return (
      <section id="feedback-section" tabIndex={-1} className="feedback-offline">
        <h3>Guestbook Offline</h3>
        <p className="portfolio-description">The feedback section is currently disabled because the Supabase environment variables are missing.</p>
        <p className="portfolio-description">Please define these environment variables in your deployment settings:</p>
        <ul>
          <li><code>VITE_SUPABASE_URL</code></li>
          <li><code>VITE_SUPABASE_ANON_KEY</code></li>
        </ul>
      </section>
    );
  }

  return (
    <section id="feedback-section" tabIndex={-1}>
      <div className="portfolio-heading portfolio-heading-secondary">
        <p className="portfolio-eyebrow">Visitor Corner</p>
        <h3>Guestbook &amp; Feedback</h3>
        <p>Have a question, feedback, or just want to say hi? Leave a message below!</p>
      </div>
      <div className="contact-layout">
        <form className="portfolio-form feedback-form" onSubmit={handleSubmit}>
          <h4>Leave a Message</h4>
          <label>
            Your Name (Optional)
            <input type="text" value={name} onChange={event => setName(event.target.value)} placeholder="Anonymous" disabled={submitStatus === 'loading'} />
          </label>
          <label>
            Message <span aria-hidden="true">*</span>
            <textarea required rows={4} value={message} onChange={event => setMessage(event.target.value)} placeholder="Share your thoughts..." disabled={submitStatus === 'loading'} />
          </label>
          <button type="submit" className="portfolio-button" disabled={submitStatus === 'loading' || !message.trim()}>
            {submitStatus === 'loading' ? 'Sending...' : 'Submit Feedback'} <Send aria-hidden="true" size={16} />
          </button>
          <div role="status">
            {submitStatus === 'success' && <p>Thank you! Your feedback has been shared.</p>}
            {submitStatus === 'error' && <p>Failed to submit. Please try again.</p>}
          </div>
        </form>
        <div>
          <h4>Recent Messages</h4>
          {loadingFeedbacks ? (
            <p role="status" className="portfolio-description">Loading guestbook...</p>
          ) : feedbacks.length === 0 ? (
            <p className="portfolio-description">No messages yet. Be the first to leave one!</p>
          ) : (
            <ul className="feedback-messages" tabIndex={0} aria-label="Recent Messages">
              {feedbacks.map(entry => (
                <li key={entry.id}>
                  <div><h5>{entry.name}</h5><time dateTime={entry.created_at} className="portfolio-meta">{formatDate(entry.created_at)}</time></div>
                  <p className="portfolio-description">{entry.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
