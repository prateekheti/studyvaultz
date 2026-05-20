export function json(data, init = {}) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...(init.headers || {})
    }
  });
}

export function errorResponse(message, status = 400) {
  return json({ error: message }, { status });
}

export async function parseJson(req) {
  try {
    return await req.json();
  } catch {
    throw new Error("Invalid JSON body");
  }
}
