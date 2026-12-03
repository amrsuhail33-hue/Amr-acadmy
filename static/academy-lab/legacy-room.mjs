// A conceptual room-planning exercise, not a building code or construction specification.
const room = {x:0,y:0,w:4.4,h:3.6};
const route = {x:.55,y:0,w:.9,h:3.6};
const sizes={desk:[1.2,.6],shelf:[.8,.4]};
const slots={
  desk:[
    {id:'route',label:'بجوار المدخل',x:.85,y:2.4},
    {id:'wall',label:'عند الجدار الأيمن',x:2.75,y:.55},
    {id:'outside',label:'ملاصق للجدار السفلي',x:2.55,y:2.75}
  ],
  shelf:[
    {id:'near-door',label:'داخل الممر',x:.62,y:2.7},
    {id:'near-chair',label:'خلف المكتب',x:3.10,y:1.4},
    {id:'top',label:'أعلى يمين الغرفة',x:3.10,y:.05}
  ]
};
const names={desk:'المكتب',shelf:'الرفّ'};
const ink='var(--lab-scene-ink,var(--text-main,#14263b))';
const paper='var(--lab-scene-paper,var(--bg-card,#fff))';
const line='var(--lab-scene-line,var(--border,#bacbdd))';
const muted='var(--lab-scene-muted,var(--text-muted,#576e86))';
const blue='var(--lab-scene-blue,var(--primary,#3163ef))';
const teal='var(--lab-scene-teal,#0f8b75)';
const warm='#b45336';
const number=new Intl.NumberFormat('ar-u-nu-latn',{maximumFractionDigits:2});
const fmt=x=>number.format(x);
const rectFor=(type,id)=>{
  const s=slots[type].find(x=>x.id===id);
  return s ? {x:s.x,y:s.y,w:sizes[type][0],h:sizes[type][1]} : null;
};
const overlap=(a,b)=>Boolean(a&&b&&a.x<b.x+b.w-1e-8&&b.x<a.x+a.w-1e-8&&a.y<b.y+b.h-1e-8&&b.y<a.y+a.h-1e-8);
const contained=(b)=>b.x>=0&&b.y>=0&&b.x+b.w<=room.w+1e-8&&b.y+b.h<=room.h+1e-8;
const chairSpace=(d)=>d&&{x:d.x,y:d.y+d.h,w:d.w,h:.8};

function assess(positions){
  const desk=rectFor('desk',positions.desk), shelf=rectFor('shelf',positions.shelf), chair=chairSpace(desk);
  if(!desk||!shelf)return {ok:false,message:'اختر موضعًا للمكتب وموضعًا للرفّ لتتمكّن من فحص المخطط.'};
  const issues=[];
  if(!contained(desk)||!contained(shelf))issues.push('إحدى قطع الأثاث تتجاوز جدار الغرفة. راجع حوافّ مستطيلها.');
  if(!contained(chair))issues.push('المكتب داخل الغرفة، لكن مساحة سحب الكرسي تتجاوز الجدار. انقل المكتب بعيدًا عن الجدار السفلي.');
  if(overlap(desk,shelf))issues.push('مستطيلا المكتب والرفّ يتداخلان. انقل إحدى القطعتين.');
  if(overlap(shelf,chair))issues.push('الرفّ يحجز جزءًا من مساحة سحب الكرسي خلف المكتب. جرّب موضعًا آخر للرفّ.');
  if(overlap(desk,route)||overlap(shelf,route)||overlap(chair,route))issues.push('الممر يجب أن يبقى خاليًا بعرض 0.9 م. ابحث عن المستطيل الذي يدخل في المساحة المظللة.');
  return {ok:issues.length===0,message:issues.join(' ')};
}

const css=`<style>
.acx-room{margin-block:1rem}
.acx-room .acx-stage,.acx-room .acx-controls{min-width:0}
.acx-room .room-plan{margin:0}.acx-room .room-plan svg{width:100%;height:auto;display:block}
.acx-room .room-steps{display:flex;gap:.4rem;flex-wrap:wrap;margin:.5rem 0}
.acx-room [data-room-feedback]{margin-top:.65rem}.acx-room [hidden]{display:none!important}
.acx-room [data-room-scale],.acx-room [data-room-answer]{box-sizing:border-box;min-height:42px;padding:.4rem .65rem;border:1px solid ${line};border-radius:10px;max-width:100%;font:inherit;color:${ink};background:${paper}}
.acx-room [data-room-answer]{width:7rem}
</style>`;

