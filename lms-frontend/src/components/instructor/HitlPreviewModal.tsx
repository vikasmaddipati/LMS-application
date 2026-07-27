"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, X, ShieldAlert, FileText, Send, Trash2 } from "lucide-react";

interface HitlPreviewModalProps {
  isOpen: boolean;
  actionTitle: string;
  actionDetails: string;
  onApprove: () => void;
  onReject: () => void;
}

export default function HitlPreviewModal({ isOpen, actionTitle, actionDetails, onApprove, onReject }: HitlPreviewModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 font-sans">
      <div className="bg-white dark:bg-gray-900 border border-amber-500/30 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden p-6 space-y-6">
        <div className="flex items-center gap-3 border-b border-gray-100 dark:border-gray-800 pb-4">
          <div className="p-3 bg-amber-500/10 rounded-2xl text-amber-500">
            <ShieldAlert size={24} />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white">Human-in-the-Loop Confirmation</h3>
            <p className="text-xs text-gray-500">AI Agent requires your approval before executing this action.</p>
          </div>
        </div>

        <div className="space-y-3 bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 text-xs">
          <div className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-[10px]">Action Preview</div>
          <h4 className="font-extrabold text-sm text-indigo-600 dark:text-indigo-400">{actionTitle}</h4>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">{actionDetails}</p>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={onReject}
            className="flex-1 py-3 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-bold text-xs rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
          >
            Reject Action
          </button>

          <button
            onClick={onApprove}
            className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs rounded-xl shadow-lg hover:from-emerald-500 hover:to-teal-500 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 size={16} /> Approve & Execute
          </button>
        </div>
      </div>
    </div>
  );
}
