import React, { useState } from 'react';
import { FileSearch, Sparkles, LogOut, User as UserIcon, CheckCircle2, Cloud, Zap } from 'lucide-react';
import { Button } from './ui/button';
import { AppState } from '../App';

interface HeaderProps {
  currentView: AppState;
  setCurrentView: (v: AppState) => void;
  isDemo?: boolean;
  user?: any;
  onLogin?: () => void;
  onLogout?: () => void;
}

export default function Header({ currentView, setCurrentView, isDemo, user, onLogin, onLogout }: HeaderProps) {
  const [showFeatures, setShowFeatures] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="container flex h-16 max-w-7xl items-center justify-between mx-auto px-4 md:px-8">
          <div 
            className="flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-80"
            onClick={() => setCurrentView('landing')}
          >
            <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
              <FileSearch className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-slate-900">Resume<span className="text-slate-500">Scout</span> X</span>
          </div>
          
          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-4 md:gap-6 text-sm font-medium text-slate-600">
              {user && <a href="#" className="hover:text-slate-900 transition-colors" onClick={(e) => { e.preventDefault(); setCurrentView('saves' as any); }}>Cloud Saves</a>}
              <a href="#" className="hover:text-slate-900 transition-colors" onClick={(e) => { e.preventDefault(); setShowFeatures(true); }}>Features</a>
            </nav>
            
            <div className="flex items-center ml-4 gap-2">
              {currentView !== 'landing' && (
                <Button variant="ghost" onClick={() => setCurrentView('landing')} className="hidden sm:inline-flex text-slate-600 hover:text-slate-900 mr-2">
                  Back to Homepage
                </Button>
              )}
              {isDemo && !user && (
                 <div className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold border border-yellow-200 uppercase tracking-wide mr-2">Demo Mode</div>
              )}
              
              {user ? (
                 <div className="flex items-center gap-3">
                   <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 border border-slate-200 rounded-full">
                      <UserIcon className="w-4 h-4 text-slate-500" />
                      <span className="text-sm font-medium text-slate-800">{user.username}</span>
                   </div>
                   <Button variant="ghost" size="icon" onClick={onLogout} className="rounded-full hover:bg-red-50 hover:text-red-600 transition-colors">
                      <LogOut className="w-4 h-4" />
                   </Button>
                 </div>
              ) : (
                 <Button variant="outline" onClick={onLogin} className="rounded-full border-gray-200 hover:bg-slate-100 text-slate-700 hidden sm:inline-flex">Login with Puter</Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Features Modal */}
      {showFeatures && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowFeatures(false)}>
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl border border-gray-200" onClick={e => e.stopPropagation()}>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Platform Features</h2>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-full bg-blue-100 text-blue-600"><Zap className="w-6 h-6" /></div>
                <div>
                  <h3 className="font-bold text-slate-800">Real-time Analysis</h3>
                  <p className="text-sm text-slate-600">Get instant feedback on your resume's match percentage in seconds.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-full bg-green-100 text-green-600"><CheckCircle2 className="w-6 h-6" /></div>
                <div>
                  <h3 className="font-bold text-slate-800">AI Parsing</h3>
                  <p className="text-sm text-slate-600">Advanced extraction algorithms to understand your layout over just words.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-full bg-purple-100 text-purple-600"><Cloud className="w-6 h-6" /></div>
                <div>
                  <h3 className="font-bold text-slate-800">Cloud Persistence</h3>
                  <p className="text-sm text-slate-600">Seamless integration with Puter Cloud to view or sync your historic reports.</p>
                </div>
              </div>
            </div>
            <Button className="w-full mt-8 bg-slate-900 text-white hover:bg-slate-800" onClick={() => setShowFeatures(false)}>
              Got it
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
