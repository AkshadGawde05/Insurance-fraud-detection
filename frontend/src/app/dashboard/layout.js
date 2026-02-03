"use client";

import { useAuth } from "../../context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { filterMenuByRole } from "../../utils/rolePermissions";

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedMenus, setExpandedMenus] = useState({
    staffManagement: false,
    policy: false,
  });

  // Handle responsive sidebar behavior
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    // Set initial state
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Close sidebar on mobile when navigating
  useEffect(() => {
    const closeSidebarOnMobile = () => {
      if (window.innerWidth <= 768) {
        setSidebarOpen(false);
      }
    };

    closeSidebarOnMobile();
  }, [pathname]);

  const toggleMenu = (menu) => {
    setExpandedMenus((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }));
  };

  const allMenuItems = [
    { name: "Home", icon: "🏠", path: "/dashboard", exact: true },
    { name: "Dashboard", icon: "📊", path: "/dashboard", exact: true },
    {
      name: "Staff Management",
      icon: "👥",
      expandable: true,
      key: "staffManagement",
      submenu: [
        { name: "Users", path: "/staff-management/users" },
        { name: "Add Staff", path: "agement/add" },
      ],
    },
    { name: "Business Management", section: true },
    { name: "Claim", icon: "✓", path: "/dashboard/claims" },
    { name: "GST Management", icon: "$", path: "/dashboard/gst" },
    { name: "Note", icon: "📝", path: "/dashboard/notes" },
    { name: "System Setup", section: true },
    {
      name: "Policy",
      icon: "🛡️",
      expandable: true,
      key: "policy",
      submenu: [
        { name: "View Policies", path: "/dashboard/policies" },
        { name: "Add Policy", path: "/dashboard/policies/add" },
      ],
    },
    { name: "Policy For", icon: "📋", path: "/dashboard/policy-for" },
    { name: "Document Type", icon: "📄", path: "/dashboard/document-type" },
    { name: "Tax", icon: "⚓", path: "/dashboard/tax" },
  ];

  // Filter menu items based on user role
  const menuItems = useMemo(() => {
    if (!user?.role) return allMenuItems;
    return filterMenuByRole(allMenuItems, user.role);
  }, [user, allMenuItems]);

  return (
    <div className="flex h-screen bg-gray-50 relative overflow-hidden">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[999] md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:relative w-[260px] md:w-[260px] h-full bg-gradient-to-b from-primary-950 to-[#0d1a3d] text-white flex flex-col transition-transform duration-300 shadow-xl z-[1000] overflow-y-auto scrollbar-hide ${!sidebarOpen ? "-translate-x-full md:translate-x-0 md:w-[70px]" : "translate-x-0"}`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-[50px] h-[50px] bg-white rounded-lg flex items-center justify-center shadow-lg flex-shrink-0">
              <span className="text-2xl">🌐</span>
            </div>
            <span
              className={`text-base font-bold tracking-wide ${!sidebarOpen ? "md:hidden" : ""}`}
            >
              SAFETY FIRST
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4">
          {menuItems.map((item, index) => {
            if (item.section) {
              return (
                <div
                  key={index}
                  className={`px-4 pt-4 pb-2 text-xs font-semibold text-white/50 uppercase tracking-wider ${!sidebarOpen ? "md:hidden" : ""}`}
                >
                  {item.name}
                </div>
              );
            }

            if (item.expandable) {
              return (
                <div key={index}>
                  <button
                    className="w-full flex items-center gap-3 px-4 py-3.5 text-white/80 hover:bg-white/10 hover:text-white transition-all duration-200 active:scale-[0.98] select-none"
                    onClick={() => toggleMenu(item.key)}
                  >
                    <span className="text-lg min-w-[20px] text-center">
                      {item.icon}
                    </span>
                    <span
                      className={`flex-1 text-left text-sm ${!sidebarOpen ? "md:hidden" : ""}`}
                    >
                      {item.name}
                    </span>
                    <span
                      className={`text-xs transition-transform duration-200 ${expandedMenus[item.key] ? "rotate-90" : ""} ${!sidebarOpen ? "md:hidden" : ""}`}
                    >
                      ▶
                    </span>
                  </button>
                  {expandedMenus[item.key] && (
                    <div className="bg-black/20 py-1">
                      {item.submenu.map((subItem, subIndex) => (
                        <button
                          key={subIndex}
                          className={`w-full px-4 py-3 pl-14 text-white/70 hover:bg-white/5 hover:text-white transition-all text-sm text-left active:scale-[0.98] ${pathname === subItem.path ? "text-blue-400 font-medium" : ""}`}
                          onClick={() => router.push(subItem.path)}
                        >
                          {subItem.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            const isActive = item.exact
              ? pathname === item.path
              : pathname.startsWith(item.path);

            return (
              <button
                key={index}
                className={`w-full flex items-center gap-3 px-4 py-3.5 transition-all duration-200 active:scale-[0.98] select-none ${isActive ? "bg-blue-500/20 text-white border-l-4 border-blue-500" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
                onClick={() => router.push(item.path)}
              >
                <span className="text-lg min-w-[20px] text-center">
                  {item.icon}
                </span>
                <span
                  className={`flex-1 text-left text-sm ${!sidebarOpen ? "md:hidden" : ""}`}
                >
                  {item.name}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white px-4 md:px-6 py-4 flex items-center justify-between shadow-sm z-10">
          <button
            className="p-2 text-2xl md:text-2xl text-primary-950 hover:bg-gray-100 rounded-lg transition-colors"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>

          <div className="flex items-center gap-4 md:gap-6">
            <select className="hidden md:block px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 cursor-pointer hover:border-gray-300 transition-colors">
              <option>English</option>
              <option>Spanish</option>
              <option>French</option>
            </select>

            <div className="flex items-center gap-3 hover:bg-gray-50 p-2 rounded-xl transition-colors">
              <div className="w-10 h-10 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-base">
                {user?.firstName?.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:flex flex-col">
                <div className="text-sm font-semibold text-gray-900">
                  {user?.firstName} {user?.lastName}
                </div>
                <div className="text-xs text-gray-500 capitalize">
                  {user?.role || user?.type}
                </div>
              </div>
              <button
                className="bg-red-50 text-red-500 p-2 rounded-lg hover:bg-red-100 transition-colors text-lg"
                onClick={logout}
                title="Logout"
              >
                ⎋
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">{children}</main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 px-4 md:px-6 py-4 text-center text-xs md:text-sm text-gray-500">
          Copyright 2026 © SafetyFirst All rights reserved
        </footer>
      </div>
    </div>
  );
}
