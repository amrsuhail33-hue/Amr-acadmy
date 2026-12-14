import {models,challenges,loadModels,loadChallenges} from './shelf.mjs';
import {challengeGoals} from './lesson-guides.mjs';
import {comparisons} from './compare-cases.mjs';
import {measurementChecks,parseMeasurement,acceptsMeasurement} from './measurement-checks.mjs';
import {count,number,reading,getTask,checkPrediction,vlsEqual,tickCount,atTick} from './protocols.mjs';

let sceneFor;
const byId=new Map(models.map(m=>[m.id,m]));
const icons={'الفيزياء':'wave-square','الكيمياء':'flask','الهندسة المدنية':'bridge','الرياضيات التطبيقية':'chart-line','علوم الأرض':'mountain','الفلك':'moon','علوم البيئة':'leaf'};
const investigationFor=m=>m.lesson?.investigation??comparisons[m.id]??(m.inquiry?{title:m.inquiry}:undefined);
const labelFor=m=>investigationFor(m)?'استقصاء تطبيقي':'مشهد تفاعلي';
const el=id=>document.getElementById(id);
const txt=(id,value)=>{el(id).textContent=value};
const safe=(value)=>String(value).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const icon=(branch)=>'<i aria-hidden="true" class="fa-solid fa-'+(icons[branch]||'layer-group')+'"></i>';
const read=key=>{try{return localStorage.getItem(key)}catch{return null}};
const write=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
const doneKey='amr-discovery-v1', challengeDoneKey='amr-challenges-v1', inquiryDoneKey='amr-inquiries-v1';
let doneInquiries;
try{
  const records=JSON.parse(read(inquiryDoneKey)||'[]');
  doneInquiries=new Set(records.filter(id=>typeof id==='string'&&byId.has(id)&&investigationFor(byId.get(id))));
}catch{doneInquiries=new Set()}
const challengeById=new Map(challenges.map(c=>['challenge-'+c.id,c]));
let doneChallenges;
try{
 const values=JSON.parse(read(challengeDoneKey)||'[]');
 doneChallenges=new Set(values.filter(id=>challengeById.has('challenge-'+id)));
}catch{doneChallenges=new Set()}
let activeChallenge, disposeChallenge, challengePage=0;

function drawChallenges(list){
  const size=6, pages=Math.ceil(list.length/size);
  challengePage=Math.max(0,Math.min(challengePage,pages-1));
  txt('challenge-progress',number(doneChallenges.size)+' / '+number(challenges.length)+' مكتملة');
  el('challenge-shelf').hidden=list.length===0;
  el('challenge-cards').innerHTML=list.slice(challengePage*size,(challengePage+1)*size).map(c=>
    '<a class="acx-card" href="#challenge-'+safe(c.id)+'"><span class="acx-card-meta"><span class="al-icon"><i aria-hidden="true" class="fa-solid fa-'+safe(c.icon)+'"></i></span><span>'+safe(c.tag)+' · '+safe(c.topic||c.branch||'تطبيق عملي')+'</span></span><strong>'+safe(c.title)+'</strong><span class="acx-card-description">'+safe(c.description)+'</span><span class="acx-card-open">'+(doneChallenges.has(c.id)?'✓ مكتمل': 'ابدأ التحدي ←')+'</span></a>'
  ).join('');
  el('challenge-pagination').hidden=pages<=1;
  el('challenge-pagination').innerHTML='<button type="button" class="al-action" data-batch="-1" '+(challengePage?'':'disabled')+'>تحديات سابقة</button><span>'+number(challengePage+1)+' / '+number(pages)+'</span><button type="button" class="al-action" data-batch="1" '+(challengePage+1<pages?'':'disabled')+'>تحديات تالية</button>';
}

