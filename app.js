// 여행짝꿍 기능 — ⓒ 2026 신동윤(동동)
// 버튼을 눌렀을 때의 동작과 화면을 그리는 코드예요. 글과 문장은 data.js, 모양은 style.css에 있어요.
// data.js가 먼저 읽혀야 해서, index.html에서 data.js → app.js 순서를 바꾸지 마세요.
{
// ===== 저장 (이 휴대폰 안에만 저장돼요) =====
const KEY='travel-brochure-v1';
let st={city:'osaka',start:'',end:'',hotel:{name:'',addr:'',tel:''},items:CITY.osaka.sample.slice(),prep:[],allergy:[],day:0,v:2}; // v = 저장 형식 번호
try{const raw=localStorage.getItem(KEY);if(raw){const o=JSON.parse(raw);
 // 준비 7번(면세)이 새로 생겨서, 예전에 저장한 7번(렌터카) 체크를 8번으로 옮겨 줌 (한 번만)
 if(!o.v)o.prep=(o.prep||[]).map(i=>i===6?7:i);
 st={...st,...o,v:2};}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}};

// ===== 도시 고르기·자동으로 알아보기 =====
if(!CITY[st.city])st.city='osaka';
const city=()=>CITY[st.city];
// 글 속 낱말을 세어 가장 많이 나온 도시를 돌려줘요. 없거나 똑같으면 '' (바꾸지 않음)
function findCity(text){const r=Object.entries(CITY).map(([k,c])=>[k,(String(text).match(c.words)||[]).length]).sort((a,b)=>b[1]-a[1]);
 return r[0][1]>0&&r[0][1]>(r[1]?.[1]||0)?r[0][0]:'';}
// 도시를 바꾸면 예시 일정·메뉴판·준비 체크(도시마다 다른 것)도 함께 바꿔요. 직접 쓴 일정은 그대로 둬요.
function setCity(k){if(!CITY[k]||k===st.city)return;st.city=k;
 if(st.items.some(i=>i.s))st.items=[...st.items.filter(i=>!i.s),...city().sample];
 st.prep=st.prep.filter(i=>i!==3&&i!==4&&i<PREP.length);menuCat=Object.keys(menus())[0];save();}
let cityNote=''; // 자동으로 바꿨을 때 '바꾸기 전 도시'를 기억해서 되돌리기 버튼을 보여 줌
function adaptCity(text){const k=findCity(text);if(!k||k===st.city||st.lock)return; // lock = 사용자가 되돌린 적 있으면 다시 바꾸지 않음
 cityNote=st.city;setCity(k);}
const menus=()=>({...city().menu,...MENU});
const phrases=cat=>cat==='교통'?{...PH[cat],list:city().transport}:PH[cat];
const prepList=()=>[...PREP.slice(0,3),...city().prep,...PREP.slice(5),...city().extra];

// ===== 도우미 =====
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mapUrl=q=>'https://www.google.com/maps/dir/?api=1'+(city().mode?'&travelmode='+city().mode:'')+'&destination='+encodeURIComponent(q);
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d);}; // 날짜 문자열을 현지 날짜로
const dayCount=()=>st.start&&st.end?Math.max(1,Math.round((pd(st.end)-pd(st.start))/864e5)+1):5;
const WK='일월화수목금토';
const dayLabel=n=>{if(!st.start)return n+'일째';const d=pd(st.start);d.setDate(d.getDate()+n-1);return `${d.getMonth()+1}월 ${d.getDate()}일 (${WK[d.getDay()]})`;};
function todayIndex(){if(!st.start)return 1;const t=new Date();t.setHours(0,0,0,0);const i=Math.round((t-pd(st.start))/864e5)+1;return i>=1&&i<=dayCount()?i:1;}
const V=$('view');
function head(t,d){$('hTitle').textContent=t;$('hDesc').textContent=d;document.title=t+' · 여행짝꿍';}

// ===== 크게 보여주기 =====
let deck=[],pos=0;
function openBig(list,i,label){deck=list;pos=i;$('big').dataset.label=label;showBig();$('big').classList.remove('hide');document.body.style.overflow='hidden';$('bigClose').focus();}
function showBig(){$('bigMsg').textContent='';const [j,k,r]=deck[pos];$('bigJp').textContent=j;$('bigKo').textContent=k;$('bigRd').textContent=r?'읽는 법: '+r:'';$('bigCount').textContent=`${$('big').dataset.label} · ${pos+1} / ${deck.length}`;$('bigPrev').disabled=pos===0;$('bigNext').disabled=pos===deck.length-1;}
function closeBig(){$('big').classList.add('hide');document.body.style.overflow=$('guide').classList.contains('hide')?'':'hidden'; // 한 단계씩 보기 위에서 열었으면 그 화면으로 돌아감
 try{speechSynthesis.cancel();}catch(e){}}
$('bigClose').addEventListener('click',closeBig);
$('bigPrev').addEventListener('click',()=>{if(pos>0){pos--;showBig();}});
$('bigNext').addEventListener('click',()=>{if(pos<deck.length-1){pos++;showBig();}});
// 소리로 듣기: 일본어 목소리를 직접 골라서 읽음 (없으면 한국어 목소리로 엉뚱하게 읽지 않고 안내)
let jaVoice=null;
const pickVoice=()=>{try{jaVoice=speechSynthesis.getVoices().find(v=>/^ja([-_]|$)/i.test(v.lang))||null;}catch(e){jaVoice=null;}};
try{pickVoice();speechSynthesis.addEventListener('voiceschanged',pickVoice);}catch(e){}
$('bigSay').addEventListener('click',async()=>{$('bigMsg').textContent='';
 try{if(!jaVoice){pickVoice();if(!jaVoice){await new Promise(r=>setTimeout(r,400));pickVoice();}}
  if(!jaVoice){$('bigMsg').textContent='이 휴대폰에는 일본어 목소리가 없어서 읽을 수 없어요. 휴대폰 설정의 「텍스트 음성 변환(TTS)」에서 일본어 음성을 추가하면 읽어 줘요.';return;}
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(deck[pos][0].replace(/\n/g,''));u.voice=jaVoice;u.lang=jaVoice.lang;u.rate=.85;speechSynthesis.speak(u);}
 catch(e){$('bigMsg').textContent='이 화면에서는 소리를 낼 수 없어요.';}});
addEventListener('keydown',e=>{if($('big').classList.contains('hide'))return;if(e.key==='Escape'){closeBig();e.stopImmediatePropagation();}if(e.key==='ArrowLeft')$('bigPrev').click();if(e.key==='ArrowRight')$('bigNext').click();});

// ===== 0. 첫 화면 (처음 켠 사람에게만 보여요. 한 번 저장하면 바로 「오늘」이 열려요) =====
function vWelcome(){head('여행짝꿍','');document.title='여행짝꿍';
 V.innerHTML=`<div class="wel"><svg role="img" aria-label="웃는 얼굴의 지도 핀 로고"><use href="#logo"/></svg><h2>여행짝꿍</h2><p>보여 주면 통하는 여행</p>
  <ul><li><b>오늘 일정</b>을 큰 글씨로 봐요</li><li>일본어 문장을 <b>보여 주기만</b> 해요</li><li>급할 때 <b>도움받을 곳</b>을 찾아요</li></ul>
  <a class="btn main" href="#setup">시작하기</a></div>`;}

