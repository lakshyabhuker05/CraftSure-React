import { AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';

export default function StatusBadge({ status }) {
  if (status === 'Strong visual match' || status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-600">
        <CheckCircle2 className="h-3.5 w-3.5" />
        {status}
      </span>
    );
  }
  if (status === 'Possible visual match' || status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/40 bg-gold-400/15 px-3 py-1 text-xs font-semibold text-gold-600">
        <HelpCircle className="h-3.5 w-3.5" />
        {status}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-terracotta-500/35 bg-terracotta-500/10 px-3 py-1 text-xs font-semibold text-terracotta-600">
      <AlertTriangle className="h-3.5 w-3.5" />
      {status}
    </span>
  );
}
