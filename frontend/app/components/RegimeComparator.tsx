"use client";
import React, { useState, useEffect } from 'react';

interface Props {
  apiBase: string;
  analysis?: any;
}

export default function RegimeComparator({ apiBase, analysis }: Props) {
  const [salary, setSalary] = useState('');
  const [hra, setHra] = useState('');
  const [c80, setC80] = useState('');
  const [c80d, setC80d] = useState('');
  const [nps, setNps] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  // ── Auto-fill from Form 16 whenever analysis arrives ──────────────────────
  useEffect(() => {
    if (!analysis) return;

    const raw = analysis?.raw_context || {};

    // Safely parse numbers without weird decimal glitches
    const parseFmt = (s: string | number) => {
      if (typeof s === 'number') return s;
      if (!s) return 0;
      return parseFloat(String(s).replace(/[^0-9.]/g, '')) || 0;
    };

    const salaryVal = raw.taxable_salary
      || parseFmt(analysis?.tax_summary?.taxable_salary)
      || 0;

    // FIX 1: Correctly target the Section 10 exemptions bucket for HRA
    const hraVal = raw.section_10_exemptions
      || raw.hra_exemption
      || raw.hra
      || parseFmt(analysis?.tax_summary?.section_10_exemptions)
      || 0;

    const c80Val = raw.deductions_80c
      || parseFmt(analysis?.tax_summary?.deductions_80c)
      || 0;

    const c80dVal = raw.deductions_80d
      || parseFmt(analysis?.tax_summary?.deductions_80d)
      || 0;

    const npsVal = raw.deductions_80ccd1b
      || parseFmt(analysis?.tax_summary?.deductions_80ccd1b)
      || 0;

    if (salaryVal > 0) {
      setSalary(String(salaryVal));
      setHra(String(hraVal));
      setC80(String(c80Val));
      setC80d(String(c80dVal));
      setNps(String(npsVal));
      setPrefilled(true);
      setResult(null); // clear stale result when new Form 16 loaded
    }
  }, [analysis]);

  const compare = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/api/compare-regime`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          salary: parseFloat(salary) || 0,
          hra: parseFloat(hra) || 0,
          deductions_80c: parseFloat(c80) || 0,
          deductions_80d: parseFloat(c80d) || 0,
          deductions_80ccd1b: parseFloat(nps) || 0,
        }),
      });
      setResult(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { label: "Annual Taxable Salary (₹)", val: salary, set: setSalary, placeholder: "700000" },
    { label: "HRA Exemption (₹)", val: hra, set: setHra, placeholder: "120000" },
    { label: "80C Investments (₹)", val: c80, set: setC80, placeholder: "150000" },
    { label: "80D Health Insurance (₹)", val: c80d, set: setC80d, placeholder: "25000" },
    { label: "80CCD(1B) NPS (₹)", val: nps, set: setNps, placeholder: "50000" },
  ];

  return (
    <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="font-serif font-bold text-xl text-gray-900 mb-1">Old vs New Regime</h3>
          <p className="text-xs text-gray-400 italic">
            Find which regime saves you more tax — to the exact rupee.
          </p>
        </div>

        {prefilled && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-3 py-1.5">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-black text-green-700 uppercase tracking-widest">
              Pre-filled from your Form 16
            </span>
          </div>
        )}

        {!prefilled && !analysis && (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-3 py-1.5">
            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">
              ↑ Upload Form 16 to auto-fill
            </span>
          </div>
        )}
      </div>

      {/* Input grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {fields.map((f, i) => (
          <div key={i} className="relative">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              {f.label}
            </label>
            <input
              type="number"
              value={f.val}
              onChange={e => { f.set(e.target.value); setPrefilled(false); }}
              placeholder={f.placeholder}
              className={`w-full mt-1 border rounded-lg px-3 py-2 text-sm outline-none transition-all focus:ring-2 focus:ring-[#ED1C24] ${prefilled && f.val
                ? 'border-green-300 bg-green-50/40'
                : 'border-gray-200'
                }`}
            />
            {prefilled && f.val && (
              <span className="absolute right-2 top-8 text-green-400 text-xs">✓</span>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={compare}
        disabled={loading}
        className="bg-black text-white px-8 py-3 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-gray-800 transition-colors disabled:opacity-60"
      >
        {loading ? 'Calculating...' : 'Compare Regimes →'}
      </button>

      {/* Result cards */}
      {result && (
        <>
          <div className="mt-6 grid grid-cols-3 gap-4">
            {/* Old Regime */}
            <div className={`p-5 rounded-xl border-2 text-center transition-all ${result.recommended === 'Old Regime'
              ? 'border-green-400 bg-green-50 shadow-md shadow-green-100'
              : 'border-gray-200 bg-gray-50 opacity-60'
              }`}>
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Old Regime</p>
              <p className="text-2xl font-black font-serif text-gray-900">{result.old_regime_tax}</p>
              {result.recommended === 'Old Regime' && (
                <span className="inline-block mt-2 text-[10px] font-black text-green-700 bg-green-100 rounded-full px-3 py-0.5">
                  ✓ SAVE MORE HERE
                </span>
              )}
            </div>

            {/* Savings callout */}
            <div className="p-5 rounded-xl bg-[#FFF8F8] border border-[#FFE0E0] text-center flex flex-col justify-center gap-1">
              <p className="text-[10px] font-bold text-gray-400 uppercase">You Save</p>
              <p className="text-3xl font-black font-serif text-[#ED1C24]">{result.you_save}</p>
              <p className="text-[10px] text-gray-500 italic">by choosing correctly</p>
            </div>

            {/* New Regime */}
            <div className={`p-5 rounded-xl border-2 text-center transition-all ${result.recommended === 'New Regime'
              ? 'border-green-400 bg-green-50 shadow-md shadow-green-100'
              : 'border-gray-200 bg-gray-50 opacity-60'
              }`}>
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">New Regime</p>
              <p className="text-2xl font-black font-serif text-gray-900">{result.new_regime_tax}</p>
              {result.recommended === 'New Regime' && (
                <span className="inline-block mt-2 text-[10px] font-black text-green-700 bg-green-100 rounded-full px-3 py-0.5">
                  ✓ SAVE MORE HERE
                </span>
              )}
            </div>
          </div>

          {/* Verdict banner */}
          <div className="mt-4 bg-gray-900 text-white rounded-xl px-6 py-4 text-sm font-bold text-center tracking-tight">
            {result.verdict}
          </div>
        </>
      )}
    </div>
  );
}