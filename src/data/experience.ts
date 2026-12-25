export interface ExperienceItem {
  year: string;
  title: string;
  description: string;
}

// Newest first. The career path walks both lists from the end; a new entry needs a building in public/art/career-*.webp.
export const experienceData: ExperienceItem[] = [
  {
    year: '2025 – Present',
    title: 'ATEZ',
    description: 'I work on AI and data processing for customs compliance and cross-border trade.',
  },
  {
    year: '2024',
    title: 'PulpoAR',
    description: 'I built React and TypeScript interfaces for managing product libraries in an AR virtual try-on platform.',
  },
  {
    year: '2023',
    title: 'INOV8',
    description: 'I worked on both sides of a storefront for 3D-printed products with a team from Sabancı University.',
  },
  {
    year: '2022',
    title: 'Encom Networks',
    description: 'I developed embedded Linux software for machine-to-machine gateways running on ARM and MIPS devices.',
  },
];

export const educationData: ExperienceItem[] = [
  {
    year: '2019 – 2024',
    title: 'Sabancı University',
    description: 'B.Sc. in Computer Science and Engineering',
  },
  {
    year: '2014 – 2018',
    title: 'Çakabey Science School',
    description: 'High school',
  },
];
