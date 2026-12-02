import { useState } from 'react';
import ImageUploader from './components/ImageUploader.jsx';
import ResultViewer from './components/ResultViewer.jsx';
import ProcessingSteps from './components/ProcessingSteps.jsx';
import { processImage } from './services/api.js';

// status: idle | ready | processing | success | error
export default function App() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  function handleSelect(f) {
    setFile(f);
    setResult(null);
    setError('');
    setStatus(f ? 'ready' : 'idle');
  }

  async function handleProcess() {
    setStatus('processing');
    setResult(null);
    setError('');
    try {
      setResult(await processImage(file));
      setStatus('success');
    } catch (e) {
      setError(e.message);
      setStatus('error');
    }
  }

  const busy = status === 'processing';

  return (
    <main className="page">
      <header>
        <h1>Road damage segmentation</h1>
        <p>Find cracks and potholes in a road photo with classical image processing.</p>
      </header>

      <section className="panel">
        <ImageUploader onSelect={handleSelect} disabled={busy} />
        <button className="primary" onClick={handleProcess} disabled={!file || busy}>
          Process image
        </button>
        {busy && <p className="msg" role="status">Processing…</p>}
        {status === 'error' && <p className="msg msg-error" role="alert">{error}</p>}
      </section>

      {status === 'success' && result && (
        <>
          <ResultViewer images={result.images} analysis={result.analysis} />
          <ProcessingSteps steps={result.steps} />
        </>
      )}
    </main>
  );
}
