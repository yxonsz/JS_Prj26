// OpenWeatherMap API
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
    "50d": "🌫️", "50n": "🌫️"
};

// 국내 기준 PM2.5 농도(㎍/㎥)로 미세먼지 상태를 표시합니다.
function getDustStatus(pm25) {
    if (pm25 <= 15) return "좋음 😊";
    if (pm25 <= 35) return "보통 🙂";
    if (pm25 <= 75) return "나쁨 😷";
    return "매우 나쁨 😷";
}

const breedWalkGuides = [
    {
        names: ["말티즈"],
        idealMin: 8, idealMax: 24,
        coldLimit: 3, heatLimit: 28,
        coatType: "장모종",
        coldAdaptation: "낮음",
        size: "small",
        brachycephalic: false
    },
    {
        names: ["푸들"],
        idealMin: 8, idealMax: 25,
        coldLimit: 3, heatLimit: 28,
        coatType: "곱슬 장모종",
        coldAdaptation: "낮음",
        size: "small",
        brachycephalic: false
    },
    {
        names: ["믹스견", "믹스"],
        idealMin: 7, idealMax: 25,
        coldLimit: 2, heatLimit: 28,
        coatType: "개체마다 다름",
        coldAdaptation: "보통",
        size: "medium",
        brachycephalic: false
    },
    {
        names: ["포메라니안", "포메"],
        idealMin: 5, idealMax: 23,
        coldLimit: 0, heatLimit: 26,
        coatType: "풍성한 이중모",
        coldAdaptation: "높음",
        size: "small",
        brachycephalic: false
    },
    {
        names: ["비숑", "비숑 프리제"],
        idealMin: 8, idealMax: 24,
        coldLimit: 4, heatLimit: 28,
        coatType: "곱슬 장모종",
        coldAdaptation: "낮음",
        size: "small",
        brachycephalic: false
    },
    {
        names: ["치와와"],
        idealMin: 10, idealMax: 23,
        coldLimit: 8, heatLimit: 25,
        coatType: "단모종",
        coldAdaptation: "낮음",
        size: "small",
        brachycephalic: false
    },
    {
        names: ["웰시코기", "코기"],
        idealMin: 6, idealMax: 24,
        coldLimit: 2, heatLimit: 28,
        coatType: "짧은 이중모",
        coldAdaptation: "보통",
        size: "medium",
        brachycephalic: false
    },
    {
        names: ["골든리트리버", "골든 리트리버"],
        idealMin: 5, idealMax: 24,
        coldLimit: 0, heatLimit: 30,
        coatType: "긴 이중모",
        coldAdaptation: "높음",
        size: "large",
        brachycephalic: false
    },
    {
        names: ["시츄"],
        idealMin: 10, idealMax: 24,
        coldLimit: 7, heatLimit: 25,
        coatType: "장모종",
        coldAdaptation: "낮음",
        size: "small",
        brachycephalic: true
    },
    {
        names: ["닥스훈트"],
        idealMin: 8, idealMax: 24,
        coldLimit: 5, heatLimit: 27,
        coatType: "단모종",
        coldAdaptation: "낮음",
        size: "small",
        brachycephalic: false
    },
    {
        names: ["시베리안 허스키", "허스키"],
        idealMin: -2, idealMax: 18,
        coldLimit: -10, heatLimit: 24,
        coatType: "두꺼운 이중모",
        coldAdaptation: "매우 높음",
        size: "large",
        brachycephalic: false
    },
    {
        names: ["사모예드"],
        idealMin: 0, idealMax: 18,
        coldLimit: -8, heatLimit: 24,
        coatType: "풍성한 이중모",
        coldAdaptation: "매우 높음",
        size: "large",
        brachycephalic: false
    },
    {
        names: ["프렌치 불독", "프렌치불독", "퍼그"],
        idealMin: 10, idealMax: 22,
        coldLimit: 7, heatLimit: 23,
        coatType: "단모종",
        coldAdaptation: "낮음",
        size: "medium",
        brachycephalic: true
    }
];

