import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Stethoscope,
  Droplets,
  TrendingUp,
  Sprout,
  MessageSquare,
  CalendarDays,
  History,
  BookOpen,
  UserCheck,
  Wifi,
  WifiOff,
  RefreshCw,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LanguageSwitcher } from './LanguageSwitcher';

export function AppShell({ title, subtitle, children }) {
  const { farmer, isOnline, syncQueueCount, isSyncing, syncNow, logout, loginDemo, t } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { to: '/ai-crop-doctor', label: t.nav.cropDoctor, icon: Stethoscope },
    { to: '/smart-irrigation', label: t.nav.irrigation, icon: Droplets },
    { to: '/mandi-price-intelligence', label: t.nav.mandi, icon: TrendingUp },
    { to: '/seed-fertilizer-advisor', label: t.nav.seeds, icon: Sprout },
    { to: '/assistant', label: t.nav.assistant, icon: MessageSquare },
    { to: '/calendar', label: t.nav.calendar, icon: CalendarDays },
    { to: '/history', label: t.nav.history, icon: History },
    { to: '/agriculture-knowledge', label: t.nav.knowledge, icon: BookOpen },
    { to: '/profile', label: t.nav.profile, icon: UserCheck },
  ];

  const handleQuickDemo = async () => {
    await loginDemo();
  };

  return (
    <div className="min-h-screen bg-[#F8F7F0] text-[#1E2421] flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#123C2A] text-[#F8F7F0]">
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-white/10">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2E8B57] text-[#F4C542]">
              <Sprout className="h-5 w-5" />
            </span>
            <div>
              <span className="block font-extrabold text-base leading-tight">{t.brand}</span>
              <span className="block text-[11px] text-[#A9CDBA]">{t.appSubBrand}</span>
            </div>
          </Link>
        </div>

        <nav aria-label="Farmer App Navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#F4C542] text-[#123C2A] shadow-sm'
                    : 'text-[#D4E6DC] hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2.5">
          {farmer ? (
            <div className="rounded-xl bg-white/10 p-3">
              <p className="text-xs text-[#A9CDBA]">{t.status.activeFarmer}</p>
              <p className="text-sm font-bold text-white truncate">{farmer.name}</p>
              <p className="text-xs text-[#D4E6DC] truncate">
                {farmer.district} • {farmer.farmSizeAcres} {t.status.acres}
              </p>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4C542] hover:underline"
              >
                <LogOut className="h-3.5 w-3.5" /> {t.status.switchLogout}
              </button>
            </div>
          ) : (
            <button type="button" onClick={handleQuickDemo} className="km-btn-accent w-full py-2 text-sm">
              {t.ctaDemo}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen pb-20 md:pb-8">
        {/* Top Status Bar */}
        <header className="no-print sticky top-0 z-30 border-b border-[#123C2A]/10 bg-[#F8F7F0]/95 backdrop-blur px-4 py-3 sm:px-6">
          <div className="mx-auto max-w-6xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setDrawerOpen(true)}
                className="md:hidden rounded-xl p-2 bg-white border border-[#123C2A]/15 text-[#123C2A]"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-extrabold text-[#123C2A] truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs sm:text-sm text-[#4A5550] truncate">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <LanguageSwitcher />
              {syncQueueCount > 0 && (
                <button
                  type="button"
                  onClick={syncNow}
                  disabled={!isOnline || isSyncing}
                  className="inline-flex items-center gap-1.5 rounded-full bg-harvest-100 border border-harvest-400 px-3 py-1.5 text-xs font-bold text-[#123C2A]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  {syncQueueCount} Queued
                </button>
              )}

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                  isOnline
                    ? 'bg-leaf-100 text-forest-800 border border-leaf-500/20'
                    : 'bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40'
                }`}
              >
                {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">
                  {isOnline ? t.status.online : t.status.offline}
                </span>
                <span className="sm:hidden">{isOnline ? t.status.online : t.status.offlineShort}</span>
              </span>
            </div>
          </div>

          {!isOnline && (
            <div className="mx-auto max-w-6xl mt-2 rounded-xl bg-[#FEF9E7] border border-[#F4C542] px-3 py-2 text-xs font-medium text-[#123C2A]">
              {t.status.offlineNotice}
            </div>
          )}
        </header>

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">{children}</main>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-[#123C2A] text-[#F8F7F0] h-full flex flex-col p-4 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <Link to="/" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2">
                <Sprout className="h-6 w-6 text-[#F4C542]" />
                <span className="font-extrabold">KisanMitra AI</span>
              </Link>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 space-y-1 flex-1">
              {navLinks.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold ${
                      isActive ? 'bg-[#F4C542] text-[#123C2A]' : 'text-[#D4E6DC] hover:bg-white/10'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
            </nav>
            {farmer && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setDrawerOpen(false);
                  navigate('/login');
                }}
                className="mt-4 km-btn-outline border-white/20 bg-white/10 text-white text-sm"
              >
                <LogOut className="h-4 w-4" /> Logout ({farmer.name})
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="no-print fixed bottom-0 inset-x-0 z-40 md:hidden bg-white border-t border-[#123C2A]/15 px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {[
          { to: '/dashboard', label: t.mobileNav.home, icon: LayoutDashboard },
          { to: '/ai-crop-doctor', label: t.mobileNav.doctor, icon: Stethoscope },
          { to: '/smart-irrigation', label: t.mobileNav.water, icon: Droplets },
          { to: '/mandi-price-intelligence', label: t.mobileNav.mandi, icon: TrendingUp },
          { to: '/assistant', label: t.mobileNav.chat, icon: MessageSquare },
        ].map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-bold ${
                isActive ? 'text-[#123C2A] bg-[#EEF5F1]' : 'text-[#4A5550]'
              }`
            }
          >
            <Icon className="h-4 w-4 mb-0.5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
