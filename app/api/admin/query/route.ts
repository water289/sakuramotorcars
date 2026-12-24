import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { sanitizeInput } from '@/lib/security';

const ALLOWED_COLLECTIONS = [
  'cars', 'orders', 'wishlists', 'reviews', 'testDrives',
  'commissions', 'contactMessages', 'subscribers', 'users', 'auditLogs',
];

// Parse a MongoDB shell command string into { collection, method, args, chain }
function parseCommand(cmd: string): { collection: string | null; method: string; args: unknown[]; chain: string[] } | null {
  const trimmed = cmd.trim();
  if (!trimmed) return null;

  // show collections / show dbs / show databases
  if (/^show\s+collections$/i.test(trimmed)) return { collection: null, method: 'showCollections', args: [], chain: [] };
  if (/^show\s+(dbs|databases)$/i.test(trimmed)) return { collection: null, method: 'showDbs', args: [], chain: [] };
  if (/^db$/i.test(trimmed)) return { collection: null, method: 'showDb', args: [], chain: [] };

  // db.dropDatabase()
  if (/^db\.dropDatabase\(\s*\)$/i.test(trimmed)) return { collection: null, method: 'dropDatabase', args: [], chain: [] };

  // db.createCollection("name")
  const createCollMatch = trimmed.match(/^db\.createCollection\(\s*"([^"]+)"\s*\)$/i);
  if (createCollMatch) return { collection: null, method: 'createCollection', args: [createCollMatch[1]], chain: [] };

  // db.<collection>.<method>(...) with optional chain
  const dbMatch = trimmed.match(/^db\.(\w+)\.(\w+)\(([\s\S]*)\)([\s\S]*)$/);
  if (!dbMatch) return null;

  const collection = dbMatch[1];
  const method = dbMatch[2];
  const argsStr = dbMatch[3].trim();
  const chainStr = dbMatch[4].trim();

  // Parse chain (e.g. .sort({...}).limit(5).pretty())
  const chain: string[] = [];
  // Handle .pretty() - mongosh display helper, no-op in driver
  const cleanChain = chainStr.replace(/\.pretty\(\s*\)/g, '');
  const chainRegex = /\.(\w+)\(([^)]*(?:\{[^}]*\}[^)]*)*)\)/g;
  let m;
  while ((m = chainRegex.exec(cleanChain)) !== null) {
    chain.push(m[1] + ':' + (m[2] || ''));
  }

  // Parse args - use Function constructor to evaluate MongoDB shell expressions
  const args: unknown[] = [];
  if (argsStr) {
    const topLevelArgs = splitTopLevel(argsStr);
    for (const arg of topLevelArgs) {
      const trimmedArg = arg.trim();
      if (trimmedArg === '') continue;
      try {
        // Try JSON first (handles standard JSON)
        args.push(JSON.parse(trimmedArg));
      } catch {
        try {
          // Fall back to evaluating as JavaScript expression (MongoDB shell syntax)
          // eslint-disable-next-line no-new-func
          const fn = new Function('return ' + trimmedArg);
          args.push(fn());
        } catch {
          // Last resort: try as number or string
          if (/^\d+$/.test(trimmedArg)) args.push(parseInt(trimmedArg));
          else if (trimmedArg.startsWith('"') && trimmedArg.endsWith('"')) args.push(trimmedArg.slice(1, -1));
          else args.push(trimmedArg);
        }
      }
    }
  }

  return { collection, method, args, chain };
}

function splitTopLevel(str: string): string[] {
  const result: string[] = [];
  let depth = 0;
  let current = '';
  let inString = false;
  let escape = false;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (escape) { current += ch; escape = false; continue; }
    if (ch === '\\') { current += ch; escape = true; continue; }
    if (ch === '"') { inString = !inString; current += ch; continue; }
    if (inString) { current += ch; continue; }
    if (ch === '{' || ch === '[' || ch === '(') { depth++; current += ch; continue; }
    if (ch === '}' || ch === ']' || ch === ')') { depth--; current += ch; continue; }
    if (ch === ',' && depth === 0) { result.push(current); current = ''; continue; }
    current += ch;
  }
  if (current.trim()) result.push(current);
  return result;
}

