import http from 'http';

const port = Number(process.env.PORT) || 3001;
const base = `http://127.0.0.1:${port}`;

function request(method, path, { headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, base);
    const data = body != null ? Buffer.from(body, 'utf8') : undefined;
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port || port,
        path: url.pathname + url.search,
        method,
        headers: {
          ...(data && {
            'Content-Type': 'application/json',
            'Content-Length': String(data.length),
          }),
          ...headers,
        },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          let parsed;
          try {
            parsed = JSON.parse(text);
          } catch {
            parsed = text;
          }
          resolve({ status: res.statusCode, body: parsed });
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function main() {
  const health = await request('GET', '/health');
  if (health.status !== 200 || health.body?.ok !== true) {
    console.error('FAIL /health', health);
    process.exit(1);
  }
  console.log('GET /health:', health.status, health.body);

  const payload = {
    event: 'customer.subscription.created',
    subscription: { customer: { email: 'test@example.com' } },
  };
  const raw = JSON.stringify(payload);

  const wh = await request('POST', '/webhooks/pocketsflow', {
    headers: {},
    body: raw,
  });
  if (wh.status !== 200 || wh.body !== 'OK') {
    console.error('FAIL POST /webhooks/pocketsflow', wh);
    process.exit(1);
  }
  console.log('POST /webhooks/pocketsflow:', wh.status, wh.body);

  console.log('\nAll endpoint checks passed.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
