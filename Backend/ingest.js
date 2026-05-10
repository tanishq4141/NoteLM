import 'dotenv/config';
import fs from 'fs/promises';
import path from 'path';
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { QdrantVectorStore } from '@langchain/qdrant';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { GeminiEmbeddings } from './embeddings.js';  // ← only this for embeddings

async function loadSourceDocuments(filePath, originalName) {
  const extension = path.extname(originalName).toLowerCase();

  if (extension === '.pdf') {
    const loader = new PDFLoader(filePath);
    return loader.load();
  }

  const text = await fs.readFile(filePath, 'utf8');
  return [
    {
      pageContent: text,
      metadata: { source: originalName, fileType: 'text' }
    }
  ];
}

export async function ingestDocument(filePath, originalName, collectionName) {
  const rawDocuments = await loadSourceDocuments(filePath, originalName);
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200
  });

  const chunks = await splitter.splitDocuments(rawDocuments);
  const embeddings = new GeminiEmbeddings(process.env.GEMINI_API_KEY);

  await QdrantVectorStore.fromDocuments(chunks, embeddings, {
    url: process.env.QDRANT_URL,
    apiKey: process.env.QDRANT_API_KEY,
    collectionName
  });

  return { chunkCount: chunks.length };
}