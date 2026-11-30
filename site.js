const names={yazgi:'Yazgı kadın ↔ Yazgı erkek','ema-kadin':'EMA ↔ Yazgı kadın','ema-erkek':'EMA ↔ Yazgı erkek',ema:'EMA ↔ EMA'};
const q=s=>document.querySelector(s);
const fmt=(n,d=0)=>n.toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
const data=await (await fetch('./olcum.json')).json();
const player=q('audio');let selection=null;
for(const line of data.text){const li=document.createElement('li');li.textContent=line;q('#lines').append(li)}
const max=Math.max(...data.results.map(r=>r.switch_ms));
for(const [key,name] of Object.entries(names)){
 const runs=data.results.filter(r=>r.key===key).sort((a,b)=>a.gpus-b.gpus),chart=document.createElement('div');chart.className='pair';chart.innerHTML='<label>'+name+'</label><div>'+runs.map(r=>'<div class="bar" title="'+r.gpus+' kart · '+r.switch_ms+' ms"><i style="width:'+r.switch_ms/max*79+'%"></i><span class="num">'+r.switch_ms+'</span></div>').join('')+'</div>';q('#chart').append(chart);
 for(const r of runs){
  const tr=document.createElement('tr');tr.innerHTML='<td>'+name+'</td><td>'+r.gpus+' ×</td><td>'+fmt(r.first_ms)+' ms</td><td>'+r.switch_ms+' ms</td><td>'+fmt(r.rtf,3)+'</td><td><button type="button" aria-pressed="false">Dinle</button></td>';
  const button=tr.querySelector('button');button.setAttribute('aria-label',name+', '+r.gpus+' kart, dinle');button.onclick=async()=>{
   if(selection===r&&!player.paused){player.pause();return}
   if(selection!==r){player.pause();player.src='./audio/'+r.audio;selection=r}
   q('#player').hidden=false;q('#trackname').textContent=name+' · '+r.gpus+' × RTX 3090';try{await player.play()}catch{q('#speaking').textContent='Oynatmak için ses denetimini kullan.'}
  };tr.dataset.id=r.audio;q('#rows').append(tr);
 }
}
function state(){for(const tr of q('#rows').children){const on=selection?.audio===tr.dataset.id&&!player.paused;tr.querySelector('button').setAttribute('aria-pressed',String(on));tr.querySelector('button').textContent=on?'Duraklat':'Dinle'}}
player.onplay=state;player.onpause=state;player.onended=state;player.ontimeupdate=()=>{const i=selection?.markers.findIndex(m=>player.currentTime>=m.start&&player.currentTime<m.end);q('#speaking').textContent=i>=0?data.text[i]:' '};
