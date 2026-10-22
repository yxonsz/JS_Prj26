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

// dogs.size(소형/중형/대형)는 필수 값이라 몸무게로 정합니다.
export function getDogSize(weight) {
    var kg = Number(weight);

    if (kg < 10) {
        return '소형';
    }

    if (kg < 25) {
        return '중형';
    }

    return '대형';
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

        // 프로필 화면의 기본값(초코 / 푸들 / 3살 / 4.5kg)과 같은 값으로 등록합니다.
        var metaName = user.user_metadata ? user.user_metadata.dog_name : null;
        var name = localStorage.getItem('dogName') || metaName || '초코';
        var breed = localStorage.getItem('dogBreed') || '푸들';
        var ageText = localStorage.getItem('dogAge');
        var weightText = localStorage.getItem('dogWeight');
        var age = ageText == null ? 3 : Number(ageText);
        var weight = weightText == null ? 4.5 : Number(weightText);

        var created = await supabase
            .from('dogs')
            .insert({
                user_id: user.id,
                name: name,
                breed: breed,
                size: getDogSize(weight),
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