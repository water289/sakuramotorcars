'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

type QueryResult = { results: unknown[]; count: number };

export default function AdminQueryPage() {
  const [selectedQuery, setSelectedQuery] = useState('');
  const [queries, setQueries] = useState<string[]>([]);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchQueries = async () => {
    const res = await fetch('/api/admin/query');
    if (res.ok) {
      const data = await res.json();
      setQueries(data.queries);
    }
  };

  const runQuery = async () => {
    if (!selectedQuery) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queryName: selectedQuery }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Query failed');
      } else {
        setResult(data);
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/admin/query');
      if (res.ok) {
        const data = await res.json();
        setQueries(data.queries);
      }
    })();
  }, []);

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / System</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Query Panel</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">Run predefined queries against the database.</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <div className="bg-[#111218] border border-white/5 rounded-[1px] p-6 mb-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[300px]">
              <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Select Query</label>
              <select
                value={selectedQuery}
                onChange={(e) => setSelectedQuery(e.target.value)}
                className="w-full bg-[#1C1E26] border border-white/10 text-[#F0EEE9] text-sm rounded-[1px] px-4 py-3"
              >
                <option value="">-- Choose a query --</option>
                {queries.map((q) => (
                  <option key={q} value={q}>{q}</option>
                ))}
              </select>
            </div>
            <button
              onClick={runQuery}
              disabled={!selectedQuery || loading}
              className="px-6 py-3 bg-[#C9A96E] text-[#080808] text-xs tracking-[0.2em] uppercase rounded-[1px] hover:bg-[#E8789A] transition-colors duration-200 disabled:opacity-50"
            >
              {loading ? 'Running...' : 'Run Query'}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-[#E8789A]/10 border border-[#E8789A]/30 rounded-[1px] p-4 mb-6">
            <p className="text-[#E8789A] text-sm">{error}</p>
          </div>
        )}

        {result && (
          <div className="bg-[#111218] border border-white/5 rounded-[1px] p-6">
            <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-4">Results: {result.count} documents</p>
            <pre className="text-[#F0EEE9] text-xs font-mono whitespace-pre-wrap overflow-x-auto max-h-[600px] overflow-y-auto">
              {JSON.stringify(result.results, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
