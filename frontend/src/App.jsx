import { useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '';
const api = async (path, options = {}) => {
  const base = API_BASE.replace(/\/$/, '');
  const url = base ? `${base}${path}` : path;
  const res = await fetch(url, options);
  let data = null;
  try { data = await res.json(); } catch (_) {}
  if (!res.ok) throw new Error(data?.error || `Request failed: ${res.status}`);
  return data;
};

export default function App() {
  const [uploading, setUploading] = useState(false);
  const [asking, setAsking] = useState(false);
  const [collectionName, setCollectionName] = useState('');
  const [uploadStatus, setUploadStatus] = useState('Upload a PDF or text file to begin.');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  async function uploadFile(event) {
    event.preventDefault();

    const fileInput = event.currentTarget.elements.namedItem('document');
    const file = fileInput?.files?.[0];

    if (!file) {
      setUploadStatus('Select a file first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setUploadStatus('Indexing document...');
    setAnswer('');

    try {
      const data = await api('/api/upload', {
        method: 'POST',
        body: formData
      });

      setCollectionName(data.collectionName);
      setUploadStatus(`Indexed successfully. Collection: ${data.collectionName}`);
    } catch (error) {
      setUploadStatus(error.message);
    } finally {
      setUploading(false);
    }
  }

  async function askQuestion(event) {
    event.preventDefault();

    if (!collectionName) {
      setAnswer('Upload a document first.');
      return;
    }

    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) {
      setAnswer('Enter a question first.');
      return;
    }

    setAsking(true);
    setAnswer('Thinking...');

    try {
      const data = await api('/api/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          question: trimmedQuestion,
          collectionName
        })
      });

      setAnswer(data.answer || 'No answer returned.');
    } catch (error) {
      setAnswer(error.message);
    } finally {
      setAsking(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">NotebookLM RAG app</p>
          <h1>Upload a document, then ask grounded questions.</h1>
          <p className="lede">
            The backend chunks, embeds, and stores your file in Qdrant, then
            answers only from the uploaded content.
          </p>
          <div className="status-row">
            <span className="status-pill">
              {collectionName ? 'Document ready' : 'Waiting for upload'}
            </span>
            <span className="status-text">{uploadStatus}</span>
          </div>
        </div>

        <div className="hero-panel">
          <div className="panel-label">Active collection</div>
          <code>{collectionName || 'None yet'}</code>
          <p>
            Upload a PDF or plain text file to create a new Qdrant collection
            for this session.
          </p>
        </div>
      </section>

      <section className="grid two-column">
        <article className="info-card">
          <p className="card-title">Step 1</p>
          <h2>Upload a document</h2>
          <form onSubmit={uploadFile} className="stack-form">
            <input name="document" type="file" accept=".pdf,.txt" />
            <button type="submit" disabled={uploading}>
              {uploading ? 'Indexing...' : 'Upload & Index'}
            </button>
          </form>
        </article>

        <article className="info-card">
          <p className="card-title">Step 2</p>
          <h2>Ask a question</h2>
          <form onSubmit={askQuestion} className="stack-form">
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="What does the document say about...?"
            />
            <button type="submit" disabled={asking || !collectionName}>
              {asking ? 'Thinking...' : 'Ask'}
            </button>
          </form>
          <div className="answer-box">{answer || 'Your grounded answer will appear here.'}</div>
        </article>
      </section>
    </main>
  );
}
