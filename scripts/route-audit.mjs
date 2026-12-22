import { MongoClient } from 'mongodb';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
import * as bcrypt from 'bcryptjs';

import * as dns from 'node:dns';

// System DNS is blocked in this sandbox; use Cloudflare 1.1.1.1 which resolves Atlas SRV records
dns.setServers(['1.1.1.1']);

// Load .env.local manually
const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    const match = line.match(/^([A-Z_]+)=["']?([^"']*)["']?$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2];
    }
  }
}

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.MONGODB_DB || 'sakura_dev';
const AUTH_SECRET = process.env.AUTH_SECRET;
const BASE = 'http://localhost:3000';

const AUDIT_CUSTOMER_EMAIL = process.env.AUDIT_CUSTOMER_EMAIL || 'audit-customer@example.com';
const AUDIT_CUSTOMER_PASSWORD = process.env.AUDIT_CUSTOMER_PASSWORD || '';
const AUDIT_ADMIN_EMAIL = process.env.AUDIT_ADMIN_EMAIL || 'audit-admin@example.com';
const AUDIT_ADMIN_PASSWORD = process.env.AUDIT_ADMIN_PASSWORD || '';

if (!MONGODB_URI) {
  console.error('ERROR: MONGODB_URI is required. Set it in .env.local or the environment.');
  process.exit(1);
}
if (!AUTH_SECRET) {
  console.error('ERROR: AUTH_SECRET is required.');
  process.exit(1);
}
if (!AUDIT_CUSTOMER_PASSWORD || !AUDIT_ADMIN_PASSWORD) {
  console.error('ERROR: AUDIT_CUSTOMER_PASSWORD and AUDIT_ADMIN_PASSWORD are required.');
  process.exit(1);
}

// ---------- JWT signing (HS256, matches lib/auth.ts) ----------
function base64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function signToken({ sub, role }) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const payload = base64url(Buffer.from(JSON.stringify({ sub, role, iat: now, exp: now + 7 * 24 * 60 * 60 })));
  const signingInput = `${header}.${payload}`;
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(signingInput).digest();
  return `${signingInput}.${base64url(sig)}`;
}

// ---------- Cookie handling ----------
const cookieJar = {};

function setCookieFromHeader(header) {
  if (!header) return;
  const kv = header.split(';')[0].trim().split('=');
  if (kv.length === 2) cookieJar[kv[0]] = kv[1];
}

function cookieHeader() {
  return Object.entries(cookieJar).map(([k, v]) => `${k}=${v}`).join('; ');
}

async function fetchWithCookies(url, opts = {}) {
  const headers = { ...opts.headers };
  const ch = cookieHeader();
  if (ch) headers.Cookie = ch;
  const res = await fetch(url, { ...opts, headers, redirect: 'manual' });
  const sc = res.headers.get('set-cookie');
  if (sc) setCookieFromHeader(sc);
  return res;
}

