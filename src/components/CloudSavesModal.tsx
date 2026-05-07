import React, { useEffect, useState } from 'react';
import { DownloadCloud, Loader2, FileText, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { getSavedCandidates } from '../lib/puter';

interface CloudSavesModalProps {
   isOpen: boolean;
   onClose: () => void;
   onLoadSave: (data: any) => void;
}

export const CloudSavesModal: React.FC<CloudSavesModalProps> = ({ isOpen, onClose, onLoadSave }) => {
   const [saves, setSaves] = useState<any[]>([]);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
     if (isOpen) {
       setLoading(true);
       getSavedCandidates().then((data) => {
         // Sort by newest
         const sorted = data.sort((a,b) => b.key.localeCompare(a.key));
         setSaves(sorted);
         setLoading(false);
       });
     }
   }, [isOpen]);

   if (!isOpen) return null;

   return (
     <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm" onClick={onClose}>
       <div 
         className="w-full max-w-sm h-full bg-white border-l border-gray-200 p-6 flex flex-col shadow-2xl"
         onClick={e => e.stopPropagation()}
       >
         <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-800">
            <DownloadCloud className="w-5 h-5" /> Cloud Saves
         </h2>
         
         <div className="flex-1 overflow-y-auto space-y-4">
            {loading ? (
               <div className="flex justify-center p-8 text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin" />
               </div>
            ) : saves.length === 0 ? (
               <p className="text-sm text-slate-500">No saved resumes found in your Puter Cloud.</p>
            ) : (
               saves.map((item) => (
                 <div 
                    key={item.key} 
                    onClick={() => { onLoadSave(item.data); onClose(); }}
                    className="p-4 rounded-xl border border-gray-100 bg-slate-50 hover:border-gray-300 hover:bg-slate-100 cursor-pointer transition-all shadow-sm"
                 >
                   <div className="flex items-start justify-between">
                     <div className="flex gap-3">
                       <div className="mt-1">
                          <FileText className="w-4 h-4 text-orange-500" />
                       </div>
                       <div>
                         <p className="font-semibold text-sm line-clamp-1 text-slate-800">{item.key.split('_').slice(2).join('_') || 'Resume'}</p>
                         <p className="text-xs text-slate-500 mt-1">Target: {item.data.targetJob || 'General'}</p>
                         <p className="text-xs text-green-600 mt-1 font-mono font-bold">Score: {item.data.score}%</p>
                       </div>
                     </div>
                     <ChevronRight className="w-4 h-4 text-slate-300 mt-1" />
                   </div>
                 </div>
               ))
            )}
         </div>
         
         <div className="pt-6 border-t border-gray-100 mt-6">
           <Button className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium border border-slate-200" onClick={onClose}>Close</Button>
         </div>
       </div>
     </div>
   );
};
