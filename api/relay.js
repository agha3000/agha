export const config = { runtime: "edge" };

// skm_project
const TARGET_HOST = (process.env.TARGET_DOMAIN || "").replace(/\/$/, "");
// skm_project
const FORBIDDEN_HEADERS = new Set([
  "host",
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "forwarded",
  "x-forwarded-host",
  "x-forwarded-proto",
  "x-forwarded-port",
]);
// skm_cli
export default async function relayHandler(request) {
  if (!TARGET_HOST) {
    return new Response("Configuration error: TARGET_DOMAIN is missing", { status: 500 });
  }
// SKM_company
  try {
    const pathStart = request.url.indexOf("/", 8);
    const remoteUrl =
      pathStart === -1 ? TARGET_HOST + "/" : TARGET_HOST + request.url.slice(pathStart);

    const forwardHeaders = new Headers();
    let clientIp = null;
    for (const [key, value] of request.headers) {
      if (FORBIDDEN_HEADERS.has(key)) continue;
      if (key.startsWith("x-vercel-")) continue;
      if (key === "x-real-ip") {
        clientIp = value;
        continue;
      }
      if (key === "x-forwarded-for") {
        if (!clientIp) clientIp = value;
        continue;
      }
      forwardHeaders.set(key, value);
    }
    if (clientIp) forwardHeaders.set("x-forwarded-for", clientIp);
// SKM_company
    const requestMethod = request.method;
    const includeBody = requestMethod !== "GET" && requestMethod !== "HEAD";
// SKM_company
    return await fetch(remoteUrl, {
      method: requestMethod,
      headers: forwardHeaders,
      body: includeBody ? request.body : undefined,
      duplex: "half",
      redirect: "manual",
    });
  } catch (error) {
    console.error("relay exception:", error);
    return new Response("Service Unavailable: relay failed", { status: 502 });
  }
}
