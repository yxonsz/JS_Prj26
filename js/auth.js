// 로그인 및 회원가입 
import { supabase } from './supabase.js';

window.onload = function() {
    var loginView = document.getElementById('login-view');
    var signupView = document.getElementById('signup-view');

    var loginForm = document.getElementById('login-form');
    var signupForm = document.getElementById('signup-form');

    var goToSignup = document.getElementById('go-to-signup');
    var goToLogin = document.getElementById('go-to-login');
    var goToLogin2 = document.getElementById('go-to-login-2');

    var checkEmailBtn = document.getElementById('btn-check-email');


    // 회원가입 화면
    if (goToSignup) {
        goToSignup.onclick = function() {
            loginView.classList.remove('active');
            signupView.classList.add('active');
            return false;
        };
    }


    // 로그인 화면
    if (goToLogin) {
        goToLogin.onclick = function() {
            signupView.classList.remove('active');
            loginView.classList.add('active');
            return false;
        };
    }

    if (goToLogin2) {
        goToLogin2.onclick = function() {
            signupView.classList.remove('active');
            loginView.classList.add('active');
            return false;
        };
    }


    // 이메일 중복 확인
    if (checkEmailBtn) {
        checkEmailBtn.onclick = function() {
            var email = document.getElementById('signup-email').value;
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
        signupForm.onsubmit = async function(event) {
            event.preventDefault();
            var email = document.getElementById('signup-email').value;
            var password = document.getElementById('signup-password').value;
            var passwordConfirm = document.getElementById('signup-password-confirm').value;
            var dogName = document.getElementById('dog-name').value;
            var dogBreed = document.getElementById('dog-type').value;
            var dogAge = document.getElementById('dog-age').value;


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
            else if (dogBreed == '') {
                alert('반려견 종류를 입력해주세요.');
            }
            else if (dogAge == '') {
                alert('반려견 나이를 입력해주세요.');
            }
            else {
                // Supabase에 회원가입 (반려견 이름은 사용자 정보에 함께 저장)
                var signupResult = await supabase.auth.signUp({
                    email: email,
                    password: password,
                    options: { data: { dog_name: dogName } }
                });

                if (signupResult.error) {
                    alert('회원가입 실패: ' + signupResult.error.message);
                    return false;
                }

                localStorage.setItem('dogName', dogName);
                localStorage.setItem('dogBreed', dogBreed);
                localStorage.setItem('dogAge', dogAge);

                alert('회원가입이 완료되었습니다.');

                signupView.classList.remove('active');
                loginView.classList.add('active');
            }

            return false;
        };
    }


    // 로그인
    if (loginForm) {
        loginForm.onsubmit = async function(event) {
            event.preventDefault();
            var email = document.getElementById('login-email').value;
            var password = document.getElementById('login-password').value;

            if (email == '' || password == '') {
                alert('이메일과 비밀번호를 입력해주세요.');
            }
            else {
                // Supabase 로그인
                var loginResult = await supabase.auth.signInWithPassword({
                    email: email,
                    password: password
                });

                if (loginResult.error) {
                    alert('로그인 실패: ' + loginResult.error.message);
                    return false;
                }

                alert('로그인 성공!');

                window.location.href = 'html/app.html';
            }
            return false;
        };
    }

};