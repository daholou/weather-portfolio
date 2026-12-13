/** A non-OK reply from Open-Meteo; `reason` is the API's own (English) explanation. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly reason: string,
  ) {
    super(`Open-Meteo request failed (${status}): ${reason}`);
    this.name = 'ApiError';
  }
}

export async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const res = await fetch(url, { signal });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const reason =
      body && typeof body === 'object' && 'reason' in body ? String(body.reason) : res.statusText;
    throw new ApiError(res.status, reason);
  }
  return body;
}
