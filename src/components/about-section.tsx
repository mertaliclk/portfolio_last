'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { CareerPath } from '@/components/career-path';
import { experienceData, educationData } from '@/data/experience';
import { skillCategories } from '@/data/skills';
import { PixelIcon } from '@/components/pixel-icons';
import profile from '@/images/profile-copy.webp';
import basketball1 from '@/images/basketball1.webp';
import football1 from '@/images/football1.jpg';
import football2 from '@/images/football2.webp';

const photos = [
  { image: profile, caption: 'Mert Ali Çelik', position: '50% 30%' },
  { image: football1, caption: 'On the field', position: '50% 48%' },
  { image: football2, caption: 'At graduation', position: '50% 72%' },
  { image: basketball1, caption: 'Little baller', position: '50% 80%' },
];

function Album() {
  const [index, setIndex] = useState(0);
  const { image, caption, position } = photos[index];
  const next = (delta: number) => setIndex((value) => (value + delta + photos.length) % photos.length);
  return (
    <figure className="album" aria-label="Photo album">
      <Image src={image} alt={caption} style={{ objectPosition: position }} placeholder="blur" />
      <figcaption>
        <button className="icon-link" aria-label="Previous photo" onClick={() => next(-1)}>
          <ChevronLeft />
        </button>
        <span aria-live="polite">
          {caption}
          <span className="sr-only">
            {' '}
            {index + 1} of {photos.length}
          </span>
        </span>
        <button className="icon-link" aria-label="Next photo" onClick={() => next(1)}>
          <ChevronRight />
        </button>
      </figcaption>
    </figure>
  );
}

export function AboutSection() {
  const [education, setEducation] = useState(false);
  return (
    <section id="about" className="block-section" aria-labelledby="about-title">
      <div className="wrap section-heading">
        <h2 id="about-title">
          <PixelIcon name="badge" />
          About me
        </h2>
        <a className="text-link" href="/resume.pdf" download>
          <Download size={17} />
          Download CV
        </a>
      </div>
      <div className="wrap about-grid">
        <div className="personal">
          <Album />
          <p>
            I grew up playing basketball in İzmir, including for Pınar Karşıyaka. At Sabancı, I traded the
            court for the football field. I played wide receiver and cornerback for the Seahawks and
            coached defense for the women’s flag football team.
          </p>
          <a
            className="highlights"
            aria-label="Watch football highlights on YouTube"
            title="Football highlights on YouTube"
            href="https://www.youtube.com/watch?v=VQxN4uxEV3k"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox="0 0 32 24" width="36" aria-hidden="true">
              <rect x="1" y="2" width="30" height="20" rx="6" fill="#eb1010" />
              <path d="M13 7v10l9-5Z" fill="white" />
            </svg>
          </a>
        </div>
        <div>
          <div className="switches" role="group" aria-label="Background">
            <button aria-pressed={!education} onClick={() => setEducation(false)}>
              Experience
            </button>
            <button aria-pressed={education} onClick={() => setEducation(true)}>
              Education
            </button>
          </div>
          <ol className="timeline">
            {(education ? educationData : experienceData).map((item) => (
              <li key={item.title}>
                <div>
                  <h3>{item.title}</h3>
                  <span>{item.year}</span>
                </div>
                <p>{item.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <CareerPath />
      <div id="skills" className="wrap skills">
        <h3>My toolkit</h3>
        {skillCategories.map((group) => (
          <details key={group.title}>
            <summary>{group.title}</summary>
            <ul className="tags">
              {group.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