function getBreedWalkGuide(breed) {
    for (let i = 0; i < breedWalkGuides.length; i++) {
        const guide = breedWalkGuides[i];

        for (let j = 0; j < guide.names.length; j++) {
            if (breed.indexOf(guide.names[j]) >= 0) {
                return guide;
            }
        }
    }

    // 등록되지 않은 견종은 평균적인 기준으로 안내합니다.
    return {
        idealMin: 7,
        idealMax: 25,
        coldLimit: 2,
        heatLimit: 28,
        coatType: "견종 정보 없음",
        coldAdaptation: "보통",
        size: "medium",
        brachycephalic: false
    };
}

async function loadWeather(lat, lon) {
    try {
        // 1) 현재 날씨
        const weatherRes = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OWM_API_KEY}&units=metric&lang=kr`
        );

        if (!weatherRes.ok) {
            throw new Error(`weather API 오류: ${weatherRes.status}`);
        }

        const weather = await weatherRes.json();
        const temperature = Math.round(weather.main.temp);
        const feelsLike = Math.round(weather.main.feels_like);
        const weatherDesc = weather.weather[0].description;
        const humidity = weather.main.humidity;
        const iconCode = weather.weather[0].icon;

        // 비가 있으면 무조건 100%로 표시하지 않고, 강수량에 따라 계산합니다.
        let rain = 0;
        const rainAmount = weather.rain && (weather.rain["1h"] || weather.rain["3h"]);
        const snowAmount = weather.snow && (weather.snow["1h"] || weather.snow["3h"]);
        const precipitation = Number(rainAmount || snowAmount || 0);

        if (precipitation > 0) {
            rain = Math.min(100, Math.max(25, Math.round(precipitation * 30)));
        }

        document.getElementById("temperature").textContent = temperature;
        document.getElementById("feels-like").textContent = feelsLike;
        document.getElementById("weather").textContent = weatherDesc;
        document.getElementById("humidity").textContent = `${humidity}% 💧`;
        document.getElementById("rain").textContent = `${rain}% ☔`;
        document.getElementById("weather-icon").textContent = weatherIconMap[iconCode] || "🌤️";

        // 2) 미세먼지
        const airRes = await fetch(
            `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${OWM_API_KEY}`
        );

        if (!airRes.ok) {
            throw new Error(`air pollution API 오류: ${airRes.status}`);
        }

        const air = await airRes.json();
        const pm25 = air.list[0].components.pm2_5;
        const dust = getDustStatus(pm25);

        document.getElementById("dust").textContent = dust;

        // 날씨와 강아지 정보를 합쳐 산책 상태를 계산합니다.
        updateWalkStatus(temperature, feelsLike, rain, dust);
    } catch (err) {
        console.error("날씨 정보를 불러오지 못했습니다:", err);
    }
}

function getDogSensitivity() {
    const age = Number(localStorage.getItem("dogAge")) || 3;
    const weight = Number(localStorage.getItem("dogWeight")) || 4.5;
    const breed = (localStorage.getItem("dogBreed") || "").toLowerCase();
    const breedGuide = getBreedWalkGuide(breed);

    let coldSensitivity = 0;
    let heatSensitivity = 0;

    // 어린 강아지와 노령견은 온도 변화에 더 민감합니다.
    if (age <= 1 || age >= 8) {
        coldSensitivity += 2;
        heatSensitivity += 2;
    }

    // 소형견은 추위에 더 민감하고, 대형견은 더위에 더 민감한 편입니다.
    if (breedGuide.size === "small") {
        coldSensitivity += 1;
        heatSensitivity += 1;
    } else if (breedGuide.size === "large") {
        heatSensitivity += 1;
    }

    // 입력된 실제 체중도 함께 봅니다.
    if (weight <= 5) {
        coldSensitivity += 2;
        heatSensitivity += 1;
    } else if (weight >= 25) {
        heatSensitivity += 1;
    }

    // 단두종은 더운 날씨에 특히 조심합니다.
    if (breedGuide.brachycephalic) {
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
    const statusTitle = document.getElementById("status-title");
    const statusText = document.getElementById("status-text");
    const recommendTime = document.getElementById("recommend-time");
    const sensitivity = getDogSensitivity();
    const guide = sensitivity.guide;

    if (!statusTitle || !statusText) return;

    // 견종별 기준에 나이·체중 보정을 더합니다.
    const coldLimit = guide.coldLimit + sensitivity.cold;
    const coldCaution = guide.idealMin + sensitivity.cold;
    const heatLimit = guide.heatLimit - sensitivity.heat;
    const heatCaution = guide.idealMax - sensitivity.heat;

    function setStatus(title, message, time) {
        statusTitle.textContent = title;
        statusText.innerHTML = message;
        recommendTime.textContent = time;
    }

    if (rain >= 70 && (dust === "나쁨 😷" || dust === "매우 나쁨 😷")) {
        setStatus(
            "🌧️ 오늘은 실내 산책이 좋아요",
            "비와 미세먼지가 모두 있어요.<br>집에서 노즈워크나 장난감 놀이를 해주세요!",
            "실외 산책보다 실내 놀이"
        );
    } else if (rain >= 70) {
        setStatus(
            "🌧️ 비가 많이 와요!",
            "바닥이 미끄러울 수 있어요.<br>비가 그친 뒤 짧게 산책하거나 실내에서 놀아주세요!",
            "비가 그친 뒤 짧은 산책"
        );
    } else if (dust === "나쁨 😷" || dust === "매우 나쁨 😷") {
        setStatus(
            "😷 미세먼지가 나빠요",
            "강아지의 호흡기를 위해 산책을 줄여주세요.<br>오늘은 실내 놀이를 추천해요!",
            "실외 산책보다 실내 놀이"
        );
    } else if (feelsLike >= heatLimit + 4) {
        setStatus(
            "🚨 강아지에게 너무 더워요",
            "더운 시간대 산책은 피해주세요.<br>시원한 실내에서 충분히 쉬게 해주세요!",
            "실외 산책보다 실내 놀이"
        );
    } else if (feelsLike >= heatLimit) {
        setStatus(
            "🔴 조금 더운 날씨예요",
            "물을 챙기고 뜨거운 아스팔트를 피해<br>이른 아침이나 저녁에 5~10분만 산책해요!",
            "이른 아침 또는 늦은 저녁"
        );
    } else if (feelsLike <= coldLimit) {
        setStatus(
            "🥶 강아지에게 추워요",
            "발을 보호할 수 있게 준비하고<br>햇볕이 있는 시간에 짧게 산책해요!",
            "오전 10시 ~ 오후 3시"
        );
    } else if (feelsLike <= coldCaution || feelsLike >= heatCaution) {
        setStatus(
            "🧣 조금 조심할 날씨예요",
            "강아지의 호흡과 걸음걸이를 살피며<br>15~20분 정도 산책해요!",
            "오전 10시 ~ 오후 3시"
        );
    } else if (feelsLike >= guide.idealMin && feelsLike <= guide.idealMax) {
        setStatus(
            "😎 산책하기 좋은 날씨예요!",
            "강아지가 활동하기 편한 날씨예요.<br>기분 좋은 30~40분 산책을 추천해요!",
            "오전 9시 ~ 오전 11시"
        );
    } else {
        setStatus(
            "🙂 무난한 산책 날씨예요",
            "강아지 상태를 살피며<br>20~30분 정도 편하게 산책해 주세요!",
            "오전 9시 ~ 오전 11시"
        );
    }
}

function initWeather() {
<<<<<<< HEAD
    const fallback = { lat: 37.5665, lon: 126.9780 }; // 위치 못 받을 때 대체값
=======
    const fallback = { lat: 37.4784, lon: 126.9516 }; // 관악구청 좌표
>>>>>>> 546f7450ad36c1cc992affece02d5c99bdfad6d9

    if (!navigator.geolocation) {
        loadWeather(fallback.lat, fallback.lon);
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => loadWeather(pos.coords.latitude, pos.coords.longitude),
        () => loadWeather(fallback.lat, fallback.lon),
        { timeout: 3000, maximumAge: 600000 }
    );
}

initWeather();
