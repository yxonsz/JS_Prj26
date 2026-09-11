// 로그인 및 회원가입 

<<<<<<< HEAD
window.onload = function() {
=======
document.addEventListener('DOMContentLoaded', function() {
>>>>>>> 3aeebf164c2d2758e4ce971242fe0595cec3de24

    const loginView = document.getElementById('login-view');
    const signupView = document.getElementById('signup-view');

    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    const goToSignup = document.getElementById('go-to-signup');
    const goToLogin = document.getElementById('go-to-login');

    const checkEmailBtn = document.getElementById('btn-check-email');


    // 회원가입 화면
<<<<<<< HEAD
    if (goToSignup) {
        goToSignup.onclick = function(e) {
            if (e) e.preventDefault();
            loginView.classList.remove('active');
            signupView.classList.add('active');
        };
    }


    // 로그인 화면
    if (goToLogin) {
        goToLogin.onclick = function() {
            signupView.classList.remove('active');
            loginView.classList.add('active');
        };
    }


    // 이메일 중복 확인
    if (checkEmailBtn) {
        checkEmailBtn.onclick = function() {
            const email = document.getElementById('signup-email').value;

            if (email == '') {
                alert('이메일을 입력해주세요.');
            }
            else {
                alert('사용 가능한 이메일입니다.');
            }
        };
    }


    // 회원가입
    if (signupForm) {
        signupForm.onsubmit = function(e) {
            if (e) e.preventDefault();

            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-password').value;
            const passwordConfirm = document.getElementById('signup-password-confirm').value;
            const dogName = document.getElementById('dog-name').value;


            if (email == '') {
                alert('이메일을 입력해주세요.');
            }
            else if (password == '') {
                alert('비밀번호를 입력해주세요.');
            }
            else if (password != passwordConfirm) {
                alert('비밀번호가 다릅니다.');
            }
            else if (dogName == '') {
                alert('반려견 이름을 입력해주세요.');
            }
            else {
                localStorage.setItem('dogName', dogName);

                alert('회원가입이 완료되었습니다.');

                signupView.classList.remove('active');
                loginView.classList.add('active');
            }
        };
    }


    // 로그인
    if (loginForm) {
        loginForm.onsubmit = function(e) {
            if (e) e.preventDefault();

            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;


            if (email == '' || password == '') {
                alert('이메일과 비밀번호를 입력해주세요.');
            }
            else {
                alert('로그인 성공!');

                window.location.href = 'app.html';
            }
        };
    }

};
=======
    goToSignup.addEventListener('click', function(e) {
        e.preventDefault();

        loginView.classList.remove('active');
        signupView.classList.add('active');
    });


    // 로그인 화면
    goToLogin.addEventListener('click', function() {

        signupView.classList.remove('active');
        loginView.classList.add('active');

    });


    // 이메일 중복 확인
    checkEmailBtn.addEventListener('click', function() {

        const email = document.getElementById('signup-email').value;

        if (email == '') {
            alert('이메일을 입력해주세요.');
        }
        else {
            alert('사용 가능한 이메일입니다.');
        }

    });


    // 회원가입
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const passwordConfirm = document.getElementById('signup-password-confirm').value;
        const dogName = document.getElementById('dog-name').value;


        if (email == '') {
            alert('이메일을 입력해주세요.');
        }
        else if (password == '') {
            alert('비밀번호를 입력해주세요.');
        }
        else if (password != passwordConfirm) {
            alert('비밀번호가 다릅니다.');
        }
        else if (dogName == '') {
            alert('반려견 이름을 입력해주세요.');
        }
        else {

            alert('회원가입이 완료되었습니다.');

            signupView.classList.remove('active');
            loginView.classList.add('active');
        }

    });


    // 로그인
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;


        if (email == '' || password == '') {
            alert('이메일과 비밀번호를 입력해주세요.');
        }
        else {
            alert('로그인 성공!');

            window.location.href = 'app.html';
        }

    });

});
>>>>>>> 3aeebf164c2d2758e4ce971242fe0595cec3de24
