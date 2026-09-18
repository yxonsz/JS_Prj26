// record.js

var records = [];
var selectedIndex = -1;
var rating = 5;


// 처음에 보여줄 산책 기록
var sampleRecords = [
    {
        title: "동네 공원 한 바퀴 🌳",
        datetime: "2023-10-25T17:30",
        duration: 30,
        location: "동네 멍멍공원",
        memo: "비 오기 전에 후딱 다녀옴.",
        rating: 5,
        badge: "완벽해!"
    },
    {
        title: "아파트 단지 산책 🏢",
        datetime: "2023-10-24T20:00",
        duration: 15,
        location: "아파트 단지 산책로",
        memo: "바람이 조금 불어서 짧게 산책함.",
        rating: 3,
        badge: "15분 짧은 산책"
    }
];


// 페이지가 열리면 실행
window.onload = function() {
    loadRecords();
    showRecords();
    buttonSetting();
};


// 저장된 산책 기록 불러오기
function loadRecords() {

    var data = localStorage.getItem("walkRecords");

    if (data == null) {
        records = sampleRecords;
        saveRecords();
    } else {
        records = JSON.parse(data);
    }
}


// 산책 기록 저장하기
function saveRecords() {
    localStorage.setItem("walkRecords", JSON.stringify(records));
}


// 날짜를 보기 좋게 만들기
function makeDate(dateText) {

    var date = new Date(dateText);

    var year = date.getFullYear();
    var month = date.getMonth() + 1;
    var day = date.getDate();

    var hour = date.getHours();
    var minute = date.getMinutes();

    var days = ["일", "월", "화", "수", "목", "금", "토"];

    var dayName = days[date.getDay()];

    var time = "오전";


    // 오전 / 오후
    if (hour >= 12) {
        time = "오후";

        if (hour > 12) {
            hour = hour - 12;
        }
    }

    if (hour == 0) {
        hour = 12;
    }

    if (month < 10) {
        month = "0" + month;
    }

    if (day < 10) {
        day = "0" + day;
    }

    if (minute < 10) {
        minute = "0" + minute;
    }


    return year + "." + month + "." + day
        + " (" + dayName + ") "
        + time + " " + hour + ":" + minute;
}


// 별점 보여주기
function makeStars(number) {

    var stars = "";

    for (var i = 1; i <= 5; i++) {

        if (i <= number) {
            stars = stars + "★";
        } else {
            stars = stars + "☆";
        }
    }

    return stars;
}


// 산책 배지 만들기
function makeBadge(duration, star) {

    if (star == 5) {
        return "완벽해!";

    } else if (duration <= 15) {
        return duration + "분 짧은 산책";

    } else if (duration >= 45) {
        return "열정 산책!";

    } else {
        return "즐거운 산책";
    }
}


// 산책 기록 화면에 보여주기
function showRecords() {

    var list = document.getElementById("record-list");
    var count = document.getElementById("record-count");

    count.textContent = records.length;


    // 기록이 하나도 없을 때
    if (records.length == 0) {

        list.innerHTML =
            "<div class='empty-state'>" +
            "<span class='empty-icon'>🐾</span>" +
            "<p>아직 등록된 산책 기록이 없어요.<br>" +
            "위의 + 버튼을 눌러 산책을 기록해보세요!</p>" +
            "</div>";

        return;
    }


    var html = "";


    // 산책 기록 하나씩 가져오기
    for (var i = 0; i < records.length; i++) {

        var record = records[i];

        html = html +
            "<div class='record-card' onclick='openDetailModal(" + i + ")'>" +

            "<div class='card-top'>" +

            "<span class='card-date'>" +
            makeDate(record.datetime) +
            "</span>" +

            "<span class='stars-display'>" +
            makeStars(record.rating) +
            "</span>" +

            "</div>" +

            "<div class='card-title'>" +
            record.title +
            "</div>" +

            "<div class='card-bottom'>" +

            "<span class='card-info'>" +
            "<i class='fa-regular fa-clock'></i> " +
            record.duration +
            "분 산책함" +
            "</span>" +

            "<span class='badge-tag'>" +
            record.badge +
            "</span>" +

            "</div>" +

            "</div>";
    }


    list.innerHTML = html;
}


// 산책 기록 자세히 보기
function openDetailModal(index) {

    selectedIndex = index;

    var record = records[index];


    document.getElementById("detail-title").textContent =
        record.title;

    document.getElementById("detail-datetime").textContent =
        makeDate(record.datetime);

    document.getElementById("detail-duration").textContent =
        record.duration + "분";

    document.getElementById("detail-location").textContent =
        record.location;

    document.getElementById("detail-memo").textContent =
        record.memo;

    document.getElementById("detail-stars").textContent =
        makeStars(record.rating);


    document.getElementById("detail-modal")
        .classList.add("active");
}


