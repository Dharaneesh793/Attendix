import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toasts } = useApp();

  if (!toasts.length) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          {t.tone === 'success' && <CheckCircle2 size={18} color="var(--present)" />}
          {t.tone === 'error' && <AlertCircle size={18} color="var(--absent)" />}
          {t.tone === 'info' && <Info size={18} color="var(--secondary)" />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
