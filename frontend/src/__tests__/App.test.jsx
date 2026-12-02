import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';
import * as api from '../services/api';

const png = () => new File(['x'], 'r.png', { type: 'image/png' });
const choose = (file) => fireEvent.change(screen.getByLabelText(/upload road image/i), { target: { files: [file] } });
const processBtn = () => screen.getByRole('button', { name: /process image/i });

afterEach(() => vi.restoreAllMocks());

test('process button is disabled until a file is chosen', () => {
  render(<App />);
  expect(processBtn()).toBeDisabled();
  choose(png());
  expect(processBtn()).toBeEnabled();
});

test('rejects non-image files on the client', () => {
  render(<App />);
  choose(new File(['x'], 'a.txt', { type: 'text/plain' }));
  expect(screen.getByRole('alert')).toHaveTextContent(/jpeg or png/i);
  expect(processBtn()).toBeDisabled();
});

test('shows results after successful processing', async () => {
  vi.spyOn(api, 'processImage').mockResolvedValue({
    images: { original: '/o.png', mask: '/m.png', overlay: '/v.png' },
    steps: [{ name: 'grayscale', url: '/g.png' }],
    analysis: { regionCount: 2, totalDamageAreaPx: 100, damagePercent: 1.2, regions: [] },
  });
  render(<App />);
  choose(png());
  fireEvent.click(processBtn());
  expect(await screen.findByRole('status')).toHaveTextContent(/processing/i);
  expect(await screen.findByText(/2 regions/i)).toBeInTheDocument();
  expect(screen.getByAltText(/grayscale step/i)).toBeInTheDocument();
});

test('shows an error message when processing fails and allows retry', async () => {
  vi.spyOn(api, 'processImage').mockRejectedValue(new Error('Server down'));
  render(<App />);
  choose(png());
  fireEvent.click(processBtn());
  expect(await screen.findByText(/server down/i)).toBeInTheDocument();
  await waitFor(() => expect(processBtn()).toBeEnabled());
});

test('a new result replaces the previous one', async () => {
  const mk = (n) => ({
    images: { original: '/o.png', mask: '/m.png', overlay: '/v.png' }, steps: [],
    analysis: { regionCount: n, totalDamageAreaPx: 1, damagePercent: 0.1, regions: [] },
  });
  const spy = vi.spyOn(api, 'processImage').mockResolvedValueOnce(mk(3)).mockResolvedValueOnce(mk(1));
  render(<App />);
  choose(png());
  fireEvent.click(processBtn());
  expect(await screen.findByText(/3 regions/i)).toBeInTheDocument();
  fireEvent.click(processBtn());
  expect(await screen.findByText(/1 region\b/i)).toBeInTheDocument();
  expect(screen.queryByText(/3 regions/i)).toBeNull();
  expect(spy).toHaveBeenCalledTimes(2);
});
