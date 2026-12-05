import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Sprout, Menu, X, Wifi, WifiOff, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LanguageSwitcher } from './LanguageSwitcher';

export function PublicLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { farmer, isOnline, analyticsConsent, setConsent, t } = useApp();

  const navItems = [
    { to: '/features', label: t.nav.features },
    { to: '/ai-crop-doctor', label: t.nav.cropDoctor },
    { to: '/mandi-price-intelligence', label: t.nav.mandi },
    { to: '/agriculture-knowledge', label: t.nav.knowledge },
    { to: '/about', label: t.nav.about },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F0] text-[#1E2421]">
      <header className="sticky top-0 z-40 border-b border-[#123C2A]/10 bg-[#F8F7F0]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123C2A] text-[#F4C542] shadow-sm">
              <Sprout className="h-6 w-6" />
            </span>
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-[#123C2A]">
                {t.brand}
              </span>
              <span className="block text-[11px] font-medium text-[#2E8B57] -mt-0.5">
                {t.subBrand}
              </span>
            </div>
          </Link>

          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-semibold transition ${
                    isActive ? 'text-[#123C2A] underline decoration-[#F4C542] decoration-2 underline-offset-4' : 'text-[#4A5550] hover:text-[#123C2A]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <LanguageSwitcher />
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                isOnline ? 'bg-leaf-100 text-forest-800' : 'bg-harvest-100 text-forest-900'
              }`}
            >
              {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              {isOnline ? t.status.online : t.status.offlineShort}
            </span>
            {farmer ? (
              <Link to="/dashboard" className="km-btn-primary py-2 px-4 text-sm">
                {t.ctaOpenDashboard} <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm font-semibold text-[#123C2A] hover:underline px-2">
                  {t.ctaLogin}
                </Link>
                <Link to="/register" className="km-btn-primary py-2 px-4 text-sm">
                  {t.ctaGetStarted}
                </Link>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <LanguageSwitcher />
            <button
              type="button"
              aria-label="Toggle Menu"
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-xl p-2 text-[#123C2A] hover:bg-[#EEF5F1]"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#123C2A]/10 bg-white px-4 py-4 space-y-3">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-base font-semibold text-[#123C2A] hover:bg-[#EEF5F1]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              {farmer ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="km-btn-primary w-full"
                >
                  {t.ctaOpenFarmerDashboard}
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="km-btn-primary w-full"
                  >
                    {t.ctaGetStartedFree}
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="km-btn-outline w-full"
                  >
                    {t.ctaLogin}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#123C2A] text-[#F8F7F0] mt-16">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Sprout className="h-6 w-6 text-[#F4C542]" />
                <span className="text-lg font-bold">{t.brand}</span>
              </div>
              <p className="text-sm text-[#D4E6DC] leading-relaxed">{t.footer.desc}</p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#F4C542] mb-3">
                {t.footer.toolsHeading}
              </h3>
              <ul className="space-y-2 text-sm text-[#D4E6DC]">
                <li><Link to="/ai-crop-doctor" className="hover:text-white">{t.nav.cropDoctor}</Link></li>
                <li><Link to="/smart-irrigation" className="hover:text-white">{t.nav.irrigation}</Link></li>
                <li><Link to="/mandi-price-intelligence" className="hover:text-white">{t.nav.mandi}</Link></li>
                <li><Link to="/seed-fertilizer-advisor" className="hover:text-white">{t.nav.seeds}</Link></li>
                <li><Link to="/dashboard" className="hover:text-white">{t.nav.dashboard}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#F4C542] mb-3">
                {t.footer.knowledgeHeading}
              </h3>
              <ul className="space-y-2 text-sm text-[#D4E6DC]">
                <li><Link to="/agriculture-knowledge" className="hover:text-white">{t.nav.knowledge}</Link></li>
                <li><Link to="/agriculture-knowledge/crop-diseases-bihar" className="hover:text-white">{t.footer.cropDiseasesLink}</Link></li>
                <li><Link to="/bihar/patna" className="hover:text-white">{t.footer.patnaGuide}</Link></li>
                <li><Link to="/bihar/nalanda" className="hover:text-white">{t.footer.nalandaGuide}</Link></li>
                <li><Link to="/bihar/purnia" className="hover:text-white">{t.footer.purniaGuide}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#F4C542] mb-3">
                {t.footer.platformHeading}
              </h3>
              <ul className="space-y-2 text-sm text-[#D4E6DC]">
                <li><Link to="/features" className="hover:text-white">{t.footer.allFeatures}</Link></li>
                <li><Link to="/about" className="hover:text-white">{t.footer.aboutTransparency}</Link></li>
                <li><Link to="/contact" className="hover:text-white">{t.nav.contact}</Link></li>
                <li><Link to="/register" className="hover:text-white">{t.nav.onboarding}</Link></li>
                <li><Link to="/login" className="hover:text-white">{t.nav.demoAccess}</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-white/15 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A9CDBA]">
            <p>© {new Date().getFullYear()} {t.footer.copyright}</p>
            <p>{t.footer.langNote}</p>
          </div>
        </div>
      </footer>

      {analyticsConsent === null && (
        <div
          role="dialog"
          aria-label="Analytics consent"
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 rounded-2xl bg-[#123C2A] text-[#F8F7F0] p-4 shadow-soft border border-[#F4C542]/40"
        >
          <p className="text-xs leading-relaxed text-[#D4E6DC]">{t.footer.consentText}</p>
          <div className="mt-3 flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => setConsent('denied')}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#D4E6DC] hover:bg-white/10"
            >
              {t.footer.decline}
            </button>
            <button
              type="button"
              onClick={() => setConsent('granted')}
              className="rounded-lg bg-[#F4C542] px-3 py-1.5 text-xs font-bold text-[#123C2A]"
            >
              {t.footer.accept}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
