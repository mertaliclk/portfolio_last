export interface SkillCategory {
  title: string;
  iconType: 'code' | 'terminal';
  skills: string[];
}

export const skillsData = {
  languages: [
    'Python', 'C', 'C++', 'JavaScript', 'TypeScript', 'Swift', 'SQL',
    'MATLAB', 'Bash (Shell Scripting)', 'Assembly', 'Scheme', 'Prolog', 'Verilog',
  ],
  frameworks: [
    'React', 'Next.js', 'Node.js', 'Vue.js', 'Flutter', 'Tailwind CSS',
    'Redux / Zustand', 'Vite', 'Chakra UI / MUI', 'TensorFlow / PyTorch',
    'scikit-learn', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'OpenCV',
    'LangChain / LlamaIndex',
  ],
  tools: [
    'Git', 'Firebase', 'PostgreSQL / MongoDB', 'Vercel', 'Nginx',
    'Kali Linux', 'Wireshark', 'Figma', 'Postman',
  ],
};

export const skillCategories: SkillCategory[] = [
  {
    title: 'Languages',
    iconType: 'code',
    skills: skillsData.languages,
  },
  {
    title: 'Frameworks & Libraries',
    iconType: 'code',
    skills: skillsData.frameworks,
  },
  {
    title: 'Tools & Platforms',
    iconType: 'terminal',
    skills: skillsData.tools,
  },
];
