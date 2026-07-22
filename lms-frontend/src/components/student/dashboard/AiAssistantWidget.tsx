import React from "react";
import { Sparkles, ArrowRight, BrainCircuit } from "lucide-react";

export default function AiAssistantWidget() {
  return (
    <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900 rounded-xl shadow-lg border border-indigo-700 p-6 flex flex-col relative overflow-hidden text-white h-full">
      <div className="absolute top-0 right-0 p-4 opacity-20">
        <BrainCircuit size={100} />
      </div>
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <div className="bg-indigo-500/30 p-2 rounded-lg">
            <Sparkles size={20} className="text-indigo-300" />
          </div>
          <h3 className="text-lg font-bold">AI Learning Assistant</h3>
        </div>

        <p className="text-indigo-200 text-sm mb-6 leading-relaxed">
          Based on your recent quiz performance, you seem to be struggling with <strong className="text-white">React Server Components</strong>. I've prepared a 15-minute tailored revision module for you.
        </p>

        <div className="space-y-3 mt-auto">
          <button className="w-full bg-white text-indigo-900 py-2.5 rounded-lg text-sm font-bold shadow-sm hover:bg-indigo-50 transition-colors flex justify-between items-center px-4">
            Start Revision <ArrowRight size={16} />
          </button>
          <button className="w-full bg-indigo-800/50 border border-indigo-700 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-800 transition-colors">
            Ask a Question
          </button>
        </div>
      </div>
    </div>
  );
}
