// PassGES — Quiz Engine
// Questions loaded from src/data/questions.js



/* ═══════════════════════════════════
   LOCAL STORAGE HELPERS
   ═══════════════════════════════════ */
const KEY = email => 'gesquiz__' + email.trim().toLowerCase();

function load(email){
  try{ const r=localStorage.getItem(KEY(email)); return r?JSON.parse(r):null; }
  catch(e){ return null; }
}
function save(email, data){
  try{ localStorage.setItem(KEY(email), JSON.stringify(data)); }
  catch(e){}
}

/* ═══════════════════════════════════
   APP STATE
   ═══════════════════════════════════ */
let USER = null; // {email, name, failedIds:[], bestScore:null, quizCount:0}
let isSignup = false;
let selectedSection = 'all';

// Quiz session state
let batch = [];
let batchIndex = 0;
let userAnswers = [];  // null = unanswered, number = chosen index
let timerInterval = null;
let timeLeft = 0;
let sessionFailedList = []; // question objects failed this session

/* ═══════════════════════════════════
   AUTH
   ══════════════════════════════���════ */
function toggleMode(){
  isSignup = !isSignup;
  document.getElementById('authTitle').textContent = isSignup ? 'Create Account ✨' : 'Welcome Back 👋';
  document.getElementById('authSub').textContent = isSignup
    ? 'Create your free account to save quiz progress.'
    : 'Sign in with your email to track your progress on this device.';
  document.getElementById('nameField').style.display = isSignup ? 'block' : 'none';
  document.getElementById('swTxt').textContent = isSignup ? 'Already registered?' : 'New here?';
  document.getElementById('swLink').textContent = isSignup ? ' Sign in' : ' Create account';
  clearErrors();
}

function clearErrors(){
  ['emailErr','nameErr'].forEach(id=>{ document.getElementById(id).classList.remove('on'); });
  ['inEmail','inName'].forEach(id=>{ document.getElementById(id).classList.remove('bad'); });
}

function doAuth(){
  clearErrors();
  const email = document.getElementById('inEmail').value.trim();
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let ok = true;

  if(!re.test(email)){
    document.getElementById('emailErr').textContent = 'Please enter a valid email address.';
    document.getElementById('emailErr').classList.add('on');
    document.getElementById('inEmail').classList.add('bad');
    ok = false;
  }

  if(isSignup){
    const name = document.getElementById('inName').value.trim();
    if(!name){
      document.getElementById('nameErr').classList.add('on');
      document.getElementById('inName').classList.add('bad');
      ok = false;
    }
    if(!ok) return;
    const existing = load(email);
    USER = {
      email, name,
      failedIds  : existing ? (existing.failedIds||[])  : [],
      bestScore  : existing ? (existing.bestScore??null): null,
      quizCount  : existing ? (existing.quizCount||0)   : 0,
    };
    save(email, USER);
    enterHome();
  } else {
    if(!ok) return;
    const existing = load(email);
    if(!existing){
      document.getElementById('emailErr').textContent = 'No account found. Please create an account.';
      document.getElementById('emailErr').classList.add('on');
      document.getElementById('inEmail').classList.add('bad');
      return;
    }
    USER = {
      email,
      name      : existing.name||email.split('@')[0],
      failedIds : existing.failedIds||[],
      bestScore : existing.bestScore??null,
      quizCount : existing.quizCount||0,
    };
    enterHome();
  }
}

function doLogout(){
  USER = null;
  document.getElementById('inEmail').value = '';
  document.getElementById('inName').value = '';
  isSignup = false;
  document.getElementById('nameField').style.display = 'none';
  showPage('pLogin');
}

document.getElementById('inEmail').addEventListener('keydown',e=>{ if(e.key==='Enter') doAuth(); });
document.getElementById('inName').addEventListener('keydown', e=>{ if(e.key==='Enter') doAuth(); });

/* ═══════════════════════════════════
   HOME
   ═══════════════════════════════════ */
function enterHome(){
  refreshHome();
  showPage('pHome');
}

function refreshHome(){
  document.getElementById('chipEmail').textContent  = USER.email;
  document.getElementById('greetName').textContent  = USER.name;
  document.getElementById('stFail').textContent     = USER.failedIds.length;
  document.getElementById('stBest').textContent     = USER.bestScore !== null ? USER.bestScore+'%' : '—';
  document.getElementById('stCount').textContent    = USER.quizCount;
  updateMaxQ();
  const hasFails = USER.failedIds.length > 0;
  document.getElementById('retryBtn').style.display = hasFails ? 'flex' : 'none';
  document.getElementById('retryCount').textContent = USER.failedIds.length;
}

