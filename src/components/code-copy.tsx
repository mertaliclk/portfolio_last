'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export async function copySnippet(button: HTMLButtonElement) {
  const code = button.closest('.code-sample')?.querySelector('code');
  if (!code?.textContent) return 'Copy';
  try {
    await navigator.clipboard.writeText(code.textContent);
    return 'Copied';
  } catch {
    // Allow manual copying when clipboard access is blocked.
    const selection = window.getSelection();
    if (!selection) return 'Copy unavailable';
    const range = document.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    return 'Selected';
  }
}

export function CodeCopy() {
  const [label, setLabel] = useState('Copy');
  const reset = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(reset.current), []);

  return (
    <button
      type="button"
      onClick={async (event) => {
        const result = await copySnippet(event.currentTarget);
        setLabel(result);
        window.clearTimeout(reset.current);
        reset.current = window.setTimeout(() => setLabel('Copy'), 2200);
      }}
    >
      {label === 'Copied' ? <Check size={15} /> : <Copy size={15} />}
      <span aria-live="polite">{label}</span>
    </button>
  );
}
