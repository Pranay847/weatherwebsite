export async function fetchWeatherData(city, desiredUnits = 'metric', apiKey) {
  if (!city) throw new Error('No city provided');
  if (!apiKey) throw new Error('Missing OpenWeather API key');
  const base = 'https://api.openweathermap.org/data/2.5';
  const params = `?q=${encodeURIComponent(city)}&appid=${apiKey}&units=${desiredUnits}`;

  const [curRes, foreRes] = await Promise.all([
    fetch(`${base}/weather${params}`),
    fetch(`${base}/forecast${params}`),
  ]);

  if (!curRes.ok) {
    const err = await curRes.json().catch(() => ({}));
    const error = new Error(err.message || (curRes.status === 404 ? 'City not found' : 'Failed to fetch weather'));
    // Lets the UI suggest another city only when the city was the problem,
    // not for a bad API key (401), rate limiting (429) or a server error.
    error.notFound = curRes.status === 404;
    throw error;
  }

  const curData = await curRes.json();
  const foreData = foreRes.ok ? await foreRes.json() : null;

  return { curData, foreData };
}
