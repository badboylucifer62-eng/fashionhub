import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Razorpay public configuration status (never returns secret key)
  app.get('/api/payments/razorpay/config', (_req, res) => {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
    const configured = Boolean(keyId && keySecret);
    res.json({
      configured,
      keyId: configured ? keyId : null,
      currency: 'INR',
    });
  });

  // Create Razorpay order on server (or return sandbox-ready metadata when keys are not yet configured)
  app.post('/api/payments/razorpay/create-order', async (req, res) => {
    try {
      const { amountInPaise, receipt, notes } = req.body ?? {};
      if (typeof amountInPaise !== 'number' || !Number.isFinite(amountInPaise) || amountInPaise < 100 || amountInPaise > 500000000) {
        res.status(400).json({ error: 'Invalid order amount.' });
        return;
      }

      const safeReceipt = typeof receipt === 'string' && receipt.trim().length > 0
        ? receipt.trim().slice(0, 40)
        : `fh_rcpt_${Date.now()}`;

      const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
      const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';

      if (!keyId || !keySecret) {
        res.json({
          configured: false,
          mode: 'test_preparation',
          id: `order_prep_${crypto.randomBytes(6).toString('hex')}`,
          amount: Math.round(amountInPaise),
          currency: 'INR',
          receipt: safeReceipt,
        });
        return;
      }

      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(amountInPaise),
          currency: 'INR',
          receipt: safeReceipt,
          notes: notes && typeof notes === 'object' ? notes : {},
        }),
      });

      if (!rzpResponse.ok) {
        const errorText = await rzpResponse.text();
        res.status(502).json({ error: `Razorpay order creation failed: ${errorText}` });
        return;
      }

      const orderData = await rzpResponse.json();
      res.json({
        configured: true,
        mode: 'live_gateway',
        ...orderData,
      });
    } catch (error) {
      console.error('Razorpay create-order error:', error);
      res.status(500).json({ error: 'Unable to initialize Razorpay order.' });
    }
  });

  // Verify Razorpay payment signature using HMAC-SHA256
  app.post('/api/payments/razorpay/verify', (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {};
      if (
        typeof razorpay_order_id !== 'string' ||
        typeof razorpay_payment_id !== 'string' ||
        typeof razorpay_signature !== 'string'
      ) {
        res.status(400).json({ verified: false, error: 'Missing Razorpay verification fields.' });
        return;
      }

      const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
      if (!keySecret) {
        res.status(400).json({
          verified: false,
          error: 'RAZORPAY_KEY_SECRET is not configured on the server.',
        });
        return;
      }

      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const sigBuf = Buffer.from(razorpay_signature, 'utf8');
      const expBuf = Buffer.from(expectedSignature, 'utf8');

      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        res.status(400).json({ verified: false, error: 'Invalid Razorpay signature.' });
        return;
      }

      res.json({ verified: true, paymentId: razorpay_payment_id, orderId: razorpay_order_id });
    } catch (error) {
      console.error('Razorpay verify error:', error);
      res.status(500).json({ verified: false, error: 'Signature verification failed.' });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fashion Hub server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
