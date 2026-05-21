const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const port = Number(process.env.PORT || 8080);
const appColor = process.env.APP_COLOR || 'unknown';

let dbPool;

function buildDbConfig() {
  if (!process.env.DB_HOST) return null;
  return {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'acousticgene',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  };
}

async function initDb() {
  const config = buildDbConfig();
  if (!config) {
    console.warn('[boot] DB_HOST not configured, running without DB ping.');
    return;
  }
  dbPool = mysql.createPool(config);
  await dbPool.query('SELECT 1');
  console.log('[boot] Database connection pool initialized.');
}

app.use(express.json());

app.get('/health', async (_req, res) => {
  const payload = {
    status: 'ok',
    instance: appColor,
    timestamp: new Date().toISOString()
  };

  if (!dbPool) {
    payload.db = 'not_configured';
    return res.status(200).json(payload);
  }

  try {
    await dbPool.query('SELECT 1');
    payload.db = 'ok';
    return res.status(200).json(payload);
  } catch (error) {
    payload.db = 'degraded';
    payload.error = error.message;
    return res.status(500).json(payload);
  }
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'acousticgene-backend',
    instance: appColor
  });
});

app.get('/api/version', (_req, res) => {
  res.status(200).json({
    service: 'acousticgene-backend',
    instance: appColor,
    version: process.env.APP_VERSION || 'dev'
  });
});

(async () => {
  try {
    await initDb();
  } catch (error) {
    console.error('[boot] Failed to initialize database pool:', error.message);
  }

  app.listen(port, () => {
    console.log(`[boot] AcousticGene backend (${appColor}) listening on :${port}`);
  });
})();
