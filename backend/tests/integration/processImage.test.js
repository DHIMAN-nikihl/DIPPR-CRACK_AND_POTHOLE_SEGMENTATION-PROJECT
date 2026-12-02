const request = require('supertest');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { createApp } = require('../../app');
const { AppError } = require('../../errors');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rds-int-'));
const fakeProcessor = { process: jest.fn() };
const app = createApp({
  processor: fakeProcessor,
  config: { uploadsDir: path.join(tmp, 'uploads'), outputsDir: path.join(tmp, 'outputs') },
});
const png = path.join(__dirname, '../fixtures/pothole.png');

beforeEach(() => fakeProcessor.process.mockReset());

test('200 with contract fields on success', async () => {
  fakeProcessor.process.mockResolvedValue({
    images: { mask: 'mask.png' },
    steps: [],
    analysis: { regionCount: 2 },
  });
  const res = await request(app).post('/api/process-image').attach('image', png);
  expect(res.status).toBe(200);
  expect(res.body).toMatchObject({ status: 'success', analysis: { regionCount: 2 } });
  expect(res.body.images.mask).toMatch(/^\/outputs\/[\w-]+\/mask\.png$/);
});

test('400 NO_FILE when no image is sent', async () => {
  const res = await request(app).post('/api/process-image');
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('NO_FILE');
});

test('400 INVALID_TYPE for non-image upload', async () => {
  const res = await request(app)
    .post('/api/process-image')
    .attach('image', Buffer.from('hello'), { filename: 'a.txt', contentType: 'text/plain' });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('INVALID_TYPE');
  expect(fakeProcessor.process).not.toHaveBeenCalled();
});

test('413 FILE_TOO_LARGE', async () => {
  const big = Buffer.alloc(6 * 1024 * 1024);
  const res = await request(app)
    .post('/api/process-image')
    .attach('image', big, { filename: 'big.png', contentType: 'image/png' });
  expect(res.status).toBe(413);
  expect(res.body.error.code).toBe('FILE_TOO_LARGE');
});

test('422 when processor reports an unreadable image', async () => {
  fakeProcessor.process.mockRejectedValue(new AppError('UNREADABLE_IMAGE', 'bad'));
  const res = await request(app).post('/api/process-image').attach('image', png);
  expect(res.status).toBe(422);
  expect(res.body.error.code).toBe('UNREADABLE_IMAGE');
});

test('500 PROCESSING_FAILED on unexpected error', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  fakeProcessor.process.mockRejectedValue(new Error('boom'));
  const res = await request(app).post('/api/process-image').attach('image', png);
  expect(res.status).toBe(500);
  expect(res.body.error.code).toBe('PROCESSING_FAILED');
});

test('404 for unknown routes and health check works', async () => {
  expect((await request(app).get('/api/nope')).status).toBe(404);
  expect((await request(app).get('/api/health')).body).toEqual({ status: 'ok' });
});