// ===== 1. 시작 설정 =====
function vSetup(){head('여행 준비를 시작해요','세 가지만 적어 두면 돼요. 나중에 바꿀 수 있어요.');
 const h=st.hotel;
 V.innerHTML=`<form id="setupForm" style="display:grid;gap:16px">
  <h2>① 언제 가세요?</h2>
  <div class="row2"><label class="f">가는 날<input class="in" type="date" id="sStart" value="${esc(st.start)}"></label><label class="f">오는 날<input class="in" type="date" id="sEnd" value="${esc(st.end)}"></label></div>
  <h2>② 어디로 가세요?</h2>
  <div class="chips">${Object.entries(CITY).map(([k,c])=>`<button type="button" class="chip" data-city="${k}">${c.ko}</button>`).join('')}<button type="button" class="chip" disabled>도쿄 · 준비 중</button><button type="button" class="chip" disabled>후쿠오카 · 준비 중</button></div>
  <label class="f">가고 싶은 곳을 적어도 돼요 <small>적으면 도시를 알아서 골라 드려요</small><input class="in" id="sPlace" placeholder="예) 국제거리, 도톤보리"></label>
  <div class="tip hide" id="cityMsg" role="status"></div>
  <h2>③ 어디서 주무세요?</h2>
  <p class="muted" style="margin:0">급할 때 택시 기사님께 보여 드릴 주소예요.</p>
  <label class="f">호텔 이름<input class="in" id="sName" value="${esc(h.name)}" placeholder="예약 확인서에 적힌 이름"></label>
  <label class="f">호텔 주소 <small>일본어 주소를 그대로 붙여 넣으면 가장 좋아요</small><input class="in" id="sAddr" value="${esc(h.addr)}" placeholder="예약 확인서의 주소를 그대로"></label>
  <label class="f">호텔 전화번호<input class="in" id="sTel" type="tel" value="${esc(h.tel)}" placeholder="예) +81-6-0000-0000"></label>
    <p class="muted" style="margin:0;font-size:15px">적은 내용은 이 휴대폰에만 저장돼요. 다른 사람에게 보내지지 않아요.</p></form>`;
 // 도시 버튼: 누르거나, 가고 싶은 곳·호텔 칸에 적은 낱말로 알아서 골라요
 let pick=st.city;const msg=t=>{$('cityMsg').textContent=t;$('cityMsg').classList.toggle('hide',!t);};
 const paint=()=>V.querySelectorAll('[data-city]').forEach(b=>{const on=b.dataset.city===pick;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});paint();
 V.querySelectorAll('[data-city]').forEach(b=>b.addEventListener('click',()=>{pick=b.dataset.city;msg('');paint();}));
 ['sPlace','sName','sAddr'].forEach(id=>$(id).addEventListener('input',e=>{const v=e.target.value,k=findCity(v);
  if(k&&k!==pick){pick=k;paint();msg(CITY[k].ko+' 여행이시네요. '+CITY[k].ko+'에 맞게 준비해 드릴게요.');}
  else if(!k&&id==='sPlace')msg(SOON.test(v)?'그 도시는 아직 준비 중이에요. 보여주기 카드와 공통 메뉴판은 쓸 수 있지만, 교통·영사관 안내는 맞지 않아요.':'');}));
 $('setupForm').addEventListener('submit',e=>{e.preventDefault();
  setCity(pick);cityNote='';st.lock=0;
  st.start=$('sStart').value;st.end=$('sEnd').value;if(st.start&&st.end&&st.end<st.start)[st.start,st.end]=[st.end,st.start];
  st.hotel={name:$('sName').value.trim(),addr:$('sAddr').value.trim(),tel:$('sTel').value.trim()};st.day=0;st.setup=1;save();location.hash='today';});}

// ===== 2. 오늘 일정 =====
function vToday(){const n=dayCount();let d=st.day||todayIndex();if(d>n)d=1;
 head('오늘 · '+dayLabel(d),`여행 ${d}일째 · 일정 ${st.items.filter(i=>i.d===d).length}개`);
 const items=st.items.filter(i=>i.d===d).sort((a,b)=>a.t.localeCompare(b.t));
 const hasSample=st.items.some(i=>i.s);
 V.innerHTML=`
  <div class="days" role="group" aria-label="날짜 고르기">${Array.from({length:n},(_,i)=>`<button class="chip ${i+1===d?'on':''}" data-day="${i+1}" aria-pressed="${i+1===d}">${i+1}일째</button>`).join('')}</div>
  ${cityNote?`<div class="tip" role="status">${city().ko} 여행이시네요. 교통·메뉴판·긴급 안내를 <b>${city().ko}</b>에 맞게 바꿨어요. <button class="btn small" id="undoCity" style="margin-top:10px">${CITY[cityNote].ko}로 되돌리기</button></div>`:''}
  ${hasSample?`<div class="tip">지금 보이는 건 <b>예시 일정</b>이에요. <button class="btn small" id="clearSample" style="margin-top:10px">예시 지우고 내 일정 쓰기</button></div>`:''}
  ${d===1?'<button class="btn" id="goArrive">✈ 공항에 도착하면 이렇게 하세요</button>':''}
  ${items.length?items.map(it=>`<div class="card sch"><div class="t">${esc(it.t)}</div><div><b>${esc(it.ko)}</b>${it.jp?`<div class="j jp" lang="ja">${esc(it.jp)}</div>`:''}${it.memo?`<div>${esc(it.memo)}</div>`:''}
    <div class="acts"><a class="btn" href="${esc(mapUrl(it.jp||it.ko+' '+city().jp))}" target="_blank" rel="noopener">지도에서 길 찾기</a>${it.jp?`<button class="del" data-show="${st.items.indexOf(it)}">크게</button>`:''}<button class="del" data-del="${st.items.indexOf(it)}">지우기</button></div></div></div>`).join(''):`<div class="card muted">이날은 아직 일정이 없어요. 아래에서 추가해 보세요.</div>`}
  <button class="btn main" id="goImport">복사한 글로 일정 넣기</button>
  <details class="card"><summary style="font-size:20px;font-weight:700;cursor:pointer;min-height:44px">＋ 일정 직접 추가하기</summary>
   <form id="addForm" style="display:grid;gap:14px;margin-top:12px">
    <label class="f">시간<input class="in" type="time" id="aTime" value="10:00" required></label>
    <label class="f">장소 이름<input class="in" id="aKo" placeholder="예) ${city().ex[0]}" required></label>
    <label class="f">일본어 이름이나 주소 <small>있으면 길 찾기가 더 정확해요</small><input class="in" id="aJp" placeholder="예) ${city().ex[1]}"></label>
    <label class="f">메모<input class="in" id="aMemo" placeholder="예) 점심 먹기"></label>
    <button class="btn main" type="submit">${d}일째에 추가하기</button></form></details>
  <a class="btn" href="#setup">여행 날짜·도시·호텔 바꾸기</a>`;
 V.querySelectorAll('[data-day]').forEach(b=>b.addEventListener('click',()=>{st.day=+b.dataset.day;save();vToday();}));
 V.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',()=>{st.items.splice(+b.dataset.del,1);save();vToday();}));
 V.querySelectorAll('[data-show]').forEach(b=>b.addEventListener('click',()=>{const it=st.items[+b.dataset.show];openBig([[it.jp,it.ko+'에 가고 싶어요.','']],0,'장소 보여주기');}));
 $('undoCity')?.addEventListener('click',()=>{setCity(cityNote);cityNote='';st.lock=1;save();vToday();});
 $('goArrive')?.addEventListener('click',openArrive);
 $('goImport').addEventListener('click',()=>vImport());
 $('clearSample')?.addEventListener('click',()=>{st.items=st.items.filter(i=>!i.s);save();vToday();});
 $('addForm').addEventListener('submit',e=>{e.preventDefault();st.items.push({d,t:$('aTime').value,ko:$('aKo').value.trim(),jp:$('aJp').value.trim(),memo:$('aMemo').value.trim()});save();adaptCity($('aKo').value+' '+$('aJp').value);vToday();scrollTo(0,0);});}

