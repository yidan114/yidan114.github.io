const $=s=>document.querySelector(s), grid=$('#grid'), dlg=$('#screen'), video=$('video');
let zh=false, cat=0, track,active='', origin='';
const labels=[['All','Art & culture','Film & TV','Music','Documentary'],['全部','艺术与文化','影视','音乐','纪录片']];
const tr=(en,cn)=>zh?cn:en;
const title=f=>f[zh?4:3];
const copy=[...document.querySelectorAll('[data-cn]')].map(e=>[e,e.innerHTML]);
function render(){
 document.documentElement.lang=tr('en','zh');
 for(const [e,html] of copy)e.innerHTML=zh?e.dataset.cn:html;
 $('#language').textContent=tr('中文','EN');
 $('#filters').innerHTML=labels[+zh].map((l,i)=>'<button aria-pressed="'+(cat===i)+'">'+l+'</button>').join('');
 grid.innerHTML=films.filter(f=>f[0]!=='opening'&&(cat||!['shane','arrival'].includes(f[0]))).filter(f=>!cat||f[1]===cat).map(f=>'<a class="card" href="#film-'+f[0]+'"><span class="still"><img src="media/'+f[0]+'.jpg" loading="lazy" alt=""><span class="play" aria-hidden="true">▶</span></span><span class="meta">'+labels[+zh][f[1]]+'<span>'+(f[0]==='columbia'?tr('Full film','完整影片'):tr('Excerpt','节选'))+' · '+f[2]+'</span></span><h3>'+title(f)+'</h3></a>').join('');
}
$('#filters').onclick=e=>{if(e.target.tagName==='BUTTON'){cat=[...e.currentTarget.children].indexOf(e.target);render();$('#filters').children[cat].focus()}};
$('#language').onclick=()=>{zh=!zh;render()};
function route(){
 const note=[...document.querySelectorAll('.journal details')].find(e=>'#'+e.id===location.hash);
 if(note && !note.open){note.open=true;note.scrollIntoView()}

 const i=films.findIndex(f=>location.hash==='#film-'+f[0]);
 if(i<0){origin=location.hash;active='';if(dlg.open)dlg.close();video.pause();video.removeAttribute('src');video.load();document.title='Yidan Kong — Film Essays & Exhibition Proposals';return}
 const f=films[i],n=f[0],next=films[n==='opening'?2:(i+1)%(films.length-1)],excerpt=n!=='columbia';
 const alt=$('#alternate');
 alt.hidden=!['opening','arrival'].includes(n);
 alt.textContent=n==='arrival'?tr('Watch the opening · 00:46','观看开篇 · 00:46'):tr('Watch the embrace · 00:22','观看拥抱片段 · 00:22');
 alt.onclick=()=>location.replace(n==='arrival'?'#film-opening':'#film-arrival');
 if(active===n)return;
 active=n;
 $('#share').hidden=location.protocol==='file:';
 $('#share').textContent=tr('Copy film link ↗','复制影片链接 ↗');
 $('#share').onclick=async()=>{
   const url=location.href;
   try{await navigator.clipboard.writeText(url);if(active===n)$('#share').textContent=tr('Link copied ✓','链接已复制 ✓')}
   catch{window.prompt(tr('Copy this link','复制下方链接'),url)}
 };
 video.setAttribute('aria-label',title(f));
 $('#title').textContent=title(f);
 document.title=title(f)+' — Yidan Kong';
 $('#kind').textContent=tr(excerpt?'Excerpt':'Full film',excerpt?'节选':'完整影片')+' · '+f[2]+' · '+tr('Mandarin / EN subs','中文原声 / 英文字幕');
 $('#desc').textContent=f[zh?6:5];
 $('#role').textContent=tr('My role · '+(excerpt?'Research, writing, narration & editing':'Filming, writing, narration & editing'),excerpt?'负责调研、文案、配音与剪辑':'负责拍摄、文案、配音与剪辑');
 $('#credits').hidden=excerpt;
 $('#next').textContent=tr('Next · ','下一部 · ')+title(next)+' →';
 $('#next').onclick=()=>location.replace('#film-'+next[0]);
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
 loadFilm(n==='arrival'?'embrace':n==='opening'?'arrival':n);video.poster='media/'+(n==='opening'?'arrival':n)+'.jpg';
 if(track){track.mode='hidden';for(const c of Array.from(track.cues||[]))track.removeCue(c);track.mode='disabled'}
 if(subs[n]){
 if(!track)track=video.addTextTrack('subtitles','English','en');
 track.mode='showing';
 for(const [a,b,t] of subs[n]){const c=new VTTCue(a,b,t);if(n==='arrival')c.line=1;if(n==='shane')c.line=-5;track.addCue(c)}
 }
 if(video.getAttribute('src'))video.play().catch(()=>{});
}
function closeFilm(){history.replaceState(null,'',location.pathname+location.search+origin);route()}
dlg.oncancel=e=>{e.preventDefault();closeFilm()};$('#close').onclick=closeFilm;
dlg.onclick=e=>{if(e.target===dlg)closeFilm()};
window.addEventListener('hashchange',route);render();route();
