/**
 * WeatherPro - Advanced Weather Web Application
 * Uses OpenWeatherMap API & Vanilla JavaScript.
 */

// ============================================
// 🛑 IMPORTANT: OPENWEATHERMAP API KEY REQUIRED 
// ============================================
// 1. Go to https://home.openweathermap.org/users/sign_up to create a free account
// 2. Head to https://home.openweathermap.org/api_keys to generate your API Key
// 3. Paste your API Key in the quotes below:
const API_KEY = "d408cfc738c4b8716539370048517330";
// ============================================

// DOM Elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const dynamicBg = document.getElementById('dynamic-bg');

// Display Elements
const loader = document.getElementById('loader');
const errorMessage = document.getElementById('error-message');
const errorText = document.getElementById('error-text');
const weatherDisplay = document.getElementById('weather-display');

// Weather Info Elements
const cityNameEl = document.getElementById('city-name');
const countryNameEl = document.getElementById('country-name');
const temperatureEl = document.getElementById('temperature');
const weatherConditionEl = document.getElementById('weather-condition');
const weatherIconEl = document.getElementById('weather-icon');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');
const pressureEl = document.getElementById('pressure');
const visibilityEl = document.getElementById('visibility');
const forecastContainer = document.getElementById('forecast-container');
const hourlyContainer = document.getElementById('hourly-container');

// AQI Elements
const aqiBadge = document.getElementById('aqi-badge');
const aqiGaugeFill = document.getElementById('aqi-gauge-fill');
const aqiGaugeThumb = document.getElementById('aqi-gauge-thumb');
const pollutantGrid = document.getElementById('pollutant-grid');

// Date & Time Elements
const currentDateEl = document.getElementById('current-date');
const currentTimeEl = document.getElementById('current-time');

// App State
let isDarkMode = false;
let currentCity = 'New York'; // Default fallback city

// ============================================
// LIVE CLOCK AND DATE FUNCTIONALITY
// ============================================
function updateDateTime() {
    const now = new Date();

    // Format Time (HH:MM:SS AM/PM)
    const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
    currentTimeEl.textContent = now.toLocaleTimeString([], timeOptions);

    // Format Date (Day, Mon DD, YYYY)
    const dateOptions = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    currentDateEl.textContent = now.toLocaleDateString([], dateOptions);
}
// Update every second
setInterval(updateDateTime, 1000);
updateDateTime();

// ============================================
// THEME & BACKGROUND MANAGEMENT
// ============================================
function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode', isDarkMode);

    // Toggle Icon
    if (isDarkMode) {
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
    } else {
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
    }

    // Save to LocalStorage
    localStorage.setItem('weatherAppTheme', isDarkMode ? 'dark' : 'light');
}

function initTheme() {
    const savedTheme = localStorage.getItem('weatherAppTheme');
    if (savedTheme === 'dark') {
        toggleTheme(); // Default is false, this sets it to true and adds classes
    }
}

// Update background based on weather condition code
function updateBackground(weatherId, isNight) {
    // Reset background classes
    dynamicBg.className = 'dynamic-bg';

    if (isNight) {
        dynamicBg.classList.add('bg-night');
        return;
    }

    // OpenWeatherMap condition codes
    // 2xx = Thunderstorm, 3xx = Drizzle, 5xx = Rain, 6xx = Snow
    // 7xx = Atmosphere (Fog), 800 = Clear, 80x = Clouds
    if (weatherId >= 200 && weatherId < 600) {
        dynamicBg.classList.add('bg-rain');
    } else if (weatherId >= 600 && weatherId < 700) {
        dynamicBg.classList.add('bg-snow');
    } else if (weatherId === 800) {
        dynamicBg.classList.add('bg-clear');
    } else if (weatherId > 800 && weatherId < 900) {
        dynamicBg.classList.add('bg-clouds');
    } else {
        dynamicBg.classList.add('bg-default');
    }
}

// ============================================
// WEATHER API LOGIC
// ============================================
async function fetchWeatherByCity(city) {
    if (!API_KEY || API_KEY.trim() === "" || API_KEY.trim() === "YOUR_API_KEY_HERE") {
        showError("⚠️ Please add your OpenWeatherMap API key in script.js to fetch real data.");
        return;
    }

    showLoader();
    try {
        // Fetch Current Weather
        const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
        const currentResponse = await fetch(currentUrl);
        const currentData = await currentResponse.json();

        if (!currentResponse.ok) {
            throw new Error(currentData.message || 'City not found');
        }

        // Fetch 5-Day Forecast
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();

        if (!forecastResponse.ok) {
            throw new Error(forecastData.message || 'Forecast not found');
        }

        updateUI(currentData, forecastData);

        // Save to LocalStorage
        localStorage.setItem('lastSearchedCity', city);
        hideError();
    } catch (error) {
        showError(error.message);
        hideLoader();
    }
}

