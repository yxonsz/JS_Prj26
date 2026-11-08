// 메인 화면 js
// : 반려견 이름 표시 + "산책하러 가기" 버튼 클릭 처리

import { getMyDog } from './db.js';

window.onload = async function() {

    // 반려견 이름 표시: 저장해 둔 값이 있으면 먼저 보여주고, DB 값으로 덮어씁니다.
    var dogName = document.getElementById('dog-name');
    var savedName = localStorage.getItem('dogName');

    if (dogName) {
        dogName.textContent = savedName != null ? savedName : '우리 아이';
    }

    // 산책하러 가기 버튼을 누르면 기록 페이지로 이동합니다.
    var walkButton = document.getElementById('walk-button');

    if (walkButton) {
        walkButton.onclick = function() {
            alert('산책 기록을 시작해볼까요?');
            window.location.href = 'record.html';
        };
    }

    // 로그인한 사용자의 반려견 정보를 DB에서 불러옵니다.
    var dog = await getMyDog();

    if (dog) {
        if (dogName) {
            dogName.textContent = dog.name;
        }

        localStorage.setItem('dogName', dog.name);
        localStorage.setItem('dogBreed', dog.breed);
        localStorage.setItem('dogAge', dog.age);
        if (dog.weight != null) {
            localStorage.setItem('dogWeight', dog.weight);
        } else {
            localStorage.removeItem('dogWeight');
        }
    }
};