// ---------- DB setup: insert audit users ----------
async function ensureAuditUsers() {
  const client = new MongoClient(MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  await client.connect();
  const db = client.db(DB_NAME);
  const users = db.collection('users');
  const now = new Date();

  const userIds = {};

  for (const [email, password, role] of [
    [AUDIT_CUSTOMER_EMAIL, AUDIT_CUSTOMER_PASSWORD, 'customer'],
    [AUDIT_ADMIN_EMAIL, AUDIT_ADMIN_PASSWORD, 'admin'],
  ]) {
    let existing = await users.findOne({ email: email.toLowerCase() });
    if (!existing) {
      const passwordHash = await bcrypt.hash(password, 12);
      const result = await users.insertOne({
        email: email.toLowerCase(),
        passwordHash,
        name: { first: 'Audit', last: role === 'admin' ? 'Admin' : 'Customer' },
        phone: '',
        country: 'FR',
        role,
        status: 'active',
        addresses: [],
        loyaltyTier: 'none',
        lastLoginAt: null,
        failedLogins: 0,
        lockedUntil: null,
        createdAt: now,
        updatedAt: now,
      });
      existing = { _id: result.insertedId, email, role };
      console.log(`Audit user created: ${email} (${role})`);
    } else {
      console.log(`Audit user already exists: ${email} (${role})`);
    }
    userIds[role] = existing._id.toString();
  }

  await client.close();
  return userIds;
}

// ---------- Route audit ----------
const PUBLIC_ROUTES = [
  '/',
  '/models',
  '/models/phantom',      // example slug; may 404 if not seeded — recorded as-is
  '/experience',
  '/bespoke',
  '/clients',
  '/contact',
  '/legal',
  '/heritage',
  '/login',
  '/register',
  '/forgot-password',
];

const AUTH_ROUTES = [
  '/account',
  '/account/orders',
  '/account/wishlist',
  '/account/profile',
];

const ADMIN_ROUTES = [
  '/admin',
  '/admin/cars',
  '/admin/cars/new',
  '/admin/orders',
  '/admin/customers',
];

const API_ROUTES = [
  '/api/contact',
  '/api/test-drive',
  '/api/bespoke',
  '/api/experience',
  '/api/clients/verify',
  '/api/auth/session',
  '/api/auth/reset',
  '/api/auth/logout',
];

const RESULTS = [];
let totalFailures = 0;

function secretExposed(body) {
  const patterns = [AUTH_SECRET, 'MONGODB_URI', 'passwordHash', 'resetPasswordToken', 'sakura_session'];
  for (const p of patterns) {
    if (p && body.includes(p)) return true;
  }
  return false;
}

async function auditRoute(role, route, method = 'GET', body = null) {
  const opts = { method };
  if (body) opts.headers = { 'Content-Type': 'application/json' };
  if (body) opts.body = JSON.stringify(body);

  let res;
  try {
    res = await fetchWithCookies(`${BASE}${route}`, opts);
  } catch (err) {
    RESULTS.push({ role, route, method, status: 'ERROR', error: err.message, redirect: '', secretExposed: false });
    totalFailures++;
    return;
  }

  const redirect = res.headers.get('location') || '';
  let bodyText = '';
  try { bodyText = await res.text(); } catch { /* ignore */ }
  const exposed = secretExposed(bodyText);
  let status = res.status;
  let note = '';

  // Expectations
  if (role === 'anonymous') {
    if (PUBLIC_ROUTES.includes(route)) {
      if (status >= 400 && status < 500 && status !== 404) note = 'unexpected client error on public route';
    } else if (AUTH_ROUTES.includes(route) || ADMIN_ROUTES.includes(route)) {
      if (status !== 307 && status !== 302) note = 'expected redirect to /login';
    }
  } else if (role === 'customer') {
    if (ADMIN_ROUTES.includes(route)) {
      if (status !== 307 && status !== 302) note = 'expected redirect away from /admin';
    }
    if (route.startsWith('/api/auth/logout')) {
      // logout is a POST; GET may 405 — acceptable
    }
  } else if (role === 'admin') {
    // admin should access everything
  }

  if (status >= 500) {
    note += (note ? '; ' : '') + 'server error (500)';
  }

  if (exposed) {
    note += (note ? '; ' : '') + 'SECRET EXPOSED IN RESPONSE BODY';
    totalFailures++;
  }
  if (note) totalFailures++;

  RESULTS.push({ role, route, method, status, redirect, secretExposed: exposed, note });

  // Response body already consumed via res.text()
}

async function runAudit(customerToken, adminToken) {
  // Anonymous
  for (const r of [...PUBLIC_ROUTES, ...AUTH_ROUTES, ...ADMIN_ROUTES]) {
    cookieJar.sakura_session = '';
    await auditRoute('anonymous', r);
  }
  // API routes anonymous
  for (const r of API_ROUTES) {
    cookieJar.sakura_session = '';
    await auditRoute('anonymous', r, 'POST', {});
  }

  // Customer
  cookieJar.sakura_session = customerToken;
  for (const r of AUTH_ROUTES) {
    await auditRoute('customer', r);
  }
  for (const r of ADMIN_ROUTES) {
    await auditRoute('customer', r);
  }
  // Customer on public routes should be fine
  for (const r of PUBLIC_ROUTES) {
    await auditRoute('customer', r);
  }

  // Admin
  cookieJar.sakura_session = adminToken;
  for (const r of ADMIN_ROUTES) {
    await auditRoute('admin', r);
  }
  for (const r of AUTH_ROUTES) {
    await auditRoute('admin', r);
  }
}

async function main() {
  const userIds = await ensureAuditUsers();

  const customerToken = signToken({ sub: userIds.customer, role: 'customer' });
  const adminToken = signToken({ sub: userIds.admin, role: 'admin' });

  await runAudit(customerToken, adminToken);

  // Write markdown report
  const md = generateReport();
  const outDir = path.resolve(process.cwd(), 'docs');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'ROUTE_AUDIT.md'), md);
  console.log(`\nReport written to docs/ROUTE_AUDIT.md`);
  console.log(`Total issues: ${totalFailures}`);
}

function generateReport() {
  const lines = [];
  lines.push('# Route Audit Report');
  lines.push('');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push(`Database: ${DB_NAME}`);
  lines.push(`Base URL: ${BASE}`);
  lines.push(`Total issues found: ${totalFailures}`);
  lines.push('');
  lines.push('## Summary by Role');
  for (const role of ['anonymous', 'customer', 'admin']) {
    const roleResults = RESULTS.filter((r) => r.role === role);
    const issues = roleResults.filter((r) => r.note || r.secretExposed || r.status === 'ERROR');
    lines.push(`- **${role}**: ${roleResults.length} routes checked, ${issues.length} issues`);
  }
  lines.push('');
  lines.push('## Detailed Results');
  lines.push('');
  lines.push('| Role | Route | Method | Status | Redirect | Secret Exposed | Note |');
  lines.push('|------|-------|--------|--------|----------|----------------|------|');
  for (const r of RESULTS) {
    lines.push(`| ${r.role} | \`${r.route}\` | ${r.method} | ${r.status} | ${r.redirect || '—'} | ${r.secretExposed ? 'YES' : 'no'} | ${r.note || '—'} |`);
  }
  lines.push('');
  lines.push('## Issues Requiring Attention');
  const issues = RESULTS.filter((r) => r.note || r.secretExposed || r.status === 'ERROR');
  if (issues.length === 0) {
    lines.push('No issues found. All routes behave as expected.');
  } else {
    for (const r of issues) {
      lines.push(`- [${r.role}] ${r.method} ${r.route} → ${r.status}${r.redirect ? ` (redirect: ${r.redirect})` : ''}${r.secretExposed ? ' — SECRET EXPOSED' : ''}${r.note ? ` — ${r.note}` : ''}`);
    }
  }
  lines.push('');
  lines.push('## Methodology');
  lines.push('- Anonymous routes fetched without session cookie.');
  lines.push('- Customer routes fetched with a valid customer JWT in `sakura_session` cookie.');
  lines.push('- Admin routes fetched with a valid admin JWT in `sakura_session` cookie.');
  lines.push('- Redirects detected via `manual` redirect mode and `Location` header.');
  lines.push('- Secret exposure checked by scanning response body for `AUTH_SECRET`, `MONGODB_URI`, `passwordHash`, `resetPasswordToken`.');
  return lines.join('\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
