'use client';

import { Fragment, type ReactNode } from 'react';
import { motion } from 'motion/react';

const ease = [0.22, 1, 0.36, 1] as const;

const word = {
  hidden: { opacity: 0, y: '0.5em', filter: 'blur(10px)' },
  show: { opacity: 1, y: '0em', filter: 'blur(0px)', transition: { duration: 0.75, ease } },
};

const letter = {
  hidden: { opacity: 0, y: '0.65em', rotateX: -75, filter: 'blur(8px)' },
  show: { opacity: 1, y: '0em', rotateX: 0, filter: 'blur(0px)', transition: { duration: 0.85, ease } },
};

const run = (staggerChildren: number, delayChildren: number) => ({ hidden: {}, show: { transition: { staggerChildren, delayChildren } } });

// Words come into focus one after another. Spaces stay ordinary text so lines wrap and copy normally.
export function Words({ text, delay = 0, stagger = 0.06, className }: {
  text: string; delay?: number; stagger?: number; className?: string;
}) {
  return <motion.span className={className} variants={run(stagger, delay)} initial="hidden" whileInView="show" viewport={{ once: true }}>
    {text.split(' ').map((part, i) => <Fragment key={i}>
      {i > 0 && ' '}<motion.span data-reveal className="inline-block" variants={word}>{part}</motion.span>
    </Fragment>)}
  </motion.span>;
}

export function Headline({ lines, id }: { lines: readonly string[]; id?: string }) {
  return <h2 id={id} aria-label={lines.join(' ')}>
    {lines.map((line, i) => <Fragment key={line}>
      {i > 0 && ' '}<Words text={line} delay={i * 0.16} className="block"/>
    </Fragment>)}
  </h2>;
}

// The hero's letters swing up from the baseline, like the ribbon segments locking into place.
export function HeroTitle({ lines }: { lines: readonly string[] }) {
  return <h1 aria-label={lines.join(' ')}>
    {lines.map((line, row) => <Fragment key={line}>
      {row > 0 && ' '}
      <motion.span className="block" variants={run(0.035, 0.05 + row * 0.3)} initial="hidden" whileInView="show" viewport={{ once: true }}>
        {line.split(' ').map((part, i) => <Fragment key={part}>
          {i > 0 && ' '}
          <span className="inline-block whitespace-nowrap [perspective:4em]">
            {Array.from(part).map((char, n) => <motion.span data-reveal className="inline-block" key={n} variants={letter}>{char}</motion.span>)}
          </span>
        </Fragment>)}
      </motion.span>
    </Fragment>)}
  </h1>;
}

export function Rise({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return <motion.div data-reveal className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.7, delay, ease }}>{children}</motion.div>;
}
