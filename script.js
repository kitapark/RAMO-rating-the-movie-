

/* ── 상태 ── */
var currentUser = JSON.parse(localStorage.getItem('ramoUser') || 'null');
var users = JSON.parse(localStorage.getItem('ramoUsers') || '[]');
var reviews = JSON.parse(localStorage.getItem('ramoReviews') || '[]');
var selectedStar = 0;

/* ── 초기화 ── */
window.onload = function() {
    updateLoginUI();
    renderBoard();
    updateStats();
    if (localStorage.getItem('ramoDark') === '1') document.body.classList.add('dark');
};

/* ── 섹션 전환 ── */
function showSection(id) {
    document.querySelectorAll('.section').forEach(function(s){ s.classList.remove('active'); });
    document.querySelectorAll('#nav a').forEach(function(a){ a.classList.remove('active-nav'); });
    var el = document.getElementById(id);
    if (el) { el.classList.add('active'); }
    var navA = document.querySelector('#nav a[data-section="'+id+'"]');
    if (navA) navA.classList.add('active-nav');
    if (id === 'board') renderBoard();
    return false;
}

/* ── 다크모드 ── */
function toggleDark() {
    document.body.classList.toggle('dark');
    localStorage.setItem('ramoDark', document.body.classList.contains('dark') ? '1' : '0');
}

/* ── Toast ── */
function showToast(msg, type) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.className = 'toast show ' + (type || '');
    setTimeout(function(){ t.classList.remove('show'); }, 3000);
}

/* ── 별점 선택 ── */
function pickStar(val) {
    selectedStar = val;
    document.getElementById('rStar').value = val;
    var labels = ['★☆☆☆☆','★★☆☆☆','★★★☆☆','★★★★☆','★★★★★'];
    var texts = ['별로예요','그냥 그래요','보통이에요','좋아요!','최고예요!'];
    document.getElementById('starLabel').textContent = labels[val-1] + ' ' + texts[val-1];
    document.querySelectorAll('#starPicker span').forEach(function(s, i){
        s.classList.toggle('on', i < val);
    });
    document.getElementById('rStarErr').textContent = '';
}

/* ── 글자수 카운트 ── */
function updateCharCount() {
    var v = document.getElementById('rComment').value.length;
    document.getElementById('charCount').textContent = v;
}

/* ── 리뷰 등록 ── */
function addReview() {
    var title = document.getElementById('rTitle').value.trim();
    var star = document.getElementById('rStar').value;
    var comment = document.getElementById('rComment').value.trim();
    var nick = document.getElementById('rNick').value.trim();
    var ok = true;

    if (!title) { setErr('rTitleErr', '영화 제목을 입력하세요.'); ok=false; }
    else if (title.length < 1) { setErr('rTitleErr', '1자 이상 입력하세요.'); ok=false; }
    else clearErr('rTitleErr');

    if (!star) { setErr('rStarErr', '별점을 선택하세요.'); ok=false; }
    else clearErr('rStarErr');

    if (!comment) { setErr('rCommentErr', '한줄평을 입력하세요.'); ok=false; }
    else if (comment.length < 10) { setErr('rCommentErr', '10자 이상 입력하세요.'); ok=false; }
    else clearErr('rCommentErr');

    if (!nick) { setErr('rNickErr', '닉네임을 입력하세요.'); ok=false; }
    else if (nick.length < 2) { setErr('rNickErr', '2자 이상 입력하세요.'); ok=false; }
    else clearErr('rNickErr');

    if (!ok) return;

    var rev = { id: Date.now(), title: title, star: parseInt(star), comment: comment, nick: nick, date: new Date().toLocaleDateString('ko-KR') };
    reviews.unshift(rev);
    localStorage.setItem('ramoReviews', JSON.stringify(reviews));
    updateStats();
    renderBoard();

    document.getElementById('rTitle').value = '';
    document.getElementById('rComment').value = '';
    document.getElementById('rNick').value = '';
    selectedStar = 0;
    document.getElementById('rStar').value = '';
    document.getElementById('starLabel').textContent = '선택 안됨';
    document.querySelectorAll('#starPicker span').forEach(function(s){ s.classList.remove('on'); });
    document.getElementById('charCount').textContent = '0';

    showToast('✅ 리뷰가 등록되었습니다!', 'success');
    showSection('board');
}

