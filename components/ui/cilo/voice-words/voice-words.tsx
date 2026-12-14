"use client"

import * as React from "react";

import { cn } from "@/lib/utils";
import type { BeamPaint } from "@/components/ui/cilo/beam/beam";

type VoiceWordsProps = Omit<React.ComponentProps<"span">, "children"> & {
  text: string;
  // How many words the voice has begun, the one being said among them; left out, the line has been said.
  said?: number;
  // The line is made out as it comes: `text` is what has been heard so far.
  heard?: boolean;
  // While it is heard, how many words are settled; left out, all of them are.
  sure?: number;
  // How long a word takes to say, which is how long it takes to fill.
  wordMs?: number;
  // The beam's paint for the edge that fills a word; left out, the edge is plain.
  paint?: BeamPaint;
};

// One gradient 2.5 words wide (ink to 40%, the edge, the second ink from 60%) slid across each word:
// at the start edge the word shows ink, at the end edge the second ink.
const WORD_SIZE = "250% 100%";

function VoiceWords({
  text,
  said,
  heard = false,
  sure,
  wordMs = 200,
  paint,
  className,
  style,
  ...props
}: VoiceWordsProps) {
  const words = text.split(/\s+/).filter(Boolean);
  const lit = (heard ? sure : said) ?? words.length;
  const ms = Number.isFinite(wordMs) ? Math.max(0, wordMs) : 200;

  // What was heard before the line was drawn was there already: only words heard after it fade in.
  const [was] = React.useState(heard ? words.length : 0);

  return (
    <span
      data-slot="voice-words"
      data-heard={heard ? "" : undefined}
      data-paint={paint}
      className={cn(className)}
      style={
        {
          ...style,
          "--voice-words-ms": `${ms}ms`,
          "--voice-words-size": WORD_SIZE,
        } as React.CSSProperties
      }
      {...props}
    >
      {words.map((word, i) => (
        <React.Fragment key={i}>
          {i > 0 && " "}
          <span
            data-slot="voice-words-word"
            data-said={i < lit ? "" : undefined}
            data-was={heard && i < was ? "" : undefined}
            className={cn(
              // A said word sits at the ink end: the start edge in LTR, mirrored with the gradient in RTL.
              "bg-linear-to-r from-foreground from-40% to-muted-foreground to-60% bg-size-(--voice-words-size) bg-right bg-no-repeat bg-clip-text text-transparent transition-all duration-(--voice-words-ms) ease-linear selection:text-foreground data-said:bg-left motion-reduce:transition-none forced-colors:bg-none forced-colors:text-current rtl:bg-linear-to-l rtl:bg-left rtl:data-said:bg-right",
              paint === "halo" && "via-(--beam-halo-2) via-50%",
              paint === "aurora" && "via-(--beam-aurora-2) via-50%",
              paint === "ember" && "via-(--beam-ember-2) via-50%",
              paint === "mint" && "via-(--beam-mint-2) via-50%",
              heard && i >= was && "starting:opacity-0 starting:blur-xs",
            )}
          >
            {word}
          </span>
        </React.Fragment>
      ))}
    </span>
  );
}

export { VoiceWords };
export type { VoiceWordsProps };
