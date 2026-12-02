const { spawn: nodeSpawn } = require('child_process');
const { AppError } = require('../errors');

/**
 * Adapter: exposes process(inputPath, outputDir) -> Promise<result>
 * on top of the Python CLI. `spawn` is injectable for tests.
 */
function createPythonService({ pythonBin, scriptPath, timeoutMs = 30000, spawn = nodeSpawn }) {
  return {
    process(inputPath, outputDir) {
      return new Promise((resolve, reject) => {
        let settled = false;
        const finish = (fn, value) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          fn(value);
        };

        const child = spawn(pythonBin, [scriptPath, '--input', inputPath, '--output-dir', outputDir]);
        const timer = setTimeout(() => {
          child.kill();
          finish(reject, new AppError('PROCESSING_FAILED', 'Processing timed out.'));
        }, timeoutMs);

        let out = '';
        let err = '';
        child.stdout.on('data', (d) => (out += d));
        child.stderr.on('data', (d) => (err += d));
        child.on('error', (e) => finish(reject, new AppError('PROCESSING_FAILED', `Cannot start Python: ${e.message}`)));
        child.on('close', (code) => {
          let json;
          try {
            json = JSON.parse(out);
          } catch {
            return finish(reject, new AppError('PROCESSING_FAILED', err.trim() || 'Invalid processor output.'));
          }
          if (code !== 0) {
            const e = json.error || {};
            return finish(reject, new AppError(e.code || 'PROCESSING_FAILED', e.message || err.trim()));
          }
          return finish(resolve, json);
        });
      });
    },
  };
}

module.exports = { createPythonService };
