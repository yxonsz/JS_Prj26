import { supabase } from './supabase.js';
import { getLoginUser, getDogId, getDogSize } from './db.js';

var viewPanel = document.getElementById('profile-view');
var editPanel = document.getElementById('profile-form');
var editButton = document.getElementById('edit-button');
var dogAvatar = document.querySelector('.dog-avatar');
var photoButton = document.getElementById('photo-button');
var resetPhotoButton = document.getElementById('reset-photo-button');
var photoInput = document.getElementById('photo-input');
var photoPreview = document.getElementById('photo-preview');

var savedName = localStorage.getItem('dogName');
var savedBreed = localStorage.getItem('dogBreed');
var savedAge = localStorage.getItem('dogAge');
var savedWeight = localStorage.getItem('dogWeight');
var savedPhoto = localStorage.getItem('dogPhoto');

if (savedName == null) {
    savedName = '초코';
}
if (savedBreed == null) {
    savedBreed = '푸들';
}
if (savedAge == null) {
    savedAge = '3';
}
if (savedWeight == null) {
    savedWeight = '4.5';
}

document.getElementById('view-name').textContent = savedName;
document.getElementById('view-breed').textContent = savedBreed;
document.getElementById('view-age').textContent = savedAge;
document.getElementById('view-weight').textContent = savedWeight;

document.getElementById('name').value = savedName;
document.getElementById('breed').value = savedBreed;
document.getElementById('age').value = savedAge;
document.getElementById('weight').value = savedWeight;

if (savedPhoto != null) {
    photoPreview.src = savedPhoto;
    dogAvatar.classList.add('has-photo');
}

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