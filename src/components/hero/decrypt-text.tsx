"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

const GLYPHS = "!<>-_\\/[]{}=+*^?#@$%&~";

type DecryptTextProps = {
  text: string;
  className?: string;
  delay?: number;
  speed?: number;
};

export function DecryptText({
  text,
  className,
  delay = 0,
  speed = 40,
}: DecryptTextProps) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState("");

  useEffect(() => {
    if (reduceMotion) {
      const id = requestAnimationFrame(() => setDisplay(text));
      return () => cancelAnimationFrame(id);
    }

    let frame: number;
    let start: number | null = null;
    const duration = text.length * speed;

    const tick = (t: number) => {
      if (start === null) start = t;
      const elapsed = t - start - delay;
      if (elapsed < 0) {
        frame = requestAnimationFrame(tick);
        return;
      }
      const progress = Math.min(elapsed / duration, 1);
      const revealed = Math.floor(progress * text.length);
      let out = text.slice(0, revealed);
      for (let i = revealed; i < text.length; i++) {
        out +=
          text[i] === " "
            ? " "
            : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      setDisplay(out);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, delay, speed, reduceMotion]);

  return (
    <span aria-label={text} className={className}>
      <span aria-hidden="true">{display || "\u00A0"}</span>
    </span>
  );
}
