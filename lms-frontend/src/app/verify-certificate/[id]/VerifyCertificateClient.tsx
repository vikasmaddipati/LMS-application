"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, XCircle, Download } from "lucide-react";
import { api } from "@/lib/api"; // Ensure you have an api client

export default function VerifyCertificatePage() {
  const params = useParams();
  const certificateNo = params.id as string;
  const [cert, setCert] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!certificateNo) return;
    const verify = async () => {
      try {
        const res = await api.get(`/certificate/verify/${certificateNo}`);
        setCert(res.data);
      } catch (e) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [certificateNo]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Verifying...</div>;
  }

  if (error || !cert) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full text-center">
          <XCircle size={64} className="text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Invalid Certificate</h1>
          <p className="text-gray-500">
            The certificate number <strong>{certificateNo}</strong> could not be verified or does not exist.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-2xl w-full text-center">
        <CheckCircle2 size={64} className="text-green-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Verified Credential</h1>
        <p className="text-gray-500 mb-6">This certificate is valid and issued by LMS Enterprise Academy.</p>

        <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mb-6 text-left space-y-4">
          <div>
            <span className="text-gray-500 text-sm block">Recipient</span>
            <span className="font-bold text-gray-900 text-lg">{cert.studentName}</span>
          </div>
          <div>
            <span className="text-gray-500 text-sm block">Course</span>
            <span className="font-bold text-gray-900 text-lg">{cert.courseName}</span>
          </div>
          <div className="flex justify-between">
            <div>
              <span className="text-gray-500 text-sm block">Issue Date</span>
              <span className="font-medium text-gray-900">{new Date(cert.issuedAt).toLocaleDateString()}</span>
            </div>
            <div>
              <span className="text-gray-500 text-sm block">Certificate No</span>
              <span className="font-mono text-gray-900">{cert.certificateNo}</span>
            </div>
          </div>
        </div>

        <button 
          onClick={() => window.open(`http://localhost:3000/api/certificate/download/${certificateNo}`)}
          className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 mx-auto w-full max-w-xs transition-colors"
        >
          <Download size={20} /> Download PDF
        </button>
      </div>
    </div>
  );
}