// ===== 2-1. 복사한 글로 일정 넣기 (캡처 → 휴대폰 글자 인식으로 복사 → 붙여넣기) =====
function vImport(text=''){head('복사한 글로 일정 넣기','캡처 속 글자를 복사해서 아래 칸에 붙여 넣어 주세요.');
 V.innerHTML=`<button class="btn" id="back">◀ 오늘 일정으로</button>
  <div class="card how"><b>아이폰</b><span>사진 앱에서 캡처를 열고 → 글자를 길게 누르기 → 「전체 선택」 → 「복사」</span>
   <b>갤럭시</b><span>갤러리에서 캡처를 열고 → 글자 인식 버튼(T 모양) → 「모두 복사」</span>
   <span class="muted" style="font-size:15px">기종에 따라 버튼 이름이 조금 달라요. 카톡으로 받은 일정 글도 그대로 붙여 넣을 수 있어요.</span></div>
  <label class="f">여기를 길게 누르고 「붙여넣기」<textarea class="in" id="pasteText" placeholder="예) 1월 13일 09:00 구로몬 시장">${esc(text)}</textarea></label>
  <button class="btn main" id="readBtn">글 읽기</button>
  <button class="btn" id="demoBtn">예시 글로 해 보기</button>`;
 $('back').addEventListener('click',()=>vToday());
 $('demoBtn').addEventListener('click',()=>{$('pasteText').value=city().demo;});
 $('readBtn').addEventListener('click',()=>{const t=$('pasteText').value.trim();if(t)vConfirm(t,parseText(t));else $('pasteText').focus();});scrollTo(0,0);}

// 글에서 날짜·시간·장소·호텔 찾기 (모양이 정해진 것만 찾아요)
function parseText(txt){
 const lines=txt.split(/\r?\n/).map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean);
 const now=new Date(),baseY=st.start?pd(st.start).getFullYear():now.getFullYear();
 const reYMD=/(20\d{2})\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})\s*[일日]?/, reMD=/(\d{1,2})\s*[월月]\s*(\d{1,2})\s*[일日]?/, reSl=/(?:^|\s)(\d{1,2})\/(\d{1,2})(?=\s|$|\()/;
 const reTime=/(오전|오후|午前|午後)?\s*(\d{1,2})(?::(\d{2})|\s*[시時](?:\s*(\d{1,2})\s*[분分])?)\s*(AM|PM|am|pm)?/;
 const reTel=/(\+?\d{1,3}[-\s])?\(?0?\d{1,4}\)?[-\s]\d{2,4}[-\s]\d{3,4}/, reAddr=/〒|[都道府県].*[市区町村]|[市区町村].*\d+[-−‐ー]\d+/, reHotel=/호텔|ホテル|hotel|inn|旅館|호스텔|hostel|ゲストハウス|료칸/i;
 const strip=l=>l.replace(/^(숙소|호텔명?|주소|住所|전화(번호)?|TEL|Tel|tel|☎)\s*[:：]?\s*/,'').trim();
 const mkDate=(y,m,d)=>{const dt=new Date(y,m-1,d);return dt.getMonth()===m-1?dt:null;};
 let cur=null;const items=[],dates=[],hotel={name:'',addr:'',tel:''};
 lines.forEach((l,i)=>{let rest=l,dt=null,m;
  if(m=l.match(reYMD)){dt=mkDate(+m[1],+m[2],+m[3]);rest=rest.replace(m[0],' ');}
  else if(m=l.match(reMD)){let y=baseY;if(!st.start&&+m[1]<now.getMonth()+1)y++;dt=mkDate(y,+m[1],+m[2]);rest=rest.replace(m[0],' ');}
  else if(m=l.match(reSl)){let y=baseY;if(!st.start&&+m[1]<now.getMonth()+1)y++;dt=mkDate(y,+m[1],+m[2]);rest=rest.replace(m[0],' ');}
  if(dt){cur=dt;dates.push(dt);}
  // 호텔·주소·전화 (일정보다 먼저 확인)
  const isTel=/전화|TEL|Tel|tel|☎/.test(l)&&reTel.test(l), isAddr=reAddr.test(l)&&!reTime.test(l);
  if(isTel){if(!hotel.tel)hotel.tel=l.match(reTel)[0].trim();return;}
  if(isAddr){if(!hotel.addr)hotel.addr=strip(l);return;}
  if(reHotel.test(l)&&!reTime.test(l)){if(!hotel.name)hotel.name=strip(l);return;}
  // 시간이 있는 줄 = 일정 한 개
  if(m=rest.match(reTime)){let h=+m[2];const mn=m[3]||m[4]||'00',pm=/오후|午後|PM|pm/.test((m[1]||'')+(m[5]||'')),am=/오전|午前|AM|am/.test((m[1]||'')+(m[5]||''));
   if(pm&&h<12)h+=12;if(am&&h===12)h=0;if(h>23||+mn>59)return;
   let place=rest.replace(m[0],' ').replace(/^[\s\-–~·,:()]+|[\s\-–~·,:()]+$/g,'').replace(/\s+/g,' ');
   if(!place&&lines[i+1]&&!reTime.test(lines[i+1]))place=lines[i+1];
   if(!place)return;
   const jp=(place.match(/[\u3040-\u30ff\u4e00-\u9faf][\u3040-\u30ff\u4e00-\u9faf0-9ー\-]*/g)||[]).join(' ');
   const ko=place.replace(jp,'').trim()||place;
   items.push({date:cur,t:String(h).padStart(2,'0')+':'+mn.padStart(2,'0'),ko,jp:jp!==place?jp:'',memo:''});}});
 return {items,hotel,dates};}

