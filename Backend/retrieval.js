import 'dotenv/config';
import { QdrantVectorStore } from '@langchain/qdrant';
import { GoogleGenAI } from '@google/genai';
import { GeminiEmbeddings } from './embeddings.js';  // ← only this for embeddings
export async function queryDocument(userQuery, collectionName) {
  const embeddings = new GeminiEmbeddings(process.env.GEMINI_API_KEY);

  const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
    url: process.env.QDRANT_URL,
    apiKey: process.env.QDRANT_API_KEY,
    collectionName
  });

  const retriever = vectorStore.asRetriever({ k: 5 });
  const documents = await retriever.invoke(userQuery);

  const contextText = documents
    .map((document, index) => {
      const pageNumber = document.metadata?.loc?.pageNumber ?? '?';
      return `[Chunk ${index + 1} | Page ${pageNumber}]\n${document.pageContent}`;
    })
    .join('\n\n---\n\n');

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    config: { temperature: 0.2 },
    contents: userQuery,
    systemInstruction: `You are a precise document Q&A assistant.
Use only the provided document context.
If the answer is not in the context, say: "I couldn't find this information in the uploaded document."
Always cite chunk and page numbers when possible.

DOCUMENT CONTEXT:
${contextText}`
  });

  return response.text;
}