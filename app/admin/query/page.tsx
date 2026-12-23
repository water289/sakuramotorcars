'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

type QueryResult = { results: unknown[]; count: number };

type Mode = 'predefined' | 'custom';

export default function AdminQueryPage() {
  const [mode, setMode] = useState<Mode>('predefined');
  const [selectedQuery, setSelectedQuery] = useState('');
  const [queries, setQueries] = useState<string[]>([]);
  const [collections, setCollections] = useState<string[]>([]);
  const [customCollection, setCustomCollection] = useState('cars');
  const [customFilter, setCustomFilter] = useState('{}');
  const [customOperation, setCustomOperation] = useState('find');
  const [customLimit, setCustomLimit] = useState('50');
  const [result, setResult] = useState<QueryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchMetadata = async () => {
    const res = await fetch('/api/admin/query');
    if (res.ok) {
      const data = await res.json();
      setQueries(data.queries);
      setCollections(data.collections);
    }
  };

  const runQuery = async () => {
    setLoading(true);
    setError('');
    try {
      if (mode === 'predefined') {
        if (!selectedQuery) return;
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
      } else {
        const res = await fetch('/api/admin/query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            collection: customCollection,
            filter: customFilter,
            operation: customOperation,
            limit: customLimit,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Query failed');
        } else {
          setResult(data);
        }
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetadata();
  }, []);

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / System</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Query Panel</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">Run predefined or custom MongoDB queries against the database.</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <div className="bg-[#111218] border border-white/5 rounded-[1px] p-6 mb-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[260px]">
              <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Mode</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setMode('predefined')}
                  className={`px-4 py-2 text-xs tracking-[0.2em] uppercase rounded-[1px] transition-colors duration-200 ${mode === 'predefined' ? 'bg-[#C9A96E] text-[#080808]' : 'bg-[#1C1E26] border border-white/10 text-[#8A8FA0]'}`}
                >
                  Predefined
                </button>
                <button
                  onClick={() => setMode('custom')}
                  className={`px-4 py-2 text-xs tracking-[0.2em] uppercase rounded-[1px] transition-colors duration-200 ${mode === 'custom' ? 'bg-[#C9A96E] text-[#080808]' : 'bg-[#1C1E26] border border-white/10 text-[#8A8FA0]'}`}
                >
                  Custom Query
                </button>
              </div>
            </div>

            {mode === 'predefined' && (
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
            )}

            {mode === 'custom' && (
              <>
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Collection</label>
                  <select
                    value={customCollection}
                    onChange={(e) => setCustomCollection(e.target.value)}
                    className="w-full bg-[#1C1E26] border border-white/10 text-[#F0EEE9] text-sm rounded-[1px] px-4 py-3"
                  >
                    {collections.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Operation</label>
                  <select
                    value={customOperation}
                    onChange={(e) => setCustomOperation(e.target.value)}
                    className="w-full bg-[#1C1E26] border border-white/10 text-[#F0EEE9] text-sm rounded-[1px] px-4 py-3"
                  >
                    <option value="find">find</option>
                    <option value="count">countDocuments</option>
                    <option value="aggregate">aggregate</option>
                  </select>
                </div>
                <div className="flex-1 min-w-[120px]">
                  <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Limit</label>
                  <input
                    type="number"
                    value={customLimit}
                    onChange={(e) => setCustomLimit(e.target.value)}
                    className="w-full bg-[#1C1E26] border border-white/10 text-[#F0EEE9] text-sm rounded-[1px] px-4 py-3"
                  />
                </div>
              </>
            )}

            <button
              onClick={runQuery}
              disabled={(mode === 'predefined' && !selectedQuery) || loading}
              className="px-6 py-3 bg-[#C9A96E] text-[#080808] text-xs tracking-[0.2em] uppercase rounded-[1px] hover:bg-[#E8789A] transition-colors duration-200 disabled:opacity-50"
            >
              {loading ? 'Running...' : 'Run Query'}
            </button>
          </div>
        </div>

        {mode === 'custom' && (
          <div className="bg-[#111218] border border-white/5 rounded-[1px] p-6 mb-6">
            <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Filter / Aggregation Pipeline (JSON)</label>
            <textarea
              value={customFilter}
              onChange={(e) => setCustomFilter(e.target.value)}
              className="w-full bg-[#0A0B10] border border-white/10 text-[#F0EEE9] text-sm font-mono rounded-[1px] px-4 py-3 min-h-[120px] resize-y"
              placeholder='Example: { "status": "pending" } or [{ "$group": { "_id": "$status", "count": { "$sum": 1 } } }]'
            />
            <p className="text-[#8A8FA0] text-xs mt-2">For aggregate, enter a JSON array pipeline. For find/count, enter a JSON filter object.</p>
          </div>
        )}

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
