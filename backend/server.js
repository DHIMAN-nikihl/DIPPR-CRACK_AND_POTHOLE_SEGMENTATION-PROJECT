const config = require('./config');
const { createApp } = require('./app');
const { createPythonService } = require('./services/pythonService');
const { cleanupOldOutputs } = require('./services/cleanup');

const processor = createPythonService({
  pythonBin: config.pythonBin,
  scriptPath: config.scriptPath,
  timeoutMs: config.processTimeoutMs,
});

const app = createApp({ processor });

const sweep = () => {
  try {
    cleanupOldOutputs(config.outputsDir, config.retentionMs);
  } catch (e) {
    console.error('cleanup failed:', e.message);
  }
};
sweep();
setInterval(sweep, config.retentionMs).unref();

app.listen(config.port, () => console.log(`API listening on http://localhost:${config.port}`));