function pickSection(sec, el){
  selectedSection = sec;
  document.querySelectorAll('.secTab').forEach(t=>t.classList.remove('on'));
  el.classList.add('on');
  updateMaxQ();
}

function updateMaxQ(){
  const pool = getPool(false);
  document.getElementById('maxQLabel').textContent = pool.length;
  const inp = document.getElementById('inQCount');
  if(parseInt(inp.value) > pool.length) inp.value = pool.length;
}

function getPool(retryMode){
  if(retryMode){
    const fids = new Set(USER.failedIds);
    return QUESTIONS.filter(q=>fids.has(q.id));
  }
  if(selectedSection==='all') return QUESTIONS;
  return QUESTIONS.filter(q=>q.s===selectedSection);
}

function goHome(){ refreshHome(); showPage('pHome'); }

/* ═══════════════════════════════════
   START QUIZ
   ═══════════════════════════════════ */
function startQuiz(retryMode){
  const pool = getPool(retryMode);
  if(!pool.length){
    showToast(retryMode ? 'No failed questions saved yet!' : 'No questions available!');
    return;
  }

  // Shuffle
  const shuffled = [...pool].sort(()=>Math.random()-.5);

  const qCount = Math.max(1, Math.min(parseInt(document.getElementById('inQCount').value)||20, shuffled.length));
  const mins   = Math.max(1, Math.min(180, parseInt(document.getElementById('inTime').value)||20));

  batch        = shuffled.slice(0, qCount);
  batchIndex   = 0;
  userAnswers  = new Array(qCount).fill(null);
  sessionFailedList = [];
  timeLeft     = mins * 60;

  showPage('pQuiz');
  renderQuestion();
  startTimer();
}

/* ═══════════════════════════════════
   QUIZ ENGINE
   ═══════════════════════════════════ */
const LABELS = ['A','B','C','D'];

function renderQuestion(){
  const q     = batch[batchIndex];
  const total = batch.length;
  const n     = batchIndex + 1;

  document.getElementById('qSection').textContent  = q.s==='english' ? 'Communication English' : 'Use of Library';
  document.getElementById('qProgress').textContent = `Q ${n} / ${total}`;
  document.getElementById('progFill').style.width  = ((n-1)/total*100)+'%';
  document.getElementById('qLabel').innerHTML      = `Q${q.id} <span class="qTagBadge">${q.s==='english'?'English':'Library'}</span>`;
  document.getElementById('qText').textContent     = q.t;

  document.getElementById('nextBtn').disabled  = true;
  document.getElementById('nextBtn').textContent = batchIndex===batch.length-1 ? 'Finish Quiz ✓' : 'Next →';

  const grid = document.getElementById('optionsGrid');
  grid.innerHTML = '';
  q.o.forEach((opt,i)=>{
    const btn = document.createElement('button');
    btn.className = 'optBtn';
    btn.innerHTML = `<span class="optLetter">${LABELS[i]}</span><span>${opt}</span>`;
    btn.addEventListener('click', ()=> selectAnswer(i, btn));
    grid.appendChild(btn);
  });
}

function selectAnswer(chosen, clickedBtn){
  // Prevent answering twice
  if(userAnswers[batchIndex] !== null) return;

  userAnswers[batchIndex] = chosen;
  const q    = batch[batchIndex];
  const btns = document.querySelectorAll('#optionsGrid .optBtn');

  // Disable all
  btns.forEach(b=>b.disabled=true);

  // Always show correct answer in green
  btns[q.a].classList.add('correct');

  // If user was wrong, show their pick in red
  if(chosen !== q.a){
    clickedBtn.classList.add('wrong');
    if(!sessionFailedList.find(x=>x.id===q.id)) sessionFailedList.push(q);
  }

  document.getElementById('nextBtn').disabled = false;
}

function goNext(){
  batchIndex++;
  if(batchIndex >= batch.length){
    finishQuiz();
    return;
  }
  renderQuestion();
}

/* ═══════════════════════════════════
   TIMER
   ═══════════════════════════════════ */
function startTimer(){
  clearInterval(timerInterval);
  renderTimer();
  timerInterval = setInterval(()=>{
    timeLeft--;
    renderTimer();
    if(timeLeft<=0){ clearInterval(timerInterval); finishQuiz(); }
  }, 1000);
}

function stopTimer(){ clearInterval(timerInterval); }

function renderTimer(){
  const m   = String(Math.floor(timeLeft/60)).padStart(2,'0');
  const s   = String(timeLeft%60).padStart(2,'0');
  const el  = document.getElementById('timerPill');
  el.textContent = `${m}:${s}`;
  el.className   = 'timerPill' + (timeLeft<=60?' danger': timeLeft<=180?' warn':'');
}

