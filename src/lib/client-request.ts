export class HttpRequestError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
  }
}

export async function requestJson<T>(url: string, failureMessage: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: 'no-store', ...options });
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    const message = typeof data?.error === 'string' ? data.error : failureMessage;
    throw new HttpRequestError(message, response.status);
  }
  return data as T;
}