function vConfirm(text,r){const {items,hotel,dates}=r;
 // 여행 날짜가 아직 없으면 글에서 찾은 날짜로 맞춰 줌
 const sorted=dates.slice().sort((a,b)=>a-b),iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const newStart=!st.start&&sorted.length?iso(sorted[0]):'',newEnd=!st.end&&sorted.length?iso(sorted[sorted.length-1]):'';
 const startD=st.start||newStart,n=startD&&(st.end||newEnd)?Math.max(1,Math.round((pd(st.end||newEnd)-pd(startD))/864e5)+1):dayCount();
 const dayOf=it=>it.date&&startD?Math.min(n,Math.max(1,Math.round((it.date-pd(startD))/864e5)+1)):(st.day||todayIndex());
 const hasHotel=hotel.name||hotel.addr||hotel.tel;
 head('이렇게 읽었어요','틀린 곳은 고치고, 넣지 않을 건 체크를 빼 주세요.');
 if(!items.length&&!hasHotel){V.innerHTML=`<div class="card"><b>날짜·시간을 찾지 못했어요.</b><p class="muted">「14:00 ${city().ex[0]}」처럼 시간과 장소가 한 줄에 있으면 잘 읽어요.</p></div><button class="btn main" id="again">다시 붙여 넣기</button>`;$('again').addEventListener('click',()=>vImport(text));return;}
 V.innerHTML=`${newStart?`<div class="tip">여행 날짜를 <b>${esc(newStart.replace(/-/g,'.'))}${newEnd&&newEnd!==newStart?' ~ '+esc(newEnd.replace(/-/g,'.')):''}</b>로 맞출게요.</div>`:''}
  ${items.map((it,i)=>`<div class="card imp" data-k="${i}"><label class="ck"><input type="checkbox" checked data-on> 일정에 넣기</label>
   <div class="g"><label class="f">날짜<select class="in" data-d>${Array.from({length:n},(_,j)=>`<option value="${j+1}" ${j+1===dayOf(it)?'selected':''}>${j+1}일째</option>`).join('')}</select></label><label class="f">시간<input class="in" type="time" data-t value="${esc(it.t)}"></label></div>
   <label class="f">장소<input class="in" data-ko value="${esc(it.ko)}"></label>${it.jp?`<label class="f">일본어 이름<input class="in" data-jp value="${esc(it.jp)}"></label>`:''}</div>`).join('')}
  ${hasHotel?`<div class="card imp" id="hotelImp"><label class="ck"><input type="checkbox" checked id="hOn"> 긴급 화면의 호텔 정보로 저장</label>
   <label class="f">호텔 이름<input class="in" id="hName" value="${esc(hotel.name||st.hotel.name)}"></label><label class="f">호텔 주소<input class="in" id="hAddr" value="${esc(hotel.addr||st.hotel.addr)}"></label><label class="f">호텔 전화<input class="in" id="hTel" value="${esc(hotel.tel||st.hotel.tel)}"></label></div>`:''}
  <button class="btn main" id="saveImp">체크한 것 저장하기</button><button class="btn" id="again">다시 붙여 넣기</button>`;
 V.querySelectorAll('[data-on],#hOn').forEach(c=>c.addEventListener('change',()=>c.closest('.imp').classList.toggle('off',!c.checked)));
 $('again').addEventListener('click',()=>vImport(text));
 $('saveImp').addEventListener('click',()=>{
  if(newStart){st.start=newStart;if(newEnd)st.end=newEnd;}
  V.querySelectorAll('[data-k]').forEach(c=>{if(!c.querySelector('[data-on]').checked)return;const ko=c.querySelector('[data-ko]').value.trim();if(!ko)return;
   st.items.push({d:+c.querySelector('[data-d]').value,t:c.querySelector('[data-t]').value||'00:00',ko,jp:c.querySelector('[data-jp]')?.value.trim()||'',memo:''});});
  if(hasHotel&&$('hOn').checked)st.hotel={name:$('hName').value.trim(),addr:$('hAddr').value.trim(),tel:$('hTel').value.trim()};
  st.items=st.items.filter(i=>!i.s);st.setup=1;st.day=0;save();
  // 저장한 장소와 호텔을 보고 도시를 알아봄
  adaptCity([...V.querySelectorAll('[data-k]')].filter(c=>c.querySelector('[data-on]').checked).map(c=>c.querySelector('[data-ko]').value+' '+(c.querySelector('[data-jp]')?.value||'')).join(' ')+(hasHotel&&$('hOn').checked?' '+st.hotel.name+' '+st.hotel.addr:''));
  vToday();scrollTo(0,0);});
 scrollTo(0,0);}

// ===== 3. 보여주기 카드 =====
function vCards(){head('보여주기 카드','상황을 누르면 큰 글씨로 보여 줘요.');
 V.innerHTML=`<div class="tiles">${Object.keys(PH).map(k=>[k,phrases(k)]).map(([k,v])=>`<button class="tile" data-cat="${k}"><b>${k}</b><span class="j jp" lang="ja">${v.jp}</span><em>${k==='편의점'?talkDeck().length:v.list.length}개 문장</em></button>`).join('')}</div>
  <div class="tip">말하지 않아도 괜찮아요. 휴대폰 화면을 점원에게 그대로 보여 주세요.</div>`;
 V.querySelectorAll('[data-cat]').forEach(b=>b.addEventListener('click',()=>vPhrases(b.dataset.cat)));}
// 편의점 계산대 대화: 점원이 묻는 말 바로 밑에 대답을 보여 줌 (「보여주기」 탭과 메뉴판의 「편의점」에서 같이 씀)
const talkDeck=()=>[...HEAR.flatMap(h=>h.a.map(x=>x.slice(1))),...PH['편의점'].list]; // 크게 보기에서 넘겨 볼 문장 전체
function talkHtml(){let n=0; // n = talkDeck에서 몇 번째 문장인지
 const row=(t,[j,k,r])=>`<button class="ans1" data-t="${n++}">${t?`<b>${t}</b>`:''}<span class="jp" lang="ja">${j}</span><span>${k}</span><small>${r}</small></button>`;
 return `<div class="tip">대답을 점원에게 보여 주세요. 누르면 글씨가 커져요.</div>
  ${HEAR.map(h=>`<div class="card qa"><small>점원이 물어봐요</small><b class="say1">「${h.say}」</b><div><span class="jp" lang="ja">${h.jp}</span><br>${h.ko}</div>
   ${h.a.length?`<small class="me">이렇게 대답하세요</small>${h.a.map(([t,...p])=>row(t,p)).join('')}`:`<div class="todo">${h.note}</div>`}</div>`).join('')}
  <h2 class="grp">내가 먼저 물어볼 때</h2>${PH['편의점'].list.map(p=>row('',p)).join('')}`;}
function bindTalk(){V.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>openBig(talkDeck(),+b.dataset.t,'편의점')));}
function vPhrases(cat){const c=phrases(cat);head(cat,cat==='편의점'?'점원이 묻는 말 밑에 대답이 있어요.':'문장을 누르면 크게 보여 줘요.');
 V.innerHTML=`<button class="btn" id="back">◀ 상황 목록으로</button>${cat==='식당'?algBox():''}${cat==='호텔'?'<button class="btn main" id="goCheckin">호텔 체크인 순서 보기</button>':''}${cat==='지진'?'<a class="btn main" href="#quake">지진 행동 방법 보기</a>':''}${cat==='편의점'?talkHtml():c.list.map((p,i)=>`<button class="ph" data-i="${i}"><span class="jp" lang="ja">${p[0]}</span><span>${p[1]}</span></button>`).join('')}`;
 $('goCheckin')?.addEventListener('click',openCheckin);
 $('back').addEventListener('click',vCards);if(cat==='편의점')bindTalk();
 $('algPick')?.addEventListener('click',vAllergy);$('algShow')?.addEventListener('click',openAlg);
 V.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>openBig(c.list,+b.dataset.i,cat)));scrollTo(0,0);}

