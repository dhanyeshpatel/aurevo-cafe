'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './BrewRitual.module.css';

const RITUAL_STEPS = [
  {
    id: 'grind',
    number: '01',
    title: 'Grind',
    caption: 'Fresh grounds release their aroma before the water touches them.',
    image: '/images/ritual/grind.jpg',
    alt: 'Freshly roasted coffee beans inside a cafe burr grinder hopper ready for grinding'
  },
  {
    id: 'bloom',
    number: '02',
    title: 'Bloom',
    caption: 'The first pour wets the grounds. Tiny bubbles rise to the surface.',
    image: '/images/ritual/bloom.jpg',
    alt: 'Wet coffee grounds blooming with tiny bubbles rising inside a pour-over filter'
  },
  {
    id: 'pour',
    number: '03',
    title: 'Pour',
    caption: 'A slow, steady pour carries the coffee through the filter and into the cup.',
    image: '/images/menu/pour-over.jpg',
    alt: 'Gooseneck kettle pouring a steady stream of hot water through a glass filter into a carafe'
  }
];

export default function BrewRitual() {
  const sectionRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const activeStep = RITUAL_STEPS[activeIndex];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="brew-ritual-heading"
      className={`py-5 ${styles.ritualSection} ${isVisible ? styles.ritualVisible : ''}`}
    >
      <div className="container py-3 py-lg-4">
        <div className="row g-4 g-lg-5 align-items-center">
          {/* Photograph: left on desktop, above steps on mobile */}
          <div className="col-lg-6">
            <div className={styles.imageFrame}>
              {RITUAL_STEPS.map((step, idx) => (
                <img
                  key={step.id}
                  src={step.image}
                  alt={step.alt}
                  aria-hidden={idx !== activeIndex}
                  className={`${styles.ritualImage} ${
                    idx === activeIndex ? styles.ritualImageActive : ''
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Interactive Steps: right on desktop, below photo on mobile */}
          <div className="col-lg-6">
            <span className={styles.eyebrow}>Crafted by Hand</span>
            <h2 id="brew-ritual-heading" className={`display-5 fw-bold mt-2 mb-4 ${styles.heading}`}>
              The Brew Ritual
            </h2>

            <div className={styles.stepTabBar} role="group" aria-label="Brewing ritual steps">
              {RITUAL_STEPS.map((step, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={step.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`${styles.stepButton} ${isActive ? styles.stepButtonActive : ''}`}
                  >
                    <span className={styles.stepIndex}>{step.number}</span>
                    <span className={styles.stepLabel}>{step.title}</span>
                  </button>
                );
              })}
              <span
                className={styles.slidingUnderline}
                style={{ transform: `translateX(${activeIndex * 100}%)` }}
                aria-hidden="true"
              />
            </div>

            <div className={`mt-4 ${styles.captionPanel}`} aria-live="polite">
              <div className={styles.captionTitle}>
                Step {activeStep.number} &mdash; {activeStep.title}
              </div>
              <p className={styles.captionText}>
                &ldquo;{activeStep.caption}&rdquo;
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
