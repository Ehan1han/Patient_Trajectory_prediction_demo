import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, ReferenceLine
} from 'recharts';
import { siteData, accrualData } from '../data/mockData';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-md shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-500">{p.name}:</span>
          <span className="font-semibold tabular-nums">{p.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
};

const screenFailWaterfall = [
  { label: 'Eligible screened', value: 35600, fill: '#94a3b8' },
  { label: 'Age fail', value: -8200, fill: '#fca5a5' },
  { label: 'Smoking fail', value: -6800, fill: '#fca5a5' },
  { label: 'Prior Dx fail', value: -4100, fill: '#fca5a5' },
  { label: 'Other criteria', value: -3800, fill: '#fca5a5' },
  { label: 'Risk score <65', value: -4150, fill: '#fdba74' },
  { label: 'Enrolled', value: 8550, fill: '#6ee7b7' },
].map((d, i, arr) => {
  let running = 0;
  for (let j = 0; j < i; j++) running += arr[j].value;
  return { ...d, start: Math.max(0, running), end: Math.max(0, running + d.value) };
});

export default function AccrualSites() {
  const topSites = siteData.slice(0, 5);
  const topConcentration = topSites.reduce((s, d) => s + d.monthly, 0);
  const totalMonthly = siteData.reduce((s, d) => s + d.monthly, 0);

  return (
    <div className="p-4 space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-6 gap-3">
        <div className="kpi-card">
          <div className="kpi-label">Monthly Accrual</div>
          <div className="kpi-value">312</div>
          <div className="text-2xs text-slate-400">at 65th pctile</div>
        </div>
        <div className="kpi-card border-emerald-200">
          <div className="kpi-label">Time to Target N</div>
          <div className="kpi-value text-emerald-700">9.6 mo</div>
          <div className="text-2xs text-slate-400">target: N=3,000</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Active Sites</div>
          <div className="kpi-value">32</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Contributing Sites</div>
          <div className="kpi-value">28</div>
          <div className="text-2xs text-slate-400">≥10 eligible pts</div>
        </div>
        <div className="kpi-card border-amber-200">
          <div className="kpi-label">Top-5 Concentration</div>
          <div className="kpi-value text-amber-600">{Math.round(topConcentration / totalMonthly * 100)}%</div>
          <div className="text-2xs text-amber-500">of monthly accrual</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Screen-fail Burden</div>
          <div className="kpi-value">3.2×</div>
          <div className="text-2xs text-slate-400">screened per enroll</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Accrual projection */}
        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Cumulative Accrual Projection</h3>
            <span className="text-xs text-slate-400">36-month view</span>
          </div>
          <div className="p-3">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={accrualData} margin={{ top: 4, right: 12, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 9 }} tickLine={false} axisLine={false}
                  label={{ value: 'Months', position: 'insideBottomRight', offset: -4, fontSize: 9 }} />
                <YAxis tick={{ fontSize: 9 }} tickLine={false} axisLine={false} width={36}
                  tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={3000} stroke="#10b981" strokeDasharray="4 4" strokeWidth={1.5}
                  label={{ value: 'Target N=3,000', position: 'insideTopRight', fontSize: 9, fill: '#10b981' }} />
                <Area type="monotone" dataKey="cumulative" name="Enrolled" stroke="#3370e8" fill="#dbeafe" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
            <div className="mt-2 alert-success">
              <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>At 312 patients/month across 32 sites, target N=3,000 is reached in ~9.6 months.</span>
            </div>
          </div>
        </div>

        {/* Site yield bar */}
        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Site Yield (Monthly Accrual)</h3>
          </div>
          <div className="p-3">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={siteData} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
                <XAxis type="number" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="site" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} width={130} />
                <Tooltip formatter={(v, name) => [v, name]} />
                <Bar dataKey="monthly" name="Monthly accrual" fill="#3370e8" radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Site table */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Site Detail</h3>
          <div className="alert-warning py-1 px-2">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            <span>Top 5 sites account for {Math.round(topConcentration / totalMonthly * 100)}% of monthly accrual — operationally fragile if any site underperforms.</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Site</th>
                <th>Region</th>
                <th>Eligible N</th>
                <th>Monthly Accrual</th>
                <th>Screen-fail Rate</th>
                <th>Yield %</th>
              </tr>
            </thead>
            <tbody>
              {siteData.map((s, i) => (
                <tr key={i} className={i < 5 ? 'bg-brand-50/20' : ''}>
                  <td className="font-medium text-slate-800">{s.site}</td>
                  <td><span className="badge badge-slate">{s.region}</span></td>
                  <td className="tabular-nums">{s.eligible.toLocaleString()}</td>
                  <td className="tabular-nums font-semibold text-brand-600">{s.monthly}</td>
                  <td className={`tabular-nums ${s.screenFail > 0.4 ? 'text-amber-600 font-semibold' : 'text-slate-600'}`}>
                    {(s.screenFail * 100).toFixed(0)}%
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full">
                        <div className="h-full bg-brand-400 rounded-full" style={{ width: `${(s.monthly / 48) * 100}%` }} />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Region tiles */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Geographic Distribution</h3>
        </div>
        <div className="px-4 py-3 grid grid-cols-4 gap-3">
          {['Northeast', 'West', 'Midwest', 'South'].map(region => {
            const sites = siteData.filter(s => s.region === region);
            const total = sites.reduce((s, d) => s + d.monthly, 0);
            const pct = Math.round(total / totalMonthly * 100);
            return (
              <div key={region} className="bg-slate-50 border border-slate-200 rounded-md p-3 text-center">
                <div className="text-xs font-semibold text-slate-700">{region}</div>
                <div className="text-2xl font-bold tabular-nums text-brand-600 my-1">{total}</div>
                <div className="text-2xs text-slate-400">/month · {pct}% of total</div>
                <div className="text-2xs text-slate-400">{sites.length} sites</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
