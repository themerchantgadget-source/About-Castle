import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import {
  Search,
  Video,
  Users,
  Sparkles,
  Share2,
  CreditCard,
  Wallet,
  Menu,
  X,
  Compass,
  Command,
} from 'lucide-react';
import { User } from '../types';
import { Breadcrumb } from './Breadcrumb';
import { GlobalSearch } from './GlobalSearch';
import { NotificationCenter } from './NotificationCenter';
import { triggerHaptic } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  user?: User;
}

const navItems = [
  { path: '/marketplace', label: 'Marketplace', icon: Search },
  { path: '/recordings', label: 'Recordings', icon: Video },
  { path: '/group-sessions', label: 'Group Sessions', icon: Users },
  { path: '/creator', label: 'Creator Studio', icon: Sparkles },
  { path: '/social', label: 'Social Dashboard', icon: Share2 },
  { path: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { path: '/payouts', label: 'Payouts', icon: Wallet },
];

function getBadgeColor(tier?: string) {
  switch (tier) {
    case 'premium':
      return 'bg-[#F5F2EB] text-[#131110] font-semibold';
    case 'basic':
      return 'bg-white/10 text-[#F5F2EB] border border-white/20';
    default:
      return 'bg-white/5 text-white/60 border border-white/10';
  }
}

function Logo() {
  return (
    <Link href="/marketplace" className="flex items-center gap-2.5 group">
      <div className="w-8 h-8 rounded-lg bg-[#F5F2EB] flex items-center justify-center transition-transform group-hover:scale-105 shadow-sm">
        <span className="font-mono text-lg font-bold text-[#131110]">A</span>
      </div>
      <div className="flex flex-col">
        <span className="text-lg font-bold text-[#F5F2EB] tracking-tight leading-none">
          About!
        </span>
        <span className="text-[9px] font-mono text-white/40 tracking-wider uppercase mt-0.5">
          Direct Access
        </span>
      </div>
    </Link>
  );
}

function UserCard({ user }: { user?: User }) {
  return (
    <Link
      href="/subscriptions"
      className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.07] transition-all"
    >
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center text-[#F5F2EB] font-bold text-xs border border-white/20">
        {user?.name?.[0] || 'U'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-[#F5F2EB] truncate">
          {user?.name || 'Loading...'}
        </p>
        <span
          className={`inline-block text-[10px] font-mono px-2 py-0.5 rounded-full capitalize mt-0.5 ${getBadgeColor(
            user?.tier || 'free'
          )}`}
        >
          {user?.tier || 'free'}
        </span>
      </div>
    </Link>
  );
}

function SidebarContent({
  onNavigate,
  user,
  onOpenSearch,
}: {
  onNavigate?: () => void;
  user?: User;
  onOpenSearch?: () => void;
}) {
  const [location] = useLocation();

  return (
    <div className="flex flex-col h-full bg-[#131110]">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <Logo />
        <div className="flex items-center">
          <NotificationCenter />
        </div>
      </div>

      {/* Global Search Quick Trigger in Sidebar */}
      <div className="px-4 pt-4 pb-2">
        <button
          onClick={() => {
            triggerHaptic(10);
            if (onOpenSearch) onOpenSearch();
          }}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white border border-white/10 transition-all text-xs font-mono group"
          data-testid="button-search-sidebar"
        >
          <div className="flex items-center gap-2.5">
            <Search className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
            <span>Search platform...</span>
          </div>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 text-[10px] bg-white/10 text-white/70 px-1.5 py-0.5 rounded border border-white/10">
            <Command className="w-2.5 h-2.5" /> K
          </kbd>
        </button>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            location === item.path ||
            (item.path === '/marketplace' && location === '/');

          return (
            <Link
              key={item.path}
              href={item.path}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all tap-target ${
                isActive
                  ? 'bg-[#F5F2EB] text-[#131110] font-semibold shadow-md'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
              data-testid={`nav-${item.path.replace('/', '')}`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/5">
        <UserCard user={user} />
      </div>
    </div>
  );
}

export const Layout: React.FC<LayoutProps> = ({ children, user }) => {
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  const [location] = useLocation();

  React.useEffect(() => {
    setIsMobileOpen(false);
  }, [location]);

  // Global keyboard shortcut listener: Cmd+K / Ctrl+K / '/'
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex h-[100dvh] bg-[#131110] text-[#F5F2EB] overflow-hidden safe-top-padding">
      {/* Global Search Dialog Modal */}
      <GlobalSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-shrink-0 bg-[#131110] border-r border-white/10 flex-col">
        <SidebarContent user={user} onOpenSearch={() => setIsSearchOpen(true)} />
      </aside>

      {/* Mobile Top Header */}
      <div
        className="lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 bg-[#131110]/95 backdrop-blur-xl border-b border-white/10"
        style={{ paddingTop: 'calc(0.75rem + env(safe-area-inset-top))' }}
      >
        <Logo />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="tap-target flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 text-white border border-white/10"
            aria-label="Search"
            data-testid="button-search-mobile-header"
          >
            <Search className="w-4 h-4" />
          </button>
          <NotificationCenter />
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="tap-target flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 text-white border border-white/10"
            aria-label="Toggle menu"
          >
            {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#131110]"
          style={{ paddingTop: 'env(safe-area-inset-top)' }}
        >
          <div className="p-4 flex justify-end">
            <button
              onClick={() => setIsMobileOpen(false)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <SidebarContent
            onNavigate={() => setIsMobileOpen(false)}
            user={user}
            onOpenSearch={() => {
              setIsMobileOpen(false);
              setIsSearchOpen(true);
            }}
          />
        </div>
      )}

      {/* Main Content Viewport */}
      <main
        className="flex-1 overflow-y-auto pt-16 lg:pt-0"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <Breadcrumb />
        <div className="animate-fade-in">{children}</div>
      </main>
    </div>
  );
};