async function fetchWeatherByCoords(lat, lon) {
    if (!API_KEY || API_KEY.trim() === "" || API_KEY.trim() === "YOUR_API_KEY_HERE") {
        showError("⚠️ Please add your OpenWeatherMap API key in script.js to fetch real data.");
        return;
    }

    showLoader();
    try {
        const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const currentResponse = await fetch(currentUrl);
        const currentData = await currentResponse.json();

        if (!currentResponse.ok) {
            throw new Error(currentData.message || 'Location not found');
        }

        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();

        if (!forecastResponse.ok) {
            throw new Error(forecastData.message || 'Forecast not found');
        }

        updateUI(currentData, forecastData);

        // Save to LocalStorage
        localStorage.setItem('lastSearchedCity', currentData.name);
        hideError();
    } catch (error) {
        showError(error.message);
        hideLoader();
    }
}

// ============================================
// UI UPDATES
// ============================================
function updateUI(currentData, forecastData) {
    hideLoader();
    weatherDisplay.classList.remove('hidden');

    // Update Current Weather
    cityNameEl.textContent = currentData.name;
    countryNameEl.textContent = currentData.sys.country;
    temperatureEl.textContent = Math.round(currentData.main.temp);
    weatherConditionEl.textContent = currentData.weather[0].description;

    // Details
    humidityEl.textContent = `${currentData.main.humidity}%`;
    windSpeedEl.textContent = `${currentData.wind.speed} m/s`;
    pressureEl.textContent = `${currentData.main.pressure} hPa`;
    visibilityEl.textContent = `${(currentData.visibility / 1000).toFixed(1)} km`;

    // Icon
    const iconCode = currentData.weather[0].icon;
    weatherIconEl.src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

    // Determine if night based on icon (endsWith 'n')
    const isNight = iconCode.endsWith('n');

    // Update Dynamic Background
    updateBackground(currentData.weather[0].id, isNight);

    // Update Forecast
    updateForecastUI(forecastData);

    // Update Hourly Forecast
    updateHourlyUI(forecastData);

    // Fetch & Update AQI using coordinates from current weather response
    const { lat, lon } = currentData.coord;
    fetchAndDisplayAQI(lat, lon);
}

function updateForecastUI(forecastData) {
    forecastContainer.innerHTML = '';

    // Filter forecast data to roughly get 1 instance per day (e.g. 12:00 PM)
    // The API returns data every 3 hours (8 per day). We pick the midday reading.
    const dailyData = forecastData.list.filter(item => item.dt_txt.includes('12:00:00'));

    // If current time is past 12 PM, we might only get 4 future days matching 12:00:00.
    // We map out the remaining max 5 days.
    dailyData.slice(0, 5).forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
        const iconInfo = day.weather[0];
        const temp = Math.round(day.main.temp);

        const card = document.createElement('div');
        card.className = 'forecast-card glass-card fade-in';
        card.innerHTML = `
            <span class="forecast-date">${dayName}</span>
            <img src="https://openweathermap.org/img/wn/${iconInfo.icon}@2x.png" alt="Forecast Icon" class="forecast-icon">
            <span class="forecast-temp">${temp}°C</span>
            <span class="forecast-desc">${iconInfo.main}</span>
        `;
        forecastContainer.appendChild(card);
    });
}

// ============================================
// 24-HOUR HOURLY FORECAST
// ============================================
function updateHourlyUI(forecastData) {
    hourlyContainer.innerHTML = '';

    // Take the first 8 entries (3-hour intervals = 24 hours)
    const hourlySlots = forecastData.list.slice(0, 8);

    hourlySlots.forEach((slot, index) => {
        const date = new Date(slot.dt * 1000);
        const timeLabel = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
        const temp = Math.round(slot.main.temp);
        const icon = slot.weather[0].icon;
        const pop = Math.round((slot.pop || 0) * 100); // Precipitation probability %

        const card = document.createElement('div');
        card.className = 'hourly-card glass-card fade-in';

        // First slot is the closest upcoming one — mark as "NOW"
        const isNow = index === 0;
        if (isNow) card.classList.add('active-hour');

        card.innerHTML = `
            <span class="hourly-time">${isNow ? 'Now' : timeLabel}</span>
            <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="Weather" class="hourly-icon">
            <span class="hourly-temp">${temp}°C</span>
            ${pop > 0
                ? `<span class="hourly-rain"><i class="fas fa-droplet" style="font-size:0.7rem;"></i>${pop}%</span>`
                : '<span class="hourly-rain" style="opacity:0;">0%</span>'}
        `;
        hourlyContainer.appendChild(card);
    });
}