// ===== 3-1. 내 알레르기 (고르기 → 점원에게 보여 주기 → 점원이 대답 누르기) =====
const myAlg=()=>ALLERGY.filter(a=>st.allergy.includes(a[0]));
// 「식당」 문장 맨 위에 보이는 상자
function algBox(){const a=myAlg();return `<div class="card" style="display:grid;gap:10px"><b style="font-size:21px">내 알레르기</b>
  <div>${a.length?`<b style="color:var(--red)">${a.map(x=>x[2]).join(', ')}</b>`:'못 먹는 음식을 한 번 골라 두면, 점원에게 보여 줄 카드를 만들어 드려요.'}</div>
  ${a.length?'<button class="btn main" id="algShow">점원에게 보여 주기</button>':''}<button class="btn" id="algPick">${a.length?'다시 고르기':'알레르기 음식 고르기'}</button></div>`;}
function vAllergy(){head('내 알레르기','못 먹는 음식을 모두 눌러 주세요.');
 V.innerHTML=`<button class="btn" id="back">◀ 식당 문장으로</button>
  <div class="algs">${ALLERGY.map(([k,pic,ko])=>`<button class="alg" data-a="${k}"><span class="pic" aria-hidden="true">${pic}</span>${ko.replace('·','·<wbr>')}<small></small></button>`).join('')}</div>
  <button class="btn main" id="algShow">점원에게 보여 줄 카드 보기</button>
  <div class="tip">여기에 없는 음식은 이 카드로 전할 수 없어요. 심한 알레르기가 있으면 출발 전에 의사와 상의하고, 일본어로 적은 메모를 따로 준비하세요.</div>
  <p class="muted" style="margin:0;font-size:15px">고른 내용은 이 휴대폰에만 저장돼요. 다른 사람에게 보내지지 않아요.</p>`;
 // 고른 칸은 색 + 글자(✓ 골랐어요)로 함께 표시
 const paint=()=>{V.querySelectorAll('[data-a]').forEach(b=>{const on=st.allergy.includes(b.dataset.a);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.querySelector('small').textContent=on?'✓ 골랐어요':'누르기';});$('algShow').classList.toggle('hide',!st.allergy.length);};paint();
 V.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.a;st.allergy=st.allergy.includes(k)?st.allergy.filter(x=>x!==k):[...st.allergy,k];save();paint();}));
 $('back').addEventListener('click',()=>vPhrases('식당'));$('algShow').addEventListener('click',openAlg);scrollTo(0,0);}
function openAlg(){const a=myAlg();if(!a.length)return;
 $('algBody').innerHTML=`<div class="body"><div class="aj jp" lang="ja">私は<em>${a.map(x=>`<span style="white-space:nowrap">${x[3]}</span>`).join('、')}</em>のアレルギーがあります。<br>少しでも食べられません。<br>この料理に入っていますか？</div>
   <div class="br">저는 <b>${a.map(x=>x[2]).join(', ')}</b> 알레르기가 있어요. 조금도 먹을 수 없어요. 이 음식에 들어 있나요?</div></div>
  <div class="ans"><div style="text-align:center;font-weight:700"><span class="jp" lang="ja">店員さんへ：下のボタンを押してください</span><br><small>점원에게: 아래 버튼을 눌러 주세요</small></div>
   ${Object.entries(ALG_ANS).map(([k,v])=>`<button data-ans="${k}"><span class="jp" lang="ja">${v[0]}</span><small>${v[1]}</small></button>`).join('')}</div>`;
 $('algBody').querySelectorAll('[data-ans]').forEach(b=>b.addEventListener('click',()=>{const v=ALG_ANS[b.dataset.ans];
  $('algBody').innerHTML=`<div class="body res ${v[2]}" role="status" style="min-height:46vh"><span class="jp" lang="ja" style="font-size:22px">${v[0]}</span><b>${v[3]}</b><p>${v[4]}</p></div><button class="btn main" id="algAgain">다시 물어보기</button>`;
  $('alg').scrollTop=0;$('algAgain').addEventListener('click',openAlg);$('algAgain').focus();}));
 $('alg').classList.remove('hide');$('alg').scrollTop=0;document.body.style.overflow='hidden';$('algClose').focus();}
function closeAlg(){$('alg').classList.add('hide');document.body.style.overflow='';}
$('algClose').addEventListener('click',closeAlg);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('alg').classList.contains('hide'))closeAlg();});

// ===== 4. 긴급 =====
function vSos(){head('긴급 도움','이 화면을 기사님·경찰에게 보여 주세요.');const h=st.hotel,has=h.name||h.addr,c=city().consul;
 V.innerHTML=`<a class="btn quakebtn" href="#quake">⚠ 지진이 났어요</a>
  <div class="card em"><div class="lead">① 이 호텔로 가 주세요</div><div class="bigtxt jp" lang="ja">このホテルまで<br>お願いします。</div>
   ${has?`<div style="font-size:22px;font-weight:700">${esc(h.name)}</div><div class="jp" lang="ja" style="font-size:20px">${esc(h.addr)}</div>${h.tel?`<div class="num">전화 ${esc(h.tel)}</div>`:''}
   <div style="display:grid;gap:10px;margin-top:12px">${h.tel?`<a class="btn main" href="tel:${esc(h.tel.replace(/[^+\d]/g,''))}">호텔에 전화하기</a>`:''}<a class="btn" href="${esc(mapUrl(h.addr||h.name))}" target="_blank" rel="noopener">호텔까지 길 찾기</a></div>`
   :`<p class="muted">아직 호텔 정보가 없어요.</p><a class="btn main" href="#setup">호텔 정보 적기</a>`}</div>
  <div class="card" style="display:grid;gap:8px"><div style="color:var(--navy);font-size:20px;font-weight:700">② 한국어로 도움받기 (24시간)</div>
   <div>아프거나 사고·지진·태풍을 만났을 때 한국어로 물어볼 수 있어요. 목숨이 위험하면 먼저 119에 거세요.</div>
   <div class="num">일본 정부 관광청 상담 전화 <a href="tel:${HOTLINE.replace(/-/g,'')}">${HOTLINE}</a></div>
   <a class="btn main" href="tel:${HOTLINE.replace(/-/g,'')}">한국어 상담 전화 걸기</a>
   <button class="btn" id="sickCard">「아플 때」 문장 보여주기</button></div>
  <div class="card" style="display:grid;gap:8px"><div style="color:var(--navy);font-size:20px;font-weight:700">③ ${c.name}</div>
   ${c.note?`<div>${c.note}</div>`:''}<div class="jp" lang="ja">${c.addr}</div>
   ${[...c.tels,['영사콜센터 24시간','+82-2-3210-0404']].map(([t,n])=>`<div class="num">${t} <a href="tel:${n.replace(/-/g,'')}">${n}</a></div>`).join('')}
   ${c.route?`<a class="btn" href="${esc(mapUrl(c.addr))}" target="_blank" rel="noopener">영사관까지 길 찾기</a>`:''}</div>
  <div class="row2"><a class="tel" style="background:#1F3A5F" href="tel:110"><span><strong>110</strong><br>경찰</span></a><a class="tel" style="background:var(--red)" href="tel:119"><span><strong>119</strong><br>구급차 · 불</span></a></div>
  <p class="muted" style="margin:0;font-size:15px">전화 버튼이 안 눌리면 번호를 보고 직접 걸어 주세요.</p>
  <button class="btn" id="helpCard">「도와주세요」 크게 보여주기</button>`;
 $('sickCard').addEventListener('click',()=>openBig(PH['아플 때'].list,0,'아플 때'));
 $('helpCard').addEventListener('click',()=>openBig(PH['도움 요청'].list,0,'도움 요청'));}

