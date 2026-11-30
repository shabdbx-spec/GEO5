(() => {
const DATA=window.GEO5_CONTENT||{lessons:[],terms:[]};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const STORE='geo5-v3-state';
const fresh=()=>({answered:0,correct:0,streak:0,lastDay:'',learned:[],favorites:[],scores:{},reviews:{}});
let state;try{state={...fresh(),...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch(e){state=fresh()}
const save=()=>{localStorage.setItem(STORE,JSON.stringify(state));renderStats()};
const todayKey=()=>new Date().toISOString().slice(0,10);
const shuffled=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const lessonBy=id=>DATA.lessons.find(x=>x.id===id);
const scheduleReview=(id,ok,label='Wiederholung')=>{const old=state.reviews[id]||{interval:0,due:todayKey(),streak:0};const interval=ok?[1,3,7,14,30][Math.min(old.streak||0,4)]:1;state.reviews[id]={interval,due:new Date(Date.now()+interval*86400000).toISOString().slice(0,10),streak:ok?(old.streak||0)+1:0,last:todayKey(),label};};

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
const diagramHTML=value=>{
 const parts=String(value||'').split(/\\s*(?:→|\\|)\\s*/).filter(Boolean);
 if(parts.length<2)return `<div class="model-box"><pre>${esc(value)}</pre></div>`;
 return `<div class="diagram-flow">${parts.map((p,i)=>`${i?'<span class="diagram-arrow">→</span>':''}<span class="diagram-node">${esc(p)}</span>`).join('')}</div>`;
};
const countryMap=t=>{
 if(!t.country||!t.bbox)return '';
 const [w,s,e,n]=t.bbox.split(',');
 const midLat=(Number(s)+Number(n))/2,midLon=(Number(w)+Number(e))/2;
 const src=`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(t.bbox)}&layer=mapnik&marker=${midLat}%2C${midLon}`;
 return `<section class="country-map"><h3>🗺️ Lage und Karte</h3><iframe title="Karte von ${esc(t.name)}" loading="lazy" src="${src}"></iframe><a href="https://www.openstreetmap.org/search?query=${encodeURIComponent(t.name)}" target="_blank" rel="noopener">Karte groß auf OpenStreetMap öffnen ↗</a></section>`;
};
const relatedTerms=(text,currentId='')=>{
  const s=String(text||'').toLocaleLowerCase('de');
  const found=DATA.terms.filter(t=>t.id!==currentId&&t.name.length>3&&s.includes(t.name.toLocaleLowerCase('de'))).slice(0,8);
  return found.length?`<div class="related-links"><strong>Weiterführende Begriffe</strong><div>${found.map(t=>`<button class="text-link" data-term="${esc(t.id)}">${esc(t.name)} ↗</button>`).join('')}</div></div>`:'';
};

let domainFilter='Alle',levelFilter='Alle',subjectFilter='Alle',letterFilter='Alle';
function showView(name){$$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));window.scrollTo({top:0,behavior:'smooth'});if(name==='knowledge')renderKnowledge();if(name==='glossary')renderGlossary();if(name==='quiz')startGeneralQuiz();if(name==='atlas')renderAtlas('world')}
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
openModal(`<span class="modal-tag">${l.domain} · ${l.level}</span><h2 id="modalTitle">${l.emoji} ${l.title}</h2><p class="lead">${l.question}</p><div class="explain-box"><strong>EINFACH ERKLÄRT</strong><p>${linkTerms(l.simple)}</p></div><h3>Fachlich genauer</h3><p>${linkTerms(l.scientific)}</p><h3>Zusammenhang verstehen</h3><p>${linkTerms(l.model)}</p>${relatedTerms(l.simple+' '+l.scientific+' '+l.model)}${diagramHTML(l.diagram)}<div class="explain-box"><strong>MERKSATZ</strong><p>${l.memory}</p></div><div class="quiz"><h3>🧠 Kurz prüfen</h3><p>${l.quiz.q}</p><div id="quizOptions">${shuffled(l.quiz.options.map((o,i)=>({label:o,correct:i===l.quiz.correct}))).map((o,i)=>`<button class="answer-option" data-correct="${o.correct}">${String.fromCharCode(65+i)}. ${esc(o.label)}</button>`).join('')}</div><div id="quizFeedback" class="feedback"></div></div><div class="modal-actions"><button class="favorite-btn" id="favoriteToggle">${fav?'★ Gespeichert':'☆ Merken'}</button><button class="primary-btn" id="doneLesson">Fertig <span>✓</span></button></div>`);
$('#favoriteToggle').onclick=()=>{if(state.favorites.includes(id))state.favorites=state.favorites.filter(x=>x!==id);else state.favorites.push(id);save();$('#favoriteToggle').textContent=state.favorites.includes(id)?'★ Gespeichert':'☆ Merken'};
let done=false;$$('#quizOptions .answer-option').forEach(b=>b.onclick=()=>{if(done)return;done=true;const ok=b.dataset.correct==='true';state.answered++;if(ok)state.correct++;state.scores[id]=(state.scores[id]||0)+(ok?1:0);scheduleReview(id,ok);const day=todayKey();if(state.lastDay!==day){state.streak=state.lastDay===new Date(Date.now()-86400000).toISOString().slice(0,10)?state.streak+1:1;state.lastDay=day}save();$$('#quizOptions .answer-option').forEach((x,i)=>{x.disabled=true;if(x.dataset.correct==='true')x.classList.add('correct');else if(x===b)x.classList.add('wrong')});$('#quizFeedback').textContent=(ok?'Richtig! ':'Noch nicht ganz. ')+l.quiz.explain;});
$('#doneLesson').onclick=()=>{closeModal();renderKnowledge()};
}
function openTerm(id){const t=termBy(id);if(!t)return;openModal(`<span class="modal-tag">${t.subject}</span><h2 id="modalTitle">${t.name}</h2><div class="term-section"><h3>Einfach erklärt</h3><p>${linkTerms(t.simple,t.id)}</p></div><div class="term-section"><h3>Beispiel aus dem Alltag</h3><p>${linkTerms(t.everyday,t.id)}</p></div><div class="term-section"><h3>Räumliches Beispiel</h3><p>${linkTerms(t.spatial,t.id)}</p></div><div class="term-section"><h3>Fachliche Erklärung</h3><p>${linkTerms(t.scientific,t.id)}</p></div>${relatedTerms(t.simple+' '+t.everyday+' '+t.spatial+' '+t.scientific,t.id)}${countryMap(t)}<div class="term-section"><h3>Modell / Zusammenhang</h3>${diagramHTML(t.model)}</div><div class="explain-box"><strong>MERKSATZ</strong><p>${t.memory}</p></div><div class="modal-actions"><button class="primary-btn" id="termClose">Verstanden ✓</button></div>`);$('#termClose').onclick=closeModal}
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


let generalQuiz=[],generalIndex=0,generalCorrect=0,generalLocked=false;
function startGeneralQuiz(){
 const all=[...DATA.lessons.map(l=>({id:l.id,name:l.title,subject:l.domain,question:l.question,answer:l.memory||l.simple,explain:l.simple})),...DATA.terms.map(t=>({id:t.id,name:t.name,subject:t.subject,question:`Was beschreibt „${t.name}“?`,answer:t.simple,explain:t.scientific}))].sort(()=>Math.random()-.5);
 generalQuiz=all.slice(0,10).map(item=>{
  const wrong=all.filter(x=>x.id!==item.id&&x.answer!==item.answer).sort(()=>Math.random()-.5).slice(0,3).map(x=>({label:x.answer,correct:false}));
  return {...item,options:[{label:item.answer,correct:true},...wrong].sort(()=>Math.random()-.5)};
 });
 generalIndex=0;generalCorrect=0;renderGeneralQuestion();
}
function renderGeneralQuestion(){
 const root=$('#generalQuizArea');if(!root)return;
 if(generalIndex>=10){root.innerHTML=`<div class="quiz-result"><span class="eyebrow">QUIZ BEENDET</span><h2>${generalCorrect} von 10 richtig</h2><p>${generalCorrect>=8?'Stark! Du hast ein breites geografisches Wissen.':generalCorrect>=5?'Gute Grundlage – einige Themen kannst du noch vertiefen.':'Nutze die Erklärungen und starte eine neue Runde.'}</p><button class="primary-btn" id="restartGeneralQuiz">Neue 10 Fragen ↻</button></div>`;$('#restartGeneralQuiz').onclick=startGeneralQuiz;return;}
 const q=generalQuiz[generalIndex];let locked=false;
 root.innerHTML=`<div class="quiz-progress"><span>Frage ${generalIndex+1} von 10</span><span>${generalCorrect} richtig</span></div><div class="quiz-progress-track"><i style="width:${generalIndex*10}%"></i></div><span class="modal-tag">${esc(q.subject)}</span><h2>${esc(q.question)}</h2><p class="quiz-instruction">Wähle eine der vier Antworten.</p><div id="generalOptions">${q.options.map((o,i)=>`<button class="answer-option" data-general="${i}">${String.fromCharCode(65+i)}. ${esc(o.label)}</button>`).join('')}</div><div id="generalFeedback" class="feedback"></div><button class="primary-btn" id="nextGeneral" disabled>${generalIndex===9?'Ergebnis anzeigen':'Nächste Frage →'}</button>`;
 $$('#generalOptions .answer-option').forEach(b=>b.onclick=()=>{if(locked)return;locked=true;const n=Number(b.dataset.general),ok=q.options[n].correct;if(ok)generalCorrect++;state.answered++;if(ok)state.correct++;scheduleReview(q.id,ok);const day=todayKey();if(state.lastDay!==day){state.streak=state.lastDay===new Date(Date.now()-86400000).toISOString().slice(0,10)?state.streak+1:1;state.lastDay=day;}save();$$('#generalOptions .answer-option').forEach((x,i)=>{x.disabled=true;if(q.options[i].correct)x.classList.add('correct');else if(i===n)x.classList.add('wrong')});$('#generalFeedback').textContent=(ok?'Richtig! ':'Nicht ganz. ')+q.explain;$('#nextGeneral').disabled=false;});
 $('#nextGeneral').onclick=()=>{generalIndex++;renderGeneralQuestion();};
}


const DAILY_BANK=[
 {type:'single',tag:'Klimatologie · Transfer',q:'Eine Region in Indien erhält im Juli sehr viel Regen. Welche Erklärung passt am besten?',opts:['Feuchte Luft strömt vom Indischen Ozean landeinwärts und wird zum Aufsteigen gezwungen.','Die Erde ist im Juli besonders nah an der Sonne.','Der Wintermonsun transportiert trockene Luft vom Himalaya zum Meer.','Die Passatwinde verschwinden weltweit vollständig.'],correct:[0],why:'Der Sommermonsun führt feuchte Meeresluft nach Südasien. Relief kann die Luft zusätzlich zum Aufsteigen zwingen.'},
 {type:'multi',tag:'Stadtgeografie · Mehrfachauswahl',q:'Welche Maßnahmen können die sommerliche Überwärmung einer Stadt mindern? Wähle alle passenden Antworten.',opts:['Mehr Straßen und dunkle Parkplätze anlegen.','Bäume pflanzen und Schatten schaffen.','Flächen entsiegeln und Regenwasser versickern lassen.','Kaltluftschneisen und Frischluftzufuhr sichern.'],correct:[1,2,3],why:'Schatten, Verdunstung, Wasserspeicherung und Luftaustausch reduzieren die Wärmebelastung.'},
 {type:'sequence',tag:'Hydrologie · Prozessverständnis',q:'Welche Prozesskette beschreibt den Wasserkreislauf in der richtigen Reihenfolge?',opts:['Niederschlag → Verdunstung → Kondensation → Abfluss','Verdunstung → Kondensation → Niederschlag → Abfluss/Versickerung','Kondensation → Abfluss → Verdunstung → Niederschlag','Versickerung → Niederschlag → Kondensation → Verdunstung'],correct:[1],why:'Wasser verdunstet, kondensiert zu Wolken, fällt als Niederschlag und gelangt über Abfluss oder Versickerung zurück.'},
 {type:'truefalse',tag:'Geologie · Aussage prüfen',q:'Aussage: An einer Subduktionszone taucht eine Lithosphärenplatte unter eine andere. Dabei können Erdbeben und Vulkanismus auftreten.',opts:['Richtig','Falsch'],correct:[0],why:'Die Aussage ist richtig. Bei Subduktion taucht meist ozeanische Lithosphäre ab; Fluide können Schmelzbildung im Mantelkeil fördern.'},
 {type:'single',tag:'Bodengeografie · Fallanalyse',q:'Nach Starkregen stehen Straßen in einem dicht bebauten Quartier unter Wasser. Welche Ursache-Folge-Erklärung ist fachlich am schlüssigsten?',opts:['Versiegelung senkt die Versickerung und beschleunigt den Oberflächenabfluss.','Versiegelung erhöht die Bodenporen und speichert mehr Wasser.','Stadtbäume verhindern grundsätzlich jeden Abfluss.','Starkregen entsteht ausschließlich durch den Wärmeinseleffekt.'],correct:[0],why:'Versiegelte Oberflächen nehmen wenig Wasser auf. Dadurch fließt mehr Regen in kurzer Zeit oberirdisch ab.'},
 {type:'multi',tag:'Klimatologie · Zusammenhänge',q:'Welche Aussagen zu El Niño sind zutreffend? Wähle alle passenden Antworten.',opts:['Die Passatwinde schwächen sich häufig ab.','Warmes Oberflächenwasser verlagert sich im Pazifik ostwärts.','El Niño ist eine jährliche Erwärmung des Atlantiks.','Niederschlagsmuster können sich in weit entfernten Regionen verändern.'],correct:[0,1,3],why:'El Niño ist eine Phase von ENSO im tropischen Pazifik und verändert die gekoppelte Ozean-Atmosphäre-Zirkulation.'},
 {type:'single',tag:'Bevölkerungsgeografie · Modellkritik',q:'In einem Land sinkt die Sterberate deutlich, die Geburtenrate bleibt zunächst hoch. Welche Folge ist im Modell des demografischen Übergangs wahrscheinlich?',opts:['Die Bevölkerung wächst zunächst besonders stark.','Die Bevölkerung schrumpft sofort stark.','Die Lebenserwartung sinkt zwangsläufig.','Die Geburtenrate muss im selben Jahr auf null fallen.'],correct:[0],why:'Wenn die Sterberate früher sinkt als die Geburtenrate, vergrößert sich zunächst der Geburtenüberschuss.'},
 {type:'sequence',tag:'Geomorphologie · Prozesskette',q:'Welche Reihenfolge beschreibt die Entstehung einer Steilküste durch Brandung am ehesten?',opts:['Ablagerung → Hebung → Verwitterung → Meeresrückzug','Wellenangriff → Material wird gelöst → Abtransport → Kliff kann zurückweichen','Versickerung → Verdunstung → Kondensation → Kliffbildung','Subduktion → Vulkanismus → Sedimentation → Strandwall'],correct:[1],why:'Brandung trägt am Klifffuß Material ab; der Hang kann instabil werden und zurückweichen.'},
 {type:'truefalse',tag:'Trockengebiete · Aussage prüfen',q:'Aussage: Wüstenbildung bezeichnet ausschließlich die Ausbreitung von Sanddünen.',opts:['Richtig','Falsch'],correct:[1],why:'Wüstenbildung ist eine Degradation trockener Gebiete. Sie kann auch Weideland und Ackerflächen betreffen.'},
 {type:'multi',tag:'Migration · Faktoren erkennen',q:'Welche Beispiele sind typische Pull-Faktoren eines Zielortes? Wähle alle passenden Antworten.',opts:['Gute Ausbildungs- und Arbeitsmöglichkeiten.','Akute Verfolgung am Herkunftsort.','Vorhandene Familien- und soziale Netzwerke.','Bessere Sicherheitslage am Zielort.'],correct:[0,2,3],why:'Pull-Faktoren machen einen Zielort attraktiv. Verfolgung am Herkunftsort ist dagegen ein Push-Faktor.'},
 {type:'single',tag:'Tropen · räumliches Denken',q:'Warum ist die Artenvielfalt in tropischen Regenwäldern häufig besonders hoch?',opts:['Ganzjährig warme, feuchte Bedingungen und viele ökologische Nischen begünstigen Spezialisierung.','Weil es dort das ganze Jahr über friert.','Weil Nährstoffe ausschließlich in mächtigen Humusschichten gespeichert sind.','Weil es in tropischen Wäldern keine Konkurrenz zwischen Arten gibt.'],correct:[0],why:'Ganzjähriges Wachstum und komplexer Stockwerkbau schaffen viele Lebensräume. Ein großer Teil der Nährstoffe steckt in der Biomasse.'},
 {type:'single',tag:'Stadtgeografie · Bewertung',q:'Eine Stadt möchte bei Starkregen Überflutungen mindern und zugleich Hitze reduzieren. Welche Strategie verbindet beide Ziele am besten?',opts:['Schwammstadt: entsiegeln, begrünen, Wasser speichern und verzögert abgeben.','Weitere Flächen versiegeln und Regenwasser schneller ableiten.','Alle innerstädtischen Bäume entfernen.','Ausschließlich höhere Gebäude errichten.'],correct:[0],why:'Das Schwammstadtprinzip verbindet Regenwasserrückhalt, Versickerung und Verdunstungskühlung.'},
 {type:'truefalse',tag:'Klimatologie · Begriffe unterscheiden',q:'Aussage: Die Jahreszeiten entstehen hauptsächlich dadurch, dass die Erde im Sommer näher an der Sonne steht.',opts:['Richtig','Falsch'],correct:[1],why:'Entscheidend ist die Neigung der Erdachse. Sie verändert Sonnenstand und Tageslänge im Jahresverlauf.'}
];
// 29 fachlich kuratierte Themen werden in drei Aufgabenformaten abgefragt.
// Zusammen mit dem Grundpool stehen damit 100 Aufgabenvarianten bereit.
const EXTRA_TOPICS=[
['Klimatologie · ITC','Warum regnet es häufig in Äquatornähe?','Feuchtwarme Luft steigt in der innertropischen Konvergenzzone auf und kühlt ab.',['Kalte Kontinentalluft sinkt ganzjährig ab.','Die Erdrotation erzeugt unmittelbar Niederschlag.','Die Passate verhindern jede Konvektion.'],'Konvergenz feuchter Passatluft fördert Aufsteigen, Abkühlung und Kondensation.'],
['Klimatologie · Regenschatten','Ein Ort liegt im Lee eines hohen Gebirges. Was ist zu erwarten?','Die Luft sinkt ab, erwärmt sich trockenadiabatisch und die relative Feuchte sinkt.',['Die Luft kühlt weiter ab und regnet stärker aus.','Das Gebirge erzeugt dort einen Monsun.','Die Sonneneinstrahlung wird vollständig blockiert.'],'Im Lee entsteht häufig ein trockener Regenschatten.'],
['Klimatologie · Kontinentalität','Warum sind Temperaturschwankungen im Inneren großer Kontinente oft stärker?','Landflächen erwärmen und kühlen schneller als große Wassermassen.',['Kontinente erhalten grundsätzlich mehr Sonnenenergie.','Meeresströmungen verstärken die Tageslänge.','Die Erdachse ist dort stärker geneigt.'],'Wasser besitzt eine hohe Wärmekapazität und wirkt temperaturausgleichend.'],
['Klimatologie · Höhenstufen','Warum sinkt die Temperatur in der Troposphäre meist mit der Höhe?','Aufsteigende Luft dehnt sich bei geringerem Druck aus und kühlt ab.',['Die Entfernung zur Sonne nimmt stark zu.','Die Erdoberfläche reflektiert in der Höhe mehr Wärme.','Die Ozonschicht entzieht jeder Luftschicht Wärme.'],'Die Abnahme des Luftdrucks führt bei aufsteigender Luft zur Expansion und Abkühlung.'],
['Hydrologie · Einzugsgebiet','Was begrenzt das Einzugsgebiet eines Flusses?','Die Wasserscheide trennt benachbarte Entwässerungssysteme.',['Die Grenze zwischen Klima- und Vegetationszonen.','Die Küstenlinie des nächstgelegenen Meeres.','Die mittlere Jahrestemperatur.'],'Wasserscheiden verlaufen häufig entlang von Höhenrücken.'],
['Hydrologie · Hochwasser','Welche Veränderung erhöht in einem Einzugsgebiet häufig die Hochwasserspitze?','Bodenversiegelung und die Begradigung von Gewässern beschleunigen den Abfluss.',['Auenrenaturierung und Rückhalteflächen.','Wiedervernässung von Mooren.','Mehr durchlässige Böden.'],'Schnellerer Abfluss verkürzt die Laufzeit und kann Abflussspitzen erhöhen.'],
['Geomorphologie · Mäander','Warum wandert ein Mäander seitlich?','Außenkurven werden stärker erodiert, Innenkurven durch Sedimentation aufgebaut.',['Weil das Flussbett überall gleich stark erodiert.','Weil Grundwasser den Fluss nach Norden zieht.','Weil die Fließgeschwindigkeit in der Innenkurve am höchsten ist.'],'Unterschiedliche Fließgeschwindigkeiten erzeugen Prall- und Gleithänge.'],
['Geomorphologie · Gletscher','Welche Landschaftsform ist typisch für glaziale Erosion?','Ein U-förmiges Trogtal.',['Ein V-förmiges Kerbtal.','Ein Delta mit distributären Flussarmen.','Ein Atoll.'],'Gletscher verbreitern und vertiefen Täler zu Trogtälern.'],
['Bodengeografie · Laterit','Warum sind viele tropische Böden stark verwittert und nährstoffarm?','Hohe Temperaturen und Niederschläge fördern intensive chemische Verwitterung und Auswaschung.',['Weil dort keine biologische Aktivität stattfindet.','Weil Frostsprengung ganzjährig dominiert.','Weil Niederschläge grundsätzlich fehlen.'],'Starke Auswaschung verlagert lösliche Nährstoffe; viele Nährstoffe sind in der Biomasse gebunden.'],
['Bodengeografie · Humus','Welche Funktion hat Humus im Boden?','Er verbessert unter anderem Nährstoffspeicherung, Bodenstruktur und Wasserhaltevermögen.',['Er verhindert jede Versickerung.','Er besteht ausschließlich aus mineralischem Sand.','Er macht Bodenbildung unabhängig vom Klima.'],'Humus entsteht aus abgestorbener organischer Substanz und beeinflusst Bodenfruchtbarkeit.'],
['Ökologie · Sukzession','Was beschreibt ökologische Sukzession?','Die zeitliche Veränderung der Artenzusammensetzung eines Ökosystems.',['Die tägliche Wanderung von Tierarten.','Die Verlagerung tektonischer Platten.','Die jährliche Änderung des Sonnenstandes.'],'Sukzession beschreibt die Entwicklung von Lebensgemeinschaften über die Zeit.'],
['Ökologie · Nährstoffkreislauf','Warum können tropische Regenwälder trotz nährstoffarmer Böden produktiv sein?','Nährstoffe werden schnell aufgenommen und in der Biomasse gespeichert.',['Weil Nährstoffe dort nicht benötigt werden.','Weil tiefe Humusschichten alle Nährstoffe dauerhaft speichern.','Weil Verwitterung vollständig fehlt.'],'Schnelle Stoffkreisläufe und hohe Biomasseproduktion prägen viele tropische Regenwälder.'],
['Stadtgeografie · Segregation','Was bedeutet sozialräumliche Segregation?','Die räumliche Trennung sozialer Gruppen innerhalb einer Stadt.',['Die Verlagerung von Industrie ins Ausland.','Die Ausdehnung der Stadt in das Umland.','Die Mischung aller Einkommensgruppen in jedem Quartier.'],'Segregation beschreibt ungleiche räumliche Verteilung sozialer Gruppen.'],
['Stadtgeografie · Suburbanisierung','Welche Entwicklung kennzeichnet Suburbanisierung?','Bevölkerung und Funktionen verlagern sich aus der Kernstadt ins Umland.',['Die Rückkehr aller Bewohner in die Innenstadt.','Die Aufgabe sämtlicher Verkehrsachsen.','Die Umwandlung ländlicher Räume in Wüsten.'],'Suburbanisierung verändert Siedlungs- und Pendlerstrukturen im Stadt-Umland-Raum.'],
['Stadtgeografie · Gentrifizierung','Welche Folge kann Gentrifizierung für einkommensschwächere Haushalte haben?','Steigende Mieten können Verdrängungsdruck auslösen.',['Die Wohnkosten sinken automatisch.','Die Infrastruktur wird grundsätzlich abgebaut.','Die Bevölkerungsdichte fällt überall auf null.'],'Aufwertung und steigende Boden- und Mietpreise können Verdrängung bewirken.'],
['Bevölkerungsgeografie · Alterung','Welche räumliche Folge kann eine alternde Bevölkerung in ländlichen Räumen haben?','Ein steigender Bedarf an wohnortnaher Versorgung bei gleichzeitigem Fachkräftemangel.',['Ein automatischer Geburtenanstieg.','Eine vollständige Auflösung aller Dörfer innerhalb eines Jahres.','Eine gleichmäßige Verdichtung aller Siedlungen.'],'Demografischer Wandel verändert Nachfrage, Infrastruktur und Arbeitskräfteangebot.'],
['Bevölkerungsgeografie · Dichte','Warum ist Bevölkerungsdichte allein kein ausreichender Entwicklungsindikator?','Sie sagt wenig über Einkommen, Versorgung, Ungleichheit oder Lebensqualität aus.',['Sie misst ausschließlich die Geburtenrate.','Sie ist weltweit identisch definiert als Wohlstand.','Sie zeigt direkt die Wirtschaftsleistung pro Kopf.'],'Bevölkerungsdichte beschreibt Menschen pro Fläche, nicht automatisch deren Lebensbedingungen.'],
['Migration · Brain Drain','Was bezeichnet Brain Drain?','Die Abwanderung qualifizierter Arbeitskräfte aus einer Herkunftsregion.',['Die Rückkehr von Touristinnen und Touristen.','Die Zunahme saisonaler Niederschläge.','Die Verlagerung von Flussmündungen.'],'Brain Drain kann Herkunftsregionen wichtige Fachkräfte entziehen.'],
['Wirtschaftsgeografie · Globalisierung','Was begünstigt die räumliche Aufspaltung einer Wertschöpfungskette?','Unterschiedliche Standortkosten, Spezialisierung und globale Transport- und Kommunikationsnetze.',['Die vollständige Abschaffung des Welthandels.','Die Gleichheit aller Produktionskosten.','Die Unabhängigkeit von Infrastruktur.'],'Unternehmen verteilen Produktionsschritte häufig auf spezialisierte Standorte.'],
['Wirtschaftsgeografie · Cluster','Was ist ein regionaler Wirtschaftscluster?','Die räumliche Konzentration miteinander verbundener Unternehmen und Institutionen einer Branche.',['Eine isolierte Fabrik ohne Zulieferer.','Eine Ansammlung ausschließlich landwirtschaftlicher Böden.','Ein Gebiet ohne Verkehrsverbindungen.'],'Nähe kann Wissensaustausch, spezialisierte Arbeitsmärkte und Kooperation fördern.'],
['Wirtschaftsgeografie · Disparität','Was meint man mit regionalen Disparitäten?','Ungleichheiten zwischen Regionen etwa bei Einkommen, Infrastruktur und Beschäftigung.',['Die jahreszeitliche Verschiebung der ITC.','Die Veränderung von Küstenlinien.','Die Differenz zwischen Ebbe und Flut.'],'Disparitäten bezeichnen räumliche Unterschiede bei Lebens- und Wirtschaftsbedingungen.'],
['Entwicklung · HDI','Welche Dimensionen berücksichtigt der Human Development Index?','Lebenserwartung, Bildung und Einkommen.',['Nur die Wirtschaftsleistung eines Landes.','Ausschließlich die Bevölkerungsdichte.','Niederschlag, Temperatur und Relief.'],'Der HDI kombiniert Gesundheit, Bildung und einen Einkommensindikator.'],
['Entwicklung · informeller Sektor','Warum ist der informelle Sektor in vielen Städten des Globalen Südens bedeutend?','Er bietet Einkommen und Dienstleistungen, obwohl Tätigkeiten oft nicht formal registriert sind.',['Weil dort alle Arbeitsplätze staatlich garantiert sind.','Weil er ausschließlich aus multinationalen Konzernen besteht.','Weil er nur in ländlichen Räumen vorkommt.'],'Informelle Tätigkeiten sind wirtschaftlich relevant, aber oft schwach sozial abgesichert.'],
['Landwirtschaft · Intensivierung','Welche ökologische Folge kann eine intensive Bewässerung in Trockengebieten haben?','Bodenversalzung durch aufsteigendes und verdunstendes salzhaltiges Wasser.',['Eine dauerhafte Abkühlung des Bodens.','Die vollständige Verhinderung von Verdunstung.','Eine automatische Zunahme der Bodenfruchtbarkeit.'],'Bei starker Verdunstung können gelöste Salze im Oberboden zurückbleiben.'],
['Landwirtschaft · Plantage','Was kennzeichnet eine Plantagenwirtschaft?','Großflächige, meist exportorientierte Produktion eines oder weniger Agrarprodukte.',['Kleinparzellierte Subsistenzwirtschaft ohne Marktbezug.','Ausschließlich nomadische Viehhaltung.','Die vollständige Selbstversorgung einer Stadt.'],'Plantagen sind häufig in globale Agrar- und Handelsketten eingebunden.'],
['Naturgefahren · Risiko','Woraus setzt sich das Katastrophenrisiko vereinfacht zusammen?','Aus Gefährdung, Exposition und Vulnerabilität.',['Ausschließlich aus der Stärke eines Naturereignisses.','Aus Bevölkerungsdichte und Jahresmitteltemperatur allein.','Aus Niederschlag und Bodenfarbe.'],'Ein Naturereignis wird besonders folgenschwer, wenn Menschen und Werte exponiert und verwundbar sind.'],
['Klimawandel · Anpassung','Welche Maßnahme ist ein Beispiel für Klimaanpassung?','Hitzeschutzpläne, Begrünung und Hochwasservorsorge.',['Ausschließlich der Ausbau fossiler Energien.','Die Erhöhung der Treibhausgasemissionen.','Die Abschaffung von Frühwarnsystemen.'],'Anpassung reduziert Schäden durch bereits eintretende oder erwartete Klimafolgen.'],
['Klimawandel · Mitigation','Was ist Klimaschutz im Sinne von Mitigation?','Die Verringerung von Treibhausgasemissionen und die Stärkung von Senken.',['Der Bau höherer Deiche allein.','Die Verlagerung von Siedlungen aus Überschwemmungsgebieten allein.','Die Anpassung von Erntezeiten ohne Emissionsminderung.'],'Mitigation begrenzt den Klimawandel durch Emissionsminderung und Senken.'],
['Küstengeografie · Delta','Unter welcher Bedingung bildet sich ein Flussdelta besonders gut?','Wenn Sedimentablagerung an der Mündung stärker ist als der Abtransport durch Wellen und Gezeiten.',['Wenn der Fluss ausschließlich unterirdisch fließt.','Wenn keinerlei Sediment transportiert wird.','Wenn die Küste steil und felsig ist.'],'Deltas wachsen durch Ablagerung von Flusssedimenten an flachen Mündungen.']
];
const EXTRA_DAILY_BANK=EXTRA_TOPICS.flatMap((t,i)=>{
 const [tag,q,answer,wrong,why]=t;const opts=[answer,...wrong];
 return [
  {type:'single',tag,q,opts,correct:[0],why,reviewId:'topic-'+i},
  {type:'truefalse',tag,q:'Aussage prüfen: '+answer,opts:['Richtig','Falsch'],correct:[0],why,reviewId:'topic-'+i},
  {type:'single',tag,q:'Welche Erklärung passt zum Fall? '+q,opts:[answer,wrong[1],wrong[0],wrong[2]],correct:[0],why,reviewId:'topic-'+i}
 ];
});
DAILY_BANK.push(...EXTRA_DAILY_BANK);
let dailyQuestions=[],dailyIndex=0,dailyScore=0,dailyLocked=false,dailyAnswered=0;
function startDailyChallenge(reviewId=null){
 dailyQuestions=reviewId?shuffled(DAILY_BANK.filter(q=>q.reviewId===reviewId)).slice(0,3):shuffled(DAILY_BANK).slice(0,5);
 if(!dailyQuestions.length)dailyQuestions=shuffled(DAILY_BANK).slice(0,5);
 dailyIndex=0;dailyScore=0;dailyAnswered=0;
 renderDailyQuestion();
 openModal(`<div id="dailyChallenge"></div>`);
 renderDailyQuestion();
}
function renderDailyQuestion(){
 const root=$('#dailyChallenge');if(!root)return;
 if(dailyIndex>=dailyQuestions.length){
  const pct=Math.round(dailyScore/dailyQuestions.length*100);
  root.innerHTML=`<div class="daily-finish"><span class="eyebrow">TAGESCHALLENGE ABGESCHLOSSEN</span><h2>${dailyScore} von ${dailyQuestions.length} richtig</h2><div class="daily-score-ring">${pct}%</div><p>${pct>=80?'Sehr stark – du kannst Zusammenhänge sicher anwenden.':pct>=60?'Gute Arbeit. Schau dir die Erklärungen zu den Fehlern noch einmal an.':'Heute war anspruchsvoll. Genau dafür ist das Training da – morgen geht es weiter.'}</p><button class="primary-btn" id="dailyAgain">Neue Runde starten ↻</button></div>`;
  $('#dailyAgain').onclick=()=>{startDailyChallenge()};return;
 }
 const q=dailyQuestions[dailyIndex];dailyLocked=false;
 const multi=q.type==='multi';
 const labels=q.type==='truefalse'?['A','B']:['A','B','C','D'];
 const opts=shuffled(q.opts.map((label,i)=>({label,correct:q.correct.includes(i)})));
 dailyQuestions[dailyIndex]={...q,displayOpts:opts};
 const instruction=multi?'Mehrere Antworten sind richtig.':q.type==='sequence'?'Wähle die fachlich richtige Prozesskette.':q.type==='truefalse'?'Beurteile die Aussage.':'Wähle die beste Antwort.';
 root.innerHTML=`<div class="daily-head"><span class="eyebrow">DEIN TÄGLICHES GEOGRAFIE-TRAINING</span><div class="daily-progress-label"><span>Aufgabe ${dailyIndex+1} von ${dailyQuestions.length}</span><span>${dailyScore} richtig</span></div><div class="quiz-progress-track"><i style="width:${dailyIndex/dailyQuestions.length*100}%"></i></div><span class="modal-tag">${esc(q.tag)}</span><h2>${esc(q.q)}</h2><p class="quiz-instruction">${instruction}</p><div id="dailyOptions" class="${multi?'multi-options':''}">${opts.map((o,i)=>`<button class="answer-option" data-daily="${i}">${labels[i]}. ${esc(o.label)}</button>`).join('')}</div><div id="dailyFeedback" class="feedback"></div><div class="daily-actions">${multi?'<button class="secondary-btn" id="checkDaily">Antwort prüfen</button>':''}<button class="primary-btn" id="nextDaily" ${multi?'disabled':''}>${dailyIndex===dailyQuestions.length-1?'Ergebnis':'Weiter →'}</button></div>`;
 const selected=new Set();
 $$('#dailyOptions .answer-option').forEach(b=>b.onclick=()=>{
  if(dailyLocked)return;
  const i=Number(b.dataset.daily);
  if(multi){if(selected.has(i)){selected.delete(i);b.classList.remove('selected')}else{selected.add(i);b.classList.add('selected')}} 
  else evaluateDaily([i],q,opts);
 });
 if(multi)$('#checkDaily').onclick=()=>{if(selected.size)evaluateDaily([...selected],q,opts)};
 function evaluateDaily(chosen,question,display){
  if(dailyLocked)return;dailyLocked=true;
  const expected=display.map((o,i)=>o.correct?i:-1).filter(i=>i>=0);
  const ok=chosen.length===expected.length&&chosen.every(i=>expected.includes(i));
  if(ok)dailyScore++;
  dailyAnswered++;state.answered++;if(ok)state.correct++;scheduleReview(question.reviewId||('daily-'+question.tag),ok,question.q);
  const day=todayKey();if(state.lastDay!==day){state.streak=state.lastDay===new Date(Date.now()-86400000).toISOString().slice(0,10)?state.streak+1:1;state.lastDay=day;}save();
  $$('#dailyOptions .answer-option').forEach((x,i)=>{x.disabled=true;if(display[i].correct)x.classList.add('correct');else if(chosen.includes(i))x.classList.add('wrong')});
  $('#dailyFeedback').textContent=(ok?'Richtig! ':'Noch nicht ganz. ')+question.why;
  const n=$('#nextDaily');if(n)n.disabled=false;
 }
 $('#nextDaily').onclick=()=>{if(!dailyLocked)return;dailyIndex++;renderDailyQuestion()};
}

const ATLAS={
 world:{title:'Die Erde als System',tag:'WELTWEITER ÜBERBLICK',bbox:'-180,-60,180,80',text:'Vergleiche Kontinente, Ozeane und ihre Lage auf der Erde.',task:'Nenne zwei große Naturräume und beschreibe ihre Lage mithilfe der Karte.'},
 climate:{title:'Klimaräume der Erde',tag:'KLIMATOLOGIE',bbox:'-180,-50,180,75',text:'Breitenlage, Höhenlage, Meeresnähe und Windsysteme prägen die Klimaverteilung. Die Karte dient zur Orientierung; sie zeigt keine Klimadaten.',task:'Erkläre, warum die Tropen im Jahresmittel meist wärmer sind als die Polarregionen.'},
 population:{title:'Bevölkerung und Siedlung',tag:'BEVÖLKERUNGSGEOGRAFIE',bbox:'-180,-50,180,75',text:'Bevölkerungsverteilung ist räumlich sehr ungleich. Küstenräume, Flusstäler und wirtschaftliche Zentren sind häufig dicht besiedelt.',task:'Warum sind manche Küstenräume dicht besiedelt, während große Binnenräume dünn besiedelt bleiben?'},
 tectonics:{title:'Plattentektonik',tag:'GEODYNAMIK',bbox:'-180,-60,180,80',text:'Plattengrenzen verlaufen unter anderem entlang mittelozeanischer Rücken, Tiefseegräben und großer Störungssysteme.',task:'Suche gedanklich den Pazifischen Feuerring. Warum treten dort besonders häufig Erdbeben und Vulkane auf?'},
 rainforest:{title:'Tropische Regenwälder',tag:'VEGETATIONSZONEN',bbox:'-85,-20,150,20',text:'Große Regenwaldgebiete liegen unter anderem im Amazonasbecken, im Kongobecken und in Südostasien.',task:'Vergleiche die Lage der großen Regenwaldgebiete und formuliere einen Zusammenhang zur innertropischen Konvergenzzone.'},
 desert:{title:'Trockengebiete',tag:'KLIMATOLOGIE',bbox:'-20,-35,140,40',text:'Große Trockengebiete finden sich unter anderem in den Subtropen, im Inneren großer Kontinente und im Regenschatten von Gebirgen.',task:'Erkläre zwei unterschiedliche Ursachen für die Entstehung von Trockengebieten.'}
};

let atlasMapInstance=null, atlasOverlay=null, atlasCurrent='world';
const atlasLayers={
 climate:{label:'Klimagürtel (stark vereinfacht)',color:'#e49b43',legend:'Warme Tropen · subtropische Trockengürtel · gemäßigte Breiten · Polarregionen',bounds:[[-55,-180],[80,180]],features:[
  {type:'rect',bounds:[[-23.5,-180],[23.5,180]],color:'#e9a23b',name:'Tropen',desc:'Ganzjährig hoher Sonnenstand. Die Niederschläge unterscheiden sich regional stark.'},
  {type:'rect',bounds:[[23.5,-180],[35,180]],color:'#d7b34b',name:'Subtropen',desc:'Übergangsraum mit unterschiedlichen Klimaten; viele große subtropische Trockengebiete liegen in diesem Gürtel.'},
  {type:'rect',bounds:[[-35,-180],[-23.5,180]],color:'#d7b34b',name:'Subtropen der Südhalbkugel',desc:'Subtropische Übergangszone der Südhalbkugel.'},
  {type:'rect',bounds:[[35,-180],[60,180]],color:'#6ba7c9',name:'Gemäßigte Breiten',desc:'Ausgeprägte Jahreszeiten in vielen Regionen; Westwindzone prägt große Teile.'},
  {type:'rect',bounds:[[-60,-180],[-35,180]],color:'#6ba7c9',name:'Gemäßigte Breiten der Südhalbkugel',desc:'Gemäßigte Breiten mit starkem Einfluss der Ozeane.'},
  {type:'rect',bounds:[[60,-180],[85,180]],color:'#8bafd0',name:'Subpolare und polare Breiten',desc:'Niedriger Sonnenstand und lange kalte Jahreszeiten.'},
  {type:'rect',bounds:[[-85,-180],[-60,180]],color:'#8bafd0',name:'Subpolare und polare Breiten der Südhalbkugel',desc:'Kalte bis polare Klimabedingungen.'}
 ]},
 population:{label:'Ausgewählte Verdichtungsräume (schematisch)',color:'#b74f54',legend:'Kreise markieren ausgewählte globale Verdichtungsräume; Größe nur qualitativ, keine aktuellen Einwohnerzahlen.',bounds:[[-45,-180],[75,180]],features:[
  ...[['Tokio / Ostjapan',35.7,139.7],['Nordchinesische Ebene',35.5,116.5],['Indo-Ganges-Ebene',26,82],['Bangladesch',23.7,90.4],['Java',-7.3,110.4],['Nildelta',30.8,31.2],['Golf von Guinea',6.5,3.4],['Mitteleuropa',50,10],['Südostengland',51.5,-0.1],['US-Nordostküste',40.7,-74],['Kalifornische Küste',34,-118.2],['Südostbrasilien',-23.5,-46.6],['Mexiko-Stadt',19.4,-99.1],['Lagos',6.5,3.4],['Kairo',30,31.2]].map(x=>({type:'circle',name:x[0],lat:x[1],lng:x[2],desc:'Ausgewählter Verdichtungsraum. Die Darstellung ist qualitativ und nicht maßstabsgetreu.'}))
 ]},
 tectonics:{label:'Plattengrenzen und aktive Zonen (schematisch)',color:'#d45b45',legend:'Vereinfachte Linien wichtiger Plattengrenzen und tektonischer Zonen – keine amtliche geologische Datengrundlage.',bounds:[[-60,-180],[80,180]],features:[
  {type:'line',name:'Anden / Nazca-Südamerika',coords:[[-55,-70],[-40,-73],[-20,-70],[0,-78],[15,-75]]},
  {type:'line',name:'Mittelamerikanischer Bogen',coords:[[8,-82],[15,-90],[20,-105]]},
  {type:'line',name:'Aleuten – Alaska',coords:[[52,170],[55,-175],[58,-160],[60,-145]]},
  {type:'line',name:'Japan – Kurilen',coords:[[30,130],[40,140],[45,150],[50,155]]},
  {type:'line',name:'Sunda-Bogen',coords:[[5,95],[-5,105],[-10,120],[-8,130]]},
  {type:'line',name:'Tonga-Kermadec',coords:[[-10,175],[-25,-178],[-40,-175]]},
  {type:'line',name:'Himalaya',coords:[[28,70],[30,80],[28,90],[27,100]]},
  {type:'line',name:'Mittelatlantischer Rücken (ungefähre Lage)',coords:[[65,-25],[45,-30],[20,-45],[0,-25],[-25,-15],[-55,-10]]},
  {type:'line',name:'Ostafrikanischer Graben',coords:[[12,35],[0,36],[-10,35],[-20,30]]},
  {type:'line',name:'Alpiner Faltengebirgsgürtel',coords:[[36,-5],[44,10],[47,20],[40,35]]}
 ]},
 rainforest:{label:'Tropische Regenwaldgebiete (vereinfacht)',color:'#26845a',legend:'Große Regenwaldregionen als grobe Flächenumrisse, keine exakten Vegetationsgrenzen.',bounds:[[-25,-90],[25,160]],features:[
  {type:'poly',name:'Amazonasbecken',coords:[[-12,-75],[-5,-80],[5,-75],[8,-65],[2,-50],[-8,-48],[-15,-60]]},
  {type:'poly',name:'Kongobecken',coords:[[-6,12],[5,10],[5,28],[-7,30],[-5,20]]},
  {type:'poly',name:'Südostasien / Sundaland',coords:[[-5,95],[8,96],[15,110],[8,125],[-5,118],[-8,105]]},
  {type:'poly',name:'Neuguinea',coords:[[-10,130],[-2,132],[-2,145],[-9,150]]}
 ]},
 desert:{label:'Große Trockengebiete (vereinfacht)',color:'#c58b3e',legend:'Ausgewählte Wüsten und Trockengebiete; Übergangszonen sind stark vereinfacht.',bounds:[[-40,-25],[50,160]],features:[
  {type:'poly',name:'Sahara',coords:[[15,-17],[30,-15],[34,10],[30,35],[18,40],[14,20]]},
  {type:'poly',name:'Arabische Wüste',coords:[[15,40],[30,42],[32,55],[20,58],[14,50]]},
  {type:'poly',name:'Gobi',coords:[[38,88],[45,90],[48,110],[40,115],[36,100]]},
  {type:'poly',name:'Taklamakan',coords:[[36,75],[42,78],[42,88],[37,88]]},
  {type:'poly',name:'Kalahari / Namib',coords:[[-30,12],[-17,12],[-18,28],[-28,27]]},
  {type:'poly',name:'Australische Trockengebiete',coords:[[-32,118],[-18,120],[-18,140],[-30,145],[-35,130]]},
  {type:'poly',name:'Atacama',coords:[[-30,-72],[-18,-71],[-18,-68],[-28,-68]]},
  {type:'poly',name:'Sonora / Mojave',coords:[[28,-118],[36,-118],[37,-108],[30,-105]]}
 ]}
};
function ensureAtlasMap(){
 if(atlasMapInstance||!window.L)return;
 atlasMapInstance=L.map('atlasMap',{scrollWheelZoom:false,worldCopyJump:true}).setView([18,0],2);
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap-Mitwirkende',maxZoom:18}).addTo(atlasMapInstance);
 atlasOverlay=L.layerGroup().addTo(atlasMapInstance);
}
function drawAtlasLayer(key){
 if(!atlasMapInstance)return;
 atlasOverlay.clearLayers();
 const layer=atlasLayers[key]; if(!layer)return;
 layer.features.forEach(f=>{
  let obj,html=`<strong>${f.name}</strong><br>${f.desc||'Schematische geografische Orientierung.'}`;
  if(f.type==='rect')obj=L.rectangle(f.bounds,{color:layer.color,weight:1,fillColor:f.color,fillOpacity:.18,dashArray:'4 4'});
  if(f.type==='circle')obj=L.circleMarker([f.lat,f.lng],{radius:8,color:layer.color,fillColor:layer.color,fillOpacity:.65,weight:1});
  if(f.type==='line')obj=L.polyline(f.coords,{color:layer.color,weight:4,opacity:.85});
  if(f.type==='poly')obj=L.polygon(f.coords,{color:layer.color,weight:1.5,fillColor:layer.color,fillOpacity:.28});
  if(obj){obj.bindPopup(html);obj.addTo(atlasOverlay);}
 });
 $('#atlasLegend').textContent=layer.legend;
}
function renderAtlas(key='world'){
 const d=ATLAS[key];if(!d)return;atlasCurrent=key;
 $('#atlasInfo').innerHTML=`<span class="eyebrow">${d.tag}</span><h2>${d.title}</h2><p>${d.text}</p><p><strong>Arbeitsauftrag:</strong> ${d.task}</p>`;
 $$('#atlasFilters [data-atlas]').forEach(b=>b.classList.toggle('active',b.dataset.atlas===key));
 ensureAtlasMap();
 if(atlasMapInstance){
  const [w,s,e,n]=d.bbox.split(',').map(Number);
  atlasMapInstance.fitBounds([[s,w],[n,e]],{padding:[12,12],maxZoom:3});
  drawAtlasLayer(key);
  setTimeout(()=>atlasMapInstance.invalidateSize(),120);
 }else{
  $('#atlasLegend').textContent='Die interaktive Karte benötigt eine Internetverbindung. Die thematischen Erklärungen bleiben verfügbar.';
 }
}
$('#atlasReset').addEventListener('click',()=>renderAtlas(atlasCurrent));
$('#atlasFilters').addEventListener('click',e=>{const b=e.target.closest('[data-atlas]');if(b)renderAtlas(b.dataset.atlas)});
function renderStats(){$('#statAnswered').textContent=state.answered;$('#statLearned').textContent=state.learned.length;$('#statAccuracy').textContent=state.answered?Math.round(state.correct/state.answered*100)+'%':'–';$('#streakCount').textContent=state.streak||0}
function renderKnowledge(){const pct=DATA.lessons.length?Math.round(state.learned.length/DATA.lessons.length*100):0;$('#knowledgePercent').textContent=pct+'%';$('#ringValue').textContent=pct+'%';$('#progressRing').style.setProperty('--progress',(pct*3.6)+'deg');$('#kAnswered').textContent=state.answered;$('#kCorrect').textContent=state.correct;$('#kTopics').textContent=state.learned.length;$('#topicProgress').innerHTML=DATA.lessons.filter(l=>state.learned.includes(l.id)).map(l=>`<div class="progress-row"><div class="progress-row-head"><span>${l.emoji} ${l.title}</span><span>${state.scores[l.id]?'Quiz richtig':'Gelernt'}</span></div><div class="bar"><span style="width:${state.scores[l.id]?100:35}%"></span></div></div>`).join('')||'<div class="empty-state">Noch keine Themen bearbeitet. Starte mit einem Lernmodul!</div>';const due=Object.entries(state.reviews).filter(([id,r])=>r.due<=todayKey()).sort((a,b)=>a[1].due.localeCompare(b[1].due));$('#reviewQueue').innerHTML=due.length?due.slice(0,12).map(([id])=>{const l=lessonBy(id),t=termBy(id);return `<button class="review-card" data-review="${esc(id)}"><strong>${l?l.title:(t?t.name:(state.reviews[id].label||'Tagesaufgabe'))}</strong><small>${l?'Lernmodul':(t?'Fachbegriff':'Aufgabenbereich')} · Wiederholung fällig</small></button>`}).join(''):'<div class="empty-state">Alles erledigt! Nach deinen nächsten Antworten erscheinen hier gezielte Wiederholungen.</div>';$$('#reviewQueue [data-review]').forEach(b=>b.onclick=()=>{const id=b.dataset.review;if(lessonBy(id))openLesson(id);else if(termBy(id))openTerm(id);else startDailyChallenge(id)});const fav=state.favorites.map(lessonBy).filter(Boolean);$('#favoriteList').innerHTML=fav.map(topicCard).join('')||'<div class="empty-state">Hier erscheinen deine gemerkten Themen.</div>';bindTopicCards($('#favoriteList'))}
$('#startGeneral').onclick=()=>startGeneralQuiz();
$('#resetProgress').onclick=()=>{if(confirm('Möchtest du deinen Lernfortschritt und deine Favoriten wirklich zurücksetzen?')){state=fresh();save();renderKnowledge()}};
$('#startDaily').onclick=()=>startDailyChallenge();
$('#themeToggle').onclick=()=>{document.body.classList.toggle('dark');localStorage.setItem('geo5-dark',document.body.classList.contains('dark'))};
if(localStorage.getItem('geo5-dark')==='true')document.body.classList.add('dark');
if('serviceWorker'in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
renderToday();renderExplore();renderGlossary();renderStats();
})();