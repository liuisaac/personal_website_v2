const API_BASE =
  "https://npm-blast-radius-1067606820153.us-central1.run.app";

export async function GET(request, context) {
  const { path: segments } = await context.params;
  const path = Array.isArray(segments) ? segments.join("/") : "";
  const { search } = new URL(request.url);
  const target = `${API_BASE}/${path}${search}`;

  const upstream = await fetch(target, {
    headers: { Accept: "application/json" },
    next: { revalidate: 60 },
  });

  const body = await upstream.text();

  return new Response(body, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      "Content-Type": upstream.headers.get("Content-Type") ?? "application/json",
    },
    status: upstream.status,
  });
}
