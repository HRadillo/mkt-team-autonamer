import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CopyRowProps {
  label: string;
  value: string;
  isPrimary?: boolean;
}

export const CopyRow: React.FC<CopyRowProps> = ({ label, value, isPrimary = false }) => {
  const [copyStatus, setCopyStatus] = useState<'copied' | 'failed'>();
  const copied = copyStatus === 'copied';

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  };

  React.useEffect(() => {
    if (!copyStatus) return;
    const timer = setTimeout(() => setCopyStatus(undefined), 2000);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  const charCount = value ? value.length : 0;

  return (
    <div className="flex flex-col gap-2 mb-6">
      <div className="flex items-center justify-between">
        <span className={`text-xs uppercase tracking-wider font-bold ${isPrimary ? 'text-[rgb(var(--pod-accent))]' : 'text-zinc-500'}`}>
          {label}
        </span>
        <span role="status" className={`text-[10px] font-medium ${copied ? 'text-green-400' : 'text-red-400'}`}>
          {copied ? 'COPIED TO CLIPBOARD' : copyStatus === 'failed' ? 'COPY FAILED. COPY THE TEXT MANUALLY.' : ''}
        </span>
      </div>
      
      <div className="relative group">
        <div className={`
          w-full min-h-[50px] bg-zinc-900/50 rounded-lg border border-zinc-800 
          p-3 pr-24 text-sm font-mono break-all leading-relaxed transition-all duration-300
          group-hover:border-zinc-600 group-hover:shadow-[0_0_15px_rgb(var(--pod-accent)/0.1)]
          ${!value ? 'text-zinc-600 italic' : 'text-zinc-200'}
        `}>
          {value || 'Waiting for input...'}
        </div>
        
        <div className="absolute top-1/2 -translate-y-1/2 right-2 flex items-center gap-3">
          {value && (
            <span className="text-[10px] text-zinc-600 font-mono hidden sm:block">
              {charCount} chars
            </span>
          )}
          
          <button
            aria-label={`Copy ${label}`}
            onClick={handleCopy}
            disabled={!value}
            className={`
              p-2 rounded-md transition-all duration-200 flex items-center justify-center
              ${!value ? 'opacity-30 cursor-not-allowed' : 'opacity-100 hover:bg-[rgb(var(--pod-accent))] hover:text-black text-[rgb(var(--pod-accent))] hover:shadow-[0_0_15px_rgb(var(--pod-accent)/0.6)]'}
              ${copied ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' : ''}
            `}
          >
            {copied ? <Check size={18} /> : <Copy size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
};
