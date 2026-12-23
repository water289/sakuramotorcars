const BASE = 'https://sakuramotorcars.vercel.app';

const results = [];
const cookies = {};

async function test(name, fn) {
  try {
    const result = await fn();
    results.push({ name, status: 'PASS', detail: result });
    console.log(`PASS: ${name}`, typeof result === 'string' ? result : JSON.stringify(result).slice(0, 200));
  } catch (e) {
    results.push({ name, status: 'FAIL', detail: e.message });
    console.error(`FAIL: ${name}`, e.message);
  }
}

async function main() {
  // 1. Test public API routes (no auth needed)
  await test('POST /api/test-drive', async () => {
    const res = await fetch(`${BASE}/api/test-drive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User One',
        email: 'testuser1@sakura-motorcars.com',
        phone: '+33 1 44 72 88 00',
        model: 'Sakura Phantom',
        message: 'Test drive request from production verification.',
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(data));
    return data;
  });

  await test('POST /api/contact', async () => {
    const res = await fetch(`${BASE}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User Two',
        email: 'testuser2@sakura-motorcars.com',
        subject: 'General Inquiry',
        message: 'This is a test contact message from production verification.',
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(data));
    return data;
  });

  await test('POST /api/bespoke', async () => {
    const res = await fetch(`${BASE}/api/bespoke`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Bespoke Client',
        email: 'bespoke@sakura-motorcars.com',
        phone: '+33 1 44 72 88 01',
        model: 'Sakura Kaze',
        budget: '250k-400k',
        country: 'FR',
        vision: 'A bespoke Sakura for production testing purposes.',
        date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(data));
    return data;
  });

  await test('POST /api/experience', async () => {
    const res = await fetch(`${BASE}/api/experience`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Experience Client',
        email: 'experience@sakura-motorcars.com',
        phone: '+33 1 44 72 88 02',
        model: 'Sakura Yama',
        experience: 'The Paris Drive',
        date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
        requirements: 'Production test booking.',
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(data));
    return data;
  });

  await test('POST /api/subscribers', async () => {
    const res = await fetch(`${BASE}/api/subscribers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'newsletter@sakura-motorcars.com' }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(data));
    return data;
  });

  // 2. Register 2 users via API
  console.log('\n--- Registering 2 users ---');

  await test('Register user 1 via /api/auth/register', async () => {
    const res = await fetch(`${BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'testuser1@sakura-motorcars.com',
        password: 'TestPassword123!',
        confirmPassword: 'TestPassword123!',
        firstName: 'Test',
        lastName: 'UserOne',
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(data));
    const setCookie = res.headers.get('set-cookie') || '';
    const match = setCookie.match(/sakura_session=([^;]+)/);
    if (match) cookies['user1'] = match[1];
    return data;
  });

  await test('Register user 2 via /api/auth/register', async () => {
    const res = await fetch(`${BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'testuser2@sakura-motorcars.com',
        password: 'TestPassword456!',
        confirmPassword: 'TestPassword456!',
        firstName: 'Test',
        lastName: 'UserTwo',
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(data));
    const setCookie = res.headers.get('set-cookie') || '';
    const match = setCookie.match(/sakura_session=([^;]+)/);
    if (match) cookies['user2'] = match[1];
    return data;
  });

  // 3. Login both users (to get fresh cookies if registration didn't set them)
  console.log('\n--- Logging in users ---');

  await test('Login user 1 via /api/auth/login', async () => {
    const res = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'testuser1@sakura-motorcars.com',
        password: 'TestPassword123!',
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(data));
    const setCookie = res.headers.get('set-cookie') || '';
    const match = setCookie.match(/sakura_session=([^;]+)/);
    if (match) cookies['user1'] = match[1];
    return data;
  });

  await test('Login user 2 via /api/auth/login', async () => {
    const res = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'testuser2@sakura-motorcars.com',
        password: 'TestPassword456!',
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(data));
    const setCookie = res.headers.get('set-cookie') || '';
    const match = setCookie.match(/sakura_session=([^;]+)/);
    if (match) cookies['user2'] = match[1];
    return data;
  });

  // 4. Test auth-required APIs
  console.log('\n--- Testing auth-required APIs ---');

  if (cookies['user1']) {
    await test('POST /api/reviews (user 1)', async () => {
      const res = await fetch(`${BASE}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `sakura_session=${cookies['user1']}`,
        },
        body: JSON.stringify({
          carId: 'phantom-grand-tourer',
          rating: 5,
          comment: 'Exceptional grand tourer from production test.',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(data));
      return data;
    });

    await test('POST /api/wishlist/toggle (user 1)', async () => {
      const res = await fetch(`${BASE}/api/wishlist/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `sakura_session=${cookies['user1']}`,
        },
        body: JSON.stringify({ carId: 'phantom-grand-tourer' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(data));
      return data;
    });
  }

  if (cookies['user2']) {
    await test('POST /api/reviews (user 2)', async () => {
      const res = await fetch(`${BASE}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `sakura_session=${cookies['user2']}`,
        },
        body: JSON.stringify({
          carId: 'kaze-sport-coupe',
          rating: 4,
          comment: 'Great sport coupé from production test.',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(data));
      return data;
    });

    await test('POST /api/wishlist/toggle (user 2)', async () => {
      const res = await fetch(`${BASE}/api/wishlist/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `sakura_session=${cookies['user2']}`,
        },
        body: JSON.stringify({ carId: 'kaze-sport-coupe' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(data));
      return data;
    });
  }

  // 5. Test logout
  if (cookies['user1']) {
    await test('POST /api/auth/logout (user 1)', async () => {
      const res = await fetch(`${BASE}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Cookie': `sakura_session=${cookies['user1']}`,
        },
      });
      const data = await res.json();
      return data;
    });
  }

  // 6. Summary
  console.log('\n=== TEST SUMMARY ===');
  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  console.log(`Total: ${results.length} | Passed: ${passed} | Failed: ${failed}`);
  results.forEach(r => {
    console.log(`  ${r.status === 'PASS' ? 'PASS' : 'FAIL'}: ${r.name}${r.status === 'FAIL' ? ' - ' + r.detail : ''}`);
  });
}

main().catch(console.error);
