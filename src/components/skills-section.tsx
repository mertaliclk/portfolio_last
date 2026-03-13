'use client';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from '@/components/ui/badge';
import { Code, Terminal } from 'lucide-react';
import { skillCategories } from '@/data/skills';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { GradientMesh } from '@/components/gradient-mesh';
import { StatsCounter } from '@/components/stats-counter';

const iconMap = {
  code: <Code className="w-6 h-6 mr-3 text-primary" />,
  terminal: <Terminal className="w-6 h-6 mr-3 text-primary" />,
};

export function SkillsSection() {
    const { ref: sectionRef, isVisible } = useScrollAnimation();

    return (
        <section id="skills" ref={sectionRef} className="w-full py-12 md:py-24 lg:py-32 bg-secondary/80 backdrop-blur-sm relative overflow-hidden dot-grid">
            <GradientMesh variant="alt" />
            <div className="container mx-auto px-4 md:px-6 relative z-10">
                <div className={`text-center mb-16 transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl heading-gradient">
                        Skills & Expertise
                    </h2>
                    <p className="max-w-[900px] mx-auto text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mt-4">
                        A snapshot of the programming languages, tools, and technologies I work with.
                    </p>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {skillCategories.map((category, index) => (
                         <div key={index} className={`transition-all duration-500 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`} style={{ transitionDelay: `${index * 150}ms`}}>
                             <Card className="bg-card border-2 border-border/40 h-full card-hover">
                                 <CardHeader>
                                     <CardTitle className="flex items-center">
                                         {iconMap[category.iconType]}
                                         {category.title}
                                     </CardTitle>
                                 </CardHeader>
                                 <CardContent>
                                     <div className="flex flex-wrap gap-2">
                                         {category.skills.map((skill, skillIndex) => (
                                             <Badge
                                               key={skill}
                                               variant="secondary"
                                               className={`text-sm py-1 px-3 transition-all duration-500 ease-out hover:bg-primary hover:text-primary-foreground hover:scale-110 hover:shadow-[0_0_12px_hsl(var(--primary)/0.4)] cursor-default ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
                                               style={{ transitionDelay: isVisible ? `${index * 150 + skillIndex * 50}ms` : '0ms' }}
                                             >
                                               {skill}
                                             </Badge>
                                         ))}
                                     </div>
                                 </CardContent>
                             </Card>
                         </div>
                    ))}
                </div>
                <StatsCounter />
            </div>
        </section>
    )
}