// ===== 4-1. 지진이 나면 (첫 화면 = 지금 할 일 + 「어디에 계세요?」 그림 칸, 누르면 = 한 단계씩 보기) =====
function vQuake(){head('지진이 나면','먼저 내 몸을 지키세요.');const f=QUAKE[0];
 V.innerHTML=`<div class="card em" style="display:grid;gap:12px"><div class="lead">지금 흔들리면</div>${how(f.pic,f.t)}<b style="font-size:25px;line-height:1.4;word-break:keep-all">${f.t}</b></div>
  <h2 class="grp">어디에 계세요?</h2>
  <div class="ftiles">${QUAKE.map((q,i)=>`<button class="ftile" data-q="${i}">${how(q.pic,'')}<b>${q.tile}</b></button>`).join('')}</div>
  <div class="tip">다친 사람이 있거나 불이 나면 119에 거세요.</div>
  <a class="tel" style="background:var(--red)" href="tel:119"><span><strong>119</strong><br>구급차 · 불</span></a>
  <button class="btn" id="quakeCard">일본어로 물어보기 (크게 보여주기)</button><a class="btn" href="#sos">긴급 도움 · 한국어 상담 전화</a>`;
 V.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>openGuide({title:'지진이 나면',steps:QUAKE,i:+b.dataset.q})));
 $('quakeCard').addEventListener('click',()=>openBig(PH['지진'].list,0,'지진'));}

// ===== 5. 출발 전 준비 =====
function vPrep(){const PREP=prepList(); // 공통 준비 + 도시별 준비
 const done=PREP.filter((_,i)=>st.prep.includes(i)).length;head('출발 전 준비','위에서부터 하나씩 해 보세요.');
 V.innerHTML=`<div style="display:grid;gap:8px"><b style="color:var(--brand)">${PREP.length}개 중 ${done}개 끝났어요</b><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${PREP.length}" aria-valuenow="${done}"><i style="width:${done/PREP.length*100}%"></i></div></div>
  <div class="card" style="display:grid;gap:10px"><b style="font-size:21px">✈ 공항에 도착하면</b><div>내려서 호텔까지 가는 순서예요.</div><button class="btn" id="goArrive">순서대로 보기</button></div>
  <div class="card" style="display:grid;gap:10px"><b style="font-size:21px">🏨 호텔 체크인</b><div>여권, 숙박세, 보증금을 그림으로 알려 드려요.</div><button class="btn" id="goCheckin">순서대로 보기</button></div>
  <div class="card" style="display:grid;gap:10px"><b style="font-size:21px">⚠ 지진이 나면</b><div>일본은 지진이 잦아요. 떠나기 전에 한 번 봐 두세요.</div><a class="btn" href="#quake">행동 방법 보기</a></div>
  ${PREP.map(([t,d],i)=>{const ok=st.prep.includes(i);return `<div class="step ${ok?'done':''}"><div class="n">${i+1}</div><div><b>${t}</b><p>${d}</p><div class="acts2"><button class="btn small" data-g="${i}" aria-label="${t} 자세히 보기">자세히 보기</button><button class="btn small ${ok?'':'main'}" data-p="${i}" aria-pressed="${ok}">${ok?'완료했어요 ✓ (되돌리기)':'다 했어요'}</button></div></div></div>`;}).join('')}
  <p class="foot">ⓒ 2026 신동윤(동동) · 여행짝꿍<br>무단 복제·배포를 금지해요.</p>`;
 $('goArrive').addEventListener('click',openArrive);$('goCheckin').addEventListener('click',openCheckin);
 V.querySelectorAll('[data-g]').forEach(b=>b.addEventListener('click',()=>openPrep(+b.dataset.g)));
 V.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.p;st.prep=st.prep.includes(i)?st.prep.filter(x=>x!==i):[...st.prep,i];save();vPrep();}));}

// ===== 5-1. 한 단계씩 보기 (준비 자세히 보기 · 공항에 도착하면) =====
let gd={title:'',steps:[],i:0}; // title 제목, steps 단계들, i 지금 단계, prep 준비 번호(공항 안내면 없음)
function openGuide(g){gd={i:0,...g};showGuide();$('guide').classList.remove('hide');document.body.style.overflow='hidden';$('gClose').focus();}
function openPrep(n){const [title,,steps]=prepList()[n];openGuide({title,steps,prep:n});}
function openCheckin(){openGuide({title:'호텔 체크인',steps:CHECKIN.map(x=>x==='TAX'?city().tax:x)});} // 'TAX' 자리에 그 도시의 숙박세를 넣음
function openArrive(){openGuide({title:'공항에 도착하면',steps:[...ARRIVE,...city().arrive,ARRIVE_END]});}
// 다른 사이트에서 찾을 버튼을 그림으로 보여 줌 (진짜 버튼으로 착각하지 않게 점선 상자 + 설명을 붙임)
function showBtn(b,where='사이트'){return `<div class="gb"><small>${where}에서 이걸 찾으세요</small><div>${b[1]?`<span>${b[0]}</span><b class="sel">${b[1]}</b>`:`<b>${b[0]}</b>`}</div></div>`;}
function showGuide(){const x=gd.steps[gd.i],o=typeof x==='string'?{t:x}:x,last=gd.i===gd.steps.length-1,isPrep=gd.prep!==undefined;
 $('gTitle').textContent=gd.title;
 $('gBody').innerHTML=`<div class="gn">${gd.i+1} / ${gd.steps.length}</div>
  ${o.sign?`<div class="gs"><span class="jp" lang="ja">${o.sign[0]}</span><small>${o.sign[1]}</small></div>`:''}${o.pic?how(o.pic,o.t):''}<div class="gt">${o.t}</div>
  ${o.table?`<table class="gtb">${o.table.map((r,n)=>`<tr>${r.map(c=>n?`<td>${c}</td>`:`<th>${c}</th>`).join('')}</tr>`).join('')}</table>`:''}
  ${o.show?showBtn(o.show,o.where):''}
  ${o.link?`<a class="btn main" href="${o.link[1]}" target="_blank" rel="noopener">${o.link[0]}</a>`:''}
  ${o.s?`<div class="gsm">${o.s}</div>`:''}
  ${o.card?`<button class="btn" id="gCard">일본어로 크게 보여주기</button>`:''}
  ${isPrep&&(gd.i===0||o.ask)?'<button class="say" id="gAsk">가족에게 부탁하기</button><div class="br" id="gMsg" role="status" style="font-size:16px"></div>':''}`;
 $('gBody').classList.toggle('haspic',!!o.pic);$('gBody').scrollTop=0;$('gCard')?.addEventListener('click',()=>openBig([o.card],0,gd.title));$('gAsk')?.addEventListener('click',askFamily);
 $('gPrev').disabled=gd.i===0;$('gNext').textContent=!last?'다음 ▶':isPrep?'다 했어요 ✓':'끝내기';}
