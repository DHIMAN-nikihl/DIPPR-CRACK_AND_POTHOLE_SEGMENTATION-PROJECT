const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function ResultViewer({ images, analysis }) {
  return (
    <section className="panel" aria-labelledby="result-h">
      <h2 id="result-h">Result</h2>
      <div className="grid-3">
        <figure><img src={images.original} alt="Original" /><figcaption>Original</figcaption></figure>
        <figure><img src={images.mask} alt="Segmentation mask" /><figcaption>Mask</figcaption></figure>
        <figure><img src={images.overlay} alt="Damage overlay" /><figcaption>Overlay</figcaption></figure>
      </div>
      <p className="summary">
        <strong>{plural(analysis.regionCount, 'region')}</strong> found, covering {analysis.damagePercent}% of the image
        ({analysis.totalDamageAreaPx} px).
      </p>
      {analysis.regions.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>#</th><th>Type</th><th>Area (px)</th><th>Aspect ratio</th><th>Solidity</th></tr>
            </thead>
            <tbody>
              {analysis.regions.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td><td>{r.type}</td><td>{r.areaPx}</td><td>{r.aspectRatio}</td><td>{r.solidity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="note">
        Classical thresholding is sensitive to shadows, stains, road markings and lighting, so results can include
        false detections.
      </p>
    </section>
  );
}
