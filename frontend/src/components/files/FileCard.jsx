import { useState } from 'react';

const IMAGE_TYPES = ['jpg', 'jpeg', 'png', 'webp'];

const TYPE_ICONS = {
  pdf: '📕', docx: '📄', ppt: '📊', pptx: '📊', xlsx: '📈',
  cpp: '💻', java: '💻', js: '💻', py: '💻', html: '💻', css: '💻',
  zip: '🗜️',
};

function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileCard({ file, canDelete, onDelete }) {
  const [zoomed, setZoomed] = useState(false);
  const isImage = IMAGE_TYPES.includes(file.fileType);

  return (
    <>
      <div className="file-card">
        {isImage ? (
          <img className="file-thumb" src={file.fileUrl} alt={file.fileName} onClick={() => setZoomed(true)} />
        ) : (
          <div className="file-icon">{TYPE_ICONS[file.fileType] || '📁'}</div>
        )}

        <div className="file-meta">
          <div className="file-name">{file.fileName}</div>
          <div className="file-sub">
            {file.uploader?.name} • {formatSize(file.fileSize)} • {new Date(file.uploadedAt).toLocaleDateString()}
          </div>
        </div>

        <div className="file-actions">
          <a href={file.fileUrl} target="_blank" rel="noopener noreferrer" download={file.fileName}>
            Download
          </a>
          {canDelete && (
            <button className="delete" onClick={() => onDelete(file._id)}>
              Delete
            </button>
          )}
        </div>
      </div>

      {zoomed && isImage && (
        <div className="image-lightbox" onClick={() => setZoomed(false)}>
          <img src={file.fileUrl} alt={file.fileName} />
        </div>
      )}
    </>
  );
}
