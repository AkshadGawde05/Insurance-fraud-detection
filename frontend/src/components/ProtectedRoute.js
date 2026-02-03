"use client";

import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { hasPageAccess } from "../utils/rolePermissions";

/**
 * ProtectedRoute Component
 * Wraps pages to ensure user has proper role-based access
 * Redirects to dashboard if access is denied
 */
export default function ProtectedRoute({
  children,
  requiredPermission = null,
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && user) {
      // Check if user has access to current page based on role
      if (user.role && !hasPageAccess(user.role, pathname)) {
        console.warn(`Access denied to ${pathname} for role ${user.role}`);
        router.push("/dashboard");
      }
    }
  }, [user, loading, pathname, router]);

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If user has access or role check is not applicable, render children
  return <>{children}</>;
}
