export async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (
      response.status === 404 &&
      ["/auth/forgot-password", "/auth/reset-password"].includes(path)
    ) {
      throw new Error(
        "This backend needs an update. Restart the Python server, then open http://127.0.0.1:8000/forgot-password and refresh.",
      );
    }
    if (response.status === 401 && !path.startsWith("/auth/")) {
      window.dispatchEvent(new Event("studentpulse:unauthorized"));
    }
    const message = Array.isArray(data.detail)
      ? data.detail
          .map((item) => `${item.loc.slice(1).join(" ")}: ${item.msg}`)
          .join(". ")
      : data.detail;
    throw new Error(
      message || `Request failed (${response.status}). Please try again.`,
    );
  }
  return data;
}
