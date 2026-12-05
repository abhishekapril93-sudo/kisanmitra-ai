import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export function MandiTrendChart({ data = [], cropName = 'Crop' }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center rounded-xl bg-[#EEF5F1] text-sm text-[#4A5550]">
        Select a mandi row to view historical price trend.
      </div>
    );
  }

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 14, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="kmModalFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2E8B57" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#2E8B57" stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2DFCE" />
          <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#4A5550' }} />
          <YAxis
            tick={{ fontSize: 12, fill: '#4A5550' }}
            domain={['dataMin - 100', 'dataMax + 100']}
            width={58}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#123C2A',
              border: 'none',
              borderRadius: '12px',
              color: '#F8F7F0',
              fontSize: '13px',
            }}
            formatter={(value) => [`₹${value} / Quintal`, `${cropName} Modal`]}
          />
          <Area
            type="monotone"
            dataKey="modal"
            stroke="#123C2A"
            strokeWidth={3}
            fill="url(#kmModalFill)"
            activeDot={{ r: 6, fill: '#F4C542', stroke: '#123C2A', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
