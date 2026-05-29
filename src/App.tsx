import React, { useState, useRef } from 'react';
import { CalcXCompiler } from './compiler';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Lightbulb, Image as ImageIcon, Send, Sparkles, Code2, Activity, Box, Database, Loader2, ArrowRight, BrainCircuit, ScanText, Zap } from 'lucide-react';
import { cn } from './lib/utils';
import ReactMarkdown from 'react-markdown';

export default function App() {
  const [view, setView] = useState<'home' | 'compiler'>('home');

  return (
    <div className="min-h-screen bg-[#030305] text-zinc-100 font-sans selection:bg-purple-500/30 relative overflow-hidden bg-grid-pattern">
      <AnimatePresence mode="wait">
        {view === 'home' && <LandingPage key="home" onStart={() => setView('compiler')} />}
        {view === 'compiler' && <CompilerInterface key="compiler" onBack={() => setView('home')} />}
      </AnimatePresence>
    </div>
  );
}

function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
      transition={{ duration: 0.5 }}
      className="min-h-screen flex flex-col relative"
    >
      {/* Ambient glowing orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-600/30 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-cyan-600/20 blur-[150px] pointer-events-none"></div>

      <nav className="relative z-10 px-8 py-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.5)]">
            <Code2 className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold font-display text-white tracking-tight">CalcX</span>
        </div>
        <button 
          onClick={onStart}
          className="text-sm font-medium text-zinc-300 hover:text-white transition-colors"
        >
          Launch Engine
        </button>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center relative z-10 px-6 mt-10 lg:mt-0">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-center max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-cyan-300 text-xs font-mono mb-8 uppercase tracking-widest backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5" />
            Next-Generation Mathematical Compiler
          </div>
          
          <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tighter mb-8 leading-[1.1]">
            Computation, <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400 animate-pulse-glow inline-block">
              Redefined.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-zinc-400 font-light mb-12 max-w-2xl mx-auto leading-relaxed">
            Experience the power of a full-fledged compiler engine built for mathematics. Abstract syntax trees, intelligent OCR, and AI-assisted evaluation algorithms.
          </p>
          
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-block"
          >
            <button 
              onClick={onStart}
              className="flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-medium text-lg shadow-[0_0_40px_rgba(99,102,241,0.4)] transition-all hover:shadow-[0_0_60px_rgba(99,102,241,0.6)] group"
            >
              Initialize Compiler
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        </motion.div>

        {/* Feature Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full mx-auto mt-24 mb-16"
        >
          <FeatureCard 
            icon={<BrainCircuit className="w-6 h-6 text-indigo-400" />}
            title="Compiler Infrastructure"
            description="True Lexical and Syntax Analysis building precise Abstract Syntax Trees for robust evaluations."
          />
          <FeatureCard 
            icon={<ScanText className="w-6 h-6 text-cyan-400" />}
            title="Optical Expression Extraction"
            description="Upload mathematical equations as images and watch our advanced AI parse and digitize them instantly."
          />
          <FeatureCard 
            icon={<Zap className="w-6 h-6 text-purple-400" />}
            title="Step-by-Step AI Insights"
            description="Understand complex logical sequences with integrated AI explaining operations node by node."
          />
        </motion.div>
      </main>
    </motion.div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="glass-panel p-8 rounded-3xl border border-white/5 hover:bg-white/5 transition-colors group">
      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-white mb-3 font-display">{title}</h3>
      <p className="text-zinc-400 text-sm leading-relaxed">
        {description}
      </p>
    </div>
  );
}

function CompilerInterface({ onBack }: { onBack: () => void }) {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState<number | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [steps, setSteps] = useState<string[]>([]);
  const [ast, setAst] = useState<any[] | null>(null);
  const [history, setHistory] = useState<{expr: string; res: number}[]>([]);
  const [activeTab, setActiveTab] = useState<'steps' | 'ast' | 'console' | 'history' | 'ai'>('steps');
  
  const [isProcessingOcr, setIsProcessingOcr] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [aiExplanation, setAiExplanation] = useState('');
  const [isGettingAiHelp, setIsGettingAiHelp] = useState(false);

  const compilerRef = useRef(new CalcXCompiler());

  const handleEvaluate = () => {
    if (!expression.trim()) return;
    
    setLogs([]);
    setSteps([]);
    setAst(null);
    setResult(null);
    setAiExplanation('');

    const out = compilerRef.current.compileAndRun(expression);
    setLogs(out.logs);
    setAst(out.ast as any);
    setSteps(out.steps);
    setResult(out.result);

    if (out.result !== null && !isNaN(out.result)) {
      setHistory(prev => [{expr: expression, res: out.result as number}, ...prev].slice(0, 50));
    }
    
    if (out.logs.some(l => l.includes('ERROR'))) {
       setActiveTab('console');
    } else {
       setActiveTab('steps');
    }
  };

  const handleOcrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingOcr(true);
    setExpression('Extracting optical data stream...');
    
    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
      const base64 = await base64Promise;

      const res = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64 })
      });
      
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }
      
      setExpression(data.expression || '');
    } catch (err: any) {
      alert("OCR Failed: " + err.message);
      setExpression('');
    } finally {
      setIsProcessingOcr(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const getAiHelp = async () => {
    if (!expression) return;
    setIsGettingAiHelp(true);
    setActiveTab('ai');
    try {
      const context = logs.some(l => l.includes('ERROR')) ? "Contains parsing or execution errors in AST." : "Explain math logic step-by-step or detail concepts.";
      const res = await fetch('/api/ai-help', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expression, context })
      });
      const data = await res.json();
      setAiExplanation(data.explanation || "No data received from Neural Net.");
    } catch (err: any) {
      setAiExplanation("Connection severed to AI backend.");
    } finally {
      setIsGettingAiHelp(false);
    }
  };

  const renderAST = (node: any, depth = 0): React.ReactNode => {
    if (!node) return null;
    if (Array.isArray(node)) return <div className="space-y-4">{node.map((n, i) => <div key={i}>{renderAST(n, depth)}</div>)}</div>;
    return (
      <div className={`pl-4 border-l border-white/10 mt-1 space-y-1 ml-${depth > 0 ? 2 : 0}`}>
        <div className="text-sm font-mono flex items-center gap-2">
           <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]"></div>
           <span className="text-indigo-300 font-medium">{node.type}</span>
           {node.value !== undefined && <span className="text-emerald-400 bg-emerald-400/10 px-1 rounded">{node.value}</span>}
           {node.name !== undefined && <span className="text-amber-300">'{node.name}'</span>}
           {node.operator !== undefined && <span className="text-pink-400 font-bold px-1">{node.operator}</span>}
        </div>
        {node.left && renderAST(node.left, depth + 1)}
        {node.right && renderAST(node.right, depth + 1)}
        {node.argument && renderAST(node.argument, depth + 1)}
        {node.value && node.type === 'Assignment' && renderAST(node.value, depth + 1)}
        {node.body && node.type === 'FunctionDefinition' && renderAST(node.body, depth + 1)}
        {node.condition && (
          <div className="pl-4 border-l border-indigo-500/30 mt-1">
             <span className="text-zinc-500 text-xs uppercase tracking-widest block mb-1">Condition</span>
             {renderAST(node.condition, depth + 1)}
             <span className="text-zinc-500 text-xs uppercase tracking-widest block mt-2 mb-1">Consequent</span>
             {renderAST(node.consequent, depth + 1)}
             <span className="text-zinc-500 text-xs uppercase tracking-widest block mt-2 mb-1">Alternate</span>
             {renderAST(node.alternate, depth + 1)}
          </div>
        )}
        {node.args && node.args.length > 0 && (
          <div className="pl-4">
            <span className="text-zinc-500 text-xs uppercase tracking-widest mt-1 block">Arguments</span>
            {node.args.map((a: any, i: number) => <div key={i}>{renderAST(a, depth + 1)}</div>)}
          </div>
        )}
      </div>
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen flex flex-col relative z-20"
    >
      <header className="relative z-10 pt-6 px-6 lg:px-10 pb-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 justify-between items-center glass-panel rounded-full px-6 py-3">
          <div className="flex items-center gap-4">
             <button onClick={onBack} className="text-white/50 hover:text-white transition-colors">
               <ArrowRight className="w-5 h-5 rotate-180" />
             </button>
             <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.5)] border border-indigo-500/30">
                <Code2 className="text-white w-5 h-5 border-indigo-200" />
             </div>
             <div>
               <h1 className="text-xl font-bold font-display tracking-tight text-white flex items-center gap-2">
                 CalcX <span className="px-2 py-0.5 rounded text-[10px] bg-white/10 text-cyan-300 font-mono tracking-widest uppercase border border-white/10 shadow-inner">Compiler</span>
               </h1>
             </div>
          </div>
          
          <div className="flex items-center gap-3">
             <button 
                onClick={getAiHelp} 
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 hover:text-indigo-200 text-sm font-medium transition-all border border-indigo-500/20"
              >
                <Sparkles className="w-4 h-4" />
                <span className="hidden sm:inline">AI Analytics</span>
              </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white text-sm font-medium transition-all border border-white/10"
            >
              <ImageIcon className="w-4 h-4 text-zinc-400" />
              OCR Vision
            </button>
            <input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef} 
              className="hidden" 
              onChange={handleOcrUpload} 
            />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Input & Output Stack */}
        <div className="col-span-1 lg:col-span-4 flex flex-col gap-6">
          
          {/* Main Editor */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-3xl p-6 relative flex flex-col group transition-all duration-500 focus-within:border-indigo-500/50 focus-within:shadow-[0_0_40px_rgba(99,102,241,0.15)]"
          >
            <div className="flex justify-between items-center mb-4">
               <div className="flex items-center gap-2">
                 <Terminal className="w-4 h-4 text-cyan-400" />
                 <span className="font-mono text-xs uppercase tracking-widest text-cyan-400/80">Input Buffer</span>
               </div>
               <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
               </div>
            </div>

            <div className="relative">
              <textarea 
                value={expression}
                onChange={(e) => setExpression(e.target.value)}
                placeholder={'// Define parameters\nrate = 0.05\nprincipal = 1000\n\n// Compute\nprincipal * (1 + rate)^10'}
                className="w-full bg-transparent text-white font-mono text-[1.1rem] leading-relaxed placeholder:text-zinc-600 focus:outline-none resize-none min-h-[180px] hide-scrollbar"
                spellCheck={false}
              />
            </div>
            
            <div className="mt-4 flex justify-between items-end border-t border-white/5 pt-4">
               <div className="text-xs font-mono text-zinc-500">
                  Ready to compile AST
               </div>
               <button 
                  onClick={handleEvaluate}
                  disabled={!expression.trim() || isProcessingOcr}
                  className="animate-pulse-glow flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-lg transition-transform active:scale-95 disabled:opacity-50 disabled:animate-none"
                >
                  {isProcessingOcr ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-1" />}
                </button>
            </div>
          </motion.div>

          {/* Core Result Panel */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-panel rounded-3xl p-6 relative overflow-hidden flex flex-col justify-center min-h-[160px]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500"></div>
            <h2 className="text-xs font-mono tracking-widest uppercase text-zinc-500 mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" />
              Runtime Output
            </h2>
            
            <div className="flex flex-col flex-1 justify-center">
               <div className="text-4xl sm:text-5xl leading-[1.1] font-display font-medium text-white break-all tracking-tight text-center">
                 {result !== null ? (
                   <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-row items-center justify-center gap-3">
                     <span className="text-zinc-600 font-light text-3xl">=</span>
                     <span className="text-glow-cyan text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-cyan-300 inline-block">
                       {Number.isInteger(result) ? result : Number(result.toFixed(6))}
                     </span>
                   </motion.div>
                 ) : (
                   <span className="text-zinc-700 font-light text-2xl">Awaiting Execution</span>
                 )}
               </div>
               {logs.some(l => l.includes('ERROR')) && (
                 <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-mono flex items-start gap-3 backdrop-blur-md">
                   <div className="mt-0.5 w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                   <div className="break-words w-full">{logs.find(l => l.includes('ERROR'))?.replace('[ERROR]', '').replace('[FATAL ERROR]', '')}</div>
                 </motion.div>
               )}
            </div>
          </motion.div>

        </div>

        {/* Right Column - Engineering Analysis */}
        <motion.div 
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
           transition={{ delay: 0.2 }}
           className="col-span-1 lg:col-span-8 glass-panel rounded-3xl flex flex-col overflow-hidden h-[calc(100vh-10rem)] min-h-[600px] border border-white/5"
        >
          {/* Custom Tabs */}
          <div className="flex w-full overflow-x-auto border-b border-white/5 bg-white/5 p-2 gap-2 hide-scrollbar shrink-0">
             <Tab buttonId="steps" active={activeTab} setActive={setActiveTab} icon={<Lightbulb className="w-4 h-4"/>} label="Evaluation" />
             <Tab buttonId="ast" active={activeTab} setActive={setActiveTab} icon={<Box className="w-4 h-4"/>} label="Syntax Tree" />
             <Tab buttonId="console" active={activeTab} setActive={setActiveTab} icon={<Terminal className="w-4 h-4"/>} label="Logs" />
             <Tab buttonId="history" active={activeTab} setActive={setActiveTab} icon={<Database className="w-4 h-4"/>} label="History" />
             <Tab buttonId="ai" active={activeTab} setActive={setActiveTab} icon={<Sparkles className="w-4 h-4"/>} label="AI Node" />
          </div>

          <div className="p-6 overflow-y-auto flex-1 font-sans hide-scrollbar relative">
             
             <AnimatePresence mode="wait">
               {/* STEPS TAB */}
               {activeTab === 'steps' && (
                 <motion.div key="steps" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="space-y-4">
                    {steps.length === 0 && <EmptyState icon={<Lightbulb className="w-12 h-12"/>} text="Execution instructions will generate here after parsing." />}
                    {steps.map((step, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="p-4 bg-white/5 rounded-2xl border border-white/5 text-zinc-300 font-mono text-sm flex gap-4 items-center shadow-sm"
                      >
                        <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0 border border-indigo-500/30 font-bold text-xs shadow-[0_0_10px_rgba(99,102,241,0.2)]">
                           {idx+1}
                        </div>
                        <div className="break-all">{step}</div>
                      </motion.div>
                    ))}
                 </motion.div>
               )}

               {/* CONSOLE TAB */}
               {activeTab === 'console' && (
                 <motion.div key="console" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="space-y-2 text-zinc-400 font-mono text-sm">
                    {logs.length === 0 && <EmptyState icon={<Terminal className="w-12 h-12"/>} text="Terminal waiting for execution signal." />}
                    {logs.map((log, idx) => (
                      <div key={idx} className={cn(
                        "py-1.5 px-3 rounded-lg text-xs flex gap-3 items-start",
                        log.includes('ERROR') ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        log.includes('token') || log.includes('Lexical') ? 'text-zinc-500' : 'text-cyan-300/80 bg-cyan-900/10 border border-cyan-500/10'
                      )}>
                        <span className="opacity-50">{(new Date()).toISOString().split('T')[1].slice(0,-1)}</span>
                        <span className="break-all">{log}</span>
                      </div>
                    ))}
                 </motion.div>
               )}

               {/* AST TAB */}
               {activeTab === 'ast' && (
                 <motion.div key="ast" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
                    {!ast && <EmptyState icon={<Box className="w-12 h-12"/>} text="Abstract Syntax Tree awaits compilation." />}
                    {ast && (
                       <div className="bg-[#050508]/80 p-6 rounded-2xl border border-white/5 overflow-x-auto shadow-inner">
                          {renderAST(ast)}
                       </div>
                    )}
                 </motion.div>
               )}

               {/* HISTORY TAB */}
               {activeTab === 'history' && (
                 <motion.div key="history" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="space-y-3">
                    {history.length === 0 && <EmptyState icon={<Database className="w-12 h-12"/>} text="No calculation history recorded in current session." />}
                    {history.map((h, i) => (
                      <div key={i} className="flex justify-between items-center p-4 bg-white/5 border border-white/5 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors group" onClick={() => setExpression(h.expr)}>
                         <div className="font-mono text-zinc-300 truncate max-w-[60%] group-hover:text-white transition-colors">{h.expr}</div>
                         <div className="text-cyan-400 font-mono font-medium bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">{Number.isInteger(h.res) ? h.res : Number(h.res.toFixed(6))}</div>
                      </div>
                    ))}
                 </motion.div>
               )}

               {/* AI TAB */}
               {activeTab === 'ai' && (
                 <motion.div key="ai" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="text-zinc-300">
                    {isGettingAiHelp ? (
                      <div className="flex flex-col items-center justify-center py-20 gap-6 text-zinc-400">
                        <div className="relative">
                           <div className="w-16 h-16 border-4 border-indigo-500/30 rounded-full animate-spin border-t-indigo-500"></div>
                           <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-cyan-400 w-6 h-6 animate-pulse" />
                        </div>
                        <p className="font-mono text-sm tracking-widest uppercase">Consulting Neural Net</p>
                      </div>
                    ) : aiExplanation ? (
                      <div className="markdown-body p-6 rounded-3xl bg-indigo-950/20 border border-indigo-500/20 max-w-none shadow-inner">
                        <ReactMarkdown>{aiExplanation}</ReactMarkdown>
                      </div>
                    ) : (
                      <EmptyState icon={<Sparkles className="w-12 h-12"/>} text="Click 'AI Analytics' to request intelligent debugging or step conceptualization." />
                    )}
                 </motion.div>
               )}
             </AnimatePresence>

          </div>
        </motion.div>

      </main>
    </motion.div>
  );
}

function Tab({ buttonId, active, setActive, icon, label }: { buttonId: any, active: any, setActive: any, icon: React.ReactNode, label: string }) {
  const isActive = active === buttonId;
  return (
    <button
      onClick={() => setActive(buttonId)}
      className={cn(
        "flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all relative overflow-hidden group",
        isActive ? "text-white bg-white/10 border-white/10 shadow-[0_4px_12px_rgba(0,0,0,0.1)]" : "text-zinc-400 hover:text-white hover:bg-white/5 border-transparent"
      )}
      style={{ borderWidth: '1px' }}
    >
      {isActive && (
        <motion.div 
          layoutId="activeTabGlow"
          className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 pointer-events-none"
        />
      )}
      <span className="relative z-10">{icon}</span>
      <span className="relative z-10">{label}</span>
    </button>
  );
}

function EmptyState({ icon, text }: { icon: React.ReactNode, text: string }) {
   return (
      <div className="flex flex-col items-center justify-center pt-32 text-zinc-600 gap-6 w-full opacity-70">
         <div className="text-zinc-700/50 drop-shadow-md">{icon}</div>
         <p className="font-mono text-sm tracking-wide max-w-xs text-center leading-relaxed text-zinc-500">{text}</p>
      </div>
   )
}

