const request = require('supertest');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawnSync } = require('child_process');
const config = require('../../config');
const { createApp } = require('../../app');
const { createPythonService } = require('../../services/pythonService');

const pythonOk =
  spawnSync(config.pythonBin, ['-c', 'import cv2, numpy']).status === 0;
const maybe = pythonOk ? describe : describe.skip;

maybe('real Python pipeline', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rds-real-'));
  const app = createApp({
    processor: createPythonService({ pythonBin: config.pythonBin, scriptPath: config.scriptPath }),
    config: { uploadsDir: path.join(tmp, 'uploads'), outputsDir: path.join(tmp, 'outputs') },
  });

  test('crack image yields regions and a servable overlay', async () => {
    const res = await request(app)
      .post('/api/process-image')
      .attach('image', path.join(__dirname, '../fixtures/crack.png'));
    expect(res.status).toBe(200);
    expect(res.body.analysis.regionCount).toBeGreaterThanOrEqual(1);
    expect((await request(app).get(res.body.images.overlay)).status).toBe(200);
  });

  test('corrupt image returns 422 UNREADABLE_IMAGE', async () => {
    const res = await request(app)
      .post('/api/process-image')
      .attach('image', path.join(__dirname, '../fixtures/corrupt.png'));
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('UNREADABLE_IMAGE');
  });
});
