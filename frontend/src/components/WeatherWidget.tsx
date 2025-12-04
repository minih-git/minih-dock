import React, { useState, useEffect } from 'react';
import './Widgets.css';

interface WeatherData {
  temperature: number;
  weathercode: number;
}

const WeatherWidget = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Using Open-Meteo API (no key required)
    // Defaulting to Beijing coordinates for demo if geolocation fails or is denied
    const fetchWeather = async (lat: number, lon: number) => {
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
        );
        const data = await res.json();
        setWeather(data.current_weather);
      } catch (error) {
        console.error('Failed to fetch weather:', error);
      } finally {
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeather(position.coords.latitude, position.coords.longitude);
        },
        () => {
          // Fallback to Beijing
          fetchWeather(39.9042, 116.4074);
        }
      );
    } else {
      fetchWeather(39.9042, 116.4074);
    }
  }, []);

  const getWeatherIcon = (code: number) => {
    if (code <= 3) return '☀️';
    if (code <= 48) return '☁️';
    if (code <= 67) return '🌧️';
    if (code <= 77) return '❄️';
    return '🌦️';
  };

  if (loading) return <div className="widget weather-widget">加载中...</div>;
  if (!weather) return <div className="widget weather-widget">天气不可用</div>;

  return (
    <div className="widget weather-widget">
      <div className="weather-icon">{getWeatherIcon(weather.weathercode)}</div>
      <div className="temperature">{weather.temperature}°C</div>
    </div>
  );
};

export default WeatherWidget;
