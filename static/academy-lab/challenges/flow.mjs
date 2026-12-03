// Steady incompressible water. Sections A, B and C are measured just outside the test intervals.
const rounds = {
  intact: { label:'معايرة أنبوب سليم', area:[40,20,40], speed:[2,4,2], section:'none' },
  mystery: { label:'تشخيص الشبكة', area:[40,20,32], speed:[2,4,1.5], section:'bc' },
};
const names=['A','B','C'];
const labels={none:'لا يوجد تسرّب',ab:'بين A وB',bc:'بين B وC'};
const fmt=new Intl.NumberFormat('ar-u-nu-latn',{maximumFractionDigits:2});
const n=(v)=>fmt.format(v);
const showQ=(v)=>`${n(v)} لتر/ث`;
const discharge=(p,i)=>p.area[i]*p.speed[i]/10; // cm² × m/s × 0.1 = L/s.
const flowTotals=(p)=>names.map((_,i)=>discharge(p,i));
const color={
  ink:'var(--lab-scene-ink,#23364e)',
  muted:'var(--lab-scene-muted,#576d86)',
  outline:'var(--lab-scene-line,#a4b8cc)',
  water:'var(--lab-scene-blue,#2378db)',
  good:'var(--lab-scene-teal,#0f8a76)',
  paper:'var(--lab-scene-paper,#f7fbff)',
  warm:'#c75a30',
};
const line=(x1,y1,x2,y2,col=color.ink,w=2,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const txt=(x,y,text,fill=color.ink,size=14)=>`<text x="${x}" y="${y}" text-anchor="middle" direction="rtl" fill="${fill}" font-size="${size}" font-weight="700">${text}</text>`;
const pill=(x,y,w,text,fill)=>`<rect x="${x-w/2}" y="${y-18}" width="${w}" height="28" rx="14" fill="${fill}" opacity=".15"/>`+txt(x,y+1,text,color.ink,13);
const stations=[106,240,374];

function scene(p,state) {
  const y=136, widths=p.area.map(a=>39*Math.sqrt(a/40));
  const up=widths.map(w=>y-w/2), down=widths.map(w=>y+w/2), spot=304;
  const liquid=`M 44 ${up[0]} H 152 L 190 ${up[1]} H 278 L 328 ${up[2]} H 436 V ${down[2]} H 328 L 278 ${down[1]} H 190 L 152 ${down[0]} H 44 Z`;
  const revealed=state.solved && p.section!=='none';
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches??false;
  const tracer=(start,end,i)=>{
    const speed=p.speed[i], length=end-start, period=2.5/speed+0.25;
    return Array.from({length:4},(_,j)=>{
      const pos=start+length*j/4, a=y+(j%2?4:-4);
      return reduced
        ? `<circle cx="${pos}" cy="${a}" r="2.2" fill="${color.water}" opacity=".75"/>`
        : `<circle cx="${start}" cy="${a}" r="2.5" fill="${color.water}" opacity=".78"><animate attributeName="cx" values="${start};${end}" dur="${period}s" begin="-${period*j/4}s" repeatCount="indefinite"/></circle>`;
    }).join('');
  };
  const probe=(x,i)=>{
    const chosen=state.station===i, checked=state.matched.has(i);
    return line(x,91,x,up[i]+6,chosen?color.water:color.outline,2)+
      `<circle cx="${x}" cy="74" r="${chosen?17:14}" fill="${chosen?color.water:color.paper}" stroke="${checked?color.good:chosen?color.water:color.outline}" stroke-width="${checked?3:2}"/>`+
      txt(x,79,names[i],chosen?'#fff':color.ink,14)+
      (checked?txt(x,32,showQ(discharge(p,i)),color.good,14):'')+
      txt(x,down[i]+28,`قطر ${n(Math.sqrt(4*p.area[i]/Math.PI))} سم`,color.muted,13)+
      `<rect x="${x-27}" y="50" width="54" height="109" rx="14" fill="transparent" data-flow-svg-station="${i}" style="cursor:pointer"/>`;
  };
  const leak = !revealed?'':`
    <path d="M ${spot} ${down[1]-4} q -5 8 1 15 l 0 19" fill="none" stroke="${color.warm}" stroke-width="4" stroke-dasharray="4 4"/>
    <path d="M ${spot+1} ${down[1]+30} q -9 10 0 13 q 7 -2 0 -13 Z" fill="${color.warm}"/>
  `;
  return `<title>شبكة أنابيب تعليمية بثلاث محطات قياس</title>
    <rect x="2" y="2" width="476" height="236" rx="18" fill="${color.paper}" stroke="${color.outline}" stroke-opacity=".45"/>
    ${line(45,109,435,109,color.outline,1,'stroke-dasharray="5 5" opacity=".5"')}
    <path d="${liquid}" fill="${color.water}" opacity=".20"/><path d="${liquid}" fill="none" stroke="${color.ink}" stroke-width="2.3"/>
    ${tracer(54,156,0)}${tracer(188,278,1)}${tracer(328,428,2)}
    ${leak}
    ${stations.map(probe).join('')}
    ${state.solved? pill(240,222,190,labels[p.section],revealed?color.warm:color.good):txt(240,222,'اتجاه جريان الماء: من A إلى C',color.muted,14)}
  `;
}

const safeComplete = (saved)=>saved===true||saved?.completed===true||saved?.complete===true;
const newState=()=>({station:0,matched:new Set(),guess:null,prediction:null,solved:false});
const flowOptions=(correct)=>correct===8?[0.8,4,8,80]:[1.5,3.2,4.8,48];

export default {
  id:'flow',
  title:'هل ضاع الماء أم تغيّرت سرعته؟',
  tag:'تحقيق في الموائع',
  description:'اقرأ مجسّات أنبوب الحديقة، طابق كمية الماء المارّة في كل ثانية، ثم حدّد مقطع التسرّب من الدليل.',
  icon:'droplet',
  mount(root,{complete,saved}={}) {
    let level='intact', attempts={intact:newState(),mystery:newState()}, sent=safeComplete(saved);
    const released=()=>attempts.intact.solved;
    const data=()=>[rounds[level],attempts[level]];
    root.innerHTML=`
      <section class="acx-layout" dir="rtl" aria-label="تحقيق استمرارية الجريان">
        <div class="acx-stage">
          <p data-flow-progress class="acx-chip"></p>
          <h3 data-flow-heading>معايرة أنبوب سليم</h3>
          <p data-flow-story class="acx-note"></p>
          <svg data-flow-svg viewBox="0 0 480 240" role="img" aria-label="أنبوب بثلاث محطات؛ استخدم أزرار المحطات لسماع القراءات"></svg>
          <div class="acx-actions" aria-label="محطة القياس">
            <button type="button" class="acx-btn" data-flow-station="0" aria-pressed="true">محطة A</button>
            <button type="button" class="acx-btn" data-flow-station="1" aria-pressed="false">محطة B</button>
            <button type="button" class="acx-btn" data-flow-station="2" aria-pressed="false">محطة C</button>
          </div>
          <table aria-label="دفتر قراءات التصرف">
            <thead><tr><th scope="col">المحطة</th><th scope="col">التصرّف الموثّق</th></tr></thead>
            <tbody data-flow-readings></tbody>
          </table>
          <p class="acx-note">رسم مبسّط: عرض الأنبوب يمثّل قطره النسبي. مواقع التسرب الممكنة هي القطعتان بين المحطات.</p>
        </div>
        <div class="acx-controls">
          <h3>سجّل التصرّف عند كل محطة</h3>
          <fieldset data-flow-predict-group>
            <legend>توقّع قبل أن تقيس</legend>
            <p class="acx-note">في الأنبوب السليم، عند المحطة B التي مساحتها أصغر: هل يمر ماء أقلّ في الثانية من المحطة A؟</p>
            <div class="acx-actions">
              <button type="button" class="acx-btn" data-flow-predict="less" aria-pressed="false">أقل</button>
              <button type="button" class="acx-btn" data-flow-predict="same" aria-pressed="false">الكمية نفسها</button>
              <button type="button" class="acx-btn" data-flow-predict="more" aria-pressed="false">أكثر</button>
            </div>
          </fieldset>
          <p data-flow-gauge class="acx-result" aria-live="polite"></p>
          <p class="acx-note">التصرّف هو حجم الماء المارّ في الثانية. العلاقة: التصرّف = مساحة المقطع × السرعة المتوسطة. هنا المساحة بالسنتيمتر المربّع والسرعة بالمتر/ثانية، لذلك اقسم حاصل الضرب على 10 لتحصل على لتر/ثانية.</p>
          <div data-flow-options class="acx-actions" aria-label="اختر قراءة التصرف"></div>
          <fieldset data-flow-diagnosis>
            <legend>النتيجة: أين ضاع الماء؟</legend>
            <p data-flow-diagnosis-hint class="acx-note">وثّق التصرف عند المحطات الثلاث قبل الحكم.</p>
            <div class="acx-actions">
              <button type="button" class="acx-btn" data-flow-location="none" aria-pressed="false">لا تسرّب</button>
              <button type="button" class="acx-btn" data-flow-location="ab" aria-pressed="false">بين A وB</button>
              <button type="button" class="acx-btn" data-flow-location="bc" aria-pressed="false">بين B وC</button>
            </div>
            <div data-flow-loss-group hidden style="margin-top:8px">
              <p class="acx-note">كم لترًا يضيع في كل ثانية؟</p>
              <div class="acx-actions">
                <button type="button" class="acx-btn" data-flow-loss="0" aria-pressed="false">0 لتر/ث</button>
                <button type="button" class="acx-btn" data-flow-loss="3.2" aria-pressed="false">3.2 لتر/ث</button>
                <button type="button" class="acx-btn" data-flow-loss="4.8" aria-pressed="false">4.8 لتر/ث</button>
                <button type="button" class="acx-btn" data-flow-loss="8" aria-pressed="false">8 لتر/ث</button>
              </div>
            </div>
            <button type="button" class="acx-btn acx-primary" data-flow-check style="margin-top:8px">تحقّق من التشخيص</button>
          </fieldset>
          <p data-flow-feedback class="acx-result" role="status" aria-live="polite"></p>
          <p data-flow-explain class="acx-note" hidden></p>
          <p data-flow-reflect class="acx-note" hidden></p>
          <div class="acx-actions">
            <button type="button" class="acx-btn acx-primary" data-flow-next hidden>افتح شبكة العطل</button>
            <button type="button" class="acx-btn" data-flow-reset>أعد التحقيق</button>
          </div>
        </div>
      </section>`;
    const el=(key)=>root.querySelector(`[data-flow-${key}]`);
    const all=(key)=>root.querySelectorAll(`[data-flow-${key}]`);
    const write=(key,text)=>{el(key).textContent=text;};
    const tell=(text)=>write('feedback',text);
    const mark=(btn,on)=>btn.setAttribute('aria-pressed',String(on));
    const selected=()=>attempts[level].station;
    let lossChoice=null;
    function describe(p) {
      const [a,b,c]=flowTotals(p);
      if(p.section==='none')return `مرّت الكمية نفسها في الثانية عند A وB وC: ${showQ(a)}. عند B صارت المساحة نصف مساحتها عند A، فصارت السرعة ضعفها. لذلك بقي حاصل المساحة × السرعة ثابتًا. لا يوجد تسرّب.`;
      return `لم ينقص الماء بين A وB؛ كلاهما ${showQ(a)} رغم اختلاف السرعة. بين B وC نقص التصرّف من ${showQ(b)} إلى ${showQ(c)}، فالتسرّب يساوي الداخل ناقص الخارج، أي ${showQ(b-c)}. ينطبق الميزان هنا لأن الجريان مستقر ولا توجد فروع مقصودة أو خزانات بين المحطات.`;
    }
    function render() {
      const [p,s]=data(), i=s.station, correct=discharge(p,i), ready=s.matched.size===3;
      write('progress',level==='intact'?'1 من 2 · المعايرة':'2 من 2 · شبكة العطل');
      write('heading',p.label);
      write('story',level==='intact'
        ? 'قبل البحث عن العطل، اضبط فكرتك عن الأنبوب الضيّق. هل يمرّ فيه ماء أقل إذا تحرّك الماء أسرع؟'
        : 'شبكة الحديقة لا تحتوي على مخارج مقصودة بين المجسّات. احسب قراءة كل محطة ثم حدّد مكان النقص وكمّيته.');
      el('svg').innerHTML=scene(p,s);
      el('predict-group').hidden=level!=='intact';
      all('predict').forEach(btn=>{
        btn.disabled=s.solved;
        mark(btn,btn.dataset.flowPredict===s.prediction);
      });
      all('station').forEach(btn=>mark(btn,Number(btn.dataset.flowStation)===i));
      write('gauge',`محطة ${names[i]}: المساحة ${n(p.area[i])} سم²، والسرعة ${n(p.speed[i])} م/ث.`);
      el('readings').innerHTML=names.map((name,k)=>`<tr><th scope="row">${name}</th><td>${s.matched.has(k)?showQ(discharge(p,k))+' ✓':'بانتظار المطابقة'}</td></tr>`).join('');
      el('options').innerHTML=flowOptions(correct).map(v=>`<button type="button" class="acx-btn" data-flow-rate="${v}" ${s.matched.has(i)?'disabled':''} aria-pressed="${s.matched.has(i)&&v===correct}">${showQ(v)}</button>`).join('');
      write('diagnosis-hint',ready?'قارن مقدار الماء قبل كل قطعة وبعدها. التغيّر في السرعة وحده لا يكفي.':'وثّق التصرّف عند المحطات الثلاث قبل الحكم.');
      all('location').forEach(btn=>{btn.disabled=!ready||s.solved;mark(btn,btn.dataset.flowLocation===s.guess);});
      const loss=el('loss-group');
      loss.hidden=level!=='mystery'||!ready;
      all('loss').forEach(btn=>{btn.disabled=s.solved||loss.hidden;mark(btn,lossChoice===Number(btn.dataset.flowLoss));});
      el('check').disabled=!ready||s.solved;
      el('explain').hidden=!s.solved;
      write('explain',s.solved?describe(p):'');
      const reflect=level==='intact'&&s.solved&&s.prediction
        ? s.prediction==='same' ? 'طابق توقّعك القياس: ضيق المقطع غيّر السرعة، لا كمية الماء المارة.'
          : 'القياس غيّر توقّعك: تضاعف السرعة عند B عوّض نقص المساحة إلى النصف.'
        : level==='mystery'&&s.solved ? 'انقل الفكرة: في شبكة فيها تفرّع مقصود، اطرح مجموع تصرّفات المخارج من المداخل قبل أن تنسب الفرق إلى تسرّب.' : '';
      write('reflect',reflect);
      el('reflect').hidden=!reflect;
      el('next').hidden=level!=='intact'||!released();
    }
    function select(i) {
      if(!Number.isInteger(i)||i<0||i>=names.length||i===selected())return;
      data()[1].station=i;
      tell(data()[1].solved?'يمكنك مراجعة المجسّات بعد الحل.':`انتقلت إلى محطة ${names[i]}. اقرأ المساحة والسرعة.`);
      render();
    }
    function matching(v) {
      const [p,s]=data(), i=s.station;
      if(s.matched.has(i))return;
      if(v!==discharge(p,i)){
        const a=p.area[i], speed=p.speed[i], product=a*speed;
        let hint=`في المحطة ${names[i]} استخدم المساحة ${n(a)} والسرعة ${n(speed)} معًا، وليس واحدة منهما فقط. انظر للوحدات قبل تسجيل الناتج.`;
        if(Math.abs(v-product)<1e-8)hint=`حاصل الضرب ${n(product)} صحيح كخطوة أولى. بقي التحويل: اقسم هذا الناتج على 10 لتحصل على لتر/ثانية.`;
        else if(Math.abs(v-speed)<1e-8)hint=`${n(speed)} هي السرعة بالمتر/ثانية، وليست حجم الماء المارّ. اضربها في مساحة المقطع، ثم حوّل إلى لتر/ثانية.`;
        else if(v<discharge(p,i)/2)hint='تأكّد أنك تقسم على 10 مرة واحدة بعد الضرب. القسمة مرتين تصغّر القراءة عشرة أضعاف.';
        tell(hint);return;
      }
      s.matched.add(i);
      tell(s.matched.size===3?'طابقت القراءات الثلاث. الآن اختر الموضع الذي انخفض فيه التصرّف، أو اختر عدم وجود تسرّب.':`قراءة ${names[i]} صحيحة وسُجّلت. انتقل إلى محطة أخرى.`);
      render();
      if(s.matched.size===3)el('diagnosis-hint').setAttribute('aria-live','polite');
      const next=[...all('station')].find(btn=>!s.matched.has(Number(btn.dataset.flowStation)));
      (next??root.querySelector('[data-flow-location]'))?.focus();
    }
    all('predict').forEach(btn=>btn.addEventListener('click',()=>{
      const state=attempts.intact;
      if(level!=='intact'||state.solved)return;
      state.prediction=btn.dataset.flowPredict;
      all('predict').forEach(b=>mark(b,b===btn));
      tell('سجّلنا توقّعك. قارن تصرّف A مع B بعد الحساب، ثم راجع توقّعك.');
    }));
    all('station').forEach(btn=>btn.addEventListener('click',()=>select(Number(btn.dataset.flowStation))));
    el('svg').addEventListener('click',(ev)=>{
      const target=ev.target.closest?.('[data-flow-svg-station]');
      if(target)select(Number(target.dataset.flowSvgStation));
    });
    el('options').addEventListener('click',(ev)=>{
      const target=ev.target.closest?.('[data-flow-rate]');
      if(target&&!target.disabled)matching(Number(target.dataset.flowRate));
    });
    function paintSelections(s) {
      all('location').forEach(btn=>mark(btn,btn.dataset.flowLocation===s.guess));
      all('loss').forEach(btn=>mark(btn,lossChoice===Number(btn.dataset.flowLoss)));
    }
    all('location').forEach(btn=>btn.addEventListener('click',()=>{
      const s=data()[1];if(s.solved||s.matched.size<3)return;
      s.guess=btn.dataset.flowLocation;paintSelections(s);
    }));
    all('loss').forEach(btn=>btn.addEventListener('click',()=>{
      const s=data()[1];if(s.solved||s.matched.size<3||level!=='mystery')return;
      lossChoice=Number(btn.dataset.flowLoss);paintSelections(s);
    }));
    el('check').addEventListener('click',()=>{
      const [p,s]=data();
      if(s.solved||s.matched.size!==3)return;
      if(!s.guess){tell('اختر أولًا موقع التسرّب، أو اختر «لا تسرّب».');return;}
      if(s.guess!==p.section){
        const [a,b,c]=flowTotals(p);
        tell(s.guess==='ab'&&a===b ? `بين A وB بقي التصرّف ${showQ(a)} في المحطتين. ما الذي يبيّنه الفرق بين B وC؟`
          : s.guess==='none'&&b!==c ? `الكمية عند B هي ${showQ(b)}، لكن C سجّلت ${showQ(c)}. ابحث عن القطعة التي تقع بين هاتين القراءتين.`
          : 'قارن التصرّف قبل القطعة وبعدها، لا السرعة وحدها. أي قياسين في دفتر القراءات غير متساويين؟');
        return;
      }
      if(level==='mystery'){
        if(lossChoice===null){tell('حدّدت القطعة الصحيحة. اختر الآن كمية الماء التي تضيع كل ثانية.');return;}
        const [a,b,c]=flowTotals(p);
        const expected=p.section==='ab'?a-b:b-c;
        if(Math.abs(lossChoice-expected)>1e-9){
          tell(lossChoice===c ? `${showQ(c)} هي التي وصلت إلى C، لا الكمية المفقودة. اطرحها من الكمية الداخلة إلى القطعة.`
            : lossChoice===b ? `${showQ(b)} هي التي دخلت القطعة. اطرح ما وصل إلى C حتى تجد المفقود.`
            : 'الموضع صحيح، لكن الكمية المفقودة هي الداخل ناقص الخارج. ارجع إلى قراءتَي B وC في دفتر القياس.');
          return;
        }
      }
      s.solved=true;
      tell(level==='intact'?'صحيح، لا تسرّب في الأنبوب الأول. افتح شبكة العطل واختبر قدرتك على تتبّع الماء.':'شُخّص العطل: التسرّب بين B وC ومقداره 3.2 لتر/ث. يُظهر الرسم موقعًا تمثيليًا داخل القطعة، لأن القياسات تحدّد القطعة لا النقطة الدقيقة.');
      render();
      if(level==='intact')el('next').focus();
      if(level==='mystery'&&released()&&!sent){sent=true;if(typeof complete==='function')complete();}
    });
    el('next').addEventListener('click',()=>{
      if(!released())return; level='mystery';lossChoice=null;
      tell('وصل بلاغ عن فقد ماء. ابدأ بالمحطة A ثم قارن قراءة كل جزء.');render();all('station')[0]?.focus();
    });
    el('reset').addEventListener('click',()=>{
      level='intact';attempts={intact:newState(),mystery:newState()};lossChoice=null;
      tell('بدأت جولة جديدة. اختر قراءة محطة A.');render();
    });
    tell(sent?'أنهيته سابقًا. يمكنك إجراء تحقيق جديد ومقارنة القراءات.':'تخيّل أن كل مجسّ يسلّمك قياسين. احسب التصرّف لتعرف إن كان الماء يختفي فعلًا.');
    render();
  },
};
