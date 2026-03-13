export interface Certification {
  name: string;
  issuer: string;
  date: string;
  url?: string;
}

export const certifications: Certification[] = [
  {
    name: 'TensorFlow Developer Certificate',
    issuer: 'Google',
    date: '2024',
    url: 'https://www.credential.net/',
  },
  {
    name: 'Deep Learning Specialization',
    issuer: 'Coursera (DeepLearning.AI)',
    date: '2023',
    url: 'https://www.coursera.org/specializations/deep-learning',
  },
  {
    name: 'CompTIA Security+ (Studied)',
    issuer: 'CompTIA',
    date: '2024',
  },
  {
    name: 'Firebase App Development',
    issuer: 'Google',
    date: '2023',
  },
];
