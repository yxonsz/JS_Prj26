import { supabase } from './supabase.js';
import { getLoginUser, getDogId } from './db.js';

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

// ===== Supabase DB 저장 =====
// walk_records 테이블에 저장합니다. 로그인하지 않았으면 DB 저장만 건너뜁니다.
// (제목/배지 문구는 DB에 컬럼이 없어서 저장하지 않습니다.)
async function saveRecordToDB(record) {
    try {
        var user = await getLoginUser();

        if (!user) {
            console.warn("로그인하지 않아 DB에 저장하지 못했습니다.");
            return;
        }

        // "2023-10-25T17:30" -> 날짜 / 시간으로 나눠서 저장
        var parts = String(record.datetime).split("T");

        var row = {
            walk_date: parts[0],
            walk_time: parts[1],
            duration: Number(record.duration),
            place: record.place,
            memo: record.memo,
            rating: Number(record.rating)
        };

        if (record.id) {
            // 이미 DB에 있는 기록이면 수정
            var updateResult = await supabase
                .from("walk_records")
                .update(row)
                .eq("id", record.id);

            if (updateResult.error) {
                console.error("DB 수정 실패:", updateResult.error);
                return;
            }
        } else {
            // 새 기록이면 추가하고, 받아온 id를 기록에 붙여둠
            var dogId = await getDogId(user);

            if (!dogId) {
                console.error("반려견 정보를 찾지 못해 DB에 저장하지 못했습니다.");
                return;
            }

            row.user_id = user.id;
            row.dog_id = dogId;

            var insertResult = await supabase
                .from("walk_records")
                .insert(row)
                .select("id")
                .single();

            if (insertResult.error) {
                console.error("DB 저장 실패:", insertResult.error);
                return;
            }

            record.id = insertResult.data.id;
            saveRecords();
        }

        await checkBadgesInDB(user.id);
    } catch (err) {
        console.error("DB 저장 중 오류:", err);
    }
}

async function deleteRecordFromDB(record) {
    if (!record || !record.id) {
        return;
    }

    try {
        var deleteResult = await supabase
            .from("walk_records")
            .delete()
            .eq("id", record.id);

        if (deleteResult.error) {
            console.error("DB 삭제 실패:", deleteResult.error);
        }
    } catch (err) {
        console.error("DB 삭제 중 오류:", err);
    }
}

// 산책 기록이 저장된 뒤 뱃지 조건을 확인하고, 새로 달성한 뱃지를 user_badges에 저장합니다.
async function checkBadgesInDB(userId) {
    var recordResult = await supabase
        .from("walk_records")
        .select("walk_date, duration")
        .eq("user_id", userId);

    if (recordResult.error) {
        console.error("뱃지 확인용 기록 조회 실패:", recordResult.error);
        return;
    }

    var rows = recordResult.data;
    var totalCount = rows.length;
    var totalMinutes = 0;
    var dateMap = {};

    for (var i = 0; i < rows.length; i++) {
        totalMinutes = totalMinutes + rows[i].duration;
        dateMap[rows[i].walk_date] = true;
    }

    // 가장 길게 이어진 연속 산책 일수 계산
    var dates = Object.keys(dateMap).sort();
    var maxStreak = 0;
    var streak = 0;
    var prevTime = null;

    for (var j = 0; j < dates.length; j++) {
        var currentTime = new Date(dates[j] + "T00:00:00Z").getTime();

        if (prevTime != null && currentTime - prevTime == 86400000) {
            streak = streak + 1;
        } else {
            streak = 1;
        }

        if (streak > maxStreak) {
            maxStreak = streak;
        }

        prevTime = currentTime;
    }

    var badgeResult = await supabase
        .from("badges")
        .select("id, name, condition");

    var ownedResult = await supabase
        .from("user_badges")
        .select("badge_id")
        .eq("user_id", userId);

    if (badgeResult.error || ownedResult.error) {
        console.error("뱃지 조회 실패:", badgeResult.error || ownedResult.error);
        return;
    }

    var owned = {};

    for (var k = 0; k < ownedResult.data.length; k++) {
        owned[ownedResult.data[k].badge_id] = true;
    }

    var newBadges = [];

    for (var n = 0; n < badgeResult.data.length; n++) {
        var badge = badgeResult.data[n];
        var value = 0;

        if (owned[badge.id]) {
            continue;
        }

        if (badge.name == "첫 산책" || badge.name == "50회 산책") {
            value = totalCount;
        }
        else if (badge.name == "7일 연속 산책") {
            value = maxStreak;
        }
        else if (badge.name == "10시간 달성") {
            value = totalMinutes;
        }
        else {
            continue;
        }

        if (value >= badge.condition) {
            newBadges.push({ user_id: userId, badge_id: badge.id });
        }
    }

    if (newBadges.length > 0) {
        var insertBadgeResult = await supabase
            .from("user_badges")
            .insert(newBadges);

        if (insertBadgeResult.error) {
            console.error("뱃지 저장 실패:", insertBadgeResult.error);
        }
    }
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
        record.id = records[index].id;
        records[index] = record;
    } else {
        records.unshift(record);
    }

    saveRecords();
    showRecords();
    closeForm();

    // DB에도 저장
    saveRecordToDB(record);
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
        var deletedRecord = records[selectedIndex];

        records.splice(selectedIndex, 1);
        saveRecords();
        showRecords();
        closeDetail();

        // DB에서도 삭제
        deleteRecordFromDB(deletedRecord);
    }
}

// 카드의 onclick='openDetail(..)'에서 쓸 수 있게 전역으로 등록
window.openDetail = openDetail;