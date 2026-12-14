import React, { useState } from 'react';
import { ArrowRight, Check, Loader2 } from 'lucide-react';

type FormStatus = 'idle' | 'invalid' | 'submitting' | 'submitted' | 'error';

const TARGET_EMAIL = 'contactus.sriconstructions@gmail.com';
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${TARGET_EMAIL}`;

interface FormSubmitResponse {
  success?: string | boolean;
  message?: string;
}

export const NotifyForm: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const [status, setStatus] = useState<FormStatus>('idle');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);

    if (!isValidEmail) {
      setStatus('invalid');
      return;
    }

    setStatus('submitting');

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email: trimmed,
          _subject: 'Value Homes — New Launch Update Subscriber',
          _template: 'table',
          _captcha: 'false',
          message: `New launch notification request from: ${trimmed}`,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = (await response.json()) as FormSubmitResponse;
      if (data.success === false || data.success === 'false') {
        throw new Error(data.message || 'Submission failed');
      }

      setStatus('submitted');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'submitted') {
    return (
      <div className="notify-success" role="status" aria-live="polite">
        <span className="notify-success-icon">
          <Check size={14} strokeWidth={2.5} />
        </span>
        <span>
          Thank you — we&apos;ll notify <strong>{email.trim()}</strong> when we launch.
        </span>
      </div>
    );
  }

  const isSubmitting = status === 'submitting';

  return (
    <form className="notify-form" onSubmit={handleSubmit} noValidate>
      <div className={`notify-input-wrap ${status === 'invalid' ? 'is-invalid' : ''}`}>
        <input
          type="email"
          value={email}
          disabled={isSubmitting}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === 'invalid' || status === 'error') {
              setStatus('idle');
            }
          }}
          placeholder="Enter your email for launch updates"
          aria-label="Email address for launch notification"
          className="notify-input"
        />
        <button type="submit" className="notify-btn" disabled={isSubmitting}>
          <span>{isSubmitting ? 'Sending...' : 'Notify Me'}</span>
          {isSubmitting ? (
            <Loader2 size={14} strokeWidth={2} className="spin-icon" />
          ) : (
            <ArrowRight size={14} strokeWidth={2} />
          )}
        </button>
      </div>
      {status === 'invalid' && (
        <p className="notify-error" role="alert">
          Please enter a valid email address.
        </p>
      )}
      {status === 'error' && (
        <p className="notify-error" role="alert">
          Unable to send right now. Please email{' '}
          <a href={`mailto:${TARGET_EMAIL}?subject=Value%20Homes%20Launch%20Updates`}>
            {TARGET_EMAIL}
          </a>
          .
        </p>
      )}
    </form>
  );
};
