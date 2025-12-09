import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Send, Mic, Paperclip, Image as ImageIcon, Bot, Terminal, Cpu, Check, X } from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { ChatMessage, MessageType } from '../types';
import clsx from 'clsx';

export interface AIAssistantRef {
  addMessage: (msg: ChatMessage) => void;
}

const AIAssistant = forwardRef<AIAssistantRef, {}>((props, ref) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: MessageType.AI,
      content: "Hello, Architect. I'm monitoring the system. I've detected critical latency in the Payment Service. How would you like to proceed?",
      timestamp: new Date()
    }
  ]);
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    addMessage: (msg: ChatMessage) => {
      setMessages(prev => [...prev, msg]);
      setIsThinking(false); // Stop thinking if external message arrives
    }
  }));

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: MessageType.USER,
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    try {
      const response = await geminiService.sendMessage([], userMsg.content);
      
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: MessageType.AI,
        content: response.text,
        timestamp: new Date(),
        proposal: response.action,
        thinking: response.reasoning
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: MessageType.SYSTEM,
        content: "Error connecting to AI.",
        timestamp: new Date()
      }]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleAction = (msgId: string, accepted: boolean) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id === msgId && msg.proposal) {
        return {
          ...msg,
          proposal: { ...msg.proposal, status: accepted ? 'approved' : 'rejected' }
        };
      }
      return msg;
    }));

    if (accepted) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: MessageType.SYSTEM,
          content: "Action executed successfully via Kubernetes API.",
          timestamp: new Date()
        }]);
      }, 1000);
    }
  };

  return (
    <div className="flex flex-col h-full bg-aiops-panel border-l border-slate-700 shadow-2xl">
      {/* Header */}
      <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-900/50">
        <div className="flex items-center gap-2">
          <Bot className="text-aiops-accent w-6 h-6" />
          <h2 className="font-bold text-lg tracking-wide">AIOps Assistant</h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-aiops-muted">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          Online
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={clsx(
            "flex flex-col max-w-[90%]",
            msg.role === MessageType.USER ? "self-end items-end" : "self-start items-start"
          )}>
            <div className={clsx(
              "p-3 rounded-lg text-sm shadow-md",
              msg.role === MessageType.USER 
                ? "bg-aiops-accent text-slate-900 font-medium rounded-tr-none" 
                : msg.role === MessageType.SYSTEM 
                  ? "bg-slate-700 text-slate-300 italic border border-slate-600"
                  : "bg-slate-800 text-slate-100 border border-slate-700 rounded-tl-none"
            )}>
              {msg.role === MessageType.AI && (
                <div className="flex items-center gap-2 mb-1 text-xs text-aiops-accent/80 font-mono">
                  <Terminal size={12} />
                  <span>AIOps Architect</span>
                </div>
              )}
              <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
            </div>

            {/* Reasoning Accordion (Stub) */}
            {msg.thinking && (
               <div className="mt-1 text-xs text-slate-500 flex items-center gap-1 cursor-pointer hover:text-slate-300 transition-colors">
                  <Cpu size={12} />
                  <span>View Reasoning Chain</span>
               </div>
            )}

            {/* Action Proposal Card */}
            {msg.proposal && (
              <div className={clsx(
                "mt-2 w-full border rounded-lg p-3 bg-slate-900/80 backdrop-blur transition-all",
                msg.proposal.status === 'pending' ? "border-aiops-accent/50 shadow-[0_0_15px_rgba(56,189,248,0.15)]" :
                msg.proposal.status === 'approved' ? "border-green-500/50 opacity-75" : "border-red-500/50 opacity-50"
              )}>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {msg.proposal.type === 'scale' ? 'Auto-Scaling Proposal' : 'Remediation Proposal'}
                  </span>
                  <span className={clsx(
                    "text-[10px] px-2 py-0.5 rounded-full font-mono uppercase",
                    msg.proposal.status === 'pending' ? "bg-blue-500/20 text-blue-300" :
                    msg.proposal.status === 'approved' ? "bg-green-500/20 text-green-300" : "bg-red-500/20 text-red-300"
                  )}>
                    {msg.proposal.status}
                  </span>
                </div>
                <p className="text-sm font-medium mb-3">{msg.proposal.details}</p>
                
                {msg.proposal.status === 'pending' && (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleAction(msg.id, true)}
                      className="flex-1 bg-green-600 hover:bg-green-500 text-white py-1.5 rounded text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                    >
                      <Check size={14} /> Approve
                    </button>
                    <button 
                      onClick={() => handleAction(msg.id, false)}
                      className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200 py-1.5 rounded text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                    >
                      <X size={14} /> Deny
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {isThinking && (
          <div className="flex items-center gap-2 text-slate-500 text-xs animate-pulse">
            <Bot size={14} />
            <span>Analyzing infrastructure logs...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-900 border-t border-slate-700">
        <div className="relative flex items-center bg-slate-800 rounded-lg border border-slate-700 focus-within:border-aiops-accent transition-colors">
          <button className="p-2 text-slate-400 hover:text-white transition-colors">
            <Paperclip size={18} />
          </button>
          <button className="p-2 text-slate-400 hover:text-white transition-colors">
            <ImageIcon size={18} />
          </button>
          <input 
            type="text" 
            className="flex-1 bg-transparent text-sm p-3 text-white focus:outline-none placeholder-slate-500"
            placeholder="Ask AI to analyze logs or fix issues..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button className="p-2 text-slate-400 hover:text-aiops-accent transition-colors">
            <Mic size={18} />
          </button>
          <button 
            onClick={handleSend}
            className="p-2 m-1 bg-aiops-accent text-slate-900 rounded hover:bg-cyan-400 transition-colors"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
});

AIAssistant.displayName = 'AIAssistant';

export default AIAssistant;