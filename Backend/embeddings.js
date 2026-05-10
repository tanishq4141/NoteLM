import { Embeddings } from '@langchain/core/embeddings';
import { GoogleGenAI } from '@google/genai';

export class GeminiEmbeddings extends Embeddings {
  constructor(apiKey) {
    super({});
    this.ai = new GoogleGenAI({ apiKey });
  }

  async embedDocuments(texts) {
    const results = await Promise.all(
      texts.map(text =>
        this.ai.models.embedContent({
          model: 'gemini-embedding-001',
          contents: `task: question answering | query: ${text}`
        })
      )
    );
    return results.map(r => r.embeddings[0].values);
  }

  async embedQuery(text) {
    const result = await this.ai.models.embedContent({
      model: 'gemini-embedding-001',
      contents: `task: question answering | query: ${text}`
    });
    return result.embeddings[0].values;
  }
}