import { useState, useEffect } from 'react'

const API_KEY = 'a29c2b21c0827d35d92dbbd1dc4858fb'

const getWeatherConfig = (weatherMain, temp) => {
  const w = weatherMain?.toLowerCase()
  if (w?.includes('thunder')) return { bg: 'from-gray-950 via-zinc-900 to-gray-950', type: 'thunder' }
  if (w?.includes('snow')) return { bg: 'from-slate-700 via-blue-900 to-slate-800', type: 'snow' }
  if (w?.includes('rain') || w?.includes('drizzle')) return { bg: 'from-slate-900 via-blue-950 to-zinc-900', type: 'rain' }
  if (w?.includes('cloud')) return { bg: 'from-slate-800 via-zinc-800 to-slate-900', type: 'cloudy' }
  if (w?.includes('clear')) return {
    bg: temp > 30 ? 'from-orange-900 via-amber-950 to-orange-950' : 'from-blue-900 via-sky-950 to-blue-950',
    type: 'clear'
  }
  if (w?.includes('haze') || w?.includes('mist') || w?.includes('fog')) return { bg: 'from-zinc-800 via-slate-700 to-zinc-900', type: 'haze' }
  return { bg: 'from-gray-950 via-slate-900 to-gray-950', type: 'default' }
}

function RainAnimation() {
  return (
    <>
      {Array.from({ length: 60 }).map((_, i) => (
        <div
          key={i}
          className="rain-drop"
          style={{
            left: `${Math.random() * 100}%`,
            height: `${Math.random() * 15 + 8}px`,
            background: `rgba(186, 230, 253, ${Math.random() * 0.4 + 0.2})`,
            animationDuration: `${Math.random() * 0.6 + 0.5}s`,
            animationDelay: `${Math.random() * 3}s`,
          }}
        />
      ))}
    </>
  )
}

function SnowAnimation() {
  return (
    <>
      {Array.from({ length: 40 }).map((_, i) => (
        <div
          key={i}
          className="snow-flake"
          style={{
            left: `${Math.random() * 100}%`,
            fontSize: `${Math.random() * 8 + 6}px`,
            animationDuration: `${Math.random() * 5 + 4}s`,
            animationDelay: `${Math.random() * 6}s`,
          }}
        >
          ●
        </div>
      ))}
    </>
  )
}

function ThunderAnimation() {
  return (
    <>
      <RainAnimation />
      <div className="lightning-flash" />
    </>
  )
}

function SunAnimation({ temp }) {
  const color = temp > 30
    ? 'radial-gradient(circle, rgba(251,146,60,0.3), transparent 70%)'
    : 'radial-gradient(circle, rgba(147,197,253,0.2), transparent 70%)'
  return <div className="sun-glow" style={{ background: color }} />
}

function WeatherAnimation({ type, temp }) {
  if (type === 'rain') return <RainAnimation />
  if (type === 'snow') return <SnowAnimation />
  if (type === 'thunder') return <ThunderAnimation />
  if (type === 'clear') return <SunAnimation temp={temp} />
  return null
}

function App() {
  const [city, setCity] = useState('Hyderabad')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [forecast, setForecast] = useState(null)

  const fetchWeather = async (cityName) => {
    setLoading(true)
    setError(null)
    try {
      const [weatherRes, forecastRes] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=metric`)
      ])
      if (!weatherRes.ok) throw new Error('City not found')
      const weatherData = await weatherRes.json()
      const forecastData = await forecastRes.json()
      setWeather(weatherData)
      const daily = forecastData.list.filter(item => item.dt_txt.includes('12:00:00'))
      setForecast(daily)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchWeather('Hyderabad') }, [])

  const handleSearch = (e) => {
    if (e.key === 'Enter' && city.trim()) fetchWeather(city)
  }

  const getDayName = (dt_txt) => {
    return new Date(dt_txt).toLocaleDateString('en-US', { weekday: 'short' })
  }

  const config = weather
    ? getWeatherConfig(weather.weather[0].main, weather.main.temp)
    : { bg: 'from-gray-950 via-slate-900 to-gray-950', type: 'default' }

  return (
    <div className={`bg-gradient-to-br ${config.bg} min-h-screen flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden transition-all duration-1000`}>

      <WeatherAnimation type={config.type} temp={weather?.main?.temp} />

      <div className="relative z-10 w-full flex flex-col items-center">

        <h1 className="text-white text-4xl font-bold mb-8 drop-shadow-lg">
          Weather <span className="text-blue-300">Dashboard</span>
        </h1>

        <div className="w-full max-w-3xl mb-8">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={handleSearch}
            placeholder="Search any city... press Enter"
            className="w-full bg-white/10 backdrop-blur-md text-white px-6 py-4 rounded-2xl border border-white/20 focus:outline-none focus:border-white/40 transition-all duration-300 placeholder-white/30"
          />
        </div>

        {loading && <p className="text-white/50 text-lg">Loading...</p>}
        {error && <p className="text-red-400 text-lg">{error}</p>}

        {weather && !loading && (
          <div className="flex gap-4 w-full max-w-3xl">

            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-8 text-center flex-1 shadow-2xl">
              <p className="text-white/50 text-base mb-1">
                📍 {weather.name}, {weather.sys.country}
              </p>
              <p className="text-white text-8xl font-thin mb-2">
                {Math.round(weather.main.temp)}°
              </p>
              <p className="text-white/70 text-lg capitalize mb-1">
                {weather.weather[0].description}
              </p>
              <p className="text-white/40 text-sm mb-8">
                H: {Math.round(weather.main.temp_max)}° L: {Math.round(weather.main.temp_min)}°
              </p>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white/10 rounded-2xl p-4">
                  <p className="text-white/40 text-xs mb-1">FEELS LIKE</p>
                  <p className="text-white font-medium">{Math.round(weather.main.feels_like)}°</p>
                </div>
                <div className="bg-white/10 rounded-2xl p-4">
                  <p className="text-white/40 text-xs mb-1">HUMIDITY</p>
                  <p className="text-white font-medium">{weather.main.humidity}%</p>
                </div>
                <div className="bg-white/10 rounded-2xl p-4">
                  <p className="text-white/40 text-xs mb-1">WIND</p>
                  <p className="text-white font-medium">{Math.round(weather.wind.speed)} m/s</p>
                </div>
              </div>
            </div>

            {forecast && (
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 flex-1 shadow-2xl">
                <p className="text-white/40 text-xs font-medium tracking-widest uppercase mb-4">
                  5-Day Forecast
                </p>
                <div className="flex flex-col gap-2">
                  {forecast.map((day) => (
                    <div key={day.dt} className="flex items-center justify-between px-2 py-3 border-b border-white/10 last:border-0">
                      <p className="text-white/70 text-sm w-10">
                        {getDayName(day.dt_txt)}
                      </p>
                      <p className="text-white/50 text-sm capitalize flex-1 text-center">
                        {day.weather[0].description}
                      </p>
                      <p className="text-white font-medium text-sm">
                        {Math.round(day.main.temp)}°
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  )
}

export default App