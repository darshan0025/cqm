"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import { 
  Building2, 
  Users, 
  UserPlus, 
  CalendarDays, 
  Clock, 
  FileText, 
  Pill,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Monitor
} from "lucide-react";

export function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  if (!user) return null;

  const role = user.role.toLowerCase();

  const getLinks = () => {
    switch (role) {
      case "admin":
        return [
          { href: "/admin/clinic", label: "Clinic Info", icon: Building2 },
          { href: "/admin/users", label: "Manage Users", icon: Users },
        ];
      case "patient":
        return [
          { href: "/patient/appointments", label: "Appointments", icon: CalendarDays },
          { href: "/patient/prescriptions", label: "Prescriptions", icon: Pill },
          { href: "/patient/reports", label: "Reports", icon: FileText },
        ];
      case "receptionist":
        return [
          { href: "/receptionist/queue", label: "Daily Queue", icon: ClipboardList },
          { href: "/receptionist/tv-display", label: "TV Display", icon: Monitor },
        ];
      case "doctor":
        return [
          { href: "/doctor/queue", label: "Today's Queue", icon: Clock },
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  return (
    <div className={cn(
      "flex flex-col h-screen border-r bg-card/40 backdrop-blur-xl transition-all duration-500 ease-in-out z-30 shadow-2xl shadow-primary/5",
      collapsed ? "w-20" : "w-64"
    )}>
      <div className="flex h-16 items-center border-b px-4 justify-between bg-gradient-to-b from-primary/5 to-transparent">
        <div className={cn("flex items-center overflow-hidden transition-all duration-500", collapsed ? "w-0 opacity-0" : "w-auto opacity-100")}>
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20 mr-3">
            <Building2 className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-foreground to-foreground/70 whitespace-nowrap tracking-tight">
            CMS Portal
          </span>
        </div>
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-full hover:bg-primary/10 hover:text-primary transition-all ml-auto focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto py-6 px-3 scrollbar-hide">
        {!collapsed && (
          <div className="mb-4 px-3">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-4 opacity-50">Main Menu</p>
          </div>
        )}
        <nav className="space-y-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname.startsWith(link.href);
            
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 group relative",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]" 
                    : "text-muted-foreground hover:bg-primary/5 hover:text-foreground",
                  collapsed && "justify-center px-0 h-12 w-12 mx-auto"
                )}
                title={collapsed ? link.label : undefined}
              >
                <Icon className={cn(
                  "h-5 w-5 shrink-0 transition-transform duration-300 group-hover:scale-110", 
                  !collapsed && "mr-3", 
                  isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-primary"
                )} />
                {!collapsed && <span>{link.label}</span>}
                {isActive && !collapsed && (
                  <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-primary-foreground/50 animate-pulse"></div>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t p-4 bg-gradient-to-t from-primary/5 to-transparent">
        {!collapsed && (
          <div className="mb-4 px-3 flex items-center gap-3 py-2 rounded-2xl bg-muted/40 border border-border/50">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border border-primary/10">
               <span className="font-bold text-primary">{user.name.charAt(0)}</span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{user.name}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold opacity-70 truncate">{user.role}</p>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className={cn(
            "flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/10 transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-destructive/20",
            collapsed && "justify-center px-0 h-12 w-12 mx-auto"
          )}
          title={collapsed ? "Log out" : undefined}
        >
          <LogOut className={cn("h-5 w-5 transition-transform group-hover:-translate-x-1", !collapsed && "mr-3")} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );
}
