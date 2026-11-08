import { supabase } from './supabase.js';
import { getLoginUser, getDogId, getDogSize, getMyDog } from './db.js';

var viewPanel = document.getElementById('profile-view');
var editPanel = document.getElementById('profile-form');
var editButton = document.getElementById('edit-button');
var dogAvatar = document.querySelector('.dog-avatar');
var photoButton = document.getElementById('photo-button');
var resetPhotoButton = document.getElementById('reset-photo-button');
var photoInput = document.getElementById('photo-input');
var photoPreview = document.getElementById('photo-preview');

// 화면(보기 + 수정 입력칸)에 반려견 정보 채우기
function showDog(name, breed, age, weight) {
    document.getElementById('view-name').textContent = name;
    document.getElementById('view-breed').textContent = breed;
    document.getElementById('view-age').textContent = age;

    document.getElementById('name').value = name;
    document.getElementById('breed').value = breed;
    document.getElementById('age').value = age;

    showWeight(weight);
}

// 몸무게를 보여줍니다. 입력한 적이 없으면 "입력안함"으로 표시합니다.
function showWeight(weight) {
    var hasWeight = weight !== null && weight !== undefined && weight !== '';
    var unit = document.getElementById('view-weight-unit');

    document.getElementById('view-weight').textContent = hasWeight ? weight : '입력안함';
    document.getElementById('weight').value = hasWeight ? weight : '';

    if (unit) {
        unit.hidden = !hasWeight;
    }
}

// 사진 보여주기 (주소가 없으면 기본 이미지)
function showPhoto(url) {
    if (url) {
        photoPreview.src = url;
        dogAvatar.classList.add('has-photo');
    } else {
        photoPreview.removeAttribute('src');
        dogAvatar.classList.remove('has-photo');
    }
}

// 1) 브라우저에 저장해 둔 값이 있으면 먼저 보여줍니다. 없으면 기본값이 잠깐 보이지 않게 비워 둡니다.
var savedName = localStorage.getItem('dogName');
var savedBreed = localStorage.getItem('dogBreed');
var savedAge = localStorage.getItem('dogAge');
var savedWeight = localStorage.getItem('dogWeight');
var savedPhoto = localStorage.getItem('dogPhoto');

if (savedName != null) {
    showDog(savedName, savedBreed || '', savedAge || '', savedWeight || '');
} else {
    showDog('', '', '', '');
}

showPhoto(savedPhoto);

// 2) 로그인한 사용자의 반려견 정보를 DB에서 불러와 덮어씁니다.
async function loadDogFromDB() {
    var dog = await getMyDog();

    if (!dog) {
        // 로그인하지 않았거나 불러오지 못했을 때만 기본값 표시
        if (savedName == null) {
            showDog('초코', '푸들', '3', '');
        }
        return;
    }

    showDog(dog.name, dog.breed, dog.age, dog.weight);
    showPhoto(dog.photo_url);

    localStorage.setItem('dogName', dog.name);
    localStorage.setItem('dogBreed', dog.breed);
    localStorage.setItem('dogAge', dog.age);
    if (dog.weight != null) {
        localStorage.setItem('dogWeight', dog.weight);
    } else {
        localStorage.removeItem('dogWeight');
    }

    if (dog.photo_url) {
        localStorage.setItem('dogPhoto', dog.photo_url);
    } else {
        localStorage.removeItem('dogPhoto');
    }
}

loadDogFromDB();

photoButton.onclick = function() {
    photoInput.value = '';
    photoInput.click();
};

photoInput.onchange = function() {
    var file = photoInput.files[0];

    if (!file) {
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert('사진은 5MB 이하만 등록할 수 있습니다.');
        photoInput.value = '';
        return;
    }

    var reader = new FileReader();

    reader.onload = function() {
        photoPreview.src = reader.result;
        dogAvatar.classList.add('has-photo');
        localStorage.setItem('dogPhoto', reader.result);
    };

    reader.readAsDataURL(file);

    uploadPhotoToDB(file);
};

resetPhotoButton.onclick = function() {
    photoInput.value = '';
    photoPreview.removeAttribute('src');
    dogAvatar.classList.remove('has-photo');
    localStorage.removeItem('dogPhoto');

    savePhotoUrlToDB(null);
};

editButton.onclick = function() {
    viewPanel.hidden = true;
    editPanel.hidden = false;
};

