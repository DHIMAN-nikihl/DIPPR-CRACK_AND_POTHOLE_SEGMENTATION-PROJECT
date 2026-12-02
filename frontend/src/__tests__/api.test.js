import { processImage } from '../services/api';

const file = () => new File(['x'], 'a.png', { type: 'image/png' });

afterEach(() => vi.restoreAllMocks());

test('returns parsed body on success and posts multipart to the API', async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: 'success' }) });
  vi.stubGlobal('fetch', fetchMock);
  await expect(processImage(file())).resolves.toEqual({ status: 'success' });
  const [url, opts] = fetchMock.mock.calls[0];
  expect(url).toBe('/api/process-image');
  expect(opts.method).toBe('POST');
  expect(opts.body.get('image')).toBeInstanceOf(File);
});

test('throws the API error message on failure', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 400, json: async () => ({ error: { message: 'Bad file' } }) }));
  await expect(processImage(file())).rejects.toThrow('Bad file');
});

test('throws a friendly message when the server is unreachable', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fail')));
  await expect(processImage(file())).rejects.toThrow(/cannot reach the server/i);
});
