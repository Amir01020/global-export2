import { useState } from 'react';
import { ArrowRight, Mail } from 'lucide-react';

// Email capture. There is no backend yet: a valid address shows the
// thank-you state (wire `send` to the CRM or mail service).
export default function EmailForm({ className = '', placeholder, button, icon = false, done }) {
  const [state, setState] = useState('idle');
  const onSubmit = async (e) => {
    e.preventDefault();
    const input = e.currentTarget.elements.email;
    if (!input.checkValidity()) {
      setState('error');
      input.focus();
      return;
    }
    setState('sent');
  };
  return (
    <form className={`mailf ${className} is-${state}`} onSubmit={onSubmit} noValidate>
      <label className="mailf__field">
        {icon && <Mail className="mailf__ic" size={20} strokeWidth={1.8} />}
        <span className="sr">{placeholder}</span>
        <input name="email" type="email" required placeholder={placeholder} autoComplete="email" onInput={() => state === 'error' && setState('idle')} disabled={state === 'sent'} />
      </label>
      <button className="btn btn--green" type="submit" disabled={state === 'sent'}>
        {button} <ArrowRight size={18} strokeWidth={2} />
      </button>
      <p className="mailf__msg" role="status" aria-live="polite">
        {state === 'sent' ? done : state === 'error' ? 'Please enter a valid email address.' : ''}
      </p>
    </form>
  );
}