function drawChallengeCompletion(c){
  const done=doneChallenges.has(c.id);
  const next=challenges.slice(challenges.findIndex(item=>item.id===c.id)+1).find(x=>!doneChallenges.has(x.id))
    ||challenges.find(x=>x.id!==c.id&&!doneChallenges.has(x.id));
  txt('challenge-done',done?'✓ اكتمل هذا التحدّي. تقدمك محفوظ في هذا المتصفح.':'');
  const link=el('challenge-next');
  link.hidden=!done||!next;
  if(next)link.href='#challenge-'+next.id;
}
function closeChallenge(){
  if(!activeChallenge)return;
  if(typeof disposeChallenge==='function')disposeChallenge();
  el('challenge-mount').replaceChildren();
  el('challenge-view').hidden=true;
  activeChallenge=undefined;disposeChallenge=undefined;
}
function openChallenge(c){
  if(activeChallenge?.id===c.id)return;
  closeChallenge();
  model=undefined;activeChallenge=c;
  if(typeof window.switchTab==='function')window.switchTab('discovery');
  el('library').hidden=true;el('experiment').hidden=true;el('challenge-view').hidden=false;
  txt('challenge-method',[c.branch,c.topic,c.tag].filter(Boolean).join(' · '));
  txt('challenge-title',c.title);txt('challenge-description',c.description);
  txt('challenge-objective',c.objective||challengeGoals[c.id]||'');
  el('challenge-goal').hidden=!(c.objective||challengeGoals[c.id]);
  drawChallengeCompletion(c);
  const host=document.createElement('div');
  el('challenge-mount').replaceChildren(host);
  disposeChallenge=c.mount(host,{
    saved:doneChallenges.has(c.id),
    complete(){
      if(activeChallenge?.id!==c.id || doneChallenges.has(c.id))return;
      doneChallenges.add(c.id);write(challengeDoneKey,JSON.stringify([...doneChallenges]));
      drawChallengeCompletion(c);
    }
  });
  el('challenge-title').focus({preventScroll:true});
  el('challenge-back').scrollIntoView({block:'start',behavior:'instant'});
}
let finished;
try{
  const records=JSON.parse(read(doneKey)||'[]');
  finished=new Set(records.filter(k=>typeof k==='string'&&byId.has(k.split(':')[0])&&/:[0-9]$/.test(k)));
}catch{finished=new Set()}
const arabic=s=>String(s).normalize('NFKC').replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase().trim();
const branches=[...new Set([...models,...challenges].map(m=>m.branch).filter(Boolean))], pageSize=9;
let branch='',topic='',kind='all',page=0,model,missionIndex,task,values,baseline,saved,prediction;
function updateProgress(){txt('progress',finished.size?number(finished.size)+' مكتملة':'')}
function drawBranches(){
  el('branches').innerHTML=['',...branches].map(b=>'<button type="button" data-branch="'+safe(b)+'" aria-pressed="'+(b===branch)+'">'+icon(b)+safe(b||'كل الفروع')+'</button>').join('');
  el('lab-branch-select').innerHTML='<option value="">كل الفروع</option>'+branches.map(b=>'<option value="'+safe(b)+'">'+safe(b)+'</option>').join('');
  el('lab-branch-select').value=branch;
}
function inKind(type){return kind==='all'||kind===type||(kind==='investigation'&&type==='model')}
const availableModels=()=>kind==='investigation'?models.filter(investigationFor):models;
function drawTopics(){
  const pool=[...(inKind('model')?availableModels():[]),...(inKind('challenge')?challenges:[])];
  const list=[...new Set(pool.filter(m=>!branch||m.branch===branch).map(m=>m.topic).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar'));
  if(topic&&!list.includes(topic))topic='';
  el('lab-topic').innerHTML='<option value="">كل المواضيع</option>'+list.map(t=>'<option value="'+safe(t)+'">'+safe(t)+'</option>').join('');
  el('lab-topic').value=topic;
}
function catalog(){
  const query=arabic(el('search').value).split(/\s+/).filter(Boolean);
  const filter=Boolean(branch||topic||kind!=='all'||query.length);
  el('clear-filters').hidden=!filter;
  for(const button of el('lab-kind').querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.kind===kind));
  const matches=m=>(!branch||m.branch===branch)&&(!topic||m.topic===topic)&&query.every(q=>arabic([m.title,m.tag,m.branch,m.topic,m.goal,m.description,m.keywords,investigationFor(m)?.title,m.id].filter(Boolean).join(' ')).includes(q));
  const list=inKind('model')?availableModels().filter(matches):[];
  const labs=inKind('challenge')?challenges.filter(matches):[];
  el('model-section').hidden=list.length===0;
  el('catalog-empty').hidden=Boolean(list.length||labs.length);
  const pages=Math.ceil(list.length/pageSize);
  page=Math.max(0,Math.min(page,pages-1));
  txt('results',kind==='investigation'?number(list.length)+' استقصاء تطبيقي · '+number(list.filter(m=>doneInquiries.has(m.id)).length)+' أُنجزت على هذا المتصفح':number(labs.length)+' تحدٍّ تطبيقي · '+number(list.length)+' نموذج تفاعلي');
  el('model-grid').innerHTML=list.slice(page*pageSize,(page+1)*pageSize).map(m=>{
    const complete=Array.from({length:count},(_,i)=>finished.has(m.id+':'+i)).filter(Boolean).length;
    return '<a class="al-model" href="#'+safe(m.id)+'"><div class="al-model-meta"><span class="al-icon">'+icon(m.branch)+'</span><span>'+safe(m.topic)+' · '+labelFor(m)+(doneInquiries.has(m.id)?' · ✓ أُنجز':'')+'</span></div><h3>'+safe(m.title)+'</h3><p>'+safe(m.goal)+'</p><div class="al-model-bottom"><span>افتح التجربة <i class="fa-solid fa-arrow-left" aria-hidden="true"></i></span><small>'+ (complete?number(complete)+' / '+number(count)+' مكتملة':number(count)+' أنشطة')+'</small></div></a>';
  }).join('');
  el('pagination').hidden=pages<=1;
  el('pagination').innerHTML='<button type="button" class="al-action" data-page="-1" '+(page?'':'disabled')+'>السابق</button><span>'+number(page+1)+' / '+number(pages)+'</span><button type="button" class="al-action" data-page="1" '+(page+1<pages?'':'disabled')+'>التالي</button>';
  updateProgress();
  drawChallenges(labs);
}
let comparison, seenCases, measurementCheck, comparisonCorrect;
function resetComparison(){
  comparison=investigationFor(model);
  seenCases=new Set();
  measurementCheck=measurementChecks[model.id];
  comparisonCorrect=false;
  el('comparison').hidden=!comparison;
  if(!comparison)return;
  txt('compare-title',comparison.title);
  el('compare-measure').hidden=true;
  el('compare-measure-value').value='';
  el('compare-measure-value').removeAttribute('aria-invalid');
  txt('compare-measure-feedback','');
  if(measurementCheck){
    txt('compare-measure-prompt',measurementCheck.prompt);
    txt('compare-measure-unit',measurementCheck.unit);
  }
  drawInquiryCompletion();
  txt('compare-instructions',comparison.instruction||'جرّب الإعدادين، قارن القراءتين، ثم اختر تفسيرك.');
  el('compare-readings').replaceChildren();txt('compare-feedback','');
  txt('compare-progress','0 / '+comparison.cases.length+' قراءات');
  el('compare-reset').hidden=true;
  el('compare-cases').innerHTML=comparison.cases.map(([label],i)=>'<button type="button" class="al-action" data-case="'+i+'" aria-pressed="false">'+safe(label)+'</button>').join('');
  el('compare-choices').hidden=true;
  el('compare-choices').innerHTML=comparison.choices.map((label,i)=>'<button type="button" class="al-action" data-choice="'+i+'" aria-pressed="false">'+safe(label)+'</button>').join('');
}
function selectOptions(){
  el('missions').innerHTML=Array.from({length:count},(_,i)=>'<option '+(i===missionIndex?'selected ':'')+'value="'+i+'">'+(finished.has(model.id+':'+i)?'✓ ':'')+number(i+1)+'. '+safe(getTask(model,i).title)+'</option>').join('');
}
let activeTone;
function stopTone(){
  if(!activeTone)return;
  const {ctx,timer}=activeTone;activeTone=undefined;
  clearTimeout(timer);
  ctx.close().catch(()=>{});
  txt('beat-demo-play','اسمع النغمتين');
  txt('beat-demo-status','توقّف الصوت. غيّر إحدى القيمتين وجرّب مرة أخرى.');
}
function openMission(index,{initializeComparison=false}={}){
  stopTone();
  el('beat-demo').hidden=model.id!=='phy-beat-frequency';
  clearSweep();
  missionIndex=index;task=getTask(model,index);
  plotAxis=task.axis;
  values=[...task.start];baseline=null;saved=[];prediction=undefined;
  selectOptions();
  txt('mode',task.label);txt('mission-title',task.title);txt('mission-description',task.instruction);txt('prediction',task.predict);
  txt('answer',task.answer+' '+task.why);
  el('answer').hidden=true; el('reveal').setAttribute('aria-expanded','false'); txt('reveal','اقرأ التفسير');
  const options=task.check.options;
  el('prediction-buttons').hidden=!options;
  el('prediction-number').hidden=Boolean(options);
  el('prediction-buttons').innerHTML=(options||[]).map(([value,label])=>'<button class="al-action" type="button" data-guess="'+value+'" aria-pressed="false">'+safe(label)+'</button>').join('');
  el('prediction-value').value='';
  el('prediction-saved').hidden=true;
  txt('prediction-unit',model.output[1]?'توقّعك بوحدة '+model.output[1]:'توقّعك (رقم)');
  txt('save-label',task.mode===0?'سجّل القراءة الأولى':'سجّل قراءة');
  el('controls').innerHTML=model.vars.map((v,i)=>'<div class="al-control"><label for="slider-'+i+'">'+safe(v[0])+'</label><input id="slider-'+i+'" data-slider="'+i+'" type="range" min="'+v[2]+'" max="'+v[3]+'" step="'+v[4]+'" value="'+values[i]+'"><div class="al-number"><input aria-label="'+safe('قيمة '+v[0])+'" id="entry-'+i+'" data-entry="'+i+'" type="number" inputmode="decimal" dir="ltr" min="'+v[2]+'" max="'+v[3]+'" step="'+v[4]+'" value="'+values[i]+'"><span>'+safe(v[1])+'</span></div></div>').join('');
  el('readings-head').innerHTML='<tr><th scope="col">القياس</th>'+[...model.vars.map(v=>v.slice(0,2)),model.output].map(([name,unit])=>'<th scope="col">'+safe(name)+(unit?' ('+safe(unit)+')':'')+'</th>').join('')+'</tr>';
  if(initializeComparison)resetComparison();
  else if(comparison)for(const node of el('compare-cases').children)node.setAttribute('aria-pressed','false');
  drawReadings();renderRun();
}
// Each navigation owns its imports, timer and React roots. Late imports cannot overwrite a newer route.
let revision=0, kitView, reviewDispose, plotAxis=0, sweepTimer=null, sweepStart=null;
const loadKit=()=>import('./lesson-kit.mjs').catch(()=>null);
const titles=Object.fromEntries(models.map(m=>[m.id,m.title]));
async function attachLesson(request,feature){
  const kit=await feature;
  if(request!==revision)return;
  if(!kit){
    const host=el(model?'sweep-tools':'challenge-review');
    const retry=document.createElement('button');
    retry.type='button';retry.className='al-action';retry.textContent='إعادة تحميل أدوات الدرس وأسئلة التطبيق';
    retry.onclick=()=>{retry.remove();attachLesson(request,loadKit())};
    host.replaceChildren(retry);
  }else if(model){
    kitView=kit.mountLesson(el('sweep-tools'),el('law-panel'),el('lab-application'),model);
    syncKit();
    el('jump-to-application').hidden=false;
  }else if(activeChallenge){
    reviewDispose=kit.mountCompanion(el('challenge-review'),activeChallenge.id,titles);
  }
}
async function route(restoreFocus=true){
  const request=++revision;
  stopTone();clearSweep();
  kitView?.dispose();kitView=undefined;
  reviewDispose?.();reviewDispose=undefined;
  el('challenge-review').replaceChildren();el('sweep-tools').replaceChildren();
  el('jump-to-application').hidden=true;
  const key=location.hash.slice(1), selected=byId.get(key), challenge=challengeById.get(key);
  const wasOpen=Boolean(model||activeChallenge)||!el('lab-status').hidden;
  closeChallenge();model=undefined;
  el('experiment').hidden=true;el('lab-status').hidden=true;
  if(!selected&&!challenge){
    el('library').hidden=false;catalog();
    if(wasOpen&&restoreFocus)el('search').focus({preventScroll:true});
    return;
  }
  if(typeof window.switchTab==='function')window.switchTab('discovery');
  el('library').hidden=true;
  el('lab-status').hidden=false;el('lab-retry').hidden=true;
  txt('lab-message','جارٍ فتح '+(selected||challenge).title+'… ');
  const feature=loadKit();
  try{
    if(challenge){
      const engine=await loadChallenges[challenge.id]();
      if(request!==revision)return;
      el('lab-status').hidden=true;
      openChallenge({...challenge,...engine.default});
      attachLesson(request,feature);
      return;
    }
    const [{default:family},{default:scenes}]=await loadModels[selected.group]();
    if(request!==revision)return;
    model=family.find(m=>m.id===selected.id);
    sceneFor=scenes[model.id];
  }catch{
    if(request!==revision)return;
    closeChallenge();
    el('lab-status').hidden=false;el('lab-retry').hidden=false;
    txt('lab-message','تعذّر فتح التجربة. تحقّق من الاتصال وأعد المحاولة.');
    return;
  }
  el('lab-status').hidden=true;el('experiment').hidden=false;
  txt('crumb',model.branch+' / '+model.topic);
  txt('experiment-title',model.title);txt('goal','هدف التعلّم: '+model.goal);txt('setup',model.setup);txt('out-label',model.output[0]);
  el('model-brief').hidden=!model.lesson;
  txt('model-level',model.lesson?.audience||'');
  txt('model-context',model.lesson?.context||'');
  txt('model-focus',model.lesson?.focus?'راقب: '+model.lesson.focus:'');
  const next=Array.from({length:count},(_,i)=>i).find(i=>!finished.has(model.id+':'+i));
  openMission(next??0,{initializeComparison:true});
  attachLesson(request,feature);
  el('experiment-title').focus({preventScroll:true});
  el('back-to-library').scrollIntoView({block:'start',behavior:'instant'});
}
function drawScene(){
  const fn=sceneFor;
  el('scene').hidden=!fn;
  if(!fn){txt('stage-title','منحنى القياس');return;}
  const scene=fn({model,values});
  txt('stage-title',scene.title);
  el('scene-picture').innerHTML='<title id="scene-title">'+safe(scene.title)+'</title>'+scene.svg;
  txt('scene-caption',scene.caption);
}
const [plotL,plotR,plotT,plotB]=[86,440,22,180];
function drawPlot(){
  const axis=plotAxis,v=model.vars[axis],fixed=values[1-axis],lo=v[2],hi=v[3];
  const refValue=baseline?.[1-axis], hasRef=Number.isFinite(refValue)&&Math.abs(refValue-fixed)>model.vars[1-axis][4]/10;
  const f=(value,other)=>axis?model.calc(other,value):model.calc(value,other);
  const samples=(other)=>Array.from({length:tickCount(v)+1},(_,i)=>{
    const x=atTick(v,i);return [x,f(x,other)];
  }).filter(([,y])=>Number.isFinite(y));
  const curve=samples(fixed), ref=hasRef?samples(refValue):[];
  const curr=model.calc(...values);
  const ys=[...curve,...ref].map(([,y])=>y).concat(curr).filter(Number.isFinite);
  let ymin=Math.min(...ys),ymax=Math.max(...ys);
  if(!ys.length){ymin=0;ymax=1}
  if(ymin===ymax){const pad=Math.max(Math.abs(ymin)*.08,1e-6);ymin-=pad;ymax+=pad}
  const sx=x=>plotL+(plotR-plotL)*(x-lo)/(hi-lo), sy=y=>plotB-(plotB-plotT)*(y-ymin)/(ymax-ymin);
  const poly=(cls,pts)=>'<polyline class="'+cls+'" points="'+pts.map(([x,y])=>sx(x).toFixed(2)+','+sy(y).toFixed(2)).join(' ')+'"/>';
  const mark=(x,y,r,style)=>Number.isFinite(y)?'<circle class="'+style+'" cx="'+sx(x).toFixed(2)+'" cy="'+sy(y).toFixed(2)+'" r="'+r+'"/>':'';
  const grid=Array.from({length:5},(_,i)=>{
    const py=plotB-(plotB-plotT)*i/4;
    const px=plotL+(plotR-plotL)*i/4;
    return '<path d="M'+plotL+' '+py+' H'+plotR+' M'+px+' '+plotT+' V'+plotB+'" class="gridline"/><text x="'+(plotL-8)+'" y="'+(py+4)+'" text-anchor="end">'+safe(number(ymin+(ymax-ymin)*i/4))+'</text><text x="'+px+'" y="202" text-anchor="middle">'+safe(number(lo+(hi-lo)*i/4))+'</text>';
  }).join('');
  const readouts=saved.filter(p=>Math.abs(p[1-axis]-fixed)<model.vars[1-axis][4]/10||(hasRef&&Math.abs(p[1-axis]-refValue)<model.vars[1-axis][4]/10)).map(p=>mark(p[axis],model.calc(...p),4,'sample')).join('');
  const graph=el('graph');
  graph.setAttribute('aria-valuemin',lo);graph.setAttribute('aria-valuemax',hi);
  graph.setAttribute('aria-valuenow',values[axis]);
  graph.setAttribute('aria-valuetext',reading(values[axis],v[1])+'، '+model.output[0]+' '+reading(curr,model.output[1]));
  graph.innerHTML='<title id="graph-title">'+safe(model.output[0]+' بدلالة '+v[0])+'</title>'+grid+'<path d="M'+plotL+' '+plotT+' V'+plotB+' H'+plotR+'" fill="none" class="axis"/>'+poly('curve',curve)+(hasRef?poly('reference',ref):'')+readouts+mark(values[axis],curr,6,'current');
  txt('graph-caption','أفقيًا: '+v[0]+(v[1]?' ('+v[1]+')':'')+' · رأسيًا: '+model.output[0]+(model.output[1]?' ('+model.output[1]+')':'')+(hasRef?' · الخط المتقطّع: حالة القياس الأول.':' · النقطة الكبيرة: قراءتك الحالية.')+' اسحب على الرسم أو استخدم الأسهم لتغيير '+v[0]+'.');
}
const graph=el('graph');
function readGraph(e){
  if(!model)return;
  const matrix=graph.getScreenCTM();
  if(!matrix)return;
  const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
  const v=model.vars[plotAxis], fraction=(pos.x-plotL)/(plotR-plotL);
  commitValue(plotAxis,v[2]+fraction*(v[3]-v[2]));
}
graph.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  graph.setPointerCapture(e.pointerId);readGraph(e);
});
graph.addEventListener('pointermove',e=>{
  if(e.isPrimary&&graph.hasPointerCapture(e.pointerId))readGraph(e);
});
graph.addEventListener('keydown',e=>{
  if(!model||e.altKey||e.metaKey||e.ctrlKey)return;
  const v=model.vars[plotAxis],x=values[plotAxis],d=v[4];
  const target={Home:v[2],End:v[3],PageUp:x+5*d,PageDown:x-5*d,
    ArrowRight:x+d,ArrowUp:x+d,ArrowLeft:x-d,ArrowDown:x-d}[e.key];
  if(target===undefined)return;
  e.preventDefault();commitValue(plotAxis,target);
});