export async function POST(request: Request) {
  const user = await requireRole(['admin']);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const command = (body.command || '').trim();
  if (!command) {
    return NextResponse.json({ error: 'Missing command' }, { status: 400 });
  }

  const db = await getDb();

  // Handle multi-line scripts: split by semicolons/newlines, execute each
  const statements = command.split(/[;\n]/).map((s: string) => s.trim()).filter(Boolean);
  const allResults: unknown[] = [];

  for (const stmt of statements) {
    const parsed = parseCommand(stmt);
    if (!parsed) {
      return NextResponse.json({ error: `Could not parse: ${stmt}` }, { status: 400 });
    }

    try {
      let result: unknown;

      if (parsed.method === 'showCollections') {
        const colls = await db.listCollections().toArray();
        result = colls.map(c => c.name);
      } else if (parsed.method === 'showDbs' || parsed.method === 'showDatabases') {
        const adminDb = db.client.db('admin');
        const dbs = await adminDb.admin().listDatabases();
        result = dbs.databases.map(d => ({ name: d.name, sizeOnDisk: d.sizeOnDisk }));
      } else if (parsed.method === 'showDb') {
        result = db.databaseName;
      } else if (parsed.method === 'dropDatabase') {
        await db.dropDatabase();
        result = { ok: 1, dropped: db.databaseName };
      } else if (parsed.method === 'createCollection') {
        await db.createCollection(parsed.args[0] as string);
        result = { ok: 1, collection: parsed.args[0] };
      } else if (parsed.method === 'stats') {
        result = await db.command({ dbStats: 1 });
      } else if (parsed.method === 'getCollectionNames') {
        result = await db.listCollections().toArray().then(c => c.map(x => x.name));
      } else if (parsed.method === 'getCollectionInfos') {
        result = await db.listCollections().toArray();
      } else if (parsed.method === 'version') {
        result = { version: '7.x' };
      } else if (parsed.method === 'runCommand') {
        result = await db.command(parsed.args[0] as Record<string, unknown>);
      } else if (parsed.method === 'serverStatus') {
        const adminDb = db.client.db('admin');
        result = await adminDb.command({ serverStatus: 1 });
      } else {
        const collName = parsed.collection!;
        if (!ALLOWED_COLLECTIONS.includes(collName)) {
          return NextResponse.json({ error: `Collection '${collName}' is not allowed` }, { status: 400 });
        }
        const coll = db.collection(collName);

        switch (parsed.method) {
          case 'find': {
            let cursor = coll.find(parsed.args[0] || {});
            // Apply projection if second arg
            if (parsed.args[1]) cursor = cursor.project(parsed.args[1] as Record<string, unknown>);
            for (const c of parsed.chain) {
              const [m, argStr] = c.split(':');
              if (m === 'sort') {
                try { cursor = cursor.sort(JSON.parse(argStr)); } 
                catch { try { cursor = cursor.sort(new Function('return ' + argStr)()); } catch {} }
              }
              else if (m === 'limit') cursor = cursor.limit(parseInt(argStr));
              else if (m === 'skip') cursor = cursor.skip(parseInt(argStr));
              else if (m === 'project') {
                try { cursor = cursor.project(JSON.parse(argStr)); }
                catch { try { cursor = cursor.project(new Function('return ' + argStr)()); } catch {} }
              }
              else if (m === 'explain') {
                // Handle explain: execute explain instead of normal find
                const explainResult = await cursor.explain('executionStats');
                result = explainResult;
                // Skip the normal toArray
                cursor = null as any;
              }
            }
            if (cursor) {
              const docs = await cursor.limit(100).toArray();
              result = docs;
            }
            break;
          }
          case 'findOne': {
            result = await coll.findOne(parsed.args[0] || {});
            break;
          }
          case 'countDocuments': {
            result = await coll.countDocuments(parsed.args[0] || {});
            break;
          }
          case 'distinct': {
            result = await coll.distinct(parsed.args[0] as string, parsed.args[1] || {});
            break;
          }
          case 'aggregate': {
            const pipeline = Array.isArray(parsed.args[0]) ? parsed.args[0] : [parsed.args[0]];
            result = await coll.aggregate(pipeline).toArray();
            break;
          }
          case 'insertOne': {
            const r = await coll.insertOne(parsed.args[0] as Record<string, unknown>);
            result = { acknowledged: r.acknowledged, insertedId: r.insertedId };
            break;
          }
          case 'insertMany': {
            const r = await coll.insertMany(parsed.args[0] as Record<string, unknown>[]);
            result = { acknowledged: r.acknowledged, insertedCount: r.insertedCount, insertedIds: r.insertedIds };
            break;
          }
          case 'updateOne': {
            const r = await coll.updateOne(parsed.args[0] as Record<string, unknown>, parsed.args[1] as Record<string, unknown>);
            result = { acknowledged: r.acknowledged, matchedCount: r.matchedCount, modifiedCount: r.modifiedCount, upsertedId: r.upsertedId };
            break;
          }
          case 'updateMany': {
            const r = await coll.updateMany(parsed.args[0] as Record<string, unknown>, parsed.args[1] as Record<string, unknown>);
            result = { acknowledged: r.acknowledged, matchedCount: r.matchedCount, modifiedCount: r.modifiedCount, upsertedId: r.upsertedId };
            break;
          }
          case 'deleteOne': {
            const r = await coll.deleteOne(parsed.args[0] as Record<string, unknown>);
            result = { acknowledged: r.acknowledged, deletedCount: r.deletedCount };
            break;
          }
          case 'deleteMany': {
            const r = await coll.deleteMany(parsed.args[0] as Record<string, unknown>);
            result = { acknowledged: r.acknowledged, deletedCount: r.deletedCount };
            break;
          }
          case 'createIndex': {
            const r = await coll.createIndex(parsed.args[0] as any);
            result = { indexName: r };
            break;
          }
          case 'replaceOne': {
            const r = await coll.replaceOne(parsed.args[0] as Record<string, unknown>, parsed.args[1] as Record<string, unknown>);
            result = { acknowledged: r.acknowledged, matchedCount: r.matchedCount, modifiedCount: r.modifiedCount, upsertedId: r.upsertedId };
            break;
          }
          case 'findOneAndUpdate': {
            const r = await coll.findOneAndUpdate(parsed.args[0] as Record<string, unknown>, parsed.args[1] as Record<string, unknown>, parsed.args[2] as Record<string, unknown>);
            result = r;
            break;
          }
          case 'findOneAndReplace': {
            const r = await coll.findOneAndReplace(parsed.args[0] as Record<string, unknown>, parsed.args[1] as Record<string, unknown>, parsed.args[2] as Record<string, unknown>);
            result = r;
            break;
          }
          case 'findOneAndDelete': {
            const r = await coll.findOneAndDelete(parsed.args[0] as Record<string, unknown>);
            result = r;
            break;
          }
          case 'estimatedDocumentCount': {
            result = await coll.estimatedDocumentCount();
            break;
          }
          case 'getIndexes':
          case 'indexes': {
            result = await coll.indexes();
            break;
          }
          case 'dropIndex': {
            const r = await coll.dropIndex(parsed.args[0] as any);
            result = { ok: 1, indexDropped: r };
            break;
          }
          case 'dropIndexes': {
            const r = await coll.dropIndexes();
            result = { ok: 1, indexesDropped: r };
            break;
          }
          case 'renameCollection': {
            const newName = parsed.args[0] as string;
            if (!ALLOWED_COLLECTIONS.includes(newName)) {
              // Allow renaming to a new collection name
            }
            await coll.rename(newName);
            result = { ok: 1, renamed: collName + ' -> ' + newName };
            break;
          }
          case 'stats': {
            result = await db.command({ collStats: collName });
            break;
          }
          case 'bulkWrite': {
            const r = await coll.bulkWrite(parsed.args[0] as any[]);
            result = { acknowledged: r.isOk(), insertedCount: r.insertedCount, matchedCount: r.matchedCount, modifiedCount: r.modifiedCount, deletedCount: r.deletedCount, upsertedCount: r.upsertedCount };
            break;
          }
          case 'explain': {
            // explain on a find: db.collection.find(filter).explain()
            result = await coll.find(parsed.args[0] || {}).explain('executionStats');
            break;
          }
          case 'toArray': {
            // No-op: find already returns array
            result = await coll.find(parsed.args[0] || {}).toArray();
            break;
          }
          case 'count': {
            // Deprecated, redirect to countDocuments
            result = await coll.countDocuments(parsed.args[0] || {});
            break;
          }
          default:
            return NextResponse.json({ error: `Unsupported method: ${parsed.method}` }, { status: 400 });
        }
      }

      allResults.push(result);
    } catch (error) {
      return NextResponse.json({ error: String(error), statement: stmt }, { status: 500 });
    }
  }

  return NextResponse.json({ results: allResults, count: allResults.length });
}

export async function GET() {
  const user = await requireRole(['admin']);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ collections: ALLOWED_COLLECTIONS });
}
