import React, { useEffect, useRef, useState, useMemo } from 'react';
import gsap from 'gsap';
import { Eye, Wrench, Search, CheckCircle2 } from 'lucide-react';

interface StreamingTextProps {
  content: string;
}

export const StreamingText: React.FC<StreamingTextProps> = ({ content }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [displayedWords, setDisplayedWords] = useState<string[]>([]);
  
  useEffect(() => {
    // Split by regex to preserve newlines and spaces, but also capture ### Headers.
    const simpleTokens = content.split(/(### [^\n]+|\n\n|\s+)/).filter(f => f.length > 0);

    if (simpleTokens.length > displayedWords.length) {
      setDisplayedWords(simpleTokens);
    }
  }, [content]);

  useEffect(() => {
    if (!containerRef.current) return;
    
    // Animate newly added header sections
    const headerEls = containerRef.current.querySelectorAll('.section-card-new');
    if (headerEls.length > 0) {
        gsap.fromTo(headerEls, 
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out',
              onComplete: () => headerEls.forEach(el => el.classList.remove('section-card-new'))
            }
        );
    }

    // Animate newly added words
    const elements = containerRef.current.querySelectorAll('.word-new');
    if (elements.length > 0) {
      gsap.to(elements, {
        opacity: 1,
        y: 0,
        duration: 0.3,
        stagger: 0.01,
        ease: 'power1.out',
        onComplete: () => {
             elements.forEach(el => el.classList.remove('word-new'));
        }
      });
    }
  }, [displayedWords]);

  const displayBlocks = useMemo(() => {
    let currentHeader = 'General Overview';
    const blocks: { header: string, tokens: string[] }[] = [];
    
    displayedWords.forEach(token => {
       if (/^### /.test(token)) {
          currentHeader = token.replace(/^###\s*/, '').trim();
          blocks.push({ header: currentHeader, tokens: [] });
       } else {
          if (blocks.length === 0) blocks.push({ header: currentHeader, tokens: [] });
          blocks[blocks.length - 1].tokens.push(token);
       }
    });
    return blocks;
  }, [displayedWords]);

  const getIconForHeader = (title: string) => {
     const t = title.toLowerCase();
     if (t.includes('analysis')) return <Eye className="w-5 h-5 text-blue-400" />;
     if (t.includes('remedies')) return <Wrench className="w-5 h-5 text-orange-400" />;
     if (t.includes('gap')) return <Search className="w-5 h-5 text-purple-400" />;
     return <CheckCircle2 className="w-5 h-5 text-green-400" />;
  };

  return (
    <div ref={containerRef} className="flex flex-col gap-6 w-full text-base">
      {displayBlocks.map((block, index) => {
         const isFirstTokensEmpty = block.tokens.every(t => /^\s+$/.test(t));
         if (isFirstTokensEmpty && block.tokens.length < 2 && index > 0) return null; // Skip empty blocks

         return (
           <div key={`${block.header}-${index}`} className="section-card-new opacity-0 translate-y-4 bg-white border border-gray-200 rounded-xl p-6 shadow-sm ai-card-anim">
             <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-3 border-b border-gray-100 pb-3">
                {getIconForHeader(block.header)}
                {block.header}
             </h3>
             <div className="leading-relaxed font-sans text-slate-600 whitespace-pre-wrap">
                {block.tokens.map((token, tIdx) => {
                  if (/^\s+$/.test(token) || token === '\n\n') {
                       return <span key={`${index}-${tIdx}`}>{token}</span>;
                  }

                  let renderToken: React.ReactNode = token;
                  if (token.startsWith('**') && token.endsWith('**')) {
                       renderToken = <strong className="text-slate-900 font-bold">{token.replace(/\*\*/g, '')}</strong>;
                  }

                  return (
                    <span
                      key={`${index}-${tIdx}`}
                      className="inline-block opacity-0 translate-y-1 word-new"
                      style={{ willChange: 'opacity, transform' }}
                    >
                      {renderToken}
                    </span>
                  );
                })}
             </div>
           </div>
         );
      })}
    </div>
  );
};
