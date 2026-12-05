import React from 'react';
import { FlaskConical, Sparkles, Radio } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function DemoBadge({ isDemo = true, label, compact = false }) {
  const { t } = useApp();

  if (!isDemo) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-100 px-3 py-1 text-xs font-semibold text-forest-800 border border-leaf-500/30">
        <Radio className="h-3.5 w-3.5 text-leaf-600" />
        {compact ? t.status.liveCompact : label || t.status.liveCompact}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-harvest-100 px-3 py-1 text-xs font-semibold text-forest-900 border border-harvest-400">
      <FlaskConical className="h-3.5 w-3.5 text-harvest-600" />
      {compact ? t.status.demoCompact : label || t.status.demoCompact}
    </span>
  );
}

export function AiModeBanner({ mode = 'demo', label }) {
  const { t } = useApp();
  const isLive = mode === 'gemini';
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm border ${
        isLive
          ? 'bg-leaf-50 border-leaf-500/30 text-forest-800'
          : 'bg-harvest-50 border-harvest-400 text-forest-900'
      }`}
    >
      {isLive ? (
        <Sparkles className="h-4 w-4 mt-0.5 shrink-0 text-leaf-600" />
      ) : (
        <FlaskConical className="h-4 w-4 mt-0.5 shrink-0 text-harvest-600" />
      )}
      <div>
        <span className="font-bold">
          {isLive ? t.status.liveAiTitle : t.status.demoAiTitle}
        </span>
        <span>{label || (isLive ? t.status.liveAiDefault : t.status.demoAiDefault)}</span>
      </div>
    </div>
  );
}
