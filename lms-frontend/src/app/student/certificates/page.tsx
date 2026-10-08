"use client";
import React, { useState } from "react";
import { Award, ShieldCheck, Download, Share2, CheckCircle2 } from "lucide-react";
import { FaLinkedin } from "react-icons/fa6";
import api from "@/lib/api";
import BackButton from "@/components/ui/BackButton";

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('certificates');

  React.useEffect(() => {
    const fetchCerts = async () => {
      try {
        const res = await api.get('/certificate/my-certificates');
        setCertificates(res.data);
      } catch (e) {
        console.error("Error fetching certificates", e);
      } finally {
        setLoading(false);
      }
    };
    fetchCerts();
  }, []);

  const badges = [
    { id: 1, title: "7-Day Streak", description: "Learned for 7 consecutive days", icon: "🔥", color: "from-orange-400 to-red-500" },
    { id: 2, title: "React Master", description: "Completed all React assessments with >90%", icon: "⚛️", color: "from-cyan-400 to-blue-500" },
    { id: 3, title: "Top 1%", description: "Ranked in the top 1% of your cohort", icon: "👑", color: "from-yellow-400 to-amber-600" },
    { id: 4, title: "Community Helper", description: "Received 50 upvotes in discussions", icon: "🤝", color: "from-green-400 to-emerald-600" },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <BackButton label="Back to Dashboard" fallbackUrl="/student" />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Achievements</h1>
          <p className="text-gray-500">View your earned certificates and gamification badges.</p>
        </div>
      </div>

      <div className="flex space-x-8 border-b border-gray-200 dark:border-gray-700">
        {['Certificates', 'Badges'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab.toLowerCase())}
            className={`py-4 text-sm font-bold border-b-2 transition-colors ${
              activeTab === tab.toLowerCase() ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'certificates' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {certificates.map((cert) => (
            <div key={cert.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden flex flex-col hover:border-primary-300 transition-colors">
              {/* Certificate Mock Visual */}
              <div className="h-48 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                {/* Decorative elements */}
                <div className="absolute top-0 left-0 w-32 h-32 bg-primary-500/10 rounded-br-full"></div>
                <div className="absolute bottom-0 right-0 w-32 h-32 bg-blue-500/10 rounded-tl-full"></div>
                
                <Award size={48} className="text-primary-600 mb-4 z-10" />
                <h3 className="text-xl font-serif font-bold text-gray-900 dark:text-white z-10 leading-tight">Certificate of Completion</h3>
                <p className="text-sm font-medium text-gray-500 mt-2 z-10">{cert.title}</p>
              </div>

              {/* Details & Actions */}
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900 dark:text-white text-lg mb-1">{cert.title}</h4>
                  <p className="text-sm text-gray-500 mb-4">Issued by {cert.issuer}</p>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Date Earned:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{cert.date}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Credential ID:</span>
                      <span className="font-mono font-medium text-gray-900 dark:text-white">{cert.credentialId}</span>
                    </div>
                    {cert.verified && (
                      <div className="flex items-center gap-1.5 text-sm text-green-600 font-bold mt-2">
                        <ShieldCheck size={16} /> Verified Credential
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100 dark:border-gray-700/50">
                  <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition-colors">
                    <FaLinkedin size={18} /> Add to Profile
                  </button>
                  <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 text-sm font-bold rounded-lg transition-colors">
                    <Download size={18} /> PDF
                  </button>
                  <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 text-sm font-bold rounded-lg transition-colors">
                    <Share2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {badges.map((badge) => (
            <div key={badge.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 text-center hover:-translate-y-1 transition-transform shadow-sm">
              <div className={`w-20 h-20 mx-auto rounded-full bg-gradient-to-br ${badge.color} flex items-center justify-center text-4xl shadow-inner mb-4`}>
                {badge.icon}
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">{badge.title}</h3>
              <p className="text-xs text-gray-500 font-medium leading-relaxed">{badge.description}</p>
            </div>
          ))}
          
          {/* Locked Badge Mock */}
          <div className="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 border-dashed rounded-2xl p-6 text-center opacity-60">
            <div className="w-20 h-20 mx-auto rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-3xl mb-4 grayscale">
              🎓
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white mb-2">Graduate</h3>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">Complete all courses in your current path</p>
          </div>
        </div>
      )}
    </div>
  );
}
