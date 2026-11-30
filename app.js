(() => {
const DATA=window.GEO5_CONTENT||{lessons:[],terms:[]};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const STORE='geo5-v3-state';
const fresh=()=>({answered:0,correct:0,streak:0,lastDay:'',learned:[],favorites:[],scores:{}});
let state;try{state={...fresh(),...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch(e){state=fresh()}
const save=()=>{localStorage.setItem(STORE,JSON.stringify(state));renderStats()};
const todayKey=()=>new Date().toISOString().slice(0,10);
const lessonBy=id=>DATA.lessons.find(x=>x.id===id);

const termBy=id=>DATA.terms.find(x=>x.id===id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const linkTerms=(()=>{
  const terms=[...DATA.terms].sort((a,b)=>b.name.length-a.name.length);
  const pattern=terms.length?new RegExp('(^|[^\\p{L}\\p{N}])('+terms.map(t=>t.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?=$|[^\\p{L}\\p{N}])','giu'):null;
  const byName=new Map(terms.map(t=>[t.name.toLocaleLowerCase('de'),t]));
  return (value, currentId='')=>{
    const raw=String(value??'');
    if(!pattern)return esc(raw);
    pattern.lastIndex=0;
    let out='',last=0,m;
    while((m=pattern.exec(raw))){
      const start=m.index+m[1].length, end=start+m[2].length, term=byName.get(m[2].toLocaleLowerCase('de'));
      out+=esc(raw.slice(last,start));
      if(term && term.id!==currentId) out+=`<a class="geo-link" href="#" data-term="${esc(term.id)}" title="Im GEO5-Glossar öffnen: ${esc(term.name)}">${esc(m[2])}</a>`;
      else out+=esc(m[2]);
      last=end;
    }
    return out+esc(raw.slice(last));
  };
})();
const relatedTerms=(text,currentId='')=>{
  const s=String(text||'').toLocaleLowerCase('de');
  const found=DATA.terms.filter(t=>t.id!==currentId&&t.name.length>3&&s.includes(t.name.toLocaleLowerCase('de'))).slice(0,8);
  return found.length?`<div class="related-links"><strong>Weiterführende Begriffe</strong><div>${found.map(t=>`<button class="text-link" data-term="${esc(t.id)}">${esc(t.name)} ↗</button>`).join('')}</div></div>`:'';
};

let domainFilter='Alle',levelFilter='Alle',subjectFilter='Alle',letterFilter='Alle';
function showView(name){$$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));window.scrollTo({top:0,behavior:'smooth'});if(name==='knowledge')renderKnowledge();if(name==='glossary')renderGlossary()}
$$('[data-view]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();showView(b.dataset.view)}));
function topicCard(l){return `<article class="topic-card" data-lesson="${l.id}"><div class="topic-top"><span class="topic-emoji">${l.emoji}</span><span class="topic-level">${l.level}</span></div><h3>${l.title}</h3><p>${l.question}</p><div class="topic-meta">${l.domain}</div></article>`}
function bindTopicCards(root){root.querySelectorAll('[data-lesson]').forEach(el=>el.addEventListener('click',()=>openLesson(el.dataset.lesson)))}
function renderToday(){const picks=[DATA.lessons[3],DATA.lessons[4],DATA.lessons[5],DATA.lessons[14],DATA.lessons[8],DATA.lessons[0]].filter(Boolean);$('#todayTopics').innerHTML=picks.slice(0,3).map(topicCard).join('');bindTopicCards($('#todayTopics'))}
function renderExplore(){let arr=DATA.lessons.filter(l=>(domainFilter==='Alle'||l.domain===domainFilter)&&(levelFilter==='Alle'||l.level===levelFilter));$('#exploreTopics').innerHTML=arr.map(topicCard).join('')||'<div class="empty-state">Keine Themen in dieser Auswahl.</div>';bindTopicCards($('#exploreTopics'))}
$('#domainFilters').addEventListener('click',e=>{let b=e.target.closest('[data-filter]');if(!b)return;domainFilter=b.dataset.filter;$$('#domainFilters .chip').forEach(x=>x.classList.toggle('active',x===b));renderExplore()});
$('#levelFilters').addEventListener('click',e=>{let b=e.target.closest('[data-level]');if(!b)return;levelFilter=b.dataset.level;$$('#levelFilters .chip').forEach(x=>x.classList.toggle('active',x===b));renderExplore()});
$$('.domain-card').forEach(b=>b.addEventListener('click',()=>{domainFilter=b.dataset.domain;showView('explore');$$('#domainFilters .chip').forEach(x=>x.classList.toggle('active',x.dataset.filter===domainFilter));renderExplore()}));
function openModal(html){$('#modalContent').innerHTML=html;$('#modalBackdrop').hidden=false;document.body.style.overflow='hidden'}
function closeModal(){$('#modalBackdrop').hidden=true;document.body.style.overflow=''}
$('#modalClose').addEventListener('click',closeModal);$('#modalBackdrop').addEventListener('click',e=>{if(e.target===$('#modalBackdrop'))closeModal()});
function openLesson(id){const l=lessonBy(id);if(!l)return;state.learned=[...new Set([...state.learned,id])];save();const fav=state.favorites.includes(id);
openModal(`<span class="modal-tag">${l.domain} · ${l.level}</span><h2 id="modalTitle">${l.emoji} ${l.title}</h2><p class="lead">${l.question}</p><div class="explain-box"><strong>EINFACH ERKLÄRT</strong><p>${linkTerms(l.simple)}</p></div><h3>Fachlich genauer</h3><p>${linkTerms(l.scientific)}</p><h3>Zusammenhang verstehen</h3><p>${linkTerms(l.model)}</p>${relatedTerms(l.simple+' '+l.scientific+' '+l.model)}<div class="model-box"><pre>${l.diagram}</pre></div><div class="explain-box"><strong>MERKSATZ</strong><p>${l.memory}</p></div><div class="quiz"><h3>🧠 Kurz prüfen</h3><p>${l.quiz.q}</p><div id="quizOptions">${l.quiz.options.map((o,i)=>`<button class="answer-option" data-answer="${i}">${String.fromCharCode(65+i)}. ${o}</button>`).join('')}</div><div id="quizFeedback" class="feedback"></div></div><div class="modal-actions"><button class="favorite-btn" id="favoriteToggle">${fav?'★ Gespeichert':'☆ Merken'}</button><button class="primary-btn" id="doneLesson">Fertig <span>✓</span></button></div>`);
$('#favoriteToggle').onclick=()=>{if(state.favorites.includes(id))state.favorites=state.favorites.filter(x=>x!==id);else state.favorites.push(id);save();$('#favoriteToggle').textContent=state.favorites.includes(id)?'★ Gespeichert':'☆ Merken'};
let done=false;$$('#quizOptions .answer-option').forEach(b=>b.onclick=()=>{if(done)return;done=true;const n=Number(b.dataset.answer),ok=n===l.quiz.correct;state.answered++;if(ok)state.correct++;state.scores[id]=(state.scores[id]||0)+(ok?1:0);const day=todayKey();if(state.lastDay!==day){state.streak=state.lastDay===new Date(Date.now()-86400000).toISOString().slice(0,10)?state.streak+1:1;state.lastDay=day}save();$$('#quizOptions .answer-option').forEach((x,i)=>{x.disabled=true;if(i===l.quiz.correct)x.classList.add('correct');else if(i===n)x.classList.add('wrong')});$('#quizFeedback').textContent=(ok?'Richtig! ':'Noch nicht ganz. ')+l.quiz.explain;});
$('#doneLesson').onclick=()=>{closeModal();renderKnowledge()};
}
function openTerm(id){const t=termBy(id);if(!t)return;openModal(`<span class="modal-tag">${t.subject}</span><h2 id="modalTitle">${t.name}</h2><div class="term-section"><h3>Einfach erklärt</h3><p>${linkTerms(t.simple,t.id)}</p></div><div class="term-section"><h3>Beispiel aus dem Alltag</h3><p>${linkTerms(t.everyday,t.id)}</p></div><div class="term-section"><h3>Räumliches Beispiel</h3><p>${linkTerms(t.spatial,t.id)}</p></div><div class="term-section"><h3>Fachliche Erklärung</h3><p>${linkTerms(t.scientific,t.id)}</p></div>${relatedTerms(t.simple+' '+t.everyday+' '+t.spatial+' '+t.scientific,t.id)}<div class="term-section"><h3>Modell / Zusammenhang</h3><div class="model-box"><pre>${t.model}</pre></div></div><div class="explain-box"><strong>MERKSATZ</strong><p>${t.memory}</p></div><div class="modal-actions"><button class="primary-btn" id="termClose">Verstanden ✓</button></div>`);$('#termClose').onclick=closeModal}
function renderSearch(){const q=$('#searchInput').value.trim().toLowerCase();if(!q){$('#searchResults').innerHTML='<div class="empty-state"><span>🧭</span><strong>Was möchtest du verstehen?</strong><p>Gib einen Begriff oder eine Frage ein. Du erhältst passende Lerninhalte und Glossarbegriffe.</p></div>';return}
const words=q.replace(/[?!.,]/g,' ').split(/\s+/).filter(w=>w.length>2&&!['warum','gibt','es','was','ist','wie','entsteht','der','die','das','und','ein','eine','den','mit'].includes(w));
const ls=DATA.lessons.map(l=>({...l,score:words.reduce((s,w)=>s+((l.title+' '+l.question+' '+l.simple+' '+l.scientific+' '+l.domain).toLowerCase().includes(w)?2:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,7);
const ts=DATA.terms.map(t=>({...t,score:words.reduce((s,w)=>s+((t.name+' '+t.simple+' '+t.scientific+' '+t.subject+' '+t.spatial).toLowerCase().includes(w)?2:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,8);
let html=[...ls.map(l=>`<article class="result-card" data-lesson="${l.id}"><span class="result-tag">Lernmodul · ${l.domain}</span><strong>${l.emoji} ${l.title}</strong><p>${linkTerms(l.simple)}</p></article>`),...ts.map(t=>`<article class="result-card" data-term="${t.id}"><span class="result-tag">Glossar · ${t.subject}</span><strong>${t.name}</strong><p>${linkTerms(t.simple,t.id)}</p></article>`)].join('');
$('#searchResults').innerHTML=html||'<div class="empty-state"><span>🔎</span><strong>Kein Treffer gefunden</strong><p>Versuche einen allgemeineren Begriff oder nutze die Themenübersicht.</p></div>';
$$('#searchResults [data-lesson]').forEach(x=>x.onclick=()=>openLesson(x.dataset.lesson));$$('#searchResults [data-term]').forEach(x=>x.onclick=()=>openTerm(x.dataset.term));
}
$('#searchInput').addEventListener('input',renderSearch);$('#clearSearch').onclick=()=>{$('#searchInput').value='';renderSearch();$('#searchInput').focus()};$$('[data-query]').forEach(b=>b.onclick=()=>{$('#searchInput').value=b.dataset.query;renderSearch()});
function renderGlossary(){const q=$('#glossarySearch').value.trim().toLowerCase();let arr=DATA.terms.filter(t=>(subjectFilter==='Alle'||t.subject===subjectFilter)&&(letterFilter==='Alle'||t.name.toUpperCase().startsWith(letterFilter))&&(!q||(t.name+' '+t.simple+' '+t.spatial+' '+t.scientific).toLowerCase().includes(q))).sort((a,b)=>a.name.localeCompare(b.name,'de'));$('#glossaryCount').textContent=`${arr.length} von ${DATA.terms.length} Fachbegriffen`;$('#glossaryList').innerHTML=arr.map(t=>`<article class="glossary-item" data-term="${t.id}"><strong>${t.name}</strong><small>${t.subject}</small><p>${linkTerms(t.simple,t.id)}</p></article>`).join('')||'<div class="empty-state">Keine passenden Begriffe gefunden.</div>';$$('#glossaryList [data-term]').forEach(x=>x.onclick=()=>openTerm(x.dataset.term))}
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');$('#alphabet').innerHTML=`<button class="active" data-letter="Alle">Alle</button>`+letters.map(c=>`<button data-letter="${c}">${c}</button>`).join('');$('#alphabet').addEventListener('click',e=>{let b=e.target.closest('[data-letter]');if(!b)return;letterFilter=b.dataset.letter;$$('#alphabet button').forEach(x=>x.classList.toggle('active',x===b));renderGlossary()});
$('#glossaryFilters').addEventListener('click',e=>{let b=e.target.closest('[data-subject]');if(!b)return;subjectFilter=b.dataset.subject;$$('#glossaryFilters .chip').forEach(x=>x.classList.toggle('active',x===b));renderGlossary()});
$('#glossarySearch').addEventListener('input',renderGlossary);$('#clearGlossary').onclick=()=>{$('#glossarySearch').value='';renderGlossary();$('#glossarySearch').focus()};

document.addEventListener('click',e=>{
  const a=e.target.closest('[data-term]');
  if(!a)return;
  e.preventDefault();
  const id=a.dataset.term;
  if(id)openTerm(id);
});

function renderStats(){$('#statAnswered').textContent=state.answered;$('#statLearned').textContent=state.learned.length;$('#statAccuracy').textContent=state.answered?Math.round(state.correct/state.answered*100)+'%':'–';$('#streakCount').textContent=state.streak||0}
function renderKnowledge(){const pct=DATA.lessons.length?Math.round(state.learned.length/DATA.lessons.length*100):0;$('#knowledgePercent').textContent=pct+'%';$('#ringValue').textContent=pct+'%';$('#progressRing').style.setProperty('--progress',(pct*3.6)+'deg');$('#kAnswered').textContent=state.answered;$('#kCorrect').textContent=state.correct;$('#kTopics').textContent=state.learned.length;$('#topicProgress').innerHTML=DATA.lessons.filter(l=>state.learned.includes(l.id)).map(l=>`<div class="progress-row"><div class="progress-row-head"><span>${l.emoji} ${l.title}</span><span>${state.scores[l.id]?'Quiz richtig':'Gelernt'}</span></div><div class="bar"><span style="width:${state.scores[l.id]?100:35}%"></span></div></div>`).join('')||'<div class="empty-state">Noch keine Themen bearbeitet. Starte mit einem Lernmodul!</div>';const fav=state.favorites.map(lessonBy).filter(Boolean);$('#favoriteList').innerHTML=fav.map(topicCard).join('')||'<div class="empty-state">Hier erscheinen deine gemerkten Themen.</div>';bindTopicCards($('#favoriteList'))}
$('#resetProgress').onclick=()=>{if(confirm('Möchtest du deinen Lernfortschritt und deine Favoriten wirklich zurücksetzen?')){state=fresh();save();renderKnowledge()}};
$('#startDaily').onclick=()=>{const l=DATA.lessons.find(x=>!state.learned.includes(x.id))||DATA.lessons[Math.floor(Math.random()*DATA.lessons.length)];openLesson(l.id)};
$('#themeToggle').onclick=()=>{document.body.classList.toggle('dark');localStorage.setItem('geo5-dark',document.body.classList.contains('dark'))};
if(localStorage.getItem('geo5-dark')==='true')document.body.classList.add('dark');
if('serviceWorker'in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
renderToday();renderExplore();renderGlossary();renderStats();
})();