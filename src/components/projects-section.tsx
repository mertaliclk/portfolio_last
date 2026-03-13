'use client';
import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Github, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { projects, projectCategories, type Project } from '@/data/projects';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { GradientMesh } from '@/components/gradient-mesh';

const MotionCard = motion.create(Card);

const ProjectCard = ({ project, index }: { project: Project; index: number }) => {
    const imgW = project.imageWidth ?? 600;
    const imgH = project.imageHeight ?? 400;
    const isCompact = !!project.imageWidth;

    return (
        <MotionCard
            layout="position"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
            className="overflow-hidden hover:shadow-2xl group"
        >
            <CardHeader className="p-0 overflow-hidden">
                <Image
                    src={project.image}
                    alt={`Image of ${project.title}`}
                    width={imgW}
                    height={imgH}
                    loading={index < 4 ? 'eager' : 'lazy'}
                    className={`w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105 ${isCompact ? `max-w-[${imgW}px] mx-auto` : ''}`}
                />
            </CardHeader>
            <CardContent className="p-6 space-y-4">
                <CardTitle className="font-headline text-2xl">{project.title}</CardTitle>
                <CardDescription>{project.description}</CardDescription>
                <div className="flex flex-wrap gap-2">
                    {project.technologies.map(tech => (
                        <Badge key={tech} variant="secondary">{tech}</Badge>
                    ))}
                </div>
            </CardContent>
            <CardFooter className="p-6 pt-0 flex justify-end gap-2">
                {project.longDescription && (
                    <Button asChild variant="outline">
                        <Link href={`/projects/${project.slug}`}>
                            Case Study <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                )}
                {project.showGithubLink && project.githubUrl && (
                    <Button asChild>
                        <Link href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                            <Github className="mr-2 h-4 w-4" /> GitHub
                        </Link>
                    </Button>
                )}
            </CardFooter>
        </MotionCard>
    );
};

export function ProjectsSection() {
    const { ref: sectionRef, isVisible } = useScrollAnimation({ threshold: 0.05 });
    const [activeCategory, setActiveCategory] = useState('All Projects');

    const filteredProjects = activeCategory === 'All Projects'
        ? projects
        : projects.filter(project => project.category === activeCategory);

  return (
    <section id="projects" ref={sectionRef} className="w-full py-12 md:py-24 lg:py-32 bg-background/80 backdrop-blur-sm relative overflow-hidden">
      <GradientMesh variant="default" />
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className={`flex flex-col items-center justify-center space-y-4 text-center transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl heading-gradient">
            My Projects
          </h2>
          <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            Here are some of the projects I&apos;ve worked on, showcasing my skills across different technologies and domains.
          </p>
        </div>
        
        <div className={`relative z-10 flex justify-center flex-wrap gap-2 my-12 transition-all duration-1000 ease-out ${isVisible ? 'opacity-100' : 'opacity-0'}`} style={{ transitionDelay: '200ms' }}>
            {projectCategories.map(category => (
                <Button 
                    key={category} 
                    variant={activeCategory === category ? 'default' : 'outline'}
                    onClick={() => setActiveCategory(category)}
                    aria-pressed={activeCategory === category}
                    className="rounded-full"
                >
                    {category}
                </Button>
            ))}
        </div>

        <motion.div layout className="grid gap-8 py-12 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <ProjectCard key={project.slug} project={project} index={index} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
