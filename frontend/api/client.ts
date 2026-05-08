let csrfToken: string | null = null;

const API_URL = process.env.NEXT_PUBLIC_API_URL as string;

const fetchCsrfToken = async () => {
  const res = await fetch(`${API_URL}/csrf-token`, {
    credentials: "include",
  });

  const data = await res.json();
  csrfToken = data.csrfToken;
};

export const apiFetch = async <T = any>(
  url: string,
  options: RequestInit = {}
): Promise<T> => {
  const method = options.method || "GET";

  //  Always fetch CSRF for non-GET
  if (method !== "GET") {
    await fetchCsrfToken();
  }

  const makeRequest = () =>
    fetch(`${API_URL}${url}`, {
      ...options,
      credentials: "include",
      headers: {
        ...(options.body && !(options.body instanceof FormData)
  ? { "Content-Type": "application/json" }
  : {}),
        ...(csrfToken ? { "CSRF-Token": csrfToken } : {}),
         ...(options.headers || {}),
      },
      ...options,
    });

  let res = await makeRequest();

  // Retry once if CSRF expired
  if (res.status === 403) {
    await fetchCsrfToken();
    res = await makeRequest();
  }

 let data: any = null;

const text = await res.text();

// 🔥 detect non-JSON response
const isJson = res.headers
  .get("content-type")
  ?.includes("application/json");

  if (isJson) {
    try {
      data = text ? JSON.parse(text) : null;
    } catch (err) {
      console.error("❌ JSON parse error:", text);
      throw new Error("Invalid JSON response");
    }
  } else {
    if (!res.ok) {
      console.error("❌ Non-JSON error response:", text);
      throw new Error(text || `HTTP Error ${res.status}`);
    }
    // If it's successful but not JSON (like a 204 or plain text 200), return the text or null
    data = text ? text : null;
  }

  if (!res.ok) {
    throw new Error(data?.message || data?.error || (typeof data === 'string' ? data : `HTTP Error ${res.status}`));
  }

  return data as T;
};