/* ── 리뷰 게시판 렌더 ── */
function renderBoard() {
    var list = document.getElementById('reviewList');
    var q = (document.getElementById('boardSearch')||{value:''}).value.toLowerCase();
    var sort = (document.getElementById('boardSort')||{value:'newest'}).value;

    var data = reviews.filter(function(r){ return r.title.toLowerCase().includes(q) || r.nick.toLowerCase().includes(q); });
    if (sort === 'highest') data.sort(function(a,b){ return b.star - a.star; });
    else if (sort === 'lowest') data.sort(function(a,b){ return a.star - b.star; });

    if (!data.length) { list.innerHTML = '<p class="empty-msg">등록된 리뷰가 없습니다.</p>'; updateTopReview(); return; }

    list.innerHTML = data.map(function(r){
        var stars = '★'.repeat(r.star) + '☆'.repeat(5-r.star);
        return '<div class="review-card"><div class="review-header"><span class="review-nick"><i class="fa fa-user-circle"></i> '+r.nick+'</span><span class="review-stars">'+stars+'</span><span class="review-date">'+r.date+'</span></div><div class="review-title"><i class="fa fa-film"></i> '+r.title+'</div><p class="review-comment">'+r.comment+'</p><button class="del-btn" onclick="deleteReview('+r.id+')"><i class="fa fa-trash"></i></button></div>';
    }).join('');
    updateTopReview();
}

function filterBoard() { renderBoard(); }

function deleteReview(id) {
    if (!confirm('리뷰를 삭제할까요?')) return;
    reviews = reviews.filter(function(r){ return r.id !== id; });
    localStorage.setItem('ramoReviews', JSON.stringify(reviews));
    renderBoard();
    updateStats();
    showToast('리뷰가 삭제되었습니다.', '');
}

function updateTopReview() {
    var top = document.getElementById('topReview');
    if (!reviews.length) { top.innerHTML = '<p class="empty-msg-sm">리뷰를 등록해보세요!</p>'; return; }
    var best = reviews.slice().sort(function(a,b){ return b.star - a.star; })[0];
    top.innerHTML = '<div class="top-review-item"><strong>'+best.title+'</strong><br><span>'+'★'.repeat(best.star)+'</span><small> by '+best.nick+'</small></div>';
}

/* ── 검색 ── */
var DB = [
    { title: '스파이더맨', genre:'액션/SF', rating:'★★★★★', desc:'궁극의 스핀을 경험하라!' },
    { title: '어벤져스', genre:'액션/어드벤처', rating:'★★★★☆', desc:'최강의 슈퍼히어로들이 모였다!' },
    { title: '인터스텔라', genre:'SF/드라마', rating:'★★★★★', desc:'우린 답을 찾을 것이다, 늘 그랬듯이' },

    { title: '인셉션', genre:'SF/스릴러', rating:'★★★★★', desc:'꿈속의 꿈, 현실은 무엇인가?' },
    { title: '다크 나이트', genre:'액션/범죄', rating:'★★★★★', desc:'말이 필요없다 히스레저의 미친연기!' },
    { title: '기생충', genre:'드라마/스릴러', rating:'★★★★★', desc:'대한민국 최고의 감독의 최고의 영화.' }
];
function searchMovie() {
    var q = document.getElementById('searchText').value.trim();
    var res = document.getElementById('searchResult');
    if (!q) { res.innerHTML = '<p class="err-msg">검색어를 입력하세요.</p>'; return; }
    var found = DB.filter(function(m){ return m.title.includes(q); });
    if (!found.length) { res.innerHTML = '<p class="empty-msg">"'+ q +'"에 대한 결과가 없습니다.</p>'; return; }
    res.innerHTML = found.map(function(m){
        return '<div class="search-item"><h4><i class="fa fa-film"></i> '+m.title+'</h4><p>'+m.desc+'</p><small>'+m.genre+' · '+m.rating+'</small></div>';
    }).join('');
}

