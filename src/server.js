const path = require('path');
const express = require('express');
const compression = require('compression');

function resolveSpeedometerRoot() {
  // In production, electron-builder places extraResources under process.resourcesPath
  const prodRoot = path.join(process.resourcesPath || '', 'speedometer');
  if (process.resourcesPath && process.resourcesPath.length) {
    return prodRoot;
  }
  // Development: serve directly from the checked-out repo
  // Try common locations relative to project root / this file
  const fs = require('fs');
  const devCandidates = [
    path.resolve(__dirname, '..', 'vendor', 'Speedometer'),
    path.resolve(process.cwd(), 'vendor', 'Speedometer')
  ];
  for (const p of devCandidates) {
    if (fs.existsSync(p)) return p;
  }
  // Fallback to current directory just in case
  return path.resolve(process.cwd(), 'vendor', 'Speedometer');
}

function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(compression());

  // Ensure correct mime type for .mjs files when served by Express.
  app.use((req, res, next) => {
    if (req.url.endsWith('.mjs')) {
      res.type('text/javascript');
    }
    next();
  });

  const root = resolveSpeedometerRoot();
  app.use(express.static(root, {
    extensions: ['html'],
    setHeaders: (res, filePath) => {
      // Avoid overly aggressive caching during development
      res.setHeader('Cache-Control', 'no-cache');
    }
  }));

  // Fallback to index.html for naked root
  app.get('/', (_req, res) => {
    res.sendFile(path.join(root, 'index.html'));
  });

  return new Promise((resolve, reject) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, port, url: `http://127.0.0.1:${port}/` });
    });
    server.on('error', reject);
  });
}

module.exports = { createServer };
