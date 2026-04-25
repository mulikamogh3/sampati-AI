"use client";
import React from 'react';

export default function DeductionChecklist({ analysis }: { analysis: any }) {
  if (!analysis) return null;
  const b = analysis?.household_summary?.health_score_breakdown || {};
  const o = analysis?.tax_optimization?.savings_breakdown || {};

  const items = [
    { label: "80C (ELSS/PPF/LIC)", pts: b["80c_pts"], max: 4, saving: o["from_80c"] },
    { label: "80D Health Insurance", pts: b["80d_pts"], max: 2, saving: o["from_80d"] },
    { label: "80CCD(1B) NPS",        pts: b["nps_pts"], max: 2, saving: o["from_80ccd1b"] },
  ];

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
      <h3 className="font-serif font-bold text-lg text-gray-900 mb-4">Deduction Status</h3>
      <div className="space-y-3">
        {items.map((item, i) => {
          const pct = item.pts && item.max ? Math.round((item.pts / item.max) * 100) : 0;
          const maxed = pct >= 100;
          return (
            <div key={i} className="flex items-center gap-4">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${maxed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                {maxed ? '✓' : '!'}
              </div>
              <div className="flex-1">
                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                  <span>{item.label}</span>
                  <span className={maxed ? 'text-green-600' : 'text-red-500'}>
                    {maxed ? 'Maxed' : `Save ${item.saving || 'more'}`}
                  </span>
                </div>
                <div className="bg-gray-100 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all ${maxed ? 'bg-green-500' : 'bg-[#ED1C24]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
