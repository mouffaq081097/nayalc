'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';

// Admin → Customers → Email sign-ups: the footer newsletter and launch
// waitlists (lib/emailSignups.js), with a CSV export for email campaigns.

const text = { color: 'var(--sp-text)' };
const secondary = { color: 'var(--sp-text-secondary)' };
const subdued = { color: 'var(--sp-text-subdued)' };
const fmtTime = (value) => new Date(value).toLocaleString('en-GB', { timeZone: 'Asia/Dubai', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function SubscribersPage() {
  const [source, setSource] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/subscribers${source ? `?source=${source}` : ''}`, { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'The sign-ups could not be loaded.');
      setData(json); setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [source]);
  useEffect(() => { load(); }, [load]);

  const sources = data?.sources || {};
  const total = Object.values(data?.counts || {}).reduce((a, b) => a + b, 0);
  const csvHref = `/api/admin/subscribers?format=csv${source ? `&source=${source}` : ''}`;

  return (
    <div className="space-y-4 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold" style={text}>Email sign-ups</h1>
          <p className="text-[13px]" style={secondary}>People who joined the newsletter or a launch list on the website.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={load} disabled={loading} className="sp-btn sp-btn-secondary"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} />Refresh</button>
          <a href={csvHref} className="sp-btn sp-btn-primary"><Download size={14} />Download CSV</a>
        </div>
      </div>

      {error && <div className="sp-card sp-card-pad text-[13px]" style={{ color: '#b42318' }}>{error}</div>}

      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sp-card sp-card-pad">
              <p className="text-[12px]" style={secondary}>All sign-ups</p>
              <p className="text-[22px] font-semibold mt-1" style={text}>{total}</p>
            </div>
            {Object.entries(sources).map(([key, label]) => (
              <div key={key} className="sp-card sp-card-pad">
                <p className="text-[12px]" style={secondary}>{label}</p>
                <p className="text-[22px] font-semibold mt-1" style={text}>{data.counts[key] || 0}</p>
              </div>
            ))}
          </div>

          <div className="sp-card overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 px-4 py-3" style={{ borderBottom: '1px solid var(--sp-border)' }}>
              {[['', 'All'], ...Object.entries(sources)].map(([key, label]) => (
                <button key={key || 'all'} type="button" onClick={() => setSource(key)} className={`sp-btn ${source === key ? 'sp-btn-primary' : 'sp-btn-secondary'}`} style={{ height: 30 }}>{label}</button>
              ))}
              <span className="ml-auto text-[12px]" style={subdued}>{data.signups.length} shown</span>
            </div>
            {data.signups.length === 0 ? (
              <p className="px-4 py-8 text-center text-[13px]" style={subdued}>No sign-ups yet.</p>
            ) : (
              <table className="w-full text-[13px]">
                <thead>
                  <tr style={secondary} className="text-left">
                    <th className="px-4 py-2 font-medium">Email</th>
                    <th className="px-4 py-2 font-medium">List</th>
                    <th className="px-4 py-2 font-medium">Signed up</th>
                  </tr>
                </thead>
                <tbody>
                  {data.signups.map((s) => (
                    <tr key={s.id} style={{ borderTop: '1px solid var(--sp-border)' }}>
                      <td className="px-4 py-2.5" style={text}>{s.email}</td>
                      <td className="px-4 py-2.5" style={secondary}>{sources[s.source] || s.source}</td>
                      <td className="px-4 py-2.5 whitespace-nowrap" style={secondary}>{fmtTime(s.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <p className="text-[12px]" style={subdued}>
            Before this page existed, newsletter sign-ups were not saved — only the welcome email was sent — so the list starts from today.
          </p>
        </>
      )}
    </div>
  );
}