// ============================================
// AQI — AIR QUALITY INDEX
// ============================================
async function fetchAndDisplayAQI(lat, lon) {
    try {
        const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
        const response = await fetch(url);
        if (!response.ok) return; // Silently fail — AQI is a bonus feature
        const data = await response.json();
        updateAQIUI(data);
    } catch (e) {
        console.warn('AQI fetch failed:', e.message);
    }
}

function updateAQIUI(aqiData) {
    const list = aqiData.list[0];
    const aqi = list.main.aqi; // 1=Good … 5=Very Poor
    const comp = list.components;

    const aqiLabels = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
    const aqiColors = ['', '#22c55e', '#84cc16', '#eab308', '#f97316', '#ef4444'];

    // Badge
    aqiBadge.textContent = aqiLabels[aqi];
    aqiBadge.className = `aqi-badge aqi-${aqi}`;

    // Animate gauge thumb: position at (aqi-1)/4 percent across the bar
    const pct = ((aqi - 1) / 4) * 100;
    setTimeout(() => {
        aqiGaugeFill.style.width = `${pct}%`;
        aqiGaugeThumb.style.left = `${pct}%`;
        aqiGaugeThumb.style.borderColor = aqiColors[aqi];
    }, 200);

    // Pollutants to display with reference max values for the bar fill
    const pollutants = [
        { name: 'PM2.5', key: 'pm2_5', max: 75, color: '#f97316', unit: 'µg/m³' },
        { name: 'PM10', key: 'pm10', max: 150, color: '#eab308', unit: 'µg/m³' },
        { name: 'O₃', key: 'o3', max: 180, color: '#3b82f6', unit: 'µg/m³' },
        { name: 'NO₂', key: 'no2', max: 200, color: '#8b5cf6', unit: 'µg/m³' },
        { name: 'SO₂', key: 'so2', max: 350, color: '#ef4444', unit: 'µg/m³' },
        { name: 'CO', key: 'co', max: 10000, color: '#6b7280', unit: 'µg/m³' },
    ];

    pollutantGrid.innerHTML = '';
    pollutants.forEach(p => {
        const rawVal = comp[p.key] || 0;
        const val = rawVal.toFixed(1);
        const barPct = Math.min((rawVal / p.max) * 100, 100).toFixed(1);

        const card = document.createElement('div');
        card.className = 'pollutant-card fade-in';
        card.innerHTML = `
            <div class="pollutant-name">${p.name}</div>
            <div class="pollutant-value">${val}</div>
            <div class="pollutant-unit">${p.unit}</div>
            <div class="pollutant-bar-wrap">
                <div class="pollutant-bar" style="width:0%; background:${p.color};"></div>
            </div>
        `;
        pollutantGrid.appendChild(card);

        // Animate bar fill after insertion
        setTimeout(() => {
            card.querySelector('.pollutant-bar').style.width = `${barPct}%`;
        }, 300);
    });
}

// ============================================
// HELPER FUNCTIONS
// ============================================
function showLoader() {
    loader.classList.remove('hidden');
    weatherDisplay.classList.add('hidden');
    errorMessage.classList.add('hidden');
}

function hideLoader() {
    loader.classList.add('hidden');
}

function showError(msg) {
    errorMessage.classList.remove('hidden');
    // To make it uppercase only for the first lettr if needed, currently raw API err
    const formattedMsg = msg.charAt(0).toUpperCase() + msg.slice(1);
    errorText.textContent = formattedMsg;
    weatherDisplay.classList.add('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}

// ============================================
// EVENT LISTENERS & INITIALIZATION
// ============================================
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeatherByCity(city);
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            fetchWeatherByCity(city);
            // Hide keyboard on mobile after enter
            cityInput.blur();
        }
    }
});

locationBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                fetchWeatherByCoords(latitude, longitude);
            },
            (error) => {
                showError("Location access denied or unavailable.");
            }
        );
    } else {
        showError("Geolocation is not supported by your browser.");
    }
});

themeToggle.addEventListener('click', toggleTheme);

// Init App
function init() {
    initTheme();
    // Setup generic background by default until data is fetched
    dynamicBg.classList.add('bg-default');

    // Check if API key is provided
    if (!API_KEY || API_KEY.trim() === "" || API_KEY.trim() === "YOUR_API_KEY_HERE") {
        showError("⚠️ Application requires API Key. Open script.js and add your OpenWeatherMap API Key.");
        return;
    }

    // Check local storage for last searched city
    const lastCity = localStorage.getItem('lastSearchedCity');
    if (lastCity) {
        fetchWeatherByCity(lastCity);
        cityInput.value = lastCity;
    } else {
        // Fallback default city execution
        fetchWeatherByCity(currentCity);
    }

    // Launch the starfield canvas animation
    initStarfield();
}

