const fs = require('fs');
const os = require('os');
const path = require('path');
const { cleanupOldOutputs } = require('../../services/cleanup');

test('removes only job folders older than the retention window', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rds-'));
  fs.mkdirSync(path.join(dir, 'old'));
  fs.mkdirSync(path.join(dir, 'new'));
  const past = new Date(Date.now() - 2 * 3600 * 1000);
  fs.utimesSync(path.join(dir, 'old'), past, past);
  expect(cleanupOldOutputs(dir, 3600 * 1000)).toBe(1);
  expect(fs.existsSync(path.join(dir, 'old'))).toBe(false);
  expect(fs.existsSync(path.join(dir, 'new'))).toBe(true);
});