function renderPlan(state){
  const ux=76,uy=51, scale=64;
  const px=x=>ux+x*scale, py=y=>uy+y*scale;
  const desc=(x,y,word,color=muted,size=13)=>`<text x="${x}" y="${y}" text-anchor="middle" direction="rtl" fill="${color}" font-size="${size}" font-weight="700">${word}</text>`;
  const area=(r,fill,stroke,opacity=1,extra='')=>`<rect x="${px(r.x)}" y="${py(r.y)}" width="${r.w*scale}" height="${r.h*scale}" rx="3" fill="${fill}" fill-opacity="${opacity}" stroke="${stroke}" ${extra}/>`;
  const desk=rectFor('desk',state.desk),shelf=rectFor('shelf',state.shelf),chair=chairSpace(desk);
  const obstacle=[desk,shelf,chair].some(r=>overlap(r,route));
  const walls= `<path d="M${px(route.x)} ${py(3.6)} H${px(0)} V${py(0)} H${px(4.4)} V${py(3.6)} H${px(route.x+route.w)}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
  const labels=(r,label,color)=>r?desc(px(r.x+r.w/2),py(r.y+r.h/2)+4,label,color,12):'';
  return `<svg viewBox="0 0 430 355" role="img" aria-label="مخطط الغرفة والأثاث ومساحة الحركة">
    <rect x="2" y="2" width="426" height="351" rx="18" fill="${paper}" stroke="${line}"/>
    ${area(room,paper,line)}
    ${[.5,1,1.5,2,2.5,3,3.5,4].map(x=>`<line x1="${px(x)}" x2="${px(x)}" y1="${py(0)}" y2="${py(3.6)}" stroke="${line}" stroke-opacity=".55"/>`).join('')}
    ${[.5,1,1.5,2,2.5,3,3.5].map(y=>`<line x1="${px(0)}" x2="${px(4.4)}" y1="${py(y)}" y2="${py(y)}" stroke="${line}" stroke-opacity=".55"/>`).join('')}
    ${area(route,obstacle?warm:teal,obstacle?warm:teal,.16,'stroke-width="2" stroke-dasharray="4 3"')}
    ${labels({x:route.x,y:.15,w:route.w,h:.32},'الممر',ink)}
    ${walls}
    ${chair?area(chair,blue,!contained(chair)||overlap(chair,shelf)||overlap(chair,route)?warm:blue,.08,'stroke-width="2" stroke-dasharray="4 3"')+labels(chair,'سحب الكرسي',ink):''}
    ${desk?area(desk,blue,overlap(desk,route)?warm:blue,.22,'stroke-width="2"')+labels(desk,'المكتب',ink):''}
    ${shelf?area(shelf,teal,overlap(shelf,route)||overlap(shelf,chair)?warm:teal,.28,'stroke-width="2"')+labels(shelf,'الرفّ',ink):''}
    ${desc(215,36,'غرفة: 4.4 م × 3.6 م',ink)}
    ${desc(px(1),309,'المدخل',ink)}
    ${desc(215,335,'كل مربع من الشبكة 0.5 م × 0.5 م',muted)}
  </svg>`;
}

export function mountLegacyRoom(root,{complete}={}){
  let state={desk:null,shelf:null}, layoutOK=false,done=false;
  root.innerHTML=`<section class="acx-room acx-mount" dir="rtl" aria-label="تحدي مخطط غرفة الدراسة">${css}
    <div class="acx-layout">
      <div class="acx-stage">
        <span class="acx-chip">نشاط · العمارة والتخطيط</span>
        <h3>رتّب غرفة الدراسة من غير أن تسدّ الممر</h3>
        <figure class="room-plan"><div data-room-plan></div><figcaption class="acx-note">المستطيل المتقطّع خلف المكتب مساحة حركة للكرسي، وليس قطعة أثاث. الشبكة للمقارنة على الشاشة، لا للقياس بمسطرة على الشاشة.</figcaption></figure>
        <p data-room-summary class="acx-note"></p>
      </div>
      <div class="acx-controls">
        <p class="acx-note"><strong>المهمة:</strong> اختر مكانًا لمكتب <bdi>1.2 × 0.6 m</bdi> ورفّ <bdi>0.8 × 0.4 m</bdi>. اترك الممر <bdi>0.9 m</bdi> خاليًا ومسافة <bdi>0.8 m</bdi> خلف المكتب لسحب الكرسي. هذه أبعاد التحدّي فقط، وليست اشتراطات بناء.</p>
        ${Object.entries(slots).map(([type,options])=>`<fieldset><legend>مكان ${names[type]}</legend><div class="acx-actions">${options.map(s=>`<button type="button" class="acx-btn" data-room-piece="${type}" data-room-slot="${s.id}" aria-pressed="false">${s.label}</button>`).join('')}</div></fieldset>`).join('')}
        <div class="acx-actions"><button type="button" class="acx-btn acx-primary" data-room-check>افحص المساحات</button><button type="button" class="acx-btn" data-room-reset>أعد التخطيط</button></div>
        <p data-room-feedback class="acx-result" role="status">اختر المواضع ثم افحص المساحات.</p>
        <form data-room-quiz hidden>
          <fieldset>
            <legend>حوّل إلى مقياس الرسم</legend>
            <p class="acx-note">كم يبلغ طول المكتب الذي طوله <bdi>1.2 m</bdi> على مخطط مطبوع؟</p>
            <label>المقياس <select data-room-scale><option value="50">1:50</option><option value="25">1:25</option></select></label>
            <p data-room-scale-rule class="acx-note"></p>
            <div class="acx-actions">
              <label>طول المكتب على الورق بالسنتيمتر <input type="number" min="0" step="any" required data-room-answer inputmode="decimal"></label>
              <button type="submit" class="acx-btn acx-primary" data-room-submit>تحقّق من القياس</button>
            </div>
            <p data-room-scale-note class="acx-note" role="status"></p>
          </fieldset>
        </form>
      </div>
    </div>
  </section>`;
  const get=key=>root.querySelector(`[data-room-${key}]`);
  const buttons=[...root.querySelectorAll('[data-room-piece]')];
  const say=text=>{get('feedback').textContent=text;};
  const scaleNote=text=>{get('scale-note').textContent=text;};
  const scaleRule=()=>{get('scale-rule').textContent=`كل سنتيمتر على الورق يساوي ${fmt(Number(get('scale').value))} سم في الواقع. وحّد الوحدات قبل القسمة.`;};
  const render=()=>{
    get('plan').innerHTML=renderPlan(state);
    get('summary').textContent=['desk','shelf'].map(type=>`${names[type]}: ${slots[type].find(s=>s.id===state[type])?.label||'لم يختر موضعه بعد'}`).join(' · ');
    for(const btn of buttons)btn.setAttribute('aria-pressed',String(state[btn.dataset.roomPiece]===btn.dataset.roomSlot));
    get('quiz').hidden=!layoutOK;
    scaleRule();
  };
  for(const btn of buttons)btn.addEventListener('click',()=>{
    state[btn.dataset.roomPiece]=btn.dataset.roomSlot;
    layoutOK=false; get('answer').value=''; scaleNote('');
    render(); say('حرّكت قطعة على المخطط. افحص الممر ومساحة سحب الكرسي.');
  });
  get('check').addEventListener('click',()=>{
    const result=assess(state);layoutOK=result.ok;render();
    say(result.ok?'الممر خالٍ ومساحة الكرسي متاحة. بقي أن تحسب طول المكتب على الورق.':result.message);
    if(result.ok)get('scale').focus();
  });
  get('scale').addEventListener('change',()=>{get('answer').value='';scaleRule();scaleNote('تغيّر المقياس. 1.2 م في الواقع ما زالت 120 سم؛ استخدم معامل المقياس الجديد.');});
  get('quiz').addEventListener('submit',event=>{
    event.preventDefault();
    if(!layoutOK)return;
    const divisor=Number(get('scale').value),guess=get('answer').valueAsNumber,expected=120/divisor;
    if(!Number.isFinite(guess)||Math.abs(guess-expected)>.03){
      scaleNote(Math.abs(guess-(1.2/divisor))<.001
        ? 'قسّمت باستخدام الأمتار. المطلوب سنتيمترات على الورق: حوّل 1.2 م إلى 120 سم أولًا.'
        : `قسّم طول المكتب الحقيقي بالسنتيمتر (120 سم) على ${fmt(divisor)}، ولا تضرب.`);
      return;
    }
    scaleNote(`صحيح: 120 ÷ ${fmt(divisor)} = ${fmt(expected)} سم. جرّب المقياس الآخر: طول المكتب الحقيقي ثابت، لكن طوله على الورق يتغيّر.`);
    if(!done){done=true;if(typeof complete==='function')complete();}
  });
  get('reset').addEventListener('click',()=>{
    state={desk:null,shelf:null};layoutOK=false;get('answer').value='';get('scale').value='50';
    scaleNote('');say('عاد المخطط فارغًا. اختر موضعَي المكتب والرفّ مجددًا.');render();
  });
  render();
}
export default mountLegacyRoom;
