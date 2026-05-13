class VambeAPI {
  constructor() {
    this.baseURL = VAMBE_CONFIG.API_BASE_URL;
    this.headers = {
      "x-api-key": VAMBE_CONFIG.API_KEY,
      "Content-Type": "application/json",
    };
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: { ...this.headers, ...options.headers },
    });

    if (!response.ok) {
      throw new Error(`API error ${response.status}: ${response.statusText}`);
    }

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      return response.json();
    }
    return response.text();
  }

  async ping() {
    // /health/ping no tiene CORS desde browser; usamos un endpoint público real
    return this.request("/api/public/tags");
  }

  async get(path, params = {}) {
    const query = Object.entries(params)
      .filter(([, v]) => v !== "" && v !== null && v !== undefined)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join("&");
    const endpoint = query ? `${path}?${query}` : path;
    return this.request(endpoint, { method: "GET" });
  }
}

const vambeAPI = new VambeAPI();
