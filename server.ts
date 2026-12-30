import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getAppsScriptUrl(): string {
  return (
    process.env.APPS_SCRIPT_WEB_APP_URL ||
    process.env.VITE_APPS_SCRIPT_WEB_APP_URL ||
    ''
  ).trim();
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/config', (_req, res) => {
    const url = getAppsScriptUrl();
    res.json({
      hasAppsScriptUrl: Boolean(url && isValidHttpUrl(url)),
    });
  });

  app.get('/api/sheets', async (_req, res) => {
    const url = getAppsScriptUrl();
    if (!url || !isValidHttpUrl(url)) {
      res.status(503).json({
        ok: false,
        code: 'MISSING_URL',
        error:
          'Chưa cấu hình biến môi trường APPS_SCRIPT_WEB_APP_URL hoặc VITE_APPS_SCRIPT_WEB_APP_URL.',
      });
      return;
    }

    try {
      const response = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        headers: {
          Accept: 'application/json, text/plain;q=0.9, */*;q=0.8',
        },
      });

      if (!response.ok) {
        res.status(response.status).json({
          ok: false,
          code: 'UPSTREAM_ERROR',
          error: `Google Sheets API trả về mã lỗi HTTP ${response.status}.`,
        });
        return;
      }

      const rawText = await response.text();
      let payload: unknown;
      try {
        payload = JSON.parse(rawText);
      } catch {
        res.status(502).json({
          ok: false,
          code: 'INVALID_JSON',
          error:
            'Phản hồi từ Google Apps Script không phải JSON hợp lệ. Hãy kiểm tra quyền truy cập Web App là "Anyone".',
        });
        return;
      }

      res.json(payload);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Lỗi kết nối tới Google Sheets API.';
      res.status(502).json({
        ok: false,
        code: 'NETWORK_ERROR',
        error: message,
      });
    }
  });

  app.post('/api/save-result', async (req, res) => {
    const url = getAppsScriptUrl();
    if (!url || !isValidHttpUrl(url)) {
      res.status(503).json({
        ok: false,
        code: 'MISSING_URL',
        error: 'Chưa cấu hình APPS_SCRIPT_WEB_APP_URL.',
      });
      return;
    }

    if (!req.body || typeof req.body !== 'object') {
      res.status(400).json({
        ok: false,
        error: 'Payload JSON không hợp lệ.',
      });
      return;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        redirect: 'follow',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(req.body),
      });

      res.json({
        ok: response.ok || response.status === 302,
        status: response.status,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Không thể lưu kết quả vào Google Sheets.';
      res.status(502).json({
        ok: false,
        error: message,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduGuide AI server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
