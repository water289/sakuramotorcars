'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

type QueryResult = { results: unknown[]; count: number };

const EXAMPLES = [
  { label: 'Show collections', cmd: 'show collections' },
  { label: 'Show databases', cmd: 'show dbs' },
  { label: 'Current database', cmd: 'db' },
  { label: 'All cars', cmd: 'db.cars.find()' },
  { label: 'Published cars', cmd: 'db.cars.find({status: "published"})' },
  { label: 'Cars with price > 100000', cmd: 'db.cars.find({pricing: {$exists: true}})' },
  { label: 'Count users', cmd: 'db.users.countDocuments()' },
  { label: 'Count orders by status', cmd: 'db.orders.aggregate([{$group: {_id: "$status", count: {$sum: 1}}}])' },
  { label: 'All orders', cmd: 'db.orders.find()' },
  { label: 'Reviews by rating', cmd: 'db.reviews.aggregate([{$group: {_id: "$rating", count: {$sum: 1}}}])' },
  { label: 'Test drives by status', cmd: 'db.testDrives.aggregate([{$group: {_id: "$status", count: {$sum: 1}}}])' },
  { label: 'Commissions by status', cmd: 'db.commissions.aggregate([{$group: {_id: "$status", count: {$sum: 1}}}])' },
  { label: 'Contact messages by status', cmd: 'db.contactMessages.aggregate([{$group: {_id: "$status", count: {$sum: 1}}}])' },
  { label: 'Subscribers count', cmd: 'db.subscribers.countDocuments()' },
  { label: 'Wishlists by car', cmd: 'db.wishlists.aggregate([{$group: {_id: "$carId", count: {$sum: 1}}}, {$sort: {count: -1}}])' },
  { label: 'All users', cmd: 'db.users.find()' },
  { label: 'All reviews', cmd: 'db.reviews.find()' },
  { label: 'All test drives', cmd: 'db.testDrives.find()' },
  { label: 'All commissions', cmd: 'db.commissions.find()' },
  { label: 'All messages', cmd: 'db.contactMessages.find()' },
  { label: 'All subscribers', cmd: 'db.subscribers.find()' },
  { label: 'All wishlists', cmd: 'db.wishlists.find()' },
  { label: 'All audit logs', cmd: 'db.auditLogs.find()' },
  { label: 'Distinct car statuses', cmd: 'db.cars.distinct("status")' },
  { label: 'Sort cars by price desc', cmd: 'db.cars.find().sort({pricing: -1}).limit(5)' },
];

export default function AdminQueryPage() {
  const [command, setCommand] = useState('');
  const [result, setResult] = useState<QueryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [collections, setCollections] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/admin/query');
      if (res.ok) {
        const data = await res.json();
        setCollections(data.collections);
      }
    })();
  }, []);

  const runCommand = async () => {
    if (!command.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command }),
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      runCommand();
    }
  };

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / System</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">MongoDB Shell</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">Run MongoDB shell commands directly against the database. Press Ctrl+Enter to execute.</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left: Command input */}
          <div className="lg:col-span-3">
            <div className="bg-[#111218] border border-white/5 rounded-[1px] p-6 mb-6">
              <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Command (mongosh syntax)</label>
              <textarea
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full bg-[#0A0B10] border border-white/10 text-[#F0EEE9] text-sm font-mono rounded-[1px] px-4 py-3 min-h-[160px] resize-y"
                placeholder={`// Examples:\n// db.cars.find({status: "published"})\n// db.orders.aggregate([{$group: {_id: "$status", count: {$sum: 1}}}])\n// db.users.countDocuments()\n// show collections\n// db.cars.distinct("status")`}
                spellCheck={false}
              />
              <div className="flex items-center justify-between mt-4">
                <p className="text-[#8A8FA0] text-xs">Supports: find, findOne, countDocuments, estimatedDocumentCount, distinct, aggregate, insertOne, insertMany, updateOne, updateMany, replaceOne, deleteOne, deleteMany, findOneAndUpdate, findOneAndDelete, bulkWrite, createIndex, dropIndex, getIndexes, stats, explain, renameCollection, drop, show collections, show dbs, db, createCollection, dropDatabase, getCollectionNames, runCommand, serverStatus, toArray, count, pretty</p>
                <button
                  onClick={runCommand}
                  disabled={!command.trim() || loading}
                  className="px-6 py-3 bg-[#C9A96E] text-[#080808] text-xs tracking-[0.2em] uppercase rounded-[1px] hover:bg-[#E8789A] transition-colors duration-200 disabled:opacity-50"
                >
                  {loading ? 'Running...' : 'Run (Ctrl+Enter)'}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-[#E8789A]/10 border border-[#E8789A]/30 rounded-[1px] p-4 mb-6">
                <p className="text-[#E8789A] text-sm font-mono">{error}</p>
              </div>
            )}

            {result && (
              <div className="bg-[#111218] border border-white/5 rounded-[1px] p-6">
                <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-4">Results: {result.count} document(s)</p>
                <pre className="text-[#F0EEE9] text-xs font-mono whitespace-pre-wrap overflow-x-auto max-h-[600px] overflow-y-auto">
                  {JSON.stringify(result.results, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Right: Quick examples */}
          <div className="lg:col-span-1">
            <div className="bg-[#111218] border border-white/5 rounded-[1px] p-4 sticky top-24">
              <h3 className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-3">Quick Examples</h3>
              <div className="space-y-1 max-h-[70vh] overflow-y-auto">
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex.label}
                    onClick={() => setCommand(ex.cmd)}
                    className="block w-full text-left px-3 py-2 text-xs text-[#8A8FA0] hover:text-[#F0EEE9] hover:bg-[#1C1E26] transition-colors duration-200 rounded-[1px]"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-white/5">
                <p className="text-[#8A8FA0] text-[0.6rem] tracking-wider uppercase mb-2">Collections</p>
                <div className="flex flex-wrap gap-1">
                  {collections.map((c) => (
                    <span key={c} className="text-[0.6rem] text-[#C9A96E] bg-[#C9A96E]/10 px-2 py-1 rounded-[1px]">{c}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
