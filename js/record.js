var records = [];
var selectedIndex = -1;
var rating = 5;

// 처음 켰을 때 보여줄 예시 기록들
var sampleRecords = [
    {
        datetime: "2023-10-25T17:30",
        duration: 30,
        place: "동네 멍멍공원",
        memo: "비 오기 전에 후딱 다녀왔어요.",
        rating: 5,
    },
    {
        datetime: "2023-10-24T20:00",
        duration: 15,
        place: "아파트 단지 산책로",
        memo: "바람이 조금 불어서 짧게 산책했어요.",
        rating: 3,
    }
];

window.onload = function() {
    loadRecords();
    showRecords();

    document.getElementById("open-add-btn").onclick = function() {
        openForm();
    };

    document.getElementById("close-detail-btn").onclick = function() {
        closeDetail();
    };

    document.getElementById("close-detail-action-btn").onclick = function() {
        closeDetail();
    };

    document.getElementById("close-form-btn").onclick = function() {
        closeForm();
    };

    document.getElementById("edit-record-btn").onclick = function() {
        editRecord();
    };

    document.getElementById("delete-record-btn").onclick = function() {
        deleteRecord();
    };

    // 별점 클릭
    var stars = document.getElementById("star-picker").children;

    for (var i = 0; i < stars.length; i++) {
        stars[i].onclick = function() {
            rating = this.getAttribute("data-rating");
            showStars();
        };
    }

    document.getElementById("record-form").onsubmit = function() {
        saveRecord();
        return false;
    };
};

function loadRecords() {
    var data = localStorage.getItem("walkRecords");

    // 저장된게 없으면 예시 데이터로 시작
    if (data == null) {
        records = sampleRecords;
        saveRecords();
    } else {
        records = JSON.parse(data);
    }

    for (var i = 0; i < records.length; i++) {
        if (!records[i].title) {
            records[i].title = (records[i].place || "우리 동네") + " 산책";
        }
    }
    saveRecords();
}

function saveRecords() {
    localStorage.setItem("walkRecords", JSON.stringify(records));
}

function showRecords() {
    var list = document.getElementById("record-list");
    var count = document.getElementById("record-count");

    count.textContent = records.length;
    list.innerHTML = "";

    if (records.length == 0) {
        list.innerHTML =
            "<div class='empty-state'>" +
            "<span class='empty-icon'>🐾</span>" +
            "<p>아직 산책 기록이 없어요.<br>" +
            "위의 + 버튼으로 첫 기록을 남겨보세요!</p>" +
            "</div>";
        return;
    }

    for (var i = 0; i < records.length; i++) {
        var record = records[i];

        list.innerHTML +=
            "<div class='record-card' onclick='openDetail(" + i + ")'>" +
            "<div class='card-top'>" +
            "<span class='card-date'>" +
            formatDate(record.datetime) +
            "</span>" +
            "<span class='stars-display'>" +
            getStars(record.rating) +
            "</span>" +
            "</div>" +
            "<div class='card-title'>" +
            record.title +
            "</div>" +
            "<div class='card-bottom'>" +
            "<span class='card-info'>🕐 " +
            record.duration + "분 산책함</span>" +
            "<span class='badge-tag'>" +
            (record.badge || getBadge(record.rating)) +
            "</span>" +
            "</div>" +
            "</div>";
    }
}

function formatDate(value) {
    var date = new Date(value);
    var year = date.getFullYear();
    var month = date.getMonth() + 1;
    var day = date.getDate();
    var hour = date.getHours();
    var minute = date.getMinutes();
    var days = ["일", "월", "화", "수", "목", "금", "토"];
    var time = "오전";

    if (hour >= 12) {
        time = "오후";

        if (hour > 12) {
            hour = hour - 12;
        }
    }

    if (hour == 0) {
        hour = 12;
    }

    // 한 자리 숫자면 앞에 0 붙이기
    if (month < 10) {
        month = "0" + month;
    }

    if (day < 10) {
        day = "0" + day;
    }

    if (minute < 10) {
        minute = "0" + minute;
    }

    return year + "." + month + "." + day +
        " (" + days[date.getDay()] + ") " +
        time + " " + hour + ":" + minute;
}

