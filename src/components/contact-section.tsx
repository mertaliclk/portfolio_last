'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Download, Mail, Copy, Send, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { socialLinks } from '@/data/social-links';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { GradientMesh } from '@/components/gradient-mesh';

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(3, 'Subject must be at least 3 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactSection() {
  const { ref: sectionRef, isVisible } = useScrollAnimation();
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
          `Hi Mert,\n\nName: ${data.name}\nEmail: ${data.email}\n\n${data.message}`
        );
        window.open(`mailto:${email}?subject=${mailtoSubject}&body=${mailtoBody}`, '_self');
        toast({
          title: 'Opening email client...',
          description: 'Your message details have been pre-filled in your email client.',
        });
        form.reset();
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
        document.execCommand('copy');
        document.body.removeChild(textarea);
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
    <section id="contact" ref={sectionRef} className="w-full py-12 md:py-24 lg:py-32 bg-secondary/80 backdrop-blur-sm relative overflow-hidden">
      <GradientMesh variant="default" />
      <div className="container mx-auto px-4 md:px-6 relative z-10">

        <div className={`text-center space-y-3 mb-12 transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <h2 className="font-headline text-3xl font-bold tracking-tighter md:text-4xl/tight heading-gradient">Get in Touch</h2>
          <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            Have a project in mind, or just want to say hello? I&apos;m always open to discussing new opportunities and collaborations.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-2 max-w-5xl mx-auto">
          {/* Contact Form */}
          <div className={`space-y-6 transition-all duration-700 ease-out delay-200 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}>
            <h3 className="font-headline text-xl font-semibold text-foreground">Send a Message</h3>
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
                          className="min-h-[120px] resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full btn-interaction" disabled={isSubmitting || submitted}>
                  {submitted ? (
                    <>✓ Message Sent</>
                  ) : isSubmitting ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</>
                  ) : (
                    <><Send className="mr-2 h-4 w-4" /> Send Message</>
                  )}
                </Button>
              </form>
            </Form>
          </div>

          {/* Direct Contact Info */}
          <div className={`space-y-8 flex flex-col justify-center transition-all duration-700 ease-out delay-400 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}`}>
            <div className="space-y-4">
              <h3 className="font-headline text-xl font-semibold text-foreground">Or Reach Out Directly</h3>
              <div className="relative group inline-flex items-center">
                <Mail className="mr-3 h-5 w-5 text-muted-foreground" />
                <a href={`mailto:${email}`} className="font-mono text-sm sm:text-base text-primary transition-all duration-300 hover:tracking-wider">
                  {email}
                </a>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleCopy}
                  className="ml-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity h-8 w-8"
                  aria-label="Copy email address"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Connect</h4>
              <div className="flex items-center gap-3">
                {socialLinks.map((social, index) => (
                  <Button key={social.label} variant="outline" size="icon" asChild className="hover:scale-110 hover:-translate-y-1 hover:shadow-[0_0_15px_hsl(var(--primary)/0.35)] hover:border-primary/50 transition-all duration-300" style={{ transitionDelay: isVisible ? `${600 + index * 100}ms` : '0ms' }}>
                    <a href={social.href} target="_blank" rel="noopener noreferrer">
                      <social.icon className="h-5 w-5" />
                      <span className="sr-only">{social.label}</span>
                    </a>
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <Button asChild variant="outline" className="btn-interaction">
                <a href="/resume.pdf" download>
                  <Download className="mr-2 h-4 w-4" /> Download Resume <span className="ml-1 text-xs text-muted-foreground">(PDF)</span>
                </a>
              </Button>
            </div>
          </div>
      </div>

      </div>
    </section>
  );
}
