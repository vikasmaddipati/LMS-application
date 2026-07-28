"use client";

import React, { useState } from "react";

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
];

export default function UserAvatar({
  user,
  size = "md",
  className = "",
  showOnlineStatus = true,
}: UserAvatarProps) {
  const [imageError, setImageError] = useState(false);

  const getInitials = () => {
    if (!user) return "U";

    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.name) {
      const parts = user.name.trim().split(" ");
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
      }
      return user.name.substring(0, 2).toUpperCase();
    }
    if (user.firstName) {
      return user.firstName.substring(0, 2).toUpperCase();
    }
    if (user.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  const getDeterministicGradient = () => {
    const seed = user?.id || user?.email || user?.firstName || user?.name || "default";
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % GRADIENTS.length;
    return GRADIENTS[index];
  };

  const sizeClasses = {
    xs: "w-6 h-6 text-[10px]",
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
    xl: "w-16 h-16 text-xl",
  }[size];

  const rawAvatarUrl = user?.avatarUrl || user?.avatar;
  const avatarUrl = rawAvatarUrl 
    ? rawAvatarUrl.includes("?") 
      ? rawAvatarUrl 
      : `${rawAvatarUrl}?t=${encodeURIComponent(rawAvatarUrl)}`
    : null;

  return (
    <div className="relative inline-block shrink-0">
      {avatarUrl && !imageError ? (
        <img
          src={avatarUrl}
          alt={user?.firstName || user?.name || "User Avatar"}
          onError={() => setImageError(true)}
          className={`${sizeClasses} rounded-full object-cover border-2 border-white dark:border-gray-800 shadow-sm ${className}`}
        />
      ) : (
        <div
          className={`${sizeClasses} rounded-full bg-gradient-to-tr ${getDeterministicGradient()} flex items-center justify-center font-extrabold text-white tracking-wider shadow-sm border-2 border-white dark:border-gray-800 ${className}`}
        >
          {getInitials()}
        </div>
      )}

      {showOnlineStatus && (
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-gray-900 bg-emerald-500"></span>
      )}
    </div>
  );
}