// Run init when DOM is loaded
window.addEventListener('DOMContentLoaded', init);

// ============================================
// ✨ STARFIELD CANVAS ANIMATION ENGINE
// ============================================
function initStarfield() {
    const canvas = document.getElementById('starfield');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const STAR_COUNT = 220;
    let stars = [];
    let shootingStars = [];
    let mouseX = 0, mouseY = 0;

    // Resize canvas to fill viewport
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        createStars(); // Recreate stars to fill new size
    }

    // Build the star array with varied properties
    function createStars() {
        stars = [];
        for (let i = 0; i < STAR_COUNT; i++) {
            const size = Math.random();
            // Different star colors: white, blue-white, warm yellow
            let color;
            if (size > 0.85) color = `hsl(${200 + Math.random() * 60}, 80%, 92%)`;      // Blue-white
            else if (size > 0.65) color = `hsl(${40 + Math.random() * 20}, 60%, 95%)`; // Warm white
            else color = '#ffffff';                                                       // Pure white

            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                baseX: 0, // set after
                baseY: 0,
                r: Math.random() * 1.6 + 0.2,
                opacity: Math.random() * 0.6 + 0.2,
                twinkleSpeed: 0.004 + Math.random() * 0.012,
                twinkleDir: Math.random() < 0.5 ? 1 : -1,
                depth: Math.random() * 3 + 1, // parallax depth layer 1–4
                color: color,
            });
            stars[stars.length - 1].baseX = stars[stars.length - 1].x;
            stars[stars.length - 1].baseY = stars[stars.length - 1].y;
        }
    }

    // Spawn a shooting star from upper-left area
    function spawnShootingStar() {
        shootingStars.push({
            x: Math.random() * canvas.width * 0.75,
            y: Math.random() * canvas.height * 0.45,
            tailLen: 90 + Math.random() * 130,
            speed: 9 + Math.random() * 14,
            opacity: 1,
            thickness: 1 + Math.random() * 1,
            angle: Math.PI / 4 + (Math.random() * 0.25 - 0.125),
            color: Math.random() < 0.5 ? '#a5b4fc' : '#ffffff',
        });
    }

    // Draw all twinkling stars
    function drawStars() {
        const px = (mouseX / canvas.width - 0.5);
        const py = (mouseY / canvas.height - 0.5);

        stars.forEach(s => {
            // Twinkle
            s.opacity += s.twinkleSpeed * s.twinkleDir;
            if (s.opacity >= 0.95 || s.opacity <= 0.08) s.twinkleDir *= -1;

            // Subtle parallax offset based on depth
            const ox = px * s.depth * 6;
            const oy = py * s.depth * 6;

            ctx.save();
            ctx.beginPath();
            ctx.arc(s.baseX + ox, s.baseY + oy, s.r, 0, Math.PI * 2);
            ctx.fillStyle = s.color;
            ctx.globalAlpha = Math.max(0, Math.min(1, s.opacity));
            // Inner glow for larger stars
            if (s.r > 1.2) {
                ctx.shadowBlur = s.r * 5;
                ctx.shadowColor = s.color;
            }
            ctx.fill();
            ctx.restore();
        });
    }

    // Draw shooting stars with glowing gradient tails
    function drawShootingStars() {
        shootingStars = shootingStars.filter(s => s.opacity > 0.02);
        shootingStars.forEach(s => {
            const tx = s.x - Math.cos(s.angle) * s.tailLen;
            const ty = s.y - Math.sin(s.angle) * s.tailLen;

            const grad = ctx.createLinearGradient(tx, ty, s.x, s.y);
            grad.addColorStop(0, 'rgba(255,255,255,0)');
            grad.addColorStop(0.7, `rgba(165,180,252,${s.opacity * 0.4})`);
            grad.addColorStop(1, `rgba(255,255,255,${s.opacity})`);

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(s.x, s.y);
            ctx.strokeStyle = grad;
            ctx.lineWidth = s.thickness;
            ctx.shadowBlur = 8;
            ctx.shadowColor = s.color;
            ctx.stroke();
            ctx.restore();

            // Advance position
            s.x += Math.cos(s.angle) * s.speed;
            s.y += Math.sin(s.angle) * s.speed;
            s.opacity -= 0.012;
        });
    }

    // Main render loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawStars();
        drawShootingStars();
        requestAnimationFrame(animate);
    }

    // Shooting star interval: every 3–6 seconds
    function scheduleShootingStar() {
        spawnShootingStar();
        setTimeout(scheduleShootingStar, 3000 + Math.random() * 3000);
    }
    setTimeout(scheduleShootingStar, 1500);

    // Mouse parallax tracking
    document.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    window.addEventListener('resize', resizeCanvas);

    // Initialize and start
    resizeCanvas();
    animate();
}
