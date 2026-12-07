"use client";
import { useEffect, useState } from "react";

// offset fixes the laptop clock being off from the server clock
export default function Timer({
  deadline,
  offset,
  onExpire,
}: {
  deadline: string;
  offset: number;
  onExpire: () => void;
}) {
  const secondsLeft = () =>
    Math.max(0, Math.floor((new Date(deadline).getTime() - (Date.now() + offset)) / 1000));
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    let done = false;
    const tick = () => {
      const now = secondsLeft();
      setLeft(now);
      if (now <= 0 && !done) {
        done = true;
        clearInterval(id);
        onExpire();
      }
    };
    const id = setInterval(tick, 1000);
    tick();
    return () => clearInterval(id);
  }, [deadline, offset]);
  if (left === null) {
    return <span id="wd-quiz-timer" className="font-mono text-lg">-:--</span>;
  }
  const minutes = Math.floor(left / 60);
  const seconds = String(left % 60).padStart(2, "0");
  return (
    <span id="wd-quiz-timer" className={`font-mono text-lg ${left < 60 ? "text-red-600" : ""}`}>
      {minutes}:{seconds}
    </span>
  );
}
