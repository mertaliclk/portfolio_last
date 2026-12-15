'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Copy, Send, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { socialLinks } from '@/data/social-links';
import { PixelIcon } from '@/components/pixel-icons';

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(3, 'Subject must be at least 3 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactSection() {
  const email = 'mertali@alumni.sabanciuniv.edu';
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || '';

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (data: ContactFormValues) => {
    setIsSubmitting(true);
    try {
      if (WEB3FORMS_KEY) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            name: data.name,
            email: data.email,
            subject: data.subject,
            message: data.message,
          }),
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
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="you@example.com" type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <FormControl>
                      <Input placeholder="What's this about?" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Tell me about your project or idea..."
                        className="min-h-[120px] resize-y"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full btn-interaction"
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
          </Form>
        </div>
      </div>
    </section>
  );
}
