// 메인 화면

<<<<<<< HEAD
window.onload = function() {

    // 반려견 이름 가져오기
    const dogName = document.getElementById('dog-name');
    const savedName = localStorage.getItem('dogName');

    if (savedName != null) {
        dogName.textContent = savedName;
    }
=======
document.addEventListener('DOMContentLoaded', function() {


>>>>>>> 3aeebf164c2d2758e4ce971242fe0595cec3de24


    // 날씨 정보
    let temperature = 22;
    let feelsLike = 23;
    let weather = '구름 조금';
    let humidity = 45;
    let rain = 0;
    let dust = '좋음 😊';


    // HTML 요소 가져오기
    const temperatureText = document.getElementById('temperature');
    const feelsLikeText = document.getElementById('feels-like');
    const weatherText = document.getElementById('weather');

    const humidityText = document.getElementById('humidity');
    const rainText = document.getElementById('rain');
    const dustText = document.getElementById('dust');

    const weatherIcon = document.getElementById('weather-icon');

    const statusTitle = document.getElementById('status-title');
    const statusText = document.getElementById('status-text');

    const recommendTime = document.getElementById('recommend-time');


    // 화면에 날씨 표시
    temperatureText.textContent = temperature;
    feelsLikeText.textContent = feelsLike;
    weatherText.textContent = weather;

    humidityText.textContent = humidity + '% 💧';
    rainText.textContent = rain + '% ☔';
    dustText.textContent = dust;


    // 날씨 아이콘
    if (weather == '맑음') {
        weatherIcon.textContent = '☀️';
    }
    else if (weather == '비') {
        weatherIcon.textContent = '🌧️';
    }
    else if (weather == '눈') {
        weatherIcon.textContent = '❄️';
    }
    else {
        weatherIcon.textContent = '🌤️';
    }


    // 산책 상태 함수
    function checkWalk() {
        if (temperature <= 20) {
<<<<<<< HEAD
            statusTitle.textContent = '😎 산책 지수 100점!';
            statusText.innerHTML = '날씨가 정말 좋아요!<br>' + '기분 좋은 30~40분 산책을 추천합니다!';
            recommendTime.textContent = '오전 9시 ~ 오전 11시';
        }

        else if (temperature <= 23) {
            statusTitle.textContent = '🙂 산책 지수 90점!';
            statusText.innerHTML = '선선하고 무난한 날씨예요.<br>' + '그늘진 곳을 중심으로 산책해 주세요!';
            recommendTime.textContent = '오전 9시 ~ 오전 11시';
=======

            statusTitle.textContent = '😎 산책 지수 100점!';

            statusText.innerHTML =
                '날씨가 정말 좋아요!<br>' +
                '기분 좋은 30~40분 산책을 추천합니다!';

            recommendTime.textContent =
                '오전 9시 ~ 오전 11시';

        }

        else if (temperature <= 23) {

            statusTitle.textContent = '🙂 산책 지수 90점!';

            statusText.innerHTML =
                '선선하고 무난한 날씨예요.<br>' +
                '그늘진 곳을 중심으로 산책해 주세요!';

            recommendTime.textContent =
                '오전 9시 ~ 오전 11시';

>>>>>>> 3aeebf164c2d2758e4ce971242fe0595cec3de24
        }

        else if (temperature <= 27) {
            statusTitle.textContent = '⚠️ 산책 지수 70점!';
<<<<<<< HEAD
            statusText.innerHTML = '조금 따뜻한 날씨예요.<br>' + '물을 준비하고 15~20분 정도 산책해요!';
            recommendTime.textContent = '아침 또는 저녁';
=======

            statusText.innerHTML =
                '조금 따뜻한 날씨예요.<br>' +
                '물을 준비하고 15~20분 정도 산책해요!';

            recommendTime.textContent =
                '아침 또는 저녁';
>>>>>>> 3aeebf164c2d2758e4ce971242fe0595cec3de24
        }

        else if (temperature <= 31) {
            statusTitle.textContent = '🔴 산책 지수 40점...';
<<<<<<< HEAD
            statusText.innerHTML = '날씨가 많이 더워요.<br>' + '5~10분 정도 짧게 다녀오는 것을 추천해요!';
            recommendTime.textContent = '이른 아침 또는 늦은 저녁';
=======

            statusText.innerHTML =
                '날씨가 많이 더워요.<br>' +
                '5~10분 정도 짧게 다녀오는 것을 추천해요!';

            recommendTime.textContent =
                '이른 아침 또는 늦은 저녁';
>>>>>>> 3aeebf164c2d2758e4ce971242fe0595cec3de24

        }

        else {

            statusTitle.textContent = '🚨 산책 지수 20점...';

            statusText.innerHTML =
                '오늘은 너무 더워요.<br>' +
                '실내에서 놀이하는 것을 추천해요!';

            recommendTime.textContent =
                '실외 산책보다 실내 놀이';

        }

        // 비가 많이 오는 경우
        if (rain >= 70) {

            statusTitle.textContent = '🌧️ 비가 많이 와요!';

            statusText.innerHTML =
                '오늘은 비가 많이 와요.<br>' +
                '실내에서 노즈워크나 놀이를 추천해요!';

        }

        // 미세먼지가 나쁜 경우
        if (dust == '나쁨 😷' || dust == '매우 나쁨 😷') {
            statusText.innerHTML =
                '미세먼지가 좋지 않아요.<br>' +
                '산책 시간을 줄이고 실내 활동을 추천해요!';

        }

    }

    // 함수 실행
    checkWalk();

    // 산책하러 가기 버튼
    const walkButton = document.getElementById('walk-button');

<<<<<<< HEAD
    if (walkButton) {
        walkButton.onclick = function() {
            alert('산책 기록을 시작해볼까요?');
            window.location.href = 'record.html';
        };
    }

};
=======
    walkButton.addEventListener('click', function() {

        alert('산책 기록을 시작해볼까요?');

        window.location.href = 'record.html';

    });

});
>>>>>>> 3aeebf164c2d2758e4ce971242fe0595cec3de24
