"use client";
import React, { useState } from 'react';

export default function GoalSIPCalculator({ apiBase }: { apiBase: string }) {
  const [goal, setGoal] = useState('');
  const [years, setYears] = useState('10');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const calculate = async () => {
    setLoading(true);
    const res = await fetch(`${apiBase}/api/goal-sip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal_amount: parseFloat(goal) || 0, years: parseInt(years) || 10 })
    });
    setResult(await res.json());
    setLoading(false);
  };

  const presets = [
    { label: "Buy a Car", amount: "800000", years: "3" },
    { label: "Buy a House", amount: "5000000", years: "10" },
    { label: "Child Education", amount: "2000000", years: "15" },
    { label: "Retirement", amount: "10000000", years: "25" },
  ];

  return (
    <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
      <h3 className="font-serif font-bold text-xl text-gray-900 mb-2">Goal SIP Calculator</h3>
      <p className="text-xs text-gray-400 italic mb-6">How much should you invest monthly to reach your dream?</p>

      <div className="flex gap-3 flex-wrap mb-6">
        {presets.map((p, i) => (
          <button key={i}
            onClick={() => { setGoal(p.amount); setYears(p.years); }}
            className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold text-gray-600 hover:border-[#ED1C24] hover:text-[#ED1C24] transition-all">
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Goal Amount (₹)</label>
          <input type="number" value={goal} onChange={e => setGoal(e.target.value)}
            placeholder="5000000"
            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#ED1C24] outline-none" />
        </div>
        <div>
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Years to Goal</label>
          <input type="number" value={years} onChange={e => setYears(e.target.value)}
            placeholder="10"
            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#ED1C24] outline-none" />
        </div>
      </div>

      <button onClick={calculate} disabled={loading}
        className="bg-black text-white px-6 py-3 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-gray-800 transition-colors">
        {loading ? 'Calculating...' : 'Calculate My SIP'}
      </button>

      {/* FIX 2: Added the 3-column UI for the result output */}
      {result && !result.error && (
        <div className="mt-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="grid grid-cols-3 gap-4 mb-4">

            <div className="bg-gray-50 border border-gray-100 p-5 rounded-xl text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Target Goal</p>
              <p className="text-xl font-black font-serif text-gray-900">{result.goal_amount}</p>
            </div>

            <div className="bg-[#F6FFF6] border border-[#E0F0E0] p-5 rounded-xl text-center shadow-md shadow-green-100">
              <p className="text-[10px] font-bold text-[#10B981] uppercase tracking-widest mb-2">Monthly SIP</p>
              <p className="text-3xl font-black font-serif text-[#10B981]">{result.monthly_sip}</p>
            </div>

            <div className="bg-gray-50 border border-gray-100 p-5 rounded-xl text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Annual Invested</p>
              <p className="text-xl font-black font-serif text-gray-900">{result.annual_sip}</p>
            </div>

          </div>

          <div className="bg-gray-900 text-white rounded-xl px-6 py-4 text-sm font-bold text-center tracking-tight shadow-md">
            {result.message}
          </div>
        </div>
      )}
    </div>
  );
}