import { useEffect, useState } from 'react';

export const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png'];

/** Validates and previews a file, then hands it up via onSelect(file | null). */
export default function ImageUploader({ onSelect, disabled }) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function handleChange(e) {
    const file = e.target.files?.[0];
    setError('');
    if (!file) return;
    if (!ALLOWED.includes(file.type)) {
      setPreview(null);
      onSelect(null);
      setError('Choose a JPEG or PNG image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setPreview(null);
      onSelect(null);
      setError('Image is larger than 5 MB.');
      return;
    }
    setPreview(URL.createObjectURL(file));
    onSelect(file);
  }

  return (
    <div className="uploader">
      <label className="file-label">
        <span>Upload road image</span>
        <input type="file" accept="image/jpeg,image/png" onChange={handleChange} disabled={disabled} />
      </label>
      {error && <p className="msg msg-error" role="alert">{error}</p>}
      {preview && <img className="preview" src={preview} alt="Selected road surface" />}
    </div>
  );
}
