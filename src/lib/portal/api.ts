export class PortalApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function portalFetch<T>(url: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    cache: "no-store",
    signal,
    ...(body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new PortalApiError(data.error || "Something went wrong. Please try again.", response.status);
  return data as T;
}

export function portalErrorMessage(error: unknown) {
  return error instanceof PortalApiError ? error.message : "Couldn’t connect to the portal. Please try again.";
}
