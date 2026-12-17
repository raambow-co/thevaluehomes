import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Loader2, MapPin, Phone } from 'lucide-react';

type EnquiryType = 'New Construction' | 'Renovation' | 'Others';
type NewConstructionPlotOption =
  | 'I already have an open plot.'
  | 'I need to purchase a plot along with construction.';
type LocationOption = 'Hyderabad' | 'Eluru';
type SubmitState = 'idle' | 'submitting' | 'submitted' | 'error';

interface ContactUsPageProps {
  onBackHome: () => void;
}

const TARGET_EMAIL = 'contactus.sriconstructions@gmail.com';
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${TARGET_EMAIL}`;

export const ContactUsPage: React.FC<ContactUsPageProps> = ({ onBackHome }) => {
  const [name, setName] = useState<string>('');
  const [mobile, setMobile] = useState<string>('');
  const [enquiryType, setEnquiryType] = useState<EnquiryType>('New Construction');
  const [plotOption, setPlotOption] = useState<NewConstructionPlotOption>(
    'I already have an open plot.'
  );
  const [location, setLocation] = useState<LocationOption>('Hyderabad');
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setMobile(digitsOnly);
    if (errorMsg) setErrorMsg('');
    if (submitState === 'error') setSubmitState('idle');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setErrorMsg('Please enter your name.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitState('submitting');
    setErrorMsg('');

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: trimmedName,
          mobile: `+91 ${mobile}`,
          enquiryType,
          plotRequirement:
            enquiryType === 'New Construction' ? plotOption : 'Not applicable',
          location,
          _subject: `Value Homes Enquiry (${location}) — ${trimmedName}`,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      setSubmitState('submitted');
    } catch {
      setSubmitState('error');
    }
  };

  const handleReset = () => {
    setName('');
    setMobile('');
    setEnquiryType('New Construction');
    setPlotOption('I already have an open plot.');
    setLocation('Hyderabad');
    setSubmitState('idle');
    setErrorMsg('');
  };

  if (submitState === 'submitted') {
    return (
      <section className="contact-stage" aria-label="Enquiry confirmation">
        <div className="contact-card contact-success-card" role="status" aria-live="polite">
          <div className="contact-success-icon">
            <Check size={20} strokeWidth={2.5} />
          </div>
          <h2 className="contact-title">
            Thank You, <span className="hero-title-accent">{name.trim()}</span>
          </h2>
          <p className="contact-success-text">
            We&apos;ve received your <strong>{enquiryType}</strong> enquiry for{' '}
            <strong>{location}</strong>. Our team will reach out to you on{' '}
            <strong>+91 {mobile}</strong> shortly.
          </p>
          <div className="contact-success-actions">
            <button type="button" className="contact-submit-btn" onClick={handleReset}>
              Submit Another Enquiry
            </button>
            <button type="button" className="contact-ghost-btn" onClick={onBackHome}>
              <ArrowLeft size={14} />
              <span>Back to Home</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  const isSubmitting = submitState === 'submitting';

  return (
    <section className="contact-stage" aria-labelledby="contact-heading">
      <div className="contact-header">
        <button type="button" className="contact-back-link" onClick={onBackHome}>
          <ArrowLeft size={13} />
          <span>Back to Launching Soon</span>
        </button>
        <h1 id="contact-heading" className="contact-title">
          Start Your <span className="hero-title-accent">Enquiry</span>
        </h1>
        <p className="contact-subtitle">
          Share your details below and our construction team will connect with you.
        </p>
      </div>

      <form className="contact-card" onSubmit={handleSubmit} noValidate>
        <div className="contact-grid">
          {/* 1. Name */}
          <div className="field-group">
            <label htmlFor="enquiry-name" className="field-label">
              Name <span className="req">*</span>
            </label>
            <input
              id="enquiry-name"
              type="text"
              value={name}
              disabled={isSubmitting}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Enter your full name"
              className="field-input"
            />
          </div>

          {/* 2. Mobile Number */}
          <div className="field-group">
            <label htmlFor="enquiry-mobile" className="field-label">
              Mobile Number <span className="req">*</span>
            </label>
            <div className="mobile-input-wrap">
              <span className="mobile-prefix">
                <Phone size={12} />
                <span>+91</span>
              </span>
              <input
                id="enquiry-mobile"
                type="tel"
                inputMode="numeric"
                value={mobile}
                disabled={isSubmitting}
                onChange={handleMobileChange}
                placeholder="10-digit mobile number"
                className="mobile-input"
              />
            </div>
          </div>
        </div>

        {/* 3. Enquiry Type */}
        <div className="field-group">
          <span className="field-label">
            Enquiry Type <span className="req">*</span>
          </span>
          <div className="segmented-row" role="radiogroup" aria-label="Enquiry Type">
            {(['New Construction', 'Renovation', 'Others'] as const).map((type) => {
              const active = enquiryType === type;
              return (
                <button
                  key={type}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={isSubmitting}
                  onClick={() => setEnquiryType(type)}
                  className={`seg-pill ${active ? 'is-active' : ''}`}
                >
                  {type}
                </button>
              );
            })}
          </div>

          {enquiryType === 'New Construction' && (
            <div
              className="sub-options-box"
              role="radiogroup"
              aria-label="New Construction plot status"
            >
              {(
                [
                  'I already have an open plot.',
                  'I need to purchase a plot along with construction.',
                ] as const
              ).map((option) => {
                const selected = plotOption === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={isSubmitting}
                    onClick={() => setPlotOption(option)}
                    className={`sub-option-item ${selected ? 'is-selected' : ''}`}
                  >
                    <span className="sub-radio-dot" aria-hidden="true" />
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Location */}
        <div className="field-group">
          <span className="field-label">
            Location <span className="req">*</span>
          </span>
          <div className="location-row" role="radiogroup" aria-label="Location">
            {(['Hyderabad', 'Eluru'] as const).map((city) => {
              const active = location === city;
              return (
                <button
                  key={city}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={isSubmitting}
                  onClick={() => setLocation(city)}
                  className={`loc-pill ${active ? 'is-active' : ''}`}
                >
                  <MapPin size={13} />
                  <span>{city}</span>
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <p className="contact-error" role="alert">
            {errorMsg}
          </p>
        )}

        {submitState === 'error' && (
          <p className="contact-error" role="alert">
            Unable to submit right now. Please email{' '}
            <a href={`mailto:${TARGET_EMAIL}`}>{TARGET_EMAIL}</a>.
          </p>
        )}

        <button
          type="submit"
          className="contact-submit-btn contact-submit-full"
          disabled={isSubmitting}
        >
          <span>{isSubmitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}</span>
          {isSubmitting ? (
            <Loader2 size={15} className="spin-icon" />
          ) : (
            <ArrowRight size={15} />
          )}
        </button>
      </form>
    </section>
  );
};
