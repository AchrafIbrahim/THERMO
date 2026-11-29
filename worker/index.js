export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/weather") {
      if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });
      return handleWeather(url, env);
    }

    return env.ASSETS.fetch(request);
  },
};

async function handleWeather(url, env) {
  const location = url.searchParams.get("location");
  if (!location || location.length > 100) {
    return new Response("Bad request", { status: 400 });
  }

  const target = new URL(`https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(location)}`);
  target.search = new URLSearchParams({
    unitGroup: "metric",
    include: "current,days,hours,fcst",
    elements: "datetime,temp,tempmin,tempmax,feelslike,humidity,windspeed,uvindex,pressure,snow,precip,precipprob,icon,conditions,cloudcover",
    contentType: "json",
    key: env.VC_API_KEY,
  });

  const res = await fetch(target);
  const headers = { "Content-Type": res.headers.get("Content-Type") ?? "application/json" };
  if (res.ok) headers["Cache-Control"] = "public, max-age=300";

  return new Response(res.body, { status: res.status, headers }); // status asli diteruskan
}
