import { useEffect, useState } from 'react';
import { FaCheck, FaCopy, FaEnvelopeOpenText, FaTimes } from 'react-icons/fa';
import { QA_PROFILE } from '../data/qaAudit';

interface RecruiterContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type FieldErrors = Partial<Record<'name' | 'email' | 'message', string>>;

export function RecruiterContactModal({ isOpen, onClose }: RecruiterContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [draftReady, setDraftReady] = useState(false);
  const [copiedState, setCopiedState] = useState<'none' | 'message' | 'email' | 'error'>('none');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formattedSubject = company.trim()
    ? `QA Role Inquiry from ${name.trim()} (${company.trim()})`
    : `QA Role Inquiry from ${name.trim()}`;

  const formattedBody = [
    `Name: ${name.trim()}`,
    `Email: ${email.trim()}`,
    company.trim() ? `Company: ${company.trim()}` : null,
    '',
    message.trim(),
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  const mailtoHref = `mailto:${QA_PROFILE.contactEmail}?subject=${encodeURIComponent(
    formattedSubject
  )}&body=${encodeURIComponent(formattedBody)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: FieldErrors = {};
    if (!name.trim()) newErrors.name = 'Name is required.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Valid email address is required.';
    }
    if (!message.trim()) newErrors.message = 'Message is required.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setCopiedState('none');
    setDraftReady(true);
  };

  const handleCopy = async (text: string, target: 'message' | 'email') => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        setCopiedState(target);
        window.setTimeout(() => setCopiedState('none'), 2200);
        return;
      }
      setCopiedState('error');
    } catch {
      setCopiedState('error');
    }
  };

  const handleResetAndClose = () => {
    setDraftReady(false);
    setCopiedState('none');
    setErrors({});
    setName('');
    setEmail('');
    setCompany('');
    setMessage('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close contact modal"
          className="absolute right-4 top-4 cursor-pointer rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <FaTimes className="h-4 w-4" />
        </button>

        {draftReady ? (
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FaEnvelopeOpenText className="h-5 w-5" />
            </div>
            <h3 id="contact-modal-title" className="mt-4 text-xl font-bold tracking-tight text-zinc-900">
              Your email draft is ready
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              This static portfolio does not send emails automatically. Open your email client
              with the pre-filled draft or copy the message below to send to{' '}
              <span className="font-mono-num text-xs font-medium text-zinc-900">
                {QA_PROFILE.contactEmail}
              </span>
              .
            </p>

            <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-xs font-semibold text-zinc-700">
                Subject: <span className="font-normal text-zinc-900">{formattedSubject}</span>
              </p>
              <pre className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-zinc-700">
                {formattedBody}
              </pre>
            </div>

            {copiedState === 'error' && (
              <p className="mt-2 text-xs text-amber-700">
                Clipboard access is blocked in this browser. Select the text above to copy manually.
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setDraftReady(false)}
                className="cursor-pointer rounded-lg px-3 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                Edit draft
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(`${formattedSubject}\n\n${formattedBody}`, 'message')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  {copiedState === 'message' ? (
                    <>
                      <FaCheck className="h-3 w-3 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <FaCopy className="h-3 w-3 text-zinc-500" />
                      Copy Message
                    </>
                  )}
                </button>
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <FaEnvelopeOpenText className="h-3 w-3" />
                  Open Email Draft
                </a>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="cursor-pointer rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h3 id="contact-modal-title" className="text-xl font-bold tracking-tight text-zinc-900">
              Contact {QA_PROFILE.name}
            </h3>
            <p className="mt-1 text-sm text-zinc-600">
              Prepare an email draft for QA Engineer opportunities in Baku or on-site roles.
            </p>

            <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs">
              <span className="font-mono-num truncate text-zinc-700">{QA_PROFILE.contactEmail}</span>
              <button
                type="button"
                onClick={() => handleCopy(QA_PROFILE.contactEmail, 'email')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded px-2 py-1 font-medium text-blue-600 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                {copiedState === 'email' ? (
                  <>
                    <FaCheck className="h-3 w-3 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <FaCopy className="h-3 w-3" />
                    Copy Email
                  </>
                )}
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold uppercase tracking-wider text-zinc-700">
                  Your Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="e.g. Leyla Mammadova"
                  className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 ${
                    errors.name
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-zinc-200 focus:border-blue-600 focus:ring-blue-600'
                  }`}
                />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold uppercase tracking-wider text-zinc-700">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="name@company.com"
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 ${
                      errors.email
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-zinc-200 focus:border-blue-600 focus:ring-blue-600'
                    }`}
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="contact-company" className="block text-xs font-semibold uppercase tracking-wider text-zinc-700">
                    Company (Optional)
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Company name"
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold uppercase tracking-wider text-zinc-700">
                  Message / Role Details <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  placeholder="Share details about the QA role, team, or interview timeline..."
                  className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 ${
                    errors.message
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-zinc-200 focus:border-blue-600 focus:ring-blue-600'
                  }`}
                />
                {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <FaEnvelopeOpenText className="h-3.5 w-3.5" />
                  Prepare Email Draft
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
