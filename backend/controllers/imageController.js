const fs = require('fs');
const path = require('path');
const { AppError } = require('../errors');

/** Depends only on an injected processor exposing process(inputPath, outputDir). */
function createImageController({ processor, config }) {
  const toUrl = (jobId, file) => `/outputs/${jobId}/${file}`;

  return {
    async processImage(req, res, next) {
      if (!req.file) return next(new AppError('NO_FILE', 'No image uploaded. Use the "image" field.'));
      const { jobId } = req;
      const outDir = path.join(config.outputsDir, jobId);
      try {
        const result = await processor.process(req.file.path, outDir);
        const images = Object.fromEntries(
          Object.entries(result.images || {}).map(([k, f]) => [k, toUrl(jobId, f)])
        );
        const steps = (result.steps || []).map((s) => ({ name: s.name, url: toUrl(jobId, s.file) }));
        return res.json({ status: 'success', jobId, images, steps, analysis: result.analysis });
      } catch (err) {
        return next(err);
      } finally {
        fs.promises.unlink(req.file.path).catch(() => {});
      }
    },
  };
}

module.exports = { createImageController };
