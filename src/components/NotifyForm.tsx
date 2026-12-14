import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';

type FormStatus = 'idle' | 'invalid' | 'submitted';

export const NotifyForm: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const [status, setStatus] = useState<FormStatus>('idle');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);

    if (!isValidEmail) {
      setStatus('invalid');
      return;
    }

    setStatus('submitted');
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

  return (
    <form className="notify-form" onSubmit={handleSubmit} noValidate>
      <div className={`notify-input-wrap ${status === 'invalid' ? 'is-invalid' : ''}`}>
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === 'invalid') setStatus('idle');
          }}
          placeholder="Enter your email for launch updates"
          aria-label="Email address for launch notification"
          className="notify-input"
        />
        <button type="submit" className="notify-btn">
          <span>Notify Me</span>
          <ArrowRight size={14} strokeWidth={2} />
        </button>
      </div>
      {status === 'invalid' && (
        <p className="notify-error" role="alert">
          Please enter a valid email address.
        </p>
      )}
    </form>
  );
};
