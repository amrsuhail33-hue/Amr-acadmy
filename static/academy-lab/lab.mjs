import physics from './physics.mjs';
import chemistry from './chemistry.mjs';
import natural from './natural.mjs';
import engineering from './engineering.mjs';
import {count,number,reading,getTask,vlsEqual} from './protocols.mjs';

const models=[...physics,...chemistry,...engineering,...natural], byId=new Map(models.map(m=>[m.id,m]));
const el=id=>document.getElementById(id);
const txt=(id,value)=>{el(id).textContent=value};
const write=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
const read=key=>{try{return localStorage.getItem(key)}catch{return null}};
if(read('theme')==='dark')document.documentElement.dataset.theme='dark';
let finished;
try{const records=JSON.parse(read('amr-discovery-v1')||'[]');finished=new Set(records.filter(k=>typeof k==='string'&&byId.has(k.split(':')[0])&&/:[0-9]$/.test(k)))}catch{finished=new Set()}
const escape=value=>String(value).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const attr=escape;
const arabic=s=>String(s).normalize('NFKC').replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase().trim();
const branches=[...new Set(models.map(m=>m.branch))], pageSize=12;
let branch='', page=0, model, missionIndex, task, values, baseline, saved;
function updateProgress(){txt('progress',number(finished.size)+' / '+number(models.length*count)+' تجربة مكتملة')}
function drawBranches(){
  el('branches').innerHTML=['',...branches].map(b=>'<button type="button" data-branch="'+attr(b)+'" aria-pressed="'+(b===branch)+'">'+escape(b||'كل الفروع')+'</button>').join('');
}
function catalog(){
  const query=arabic(el('search').value).split(/\s+/).filter(Boolean);
  const list=models.filter(m=>(!branch||m.branch===branch)&&query.every(s=>arabic([m.title,m.branch,m.topic,m.goal,m.id].join(' ')).includes(s)));
  const pages=Math.ceil(list.length/pageSize);
  page=Math.max(0,Math.min(page,pages-1));
  txt('results',number(list.length)+' نموذج · '+number(list.length*count)+' تجربة');
  el('model-grid').innerHTML=list.slice(page*pageSize,(page+1)*pageSize).map(m=>'<a class="card" href="#'+attr(m.id)+'"><span class="badge">'+escape(m.branch+' · '+m.topic)+'</span><h3>'+escape(m.title)+'</h3><p>'+escape(m.goal)+'</p><span class="card-cta">افتح النموذج · '+number(count)+' تجارب ←</span></a>').join('')||'<p>ما لقينا نموذجًا مطابقًا. جرّب كلمة أقصر أو غيّر الفرع.</p>';
  el('pagination').hidden=pages<=1;
  el('pagination').innerHTML='<button data-page="-1" '+(page?'':'disabled')+'>السابق</button><span>'+number(page+1)+' / '+number(pages)+'</span><button data-page="1" '+(page+1<pages?'':'disabled')+'>التالي</button>';
  updateProgress();
}
function selectOptions(){
  el('missions').innerHTML=Array.from({length:count},(_,i)=>'<option '+(i===missionIndex?'selected ':'')+'value="'+i+'">'+(finished.has(model.id+':'+i)?'✓ ':'')+number(i+1)+'. '+escape(getTask(model,i).title)+'</option>').join('');
}
function openMission(index){
  missionIndex=index;
  task=getTask(model,index);
  values=[...task.start];baseline=null;saved=[];
  selectOptions();
  txt('mode',task.label);txt('mission-title',task.title);
  txt('mission-description',task.instruction);txt('prediction',task.predict);
  txt('answer',task.answer+' '+task.why);
  el('answer').hidden=true;el('reveal').setAttribute('aria-expanded','false');txt('reveal','أظهر التفسير');
  txt('save-a',task.mode>=3?'سجّل قراءة':'سجّل القراءة A');
  el('controls').innerHTML=model.vars.map((v,i)=>'<div class="control"><div class="control-top"><label for="slider-'+i+'">'+escape(v[0])+'</label><output dir="ltr" id="value-'+i+'" for="slider-'+i+'"></output></div><input id="slider-'+i+'" data-slider="'+i+'" type="range" min="'+v[2]+'" max="'+v[3]+'" step="'+v[4]+'" value="'+values[i]+'"></div>').join('');
  renderRun();
}
function route(){
  const key=location.hash.slice(1), selected=byId.get(key);
  if(!selected){model=undefined;el('library').hidden=false;el('experiment').hidden=true;catalog();return;}
  model=selected;
  el('library').hidden=true;el('experiment').hidden=false;
  txt('crumb',model.branch+' / '+model.topic);
  txt('experiment-title',model.title);txt('goal',model.goal);txt('setup',model.setup);txt('out-label',model.output[0]);
  const next=Array.from({length:count},(_,i)=>i).find(i=>!finished.has(model.id+':'+i));
  openMission(next??0);
  window.scrollTo(0,0);el('experiment-title').focus({preventScroll:true});
}
function drawPlot(){
  const axis=task.axis,v=model.vars[axis],fixed=values[1-axis],lo=v[2],hi=v[3];
  const pts=Array.from({length:41},(_,i)=>{
    const x=lo+(hi-lo)*i/40,y=axis?model.calc(fixed,x):model.calc(x,fixed);return [x,y];
  }).filter(([,y])=>Number.isFinite(y));
  const curr=model.calc(...values), ys=pts.map(([x,y])=>y).concat(curr).filter(Number.isFinite);
  let ymin=Math.min(...ys),ymax=Math.max(...ys);
  if(!ys.length){ymin=0;ymax=1}
  if(ymin===ymax){const pad=Math.max(Math.abs(ymin)*.08,1e-6);ymin-=pad;ymax+=pad}
  const sx=x=>72+315*(x-lo)/(hi-lo), sy=y=>162-132*(y-ymin)/(ymax-ymin);
  const mk=(p,r,style)=>Number.isFinite(p[1])?'<circle class="'+style+'" cx="'+sx(p[0]).toFixed(2)+'" cy="'+sy(p[1]).toFixed(2)+'" r="'+r+'"/>':'';
  const points=pts.map(([x,y])=>sx(x).toFixed(2)+','+sy(y).toFixed(2)).join(' ');
  const marks=saved.filter(sample=>Math.abs(sample[1-axis]-fixed)<model.vars[1-axis][4]/10).map(sample=>mk([sample[axis],model.calc(...sample)],4,'current')).join('');
  el('graph').innerHTML='<title id="graph-title">'+escape(model.output[0]+' حسب '+v[0])+'</title><path d="M72 26 V162 H392" fill="none" class="axis"/><text x="67" y="33" text-anchor="end">'+escape(number(ymax))+'</text><text x="67" y="165" text-anchor="end">'+escape(number(ymin))+'</text><text x="72" y="184" text-anchor="middle">'+escape(number(lo))+'</text><text x="387" y="184" text-anchor="middle">'+escape(number(hi))+'</text><polyline class="curve" points="'+points+'"/>'+marks+mk([values[axis],curr],6,'current');
  txt('graph-caption','أفقيًا: '+v[0]+(v[1]?' ('+v[1]+')':'')+' · رأسيًا: '+model.output[0]+(model.output[1]?' ('+model.output[1]+')':'')+' · النقطة الكبيرة هي قراءتك الحالية.');
}

