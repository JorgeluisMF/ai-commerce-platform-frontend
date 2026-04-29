import { bareApi } from '@/services/api';
import type { RAGAnswerResponse } from '@/shared/types/api';

export async function askRag(payload: {
  question: string;
  top_k?: number;
  is_active?: boolean | null;
}): Promise<RAGAnswerResponse> {
  const { data } = await bareApi.post<RAGAnswerResponse>('/rag/ask', payload);
  return data;
}