function confirmQuit(){
  if(confirm('Quit this quiz? Your progress will not be saved to your failed list.')){
    stopTimer();
    goHome();
  }
}

/* ═══════════════════════════════════
   FINISH QUIZ
   ═══════════════════════════════════ */
function finishQuiz(){
  stopTimer();

  // Count correct — unanswered = wrong
  let correct = 0;
  batch.forEach((q,i)=>{
    if(userAnswers[i]===q.a){
      correct++;
    } else {
      // Add to session failed if not already there
      if(!sessionFailedList.find(x=>x.id===q.id)) sessionFailedList.push(q);
    }
  });

  const total = batch.length;
  const score = Math.round(correct/total*100);

  // Update persistent failed list:
  // Remove all questions from this batch, then add back only the ones failed
  const batchIds       = new Set(batch.map(q=>q.id));
  const sessionFailIds = new Set(sessionFailedList.map(q=>q.id));
  const prevFailed     = (USER.failedIds||[]).filter(id=>!batchIds.has(id));
  USER.failedIds       = [...new Set([...prevFailed, ...sessionFailIds])];

  // Best score
  if(USER.bestScore===null || score>USER.bestScore) USER.bestScore = score;

  // Quiz count
  USER.quizCount = (USER.quizCount||0) + 1;

  // Persist
  save(USER.email, USER);

  // ── UI ──
  document.getElementById('resCorrect').textContent = correct;
  document.getElementById('resWrong').textContent   = total - correct;
  document.getElementById('resScore').textContent   = score + '%';

  let emoji='😅', title='Keep Practicing!';
  if(score===100){emoji='🏆';title='Perfect Score!';}
  else if(score>=80){emoji='🔥';title='Excellent!';}
  else if(score>=60){emoji='💪';title='Good Job!';}
  else if(score>=40){emoji='📖';title='Almost There!';}

  document.getElementById('resEmoji').textContent = emoji;
  document.getElementById('resTitle').textContent = title;
  document.getElementById('resSub').textContent   =
    `You scored ${score}% — ${correct} correct out of ${total} questions`;

  document.getElementById('retryFromResult').style.display =
    USER.failedIds.length > 0 ? 'flex' : 'none';

  showPage('pResults');
}

/* ═══════════════════════════════════
   CORRECTIONS
   ═══════════════════════════════════ */
function showCorrections(){
  const body = document.getElementById('corrBody');
  body.innerHTML = '';
  document.getElementById('corrCount').textContent =
    sessionFailedList.length === 0 ? '🎉 All correct!' : `${sessionFailedList.length} wrong`;

  if(sessionFailedList.length===0){
    body.innerHTML=`<div style="text-align:center;padding:50px 20px;color:var(--green);font-size:15px;font-weight:700">
      🎉 You got everything right in this quiz!
    </div>`;
    showPage('pCorr');
    return;
  }

  sessionFailedList.forEach((q, idx)=>{
    const bIdx      = batch.indexOf(q);
    const userChose = bIdx >= 0 ? userAnswers[bIdx] : null;
    const correct   = q.a;
    const unanswered = userChose === null;

    const item = document.createElement('div');
    item.className = 'corrItem';
    item.style.animationDelay = (idx*0.04)+'s';

    let html = `
      <div class="corrTop">
        <div class="corrQNum">Q${q.id} <span class="corrQTag">${q.s==='english'?'English':'Library'}</span></div>
        <div class="corrQ">${q.t}</div>
      </div>
      <div class="corrOpts">`;

    q.o.forEach((opt,i)=>{
      let cls = 'cNeutral';
      if(i===correct) cls = 'cRight';                              // correct answer always green
      else if(!unanswered && i===userChose) cls = 'cWrong';       // user's wrong pick → red

      html += `
        <div class="corrOpt ${cls}">
          <span class="corrLetter">${LABELS[i]}</span>
          <span>${opt}</span>
        </div>`;
    });

    html += `</div>`;

    if(unanswered){
      html += `<div class="unanswNote">⏰ Time ran out — this question was not answered</div>`;
    }

    item.innerHTML = html;
    body.appendChild(item);
  });

  showPage('pCorr');
}

/* ═══════════════════════════════════
   UTILITIES
   ═══════════════════════════════════ */
function showPage(id){
  document.querySelectorAll('.scr').forEach(s=>s.classList.remove('on'));
  document.getElementById(id).classList.add('on');
  window.scrollTo(0,0);
}

let _toastTimer;
function showToast(msg){
  const el = document.getElementById('toastEl');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(()=>el.classList.remove('on'), 2400);
}