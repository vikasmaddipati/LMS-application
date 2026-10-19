"use client";

import React, { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth, getRolePrefix } from "@/context/AuthContext";

interface RoleGuardProps {
  allowedRoles: string[];
  fallbackPath?: string;
  children: React.ReactNode;
}

export default function RoleGuard({ allowedRoles, fallbackPath, children }: RoleGuardProps) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  // Prevent multiple redirects from firing during the same mount cycle
  const hasRedirected = useRef(false);

  useEffect(() => {
    // Reset the redirect guard when user or loading state changes meaningfully
    // but only if loading just started (i.e., a reload is in progress)
    if (isLoading) {
      hasRedirected.current = false;
      return;
    }

    // Already redirected during this evaluation cycle — don't fire again
    if (hasRedirected.current) return;

    if (!user) {
      if (typeof window !== "undefined") {
        hasRedirected.current = true;
        if (pathname?.startsWith("/super-admin")) {
          router.replace("/super-admin/login");
        } else {
          router.replace("/login");
        }
      }
      return;
    }

    const currentRole = (user.role || "").toUpperCase();
    const isAllowed = allowedRoles.some((r) => r.toUpperCase() === currentRole);

    if (!isAllowed) {
      const targetPrefix = getRolePrefix(currentRole);

      if (!targetPrefix) {
        hasRedirected.current = true;
        logout("/login");
        return;
      }

      // Check if the user is ALREADY on a path that belongs to their role.
      // This prevents the scenario where an instructor on /instructor/... gets
      // bounced to /student or vice-versa due to a transient state during reload.
      const currentPathPrefix = pathname?.split("/")[1] || "";
      if (currentPathPrefix === targetPrefix) {
        // User is already on the correct domain for their role — don't redirect.
        return;
      }

      hasRedirected.current = true;
      const destination = fallbackPath || (targetPrefix === "partner" ? "/partner/dashboard" : `/${targetPrefix}`);
      router.replace(destination);
    }
  }, [user, isLoading, allowedRoles, fallbackPath, router, pathname]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] w-full items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <p className="text-sm text-gray-500 dark:text-gray-400">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const currentRole = (user.role || "").toUpperCase();
  const isAllowed = allowedRoles.some((r) => r.toUpperCase() === currentRole);

  if (!isAllowed) {
    // Check pathname here too — if user is on the correct path for their role,
    // render children to avoid a flash of the "Redirecting..." spinner
    const targetPrefix = getRolePrefix(currentRole);
    const currentPathPrefix = pathname?.split("/")[1] || "";
    if (targetPrefix && currentPathPrefix === targetPrefix) {
      return <>{children}</>;
    }

    return (
      <div className="flex min-h-[50vh] w-full items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <p className="text-sm text-gray-500 dark:text-gray-400">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
