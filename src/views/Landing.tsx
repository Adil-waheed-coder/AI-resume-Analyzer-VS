import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, FileText, CheckCircle2, ChevronRight, Binary, Eye, FileSearch, TrendingUp, Target } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { extractTextFromFile, extractFirstPageAsImage } from '../lib/pdfParser';
import { Textarea } from '../components/ui/textarea';
import gsap from 'gsap';

const GSAPScanningCore = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const scanLineRef = useRef<HTMLDivElement>(null);
  const insightsRef = useRef<(HTMLDivElement | null)[]>([]);
  const orbitsRef = useRef<gsap.core.Tween[]>([]);
  const isHovered = useRef(false);

  useEffect(() => {
    const tl = gsap.timeline();

    // 1. Container fades & scales in
    tl.fromTo(containerRef.current,
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" }
    );

    // 2. SVG resume appears + scanline
    tl.fromTo(cardRef.current,
      { opacity: 0, y: 30, rotateX: 10 },
      { opacity: 1, y: 0, rotateX: 0, duration: 0.6, ease: "back.out(1.5)" },
      "-=0.4"
    );

    // Start scanline animation
    gsap.fromTo(scanLineRef.current,
      { top: "0%" },
      { top: "100%", duration: 2, repeat: -1, yoyo: true, ease: "linear" }
    );

    // 3. Insight cards pop in sequentially
    tl.fromTo(insightsRef.current,
      { opacity: 0, scale: 0.5 },
      { opacity: 1, scale: 1, duration: 0.5, stagger: 0.15, ease: "back.out(2)" },
      "-=0.2"
    );

    // Orbit animations for insight cards
    const orbitDurations = [12, 15, 18];
    const yOffsets = [-10, 15, 5];
    
    insightsRef.current.forEach((el, index) => {
      if (!el) return;
      // Y-axis floating
      gsap.to(el, {
        y: yOffsets[index],
        duration: 2 + index,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut"
      });
      
      // Slight rotation/orbit effect
      orbitsRef.current[index] = gsap.to(el, {
        rotation: 5,
        duration: orbitDurations[index],
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    });

  }, []);

  const handleMouseEnter = () => {
    isHovered.current = true;
    orbitsRef.current.forEach(tween => {
        if(tween) tween.timeScale(3);
    });
    gsap.to(cardRef.current, { scale: 1.05, duration: 0.4, ease: "power2.out" });
  };

  const handleMouseLeave = () => {
    isHovered.current = false;
    orbitsRef.current.forEach(tween => {
        if(tween) tween.timeScale(1);
    });
    gsap.to(cardRef.current, { scale: 1, duration: 0.4, ease: "power2.out" });
  };

  return (
    <div className="relative w-full max-w-[500px] h-[500px] flex items-center justify-center perspective-[1000px] mx-auto z-10">
      {/* 1. Frosted Glass Container */}
      <div 
        ref={containerRef}
        className="absolute inset-0 bg-slate-50/50 backdrop-blur-xl rounded-3xl border border-white/50 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] flex items-center justify-center"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* 2. SVG Resume Card (3D effect) */}
        <div 
          ref={cardRef}
          className="relative w-[65%] h-[80%] bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col p-6 gap-4 transform-gpu"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Avatar and Header */}
          <div className="flex justify-between items-center z-10 w-full mb-2">
            <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 shrink-0"></div>
            <div className="flex flex-col gap-2 w-full ml-4">
              <div className="w-3/4 h-3 bg-slate-200 rounded-md"></div>
              <div className="w-1/2 h-2 bg-slate-100 rounded-md"></div>
            </div>
          </div>
          
          <div className="w-full h-px bg-slate-100 my-1 z-10"></div>
          
          {/* Body Content SVG style */}
          <div className="space-y-5 z-10 w-full flex-1">
            <div className="space-y-2">
              <div className="w-1/3 h-2 bg-slate-200 rounded-md"></div>
              <div className="w-full h-1.5 bg-slate-100 rounded-md"></div>
              <div className="w-5/6 h-1.5 bg-slate-100 rounded-md"></div>
            </div>
            <div className="space-y-2">
              <div className="w-1/3 h-2 bg-slate-200 rounded-md"></div>
              <div className="w-full h-1.5 bg-slate-100 rounded-md"></div>
              <div className="w-4/5 h-1.5 bg-slate-100 rounded-md"></div>
              <div className="w-full h-1.5 bg-slate-100 rounded-md"></div>
            </div>
            <div className="space-y-2">
              <div className="w-1/4 h-2 bg-slate-200 rounded-md"></div>
              <div className="w-full h-1.5 bg-slate-100 rounded-md"></div>
            </div>
          </div>

          {/* 3. GSAP Scan Line */}
          <div 
            ref={scanLineRef}
            className="absolute left-0 right-0 h-1 bg-blue-500 shadow-[0_0_15px_4px_rgba(59,130,246,0.6)] z-20"
            style={{ top: '0%' }}
          ></div>
        </div>

        {/* 4. Orbiting Insight Cards */}
        <div 
          ref={el => { insightsRef.current[0] = el; }}
          className="absolute top-[12%] left-[-10%] bg-white px-4 py-3 rounded-xl shadow-lg border border-slate-100 flex items-center gap-3 z-30"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
          <span className="text-xs font-bold text-slate-800 font-mono tracking-tight">Match Score: 88%</span>
        </div>

        <div 
          ref={el => { insightsRef.current[1] = el; }}
          className="absolute top-[48%] right-[-15%] bg-white px-4 py-3 rounded-xl shadow-lg border border-slate-100 flex items-center gap-3 z-30"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-orange-500"></div>
          <span className="text-xs font-bold text-slate-800 font-mono tracking-tight">Missing Keyword: Cross-functional</span>
        </div>

        <div 
          ref={el => { insightsRef.current[2] = el; }}
          className="absolute bottom-[15%] left-[-5%] bg-white px-4 py-3 rounded-xl shadow-lg border border-slate-100 flex items-center gap-3 z-30"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
          <span className="text-xs font-bold text-slate-800 font-mono tracking-tight">Tone Check: Pro</span>
        </div>
      </div>
    </div>
  );
};

