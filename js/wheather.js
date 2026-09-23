//OpenWeatherMap API
const OWM_API_KEY = "c3211eec6956d82cf72dbcf3eb5f32b1";

// 날씨 아이콘 코드 -> 이모지 매핑
const weatherIconMap = {
    "01d": "☀️", "01n": "🌙",
    "02d": "⛅", "02n": "☁️",
    "03d": "☁️", "03n": "☁️",
    "04d": "☁️", "04n": "☁️",
    "09d": "🌧️", "09n": "🌧️",
    "10d": "🌦️", "10n": "🌧️",
    "11d": "⛈️", "11n": "⛈️",
    "13d": "❄️", "13n": "❄️",
    "50d": "🌫️", "50n": "🌫️",
};

// 미세먼지 등급(AQI 1~5) -> 텍스트 매핑
const dustLevelMap = {
    1: "좋음 😊",
    2: "보통 🙂",
    3: "나쁨 😷",
    4: "매우 나쁨 😷",
    5: "매우 나쁨 😷",
};

async function loadWeather(lat, lon) {
    try {
        // 1) 현재 날씨
        const weatherRes = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OWM_API_KEY}&units=metric&lang=kr`
        );
        if (!weatherRes.ok) throw new Error(`weather API 오류: ${weatherRes.status}`);
        const weather = await weatherRes.json();

        const temperature = Math.round(weather.main.temp);
        const feelsLike = Math.round(weather.main.feels_like);
        const weatherDesc = weather.weather[0].description;
        const humidity = weather.main.humidity;
        const iconCode = weather.weather[0].icon;
        const isRaining = !!weather.rain || !!weather.snow;
        const rain = isRaining ? 100 : 0;

        document.getElementById("temperature").textContent = temperature;
        document.getElementById("feels-like").textContent = feelsLike;
        document.getElementById("weather").textContent = weatherDesc;
        document.getElementById("humidity").textContent = `${humidity}% 💧`;
        document.getElementById("rain").textContent = `${rain}% ☔`;
        document.getElementById("weather-icon").textContent = weatherIconMap[iconCode] || "🌤️";

        // 2) 미세먼지 (별도 API 호출 필요)
        const airRes = await fetch(
            `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${OWM_API_KEY}`
        );
        if (!airRes.ok) throw new Error(`air pollution API 오류: ${airRes.status}`);
        const air = await airRes.json();
        const aqi = air.list[0].main.aqi;
        const dust = dustLevelMap[aqi] || "정보없음";
        document.getElementById("dust").textContent = dust;

        // 3) 실제 값으로 산책 지수 계산 (기존 app.js의 checkWalk 로직 이관)
        updateWalkStatus(temperature, rain, dust);

    } catch (err) {
        console.error("날씨 정보를 불러오지 못했습니다:", err);
    }
}

// 온도/강수/미세먼지 보고 산책하기 좋은지 판단
function updateWalkStatus(temperature, rain, dust) {
    var statusTitle = document.getElementById('status-title');
    var statusText = document.getElementById('status-text');
    var recommendTime = document.getElementById('recommend-time');

    if (!statusTitle || !statusText) return;

    if (temperature <= 20) {
        statusTitle.textContent = '😎 산책 지수 100점!';
        statusText.innerHTML = '날씨가 정말 좋아요!<br>' + '기분 좋은 30~40분 산책을 추천합니다!';
        recommendTime.textContent = '오전 9시 ~ 오전 11시';
    }
    else if (temperature <= 23) {
        statusTitle.textContent = '🙂 산책 지수 90점!';
        statusText.innerHTML = '선선하고 무난한 날씨예요.<br>' + '그늘진 곳을 중심으로 산책해 주세요!';
        recommendTime.textContent = '오전 9시 ~ 오전 11시';
    }
    else if (temperature <= 27) {
        statusTitle.textContent = '⚠️ 산책 지수 70점!';
        statusText.innerHTML = '조금 따뜻한 날씨예요.<br>' + '물을 준비하고 15~20분 정도 산책해요!';
        recommendTime.textContent = '아침 또는 저녁';
    }
    else if (temperature <= 31) {
        statusTitle.textContent = '🔴 산책 지수 40점...';
        statusText.innerHTML = '날씨가 많이 더워요.<br>' + '5~10분 정도 짧게 다녀오는 것을 추천해요!';
        recommendTime.textContent = '이른 아침 또는 늦은 저녁';
    }
    else {
        statusTitle.textContent = '🚨 산책 지수 20점...';
        statusText.innerHTML = '오늘은 너무 더워요.<br>' + '실내에서 놀이하는 것을 추천해요!';
        recommendTime.textContent = '실외 산책보다 실내 놀이';
    }

    // 비 많이 오면 위에서 정한거 다 무시하고 이걸로 덮어씀
    if (rain >= 70) {
        statusTitle.textContent = '🌧️ 비가 많이 와요!';
        statusText.innerHTML = '오늘은 비가 많이 와요.<br>' + '실내에서 노즈워크나 놀이를 추천해요!';
    }

    // 미세먼지 나쁘면 이것도 덮어씀
    if (dust === '나쁨 😷' || dust === '매우 나쁨 😷') {
        statusText.innerHTML = '미세먼지가 좋지 않아요.<br>' + '산책 시간을 줄이고 실내 활동을 추천해요!';
    }
}

function initWeather() {
    const fallback = { lat: 37.5665, lon: 126.9780 }; // 서울시청 좌표 (위치 못 받을 때 대체값)

    if (!navigator.geolocation) {
        loadWeather(fallback.lat, fallback.lon);
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => loadWeather(pos.coords.latitude, pos.coords.longitude),
        () => loadWeather(fallback.lat, fallback.lon) // 위치 권한 거부 시
    );
}

initWeather();