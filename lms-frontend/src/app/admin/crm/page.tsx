"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Search, Plus, Filter, MoreHorizontal, MessageCircle, Phone, Mail } from "lucide-react";

type LeadStage = "NEW" | "CONTACTED" | "DEMO_SCHEDULED" | "CONVERTED" | "LOST";

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  stage: LeadStage;
  courseInterest: string;
  date: string;
}

export default function CRMKanbanPage() {
  const [leads, setLeads] = useState<Lead[]>([
    { id: "1", name: "John Doe", email: "john@example.com", phone: "+1234567890", source: "ABANDONED_CHECKOUT", stage: "NEW", courseInterest: "React Masterclass", date: "2 hrs ago" },
    { id: "2", name: "Sarah Smith", email: "sarah@example.com", phone: "+1987654321", source: "LANDING_PAGE", stage: "NEW", courseInterest: "System Design", date: "5 hrs ago" },
    { id: "3", name: "Mike Johnson", email: "mike@example.com", phone: "+1122334455", source: "MANUAL", stage: "CONTACTED", courseInterest: "Fullstack Bootcamp", date: "1 day ago" },
    { id: "4", name: "Emma Wilson", email: "emma@example.com", phone: "+1555666777", source: "ABANDONED_CHECKOUT", stage: "DEMO_SCHEDULED", courseInterest: "React Masterclass", date: "2 days ago" },
  ]);

  const stages: { id: LeadStage; title: string; color: string }[] = [
    { id: "NEW", title: "New Leads", color: "bg-blue-500" },
    { id: "CONTACTED", title: "Contacted", color: "bg-yellow-500" },
    { id: "DEMO_SCHEDULED", title: "Demo Scheduled", color: "bg-purple-500" },
    { id: "CONVERTED", title: "Converted (Won)", color: "bg-green-500" },
    { id: "LOST", title: "Lost", color: "bg-red-500" },
  ];

  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    e.dataTransfer.setData("leadId", leadId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, newStage: LeadStage) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData("leadId");
    
    setLeads(prevLeads => 
      prevLeads.map(lead => 
        lead.id === leadId ? { ...lead, stage: newStage } : lead
      )
    );
    
    // Here we would typically fire an API call to CrmService.updateLeadStage()
  };

  return (
    <div className="p-6 h-[calc(100vh-4rem)] flex flex-col">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sales Pipeline & CRM</h1>
          <p className="text-gray-500 text-sm mt-1">Manage leads, track conversions, and monitor abandoned checkouts.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search leads..." 
              className="pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
          <button className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300">
            <Filter size={18} />
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors shadow-sm">
            <Plus size={18} />
            Add Lead
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 flex gap-6 overflow-x-auto pb-4">
        {stages.map(stage => (
          <div 
            key={stage.id} 
            className="flex-shrink-0 w-80 flex flex-col bg-gray-50 dark:bg-gray-900/50 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, stage.id)}
          >
            {/* Column Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${stage.color}`}></div>
                <h3 className="font-semibold text-gray-700 dark:text-gray-200">{stage.title}</h3>
                <span className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs px-2 py-0.5 rounded-full font-medium">
                  {leads.filter(l => l.stage === stage.id).length}
                </span>
              </div>
              <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <MoreHorizontal size={16} />
              </button>
            </div>

            {/* Leads Container */}
            <div className="flex-1 p-3 space-y-3 overflow-y-auto">
              {leads.filter(l => l.stage === stage.id).map(lead => (
                <motion.div
                  layoutId={lead.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e as any, lead.id)}
                  key={lead.id}
                  className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white text-sm">{lead.name}</h4>
                    {lead.source === 'ABANDONED_CHECKOUT' && (
                      <span className="bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">
                        Cart Drop
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mb-3 truncate font-medium text-indigo-600 dark:text-indigo-400">
                    {lead.courseInterest}
                  </p>
                  
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50 dark:border-gray-700/50">
                    <div className="flex gap-2">
                      <button className="w-7 h-7 rounded bg-gray-50 dark:bg-gray-700 flex items-center justify-center text-gray-500 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors tooltip-trigger">
                        <MessageCircle size={14} />
                      </button>
                      <button className="w-7 h-7 rounded bg-gray-50 dark:bg-gray-700 flex items-center justify-center text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                        <Phone size={14} />
                      </button>
                      <button className="w-7 h-7 rounded bg-gray-50 dark:bg-gray-700 flex items-center justify-center text-gray-500 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors">
                        <Mail size={14} />
                      </button>
                    </div>
                    <span className="text-[11px] text-gray-400 font-medium">{lead.date}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
