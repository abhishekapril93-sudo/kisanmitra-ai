import React, { useEffect, useState } from 'react';
import { Send, MessageSquare, WifiOff, Bot, User } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { AiModeBanner } from '../../components/layout/DemoBadge';
import { SeoHead } from '../../components/seo/SeoHead';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';

const SUGGESTED_CHIPS = [
  'Why are my paddy leaves turning yellow?',
  'When should I irrigate wheat after sowing?',
  'Which mandi near Nalanda has good paddy prices?',
  'How should I store harvested potatoes and grain?',
  'What seed & fertilizer tips apply to my soil?',
];

export default function AssistantPage() {
  const { farmer, loginDemo, isOnline, language, t } = useApp();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiMode, setAiMode] = useState('demo');
  const [aiLabel, setAiLabel] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadChat() {
      if (isOnline) {
        api
          .health()
          .then((h) => {
            if (!active) return;
            if (h.aiMode === 'gemini') {
              setAiMode('gemini');
              setAiLabel(`Connected to Google Gemini (${h.geminiModel || 'gemini-2.5-flash'}).`);
            }
          })
          .catch(() => {});
      }
      let currentFarmer = farmer;
      if (!currentFarmer) currentFarmer = await loginDemo();
      if (!currentFarmer || !isOnline) return;
      try {
        const res = await api.getChatHistory(currentFarmer.id);
        if (active && res.messages) setMessages(res.messages);
      } catch {
        // Ignore offline
      }
    }
    loadChat();
    return () => {
      active = false;
    };
  }, [farmer, isOnline, loginDemo]);

  const sendMessage = async (text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    if (!isOnline) {
      setError(
        'Cloud AI Chatbot requires an internet connection. Try your offline Crop Calendar, Saved Reports, or Knowledge Hub guides.'
      );
      return;
    }
    setError('');
    const userMsg = { id: `tmp_${Date.now()}`, role: 'user', content: clean };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await api.sendChatMessage({
        farmerId: farmer?.id,
        message: clean,
        language,
      });
      setAiMode(res.mode || 'demo');
      setAiLabel(res.modeLabel || '');
      setMessages((prev) => [
        ...prev,
        {
          id: res.message?.id || `ast_${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          mode: res.mode,
        },
      ]);
    } catch (err) {
      setError(err.message || 'Could not reach AI Assistant.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <AppShell
      title={t.assistant.pageTitle}
      subtitle={
        farmer
          ? `${farmer.name} • ${farmer.district}, ${farmer.soilType}, ${(farmer.mainCrops || []).join(', ')}`
          : t.assistant.subDefault
      }
    >
      <SeoHead
        title="AI Farming Assistant — KisanMitra AI"
        description="Ask farming questions about crop diseases, irrigation, fertilizers, storage, and markets."
        canonicalPath="/assistant"
        noindex
      />

      <div className="space-y-4">
        <AiModeBanner mode={aiMode} label={aiLabel} />

        {!isOnline && (
          <div className="rounded-2xl bg-[#FEF9E7] border border-[#F4C542] p-4 flex items-center gap-3 text-sm text-[#123C2A]">
            <WifiOff className="h-5 w-5 shrink-0 text-[#B8870F]" />
            <span>{t.assistant.offlineMsg}</span>
          </div>
        )}

        {/* Suggested Chips */}
        <div className="flex flex-wrap gap-2">
          {(t.assistant.chips || SUGGESTED_CHIPS).map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={sending || !isOnline}
              onClick={() => sendMessage(chip)}
              className="rounded-full bg-white border border-[#123C2A]/20 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#123C2A] hover:bg-[#EEF5F1] transition disabled:opacity-50"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Chat Thread */}
        <div className="km-card flex flex-col h-[52vh] min-h-[360px]">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-[#4A5550]">
                <MessageSquare className="h-10 w-10 text-[#2E8B57]" />
                <p className="font-bold text-[#123C2A]">{t.assistant.emptyTitle}</p>
                <p className="text-sm max-w-md">{t.assistant.emptyDesc}</p>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex items-start gap-3 ${
                  m.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {m.role !== 'user' && (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#123C2A] text-[#F4C542]">
                    <Bot className="h-4 w-4" />
                  </span>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#123C2A] text-[#F8F7F0]'
                      : 'bg-[#F8F7F0] border border-[#123C2A]/10 text-[#1E2421]'
                  }`}
                >
                  {m.content}
                </div>
                {m.role === 'user' && (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#2E8B57] text-white">
                    <User className="h-4 w-4" />
                  </span>
                )}
              </div>
            ))}

            {sending && (
              <div className="text-xs font-semibold text-[#2E8B57] animate-pulse">
                {t.assistant.thinking}
              </div>
            )}
          </div>

          {error && (
            <div className="mx-4 mb-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="border-t border-[#123C2A]/10 p-3 sm:p-4 flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={t.assistant.placeholder}
              className="km-input flex-1 py-2.5"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending || !isOnline}
            />
            <button
              type="submit"
              disabled={sending || !isOnline || !input.trim()}
              className="km-btn-primary py-2.5 px-4 shrink-0"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{t.assistant.send}</span>
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
