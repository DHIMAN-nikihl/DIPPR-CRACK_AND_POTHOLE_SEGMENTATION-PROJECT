const path = require('path');

const root = path.resolve(__dirname, '..');

module.exports = {
  port: Number(process.env.PORT) || 5000,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  pythonBin: process.env.PYTHON_BIN || 'python',
  scriptPath: path.resolve(root, '..', 'image-processing', 'image_processing.py'),
  processTimeoutMs: Number(process.env.PROCESS_TIMEOUT_MS) || 30000,
  maxFileSizeBytes: Number(process.env.MAX_FILE_SIZE_BYTES) || 5 * 1024 * 1024,
  allowedMimeTypes: { 'image/jpeg': '.jpg', 'image/png': '.png' },
  uploadsDir: path.join(root, 'uploads'),
  outputsDir: path.join(root, 'outputs'),
  retentionMs: Number(process.env.RETENTION_MS) || 60 * 60 * 1000,
};
