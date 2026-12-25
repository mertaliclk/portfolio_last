'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Copy, Send, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { email, socialLinks } from '@/data/social-links';
import { PixelIcon } from '@/components/pixel-icons';

const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || '';

const fields = [
  {
    name: 'name',
    label: 'Name',
    problem: 'Name must be at least 2 characters',
    input: { placeholder: 'Your name', minLength: 2, autoComplete: 'name' },
  },
  {
    name: 'email',
    label: 'Email',
    problem: 'Please enter a valid email address',
    input: { type: 'email', placeholder: 'you@example.com', pattern: '[^@\\s]+@[^@\\s]+\\.[^@\\s]+', autoComplete: 'email' },
  },
  {
    name: 'subject',
    label: 'Subject',
    problem: 'Subject must be at least 3 characters',
    input: { placeholder: "What's this about?", minLength: 3 },
  },
  {
    name: 'message',
    label: 'Message',
    problem: 'Message must be at least 10 characters',
    input: { placeholder: 'Tell me about your project or idea...', minLength: 10 },
  },
] as const;

export function ContactSection() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [invalid, setInvalid] = useState<string[]>([]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const wrong = [...form.querySelectorAll<HTMLInputElement>('[name]')].filter((field) => !field.validity.valid);
    setInvalid(wrong.map((field) => field.name));
    if (wrong.length) return wrong[0].focus();

    const data = Object.fromEntries(new FormData(form)) as Record<(typeof fields)[number]['name'], string>;
    setIsSubmitting(true);
    try {
      if (WEB3FORMS_KEY) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ access_key: WEB3FORMS_KEY, ...data }),
        });
        const result = await res.json();
        if (result.success) {
          setSubmitted(true);
          form.reset();
          toast({
            title: 'Message sent!',
            description: 'Thank you for reaching out. I will get back to you soon.',
          });
        } else {
          throw new Error('Form submission failed');
        }
      } else {
        // Fallback to mailto if no Web3Forms key is configured
        const mailtoSubject = encodeURIComponent(data.subject);
        const mailtoBody = encodeURIComponent(
          `Hi Mert,\n\nName: ${data.name}\nEmail: ${data.email}\n\n${data.message}`,
        );
        window.open(`mailto:${email}?subject=${mailtoSubject}&body=${mailtoBody}`, '_self');
        toast({
          title: 'Opening email client...',
          description: 'Your message details have been pre-filled in your email client.',
        });
      }
    } catch {
      toast({
        title: 'Something went wrong',
        description: 'Please try sending an email directly.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        // Fallback for older browsers / HTTP contexts
        const textarea = document.createElement('textarea');
        textarea.value = email;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        textarea.remove();
        if (!copied) throw new Error('Clipboard unavailable');
      }
      toast({
        title: 'Email Copied!',
        description: 'The email address has been copied to your clipboard.',
      });
    } catch {
      toast({
        title: 'Copy failed',
        description: 'Please copy the email address manually.',
        variant: 'destructive',
      });
    }
  };

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap block-section contact-grid">
        <div>
          <div className="section-heading">
            <h2 id="contact-title">
              <PixelIcon name="mail" />
              Let’s talk
            </h2>
          </div>
          <p>Have a project in mind or a question about my work? Send me a note.</p>
          <div className="email">
            <a href={'mailto:' + email}>{email}</a>
            <button onClick={handleCopy} className="icon-link" aria-label="Copy email address">
              <Copy size={18} />
            </button>
          </div>
          <div className="flex gap-3">
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                title={label}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-link"
              >
                <Icon size={22} />
              </a>
            ))}
          </div>
        </div>
        <div>
          <form
            noValidate
            onSubmit={onSubmit}
            // A corrected field loses its message right away.
            onInput={(event) => {
              const { name, validity } = event.target as HTMLInputElement;
              if (validity.valid) setInvalid((names) => (names.includes(name) ? names.filter((item) => item !== name) : names));
            }}
            className="grid gap-4 sm:grid-cols-2"
          >
            {fields.map(({ name, label, problem, input }) => {
              const wrong = invalid.includes(name);
              const props = {
                ...input,
                id: 'contact-' + name,
                name,
                required: true,
                'aria-invalid': wrong,
                'aria-describedby': wrong ? 'contact-' + name + '-problem' : undefined,
              };
              return (
                <div key={name} className={'space-y-2' + (name === 'subject' || name === 'message' ? ' sm:col-span-2' : '')}>
                  <Label htmlFor={props.id}>{label}</Label>
                  {name === 'message' ? <Textarea {...props} className="min-h-[120px] resize-y" /> : <Input {...props} />}
                  {wrong && (
                    <p id={'contact-' + name + '-problem'} className="field-problem">
                      {problem}
                    </p>
                  )}
                </div>
              );
            })}
            <Button
              type="submit"
              className="w-full btn-interaction sm:col-span-2"
              disabled={isSubmitting || submitted}
            >
              {submitted ? (
                <>✓ Message Sent</>
              ) : isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" /> {WEB3FORMS_KEY ? 'Send message' : 'Open email app'}
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
