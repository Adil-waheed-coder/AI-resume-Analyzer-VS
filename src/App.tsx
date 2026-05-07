import React, { useState, useEffect } from 'react';
import LandingView from './views/Landing';

declare global {
  interface Window {
    puter: any;
  }
}
import AnalyzingView from './views/Analyzing';
import ReportView from './views/Report';
import PricingView from './views/Pricing';
import Header from './components/Header';
import { CloudSavesModal } from './components/CloudSavesModal';
import { getUser, checkPuterReady } from './lib/puter';

export type AppState = 'landing' | 'analyzing' | 'report' | 'pricing' | 'saves';

export default function App() {
  const [currentView, setCurrentView] = useState<AppState>('landing');
  const [resumeData, setResumeData] = useState<{ name: string; url?: string } | null>(null);
  
  const [isDemo, setIsDemo] = useState(false);
  const [user, setUser] = useState<any>(null);

  const searchParams = new URLSearchParams(window.location.search);
  const jobParam = searchParams.get('job') || '';
  
  const [jobTitle, setJobTitle] = useState<string>(jobParam);
  const [companyName, setCompanyName] = useState<string>('');
  const [jobDesc, setJobDesc] = useState<string>('');

  const [resumeText, setResumeText] = useState<string>('');
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);

  const [savedAnalysis, setSavedAnalysis] = useState<any>(null);

  useEffect(() => {
    getUser().then(u => {
       if (u) setUser(u);
    });
  }, []);

  const handleLogin = async () => {
      try {
          await checkPuterReady();
          await window.puter.auth.signIn();
          const u = await window.puter.auth.getUser();
          setUser(u);
          setIsDemo(false);
          setCurrentView('landing');
      } catch (e: any) {
          console.error(e);
          alert(e?.message || "Failed to sign in. Please try again.");
      }
  }

  const handleLogout = async () => {
      await checkPuterReady();
      if (window.puter) {
          await window.puter.auth.signOut();
      }
      setUser(null);
      setIsDemo(false);
      setCurrentView('landing');
  }

  const handleDemo = () => {
      setIsDemo(true);
      setSavedAnalysis(null);
      setCurrentView('report');
  }

  const handleUpload = async (file: File | null, company: string, title: string, desc: string, extractedText: string, img: Blob | null) => {
    if (file) {
      setResumeData({ name: file.name });
    } else {
      setResumeData({ name: 'john_doe_resume.pdf' }); // default
    }
    setCompanyName(company);
    setJobTitle(title);
    setJobDesc(desc);
    setResumeText(extractedText);
    setImageBlob(img);
    setSavedAnalysis(null);
    setCurrentView('report');
  };

  const handleLoadSave = (data: any) => {
    setCompanyName('');
    setJobTitle(data.targetJob || '');
    setJobDesc('');
    setResumeText('');
    setSavedAnalysis(data);
    setIsDemo(false);
    setCurrentView('report');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-100 selection:text-blue-900 flex flex-col font-sans relative">
      <Header currentView={currentView} setCurrentView={setCurrentView} isDemo={isDemo} user={user} onLogin={handleLogin} onLogout={handleLogout} />
      <main className="flex-1 flex flex-col relative z-10 dashboard-view">
        {currentView === 'landing' && <LandingView user={user} onLogin={handleLogin} onDemo={handleDemo} onUpload={handleUpload} initialJob={jobTitle} />}
        {currentView === 'analyzing' && <AnalyzingView />}
        {currentView === 'report' && <ReportView onUnlock={() => setCurrentView('pricing')} jobTitle={jobTitle} companyName={companyName} jobDesc={jobDesc} resumeText={resumeText} resumeName={resumeData?.name || 'Resume'} imageBlob={imageBlob} isDemo={isDemo} savedAnalysis={savedAnalysis} onLogin={handleLogin} />}
        {currentView === 'pricing' && <PricingView onBack={() => setCurrentView('report')} />}
      </main>

      <CloudSavesModal isOpen={currentView === 'saves'} onClose={() => setCurrentView('landing')} onLoadSave={handleLoadSave} />
    </div>
  );
}

