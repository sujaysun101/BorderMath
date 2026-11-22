import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { TimelinePoint } from '../types';

interface Props {
  timeline: TimelinePoint[];
}

export default function ComplianceHistoryChart({ timeline }: Props) {
  if (!timeline || timeline.length === 0) {
    return (
      <div className="bg-white border border-[#141414]/10 p-8 rounded-3xl text-center">
        <p className="text-xs font-bold uppercase tracking-widest opacity-40">
          Add Schengen legs to visualize rolling 180-day usage
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#141414]/10 p-8 rounded-3xl shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest">Schengen 90/180 Rolling Usage</h3>
          <p className="text-xs opacity-50 mt-1">88-day safety buffer line shown in orange</p>
        </div>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={timeline} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="schengenFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ea580c" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#ea580c" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#141414" strokeOpacity={0.07} />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
            <Tooltip
              contentStyle={{
                borderRadius: '14px',
                border: '1px solid rgba(20,20,20,0.1)',
                fontSize: '12px',
              }}
            />
            <ReferenceLine y={88} stroke="#ea580c" strokeDasharray="4 4" label={{ value: '88d Safe Limit', position: 'insideTopRight', fontSize: 10, fill: '#ea580c' }} />
            <ReferenceLine y={90} stroke="#dc2626" strokeDasharray="2 2" />
            <Area
              type="monotone"
              dataKey="days_spent"
              name="Days in 180d Window"
              stroke="#ea580c"
              strokeWidth={2}
              fill="url(#schengenFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
