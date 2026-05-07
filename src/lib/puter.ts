export const checkPuterReady = async (): Promise<boolean> => {
  if (window.puter) {
    return true;
  }
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const check = setInterval(() => {
      attempts++;
      if (window.puter) {
        clearInterval(check);
        resolve(true);
      }
      if (attempts >= 50) { // 5 seconds timeout
        clearInterval(check);
        reject(new Error("Puter.js could not be loaded. Please check your ad blocker or network connection."));
      }
    }, 100);
  });
};

export const getUser = async () => {
  try {
    await checkPuterReady();
    if (window.puter.auth.isSignedIn()) {
        return window.puter.auth.getUser();
    }
  } catch (e) {
    console.warn("Puter not available:", e);
  }
  return null;
}

export const mockAnalyzeStream = async function* () {
    const mockText = `### Analysis\n\n- The resume format is relatively clean but lacks clear impact markers.\n- Keywords "React" and "TypeScript" match the job description well.\n- Missing evidence of "Cross-functional leadership".\n\n### Actionable Remedies\n\n- Quantify the bullet points in the most recent role.\n- Add a dedicated section for technical skills.\n- Replace "Responsible for" with direct action verbs to increase ATS scoring.\n\n### Keyword Gap\n\n- **Missing**: "CI/CD", "AWS", "Product Strategy"\n- **Found**: "JavaScript", "Agile"\n`;
    
    const charChunks = mockText.split('');
    let buffer = '';
    for (let i = 0; i < charChunks.length; i++) {
        buffer += charChunks[i];
        if (buffer.length > 5 || i === charChunks.length - 1) {
            await new Promise(r => setTimeout(r, 20));
            yield buffer;
            buffer = '';
        }
    }
};

export const analyzeResumeStream = async function* (resumeText: string, jobTitle: string, companyName: string, jobDescription: string, imageBlob?: Blob | null) {
  await checkPuterReady();
  const prompt = `
    You are an expert Senior Technical Recruiter. Analyze the resume with high precision. If a skill is missing, be specific about what is lacking. Focus on technical keywords, impact-based bullet points, and role-specific requirements.
    Analyze this resume against the following job: ${jobTitle} at ${companyName}.
    Here is the job description: ${jobDescription}.
    Based on this, provide Actionable Remedies and a detailed AI Analysis.
    
    Ensure your response uses Markdown headers (e.g., ### Analysis, ### Actionable Remedies, ### Keyword Gap).
    Under each header, provide clear and concise bullet points.

    Resume context:
    ${resumeText || 'See attached image'}
  `;
  
  try {
    const messages: any[] = [];
    if (imageBlob) {
        const file = new File([imageBlob], "resume.jpeg", { type: "image/jpeg" });
        messages.push(file);
    }
    messages.push(prompt);

    const stream = await window.puter.ai.chat(messages, {
      model: 'gemini-3.1-pro-preview',
      stream: true,
    });
    
    if (typeof stream[Symbol.asyncIterator] === 'function') {
      for await (const chunk of stream) {
        if (chunk?.text) {
           yield chunk.text;
        }
      }
    } else if (stream?.on) {
      const queue: (string | Error | null)[] = [];
      let resolveNext: (() => void) | null = null;
      
      stream.on('message', (msg: any) => {
          queue.push(msg?.text || msg);
          if (resolveNext) { resolveNext(); resolveNext = null; }
      });
      stream.on('end', () => {
          queue.push(null);
          if (resolveNext) { resolveNext(); resolveNext = null; }
      });
      stream.on('error', (err: any) => {
          queue.push(new Error(err));
          if (resolveNext) { resolveNext(); resolveNext = null; }
      });
      
      while (true) {
          if (queue.length === 0) {
              await new Promise<void>(r => { resolveNext = r; });
          }
          const chunk = queue.shift();
          if (chunk === null) break;
          if (chunk instanceof Error) throw chunk;
          yield chunk;
      }
    } else {
       if (stream?.message?.content) {
          const content = stream.message.content;
          const chars = content.split('');
          for (let i=0; i<chars.length; i+=10) {
             await new Promise(r => setTimeout(r, 10));
             yield chars.slice(i, i+10).join('');
          }
       } else {
          yield JSON.stringify(stream);
       }
    }
  } catch (error) {
    console.error("Puter AI Chat Error:", error);
    yield "Error analyzing resume. Please try again.";
  }
};

export const saveCandidateData = async (fileName: string, results: any) => {
  await checkPuterReady();
  try {
     const key = `resume_${Date.now()}_${fileName}`;
     // Save metadata to KV
     await window.puter.kv.set(key, JSON.stringify(results));
     
     // Save a text report to Puter FS
     const reportContent = `Resume Analysis Report\n======================\nFile: ${fileName}\nTarget Job: ${results.targetJob || 'General'}\nScore: ${results.score}\n\n${results.aiAnalysis}`;
     const textBlob = new Blob([reportContent], { type: 'text/plain' });
     const file = new File([textBlob], `analysis_${fileName}.txt`, { type: 'text/plain' });
     
     try {
       await window.puter.fs.write(`resumes/analysis_${fileName}.txt`, file);
     } catch (fsErr) {
       console.error("Puter FS Save Error:", fsErr);
     }
     
     return key;
  } catch (err) {
     console.error("Puter KV Save Error:", err);
  }
};

export const getSavedCandidates = async () => {
    await checkPuterReady();
    try {
        const result = await window.puter.kv.list();
        let keys: any[] = [];
        
        if (Array.isArray(result)) {
            keys = result;
        } else if (result && Array.isArray(result.keys)) {
            keys = result.keys;
        } else if (result && typeof result === 'object') {
            // Attempt to get keys if it's an object of key-value pairs
            keys = Object.keys(result).map(k => result[k]);
        } else {
            // Fallback for iterator or string
            keys = Array.from(result || []);
        }

        const promises = keys.map(async (keyObj: any) => {
            const keyName = (keyObj && typeof keyObj === 'object' && keyObj.key) ? keyObj.key : keyObj;
            if (!keyName) return null;
            const val = await window.puter.kv.get(keyName);
            try {
                return { key: keyName, data: typeof val === 'string' ? JSON.parse(val) : val };
            } catch (e) {
                return { key: keyName, data: val };
            }
        });
        const results = await Promise.all(promises);
        return results.filter(r => r !== null);
    } catch (err) {
        console.error("Puter KV List Error:", err);
        return [];
    }
};

export const generateInterviewQuestions = async (context: string) => {
    await checkPuterReady();
    const prompt = `Based on the following resume context, generate 3 highly specific interview questions to ask this candidate. Context: ${context}`;
    try {
         const response = await window.puter.ai.chat(prompt, {
            model: 'gemini-3.1-pro-preview',
        });
        return response.message.content;
    } catch (e) {
        console.error(e);
        return "Failed to generate questions.";
    }
};
