import React, { useState } from "react";
import {
  XCircle,
  LayoutDashboard,
  Users,
  ClipboardList,
  CreditCard,
  CalendarRange,
  MapPin,
  ChartNoAxesCombined,
  BriefcaseBusiness,
  Settings,
  LogOut,
  Mail,
  Bell,
  Globe,
  CalendarDays,
  ShieldCheck,
  MessageSquare,
  Newspaper,
  Images,
  UserPlus,
  HeartHandshake,
  Megaphone,
  ChartLine,
  Crown,
  ChevronDown, ChevronRight,
  ClipboardCheck,
  Heart,
  Wallet,
  UsersRound,
  History,
} from "lucide-react";

import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";


const Sidebar = ({ setIsOpen }) => {
  const { user, logout } = useAuth();

  const location = useLocation();

  const isMemorialRoute = location.pathname.startsWith(
    "/portal/admin/dashboard/memorials"
  );

  const [memorialsOpen, setMemorialsOpen] = useState(isMemorialRoute);

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  const linkClass = ({ isActive }) =>
    `
      group flex items-center gap-4
      px-3 py-2.5 rounded
      border border-transparent
      font-medium text-[0.88rem]
      transition-all duration-300 ease-out
      ${isActive
      ? `
            bg-white/10
            text-[var(--secondary)]
            border-[var(--secondary)]/20
            shadow-sm
          `
      : `
            text-white/90
            hover:text-[var(--secondary)]
            hover:bg-white/[0.06]
            hover:border-white/10
          `
    }
    `;

  const iconClass =
    "h-[17px] w-[17px] shrink-0 transition-transform duration-300 group-hover:scale-110";

  const sectionTitle =
    "px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40";

  return (
    <div className="w-full h-full overflow-hidden bg-[var(--primary)] p-3 flex flex-col">

      {/* ================= LOGO ================= */}
      <div className="relative flex items-center md:justify-center gap-3 p-2 pb-4 border-b border-[var(--secondary)]/40">

        {/* MOBILE CLOSE */}
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="
            md:hidden absolute top-0 right-0
            text-[var(--secondary)]/80
            hover:text-[var(--secondary)]
            transition-colors duration-200
          "
        >
          <XCircle className="w-5 h-5" />
        </button>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl shrink-0">
          <img
            src="/images/Logo-NOSA.png"
            alt="Olivet NOSA"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="leading-none">
          <p className="text-[13px] font-bold tracking-wide text-white leading-4 tracking-1">
            Olivet NOSA <br></br>Worldwide Portal
          </p>

        </div>
      </div>

      {/* ================= NAVIGATION ================= */}
      <nav className="flex-1 overflow-y-auto mt-7 space-y-7 pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

        {/* ================= OVERVIEW ================= */}
        <div>
          <p className={sectionTitle}>Overview</p>

          <div className="space-y-1">
            <NavLink
              to="/portal/admin/dashboard"
              end
              onClick={handleLinkClick}
              className={linkClass}
            >
              <LayoutDashboard className={iconClass} />
              <span>Dashboard</span>
            </NavLink>
          </div>
        </div>

        {/* ================= MANAGEMENT ================= */}
        <div>
          <p className={sectionTitle}>Management</p>

          <div className="space-y-1">
            <NavLink
              to="/portal/admin/dashboard/members"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <Users className={iconClass} />
              <span>Members</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/obligations"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <ClipboardList className={iconClass} />
              <span>Obligations</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/payments"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <CreditCard className={iconClass} />
              <span>Payments</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/year-sets"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <CalendarRange className={iconClass} />
              <span>Year Sets</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/chapters"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <MapPin className={iconClass} />
              <span>Chapters</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/news-events"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <Newspaper className={iconClass} />
              <span>News & Events</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/gallery"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <Images className={iconClass} />
              <span>Gallery</span>
            </NavLink>
            {/* MEMORIALS DROPDOWN */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setMemorialsOpen((prev) => !prev)}
                className={`
      group w-full flex items-center gap-4
      px-3 py-2.5 rounded
      border border-transparent
      font-medium text-[0.88rem]
      transition-all duration-300 ease-out
      ${isMemorialRoute
                    ? "bg-white/10 text-[var(--secondary)] border-[var(--secondary)]/20"
                    : "text-white/90 hover:text-[var(--secondary)] hover:bg-white/[0.06] hover:border-white/10"
                  }
    `}
                aria-expanded={memorialsOpen}
              >
                <HeartHandshake className={iconClass} />
                <span className="flex-1 text-left">Memorials</span>

                {memorialsOpen ? (
                  <ChevronDown className="h-4 w-4 shrink-0" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0" />
                )}
              </button>

              {memorialsOpen && (
                <div className="ml-5 space-y-1 border-l border-white/15 pl-3">
                  <NavLink
                    to="/portal/admin/dashboard/memorials"
                    end
                    className={linkClass}
                    onClick={handleLinkClick}
                  >
                    <HeartHandshake className={iconClass} />
                    <span>Manage Memorials</span>
                  </NavLink>

                  <NavLink
                    to="/portal/admin/dashboard/memorial-submissions"
                    className={linkClass}
                    onClick={handleLinkClick}
                  >
                    <ClipboardCheck className={iconClass} />
                    <span>Submissions</span>
                  </NavLink>
                </div>
              )}
            </div>

            <NavLink
              to="/portal/admin/dashboard/legacy-leadership"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <Crown className={iconClass} />
              <span>Legacy Leadership</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/nosa-leaders"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <Crown className={iconClass} />
              <span>NOSA Leadership</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/website-content"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <Globe className={iconClass} />
              <span>Website Content</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/Calendar"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <CalendarDays className={iconClass} />
              <span>Calendar</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/jobs"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <BriefcaseBusiness className={iconClass} />
              <span>Jobs & Vacancies</span>
            </NavLink>

          </div>
        </div>


        {/* ================= FINANCE ================= */}
        <div>
          <p className={sectionTitle}>Finance</p>

          <div className="space-y-1">
            <NavLink
              to="/portal/admin/dashboard/financial-reports"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <ChartNoAxesCombined className={iconClass} />
              <span>Financial Reports</span>
            </NavLink>

            {["admin", "treasurer", "superAdmin"].includes(user?.role) && (
              <NavLink
                to="/portal/admin/dashboard/treasurer"
                className={linkClass}
                onClick={handleLinkClick}
              >
                <Wallet className={iconClass} />
                <span>Treasurer</span>
              </NavLink>
            )}


            {["treasurer", "superAdmin"].includes(user?.role) && (
              <NavLink
                to="/portal/admin/dashboard/insurance"
                className={linkClass}
                onClick={handleLinkClick}
              >
                <ShieldCheck className={iconClass} />
                <span>Insurance Management</span>
              </NavLink>
            )}

            <NavLink
              to="/portal/admin/dashboard/donations"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <Heart className={iconClass} />
              <span>Donations</span>
            </NavLink>
          </div>
        </div>

        {/* ================= COMMUNICATION ================= */}
        <div>
          <p className={sectionTitle}>Communication</p>


          <NavLink
            to="/portal/admin/dashboard/announcements"
            className={linkClass}
            onClick={handleLinkClick}
          >
            <Megaphone className={iconClass} />
            <span>Announcements</span>
          </NavLink>

          <div className="space-y-1">
            <NavLink
              to="/portal/admin/dashboard/notifications"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <Bell className={iconClass} />
              <span>Notifications</span>
            </NavLink>
          </div>
        </div>

        {/* ================= SYSTEM ================= */}
        <div>
          <p className={sectionTitle}>System</p>


          <div className="space-y-1">

            <NavLink
              to="/portal/admin/dashboard/excom-management"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <UsersRound className={iconClass} />
              <span>EXCOM Management</span>
            </NavLink>
            <NavLink
              to="/portal/admin/dashboard/stewardship-management"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <History className={iconClass} />
              <span>Stewardship Management</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/team"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <UserPlus className={iconClass} />
              <span>Team Management</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/analytics"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <ChartLine className={iconClass} />
              <span>Website Analytics</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/audit-logs"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <ShieldCheck className={iconClass} />
              <span>Audit Logs</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/email-queue"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <Mail className={iconClass} />
              <span>Email Queue</span>
            </NavLink>



            <NavLink
              to="/portal/admin/dashboard/support"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <MessageSquare className={iconClass} />
              <span>Support</span>
            </NavLink>

            <NavLink
              to="/portal/admin/dashboard/settings"
              className={linkClass}
              onClick={handleLinkClick}
            >
              <Settings className={iconClass} />
              <span>Admin Settings</span>
            </NavLink>
          </div>
        </div>

      </nav>

      {/* ================= ACCOUNT ================= */}
      <div className="pt-3 mt-3 border-t border-white/10">

        <button
          type="button"
          onClick={logout}
          className="
            group w-full flex items-center gap-4
            px-3 py-2.5 rounded-lg
            text-white/90
            hover:text-[var(--secondary)]
            hover:bg-white/[0.06]
            transition-all duration-300 ease-out
          "
        >
          <LogOut
            className="
              h-[17px] w-[17px]
              transition-transform duration-300
              group-hover:translate-x-0.5
            "
          />

          <span className="font-medium text-[0.88rem]">
            Logout
          </span>
        </button>

      </div>

    </div>
  );
};

export default Sidebar;