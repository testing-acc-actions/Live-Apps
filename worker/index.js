const MAX_BODY_BYTES = 8 * 1024;

function jsonResponse(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/compare") {
      if (request.method !== "POST") {
        return jsonResponse(405, {
          status: "method_not_allowed",
          message: "Only POST requests are supported.",
        });
      }

      if (!env.LAMBDA_FUNCTION_URL || !env.SMARTCOMPARE_PROXY_SECRET) {
        return jsonResponse(503, {
          status: "service_not_configured",
          message: "The comparison service is not configured yet.",
        });
      }

      const declaredLength = Number(request.headers.get("Content-Length") || 0);
      if (declaredLength > MAX_BODY_BYTES) {
        return jsonResponse(413, {
          status: "request_too_large",
          message: "Request body exceeds the allowed size.",
        });
      }

      const body = await request.arrayBuffer();
      if (body.byteLength > MAX_BODY_BYTES) {
        return jsonResponse(413, {
          status: "request_too_large",
          message: "Request body exceeds the allowed size.",
        });
      }

      try {
        const upstream = await fetch(env.LAMBDA_FUNCTION_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-SmartCompare-Proxy-Secret": env.SMARTCOMPARE_PROXY_SECRET,
          },
          body,
          redirect: "manual",
        });

        return new Response(upstream.body, {
          status: upstream.status,
          headers: {
            "Content-Type":
              upstream.headers.get("Content-Type") || "application/json",
            "Cache-Control": "no-store",
          },
        });
      } catch {
        return jsonResponse(502, {
          status: "upstream_unavailable",
          message: "The comparison service could not be reached.",
        });
      }
    }

    return env.ASSETS.fetch(request);
  },
};
