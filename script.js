 const API_KEY = "168771779c71f3d64106d8a88376808a"; // 🔑 Replace this!

    const searchBtn = document.getElementById('searchBtn');
    const locBtn = document.getElementById('locBtn');
    const cityInput = document.getElementById('cityInput');
    const weatherCard = document.getElementById('weatherCard');
    const statusEl = document.getElementById('status');
    const emptyEl = document.getElementById('empty');
    const bg = document.body;

    const el = (id) => document.getElementById(id);

    function setStatus(msg, err = false) {
      statusEl.textContent = msg;
      statusEl.className = err ? "text-center text-sm text-red-300 mb-4" : "text-center text-sm text-blue-100 mb-4";
    }

    function setBackground(condition) {
      const map = {
        Clear: 'from-yellow-300 to-orange-400',
        Clouds: 'from-gray-400 to-gray-600',
        Rain: 'from-blue-500 to-gray-700',
        Drizzle: 'from-blue-400 to-gray-500',
        Thunderstorm: 'from-indigo-700 to-gray-800',
        Snow: 'from-sky-200 to-blue-300',
        Mist: 'from-gray-300 to-gray-400',
      };
      const bgClass = map[condition] || 'from-blue-500 to-sky-300';
      bg.className = `min-h-screen bg-gradient-to-br ${bgClass} flex items-center justify-center p-6 text-gray-900 transition-all duration-700`;
    }

    async function fetchWeather(city) {
      try {
        setStatus("Fetching weather...");
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`);
        if (!res.ok) throw new Error("City not found!");
        const data = await res.json();
        renderWeather(data);
      } catch (e) {
        setStatus(e.message, true);
        weatherCard.classList.add('hidden');
        emptyEl.classList.remove('hidden');
      }
    }

    function renderWeather(data) {
      const { name, sys, main, weather, wind, visibility } = data;
      const w = weather[0];
      const icon = `https://openweathermap.org/img/wn/${w.icon}@4x.png`;

      setBackground(w.main);

      el("place").textContent = `${name}, ${sys.country}`;
      el("desc").textContent = w.description;
      el("temp").textContent = `${Math.round(main.temp)}°C`;
      el("feels").textContent = `Feels like ${Math.round(main.feels_like)}°C • Humidity ${main.humidity}%`;
      el("weatherIcon").src = icon;
      el("wind").textContent = `${wind.speed} m/s`;
      el("pressure").textContent = `${main.pressure} hPa`;
      el("visibility").textContent = `${(visibility / 1000).toFixed(1)} km`;
      el("sun").textContent = `${new Date(sys.sunrise * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} / ${new Date(sys.sunset * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;

      setStatus("");
      emptyEl.classList.add('hidden');
      weatherCard.classList.remove('hidden');
      weatherCard.classList.add('fade-in');
      renderForecast(name);
    }

    async function renderForecast(city) {
      const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`);
      const data = await res.json();
      const forecastContainer = el("forecast");
      forecastContainer.innerHTML = "";

      // Get forecast for next 3 days (every 8 * 3 hours = 24h)
      for (let i = 7; i < data.list.length; i += 8) {
        const day = data.list[i];
        const date = new Date(day.dt * 1000);
        const options = { weekday: "short", day: "numeric", month: "short" };
        const card = document.createElement("div");
        card.className = "glass p-4 rounded-lg text-center text-white";
        card.innerHTML = `
          <p class="text-sm">${date.toLocaleDateString(undefined, options)}</p>
          <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" class="mx-auto w-16 h-16"/>
          <p class="text-xs capitalize">${day.weather[0].description}</p>
          <p class="mt-1 font-bold">${Math.round(day.main.temp_max)}° / ${Math.round(day.main.temp_min)}°</p>
        `;
        forecastContainer.appendChild(card);
      }
    }

    function useMyLocation() {
      if (!navigator.geolocation) return setStatus("Geolocation not supported", true);
      setStatus("Getting your location...");
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const { latitude, longitude } = pos.coords;
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`);
        const data = await res.json();
        renderWeather(data);
      }, () => setStatus("Location permission denied", true));
    }

    searchBtn.addEventListener("click", () => {
      const city = cityInput.value.trim();
      if (!city) return setStatus("Enter a city name!", true);
      fetchWeather(city);
    });

    cityInput.addEventListener("keydown", e => e.key === "Enter" && searchBtn.click());
    locBtn.addEventListener("click", useMyLocation);
