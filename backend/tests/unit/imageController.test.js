const { createImageController } = require('../../controllers/imageController');

const config = { outputsDir: '/tmp/outputs' };
const mockRes = () => ({ json: jest.fn() });

test('calls next with NO_FILE when no file is present', async () => {
  const controller = createImageController({ processor: { process: jest.fn() }, config });
  const next = jest.fn();
  await controller.processImage({}, mockRes(), next);
  expect(next.mock.calls[0][0]).toMatchObject({ code: 'NO_FILE', status: 400 });
});

test('maps output filenames to URLs', async () => {
  const processor = {
    process: jest.fn().mockResolvedValue({
      images: { mask: 'mask.png' },
      steps: [{ name: 'grayscale', file: '01_gray.png' }],
      analysis: { regionCount: 0 },
    }),
  };
  const controller = createImageController({ processor, config });
  const res = mockRes();
  await controller.processImage({ jobId: 'abc', file: { path: '/tmp/does-not-exist.png' } }, res, jest.fn());
  expect(res.json).toHaveBeenCalledWith({
    status: 'success',
    jobId: 'abc',
    images: { mask: '/outputs/abc/mask.png' },
    steps: [{ name: 'grayscale', url: '/outputs/abc/01_gray.png' }],
    analysis: { regionCount: 0 },
  });
});

test('forwards processor errors to next', async () => {
  const err = new Error('boom');
  const controller = createImageController({ processor: { process: jest.fn().mockRejectedValue(err) }, config });
  const next = jest.fn();
  await controller.processImage({ jobId: 'abc', file: { path: '/tmp/x.png' } }, mockRes(), next);
  expect(next).toHaveBeenCalledWith(err);
});
