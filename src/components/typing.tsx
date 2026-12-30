"use client";
import { useEffect, useState } from "react";

export function Typing({ words }: { words: string[] }) {
  const [text, setText] = useState(words[0] ?? "");

  useEffect(() => {
    if (words.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let word = 0, length = words[0].length, deleting = true;
    let timer = setTimeout(tick, 2000);
    function tick() {
      length += deleting ? -1 : 1;
      setText(words[word].slice(0, length));
      let delay = deleting ? 40 : 80;
      if (deleting && length === 0) { deleting = false; word = (word + 1) % words.length; delay = 250; }
      else if (!deleting && length === words[word].length) { deleting = true; delay = 2000; }
      timer = setTimeout(tick, delay);
    }
    return () => clearTimeout(timer);
  }, [words]);

  return (
    <>
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden="true">{text}<span className="ml-0.5 inline-block h-[1em] w-[3px] translate-y-[0.15em] bg-ink" /></span>
    </>
  );
}
