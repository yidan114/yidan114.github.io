// On GitHub Pages the full film is stored in five lossless parts.
// Local previews use the original MP4 file directly.
let filmURL, pendingFilm;
function loadFilm(name) {
  const note=document.querySelector('#loading');
  note.hidden=true;
  if(name!=='columbia'||location.protocol==='file:'){
    video.src='media/'+name+'.mp4';
    return;
  }
  if(filmURL){video.src=filmURL;return}
  video.pause(); video.removeAttribute('src');video.load();
  note.hidden=false;
  note.textContent=tr('Loading film…','正在载入影片…');
  if(!pendingFilm){
    let done=0;
    pendingFilm=Promise.all(Array.from('abcde',async (letter,i)=>{
      const r=await fetch('media/columbia.part'+letter);
      if(!r.ok)throw Error('Download failed');
      const data=await r.arrayBuffer();
      if(data.byteLength!==(i===4?4452081:4800000))throw Error('Incomplete video');
      done++;
      if(active==='columbia')note.textContent=tr('Loading film ','正在载入影片 ')+done+'/5';
      return data;
    })).then(parts=>filmURL=URL.createObjectURL(new Blob(parts,{type:'video/mp4'})));
  }
  pendingFilm.then(url=>{
    if(active!=='columbia')return;
    note.hidden=true;
    video.src=url;
    video.play().catch(()=>{});
  }).catch(()=>{
    pendingFilm=null;
    if(active!=='columbia')return;
    note.textContent=tr('Could not load the film. Tap to retry.','载入失败，点此重试');
    note.onclick=()=>loadFilm(name);
  });
}
