import { supabase } from './supabase.js';
import { getLoginUser, checkBadgesInDB } from './db.js';

var badgeDetails = {
    'first-walk': { title: '첫 산책', icon: '👣', description: '첫 산책을 기록했어요. 멋진 시작이에요!' },
    'steady-walk': { title: '일정 산책', icon: '🔥', description: '꾸준히 산책하고 있어요. 이 흐름을 이어가 보세요!' },
    'seven-days': { title: '7일 연속', icon: '📅', description: '7일 연속으로 산책하면 이 배지를 획득할 수 있어요.' },
    'ten-hours': { title: '10시간 달성', icon: '◷', description: '누적 산책 시간이 10시간이 되면 이 배지가 열려요.' },
    'fifty-walks': { title: '50회 산책', icon: '♛', description: '산책 기록이 50회가 되면 이 배지를 획득할 수 있어요.' }
};

var modal = document.getElementById('badge-modal');
var modalTitle = document.getElementById('modal-title');
var modalIcon = document.getElementById('modal-icon');
var modalDescription = document.getElementById('modal-description');

document.querySelectorAll('.badge-card').forEach(function(card) {
    card.onclick = function() {
        var detail = badgeDetails[card.dataset.badge];

        if (!detail) {
            return;
        }

        modalTitle.textContent = detail.title;
        modalIcon.textContent = detail.icon;
        modalDescription.textContent = detail.description;
        modal.hidden = false;
    };
});

function closeBadgeModal() {
    modal.hidden = true;
}

document.getElementById('modal-close').onclick = closeBadgeModal;
modal.onclick = function(event) {
    if (event.target === modal) {
        closeBadgeModal();
    }
};

// ===== 로그인한 계정의 뱃지를 DB에서 불러와서 표시 =====
// DB 뱃지 이름 -> 화면 카드(data-badge)
var badgeCardIds = {
    '첫 산책': 'first-walk',
    '7일 연속 산책': 'seven-days',
    '10시간 달성': 'ten-hours',
    '50회 산책': 'fifty-walks'
};

async function loadBadgesFromDB() {
    // 먼저 모든 카드를 잠금 상태로 둡니다. (로그인 안 했거나 아직 못 얻은 뱃지)
    document.querySelectorAll('.badge-card').forEach(function(card) {
        card.classList.remove('earned');
        card.classList.add('locked');
    });

    var user = await getLoginUser();

    if (!user) {
        return;
    }

    try {
        // 산책 기록을 기준으로 달성한 뱃지를 한 번 더 확인해서 저장합니다.
        await checkBadgesInDB(user.id);
    } catch (err) {
        console.error('뱃지 확인 중 오류:', err);
    }

    var badgeResult = await supabase.from('badges').select('id, name');
    var ownedResult = await supabase.from('user_badges').select('badge_id').eq('user_id', user.id);

    if (badgeResult.error || ownedResult.error) {
        console.error('뱃지 불러오기 실패:', badgeResult.error || ownedResult.error);
        return;
    }

    var nameById = {};

    for (var i = 0; i < badgeResult.data.length; i++) {
        nameById[badgeResult.data[i].id] = badgeResult.data[i].name;
    }

    for (var j = 0; j < ownedResult.data.length; j++) {
        var cardId = badgeCardIds[nameById[ownedResult.data[j].badge_id]];
        var card = document.querySelector('.badge-card[data-badge="' + cardId + '"]');

        if (card) {
            card.classList.remove('locked');
            card.classList.add('earned');
        }
    }
}

loadBadgesFromDB();