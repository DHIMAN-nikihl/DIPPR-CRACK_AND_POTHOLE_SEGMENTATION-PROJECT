const STATUS_BY_CODE = {
  NO_FILE: 400,
  INVALID_TYPE: 400,
  FILE_TOO_LARGE: 413,
  UNREADABLE_IMAGE: 422,
  PROCESSING_FAILED: 500,
};

class AppError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.status = STATUS_BY_CODE[code] || 500;
  }
}

module.exports = { AppError, STATUS_BY_CODE };
