export interface Testimonial {
  name: string;
  role: string;
  company: string;
  text: string;
}

export const testimonials: Testimonial[] = [
  {
    name: 'Irmak Bayir',
    role: 'Project Manager',
    company: 'Sabancı University',
    text: 'Mert consistently demonstrated exceptional problem-solving skills. His ability to translate complex AI concepts into working systems was impressive, and he was always the go-to person for tackling the most challenging technical issues.',
  },
  {
    name: 'Kaan Ozbilgin',
    role: 'CEO',
    company: 'Dovet',
    text: 'Working with Mert at Dovet was a pleasure. He brought a rare combination of AI expertise and full-stack development skills that helped us ship a production-ready AI-powered vet platform in record time.',
  },
  {
    name: 'Ege Bayir',
    role: 'CTO',
    company: 'Dovet',
    text: 'Mert has a deep understanding of machine learning pipelines and clean code architecture. His contributions to our AI features were critical to the product launch, and he mentored other members of the team along the way.',
  },
];
