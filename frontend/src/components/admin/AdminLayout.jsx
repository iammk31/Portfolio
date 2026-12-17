import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  FileText,
  Cpu,
  Briefcase,
  FolderGit2,
  Tags,
  Network,
  GraduationCap,
  Activity,
  BookOpen,
  Milestone,
  Award,
  Trophy,
  FileDown,
  Share2,
  Mail,
  Image,
  Globe,
  Palette,
  Navigation,
  Settings,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Terminal,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const ADMIN_SIDEBAR_MODULES = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'profile', label: 'Profile Management', Icon: User },
  { id: 'about', label: 'About Management', Icon: FileText },
  { id: 'skills', label: 'Skills Management', Icon: Cpu },
  { id: 'experience', label: 'Experience Management', Icon: Briefcase },
  { id: 'projects', label: 'Projects Management', Icon: FolderGit2 },
  { id: 'project-categories', label: 'Project Categories', Icon: Tags },
  { id: 'diagrams', label: 'Project Architecture Diagrams', Icon: Network },
  { id: 'education', label: 'Education Management', Icon: GraduationCap },
  { id: 'currently-working', label: 'Currently Working On', Icon: Activity },
  { id: 'learning', label: 'Learning Journey', Icon: BookOpen },
  { id: 'timeline', label: 'Development Timeline', Icon: Milestone },
  { id: 'certifications', label: 'Certifications', Icon: Award },
  { id: 'achievements', label: 'Achievements', Icon: Trophy },
  { id: 'resumes', label: 'Resume Management', Icon: FileDown },
  { id: 'socials', label: 'Social Media Management', Icon: Share2 },
  { id: 'inquiries', label: 'Contact Inquiries', Icon: Mail },
  { id: 'media', label: 'Media Library', Icon: Image },
  { id: 'seo', label: 'SEO Management', Icon: Globe },
  { id: 'appearance', label: 'Website Appearance', Icon: Palette },
  { id: 'navigation', label: 'Navigation Management', Icon: Navigation },
  { id: 'settings', label: 'General Settings', Icon: Settings },
  { id: 'account', label: 'Admin Account', Icon: ShieldCheck },
  { id: 'logout', label: 'Logout', Icon: LogOut },
];

export function AdminLayout({ activeModule, onSelectModule, children }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSelect = async (id) => {
    setSidebarOpen(false);
    if (id === 'logout') {
      await logout();
      navigate('/admin/login');
      return;
    }
    onSelectModule(id);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-slate-950 border-r border-white/10">
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
            <Terminal className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-display font-bold text-white text-sm block leading-none">Portfolio CMS</span>
            <span className="text-[11px] font-mono text-blue-400">Single ADMIN</span>
          </div>
        </Link>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {ADMIN_SIDEBAR_MODULES.map(({ id, label, Icon }) => {
          const active = activeModule === id;
          const isLogout = id === 'logout';
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelect(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-left transition-all ${
                active
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                  : isLogout
                  ? 'text-red-400 hover:bg-red-500/10 mt-2'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-obsidian text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">{SidebarContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full">{SidebarContent}</div>
          <div className="flex-1 bg-black/60" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-white/10 bg-obsidian/90 backdrop-blur-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-mono text-slate-400 hidden sm:inline">
              Signed in as <strong className="text-white">{admin?.fullName || admin?.username}</strong> (ADMIN)
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/?preview=true"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-200 text-xs font-semibold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Preview Drafts
            </a>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold transition-colors"
            >
              View Live Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
