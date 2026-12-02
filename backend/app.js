const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const defaultConfig = require('./config');
const { createUpload } = require('./middleware/upload');
const { errorHandler } = require('./middleware/errorHandler');
const { createImageController } = require('./controllers/imageController');
const { createImageRoutes } = require('./routes/imageRoutes');

/** Builds the Express app. Does not listen, so it can be tested with supertest. */
function createApp({ processor, config: overrides = {} }) {
  const config = { ...defaultConfig, ...overrides };
  fs.mkdirSync(config.uploadsDir, { recursive: true });
  fs.mkdirSync(config.outputsDir, { recursive: true });

  const app = express();
  app.use(cors({ origin: config.corsOrigin }));
  app.use('/outputs', express.static(config.outputsDir));

  const controller = createImageController({ processor, config });
  app.use('/api', createImageRoutes({ controller, uploadMiddleware: createUpload(config) }));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

  app.use((_req, res) => res.status(404).json({ status: 'error', error: { code: 'NOT_FOUND', message: 'Route not found.' } }));
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
