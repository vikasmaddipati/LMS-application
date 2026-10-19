"use client";

import { useState, useEffect } from "react";

export function useActiveChild() {
  const [activeChildId, setActiveChildId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("lms_active_child_id");
      if (stored) {
        setActiveChildId(stored);
      }
    }

    const handleChildChanged = (e: any) => {
      const newChildId = e.detail?.id || (typeof window !== "undefined" ? localStorage.getItem("lms_active_child_id") : null);
      if (newChildId) {
        setActiveChildId(newChildId);
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === "lms_active_child_id" && e.newValue) {
        setActiveChildId(e.newValue);
      }
    };

    window.addEventListener("active-child-changed", handleChildChanged);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("active-child-changed", handleChildChanged);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return activeChildId;
}
