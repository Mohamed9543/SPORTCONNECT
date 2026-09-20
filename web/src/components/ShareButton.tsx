import { useState } from 'react';
import { Check, Link2 } from 'lucide-react';

interface Props {
  title: string;
  text?: string;
}

export function ShareButton({ title, text }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        // user cancelled the native share sheet — no action needed
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable — silently ignore
    }
  }

  return (
    <button onClick={handleShare} className="text-xs font-medium text-[var(--color-text-secondary)] underline">
      {copied ? (
        <>
          <Check className="mr-1 inline h-3.5 w-3.5 align-text-bottom" aria-hidden="true" />Link copied
        </>
      ) : (
        <>
          <Link2 className="mr-1 inline h-3.5 w-3.5 align-text-bottom" aria-hidden="true" />Share
        </>
      )}
    </button>
  );
}
