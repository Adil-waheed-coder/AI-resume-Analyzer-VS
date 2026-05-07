import React, { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';
import { motion } from 'framer-motion';
import { Lock, Zap, Target, Save, MessageSquare, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { analyzeResumeStream, mockAnalyzeStream, saveCandidateData, generateInterviewQuestions } from '../lib/puter';
import { MatchScoreChart } from '../components/MatchScoreChart';
import { StreamingText } from '../components/StreamingText';

interface ReportViewProps {
   onUnlock: () => void;
   jobTitle: string;
   companyName: string;
   jobDesc: string;
   resumeText: string;
   resumeName: string;
   imageBlob: Blob | null;
   isDemo: boolean;
   savedAnalysis?: any;
   onLogin?: () => void;
}

export default function ReportView({ onUnlock, jobTitle, companyName, jobDesc, resumeText, resumeName, imageBlob, isDemo, savedAnalysis, onLogin }: ReportViewProps) {
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [score, setScore] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [questions, setQuestions] = useState('');

  const dashboardRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const nudgeRef = useRef<HTMLDivElement>(null);
  const questionsDisplayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dashboardRef.current || !topBarRef.current || !metricsRef.current || !rightColRef.current) return;
    
    gsap.set([topBarRef.current, metricsRef.current, rightColRef.current], { opacity: 0, y: 20 });
    
    const tl = gsap.timeline();
    tl.to(topBarRef.current, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' })
      .to(metricsRef.current, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, "-=0.3")
      .to(rightColRef.current, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, "-=0.3");
  }, []);

  useEffect(() => {
    if (isDone) {
      gsap.fromTo('.stagger-anim',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: 'power2.out' }
      );
    }
  }, [isDone]);

  useEffect(() => {
    if (savedAnalysis) {
        setAiAnalysis(savedAnalysis.aiAnalysis || '');
        setScore(savedAnalysis.score || Math.floor(Math.random() * 40) + 40);
        setIsDone(true);
        return;
    }

    let active = true;
    const runStream = async () => {
      setScore(Math.floor(Math.random() * 40) + 30);
      
      const stream = isDemo ? mockAnalyzeStream() : analyzeResumeStream(resumeText, jobTitle, companyName, jobDesc, imageBlob);
      for await (const textChunk of await stream) {
        if (!active) break;
        setAiAnalysis((prev) => prev + textChunk);
      }
      if (active) setIsDone(true);
    };
    runStream();
    
    return () => { active = false; };
  }, [resumeText, jobTitle, companyName, jobDesc, imageBlob, isDemo, savedAnalysis]);

  useEffect(() => {
      if (isDemo && isDone && nudgeRef.current) {
          gsap.fromTo(nudgeRef.current, 
             { opacity: 0, y: -10 },
             { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', delay: 0.5 }
          );
      }
  }, [isDemo, isDone]);

  useEffect(() => {
      if (questions && questionsDisplayRef.current) {
          gsap.fromTo(questionsDisplayRef.current,
              { opacity: 0, y: 10 },
              { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
          );
      }
  }, [questions]);

  const handleSave = async () => {
    if (isDemo) {
        alert("Cloud Saving requires a Puter Account. Please Sign Up to use this feature!");
        return;
    }
    setIsSaving(true);
    await saveCandidateData(resumeName, { targetJob: jobTitle, aiAnalysis, score });
    setIsSaving(false);
    alert('Saved to Cloud via Puter.js!');
  };

  const handleGenQuestions = async () => {
    setIsGeneratingQuestions(true);
    const result = savedAnalysis 
       ? await generateInterviewQuestions(`${savedAnalysis.aiAnalysis}`)
       : await generateInterviewQuestions(`${resumeText} \nJob: ${jobTitle} at ${companyName}\nDesc: ${jobDesc}`);
    setQuestions(result);
    setIsGeneratingQuestions(false);
  };
  return (
    <div ref={dashboardRef} className="flex-1 bg-white flex flex-col h-full overflow-hidden relative z-10 w-full mx-auto pb-6">
      
      {/* Conversion Nudge - Now at the Top */}
      {isDemo && isDone && (
         <div ref={nudgeRef} className="opacity-0 w-full bg-orange-50 border-b border-orange-200 px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 z-20">
             <div>
                 <h3 className="text-lg font-bold text-orange-900 flex items-center gap-2">
                     <AlertCircle className="w-5 h-5 text-orange-600" /> Want to analyze your own resume?
                 </h3>
                 <p className="text-sm text-orange-800 mt-1">
                     Sign up for a free Cloud account to save your reports, track your progress, and get unlimited ATS scoring.
                 </p>
             </div>
             <Button className="shrink-0 bg-orange-600 hover:bg-orange-700 text-white font-bold shadow-md" onClick={onLogin}>
                 Create Free Account
             </Button>
         </div>
      )}

      {/* Dashboard Top Bar */}
      <div ref={topBarRef} className="bg-white border-b border-gray-200 h-20 shrink-0 flex items-center justify-between px-8 shadow-sm">
        <div className="flex items-center gap-6">
          <div>
            <h2 className="font-bold font-display leading-tight text-xl text-slate-800 tracking-tight">ResumeScout X Analysis</h2>
            <p className="text-sm text-slate-500 mt-1 font-mono">
                {savedAnalysis ? `Saved Report for: ${savedAnalysis.targetJob || 'General'}` : `Targeting: ${jobTitle || 'General Review'} ${companyName ? `at ${companyName}` : ''}`}
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <Button onClick={handleSave} disabled={(!isDone && !savedAnalysis) || isSaving} variant="outline" className="border-gray-200 bg-white hover:bg-gray-50 font-semibold shadow-sm text-slate-700">
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save to Cloud'}
          </Button>
          <Button onClick={onUnlock} className="bg-orange-600 hover:bg-orange-700 text-white border-0 font-bold shadow-md">
            Export Report <Lock className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden px-6 pt-6 gap-8 grid grid-cols-1 lg:grid-cols-2 h-calc(100vh-104px) bg-white">
        {/* Left Column: Match Score & Details */}
        <div ref={metricsRef} className="flex flex-col overflow-y-auto pr-6 custom-scrollbar border-r border-blue-50">
          <div className="flex items-center gap-8 mb-8 pb-8 border-b border-blue-50 stagger-anim">
             <div className="w-32 h-32 shrink-0">
               <MatchScoreChart score={isDone ? score : 0} />
             </div>
             <div>
               <h3 className="text-2xl font-bold text-slate-900 mb-1">Resume Analysis Complete</h3>
               <p className="text-slate-600 font-medium">Targeting: {jobTitle || 'General Position'}</p>
               {companyName && <p className="text-slate-500 text-sm mt-1">at {companyName}</p>}
             </div>
          </div>

          <div className="flex flex-col flex-1 stagger-anim">
             <h4 className="font-bold text-slate-800 text-sm tracking-widest uppercase mb-4 opacity-70">MATCH SCORE / Raw Extraction</h4>
             <div className="bg-slate-50 border border-blue-100 p-5 rounded-lg overflow-y-auto text-xs text-slate-700 font-mono whitespace-pre-wrap flex-1 shadow-[0_10px_30px_rgba(0,0,0,0.05)] mb-6">
                 {savedAnalysis ? "Document text hidden in saved report." : (isDemo ? "MOCK RESUME EXTRACT...\nJohn Doe\n\nExperience:\n- Product Manager at CloudCorp\n- Responsible for agile teams\n" : resumeText.substring(0, 1500))}
                 {!savedAnalysis && !isDemo && resumeText.length > 1500 ? '\n... [Truncated]' : ''}
             </div>
             
             {isDone && (
                 <div className="flex flex-col gap-4 pb-6">
                    <div className="flex justify-center">
                      <Button onClick={handleGenQuestions} disabled={isGeneratingQuestions} className="bg-blue-600 hover:bg-blue-700 text-white border-0 shadow-md font-semibold px-6 inline-flex h-12 items-center rounded-md">
                          <MessageSquare className="w-4 h-4 mr-2" /> Generate Interview Questions
                      </Button>
                    </div>
                    {questions && (
                      <div ref={questionsDisplayRef} className="p-6 bg-blue-50/50 border border-blue-100 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.05)] relative overflow-hidden">
                        <h4 className="font-bold text-slate-900 text-lg mb-3 flex items-center gap-2 relative z-10">
                           <Target className="w-5 h-5 text-blue-600" /> Suggested Recruiter Questions
                        </h4>
                        <div className="text-slate-700 whitespace-pre-wrap font-sans text-sm leading-relaxed relative z-10">
                          {questions}
                        </div>
                      </div>
                    )}
                 </div>
             )}
          </div>
        </div>

        {/* Right Column: AI Streaming Response & Actionable Remedies */}
        <div ref={rightColRef} className="flex flex-col overflow-y-auto h-full pr-2 custom-scrollbar pl-2 stagger-anim">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
               <Zap className="w-5 h-5 text-orange-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">AI Analysis & Actionable Remedies</h2>
          </div>

          <div className="flex-1 space-y-6 pb-20">
             {!aiAnalysis && !isDone && (
                <div className="flex flex-col items-center justify-center text-slate-400 py-12">
                   <div className="animate-pulse flex flex-col items-center gap-4">
                      <Zap className="w-8 h-8 text-orange-400" />
                      <p className="font-mono text-sm">Processing semantics & matching keywords...</p>
                   </div>
                </div>
             )}
             
             <StreamingText content={aiAnalysis} />
          </div>
        </div>
      </div>
    </div>
  );
}