function closeGuide(){$('guide').classList.add('hide');document.body.style.overflow='';}
// 준비 내용을 카톡·문자로 보내기. 보낼 사람은 휴대폰의 공유 창에서 직접 골라요 (개인정보는 넣지 않음)
async function askFamily(){const text='[일본 여행 준비 부탁해요] '+gd.title+'\n'+gd.steps.map(x=>typeof x==='string'?{t:x}:x).map((o,i)=>(i+1)+'. '+o.t+(o.show?' → ['+o.show.join(' ')+']':'')+(o.s?' ('+o.s+')':'')+(o.link?' '+o.link[1]:'')).join('\n');
 if(navigator.share){try{await navigator.share({text});return;}catch(e){if(e.name==='AbortError')return;}} // 사용자가 그냥 닫으면 아무것도 안 함
 try{await navigator.clipboard.writeText(text);$('gMsg').textContent='글을 복사했어요. 카톡에 붙여 넣어 보내세요.';}catch(e){$('gMsg').textContent='이 휴대폰에서는 보내기가 안 돼요. 이 화면을 가족에게 보여 주세요.';}}
$('gClose').addEventListener('click',closeGuide);
$('gPrev').addEventListener('click',()=>{if(gd.i>0){gd.i--;showGuide();}});
$('gNext').addEventListener('click',()=>{if(gd.i<gd.steps.length-1){gd.i++;showGuide();return;}
 if(gd.prep!==undefined&&!st.prep.includes(gd.prep)){st.prep=[...st.prep,gd.prep];save();vPrep();}closeGuide();});
addEventListener('keydown',e=>{if($('guide').classList.contains('hide')||!$('big').classList.contains('hide'))return;if(e.key==='Escape')closeGuide();if(e.key==='ArrowLeft')$('gPrev').click();if(e.key==='ArrowRight'&&gd.i<gd.steps.length-1)$('gNext').click();});

// ===== 6. 메뉴판 =====
let menuCat=Object.keys(menus())[0];
// 부위 그림이 있는 메뉴 (template 안의 그림을 화면 폭에 맞춰 줄여서 보여 줌)
const FIG={'꼬치':{t:'닭 부위 그림',h:520},'야키니쿠':{t:'소 부위 그림',h:500}};
function fitFig(){V.querySelectorAll('.figbox').forEach(b=>{b.firstElementChild.style.transform='scale('+(b.clientWidth/682)+')';});}
addEventListener('resize',fitFig);
// 편의점: 직접 집는 것은 '어디 있어요?', 점원이 꺼내 주는 것은 '주세요' 문장으로 보여 줌
const isFind=x=>!!x&&!x.ask;
const showCard=([j,r,k,,,x])=>isFind(x)?[j+'は\nどこに\nありますか？',k+' 어디 있어요?',r+'와 도코니 아리마스카?']:[j+'を\nください。',k+' 주세요.',r+'오 쿠다사이'];
// 편의점은 「음식 고르기」와 「계산대에서」 두 화면으로 나눔
let cvTab='food';
const cvTabs=()=>`<div class="row2">${[['food','음식 고르기'],['talk','계산대에서']].map(([k,t])=>`<button class="btn seg ${cvTab===k?'on':''}" data-cv="${k}" aria-pressed="${cvTab===k}">${t}</button>`).join('')}</div>`;
// 편의점 음식은 묶음(g)으로 보여 줌: 첫 화면 = 작은 칸 2개씩, 누르면 = 그 묶음의 음식 하나씩
let cvG='',cvN=0; // cvG 지금 연 묶음 이름('' = 목록), cvN 묶음 안에서 고른 음식 번호
const cvGroups=()=>{const m=new Map();MENU['편의점'].forEach(f=>{const g=f[5].g;m.set(g,[...(m.get(g)||[]),f]);});return m;};
const cvCount=fs=>fs.reduce((n,f)=>n+(f[5].kinds?.length||0),fs.length>1?fs.length:0); // 칸에 적는 종류 수
function cvTiles(){const gs=[...cvGroups()];
 const part=(t,ask)=>`<h2 class="grp">${t}</h2><div class="ftiles">${gs.filter(([,fs])=>!!fs[0][5].ask===ask).map(([g,fs])=>`<button class="ftile" data-g="${g}"><span class="food" data-f="${fs[0][5].pic}" aria-hidden="true"></span><b>${g}</b><small>${cvCount(fs)?'종류 '+cvCount(fs)+'가지':'자세히 보기'}</small></button>`).join('')}</div>`;
 return `<div class="tip">음식을 누르면 설명과 종류가 나와요.</div>${part('직접 집어서 계산대로',false)}${part('계산대 점원에게 말하기',true)}`;}
// 음식 그림 넣기: index.html의 <template id="food-이름">을 복사
function putFood(){V.querySelectorAll('[data-f]').forEach(b=>{const tp=document.getElementById('food-'+b.dataset.f);if(tp)b.appendChild(tp.content.cloneNode(true));else b.remove();});}
// 묶음 하나를 자세히 보기
function vFood(){const fs=cvGroups().get(cvG),f=fs[cvN],[j,r,k,d,,x]=f;head(cvG,isFind(x)?'못 찾겠으면 눌러서 점원에게 보여 주세요.':'눌러서 점원에게 보여 주세요.');
 V.innerHTML=`<button class="btn" id="back">◀ 편의점 음식 목록으로</button>
  ${fs.length>1?`<div class="chips">${fs.map((y,n)=>`<button class="chip ${n===cvN?'on':''}" data-n="${n}" aria-pressed="${n===cvN}">${y[5].name||y[2]}</button>`).join('')}</div>`:''}
  <div class="card mi"><div class="food" data-f="${x.pic}" aria-hidden="true"></div><div class="jp" lang="ja">${j}</div><div class="k">${r} · ${k}</div>
   <div class="tags"><span class="tag">${x.price}</span>${x.own?'<span class="tag own">직접 먹어 봤어요</span>':''}</div><p>${d}</p>
   <button class="btn main" id="foodShow">${isFind(x)?'어디 있어요?':'이거 주세요'} (크게 보여주기)</button>${x.kinds?kindsHtml(x.kinds):''}</div>
  <div class="tip">값은 대략이에요. 가게와 때에 따라 달라요. 알레르기가 있으면 포장 뒷면을 꼭 확인하세요.</div>`;
 putFood();
 $('back').addEventListener('click',()=>{const g=cvG;cvG='';vMenu();const t=V.querySelector(`[data-g="${g}"]`);t.scrollIntoView({block:'center'});t.focus({preventScroll:true});}); // 보던 칸으로 돌아감
 V.querySelectorAll('[data-n]').forEach(b=>b.addEventListener('click',()=>{cvN=+b.dataset.n;vFood();}));
 $('foodShow').addEventListener('click',()=>openBig([showCard(f)],0,cvG));
 V.querySelectorAll('[data-k]').forEach(b=>b.addEventListener('click',()=>openBig(x.kinds.map(([j,r,k])=>showCard([j,r,k,'',0,x])),+b.dataset.k,k)));scrollTo(0,0);}