function drawPascal(force, ratio){
  const demo=el('pascal-demo');
  demo.hidden=model.id!=='phy-pascal';
  if(demo.hidden)return;
  const small=28,big=small*Math.sqrt(ratio);
  const cylinder=(x,width)=>'<rect x="'+(x-width/2)+'" y="65" width="'+width+'" height="57" class="liquid"/><path d="M'+(x-width/2)+' 60 h'+width+'" class="piston"/>';
  const label=(x,y,content)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+escape(content)+'</text>';
  el('pascal-picture').innerHTML='<title id="pascal-title">رافعة هيدروليكية: '+escape(reading(force,'N')+' قوة اليد، '+reading(force*ratio,'N')+' قوة الرفع')+'</title><rect x="94" y="105" width="221" height="17" rx="6" class="liquid"/>'+cylinder(95,small)+cylinder(315,big)+'<path d="M95 25 v24 m-5 -5 l5 5 l5 -5 M315 49 v-24 m-5 5 l5 -5 l5 5" class="force"/>'+label(95,17,reading(force,'N'))+label(315,17,reading(force*ratio,'N'))+label(95,144,'المكبس الصغير')+label(315,144,'المكبس الكبير');
}

function renderRun(){
  values.forEach((value,i)=>txt('value-'+i,reading(value,model.vars[i][1])));
  const curr=model.calc(...values);
  txt('out-value',reading(curr,model.output[1]));
  txt('delta', baseline&&task.mode<3?'A = '+reading(model.calc(...baseline),model.output[1])+' · الفرق: '+reading(curr-model.calc(...baseline),model.output[1]):task.mode>=3&&saved.length?'قراءات مسجّلة: '+number(saved.length):'');
  const completed=finished.has(model.id+':'+missionIndex), ready=task.done(values,baseline,saved);
  el('finish').disabled=completed||!ready;
  txt('finish',completed?'✓ تجربة مكتملة':'أنهيت التجربة');
  txt('completion',completed?'حُفظ تقدّمك على هذا المتصفح.':ready?'وصلت للنقطة المطلوبة. اقرأ التفسير ثم أنهِ التجربة.':task.hint);
  drawPascal(...values);
  drawPlot();
}
el('search').addEventListener('input',()=>{page=0;catalog()});
el('branches').addEventListener('click',e=>{const b=e.target.closest('button[data-branch]');if(!b)return;branch=b.dataset.branch;page=0;drawBranches();catalog();[...el('branches').querySelectorAll('button')].find(x=>x.dataset.branch===branch)?.focus()});
el('pagination').addEventListener('click',e=>{const b=e.target.closest('button[data-page]');if(!b)return;page+=Number(b.dataset.page);catalog();[...el('pagination').querySelectorAll('button')].find(x=>!x.disabled)?.focus()});
el('missions').addEventListener('change',e=>openMission(Number(e.target.value)));
el('reset').addEventListener('click',()=>openMission(missionIndex));
el('save-a').addEventListener('click',()=>{
  baseline=[...values];
  if(task.mode>=3&&!saved.some(sample=>vlsEqual(model,sample,values))&&saved.length<100)saved.push([...values]);
  renderRun();
});
el('controls').addEventListener('input',e=>{if(e.target.dataset.slider===undefined)return;values[Number(e.target.dataset.slider)]=Number(e.target.value);renderRun()});
el('reveal').addEventListener('click',()=>{const show=el('answer').hidden;el('answer').hidden=!show;el('reveal').setAttribute('aria-expanded',String(show));txt('reveal',show?'أخفِ التفسير':'أظهر التفسير')});
el('finish').addEventListener('click',()=>{if(!task.done(values,baseline,saved))return;finished.add(model.id+':'+missionIndex);write('amr-discovery-v1',JSON.stringify([...finished]));selectOptions();renderRun()});
window.addEventListener('hashchange',route);
txt('model-total',number(models.length));txt('experiment-total',number(models.length*count));
if(!byId.has('phy-pascal'))el('starter').href='#'+models[0].id;
drawBranches();route();
