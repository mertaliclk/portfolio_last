import { codeToHtml } from 'shiki';
import { CodeCopy } from '@/components/code-copy';

interface CodeBlockProps {
  code: string;
  language?: string;
}

export async function CodeBlock({ code, language = 'text' }: CodeBlockProps) {
  const highlight = (lang: string) =>
    codeToHtml(code, {
      lang,
      themes: {
        light: 'github-light-high-contrast',
        dark: 'github-dark-high-contrast',
      },
    });
  const html = await highlight(language).catch(() => highlight('text'));

  return (
    <div className="code-sample">
      <div className="code-tools">
        <span>{language}</span>
        <CodeCopy />
      </div>
      <div
        className="code-window"
        tabIndex={0}
        role="region"
        aria-label={language + ' code sample'}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
