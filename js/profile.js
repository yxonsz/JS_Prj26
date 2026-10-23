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
    document.getElementById('view-weight').textContent = weight;

    document.getElementById('name').value = name;
    document.getElementById('breed').value = breed;
    document.getElementById('age').value = age;
    document.getElementById('weight').value = weight;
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
    showDog(savedName, savedBreed || '', savedAge || '', savedWeight || '4.5');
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
            showDog('초코', '푸들', '3', '4.5');
        }
        return;
    }

    showDog(dog.name, dog.breed, dog.age, dog.weight);
    showPhoto(dog.photo_url);

    localStorage.setItem('dogName', dog.name);
    localStorage.setItem('dogBreed', dog.breed);
    localStorage.setItem('dogAge', dog.age);
    localStorage.setItem('dogWeight', dog.weight);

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

    if (name == '' || breed == '' || age == '' || weight == '') {
        return false;
    }

    localStorage.setItem('dogName', name);
    localStorage.setItem('dogBreed', breed);
    localStorage.setItem('dogAge', age);
    localStorage.setItem('dogWeight', weight);

    saveProfileToDB(name, breed, age, weight);

    document.getElementById('view-name').textContent = name;
    document.getElementById('view-breed').textContent = breed;
    document.getElementById('view-age').textContent = age;
    document.getElementById('view-weight').textContent = weight;

    editPanel.hidden = true;
    viewPanel.hidden = false;

    return false;
};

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

        var result = await supabase
            .from('dogs')
            .update({
                name: name,
                breed: breed,
                size: getDogSize(weight),
                age: Number(age),
                weight: Number(weight)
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