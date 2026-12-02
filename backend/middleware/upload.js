const crypto = require('crypto');
const multer = require('multer');
const { AppError } = require('../errors');

/**
 * Returns [assignJobId, multerSingle]. Validates MIME type and size,
 * and names the stored file after a generated job id (never the client filename).
 */
function createUpload(config) {
  const assignJobId = (req, _res, next) => {
    req.jobId = crypto.randomUUID();
    next();
  };

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, config.uploadsDir),
    filename: (req, file, cb) => cb(null, `${req.jobId}${config.allowedMimeTypes[file.mimetype]}`),
  });

  const uploader = multer({
    storage,
    limits: { fileSize: config.maxFileSizeBytes, files: 1 },
    fileFilter: (_req, file, cb) => {
      if (config.allowedMimeTypes[file.mimetype]) return cb(null, true);
      return cb(new AppError('INVALID_TYPE', 'Only JPEG and PNG images are allowed.'));
    },
  }).single('image');

  const handle = (req, res, next) =>
    uploader(req, res, (err) => {
      if (!err) return next();
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('FILE_TOO_LARGE', 'Image exceeds the maximum allowed size.'));
      }
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        return next(new AppError('NO_FILE', 'No image uploaded. Use the "image" field.'));
      }
      return next(err);
    });

  return [assignJobId, handle];
}

module.exports = { createUpload };
