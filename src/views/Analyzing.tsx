import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Search, Zap, CheckCircle2 } from 'lucide-react';
import { Progress } from '../components/ui/progress';

export default function AnalyzingView() {
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);

  const steps = [
    { label: "Converting to raw ATS format...", time: 0 },
    { label: "Scanning for 'F-Pattern' gaze alignment...", time: 20 },
    { label: "Comparing against target job description...", time: 50 },
    { label: "Scoring action verbs for impact...", time: 75 },
    { label: "Generating final report...", time: 90 }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((old) => {
        const next = old + (100 / 35); // Approx 3.5 seconds to 100
        if (next >= 100) {
          clearInterval(timer);
          return 100;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let currentStep = -1;
    for (let i = steps.length - 1; i >= 0; i--) {
      if (progress >= steps[i].time) {
        currentStep = i;
        break;
      }
    }
    if (currentStep !== -1 && currentStep !== stepIndex) {
      setStepIndex(currentStep);
    }
  }, [progress, steps, stepIndex]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-transparent w-full">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-lg flex flex-col items-center text-center bg-white border border-gray-200 p-10 rounded-3xl shadow-xl"
      >
        <div className="relative mb-12">
          {/* Scanner animation over document */}
          <div className="w-32 h-40 bg-slate-50 rounded-xl border border-gray-200 shadow-inner relative overflow-hidden flex items-center justify-center">
            <FileText className="w-12 h-12 text-slate-300" />
            <motion.div 
              initial={{ top: "-10%" }}
              animate={{ top: "110%" }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="absolute left-0 right-0 h-1 bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)] z-10"
            />
          </div>
        </div>

        <h2 className="text-3xl font-display font-bold mb-8 text-slate-800">Analyzing your profile</h2>
        
        <Progress value={progress} className="h-2 w-full mb-8 bg-slate-100" />

        <div className="space-y-4 w-full text-left">
          {steps.map((step, i) => {
            const isCompleted = progress > (steps[i+1]?.time || 100);
            const isActive = i === stepIndex;
            const isPending = progress < step.time;

            return (
              <div 
                key={i} 
                className={`flex items-center gap-3 transition-opacity duration-300 ${
                  isPending ? 'opacity-40' : isActive ? 'opacity-100' : 'opacity-70'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500 animate-in zoom-in" />
                ) : isActive ? (
                  <motion.div 
                    animate={{ rotate: 360 }} 
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-muted" />
                )}
                <span className={`text-sm font-medium ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
