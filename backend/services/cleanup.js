const fs = require('fs');
const path = require('path');

/** Delete job folders in outputsDir older than retentionMs. Returns the number removed. */
function cleanupOldOutputs(outputsDir, retentionMs, now = Date.now()) {
  let removed = 0;
  for (const entry of fs.readdirSync(outputsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(outputsDir, entry.name);
    if (now - fs.statSync(full).mtimeMs > retentionMs) {
      fs.rmSync(full, { recursive: true, force: true });
      removed += 1;
    }
  }
  return removed;
}

module.exports = { cleanupOldOutputs };
