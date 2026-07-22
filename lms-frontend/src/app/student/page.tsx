import React from "react";
import WelcomeHeader from "@/components/student/dashboard/WelcomeHeader";
import SummaryStats from "@/components/student/dashboard/SummaryStats";
import ContinueLearning from "@/components/student/dashboard/ContinueLearning";
import AgendaWidget from "@/components/student/dashboard/AgendaWidget";
import DeadlinesWidget from "@/components/student/dashboard/DeadlinesWidget";
import AiAssistantWidget from "@/components/student/dashboard/AiAssistantWidget";
import LiveClassWidget from "@/components/student/dashboard/LiveClassWidget";

export default function StudentDashboard() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* 1. Welcome & High-level KPIs */}
      <WelcomeHeader />
      <SummaryStats />

      {/* 2. Urgent / Active Focus */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <LiveClassWidget />
          <ContinueLearning />
        </div>
        <div className="lg:col-span-1 h-full">
          <AiAssistantWidget />
        </div>
      </div>

      {/* 3. Planning & Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <AgendaWidget />
        <DeadlinesWidget />
      </div>
    </div>
  );
}
