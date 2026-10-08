"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  label?: string;
  fallbackUrl?: string;
  href?: string;
  className?: string;
}

export default function BackButton({
  label = "Back",
  fallbackUrl,
  href,
  className = "",
}: BackButtonProps) {
  let router: any = null;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    router = useRouter();
  } catch {
    router = null;
  }

  const targetFallback = href || fallbackUrl || "/student";

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      if (router && typeof router.back === "function") {
        router.back();
      } else {
        window.history.back();
      }
    } else {
      if (router && typeof router.push === "function") {
        router.push(targetFallback);
      } else if (typeof window !== "undefined") {
        window.location.href = targetFallback;
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm ${className}`}
      aria-label={label}
    >
      <ArrowLeft size={14} className="text-gray-500 dark:text-gray-400" />
      <span>{label}</span>
    </button>
  );
}
