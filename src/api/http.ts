export async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const res = await fetch(url, { signal });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const reason =
      body && typeof body === 'object' && 'reason' in body ? String(body.reason) : res.statusText;
    throw new Error(`Open-Meteo request failed (${res.status}): ${reason}`);
  }
  return body;
}
