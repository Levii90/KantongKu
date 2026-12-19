import { useEffect, useState } from 'react';

interface TypewriterProps {
  text: string;
  speed?: number;
  className?: string;
}

export function Typewriter({ text, speed = 45, className = '' }: TypewriterProps) {
  const [displayText, setDisplayText] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setDisplayText('');
    setIndex(0);
  }, [text]);

  useEffect(() => {
    if (index >= text.length) return;
    const timeout = window.setTimeout(() => {
      setDisplayText((prev) => prev + text[index]);
      setIndex((prev) => prev + 1);
    }, speed);

    return () => window.clearTimeout(timeout);
  }, [index, text, speed]);

  return (
    <span className={className}>
      {displayText}
      <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-[#0D9488] align-middle dark:bg-[#2DD4BF]" />
    </span>
  );
}