function getStars(number) {
    var result = "";

    for (var i = 1; i <= 5; i++) {
        if (i <= number) {
            result = result + "★";
        } else {
            result = result + "☆";
        }
    }

    return result;
}

function getBadge(number) {
    var badge = "";

    if (number == 5) {
        badge = "꼬리 폭풍 흔들기! 🐕";
    }
    else if (number == 4) {
        badge = "신나는 하루였어요 🐕💨";
    }
    else if (number == 3) {
        badge = "짧지만 소중한 산책 🌤️";
    }
    else if (number == 2) {
        badge = "힘들었지만 함께라 좋았어요 💛";
    }
    else {
        badge = "오늘은 컨디션이 별로였나봐요..";
    }

    return badge;
}

function showStars() {
    var stars = document.getElementById("star-picker").children;

    for (var i = 0; i < 5; i++) {
        if (i < rating) {
            stars[i].classList.add("active");
        } else {
            stars[i].classList.remove("active");
        }
    }
}

function openForm() {
    document.getElementById("record-form").reset();
    document.getElementById("record-index").value = -1;
    document.getElementById("form-modal-title").textContent = "새로운 산책 기록";

    rating = 5;
    showStars();

    // 지금 시간 기본값으로 넣어주기
    var now = new Date();
    var year = now.getFullYear();
    var month = now.getMonth() + 1;
    var day = now.getDate();
    var hour = now.getHours();
    var minute = now.getMinutes();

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

    document.getElementById("input-datetime").value =
        year + "-" + month + "-" + day +
        "T" + hour + ":" + minute;

    document.getElementById("form-modal").classList.add("active");
}

function closeForm() {
    document.getElementById("form-modal").classList.remove("active");
}

function openDetail(index) {
    selectedIndex = index;

    var record = records[index];

    document.getElementById("detail-title").textContent = record.title;
    document.getElementById("detail-datetime").textContent = formatDate(record.datetime);
    document.getElementById("detail-duration").textContent = record.duration + "분";
    document.getElementById("detail-location").textContent = record.place;
    document.getElementById("detail-memo").textContent = record.memo;
    document.getElementById("detail-stars").textContent = getStars(record.rating);

    document.getElementById("detail-modal").classList.add("active");
}

function closeDetail() {
    document.getElementById("detail-modal").classList.remove("active");
}

function saveRecord() {
    var datetime = document.getElementById("input-datetime").value;
    var duration = document.getElementById("input-duration").value;
    var place = document.getElementById("input-location").value;
    var title = document.getElementById("input-title").value.trim();
    var memo = document.getElementById("input-memo").value;

    if (place == "") {
        place = "우리 동네";
    }

    if (title == "") {
        title = place + " 산책";
    }

    var record = {
        datetime: datetime,
        duration: duration,
        title: title,
        place: place,
        memo: memo,
        rating: rating,
        badge: getBadge(rating)
    };

    var index = document.getElementById("record-index").value;

    // index가 -1이 아니면 수정, 아니면 새로 추가
    if (index >= 0) {
        records[index] = record;
    } else {
        records.unshift(record);
    }

    saveRecords();
    showRecords();
    closeForm();
}

function editRecord() {
    var record = records[selectedIndex];

    document.getElementById("record-index").value = selectedIndex;
    document.getElementById("input-datetime").value = record.datetime;
    document.getElementById("input-duration").value = record.duration;
    document.getElementById("input-location").value = record.place;
    document.getElementById("input-title").value = record.title;
    document.getElementById("input-memo").value = record.memo;

    rating = record.rating;
    showStars();

    document.getElementById("form-modal-title").textContent = "산책 기록 수정";

    closeDetail();
    document.getElementById("form-modal").classList.add("active");
}

function deleteRecord() {
    if (selectedIndex >= 0) {
        records.splice(selectedIndex, 1);
        saveRecords();
        showRecords();
        closeDetail();
    }
}