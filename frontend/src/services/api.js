/** The only module that talks to the backend. */
export async function processImage(file) {
  const body = new FormData();
  body.append('image', file);

  let res;
  try {
    res = await fetch('/api/process-image', { method: 'POST', body });
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) throw new Error(data?.error?.message || `Request failed (${res.status}).`);
  return data;
}