editPanel.onsubmit = function() {
    var name = document.getElementById('name').value;
    var breed = document.getElementById('breed').value;
    var age = document.getElementById('age').value;
    var weight = document.getElementById('weight').value;

    if (name == '' || breed == '' || age == '') {
        return false;
    }

    localStorage.setItem('dogName', name);
    localStorage.setItem('dogBreed', breed);
    localStorage.setItem('dogAge', age);
    if (weight == '') {
        localStorage.removeItem('dogWeight');
    } else {
        localStorage.setItem('dogWeight', weight);
    }

    saveProfileToDB(name, breed, age, weight);

    document.getElementById('view-name').textContent = name;
    document.getElementById('view-breed').textContent = breed;
    document.getElementById('view-age').textContent = age;
    showWeight(weight);

    editPanel.hidden = true;
    viewPanel.hidden = false;

    return false;
};

// ===== 로그아웃 =====
// 프로필 메뉴 맨 아래에 로그아웃 버튼을 붙입니다.
var profileSection = document.querySelector('.profile-section');

if (profileSection) {
    var logoutButton = document.createElement('button');

    logoutButton.type = 'button';
    logoutButton.id = 'logout-button';
    logoutButton.className = 'logout-button';
    logoutButton.textContent = '로그아웃';

    profileSection.appendChild(logoutButton);

    logoutButton.onclick = async function() {
        logoutButton.disabled = true;

        try {
            // 이 기기의 로그인만 해제합니다. 서버 응답이 늦어도 3초 뒤에는 다음으로 넘어갑니다.
            await Promise.race([
                supabase.auth.signOut({ scope: 'local' }),
                new Promise(function(resolve) { setTimeout(resolve, 3000); })
            ]);
        } catch (err) {
            console.error('로그아웃 중 오류:', err);
        }

        // 로그인 정보가 이 브라우저에 남아 있지 않도록 한 번 더 지웁니다.
        var keys = Object.keys(localStorage);

        for (var i = 0; i < keys.length; i++) {
            if (keys[i].indexOf('sb-') == 0 && keys[i].indexOf('-auth-token') > 0) {
                localStorage.removeItem(keys[i]);
            }
        }

        // 다른 계정으로 로그인했을 때 이전 반려견 정보가 섞이지 않게 비웁니다.
        localStorage.removeItem('dogName');
        localStorage.removeItem('dogBreed');
        localStorage.removeItem('dogAge');
        localStorage.removeItem('dogWeight');
        localStorage.removeItem('dogPhoto');
        localStorage.removeItem('walkRecords');

        // 로그인 화면으로 이동
        window.location.replace('../index.html');
    };
}

// ===== Supabase DB 저장 =====
// dogs 테이블(사진은 dog-photos 저장소)에 저장합니다.
// 로그인하지 않았으면 DB 저장만 건너뜁니다.
async function saveProfileToDB(name, breed, age, weight) {
    try {
        var user = await getLoginUser();

        if (!user) {
            console.warn('로그인하지 않아 DB에 저장하지 못했습니다.');
            return;
        }

        var dogId = await getDogId(user);

        if (!dogId) {
            return;
        }

        var weightValue = (weight === '' || weight == null) ? null : Number(weight);

        var result = await supabase
            .from('dogs')
            .update({
                name: name,
                breed: breed,
                size: getDogSize(weightValue, breed),
                age: Number(age),
                weight: weightValue
            })
            .eq('id', dogId);

        if (result.error) {
            console.error('프로필 DB 저장 실패:', result.error);
        }
    } catch (err) {
        console.error('프로필 DB 저장 중 오류:', err);
    }
}

async function savePhotoUrlToDB(photoUrl) {
    try {
        var user = await getLoginUser();

        if (!user) {
            console.warn('로그인하지 않아 DB에 저장하지 못했습니다.');
            return;
        }

        var dogId = await getDogId(user);

        if (!dogId) {
            return;
        }

        var result = await supabase
            .from('dogs')
            .update({ photo_url: photoUrl })
            .eq('id', dogId);

        if (result.error) {
            console.error('사진 주소 DB 저장 실패:', result.error);
        }
    } catch (err) {
        console.error('사진 주소 DB 저장 중 오류:', err);
    }
}

async function uploadPhotoToDB(file) {
    try {
        var user = await getLoginUser();

        if (!user) {
            console.warn('로그인하지 않아 사진을 DB에 저장하지 못했습니다.');
            return;
        }

        var ext = file.name.split('.').pop().toLowerCase();

        if (!/^[a-z0-9]+$/.test(ext)) {
            ext = 'jpg';
        }

        var path = user.id + '/' + Date.now() + '.' + ext;

        var uploadResult = await supabase.storage
            .from('dog-photos')
            .upload(path, file, { contentType: file.type });

        if (uploadResult.error) {
            console.error('사진 업로드 실패:', uploadResult.error);
            return;
        }

        var urlResult = supabase.storage.from('dog-photos').getPublicUrl(path);

        await savePhotoUrlToDB(urlResult.data.publicUrl);
    } catch (err) {
        console.error('사진 업로드 중 오류:', err);
    }
}