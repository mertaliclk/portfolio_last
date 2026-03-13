'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Code, FolderGit2, Wrench, GraduationCap } from 'lucide-react';
import { skillsData } from '@/data/skills';
import { projects } from '@/data/projects';

interface StatItem {
  label: string;
  value: number;
  suffix: string;
  icon: React.ReactNode;
}

const stats: StatItem[] = [
  {
    label: 'Projects Built',
    value: projects.length,
    suffix: '+',
    icon: <FolderGit2 className="h-7 w-7" />,
  },
  {
    label: 'Technologies',
    value: skillsData.languages.length + skillsData.frameworks.length + skillsData.tools.length,
    suffix: '+',
    icon: <Code className="h-7 w-7" />,
  },
  {
    label: 'Tools & Platforms',
    value: skillsData.tools.length,
    suffix: '+',
    icon: <Wrench className="h-7 w-7" />,
  },
  {
    label: 'Fields of Study',
    value: 5,
    suffix: '',
    icon: <GraduationCap className="h-7 w-7" />,
  },
];

function useCountUp(target: number, isVisible: boolean, duration = 1600) {
  const [count, setCount] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!isVisible || hasAnimated.current) return;
    hasAnimated.current = true;

    const steps = 40;
    const increment = target / steps;
    const stepTime = duration / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      // Ease-out quad
      const progress = step / steps;
      const eased = 1 - (1 - progress) * (1 - progress);
      current = Math.round(eased * target);
      setCount(current);
      if (step >= steps) {
        setCount(target);
        clearInterval(timer);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [isVisible, target, duration]);

  return count;
}

function StatCard({ stat, isVisible, delay }: { stat: StatItem; isVisible: boolean; delay: number }) {
  const count = useCountUp(stat.value, isVisible);

  return (
    <div
      className={`group relative flex flex-col items-center gap-3 p-6 rounded-2xl bg-card/60 backdrop-blur-sm border border-border/50 transition-all duration-700 ease-out hover-glow hover:border-primary/30 hover:scale-105 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary/20">
        {stat.icon}
      </div>
      <div className="text-center">
        <p className="text-3xl font-bold font-headline tabular-nums">
          {count}
          <span className="text-primary">{stat.suffix}</span>
        </p>
        <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
      </div>
    </div>
  );
}

export function StatsCounter() {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  const handleIntersect = useCallback((entries: IntersectionObserverEntry[]) => {
    if (entries[0].isIntersecting) setIsVisible(true);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(handleIntersect, { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleIntersect]);

  return (
    <div ref={ref} className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mt-16">
      {stats.map((stat, i) => (
        <StatCard key={stat.label} stat={stat} isVisible={isVisible} delay={i * 120} />
      ))}
    </div>
  );
}
