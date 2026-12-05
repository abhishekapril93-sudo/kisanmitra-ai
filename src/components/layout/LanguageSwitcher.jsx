import React from 'react';
import { Languages } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../i18n';
import { useApp } from '../../context/AppContext';

export function LanguageSwitcher({ variant = 'light' }) {
  const { language, changeLanguage } = useApp();
  const isDark = variant === 'dark';

  return (
    <div className="inline-flex items-center gap-1.5">
      <Languages
        className={`h-4 w-4 shrink-0 ${isDark ? 'text-[#F4C542]' : 'text-[#2E8B57]'}`}
        aria-hidden="true"
      />
      <label htmlFor={`lang-select-${variant}`} className="sr-only">
        Select Language
      </label>
      <select
        id={`lang-select-${variant}`}
        value={language}
        onChange={(e) => changeLanguage(e.target.value)}
        aria-label="Select Language"
        className={`rounded-xl px-2.5 py-1.5 text-xs font-bold border focus:outline-none focus:ring-2 focus:ring-[#F4C542] cursor-pointer ${
          isDark
            ? 'bg-white/10 text-white border-white/20 [&>option]:text-[#123C2A]'
            : 'bg-white text-[#123C2A] border-[#123C2A]/20'
        }`}
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeName}
          </option>
        ))}
      </select>
    </div>
  );
}

