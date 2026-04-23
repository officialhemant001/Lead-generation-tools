import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, X, CheckCircle2 } from 'lucide-react';
import './ResumeUploader.css';

export default function ResumeUploader() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (f) => {
    if (f && (f.type === 'application/pdf' || f.name.endsWith('.pdf') || f.name.endsWith('.docx') || f.name.endsWith('.doc'))) {
      setFile(f);
      // Simulate upload
      setTimeout(() => setUploaded(true), 1500);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  };

  const removeFile = () => {
    setFile(null);
    setUploaded(false);
  };

  return (
    <div className="resume-uploader" id="resume-uploader">
      <h3 className="uploader-title">Resume / CV</h3>

      {!file ? (
        <div
          className={`drop-zone ${dragging ? 'dragging' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={(e) => handleFile(e.target.files[0])}
            hidden
          />
          <motion.div
            className="drop-icon"
            animate={{ y: dragging ? -8 : 0 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Upload size={32} />
          </motion.div>
          <p className="drop-text">
            <strong>Click to upload</strong> or drag and drop
          </p>
          <p className="drop-hint">PDF, DOC, DOCX (max 5MB)</p>
        </div>
      ) : (
        <motion.div
          className="file-preview"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="file-info">
            <div className="file-icon-wrapper">
              <FileText size={22} />
            </div>
            <div className="file-details">
              <span className="file-name">{file.name}</span>
              <span className="file-size">{(file.size / 1024).toFixed(1)} KB</span>
            </div>
          </div>
          <div className="file-actions">
            {uploaded ? (
              <span className="upload-success">
                <CheckCircle2 size={16} /> Uploaded
              </span>
            ) : (
              <div className="upload-progress">
                <div className="progress-bar">
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 1.5 }}
                  />
                </div>
              </div>
            )}
            <button className="remove-file" onClick={removeFile}>
              <X size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
