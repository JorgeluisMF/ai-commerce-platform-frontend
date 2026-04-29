import type { AxiosError } from 'axios';

import type { ApiErrorPayload } from '@/shared/types/api';

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  const ax = error as AxiosError<ApiErrorPayload>;
  const nested = ax.response?.data?.error?.message;
  if (typeof nested === 'string' && nested.length > 0) return nested;
  const flat = ax.response?.data?.message;
  if (typeof flat === 'string' && flat.length > 0) return flat;
  if (typeof ax.message === 'string' && ax.message.length > 0) return ax.message;
  return fallback;
}
