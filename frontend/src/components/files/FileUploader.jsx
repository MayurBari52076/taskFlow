import { useRef, useState } from 'react';
import { FiPaperclip } from 'react-icons/fi';
import { fileService } from '../../services/fileService.js';

const ALLOWED_HINT = 'PDF, DOCX, PPT, XLSX, JS, PY, CPP, JAVA, HTML, CSS, ZIP, JPG, PNG, WEBP — up to 10MB';

export default function FileUploader({ taskId, onUploaded }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleFiles = async (fileList) => {
    const file = fileList[0];
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setError('');

    try {
      const uploaded = await fileService.uploadFile(taskId, file, setProgress);
      onUploaded(uploaded);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <div
        className={`file-uploader ${dragOver ? 'dragover' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        {uploading ? (
          <>
            <p className="file-uploader__text">Uploading... {progress}%</p>
            <div className="file-progress-bar">
              <div style={{ width: `${progress}%` }} />
            </div>
          </>
        ) : (
          <>
            <p className="file-uploader__text file-uploader__text--cta">
              <FiPaperclip aria-hidden="true" /> Click or drag a file here to upload
            </p>
            <p className="hint">{ALLOWED_HINT}</p>
          </>
        )}
        <input ref={inputRef} type="file" onChange={(e) => handleFiles(e.target.files)} />
      </div>
      {error && <p className="file-error" role="alert">{error}</p>}
    </div>
  );
}
