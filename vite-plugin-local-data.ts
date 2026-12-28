import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const ALLOWED_FILES = new Set([
  'profile',
  'roadmap',
  'daily-plan',
  'content-reading',
  'content-study',
  'progress',
  'mistakes',
]);

export function localDataPlugin(dataDir: string): Plugin {
  return {
    name: 'jlpt-local-data-api',
    configureServer(server) {
      server.middlewares.use('/api/data', (req, res, next) => {
        const urlPath = (req.url || '').split('?')[0].replace(/^\/+/, '');

        // GET /api/data/all -> returns all JSON files merged as an object
        if (req.method === 'GET' && (urlPath === '' || urlPath === 'all')) {
          try {
            const bundle: Record<string, unknown> = {};
            for (const name of ALLOWED_FILES) {
              const filePath = path.join(dataDir, `${name}.json`);
              if (fs.existsSync(filePath)) {
                bundle[name] = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
              }
            }
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify(bundle));
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: String(err) }));
          }
          return;
        }

        const fileKey = urlPath.replace(/\.json$/, '');
        if (!ALLOWED_FILES.has(fileKey)) {
          res.statusCode = 404;
          res.end(JSON.stringify({ error: `Unknown data file: ${fileKey}` }));
          return;
        }

        const filePath = path.join(dataDir, `${fileKey}.json`);

        if (req.method === 'GET') {
          try {
            const raw = fs.readFileSync(filePath, 'utf-8');
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(raw);
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: String(err) }));
          }
          return;
        }

        if (req.method === 'POST' || req.method === 'PUT') {
          const chunks: Buffer[] = [];
          req.on('data', (chunk) => chunks.push(chunk));
          req.on('end', () => {
            try {
              const body = Buffer.concat(chunks).toString('utf-8');
              const parsed = JSON.parse(body);
              fs.mkdirSync(dataDir, { recursive: true });
              fs.writeFileSync(filePath, JSON.stringify(parsed, null, 2) + '\n', 'utf-8');
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ ok: true, file: `${fileKey}.json`, savedAt: new Date().toISOString() }));
            } catch (err) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: String(err) }));
            }
          });
          return;
        }

        next();
      });
    },
  };
}