function syncKit(){
  if(!kitView||!model)return;
  kitView.sync({point:[...values],axis:plotAxis,playing:sweepTimer!==null,hasRun:Boolean(sweepStart),
    setPoint:applyPoint,setAxis:selectAxis,play:playSweep,stop:pauseSweep,rewind:rewindSweep});
}
function clearSweep(reset=true){
  clearInterval(sweepTimer);sweepTimer=null;
  if(reset)sweepStart=null;
}
function pauseSweep(){clearSweep(false);syncKit()}
function selectAxis(axis){
  clearSweep();plotAxis=axis;drawPlot();syncKit();
}
function applyPoint(point){
  stopTone();clearSweep();
  if(comparison)for(const item of el('compare-cases').children)item.setAttribute('aria-pressed','false');
  values=[...point];
  values.forEach((x,i)=>{el('slider-'+i).value=x;el('entry-'+i).value=x});
  renderRun();
}
function rewindSweep(){if(sweepStart)applyPoint(sweepStart)}
function playSweep(i){
  if(sweepTimer!==null||!model||i!==plotAxis)return;
  stopTone();
  const v=model.vars[i], end=tickCount(v);
  let index=Math.round((values[i]-v[2])/v[4]);
  if(!sweepStart)sweepStart=[...values];
  function advance(){
    index=index>=end?0:index+1;
    if(index===end)clearSweep(false);
    commitValue(i,atTick(v,index),true);
  }
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    sweepTimer=setInterval(advance,Math.max(70,Math.min(220,4500/end)));
  }
  advance();
}
function drawGuide(ready){
  const {steps,mode}=task;
  el('reading-guide').dataset.ready=String(ready);
  if(ready){
    txt('reading-guide','✓ اكتمل القياس المطلوب. قارن النتيجة بتوقّعك في قسم «النتيجة».');
    return;
  }
  if(!steps.length){txt('reading-guide',task.hint);return}
  const left=steps.filter(p=>!saved.some(x=>vlsEqual(model,x,p)));
  const next=left[0]||steps[steps.length-1];
  const current=vlsEqual(model,values,next);
  const action=current?'اضغط «'+el('save-label').textContent+'».':next.map((x,i)=>
    model.vars[i][0]+' '+reading(x,model.vars[i][1])).join('، ');
  const cue=!left.length&&mode===0?'ارجع إلى القراءة الثانية للمقارنة':current?'القيم جاهزة':'القياس التالي';
  txt('reading-guide',(steps.length-left.length)+' / '+steps.length+' مسجّلة · '+cue+' · '+action);
}
function drawReadings(){
  el('readings').hidden=!saved.length;
  el('readings-body').innerHTML=saved.slice(-8).map((p,i)=>'<tr><th scope="row">'+number(Math.max(0,saved.length-8)+i+1)+'</th>'+[...p,model.calc(...p)].map(v=>'<td><bdi>'+safe(number(v))+'</bdi></td>').join('')+'</tr>').join('');
}
const isReady=()=>task.done(values,baseline,saved)&&(task.mode!==0||saved.some(p=>vlsEqual(model,p,values)));
function renderRun(){
  const curr=model.calc(...values);
  txt('out-value',reading(curr,model.output[1]));
  txt('delta',baseline?'الفرق عن القياس الأول: '+reading(curr-model.calc(...baseline),model.output[1]):'');
  const completed=finished.has(model.id+':'+missionIndex), ready=isReady();
  if(task.mode===0)txt('save-label',baseline&&vlsEqual(model,baseline,task.start)?'سجّل القراءة الثانية':'سجّل القراءة الأولى');
  el('finish').disabled=completed||!ready;
  txt('finish',completed?'✓ النشاط مكتمل':'احفظ إكمال النشاط');
  el('next-mission').hidden=!completed||missionIndex>=count-1;
  txt('completion',completed&&!ready?'حُفظ هذا النشاط سابقًا. يمكنك إعادة القياس.':ready?'القياس جاهز. اقرأ التفسير وقارنه بتوقّعك.':task.mode===0&&task.done(values,baseline,saved)?'وصلت للقيمة المطلوبة؛ سجّل القراءة الثانية لتقارن القياسين.':task.hint);
  el('reveal').hidden=!ready;
  if(!ready){el('answer').hidden=true;el('reveal').setAttribute('aria-expanded','false');txt('reveal','اقرأ التفسير');}
  el('prediction-result').hidden=!ready||prediction===undefined;
  const outcome=checkPrediction(task,prediction);
  txt('prediction-result',!ready||outcome===null?'':(outcome?'القياس يدعم توقعك. ':'القياس اختلف عن توقعك. ')+task.check.reason);
  drawScene();drawPlot();drawGuide(ready);syncKit();
}
function resetCatalog(){page=0;challengePage=0}
function clearFilters(){
  resetCatalog();branch='';topic='';kind='all';el('search').value='';drawBranches();drawTopics();catalog();
}
function chooseBranch(next){
  branch=next;topic='';resetCatalog();drawBranches();drawTopics();catalog();
}
el('search').addEventListener('input',()=>{resetCatalog();catalog()});
el('lab-topic').addEventListener('change',e=>{topic=e.target.value;resetCatalog();catalog()});
el('lab-branch-select').addEventListener('change',e=>{chooseBranch(e.target.value);el('lab-branch-select').focus({preventScroll:true})});
el('lab-kind').addEventListener('click',e=>{
  const button=e.target.closest('button[data-kind]');if(!button)return;
  kind=button.dataset.kind;resetCatalog();drawTopics();catalog();
});
el('clear-filters').addEventListener('click',()=>{clearFilters();el('search').focus()});
el('branches').addEventListener('click',e=>{const b=e.target.closest('button[data-branch]');if(!b)return;chooseBranch(b.dataset.branch);[...el('branches').querySelectorAll('button')].find(x=>x.dataset.branch===branch)?.focus()});
el('pagination').addEventListener('click',e=>{const b=e.target.closest('button[data-page]');if(!b)return;page+=Number(b.dataset.page);catalog();el('model-grid').querySelector('a')?.focus()});
el('missions').addEventListener('change',e=>openMission(Number(e.target.value)));
el('next-mission').addEventListener('click',()=>{if(missionIndex<count-1){openMission(missionIndex+1);el('missions').focus()}});
el('reset').addEventListener('click',()=>openMission(missionIndex));
el('save-a').addEventListener('click',()=>{
  clearSweep(false);
  if(!baseline||(task.mode===0&&vlsEqual(model,values,task.start)))baseline=[...values];
  if(!saved.some(p=>vlsEqual(model,p,values))){
    if(saved.length>=100){
      const old=saved.findIndex(p=>!vlsEqual(model,p,baseline)&&!task.steps.some(q=>vlsEqual(model,p,q)));
      if(old>=0)saved.splice(old,1);
    }
    saved.push([...values]);
  }
  drawReadings();renderRun();
});
el('prediction-buttons').addEventListener('click',e=>{
  const b=e.target.closest('button[data-guess]');if(!b)return;
  prediction=Number(b.dataset.guess);
  el('prediction-saved').hidden=false;txt('prediction-saved','سُجّل توقعك. قِس لتتحقق منه.');
  for(const node of el('prediction-buttons').children)node.setAttribute('aria-pressed',String(node===b));
  renderRun();
});
function commitValue(i, raw, sweeping=false){
  if(!sweeping)clearSweep();
  stopTone();
  const v=model.vars[i];
  if(!Number.isFinite(raw))raw=values[i];
  const snapped=atTick(v,Math.min(tickCount(v),Math.max(0,Math.round((raw-v[2])/v[4]))));
  if(comparison)for(const node of el('compare-cases').children)node.setAttribute('aria-pressed','false');
  values[i]=snapped;el('slider-'+i).value=snapped;el('entry-'+i).value=snapped;renderRun();
}
el('compare-cases').addEventListener('click',e=>{
  const button=e.target.closest('[data-case]');if(!button||!comparison)return;
  const k=Number(button.dataset.case);seenCases.add(k);stopTone();clearSweep();
  for(const node of el('compare-cases').children)node.setAttribute('aria-pressed',String(node===button));
  values=[...comparison.cases[k][1]];
  values.forEach((value,i)=>{el('slider-'+i).value=value;el('entry-'+i).value=value;});
  const rows=comparison.cases.flatMap(([label,params],i)=>{
    if(!seenCases.has(i))return [];
    const row=document.createElement('li'), value=document.createElement('strong');
    value.textContent=reading(model.calc(...params),model.output[1]);
    row.append(document.createTextNode(label),value);
    return [row];
  });
  el('compare-readings').replaceChildren(...rows);
  txt('compare-progress',seenCases.size+' / '+comparison.cases.length+' قراءات');
  el('compare-reset').hidden=false;
  el('compare-choices').hidden=seenCases.size<comparison.cases.length;
  renderRun();
});
el('compare-reset').addEventListener('click',()=>{
  resetComparison();
  el('compare-cases').querySelector('button')?.focus({preventScroll:true});
});
el('compare-choices').addEventListener('click',e=>{
  const button=e.target.closest('[data-choice]');if(!button||!comparison)return;
  for(const node of el('compare-choices').children)node.setAttribute('aria-pressed',String(node===button));
  const ok=Number(button.dataset.choice)===comparison.correct;
  comparisonCorrect=ok;
  if(measurementCheck)el('compare-measure').hidden=!ok;
  if(ok&&!measurementCheck)completeInvestigation();
  txt('compare-feedback',(ok?'صحيح. ':'راجع القراءات وجرّب مرة ثانية. ')+comparison.why);
});
function drawInquiryCompletion(){
  const done=doneInquiries.has(model.id);
  el('compare-done').hidden=!done;
  const next=el('compare-next');
  const candidates=done?models.filter(m=>m.id!==model.id&&investigationFor(m)&&!doneInquiries.has(m.id)):[];
  const choice=candidates.find(m=>m.branch===model.branch&&m.topic===model.topic)
    ||candidates.find(m=>m.branch===model.branch)
    ||candidates[0];
  next.hidden=!choice;
  if(choice){
    next.href='#'+choice.id;
    next.textContent='الاستقصاء التالي: '+choice.title+' ←';
  }else next.removeAttribute('href');
}
function completeInvestigation(){
  doneInquiries.add(model.id);
  write(inquiryDoneKey,JSON.stringify([...doneInquiries]));
  drawInquiryCompletion();
}
el('compare-measure').addEventListener('submit',event=>{
  event.preventDefault();
  if(!measurementCheck||!comparisonCorrect)return;
  const input=el('compare-measure-value'), value=parseMeasurement(input.value);
  const valid=acceptsMeasurement(measurementCheck,value);
  if(valid){input.removeAttribute('aria-invalid');completeInvestigation();}
  else {input.setAttribute('aria-invalid','true');input.focus();}
  txt('compare-measure-feedback',valid?measurementCheck.why:Number.isFinite(value)?measurementCheck.hint:'اكتب الرقم فقط، بدون رمز الوحدة.');
});
el('beat-demo-play').addEventListener('click',async()=>{
  if(model?.id!=='phy-beat-frequency')return;
  pauseSweep();
  if(activeTone){stopTone();return;}
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C){txt('beat-demo-status','تشغيل الصوت غير متاح هنا؛ راقب غلاف الموجة في الرسم.');return;}
  let ctx;
  try{
    ctx=new C();
    const run={ctx,timer:null};activeTone=run;
    txt('beat-demo-play','أوقف الصوت');
    await ctx.resume();
    if(activeTone!==run)return;
    const now=ctx.currentTime, gain=ctx.createGain();
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(.04,now+.12);
    gain.gain.setValueAtTime(.04,now+2.7);
    gain.gain.linearRampToValueAtTime(0,now+3);
    gain.connect(ctx.destination);
    for(const freq of values){
      const node=ctx.createOscillator();node.type='sine';node.frequency.value=freq;
      node.connect(gain);node.start(now);node.stop(now+3);
    }
    txt('beat-demo-status','اسمع التغيّر الدوري في الشدّة، ثم قارنه بغلاف الموجة.');
    run.timer=setTimeout(stopTone,3100);
  }catch{
    if(activeTone?.ctx===ctx)stopTone();
    txt('beat-demo-status','تعذّر تشغيل الصوت. الرسم والقياس لا يزالان متاحين.');
  }
});
el('controls').addEventListener('input',e=>{if(e.target.dataset.slider!==undefined)commitValue(Number(e.target.dataset.slider),Number(e.target.value))});
el('controls').addEventListener('change',e=>{if(e.target.dataset.entry!==undefined)commitValue(Number(e.target.dataset.entry),e.target.valueAsNumber)});
function recordNumericPrediction(){
  const input=el('prediction-value');
  el('prediction-saved').hidden=false;
  if(!Number.isFinite(input.valueAsNumber)){txt('prediction-saved','اكتب قيمة رقمية أولًا.');input.focus();return;}
  prediction=input.valueAsNumber;
  txt('prediction-saved','توقّعك المسجّل: '+reading(prediction,model.output[1])+'. قارنه بالقياس بعد تسجيل القراءة.');
  renderRun();
}
el('prediction-record').addEventListener('click',recordNumericPrediction);
el('prediction-value').addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();recordNumericPrediction()}});
el('jump-to-challenge').addEventListener('click',()=>{
  const mount=el('challenge-mount');
  const target=mount.querySelector('.acx-controls')||mount;
  target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});
});
el('lab-retry').addEventListener('click',()=>route());
el('jump-to-application').addEventListener('click',()=>{
  el('lab-application').focus({preventScroll:true});
  el('lab-application').scrollIntoView({block:'start'});
});
el('jump-to-stage').addEventListener('click',()=>el('stage-title').focus());
el('jump-to-mission').addEventListener('click',()=>{el('missions').focus();el('missions').scrollIntoView({block:'center'});});
el('reveal').addEventListener('click',()=>{const show=el('answer').hidden;el('answer').hidden=!show;el('reveal').setAttribute('aria-expanded',String(show));txt('reveal',show?'أخفِ التفسير':'اقرأ التفسير')});
el('finish').addEventListener('click',()=>{if(!isReady())return;finished.add(model.id+':'+missionIndex);write(doneKey,JSON.stringify([...finished]));selectOptions();renderRun()});
el('challenge-pagination').addEventListener('click',event=>{
  const button=event.target.closest('button[data-batch]');
  if(!button)return;
  challengePage+=Number(button.dataset.batch);catalog();el('challenge-cards').querySelector('a')?.focus();
});
for(const id of ['back-to-library','challenge-back','lab-home'])el(id).addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  if(location.hash)history.pushState(null,'',location.pathname+location.search);
  route();
});
window.addEventListener('hashchange',route);
function suspend(){stopTone();pauseSweep()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
window.addEventListener('pagehide',suspend);
window.addEventListener('academy-tab-open',e=>{if(e.detail!=='discovery')suspend()});
window.addEventListener('academy-lab-reset',()=>route(false));
txt('model-total',number(models.length));txt('experiment-total',number(models.length*count));
drawBranches();drawTopics();route();
