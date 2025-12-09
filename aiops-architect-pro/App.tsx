import React, { useState, useRef } from 'react';
import Dashboard from './components/Dashboard';
import AIAssistant, { AIAssistantRef } from './components/AIAssistant';
import { LayoutGrid, Settings, Bell, Command } from 'lucide-react';
import { MessageType, ChatMessage } from './types';

const App: React.FC = () => {
  const [showAiPanel, setShowAiPanel] = useState(true);
  const aiAssistantRef = useRef<AIAssistantRef>(null);

  const handleAutoPilot = async () => {
    // Show user that autopilot is working
    if (aiAssistantRef.current) {
        aiAssistantRef.current.addMessage({
            id: 'system-loading-' + Date.now(),
            role: MessageType.SYSTEM,
            content: "🟣 AI Auto-Pilot Initiated...",
            timestamp: new Date()
        });
    }

    try {
        const res = await fetch('http://localhost:8000/autopilot', { method: 'POST' });
        if (!res.ok) throw new Error("Backend not available");
        
        const data = await res.json();

        if (aiAssistantRef.current && data.ai_message) {
            const msg: ChatMessage = {
                id: Date.now().toString(),
                role: MessageType.AI,
                content: data.ai_message,
                timestamp: new Date(),
                proposal: data.proposal // Optional: if backend returns a proposal
            };
            aiAssistantRef.current.addMessage(msg);
        }
    } catch (err) {
        console.warn("Auto-pilot backend error, using mock response for prototype", err);
        // Fallback mock for prototype presentation
        if (aiAssistantRef.current) {
            setTimeout(() => {
                aiAssistantRef.current?.addMessage({
                    id: Date.now().toString(),
                    role: MessageType.AI,
                    content: "Auto-Pilot Complete 🟣\n\nI have scanned all service logs and metrics.\n\n**Diagnosis:**\nPayment Service is experiencing high latency due to a memory leak in the Stripe Adapter.\n\n**Action Required:**\nImmediate restart of Payment Service pods is recommended to clear the heap.",
                    timestamp: new Date(),
                    proposal: {
                       type: 'restart',
                       target: 'Payment Service',
                       details: 'Restart all pods to clear memory leak.',
                       status: 'pending'
                    }
                });
            }, 1500);
        }
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden text-slate-200 font-sans">
      {/* Sidebar (Simplified) */}
      <div className="w-16 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-6 gap-6 z-10">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
          <Command className="text-white w-6 h-6" />
        </div>
        <div className="flex flex-col gap-4 mt-8 w-full">
           <button className="h-10 w-full flex items-center justify-center text-aiops-accent border-r-2 border-aiops-accent bg-slate-800/50">
             <LayoutGrid size={20} />
           </button>
           <button className="h-10 w-full flex items-center justify-center text-slate-500 hover:text-slate-200 transition-colors">
             <Bell size={20} />
           </button>
           <button className="h-10 w-full flex items-center justify-center text-slate-500 hover:text-slate-200 transition-colors">
             <Settings size={20} />
           </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-24 bg-slate-900/50 backdrop-blur border-b border-slate-800 flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-6">
             <h1 className="font-mono font-bold text-lg tracking-tight text-white">AIOps Architect <span className="text-aiops-accent text-xs bg-aiops-accent/10 px-1 rounded ml-1">PRO</span></h1>
             
             {/* AI Auto-Pilot Button */}
             <button 
               onClick={handleAutoPilot}
               className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-purple-600/20 text-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
             >
               <span>🟣</span> AI Auto-Pilot
             </button>

             <div className="h-8 w-px bg-slate-700 mx-2"></div>
             
             <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700 hidden lg:flex">
               <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
               System Healthy (98.9% uptime)
             </div>
          </div>
          <div className="flex items-center gap-4">
             <button 
               onClick={() => setShowAiPanel(!showAiPanel)}
               className="text-xs bg-slate-800 border border-slate-600 hover:border-slate-400 px-3 py-1.5 rounded text-slate-300 transition-colors"
             >
               {showAiPanel ? 'Hide AI Assistant' : 'Show AI Assistant'}
             </button>
          </div>
        </header>

        {/* Dashboard View */}
        <main className="flex-1 overflow-hidden relative">
          <Dashboard />
        </main>
      </div>

      {/* Right AI Panel */}
      <div 
        className={`w-[400px] transition-all duration-300 ease-in-out transform ${showAiPanel ? 'translate-x-0' : 'translate-x-full absolute right-0 h-full'}`}
      >
        <AIAssistant ref={aiAssistantRef} />
      </div>
    </div>
  );
};

export default App;