export default function LandingView({ user, onLogin, onDemo, onUpload, initialJob }: { user: any, onLogin: () => void, onDemo: () => void, onUpload: (file: File | null, companyName: string, customJobTitle: string, jobDesc: string, extractedText: string, imgBlob: Blob | null) => void, initialJob: string }) {
  const [isHovering, setIsHovering] = useState(false);
  const [jobTitle, setJobTitle] = useState(initialJob || '');
  const [companyName, setCompanyName] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  
  const [isExtracting, setIsExtracting] = useState(false);
  const [savedToCloud, setSavedToCloud] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const cloudSaveRef = useRef<HTMLDivElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHovering(true);
  };
  
  const handleDragLeave = () => {
    setIsHovering(false);
  };

  const processFile = async (selectedFile: File) => {
    setIsExtracting(true);
    setSavedToCloud(false);
    let text = '';
    let imgBlob: Blob | null = null;
    try {
      text = await extractTextFromFile(selectedFile);
      if (!text || text.trim().length === 0) {
          throw new Error('Empty text extracted');
      }
    } catch (e) {
      console.error('Text extraction failed, trying vision', e);
      if (selectedFile.type === 'application/pdf') {
          imgBlob = await extractFirstPageAsImage(selectedFile);
      }
      if (!imgBlob && !text) {
          text = 'Error extracting text. Proceeding with file name.';
      }
    }

    try {
      if (window.puter) {
        await window.puter.fs.write(`resumes/${selectedFile.name}`, selectedFile);
        setSavedToCloud(true);
        setTimeout(() => {
           if (cloudSaveRef.current) {
               gsap.fromTo(cloudSaveRef.current, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.7)' });
           }
        }, 50);
        await new Promise(r => setTimeout(r, 1000));
      }
    } catch (e) {
      console.error("Failed to save to cloud", e);
    }

    onUpload(selectedFile, companyName, jobTitle, jobDesc, text, imgBlob);
    setIsExtracting(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHovering(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col w-full overflow-x-hidden">
      {/* HERO SECTION - SPLIT LAYOUT */}
      <section className="relative pt-20 pb-20 md:pt-32 md:pb-32 overflow-hidden border-b border-gray-200">
        {/* Removed duplicate background blobs */}

        <div className="container max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            
            {/* Left Column: Copy & Dropzone */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex flex-col gap-8"
            >
              <div className="flex flex-col gap-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 text-primary rounded text-xs font-bold uppercase tracking-widest w-fit">
                  <span>New: Recruiter Simulator 2.0</span>
                </div>
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold leading-[1.1] tracking-tight">
                  Is your resume <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">invisible</span><br/> to the ATS?
                </h1>
                <p className="text-xl text-slate-600 leading-relaxed max-w-lg mt-2">
                  90% of large companies use Applicant Tracking Systems (ATS). If your formatting is wrong, a human will never even see it.
                </p>
              </div>

              {/* Dynamic Action Area: Auth or Upload Form */}
              {user ? (
                 <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                    <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                       <FileText className="w-5 h-5 text-orange-500" /> New Scan
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <Input placeholder="Company Name (e.g. Netflix)" value={companyName} onChange={e=>setCompanyName(e.target.value)} className="bg-slate-50" />
                        <Input placeholder="Job Title (e.g. Senior PM)" value={jobTitle} onChange={e=>setJobTitle(e.target.value)} className="bg-slate-50" />
                    </div>
                    
                    <Textarea 
                       placeholder="Job Description (Paste here or leave empty)" 
                       className="h-24 resize-none bg-slate-50" 
                       value={jobDesc} 
                       onChange={e=>setJobDesc(e.target.value)} 
                    />
                    
                    <div 
                      className={`relative border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                          file || isHovering ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-gray-300 hover:border-gray-400 bg-slate-50'
                      }`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => document.getElementById('resume-upload')?.click()}
                    >
                      <input type="file" id="resume-upload" className="hidden" accept=".pdf,.doc,.docx,.txt" onChange={handleFileChange} />
                      {file ? (
                          <div className="text-center">
                             <FileText className="w-8 h-8 text-primary mx-auto mb-2" />
                             <p className="font-semibold text-sm">{file.name}</p>
                             <p className="text-xs text-muted-foreground mt-1">{(file.size/1024/1024).toFixed(2)} MB</p>
                          </div>
                      ) : (
                          <div className="text-center">
                             <UploadCloud className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                             <p className="text-sm font-medium">Click or drag resume here</p>
                             <p className="text-xs text-muted-foreground mt-1">PDF, DOCX, TXT</p>
                          </div>
                      )}
                    </div>

                    <Button 
                       size="lg" 
                       className="w-full text-base font-semibold h-12 mt-2 shadow-xl shadow-primary/20"
                       onClick={() => processFile(file!)}
                       disabled={!file || isExtracting}
                    >
                       {isExtracting ? 'Extracting text & analyzing...' : <>Analyze Resume <ChevronRight className="ml-2 w-5 h-5" /></>}
                    </Button>

                    {savedToCloud && (
                       <div ref={cloudSaveRef} className="flex items-center justify-center gap-2 text-green-400 text-sm font-medium mt-2">
                          <CheckCircle2 className="w-4 h-4" /> Saved to Cloud
                       </div>
                    )}
                 </div>
              ) : (
                 <div className="flex flex-col gap-4 mt-4 w-full max-w-sm">
                   <Button size="lg" onClick={onLogin} className="w-full h-12 text-base font-semibold bg-orange-500 hover:bg-orange-600 shadow-xl shadow-orange-500/20 text-white">
                     Get Started (Sign in with Puter) <ChevronRight className="ml-2 w-5 h-5" />
                   </Button>
                   <Button size="lg" variant="outline" onClick={onDemo} className="w-full h-12 text-base font-bold text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 shadow-sm transition-all">
                     Demo
                   </Button>
                 </div>
              )}

            </motion.div>

            <GSAPScanningCore />
          </div>
        </div>
      </section>

      {/* HEATMAP / PROOF SECTION */}
      <section className="py-24 bg-slate-50 border-t border-gray-200 relative z-10">
        <div className="container max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 text-slate-800">Recruiters spend 6 seconds looking at your resume.</h2>
            <p className="text-lg text-slate-600">Our AI heatmap simulator shows exactly where their eyes go, and where your formatting is hiding your best skills.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: <Eye className="w-6 h-6"/>, title: "'F-Pattern' Alignment", desc: "We structure your bullet points to match natural reading patterns." },
              { icon: <TrendingUp className="w-6 h-6"/>, title: "Impact Over Syntax", desc: "Grammar checks aren't enough. We score your verbs based on perceived impact." },
              { icon: <FileSearch className="w-6 h-6"/>, title: "Keyword Gap Analysis", desc: "Compare your resume directly against the job description to find missing words." }
            ].map((item, i) => (
              <div key={i} className="bg-white border border-gray-200 p-8 rounded-2xl shadow-sm hover:border-primary/50 transition-colors group">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold mb-3 text-slate-800">{item.title}</h3>
                <p className="text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
