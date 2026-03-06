/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  Server, 
  Shield, 
  Terminal, 
  Plus, 
  Search, 
  Settings, 
  Cpu, 
  Globe, 
  MessageSquare, 
  Send,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  LayoutDashboard,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { MOCK_RUNNERS, RUNNER_DOCS_CONTEXT } from './constants';
import { Runner, ChatMessage } from './types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'docs' | 'setup'>('dashboard');
  const [runners, setRunners] = useState<Runner[]>(MOCK_RUNNERS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hello! I am your RunnerOps Assistant. Ask me anything about setting up or managing self-hosted runners.' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMsg = inputMessage;
    setInputMessage('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsTyping(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: 'user', parts: [{ text: `Context: ${RUNNER_DOCS_CONTEXT}\n\nQuestion: ${userMsg}` }] }
        ],
        config: {
          systemInstruction: "You are an expert on GitHub Actions Self-Hosted Runners. Use the provided context to answer questions accurately and concisely. If the information is not in the context, use your general knowledge but prioritize the context."
        }
      });

      const text = response.text || "I'm sorry, I couldn't generate a response.";
      setChatMessages(prev => [...prev, { role: 'assistant', content: text }]);
    } catch (error) {
      console.error("AI Error:", error);
      setChatMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error. Please check your API key." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 border-r border-[#141414] flex flex-col z-20 bg-[#E4E3E0]">
        <div className="p-6 border-bottom border-[#141414]">
          <div className="flex items-center gap-2 mb-1">
            <Terminal size={20} />
            <span className="font-mono font-bold tracking-tighter text-xl italic">RUNNER_OPS</span>
          </div>
          <p className="text-[10px] uppercase tracking-widest opacity-50 font-mono">v2.4.0-stable</p>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <SidebarItem 
            icon={<LayoutDashboard size={18} />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={<BookOpen size={18} />} 
            label="Documentation" 
            active={activeTab === 'docs'} 
            onClick={() => setActiveTab('docs')} 
          />
          <SidebarItem 
            icon={<Plus size={18} />} 
            label="Add Runner" 
            active={activeTab === 'setup'} 
            onClick={() => setActiveTab('setup')} 
          />
        </nav>

        <div className="p-6 border-t border-[#141414]">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-[#141414] flex items-center justify-center text-[#E4E3E0]">
              <Globe size={16} />
            </div>
            <div>
              <p className="text-xs font-bold">Global Fleet</p>
              <p className="text-[10px] opacity-50">4 Runners Active</p>
            </div>
          </div>
          <button className="w-full py-2 border border-[#141414] text-[10px] uppercase tracking-widest hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors font-mono">
            System Settings
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="ml-64 p-8 min-h-screen">
        <header className="flex justify-between items-end mb-12 border-b border-[#141414] pb-6">
          <div>
            <h1 className="text-5xl font-serif italic tracking-tight mb-2">
              {activeTab === 'dashboard' && 'Fleet Overview'}
              {activeTab === 'docs' && 'Knowledge Base'}
              {activeTab === 'setup' && 'Provisioning'}
            </h1>
            <p className="text-sm opacity-60 font-mono">
              {activeTab === 'dashboard' && 'Real-time monitoring of self-hosted execution nodes.'}
              {activeTab === 'docs' && 'Technical specifications and security protocols.'}
              {activeTab === 'setup' && 'Deploy new infrastructure to your Actions pool.'}
            </p>
          </div>
          <div className="flex gap-4 font-mono text-[10px] uppercase tracking-widest">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Network: Stable</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={12} />
              <span>Last Sync: {new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-4 gap-4 mb-8">
                <StatCard label="Total Runners" value="04" icon={<Server size={16} />} />
                <StatCard label="Active Jobs" value="01" icon={<Activity size={16} />} />
                <StatCard label="Uptime" value="99.9%" icon={<Globe size={16} />} />
                <StatCard label="Security Alerts" value="00" icon={<Shield size={16} />} />
              </div>

              <div className="border border-[#141414]">
                <div className="grid grid-cols-[40px_1.5fr_1fr_1fr_1fr] p-4 border-b border-[#141414] bg-[#141414] text-[#E4E3E0] text-[10px] uppercase tracking-widest font-mono">
                  <span></span>
                  <span>Runner Name</span>
                  <span>Status</span>
                  <span>Labels</span>
                  <span>Last Active</span>
                </div>
                {runners.map((runner) => (
                  <div key={runner.id} className="grid grid-cols-[40px_1.5fr_1fr_1fr_1fr] p-4 border-b border-[#141414] hover:bg-[#141414] hover:text-[#E4E3E0] transition-all group cursor-pointer items-center">
                    <div className="flex justify-center">
                      {runner.status === 'online' && <CheckCircle2 size={14} className="text-emerald-500" />}
                      {runner.status === 'busy' && <Activity size={14} className="text-amber-500" />}
                      {runner.status === 'offline' && <XCircle size={14} className="text-rose-500" />}
                    </div>
                    <div className="font-mono text-sm font-bold flex items-center gap-2">
                      {runner.name}
                      <span className="text-[10px] opacity-40 font-normal">v{runner.version}</span>
                    </div>
                    <div className="text-[10px] uppercase tracking-widest font-mono">
                      <span className={`px-2 py-0.5 border ${
                        runner.status === 'online' ? 'border-emerald-500/30 text-emerald-600 group-hover:text-emerald-400' :
                        runner.status === 'busy' ? 'border-amber-500/30 text-amber-600 group-hover:text-amber-400' :
                        'border-rose-500/30 text-rose-600 group-hover:text-rose-400'
                      }`}>
                        {runner.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {runner.labels.slice(0, 2).map(label => (
                        <span key={label} className="text-[9px] border border-[#141414]/20 group-hover:border-[#E4E3E0]/30 px-1.5 py-0.5 font-mono opacity-60 group-hover:opacity-100">
                          {label}
                        </span>
                      ))}
                      {runner.labels.length > 2 && <span className="text-[9px] opacity-40">+{runner.labels.length - 2}</span>}
                    </div>
                    <div className="font-mono text-[10px] opacity-60 group-hover:opacity-100">
                      {runner.lastActive}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'docs' && (
            <motion.div
              key="docs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-[1fr_350px] gap-8"
            >
              <div className="space-y-8">
                <section className="p-8 border border-[#141414] bg-white/50">
                  <h2 className="text-3xl font-serif italic mb-6">Security Protocol: Public Repositories</h2>
                  <div className="flex gap-4 items-start p-4 bg-rose-50 border border-rose-200 mb-6">
                    <AlertCircle className="text-rose-600 shrink-0" size={24} />
                    <div>
                      <p className="text-sm font-bold text-rose-900 mb-1">Critical Security Warning</p>
                      <p className="text-xs text-rose-800 leading-relaxed">
                        We recommend that you do not use self-hosted runners with public repositories. 
                        Forks of your public repository can potentially run dangerous code on your 
                        self-hosted runner machine by creating a pull request that executes the code in a workflow.
                      </p>
                    </div>
                  </div>
                  <div className="prose prose-sm max-w-none font-sans text-[#141414]/80 leading-relaxed">
                    <p className="mb-4">
                      Self-hosted runners offer unparalleled control over your CI/CD environment, but they shift 
                      the responsibility of security and maintenance to your team. Unlike GitHub-hosted runners, 
                      these machines do not automatically reset to a clean state after every job.
                    </p>
                    <h3 className="font-mono text-xs uppercase tracking-widest font-bold mb-2 text-[#141414]">Key Advantages</h3>
                    <ul className="list-disc pl-5 space-y-2 mb-6">
                      <li>Hardware Customization (GPU, high RAM, specific CPU architectures)</li>
                      <li>Local Network Access (Internal databases, private registries)</li>
                      <li>Cost Efficiency (Utilize existing on-prem or cloud reserved instances)</li>
                      <li>Persistent Storage (Cache large build artifacts locally)</li>
                    </ul>
                  </div>
                </section>

                <div className="grid grid-cols-2 gap-6">
                  <DocCard 
                    title="Runner Groups" 
                    description="Organize runners into logical pools to restrict access to specific workflows or organizations."
                  />
                  <DocCard 
                    title="Auto-scaling" 
                    description="Implement ephemeral runners that spin up on demand using the Actions API and webhooks."
                  />
                </div>
              </div>

              {/* AI Assistant Sidebar */}
              <div className="border border-[#141414] flex flex-col h-[600px] bg-white">
                <div className="p-4 border-b border-[#141414] bg-[#141414] text-[#E4E3E0] flex items-center gap-2">
                  <MessageSquare size={16} />
                  <span className="font-mono text-[10px] uppercase tracking-widest">Runner Assistant</span>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-sm">
                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] p-3 border ${
                        msg.role === 'user' 
                          ? 'bg-[#141414] text-[#E4E3E0] border-[#141414]' 
                          : 'bg-[#E4E3E0]/30 border-[#141414]/10 text-[#141414]'
                      }`}>
                        <p className="leading-relaxed text-xs">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-[#E4E3E0]/30 border border-[#141414]/10 p-3">
                        <div className="flex gap-1">
                          <span className="w-1 h-1 bg-[#141414] rounded-full animate-bounce"></span>
                          <span className="w-1 h-1 bg-[#141414] rounded-full animate-bounce [animation-delay:0.2s]"></span>
                          <span className="w-1 h-1 bg-[#141414] rounded-full animate-bounce [animation-delay:0.4s]"></span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
                <form onSubmit={handleSendMessage} className="p-4 border-t border-[#141414] flex gap-2">
                  <input 
                    type="text" 
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Ask about runners..."
                    className="flex-1 bg-transparent border-b border-[#141414] py-1 text-xs focus:outline-none font-mono"
                  />
                  <button type="submit" className="p-2 hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors">
                    <Send size={14} />
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {activeTab === 'setup' && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-2xl mx-auto"
            >
              <div className="border border-[#141414] p-8 bg-white">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 border border-[#141414] flex items-center justify-center">
                    <Plus size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-serif italic">New Runner Provisioning</h2>
                    <p className="text-xs font-mono opacity-50">Follow the steps to register a new node.</p>
                  </div>
                </div>

                <div className="space-y-8">
                  <SetupStep 
                    number="01" 
                    title="Select Platform" 
                    description="Choose the operating system for your runner machine."
                  >
                    <div className="grid grid-cols-3 gap-3 mt-4">
                      <PlatformButton icon={<Terminal size={14} />} label="Linux" active />
                      <PlatformButton icon={<Globe size={14} />} label="macOS" />
                      <PlatformButton icon={<Settings size={14} />} label="Windows" />
                    </div>
                  </SetupStep>

                  <SetupStep 
                    number="02" 
                    title="Download & Extract" 
                    description="Run these commands on your target machine."
                  >
                    <div className="bg-[#141414] text-[#E4E3E0] p-4 mt-4 font-mono text-[11px] leading-relaxed">
                      <p className="opacity-50"># Create a folder</p>
                      <p className="mb-2">$ mkdir actions-runner && cd actions-runner</p>
                      <p className="opacity-50"># Download the latest runner package</p>
                      <p className="mb-2">$ curl -o actions-runner-linux-x64-2.304.0.tar.gz -L https://github.com/actions/runner/releases/download/v2.304.0/actions-runner-linux-x64-2.304.0.tar.gz</p>
                      <p className="opacity-50"># Extract the installer</p>
                      <p>$ tar xzf ./actions-runner-linux-x64-2.304.0.tar.gz</p>
                    </div>
                  </SetupStep>

                  <SetupStep 
                    number="03" 
                    title="Configure" 
                    description="Initialize the runner with your repository token."
                  >
                    <div className="bg-[#141414] text-[#E4E3E0] p-4 mt-4 font-mono text-[11px] leading-relaxed">
                      <p className="opacity-50"># Create the runner and start the configuration experience</p>
                      <p>$ ./config.sh --url https://github.com/org/repo --token A7B2C3D4E5F6G7H8I9J0</p>
                    </div>
                  </SetupStep>
                </div>

                <div className="mt-12 flex justify-end">
                  <button className="px-8 py-3 bg-[#141414] text-[#E4E3E0] font-mono text-xs uppercase tracking-widest hover:opacity-90 transition-opacity flex items-center gap-2">
                    Complete Setup <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all duration-200 group ${
        active 
          ? 'bg-[#141414] text-[#E4E3E0]' 
          : 'hover:bg-[#141414]/5 text-[#141414]/70 hover:text-[#141414]'
      }`}
    >
      <span className={`${active ? 'text-[#E4E3E0]' : 'text-[#141414]/40 group-hover:text-[#141414]'}`}>
        {icon}
      </span>
      <span className="font-mono text-[10px] uppercase tracking-widest font-bold">{label}</span>
      {active && <motion.div layoutId="active-pill" className="ml-auto w-1 h-4 bg-[#E4E3E0]" />}
    </button>
  );
}

function StatCard({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="p-6 border border-[#141414] bg-white group hover:bg-[#141414] transition-colors duration-300">
      <div className="flex justify-between items-start mb-4">
        <span className="text-[10px] uppercase tracking-widest font-mono opacity-50 group-hover:opacity-100 group-hover:text-[#E4E3E0]">{label}</span>
        <span className="opacity-30 group-hover:text-[#E4E3E0]">{icon}</span>
      </div>
      <div className="text-4xl font-serif italic group-hover:text-[#E4E3E0]">{value}</div>
    </div>
  );
}

function DocCard({ title, description }: { title: string, description: string }) {
  return (
    <div className="p-6 border border-[#141414] bg-white hover:shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] transition-all cursor-pointer">
      <h3 className="font-serif italic text-xl mb-2">{title}</h3>
      <p className="text-xs text-[#141414]/60 leading-relaxed">{description}</p>
      <div className="mt-4 flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest font-bold">
        Read More <ChevronRight size={12} />
      </div>
    </div>
  );
}

function SetupStep({ number, title, description, children }: { number: string, title: string, description: string, children?: React.ReactNode }) {
  return (
    <div className="relative pl-12 border-l border-[#141414]/10">
      <div className="absolute left-[-1px] top-0 w-[1px] h-full bg-[#141414]/10" />
      <div className="absolute left-[-12px] top-0 w-6 h-6 bg-[#141414] text-[#E4E3E0] flex items-center justify-center text-[10px] font-mono font-bold">
        {number}
      </div>
      <h3 className="text-sm font-bold mb-1">{title}</h3>
      <p className="text-xs opacity-60 mb-4">{description}</p>
      {children}
    </div>
  );
}

function PlatformButton({ icon, label, active }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button className={`flex items-center justify-center gap-2 py-2 border font-mono text-[10px] uppercase tracking-widest transition-all ${
      active 
        ? 'bg-[#141414] text-[#E4E3E0] border-[#141414]' 
        : 'border-[#141414]/20 hover:border-[#141414]'
    }`}>
      {icon} {label}
    </button>
  );
}
