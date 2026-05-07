import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export const MatchScoreChart: React.FC<{ score: number }> = ({ score }) => {
  const circleRef = useRef<SVGCircleElement>(null);
  const textRef = useRef<SVGTextElement>(null);

  useEffect(() => {
    if (!circleRef.current || !textRef.current) return;
    
    const circumference = 2 * Math.PI * 40; // r=40
    const offset = circumference - (score / 100) * circumference;

    // Reset initially
    gsap.set(circleRef.current, { strokeDasharray: circumference, strokeDashoffset: circumference });
    
    const tl = gsap.timeline();
    tl.to(circleRef.current, {
      strokeDashoffset: offset,
      duration: 2,
      ease: "power3.out"
    });
    
    // Animate score text
    const obj = { val: 0 };
    tl.to(obj, {
      val: score,
      duration: 2,
      ease: "power3.out",
      onUpdate: () => {
        if (textRef.current) {
          textRef.current.textContent = Math.round(obj.val) + '%';
        }
      }
    }, "<");

  }, [score]);

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width="120" height="120" viewBox="0 0 100 100" className="transform -rotate-90">
        <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
        <circle
          ref={circleRef}
          cx="50" cy="50" r="40"
          stroke="currentColor" strokeWidth="8" fill="transparent"
          strokeLinecap="round"
          className={score > 75 ? "text-green-500" : score > 40 ? "text-orange-500" : "text-red-500"}
        />
        <text 
          ref={textRef}
          x="50" y="50" 
          textAnchor="middle" 
          dominantBaseline="middle"
          className="text-2xl font-bold fill-slate-900"
          transform="rotate(90 50 50)"
        >
          0%
        </text>
      </svg>
      <div className="mt-2 text-sm font-semibold uppercase tracking-wider text-slate-500">Match Score</div>
    </div>
  );
};
