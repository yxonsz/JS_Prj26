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

document.getElementById('notification-button').onclick = function() {
    alert('새로운 알림이 없어요.');
};