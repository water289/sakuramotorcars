const BASE = 'https://sakuramotorcars.vercel.app';

const results = [];

async function test(name, fn) {
  try {
    const result = await fn();
    results.push({ name, status: 'PASS', detail: result });
    console.log(`PASS: ${name}`, result);
  } catch (e) {
    results.push({ name, status: 'FAIL', detail: e.message });
    console.error(`FAIL: ${name}`, e.message);
  }
}

// Extract server action ID from Next.js RSC payload
async function getActionId(pageUrl) {
  const res = await fetch(`${BASE}${pageUrl}`);
  const html = await res.text();
  // Look for server action IDs in the RSC payload
  // Next.js embeds action references like: S<hex-id>
  const matches = html.match(/S([0-9a-f]+)/g);
  if (matches && matches.length > 0) {
    return matches[0];
  }
  return null;
}

// Call a Next.js server action
async function callServerAction(pageUrl, actionId, formData) {
  const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substr(2, 16);
  const bodyParts = [];
  for (const [key, value] of Object.entries(formData)) {
    bodyParts.push(`--${boundary}`);
    bodyParts.push(`Content-Disposition: form-data; name="${key}"`);
    bodyParts.push('');
    bodyParts.push(value);
  }
  bodyParts.push(`--${boundary}--`);
  bodyParts.push('');

  const res = await fetch(`${BASE}${pageUrl}`, {
    method: 'POST',
    headers: {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'Next-Action': actionId,
      'Accept': 'text/x-component',
    },
    body: bodyParts.join('\r\n'),
  });

  const text = await res.text();
  return { status: res.status, body: text };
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

  // 2. Try to register 2 users via server actions
  console.log('\n--- Attempting user registration via server actions ---');

  const registerActionId = await getActionId('/register');
  console.log('Register action ID:', registerActionId);

  if (registerActionId) {
    await test('Register user 1 (server action)', async () => {
      const result = await callServerAction('/register', registerActionId, {
        email: 'testuser1@sakura-motorcars.com',
        password: 'TestPassword123!',
        confirmPassword: 'TestPassword123!',
        firstName: 'Test',
        lastName: 'UserOne',
      });
      if (result.status !== 200) throw new Error(`HTTP ${result.status}: ${result.body}`);
      return result.body;
    });

    await test('Register user 2 (server action)', async () => {
      const result = await callServerAction('/register', registerActionId, {
        email: 'testuser2@sakura-motorcars.com',
        password: 'TestPassword456!',
        confirmPassword: 'TestPassword456!',
        firstName: 'Test',
        lastName: 'UserTwo',
      });
      if (result.status !== 200) throw new Error(`HTTP ${result.status}: ${result.body}`);
      return result.body;
    });
  } else {
    console.log('Could not find register action ID - skipping user registration via server actions');
  }

  // 3. Try to login via server actions to get session cookies
  console.log('\n--- Attempting login via server actions ---');

  const loginActionId = await getActionId('/login');
  console.log('Login action ID:', loginActionId);

  let cookieJar = {};

  if (loginActionId) {
    await test('Login user 1 (server action)', async () => {
      const res = await fetch(`${BASE}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Next-Action': loginActionId,
          'Accept': 'text/x-component',
        },
        body: 'email=testuser1%40sakura-motorcars.com&password=TestPassword123%21&next=%2Faccount',
      });
      const setCookie = res.headers.get('set-cookie') || '';
      const match = setCookie.match(/sakura_session=([^;]+)/);
      if (match) {
        cookieJar['user1'] = match[1];
        console.log('User 1 session cookie obtained');
      }
      const text = await res.text();
      return { status: res.status, hasCookie: !!match, body: text.substring(0, 200) };
    });

    await test('Login user 2 (server action)', async () => {
      const res = await fetch(`${BASE}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Next-Action': loginActionId,
          'Accept': 'text/x-component',
        },
        body: 'email=testuser2%40sakura-motorcars.com&password=TestPassword456%21&next=%2Faccount',
      });
      const setCookie = res.headers.get('set-cookie') || '';
      const match = setCookie.match(/sakura_session=([^;]+)/);
      if (match) {
        cookieJar['user2'] = match[1];
        console.log('User 2 session cookie obtained');
      }
      const text = await res.text();
      return { status: res.status, hasCookie: !!match, body: text.substring(0, 200) };
    });
  }

  // 4. Test auth-required API routes with session cookies
  console.log('\n--- Testing auth-required APIs ---');

  if (cookieJar['user1']) {
    await test('POST /api/reviews (user 1)', async () => {
      const res = await fetch(`${BASE}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `sakura_session=${cookieJar['user1']}`,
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
          'Cookie': `sakura_session=${cookieJar['user1']}`,
        },
        body: JSON.stringify({ carId: 'phantom-grand-tourer' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(data));
      return data;
    });
  }

  if (cookieJar['user2']) {
    await test('POST /api/reviews (user 2)', async () => {
      const res = await fetch(`${BASE}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `sakura_session=${cookieJar['user2']}`,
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
  }

  // 5. Test logout
  if (cookieJar['user1']) {
    await test('POST /api/auth/logout (user 1)', async () => {
      const res = await fetch(`${BASE}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Cookie': `sakura_session=${cookieJar['user1']}`,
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
