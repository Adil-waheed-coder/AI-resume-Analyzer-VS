import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export const ScoreGauge: React.FC<{ label: string, score: number, delay: number }> = ({ label, score, delay }) => {
    const barRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLSpanElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!barRef.current || !textRef.current || !containerRef.current) return;
        
        const tl = gsap.timeline({ delay });
        
        const obj = { val: 0 };
        tl.to(obj, {
            val: score,
            duration: 1.5,
            ease: "power3.out",
            onUpdate: () => {
                if (textRef.current) textRef.current.textContent = Math.round(obj.val).toString();
                if (barRef.current) {
                    const currentVal = Math.round(obj.val);
                    barRef.current.style.width = `${currentVal}%`;
                    let color = 'bg-red-500';
                    if (currentVal >= 50) color = 'bg-orange-500';
                    if (currentVal >= 80) color = 'bg-green-500';
                    barRef.current.className = `h-full rounded-full transition-colors duration-300 ${color}`;
                }
            }
        }, "<");
    }, [score, delay]);

    return (
        <div ref={containerRef} className="flex flex-col gap-2 w-full scorecard-item opacity-0 translate-y-4">
            <div className="flex justify-between items-center text-sm font-semibold">
                <span className="text-muted-foreground uppercase tracking-wide text-xs">{label}</span>
                <span className="font-bold text-foreground"><span ref={textRef}>0</span>/100</span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div ref={barRef} className="h-full rounded-full bg-red-500 w-0"></div>
            </div>
        </div>
    );
};

export const MultiMetricsScorecard: React.FC<{ score: number }> = ({ score }) => {
    const getScores = (base: number) => ({
        content: Math.min(100, Math.max(0, base + (base % 5) - 2)),
        structure: Math.min(100, Math.max(0, base + (base % 7) - 3)),
        tone: Math.min(100, Math.max(0, base + (base % 3) + 4)),
        skills: Math.min(100, Math.max(0, base - (base % 4) + 1)),
    });

    const metrics = getScores(score);

    return (
        <div className="flex flex-col gap-6 w-full max-w-sm mt-2 scorecard-container">
            <h3 className="font-bold text-lg border-b border-gray-200 pb-2 flex items-center justify-between text-slate-800">
               Analysis Metrics
               <span className="text-orange-600 font-mono text-sm">Overall: {score}%</span>
            </h3>
            <ScoreGauge label="Content" score={metrics.content} delay={0.2} />
            <ScoreGauge label="Structure & Format" score={metrics.structure} delay={0.3} />
            <ScoreGauge label="Tone & Style" score={metrics.tone} delay={0.4} />
            <ScoreGauge label="Skills Relevance" score={metrics.skills} delay={0.5} />
        </div>
    );
}
