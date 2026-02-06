'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import styles from './page.module.css';

interface Document {
  id: string;
  file_name: string;
  file_type: string;
  summary: string;
  created_at: string;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    // Force fresh fetch on component mount
    console.log('Component mounted, fetching documents...');
    setDocuments([]); // Clear old state
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      // Use native fetch instead of axios + add timestamp to disable all caching
      const timestamp = new Date().getTime();
      const response = await fetch(`/api/documents?t=${timestamp}`, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });

      if (!response.ok) throw new Error('Failed to fetch');
      
      const data = await response.json();
      console.log('Fetched documents from API:', data);
      console.log('Document count:', data.length);
      data.forEach((doc: Document) => console.log('  -', doc.id, doc.file_name));
      
      setDocuments(data);
    } catch (err) {
      console.error('Failed to fetch documents:', err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
      setError('');
      setSuccess('');
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      setError('Please select a file');
      return;
    }

    if (!file.type.match(/(text\/plain|application\/pdf)/)) {
      setError('Only PDF and TXT files are allowed');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    setError('');

    try {
      await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccess('File uploaded and summarized successfully!');
      setFile(null);
      if (document.getElementById('fileInput')) {
        (document.getElementById('fileInput') as HTMLInputElement).value = '';
      }
      // Refresh the list and wait for it to complete
      await fetchDocuments();
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.response?.data?.error || 'Upload failed' : 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (docId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      await axios.delete(`/api/documents/${docId}`);
      setSuccess('Document deleted successfully');
      // Refresh the list and wait for it to complete
      await fetchDocuments();
    } catch (err) {
      console.error('Delete error:', err);
      setError(axios.isAxiosError(err) ? err.response?.data?.error || 'Failed to delete document' : 'Failed to delete document');
    }
  };

  return (
    <main className={styles.container}>
      <div className={styles.header}>
        <h1>📄 Document Summarizer</h1>
        <p>Upload PDF or TXT files to get AI-powered summaries</p>
      </div>

      <div className={styles.uploadSection}>
        <form onSubmit={handleUpload} className={styles.uploadForm}>
          <div className={styles.inputGroup}>
            <input
              id="fileInput"
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.txt"
              disabled={loading}
              className={styles.fileInput}
            />
            <label htmlFor="fileInput" className={styles.fileLabel}>
              {file ? file.name : 'Choose PDF or TXT file'}
            </label>
          </div>
          <button
            type="submit"
            disabled={loading || !file}
            className={styles.uploadBtn}
          >
            {loading ? 'Processing...' : 'Upload & Summarize'}
          </button>
        </form>

        {error && <div className={styles.error}>{error}</div>}
        {success && <div className={styles.success}>{success}</div>}
      </div>

      <div className={styles.documentsSection}>
        <h2>Uploaded Documents</h2>
        {documents.length === 0 ? (
          <p className={styles.emptyState}>No documents yet. Upload one to get started!</p>
        ) : (
          <div className={styles.documentsList}>
            {documents.map((doc) => (
              <div key={doc.id} className={styles.documentCard}>
                <div className={styles.cardHeader}>
                  <h3>{doc.file_name}</h3>
                  <span className={styles.fileType}>{doc.file_type}</span>
                </div>
                <div className={styles.summary}>
                  <strong>Summary:</strong>
                  <p>{doc.summary}</p>
                </div>
                <div className={styles.cardFooter}>
                  <small>{new Date(doc.created_at).toLocaleString()}</small>
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className={styles.deleteBtn}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
