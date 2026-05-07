import React from 'react';
import { CheckCircle2, ArrowLeft, Star, Shield, Zap } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function PricingView({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex-1 overflow-auto bg-transparent relative z-10 py-12 md:py-24">
      <div className="container max-w-5xl mx-auto px-4 md:px-8">
        
        <Button variant="ghost" className="mb-8 hover:bg-transparent -ml-4" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Report
        </Button>

        <div className="text-center max-w-2xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-4 tracking-tight text-slate-900">Stop getting auto-rejected.</h1>
          <p className="text-lg text-slate-600">Unlock your 90%+ match score and bypass the ATS filter today.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
          
          {/* Decoy Plan */}
          <div className="bg-white rounded-2xl border border-gray-200 hover:border-gray-300 transition-colors p-8 flex flex-col relative shadow-sm">
            <h3 className="text-xl font-bold mb-2 text-slate-800">Single Scan</h3>
            <p className="text-slate-500 text-sm mb-6">Perfect for a quick check before applying to one specific job.</p>
            <div className="mb-8">
              <span className="text-4xl font-display font-bold text-slate-900">$5</span>
              <span className="text-slate-500"> / one-time</span>
            </div>
            
            <ul className="space-y-4 mb-8 flex-1">
              {[
                "1 Detailed ATS Report",
                "Keyword Gap Analysis",
                "Action Verb Scoring",
                "Export to ATS-Friendly PDF"
              ].map((feature, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2 className="w-5 h-5 text-slate-400 shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            
            <Button variant="outline" className="w-full h-12 border-gray-200 text-slate-700 hover:bg-slate-50" onClick={() => alert('Proceeding to checkout for $5')}>
              Buy Single Scan
            </Button>
          </div>

          {/* Target Plan */}
          <div className="bg-white rounded-2xl border-2 border-orange-500/50 hover:border-orange-500 transition-colors p-8 shadow-xl flex flex-col relative transform md:-translate-y-4">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-orange-500 text-white text-xs font-bold uppercase tracking-wider py-1 px-3 rounded-full flex items-center gap-1">
              <Star className="w-3 h-3 fill-current" /> Most Popular
            </div>
            
            <h3 className="text-xl font-bold mb-2 text-orange-600">Pro Unlimited</h3>
            <p className="text-slate-500 text-sm mb-6">Iterate until perfect. Best for active job seekers sending multiple applications.</p>
            <div className="mb-8 flex items-baseline gap-2">
              <span className="text-5xl font-display font-bold text-slate-900">$19</span>
              <span className="text-slate-500"> / month</span>
            </div>
            
            <ul className="space-y-4 mb-8 flex-1">
              {[
                "Unlimited ATS Reports",
                "Unlimited Keyword Gap Analyses",
                "AI-Powered Bullet Point Rewrites",
                "LinkedIn Profile Sync & Match",
                "Export to ATS-Friendly PDF & TXT",
                "Priority Email Support"
              ].map((feature, i) => (
                <li key={i} className="flex items-start gap-3 text-sm font-medium text-slate-800">
                  <CheckCircle2 className="w-5 h-5 text-orange-500 shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            
            <Button className="w-full h-14 text-base font-bold bg-orange-600 hover:bg-orange-700 text-white shadow-lg shadow-orange-500/20" onClick={() => alert('Proceeding to checkout for $19/mo')}>
              Start 7-Day Free Trial
            </Button>
            <p className="text-xs text-center text-slate-400 mt-4">Cancel anytime. No questions asked.</p>
          </div>

        </div>

        {/* Trust Badges below pricing */}
        <div className="max-w-4xl mx-auto mt-16 pt-8 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center text-sm">
          <div className="flex flex-col items-center">
            <Shield className="w-6 h-6 text-slate-400 mb-2" />
            <span className="font-semibold mb-1 text-slate-800">Bank-Level Security</span>
            <span className="text-slate-500 text-xs">256-bit encryption. We never sell your data to third parties.</span>
          </div>
          <div className="flex flex-col items-center">
            <Zap className="w-6 h-6 text-slate-400 mb-2" />
            <span className="font-semibold mb-1 text-slate-800">Instant Access</span>
            <span className="text-slate-500 text-xs">Reports are generated in under 10 seconds securely.</span>
          </div>
          <div className="flex flex-col items-center">
            <Star className="w-6 h-6 text-slate-400 mb-2" />
            <span className="font-semibold mb-1 text-slate-800">99% Satisfaction</span>
            <span className="text-slate-500 text-xs">Over 12,000 successful hires enabled by our analyzer platform.</span>
          </div>
        </div>

      </div>
    </div>
  );
}
