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

// 국내 기준 PM2.5 농도(㎍/㎥)로 미세먼지 상태를 표시합니다.
function getDustStatus(pm25) {
    if (pm25 <= 15) {
        return "좋음 😊";
    }

    if (pm25 <= 35) {
        return "보통 🙂";
    }

    if (pm25 <= 75) {
        return "나쁨 😷";
    }

    return "매우 나쁨 😷";
}

// 국내에서 많이 키우는 견종별 산책 기준(체감온도 기준)입니다.
const breedWalkGuides = [
    { names: ['말티즈'], idealMin: 8, idealMax: 24, coldLimit: 3, heatLimit: 28 },
    { names: ['푸들'], idealMin: 8, idealMax: 25, coldLimit: 3, heatLimit: 28 },
    { names: ['믹스견', '믹스'], idealMin: 7, idealMax: 25, coldLimit: 2, heatLimit: 28 },
    { names: ['포메라니안', '포메'], idealMin: 5, idealMax: 23, coldLimit: 0, heatLimit: 26 },
    { names: ['비숑', '비숑 프리제'], idealMin: 8, idealMax: 24, coldLimit: 4, heatLimit: 28 },
    { names: ['치와와'], idealMin: 10, idealMax: 23, coldLimit: 8, heatLimit: 25 },
    { names: ['웰시코기', '코기'], idealMin: 6, idealMax: 24, coldLimit: 2, heatLimit: 28 },
    { names: ['골든리트리버', '골든 리트리버'], idealMin: 5, idealMax: 24, coldLimit: 0, heatLimit: 30 },
    { names: ['시츄'], idealMin: 10, idealMax: 24, coldLimit: 7, heatLimit: 25 },
    { names: ['닥스훈트'], idealMin: 8, idealMax: 24, coldLimit: 5, heatLimit: 27 }
];

function getBreedWalkGuide(breed) {
    for (var i = 0; i < breedWalkGuides.length; i++) {
        var guide = breedWalkGuides[i];

        for (var j = 0; j < guide.names.length; j++) {
            if (breed.indexOf(guide.names[j]) >= 0) {
                return guide;
            }
        }
    }

    return { idealMin: 7, idealMax: 25, coldLimit: 2, heatLimit: 28 };
}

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
        const airData = air.list[0];
        const pm25 = airData.components.pm2_5;
        const dust = getDustStatus(pm25);
        document.getElementById("dust").textContent = dust;

        // 실제 체감온도와 반려견 프로필을 반영해 산책 지수를 계산합니다.
        updateWalkStatus(temperature, feelsLike, rain, dust);

    } catch (err) {
        console.error("날씨 정보를 불러오지 못했습니다:", err);
    }
}

function getDogSensitivity() {
    var age = Number(localStorage.getItem('dogAge')) || 3;
    var weight = Number(localStorage.getItem('dogWeight')) || 4.5;
    var breed = (localStorage.getItem('dogBreed') || '').toLowerCase();
    var breedGuide = getBreedWalkGuide(breed);
    var coldSensitivity = 0;
    var heatSensitivity = 0;

    if (age <= 1 || age >= 8) {
        coldSensitivity += 2;
        heatSensitivity += 2;
    }

    if (weight <= 5) {
        coldSensitivity += 2;
        heatSensitivity += 1;
    } else if (weight >= 25) {
        heatSensitivity += 1;
    }

    if (breed.indexOf('퍼그') >= 0 || breed.indexOf('불독') >= 0 || breed.indexOf('시츄') >= 0 || breed.indexOf('프렌치') >= 0) {
        heatSensitivity += 3;
    }

    return {
        cold: coldSensitivity,
        heat: heatSensitivity,
        guide: breedGuide
    };
}

