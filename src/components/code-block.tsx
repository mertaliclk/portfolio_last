import { codeToHtml } from 'shiki';

interface CodeBlockProps {
  code: string;
  language?: string;
}

export async function CodeBlock({ code, language }: CodeBlockProps) {
  const lang = language || 'text';

  let html: string;
  try {
    html = await codeToHtml(code, {
      lang,
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    });
  } catch {
    // Fallback for unknown languages
    html = await codeToHtml(code, {
      lang: 'text',
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    });
  }

  return (
    <div className="relative my-6">
      {language && (
        <div className="absolute top-0 right-0 px-3 py-1 text-xs font-mono text-muted-foreground bg-muted rounded-bl-md rounded-tr-md z-10">
          {language}
        </div>
      )}
      <div
        className="rounded-lg overflow-x-auto border [&_pre]:p-4 [&_pre]:text-sm [&_pre]:leading-relaxed [&_code]:font-mono
          [&_.shiki]:!bg-muted dark:[&_.shiki.github-light]:hidden [&_.shiki.github-dark]:hidden dark:[&_.shiki.github-dark]:block"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
