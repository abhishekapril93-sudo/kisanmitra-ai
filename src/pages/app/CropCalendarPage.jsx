import React from 'react';
import { CalendarDays, CheckCircle2, BellPlus } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { SeoHead } from '../../components/seo/SeoHead';
import { CROP_CALENDAR_SEASONS } from '../../data/cropCalendarData';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';

export default function CropCalendarPage() {
  const { farmer, isOnline, enqueueOfflineAction, showToast, t } = useApp();

  const handleAddReminder = async (crop, milestone) => {
    const payload = {
      farmerId: farmer?.id || 'frm_demo_nalanda',
      activityType: 'calendar-reminder',
      title: `Calendar Reminder: ${crop}`,
      cropName: crop,
      notes: milestone,
      activityDate: new Date().toISOString().slice(0, 10),
    };

    if (!isOnline) {
      await enqueueOfflineAction({
        type: 'activity',
        label: `Save reminder for ${crop}`,
        payload,
      });
      return;
    }

    try {
      await api.addActivity(payload);
      showToast(`Added "${crop}" reminder to your Farming History.`, 'success');
    } catch {
      await enqueueOfflineAction({
        type: 'activity',
        label: `Save reminder for ${crop}`,
        payload,
      });
    }
  };

  return (
    <AppShell
      title={t.calendar.pageTitle}
      subtitle={t.calendar.pageSub}
    >
      <SeoHead
        title="Bihar Crop Calendar — KisanMitra AI"
        description="Seasonal crop calendar for Kharif, Rabi, and Zaid crops in Bihar."
        canonicalPath="/calendar"
        noindex
      />

      <div className="space-y-8">
        {CROP_CALENDAR_SEASONS.map((group) => (
          <section key={group.season} className="space-y-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-[#2E8B57]" />
              <h2 className="text-xl font-extrabold text-[#123C2A]">{group.season}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {group.crops.map((item) => (
                <div key={item.crop} className="km-card p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold ${group.badgeColor}`}
                      >
                        {item.crop}
                      </span>
                      <p className="text-xs text-[#4A5550] mt-2">
                        <strong className="text-[#123C2A]">{t.calendar.sowing}</strong> {item.sowingWindow}
                      </p>
                      <p className="text-xs text-[#4A5550]">
                        <strong className="text-[#123C2A]">{t.calendar.harvest}</strong> {item.harvestWindow}
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-2">
                    {item.keyMilestones.map((m, idx) => (
                      <li
                        key={idx}
                        className="flex items-start justify-between gap-2 rounded-xl bg-[#F8F7F0] p-2.5 text-xs text-[#1E2421]"
                      >
                        <span className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#2E8B57] shrink-0 mt-0.5" />
                          <span>{m}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAddReminder(item.crop, m)}
                          title="Save to Farming History"
                          className="shrink-0 rounded-lg bg-white border border-[#123C2A]/15 p-1 text-[#123C2A] hover:bg-[#EEF5F1]"
                        >
                          <BellPlus className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
