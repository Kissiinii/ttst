export function getApiUrl() {
  return process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:3000";
}

export class ApiError extends Error {
  status: number;
  data: any;
  constructor(message: string, status: number, data: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

type FetchJsonOptions = {
  method?: "GET" | "POST" | "DELETE" | "PATCH";
  token?: string | null;
  body?: any;
};

export async function fetchJson<T>(path: string, options: FetchJsonOptions = {}): Promise<T> {
  const API_URL = getApiUrl();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const text = await res.text();
  let data: any = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const msg =
      (data && (data.message || data.error)) ||
      `Erro na API (${res.status})`;
    throw new ApiError(msg, res.status, data);
  }

  return data as T;
}
