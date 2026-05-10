import cors from 'cors';
import fs from 'fs';
import dotenv from 'dotenv';
import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { ingestDocument } from './ingest.js';
import { queryDocument } from './retrieval.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3001;
const uploadDir = path.join(__dirname, 'uploads');

fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({ dest: uploadDir });

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    message: 'Backend is running'
  });
});

app.post('/api/upload', upload.single('file'), async (request, response) => {
  try {
    if (!request.file) {
      return response.status(400).json({ error: 'No file uploaded' });
    }

    const collectionName = `doc-${Date.now()}`;
    await ingestDocument(request.file.path, request.file.originalname, collectionName);

    response.json({
      success: true,
      collectionName
    });
  } catch (error) {
    console.error(error);
    response.status(500).json({ error: error.message });
  }
});

app.post('/api/ask', async (request, response) => {
  try {
    const { question, collectionName } = request.body;

    if (!question || !collectionName) {
      return response.status(400).json({ error: 'question and collectionName are required' });
    }

    const answer = await queryDocument(question, collectionName);
    response.json({ answer });
  } catch (error) {
    console.error(error);
    response.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
