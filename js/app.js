// 메인 화면 js
// : 반려견 이름 표시 + "산책하러 가기" 버튼 클릭 처리

import { supabase } from './supabase.js';



window.onload = function() {

    // 반려견 이름 가져오기
    var dogName = document.getElementById('dog-name');
    var savedName = localStorage.getItem('dogName');

    if (savedName != null && dogName) {
        dogName.textContent = savedName;
    }

    // 일단 예시 날씨
    var temperature = 22;
    var feelsLike = 23;
    var weather = '구름 조금';
    var humidity = 45;
    var rain = 0;
    var dust = '좋음 😊';

    var temperatureText = document.getElementById('temperature');
    var feelsLikeText = document.getElementById('feels-like');
    var weatherText = document.getElementById('weather');
    var humidityText = document.getElementById('humidity');
    var rainText = document.getElementById('rain');
    var dustText = document.getElementById('dust');
    var weatherIcon = document.getElementById('weather-icon');

    var statusTitle = document.getElementById('status-title');
    var statusText = document.getElementById('status-text');
    var recommendTime = document.getElementById('recommend-time');

    // 화면에 날씨 표시
    if (temperatureText) temperatureText.textContent = temperature;
    if (feelsLikeText) feelsLikeText.textContent = feelsLike;
    if (weatherText) weatherText.textContent = weather;
    if (humidityText) humidityText.textContent = humidity + '% 💧';
    if (rainText) rainText.textContent = rain + '% ☔';
    if (dustText) dustText.textContent = dust;

    // 날씨에 따라 아이콘 다르게
    if (weatherIcon) {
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
    }

    // 온도를 보고 산책하기 좋은지 판단하는 함수
    function checkWalk() {

        // 원래 코드의 조건인 temperature <= 15 && temperature >= 20은
        // 동시에 만족할 수 없어서 온도 구간을 올바르게 수정했습니다.
        if (temperature >= 15 && temperature < 20) {
            statusTitle.textContent = '😎 산책 지수 100점!';
            statusText.innerHTML = '날씨가 정말 좋아요!<br>' +
                '기분 좋은 30~40분 산책을 추천합니다!';
            recommendTime.textContent = '오전 9시 ~ 오전 11시';
        }
        else if (temperature < 25) {
            statusTitle.textContent = '🙂 산책 지수 90점!';
            statusText.innerHTML = '선선하고 무난한 날씨예요.<br>' +
                '그늘진 곳을 중심으로 산책해 주세요!';
            recommendTime.textContent = '오전 9시 ~ 오전 11시';
        }
        else if (temperature < 30) {
            statusTitle.textContent = '⚠️ 산책 지수 70점!';
            statusText.innerHTML = '조금 따뜻한 날씨예요.<br>' +
                '물을 준비하고 15~20분 정도 산책해요!';
            recommendTime.textContent = '아침 또는 저녁';
        }
        else if (temperature < 35) {
            statusTitle.textContent = '🔴 산책 지수 40점...';
            statusText.innerHTML = '날씨가 많이 더워요.<br>' +
                '5~10분 정도 짧게 다녀오는 것을 추천해요!';
            recommendTime.textContent = '이른 아침 또는 늦은 저녁';
        }
        else {
            statusTitle.textContent = '🚨 산책 지수 20점...';
            statusText.innerHTML = '오늘은 너무 더워요.<br>' +
                '실내에서 놀이하는 것을 추천해요!';
            recommendTime.textContent = '실외 산책보다 실내 놀이';
        }

        // 비가 많이 오면 위에서 정한 내용을 덮어씁니다.
        if (rain >= 70) {
            statusTitle.textContent = '🌧️ 비가 많이 와요!';
            statusText.innerHTML = '오늘은 비가 많이 와요.<br>' +
                '실내에서 노즈워크나 놀이를 추천해요!';
            recommendTime.textContent = '실외 산책보다 실내 놀이';
        }

        // 미세먼지가 나쁘면 산책 시간을 줄입니다.
        if (dust == '나쁨 😷' || dust == '매우 나쁨 😷') {
            statusTitle.textContent = '😷 미세먼지가 좋지 않아요';
            statusText.innerHTML = '미세먼지가 좋지 않아요.<br>' +
                '산책 시간을 줄이고 실내 활동을 추천해요!';
            recommendTime.textContent = '실외 산책보다 실내 놀이';
        }
    }

    checkWalk();

    // 산책하러 가기 버튼을 누르면 기록 페이지로 이동합니다.
    var walkButton = document.getElementById('walk-button');

    if (walkButton) {
        walkButton.onclick = function() {
            alert('산책 기록을 시작해볼까요?');
            window.location.href = 'record.html';
        };
    }

    // Supabase 테스트용 함수
    async function fetchData() {
        const { data, error } = await supabase
            .from('테이블이름')
            .select('*');

        if (error) {
            console.error('에러 발생:', error);
        }
        else {
            console.log('데이터 불러오기 성공:', data);
        }
    }

    fetchData();
};
