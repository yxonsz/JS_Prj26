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
