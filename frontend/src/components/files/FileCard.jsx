import { useState } from 'react';
import {
  FaFilePdf, FaFileWord, FaFilePowerpoint, FaFileExcel,
  FaFileCode, FaFileArchive, FaFile,
} from 'react-icons/fa';

const IMAGE_TYPES = ['jpg', 'jpeg', 'png', 'webp'];

const TYPE_ICONS = {
  pdf: FaFilePdf, docx: FaFileWord, ppt: FaFilePowerpoint, pptx: FaFilePowerpoint, xlsx: FaFileExcel,
  cpp: FaFileCode, java: FaFileCode, js: FaFileCode, py: FaFileCode, html: FaFileCode, css: FaFileCode,
  zip: FaFileArchive,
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
  const TypeIcon = TYPE_ICONS[file.fileType] || FaFile;

  return (
    <>
      <div className="file-card">
        {isImage ? (
          <img className="file-thumb" src={file.fileUrl} alt={file.fileName} onClick={() => setZoomed(true)} />
        ) : (
          <div className="file-icon" data-ftype={file.fileType}>
            <TypeIcon size={18} aria-hidden="true" />
          </div>
        )}

        <span className="tag file-type">{file.fileType}</span>

        <div className="file-meta">
          <div className="file-name">{file.fileName}</div>
          <div className="file-sub">
            {file.uploader?.name} • {formatSize(file.fileSize)} • {new Date(file.uploadedAt).toLocaleDateString()}
          </div>
        </div>

        <div className="file-actions">
          <a href={file.fileUrl} target="_blank" rel="noopener noreferrer" download={file.fileName} className="btn btn-sm">
            Download
          </a>
          {canDelete && (
            <button className="btn btn-sm btn-danger delete" onClick={() => onDelete(file._id)}>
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
