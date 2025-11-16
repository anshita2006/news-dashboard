import React, { useEffect, useState } from "react";

const WeatherWidget = () => {
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=28.6139&longitude=77.209&current_weather=true`
    )
      .then((res) => res.json())
      .then((data) => setWeather(data.current_weather));
  }, []);

  return (
    <div
      style={{
        background: "white",
        borderRadius: "10px",
        padding: "10px",
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
      }}
    >
      {weather ? (
        <>
          <h4>🌤 Weather</h4>
          <p>Temp: {weather.temperature}°C</p>
          <p>Wind: {weather.windspeed} km/h</p>
        </>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
};

export default WeatherWidget;
