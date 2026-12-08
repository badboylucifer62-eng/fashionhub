import { GoogleGenAI, Type } from '@google/genai';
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
const AI_TEXT_MODEL = 'gemini-4-hydrogen';
const AI_IMAGE_MODEL = 'gemini-3.1-flash-lite-image';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/ai/status', (_req, res) => {
    const client = getGeminiClient();
    res.json({
      configured: Boolean(client),
      textModel: AI_TEXT_MODEL,
      imageModel: AI_IMAGE_MODEL,
    });
  });

  app.post('/api/ai/design-concept', async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server. Add it in environment secrets to enable live AI design generation.',
        });
        return;
      }

      const body = req.body ?? {};
      const department = typeof body.department === 'string' ? body.department.trim().slice(0, 30) : 'Unisex';
      const style = typeof body.style === 'string' ? body.style.trim().slice(0, 40) : 'Luxury';
      const garmentType = typeof body.garmentType === 'string' ? body.garmentType.trim().slice(0, 60) : 'Tailored Ensemble';
      const fabric = typeof body.fabric === 'string' ? body.fabric.trim().slice(0, 80) : 'Mulberry Silk & Belgian Linen';
      const colorTheme = typeof body.colorTheme === 'string' ? body.colorTheme.trim().slice(0, 80) : 'Obsidian Black & Champagne Gold';
      const pattern = typeof body.pattern === 'string' ? body.pattern.trim().slice(0, 50) : 'Architectural Solid';
      const season = typeof body.season === 'string' ? body.season.trim().slice(0, 40) : 'All-Season';
      const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 300) : '';

      const prompt = [
        `Design an original haute couture / international luxury fashion garment concept for "${garmentType}" (${department} department).`,
        `Style Direction: ${style}. Season: ${season}.`,
        `Primary Fabric Pairing: ${fabric}. Color Palette: ${colorTheme}. Surface Pattern: ${pattern}.`,
        notes ? `Client Brief: ${notes}` : '',
        'Provide refined atelier construction notes, hex color swatches, pairing suggestions, and crisp editorial copy.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: AI_TEXT_MODEL,
        contents: prompt,
        config: {
          systemInstruction:
            'You are the Head Creative Director of Fashion Hub Atelier. Respond concisely in structured JSON only with authentic textile construction details.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              silhouetteNotes: { type: Type.STRING },
              fabricRecommendation: { type: Type.STRING },
              patternDetail: { type: Type.STRING },
              occasionFit: { type: Type.STRING },
              palette: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    hex: { type: Type.STRING },
                  },
                  required: ['name', 'hex'],
                },
              },
              stylingTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              searchKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'title',
              'summary',
              'silhouetteNotes',
              'fabricRecommendation',
              'patternDetail',
              'occasionFit',
              'palette',
              'stylingTips',
              'searchKeywords',
            ],
          },
        },
      });

      const rawText = response.text || '{}';
      const concept = JSON.parse(rawText);
      res.json({ concept, model: AI_TEXT_MODEL });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to generate AI fashion concept.';
      console.error('AI design-concept error:', msg);
      const status = msg.includes('403') || msg.includes('API key') ? 403 : 500;
      res.status(status).json({ error: msg });
    }
  });

  app.post('/api/ai/design-image', async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
        return;
      }

      const body = req.body ?? {};
      const title = typeof body.title === 'string' ? body.title.trim().slice(0, 100) : 'Luxury Garment';
      const department = typeof body.department === 'string' ? body.department.trim().slice(0, 30) : 'Atelier';
      const style = typeof body.style === 'string' ? body.style.trim().slice(0, 40) : 'Luxury';
      const fabric = typeof body.fabric === 'string' ? body.fabric.trim().slice(0, 80) : 'Silk and Wool';
      const colorTheme = typeof body.colorTheme === 'string' ? body.colorTheme.trim().slice(0, 80) : 'Obsidian and Champagne Gold';
      const pattern = typeof body.pattern === 'string' ? body.pattern.trim().slice(0, 50) : 'Clean Tailoring';

      const prompt = `High-fashion luxury studio product lookbook photograph of ${title} (${department} ${style} collection), crafted in ${fabric}, palette ${colorTheme}, pattern ${pattern}. Minimal warm travertine editorial backdrop, architectural studio lighting, crisp tailoring folds, no watermarks, no text labels.`;

      const response = await ai.models.generateContent({
        model: AI_IMAGE_MODEL,
        contents: prompt,
        config: {
          imageConfig: {
            aspectRatio: '3:4',
            imageSize: '1K',
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      let imageDataUrl = '';
      for (const part of parts) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType || 'image/png';
          imageDataUrl = `data:${mime};base64,${part.inlineData.data}`;
          break;
        }
      }

      if (!imageDataUrl) {
        res.status(502).json({
          error: 'Image model completed without returning an image payload. Verify your paid Gemini API key permissions for image generation.',
        });
        return;
      }

      res.json({ dataUrl: imageDataUrl, model: AI_IMAGE_MODEL });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to render AI garment visual.';
      console.error('AI design-image error:', msg);
      const status =
        msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('billing')
          ? 403
          : msg.includes('429')
          ? 429
          : 500;
      res.status(status).json({ error: msg });
    }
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
