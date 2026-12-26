import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useToast } from './Toast';

interface CopyButtonProps {
  value: string;
  label: string;
  tone?: 'dark' | 'light';
}

export function CopyButton({ value, label, tone = 'light' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    showToast(`${label} copied.`);
    window.setTimeout(() => setCopied(false), 1900);
  };

  const styles =
    tone === 'dark'
      ? 'border-[#C9A45C]/40 text-[#E2C685] hover:bg-[#C9A45C] hover:text-[#070B14]'
      : 'border-[#0F141F]/18 text-[#0F141F] hover:bg-[#070B14] hover:text-[#E2C685]';

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={`Copy ${label}`}
      className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${styles}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#C9A45C]" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}
