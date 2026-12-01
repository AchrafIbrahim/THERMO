const BASE = "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline";
const ELEMENTS = "datetime,datetimeEpoch,temp,tempmin,tempmax,feelslike,humidity,windspeed,uvindex,pressure,snow,precip,precipprob,icon,conditions,cloudcover";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/weather" || url.pathname === "/api/history") {
      if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });
      return url.pathname === "/api/weather" ? proxyTimeline(url, env, { include: "current,days,hours", ttl: 300 }) : proxyTimeline(url, env, { period: "yesterday", include: "days,hours", ttl: 3600 });
    }

    return env.ASSETS.fetch(request);
  },
};

async function proxyTimeline(url, env, { period = "", include, ttl }) {
  const location = url.searchParams.get("location");
  if (!location || location.length > 100) {
    return new Response("Bad request", { status: 400 });
  }

  const path = period ? `/${period}` : "";
  const target = new URL(`${BASE}/${encodeURIComponent(location)}${path}`);
  target.search = new URLSearchParams({
    unitGroup: "metric",
    include,
    elements: ELEMENTS,
    contentType: "json",
    key: env.VC_API_KEY,
  });

  const res = await fetch(target);
  const headers = { "Content-Type": res.headers.get("Content-Type") ?? "application/json" };
  if (res.ok) headers["Cache-Control"] = `public, max-age=${ttl}`;

  return new Response(res.body, { status: res.status, headers });
}