/* ── 회원가입 validation ── */
var rules = {
    jId: function(v){ if(!v) return '아이디를 입력하세요.'; if(!/^[a-zA-Z0-9]{4,15}$/.test(v)) return '4~15자 영문/숫자만 사용 가능합니다.'; return ''; },
    jPw: function(v){ if(!v) return '비밀번호를 입력하세요.'; if(v.length < 8) return '8자 이상이어야 합니다.'; if(!/[a-zA-Z]/.test(v)) return '영문을 포함해야 합니다.'; if(!/[0-9]/.test(v)) return '숫자를 포함해야 합니다.'; if(!/[!@#$%^&*]/.test(v)) return '특수문자(!@#$%^&*)를 포함해야 합니다.'; return ''; },
    jPw2: function(v){ var pw = document.getElementById('jPw').value; if(!v) return '비밀번호를 재입력하세요.'; if(v !== pw) return '비밀번호가 일치하지 않습니다.'; return ''; },
    jEmail: function(v){ if(!v) return '이메일을 입력하세요.'; if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return '올바른 이메일 형식이 아닙니다.'; return ''; },
    jNick: function(v){ if(!v) return '닉네임을 입력하세요.'; if(v.length < 2 || v.length > 10) return '2~10자로 입력하세요.'; return ''; },
};

function liveValidate(id) {
    var v = document.getElementById(id).value;
    var msg = rules[id] ? rules[id](v) : '';
    setErr(id+'Err', msg);
    if (id === 'jPw') updatePwStrength(v);
}

function updatePwStrength(v) {
    var bar = document.getElementById('pwStrength');
    var score = 0;
    if (v.length >= 8) score++;
    if (/[a-zA-Z]/.test(v)) score++;
    if (/[0-9]/.test(v)) score++;
    if (/[!@#$%^&*]/.test(v)) score++;
    var labels = ['','약함','보통','강함','매우 강함'];
    var cls = ['','weak','fair','good','strong'];
    bar.textContent = v ? '비밀번호 강도: ' + labels[score] : '';
    bar.className = 'pw-strength ' + cls[score];
}

function joinSubmit() {
    var ok = true;
    ['jId','jPw','jPw2','jEmail','jNick'].forEach(function(id){
        var msg = rules[id](document.getElementById(id).value);
        setErr(id+'Err', msg);
        if (msg) ok = false;
    });
    if (!document.getElementById('jRobot').checked) { showToast('로봇 확인을 체크하세요.', 'error'); ok=false; }
    if (!document.getElementById('jAgree').checked) { showToast('이용약관에 동의해 주세요.', 'error'); ok=false; }
    if (!ok) return;

    var id = document.getElementById('jId').value;
    if (users.find(function(u){ return u.id === id; })) { setErr('jIdErr', '이미 사용 중인 아이디입니다.'); return; }

    users.push({ id: id, pw: document.getElementById('jPw').value, email: document.getElementById('jEmail').value, nick: document.getElementById('jNick').value });
    localStorage.setItem('ramoUsers', JSON.stringify(users));
    updateStats();
    showToast('✅ 회원가입 완료! 로그인해 주세요.', 'success');
    showSection('login');
}

/* ── 로그인 ── */
function loginSubmit() {
    var id = document.getElementById('lId').value.trim();
    var pw = document.getElementById('lPw').value;
    var ok = true;
    if (!id) { setErr('lIdErr', '아이디를 입력하세요.'); ok=false; } else clearErr('lIdErr');
    if (!pw) { setErr('lPwErr', '비밀번호를 입력하세요.'); ok=false; } else clearErr('lPwErr');
    if (!ok) return;

    var user = users.find(function(u){ return u.id === id && u.pw === pw; });
    if (!user) { setErr('lPwErr', '아이디 또는 비밀번호가 올바르지 않습니다.'); return; }

    currentUser = user;
    localStorage.setItem('ramoUser', JSON.stringify(user));
    updateLoginUI();
    showToast('✅ ' + user.nick + '님, 환영합니다!', 'success');
    showSection('intro');
}

function logout() {
    currentUser = null;
    localStorage.removeItem('ramoUser');
    updateLoginUI();
    showToast('로그아웃 되었습니다.', '');
}

function updateLoginUI() {
    var el = document.getElementById('loginStatus');
    var btn = document.getElementById('logoutBtn');
    if (currentUser) {
        el.textContent = currentUser.nick + '님';
        btn.style.display = 'inline-block';
    } else {
        el.textContent = '비로그인';
        btn.style.display = 'none';
    }
}

function updateStats() {
    document.getElementById('statReviews').textContent = reviews.length;
    document.getElementById('statUsers').textContent = users.length;
}

/* ── 유틸 ── */
function setErr(id, msg) { var e=document.getElementById(id); if(e){e.textContent=msg; e.style.display=msg?'block':'none';} }
function clearErr(id) { setErr(id, ''); }
function togglePw(id, icon) {
    var el = document.getElementById(id);
    if (el.type === 'password') { el.type = 'text'; icon.classList.replace('fa-eye','fa-eye-slash'); }
    else { el.type = 'password'; icon.classList.replace('fa-eye-slash','fa-eye'); }
}

function updateCountdown(){

    const targetDate = new Date("2026-07-31T00:00:00");
    const now = new Date();

    const diff = targetDate - now;

    if(diff <= 0){
        document.getElementById("countdown").innerHTML =
        "🎉 오늘 개봉!";
        return;
    }

    const days = Math.floor(diff / (1000*60*60*24));
    const hours = Math.floor(
        (diff % (1000*60*60*24))
        /(1000*60*60)
    );

    const minutes = Math.floor(
        (diff % (1000*60*60))
        /(1000*60)
    );

    const seconds = Math.floor(
        (diff % (1000*60))
        /1000
    );

    document.getElementById("countdown").innerHTML =
    `D-${days}<br>
     ${hours}시간 ${minutes}분 ${seconds}초`;
}

setInterval(updateCountdown,1000);
updateCountdown();