// Supabase DB 공통 도우미 (record.js, profile.js에서 사용)
import { supabase } from './supabase.js';

// 로그인한 사용자를 돌려줍니다. 로그인 안 했으면 null
export async function getLoginUser() {
    var sessionResult = await supabase.auth.getSession();
    var session = sessionResult.data.session;

    if (session) {
        return session.user;
    }

    return null;
}

// dogs.size(소형/중형/대형)는 필수 값입니다.
// 몸무게가 있으면 몸무게로, 입력하지 않았으면 견종 이름으로 정합니다.
export function getDogSize(weight, breed) {
    if (weight !== null && weight !== undefined && weight !== '' && !isNaN(Number(weight))) {
        var kg = Number(weight);

        if (kg < 10) {
            return '소형';
        }

        if (kg < 25) {
            return '중형';
        }

        return '대형';
    }

    var name = breed || '';
    var smallBreeds = ['말티즈', '푸들', '포메', '비숑', '치와와', '시츄', '닥스훈트'];
    var largeBreeds = ['골든', '허스키', '사모예드'];

    for (var i = 0; i < smallBreeds.length; i++) {
        if (name.indexOf(smallBreeds[i]) >= 0) {
            return '소형';
        }
    }

    for (var j = 0; j < largeBreeds.length; j++) {
        if (name.indexOf(largeBreeds[j]) >= 0) {
            return '대형';
        }
    }

    return '중형';
}

// 같은 시점에 여러 번 불러도 반려견이 중복으로 만들어지지 않게 합니다.
var pendingDogId = null;

// 로그인한 사용자의 반려견 id를 돌려줍니다. 아직 없으면 지금 프로필 값으로 새로 등록합니다.
export function getDogId(user) {
    if (!pendingDogId) {
        pendingDogId = findOrCreateDog(user).finally(function() {
            pendingDogId = null;
        });
    }

    return pendingDogId;
}

// 로그인한 사용자의 반려견 정보(dogs 한 줄)를 돌려줍니다. 로그인 안 했거나 실패하면 null
export async function getMyDog() {
    var user = await getLoginUser();

    if (!user) {
        return null;
    }

    var dogId = await getDogId(user);

    if (!dogId) {
        return null;
    }

    var result = await supabase
        .from('dogs')
        .select('*')
        .eq('id', dogId)
        .single();

    if (result.error) {
        console.error('반려견 정보 불러오기 실패:', result.error);
        return null;
    }

    return result.data;
}

async function findOrCreateDog(user) {
    try {
        var found = await supabase
            .from('dogs')
            .select('id')
            .eq('user_id', user.id)
            .order('created_at', { ascending: true })
            .limit(1);

        if (found.error) {
            console.error('반려견 조회 실패:', found.error);
            return null;
        }

        if (found.data.length > 0) {
            return found.data[0].id;
        }

        // 회원가입 정보가 없으면 프로필 화면의 기본값(초코 / 푸들 / 3살)으로 등록합니다.
        // 회원가입 때 입력한 정보(user_metadata)를 가장 먼저 사용합니다.
        var meta = user.user_metadata || {};
        var name = meta.dog_name || localStorage.getItem('dogName') || '초코';
        var breed = meta.dog_breed || localStorage.getItem('dogBreed') || '푸들';
        var ageText = meta.dog_age != null ? meta.dog_age : localStorage.getItem('dogAge');
        var weightText = localStorage.getItem('dogWeight');
        var age = ageText == null ? 3 : Number(ageText);
        // 몸무게는 입력한 적이 없으면 비워 둡니다 (화면에는 "입력안함"으로 표시).
        var weight = (weightText == null || weightText === '') ? null : Number(weightText);

        var created = await supabase
            .from('dogs')
            .insert({
                user_id: user.id,
                name: name,
                breed: breed,
                size: getDogSize(weight, breed),
                age: age,
                weight: weight
            })
            .select('id')
            .single();

        if (created.error) {
            console.error('반려견 등록 실패:', created.error);
            return null;
        }

        return created.data.id;
    } catch (err) {
        console.error('반려견 조회/등록 중 오류:', err);
        return null;
    }
}

// 산책 기록이 저장된 뒤 뱃지 조건을 확인하고, 새로 달성한 뱃지를 user_badges에 저장합니다.
export async function checkBadgesInDB(userId) {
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