// 컵라면처럼 맛이 여러 가지인 것: 카드 안에 종류를 보여 줌
const kindsHtml=ks=>`<div class="kinds"><b>종류 ${ks.length}가지 (누르면 크게 보여요)</b>${ks.map(([j,r,k,d],n)=>`<button data-k="${n}"><span class="jp" lang="ja">${j}</span><strong>${k}</strong><small>${d}</small></button>`).join('')}</div>`;
function vMenu(){const cv=menuCat==='편의점';if(cv&&cvG){vFood();return;}head('메뉴판',cv?'먹고 싶은 걸 누르세요.':'먹고 싶은 걸 누르고 점원에게 보여 주세요.');const list=menus()[menuCat],fig=FIG[menuCat],talk=cv&&cvTab==='talk';
 if(talk)$('hDesc').textContent='점원이 묻는 말 밑에 대답이 있어요.';
 V.innerHTML=`<div class="chips">${Object.keys(menus()).map(k=>`<button class="chip ${k===menuCat?'on':''}" data-m="${k}" aria-pressed="${k===menuCat}">${k}</button>`).join('')}</div>
  ${talk?'':'<button class="btn cam" id="camBtn">📷 메뉴판을 카메라로 번역하는 방법</button>'}
  ${fig?`<div class="card fig"><b class="ft">${fig.t}</b><p class="muted">그림을 누르면 크게 볼 수 있어요. 아래 번호를 누르면 그 메뉴로 가요.</p>
   <button class="figbox" id="figBtn" style="aspect-ratio:682/${fig.h}" aria-label="${fig.t} 크게 보기"><div class="figin" style="height:${fig.h}px"></div><span class="zh">🔍 눌러서 크게 보기</span></button>
   <div class="legend">${list.map(([j,r,k,d,n])=>`<button data-go="${n}"><i>${n}</i><span class="jp" lang="ja">${j}</span><span>${k}</span></button>`).join('')}</div></div>`:''}
  ${cv?cvTabs():''}
  ${talk?talkHtml():cv?cvTiles():list.map(([j,r,k,d,n],i)=>`<div class="card mi" id="mi-${n||i}">${n?`<i class="no">${n}</i>`:''}<div class="jp" lang="ja">${j}</div><div class="k">${r} · ${k}</div><p>${d}</p><button class="btn" data-o="${i}">이거 주세요 (크게 보여주기)</button></div>`).join('')}`;
 putFood();
 V.querySelectorAll('[data-g]').forEach(b=>b.addEventListener('click',()=>{cvG=b.dataset.g;cvN=0;vFood();}));
 if(talk)bindTalk();
 $('camBtn')?.addEventListener('click',()=>openGuide({title:'카메라로 번역하기',steps:CAMERA})); // Google 번역 앱 쓰는 법
 V.querySelectorAll('[data-cv]').forEach(b=>b.addEventListener('click',()=>{cvTab=b.dataset.cv;vMenu();scrollTo(0,0);}));
 if(fig){const tp=document.getElementById('fig-'+menuCat);if(tp)V.querySelector('.figin').appendChild(tp.content.cloneNode(true));fitFig();$('figBtn').addEventListener('click',()=>openZoom(menuCat));}
 V.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{menuCat=b.dataset.m;cvTab='food';cvG='';vMenu();}));
 V.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{const c=$('mi-'+b.dataset.go);if(!c)return;c.scrollIntoView({behavior:'smooth',block:'center'});c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit');}));
 V.querySelectorAll('[data-o]').forEach(b=>b.addEventListener('click',()=>openBig(list.map(showCard),+b.dataset.o,menuCat)));}

// ===== 그림 크게 보기 (확대·축소 버튼 + 손가락으로 밀어서 보기) =====
let zs=1,zh=520;
function zoomTo(z){const a=$('zoomArea'),fit=(a.clientWidth-4)/682;
 // 지금 보고 있는 가운데 지점을 기억했다가 확대 후에도 가운데에 오게 함
 const cx=(a.scrollLeft+a.clientWidth/2)/(682*zs),cy=(a.scrollTop+a.clientHeight/2)/(zh*zs);
 zs=Math.min(3,Math.max(fit,z));
 $('zoomIn').style.transform='scale('+zs+')';$('zoomStage').style.width=682*zs+'px';$('zoomStage').style.height=zh*zs+'px';
 a.scrollLeft=cx*682*zs-a.clientWidth/2;a.scrollTop=cy*zh*zs-a.clientHeight/2;}
function openZoom(cat){const tp=document.getElementById('fig-'+cat);if(!tp)return;zh=FIG[cat].h;
 $('zoomTitle').textContent=FIG[cat].t;$('zoomIn').style.height=zh+'px';$('zoomIn').replaceChildren(tp.content.cloneNode(true));
 $('zoom').classList.remove('hide');document.body.style.overflow='hidden';
 // 처음에는 화면 높이를 거의 채우는 크기로 (휴대폰에서 약 2배)
 const a=$('zoomArea');zs=1;zoomTo(Math.min(2.2,(a.clientHeight-4)/zh));a.scrollLeft=(a.scrollWidth-a.clientWidth)/2;a.scrollTop=(a.scrollHeight-a.clientHeight)/2;$('zoomClose').focus();}
function closeZoom(){$('zoom').classList.add('hide');document.body.style.overflow='';}
$('zoomClose').addEventListener('click',closeZoom);
$('zIn').addEventListener('click',()=>zoomTo(zs*1.3));
$('zOut').addEventListener('click',()=>zoomTo(zs/1.3));
$('zFit').addEventListener('click',()=>zoomTo(0));
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('zoom').classList.contains('hide'))closeZoom();});

// ===== 화면 바꾸기 (주소 # 기준) =====
const VIEWS={today:vToday,cards:vCards,sos:vSos,quake:vQuake,prep:vPrep,menu:vMenu,setup:vSetup,welcome:vWelcome};
function route(){cvG='';closeBig();closeAlg();closeGuide();closeZoom();let v=location.hash.slice(1);if(!VIEWS[v])v=st.setup?'today':'welcome';
 const w=v==='welcome';document.querySelector('header.top').classList.toggle('hide',w);$('brand').classList.toggle('hide',w); // 첫 화면은 큰 로고만 보여 줌
 VIEWS[v]();document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.dataset.v===v));$('sosBtn').classList.toggle('hide',v==='sos'||v==='setup'||w);document.querySelector('.tabs').classList.toggle('hide',v==='setup'||w);$('setupBar').classList.toggle('hide',v!=='setup');scrollTo(0,0);}
addEventListener('hashchange',route);route();
// 인터넷 없이도 열리도록 오프라인 도우미 등록 (웹 주소로 열었을 때만)
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').catch(()=>{});}
}
