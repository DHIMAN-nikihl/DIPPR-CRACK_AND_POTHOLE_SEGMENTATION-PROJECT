const express = require('express');

function createImageRoutes({ controller, uploadMiddleware }) {
  const router = express.Router();
  router.post('/process-image', ...uploadMiddleware, controller.processImage);
  return router;
}

module.exports = { createImageRoutes };
