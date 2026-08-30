document.addEventListener('DOMContentLoaded', () => {
  // DOM 요소 참조
  const loginView = document.getElementById('login-view');
  const signupView = document.getElementById('signup-view');

  const goToSignupBtn = document.getElementById('go-to-signup');
  const goToLoginBtn = document.getElementById('go-to-login');

  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const checkEmailBtn = document.getElementById('btn-check-email');

  let isEmailChecked = false; // 이메일 중복 확인 여부

  // 1. 화면 전환 (로그인 <-> 회원가입)
  goToSignupBtn.addEventListener('click', (e) => {
    e.preventDefault();
    loginView.classList.remove('active');
    signupView.classList.add('active');
  });

  goToLoginBtn.addEventListener('click', () => {
    signupView.classList.remove('active');
    loginView.classList.add('active');
  });

  // 2. 이메일 중복 확인 버튼 클릭시
  checkEmailBtn.addEventListener('click', () => {
    const email = document.getElementById('signup-email').value;
    if (!email) {
      alert('이메일을 입력해 주세요.');
      return;
    }

    // TODO: Supabase 또는 DB 중복 확인 연동 예정
    alert('사용 가능한 이메일입니다!');
    isEmailChecked = true;
  });

  // 3. 회원가입 폼 제출
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const password = document.getElementById('signup-password').value;
    const passwordConfirm = document.getElementById('signup-password-confirm').value;
    const dogName = document.getElementById('dog-name').value;

    if (!isEmailChecked) {
      alert('이메일 중복 확인을 먼저 진행해 주세요.');
      return;
    }

    if (password !== passwordConfirm) {
      alert('비밀번호가 일치하지 않습니다.');
      return;
    }

    // 임시 로컬스토리지 저장 (반려견 이름 연동용)
    localStorage.setItem('dogName', dogName);

    alert(`회원가입이 완료되었습니다! ${dogName}와(과) 함께 산책을 시작해보세요.`);
    
    // 회원가입 성공 후 로그인 화면으로 이동
    signupView.classList.remove('active');
    loginView.classList.add('active');
  });

  // 4. 로그인 폼 제출
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    if (email && password) {
      // TODO: Supabase Auth 로그인 처리
      alert('로그인 성공! 메인 화면으로 이동합니다.');
      // app.html (산책 날씨 메인 화면)으로 이동
      window.location.href = 'app.html';
    }
  });
});