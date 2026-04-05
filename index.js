const express = require('express');
const app = express();

// ─── Middleware ───────────────────────────────────────────
app.use(express.json());

// ─── Config ───────────────────────────────────────────────
const PORT = 3001;
const POCKETS_KEY = 'pk_live_43438c76e549306cf87090af3c37e90c8a20530e0bdc48ca';
const SUBSCRIPTION_ID = '69d289fc14fbbb32e39ac074';

// ─── Home Page ────────────────────────────────────────────
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>My App</title>
        <style>
          body { font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f5f5f5; }
          h1 { font-size: 2rem; }
          a.btn { background: #635bff; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-size: 1rem; margin-top: 20px; }
          a.btn:hover { background: #4b44cc; }
        </style>
      </head>
      <body>
        <h1>Welcome 👋</h1>
        <p>Subscribe to get access</p>
        <a class="btn" href="https://pocketsflowbio.pocketsflow.com/checkout?subscriptionId=${SUBSCRIPTION_ID}">
          Subscribe Now
        </a>
      </body>
    </html>
  `);
});

// ─── Success Page ─────────────────────────────────────────
app.get('/success', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Success</title>
        <style>
          body { font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f0fff4; }
          h1 { color: #22c55e; }
        </style>
      </head>
      <body>
        <h1>🎉 You're subscribed!</h1>
        <p>Thanks for subscribing. You now have full access.</p>
      </body>
    </html>
  `);
});

// ─── Cancel Page ──────────────────────────────────────────
app.get('/cancel', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Cancelled</title>
        <style>
          body { font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #fff5f5; }
          h1 { color: #ef4444; }
          a { color: #635bff; }
        </style>
      </head>
      <body>
        <h1>Payment Cancelled</h1>
        <p>No worries! <a href="/">Go back home</a></p>
      </body>
    </html>
  `);
});

// ─── Webhook ──────────────────────────────────────────────
app.get('/webhooks/pocketsflow', (req, res) => {
  res.status(200).send('OK');
});

app.post('/webhooks/pocketsflow', (req, res) => {
  const event = req.headers['x-pocketsflow-event'];
  const body = req.body;

  console.log('\n📦 Webhook received:', event);
  console.log('Customer:', body.customer.email);
  console.log('Amount:', body.amount, body.currency);

  switch (event) {
    case 'customer.subscription.updated':
      console.log('✅ Subscription updated/created:', body.customer.email);
      // TODO: grant access in your DB
      break;

    case 'customer.subscription.deleted':
      console.log('❌ Cancelled:', body.customer.email);
      // TODO: revoke access in your DB
      break;

    case 'invoice.payment_succeeded':
      console.log('💰 Payment success:', body.customer.email);
      // TODO: extend access / log renewal
      break;

    case 'invoice.payment_failed':
      console.log('⚠️  Payment failed:', body.customer.email);
      // TODO: notify user
      break;

    default:
      console.log('Unknown event:', event);
  }

  res.status(200).send('OK');
});

// ─── Start Server ─────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`📋 Webhook endpoint: http://localhost:${PORT}/webhooks/pocketsflow`);
});