// 상세보기 닫기
function closeDetailModal() {

    document.getElementById("detail-modal")
        .classList.remove("active");
}


// 산책 기록 작성 화면 열기
function openFormModal(edit) {

    closeDetailModal();


    var modal = document.getElementById("form-modal");
    var title = document.getElementById("form-modal-title");
    var form = document.getElementById("record-form");


    // 수정할 때
    if (edit == true) {

        var record = records[selectedIndex];


        title.textContent = "산책 기록 수정";


        document.getElementById("record-index").value =
            selectedIndex;


        document.getElementById("input-datetime").value =
            record.datetime;

        document.getElementById("input-duration").value =
            record.duration;

        document.getElementById("input-location").value =
            record.location;

        document.getElementById("input-memo").value =
            record.memo;


        setRating(record.rating);
    }


    // 새로 작성할 때
    else {

        title.textContent = "새로운 산책 기록";

        form.reset();

        document.getElementById("record-index").value = -1;

        setDate();

        setRating(5);
    }


    modal.classList.add("active");
}


// 기록 작성 화면 닫기
function closeFormModal() {

    document.getElementById("form-modal")
        .classList.remove("active");
}


// 별점 선택
function setRating(number) {

    rating = number;


    // 별 5개를 가져오기
    var stars =
        document.getElementById("star-picker").children;


    for (var i = 0; i < 5; i++) {

        if (i < number) {
            stars[i].classList.add("active");
        } else {
            stars[i].classList.remove("active");
        }
    }
}


// 현재 날짜 넣기
function setDate() {

    var date = new Date();

    var year = date.getFullYear();
    var month = date.getMonth() + 1;
    var day = date.getDate();
    var hour = date.getHours();
    var minute = date.getMinutes();


    if (month < 10) {
        month = "0" + month;
    }

    if (day < 10) {
        day = "0" + day;
    }

    if (hour < 10) {
        hour = "0" + hour;
    }

    if (minute < 10) {
        minute = "0" + minute;
    }


    var result =
        year + "-" +
        month + "-" +
        day + "T" +
        hour + ":" +
        minute;


    document.getElementById("input-datetime").value = result;
}


// 버튼에 기능 연결
function buttonSetting() {

    // + 버튼
    document.getElementById("open-add-btn").onclick = function() {
        openFormModal(false);
    };


    // 상세보기 닫기 버튼
    document.getElementById("close-detail-btn").onclick = function() {
        closeDetailModal();
    };


    // 상세보기 아래 닫기 버튼
    document.getElementById("close-detail-action-btn").onclick = function() {
        closeDetailModal();
    };


    // 작성 화면 닫기
    document.getElementById("close-form-btn").onclick = function() {
        closeFormModal();
    };


    // 수정 버튼
    document.getElementById("edit-record-btn").onclick = function() {
        openFormModal(true);
    };


    // 삭제 버튼
    document.getElementById("delete-record-btn").onclick = function() {

        if (selectedIndex != -1) {

            records.splice(selectedIndex, 1);

            saveRecords();

            showRecords();

            closeDetailModal();
        }
    };


    // 별점 버튼
    document.getElementById("star-picker").onclick = function(e) {

        if (e.target.tagName == "I") {

            var number =
                e.target.getAttribute("data-rating");

            setRating(parseInt(number));
        }
    };


    // 산책 기록 저장
    document.getElementById("record-form").onsubmit = function(e) {

        e.preventDefault();


        var index =
            parseInt(
                document.getElementById("record-index").value
            );


        var datetime =
            document.getElementById("input-datetime").value;

        var duration =
            document.getElementById("input-duration").value;

        var location =
            document.getElementById("input-location").value;

        var memo =
            document.getElementById("input-memo").value;


        // 장소를 이용해서 제목 자동 만들기
        var title;

        if (location == "") {
            title = "새로운 산책";
        } else {
            title = location + " 산책";
        }


        // 새로운 산책 기록 만들기
        var record = {

            title: title,
            datetime: datetime,
            duration: parseInt(duration),
            location: location,
            memo: memo,
            rating: rating,
            badge: makeBadge(parseInt(duration), rating)

        };


        // 수정
        if (index >= 0) {
            records[index] = record;
        }

        // 새로 추가
        else {
            records.unshift(record);
        }


        // 저장하고 화면 다시 보여주기
        saveRecords();
        showRecords();
        closeFormModal();
    };
}