// 체감온도, 강수, 미세먼지, 반려견 특성을 함께 보고 산책하기 좋은지 판단합니다.
function updateWalkStatus(temperature, feelsLike, rain, dust) {
    var statusTitle = document.getElementById('status-title');
    var statusText = document.getElementById('status-text');
    var recommendTime = document.getElementById('recommend-time');
    var sensitivity = getDogSensitivity();
    var guide = sensitivity.guide;
    var coldTemperature = feelsLike - sensitivity.cold;
    var heatTemperature = feelsLike + sensitivity.heat;
    var coldLimit = guide.coldLimit + sensitivity.cold;
    var coldCaution = guide.idealMin + sensitivity.cold;
    var heatLimit = guide.heatLimit - sensitivity.heat;
    var heatCaution = guide.idealMax - sensitivity.heat;

    if (!statusTitle || !statusText) return;

    function setStatus(title, message, time) {
        statusTitle.textContent = title;
        statusText.innerHTML = message;
        recommendTime.textContent = time;
    }

    if (rain >= 70 && (dust === '나쁨 😷' || dust === '매우 나쁨 😷')) {
        setStatus(
            '🌧️ 오늘은 실내 산책이 좋아요',
            '비와 미세먼지가 모두 있어요.<br>집에서 노즈워크나 장난감 놀이를 해주세요!',
            '실외 산책보다 실내 놀이'
        );
    } else if (rain >= 70) {
        setStatus(
            '🌧️ 비가 많이 와요!',
            '바닥이 미끄러울 수 있어요.<br>비가 그친 뒤 짧게 산책하거나 실내에서 놀아주세요!',
            '비가 그친 뒤 짧은 산책'
        );
    } else if (dust === '나쁨 😷' || dust === '매우 나쁨 😷') {
        setStatus(
            '😷 미세먼지가 나빠요',
            '강아지의 호흡기를 위해 산책을 줄여주세요.<br>오늘은 실내 놀이를 추천해요!',
            '실외 산책보다 실내 놀이'
        );
    } else if (heatTemperature >= heatLimit + 4) {
        setStatus(
            '🚨 강아지에게 너무 더워요',
            '더운 시간대 산책은 피해주세요.<br>시원한 실내에서 충분히 쉬게 해주세요!',
            '실외 산책보다 실내 놀이'
        );
    } else if (heatTemperature >= heatLimit) {
        setStatus(
            '🔴 조금 더운 날씨예요',
            '물을 챙기고 뜨거운 아스팔트를 피해<br>이른 아침이나 저녁에 5~10분만 산책해요!',
            '이른 아침 또는 늦은 저녁'
        );
    } else if (coldTemperature <= coldLimit) {
        setStatus(
            '🥶 강아지에게 추워요',
            '발을 보호할 수 있게 준비하고<br>햇볕이 있는 시간에 짧게 산책해요!',
            '오전 10시 ~ 오후 3시'
        );
    } else if (coldTemperature <= coldCaution || heatTemperature >= heatCaution) {
        setStatus(
            '🧣 조금 조심할 날씨예요',
            '강아지의 호흡과 걸음걸이를 살피며<br>15~20분 정도 산책해요!',
            '오전 10시 ~ 오후 3시'
        );
    } else if (heatTemperature <= 23) {
        setStatus(
            '😎 산책하기 좋은 날씨예요!',
            '강아지가 활동하기 편한 날씨예요.<br>기분 좋은 30~40분 산책을 추천해요!',
            '오전 9시 ~ 오전 11시'
        );
    } else {
        setStatus(
            '🙂 무난한 산책 날씨예요',
            '강아지 상태를 살피며<br>20~30분 정도 편하게 산책해 주세요!',
            '오전 9시 ~ 오전 11시'
        );
    }
}

function initWeather() {
    const fallback = { lat: 37.4784, lon: 126.9516 }; // 관악구청 좌표 (위치 못 받을 때 대체값)

    if (!navigator.geolocation) {
        loadWeather(fallback.lat, fallback.lon);
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => loadWeather(pos.coords.latitude, pos.coords.longitude),
        () => loadWeather(fallback.lat, fallback.lon), // 위치 권한 거부 또는 시간 초과 시
        { timeout: 3000, maximumAge: 600000 }
    );
}

initWeather();