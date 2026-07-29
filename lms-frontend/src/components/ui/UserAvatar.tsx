"use client";

import React, { useState, useEffect } from "react";

export interface UserAvatarProps {
  user?: {
    id?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    name?: string | null;
    email?: string | null;
    avatarUrl?: string | null;
    avatar?: string | null;
  } | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  showOnlineStatus?: boolean;
}

const GRADIENTS = [
  "from-indigo-600 to-blue-600",
  "from-purple-600 to-pink-600",
  "from-emerald-600 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-rose-600 to-red-600",
  "from-cyan-600 to-blue-700",
  "from-violet-600 to-purple-800",
  "from-fuchsia-600 to-pink-700",
];

export default function UserAvatar({
  user,
  size = "md",
  className = "",
  showOnlineStatus = true,
}: UserAvatarProps) {
  const [mounted, setMounted] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentUser = mounted ? user : null;

  const getInitials = (): string => {
    if (!currentUser) return "U";

    const fName = (currentUser.firstName || "").trim();
    const lName = (currentUser.lastName || "").trim();

    if (fName && lName) {
      return `${fName[0]}${lName[0]}`.toUpperCase();
    }

    if (currentUser.name) {
      const parts = currentUser.name.trim().split(/\s+/);
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
      }
      if (parts[0]) {
        return parts[0].substring(0, 2).toUpperCase();
      }
    }

    if (fName) {
      return fName.length >= 2 ? fName.substring(0, 2).toUpperCase() : fName[0].toUpperCase();
    }

    if (currentUser.email) {
      const emailPrefix = currentUser.email.split("@")[0] || "";
      const emailParts = emailPrefix.split(/[\._\-]/);
      if (emailParts.length >= 2 && emailParts[0] && emailParts[1]) {
        return `${emailParts[0][0]}${emailParts[1][0]}`.toUpperCase();
      }
      return emailPrefix.length >= 2 ? emailPrefix.substring(0, 2).toUpperCase() : emailPrefix[0].toUpperCase();
    }

    return "U";
  };

  const getDeterministicGradient = () => {
    const seed = currentUser?.id || currentUser?.email || currentUser?.firstName || currentUser?.name || "default-user";
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % GRADIENTS.length;
    return GRADIENTS[index];
  };

  const sizeClasses = {
    xs: "w-6 h-6 text-[10px]",
    sm: "w-8 h-8 text-xs font-bold",
    md: "w-10 h-10 text-sm font-extrabold",
    lg: "w-12 h-12 text-base font-extrabold",
    xl: "w-16 h-16 text-xl font-black",
  }[size];

  const rawAvatarUrl = currentUser?.avatarUrl || currentUser?.avatar;
  const avatarUrl = rawAvatarUrl && typeof rawAvatarUrl === "string" && rawAvatarUrl.trim().length > 0
    ? rawAvatarUrl
    : null;

  return (
    <div className="relative inline-block shrink-0 group select-none">
      {avatarUrl && !imageError ? (
        <img
          src={avatarUrl}
          alt={currentUser?.firstName || currentUser?.name || "User Avatar"}
          onError={() => setImageError(true)}
          className={`${sizeClasses} rounded-full object-cover border-2 border-white dark:border-gray-800 shadow-sm ${className}`}
        />
      ) : (
        <div
          className={`${sizeClasses} rounded-full bg-gradient-to-tr ${getDeterministicGradient()} flex items-center justify-center font-black text-white tracking-wider shadow-sm border-2 border-white dark:border-gray-800 transition-transform group-hover:scale-105 ${className}`}
        >
          {getInitials()}
        </div>
      )}

      {showOnlineStatus && (
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-gray-900 bg-emerald-500 ring-2 ring-emerald-500/20"></span>
      )}
    </div>
  );
}
