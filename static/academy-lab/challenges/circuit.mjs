const CURRENT_LIMIT = .60;
const TARGET_WATTS = 1.20;
const NUM = new Intl.NumberFormat('ar-u-nu-latn', {maximumFractionDigits: 3});
const number = x => NUM.format(x);
const unit = (x, symbol) => `<bdi>${number(x)} ${symbol}</bdi>`;
const names = {open:'غير مكتملة', series:'توصيل على التوالي', parallel:'توصيل على التوازي'};
const color = {
  ink: 'var(--lab-scene-ink, #183054)', muted:'var(--lab-scene-muted, #475978)', line:'var(--lab-scene-line, #cbd5e1)',
  paper:'var(--lab-scene-paper, #f8fafc)', teal:'var(--lab-scene-teal, #0d9488)', blue:'var(--lab-scene-blue, #2563eb)',
  warm:'#f59e0b', warmDark:'#985210'
};

function bench({voltage, resistance, wiring}, fault) {
  let demand = 0, vA = 0, vB = 0;
  if (wiring === 'series' && !fault) {
    demand = voltage / (2 * resistance);
    vA = vB = voltage / 2;
  } else if (wiring === 'parallel') {
    demand = voltage / resistance * (fault ? 1 : 2);
    vA = fault ? 0 : voltage;
    vB = voltage;
  }
  // The classroom source disconnects on an over-limit test. Each new test resets it.
  const tripped = demand > CURRENT_LIMIT;
  if (tripped) vA = vB = 0;
  return {fault, demand, tripped, total:tripped ? 0 : demand, vA, vB,
    pA:vA * vA / resistance, pB:vB * vB / resistance};
}

const path = (d, color, width=3, extras='') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extras}/>`;
const text = (x,y,s,c=color.ink,size=16,dir='rtl',bold=false) =>
  `<text x="${x}" y="${y}" direction="${dir}" unicode-bidi="embed" text-anchor="middle" font-size="${size}" fill="${c}" ${bold?'font-weight="700"':''}>${s}</text>`;
const circle = (x,y,r,fill,stroke='none',w=1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;

function lamp(x,y,label,power,vertical) {
  const {paper,line,ink,warm,warmDark,muted} = color;
  const lit = power > 0, strong = power >= TARGET_WATTS;
  const glowRadius = Math.min(44, 28 + Math.sqrt(power)*10);
  const halo = lit ? `<circle cx="${x}" cy="${y}" r="${glowRadius}" fill="${warm}" opacity="${strong?.17:.088}"/>` : '';
  const stroke = lit ? warmDark : ink;
  const symbol = `M${x-10} ${y-10}l20 20m-20 0 20-20`;
  return halo + circle(x,y,22,lit?'#fff1cb':paper,lit?warm:line,3) + path(symbol,stroke,2) +
    (vertical ?
      text(x+47,y-6,label,ink,19,'ltr',true) +
      text(x+47,y+14,lit?(strong?'مضيء':'خافت'):'منطفئ',lit? (strong?color.teal:muted):muted,12) :
      text(x,y-46,label,ink,19,'ltr',true) +
      text(x,y+44,lit?(strong?'مضيء':'خافت'):'منطفئ',lit? (strong?color.teal:muted):muted,12));
}

function schematic({voltage,resistance,wiring}, reading) {
  const {paper,ink,muted,line,teal,blue,warm} = color;
  const power= reading ?? {fault:false,tripped:false,total:0,vA:0,vB:0,pA:0,pB:0};
  const fault = power.fault, live = power.total > 0, base = live ? teal : muted;
  let route;
  if (wiring === 'series') {
    route = path('M72 138V83H175 M219 83H256',base) +
      path(fault?'M286 83H338':'M256 83H338',base) +
      path('M382 83H432V233H72V164',base) +
      (fault ? path('M256 83l22 -16',warm,3)+circle(256,83,4,warm)+circle(286,83,4,warm) : '') +
      lamp(197,83,'A',power.pA,false)+lamp(360,83,'B',power.pB,false);
  } else {
    const open = wiring === 'open';
    const aWire = fault || open ? muted : base;
    route = path(open?'M72 138V83H133 M177 83H397':'M72 138V83H397',base) +
      path('M72 164V233H397',base) +
      path(fault?'M233 83V125 M233 169V184 M233 208V233':'M233 83V125 M233 169V233',aWire) +
      path('M397 83V125 M397 169V233',base)+
      circle(233,83,4,aWire)+circle(233,233,4,aWire)+circle(397,83,4,base)+circle(397,233,4,base)+
      (fault ? path('M233 184l15 18',warm,3)+circle(233,184,4,warm)+circle(233,208,4,warm) : '') +
      (open ? path('M133 83l31 -15',warm,3)+circle(133,83,4,warm)+circle(177,83,4,warm) : '') +
      lamp(233,147,'A',power.pA,true)+lamp(397,147,'B',power.pB,true);
  }
  const liveLabel=!reading?'بانتظار اختبار اللوحة':power.tripped?'الحماية فصلت التغذية':live?'تيار يمر في الدائرة':'لا يمر تيار';
  return `<svg viewBox="0 0 490 285" role="img" aria-label="مخطط دائرة: ${names[wiring]}، ${liveLabel}" xmlns="http://www.w3.org/2000/svg">
    <defs><pattern id="acx-circuit-grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0v18" fill="none" stroke="${line}" opacity=".34"/></pattern></defs>
    <rect x="1" y="1" width="488" height="283" rx="16" fill="${paper}" stroke="${line}"/><rect x="2" y="2" width="486" height="281" rx="15" fill="url(#acx-circuit-grid)"/>
    ${route}
    ${path('M52 138h40 M60 164h24',ink,3.5)}
    ${text(45,140,'+',blue,18,'ltr',true)+text(48,168,'−',ink,16,'ltr',true)+text(72,192,`${number(voltage)} V`,ink,17,'ltr',true)}
    ${text(246,22,names[wiring],ink,15,'rtl',true)}
    ${wiring === 'open' ? text(150,58,'فجوة',muted,12) : ''}
    ${fault && wiring === 'series' ? text(277,56,'فُتح مسار أ',muted,12) : ''}
    ${fault && wiring === 'parallel' ? text(287,200,'فرع أ مفتوح',muted,12) : ''}
    ${text(122,263,`${number(resistance)} Ω`,muted,14,'ltr',true)}
    ${text(337,263,liveLabel,power.tripped?ink:live?teal:muted,15,'rtl',true)}
    </svg>`;
}

function explain({wiring}, reading) {
  if (wiring === 'open') return 'الدائرة غير مكتملة: الفجوة تمنع وجود مسار كامل من البطارية وإليها، لذلك التيار صفر.';
  if (reading.tripped) return `صفر الآن لا يعني أن التوصيل مُفصَل: الدائرة طلبت ${number(reading.demand)} أمبير، فوق حدّ ${number(CURRENT_LIMIT)} أمبير، فقطعت الحماية التغذية. جرّب رفع المقاومة أولًا، ثم قِس التوصيلَين بالإعداد الجديد.`;
  if (reading.fault && wiring === 'series') return 'فتح مسار المصباح أ قطع الطريق الوحيد للتيار. لهذا انطفأ المصباح ب أيضًا، رغم أنه سليم.';
  if (reading.fault && wiring === 'parallel') return `فتح فرع أ قطع التيار فيه فقط. ما زال للمصباح ب مسار كامل مع البطارية.${reading.pB < TARGET_WATTS?' لكنه خافت لأن قدرته أقل من المطلوب.':''}`;
  if (wiring === 'series') return `يمر التيار نفسه في المصباحين: ${number(reading.total)} أمبير. لأنهما متماثلان، يأخذ كل مصباح ${number(reading.vA)} فولت، أي نصف جهد البطارية. اختبر فتح أ لترى ماذا يحدث لب في المسار الواحد.`;
  return `في التوازي يصل جهد البطارية كاملًا إلى كل مصباح. تيار البطارية ${number(reading.total)} أمبير هو مجموع تياري الفرعين.${reading.pA < TARGET_WATTS ? ' المصباحان يعملان، لكن ضعْف القدرة يعني أنهما لا يحققان حد الإضاءة المطلوب. غيّر إعدادًا واحدًا ثم أعد القياس.' : ' المصباحان ضمن الحد المطلوب. اختبر فتح مسار أ مع بقاء بقية الإعدادات.'}`;
}

export default {
  id:'circuit',
  title:'شغّل مصباحَي الممر',
  tag:'مختبر توصيل',
  description:'ركّب دائرة افتراضية على لوحة اختبار. أضئ المصباحين، ثم افتح أحد المسارات وحاول إبقاء المصباح الآخر مضيئًا.',
  icon:'lightbulb',
  mount(root, {complete = () => {}, saved = false} = {}) {
    root.innerHTML = `<div class="acx-circuit">
      <style>
        .acx-circuit .acx-circuit-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}
        .acx-circuit [data-circuit-compare] tbody tr[data-active=true]{background:var(--primary-light)}
        .acx-circuit .acx-circuit-fields select{display:block;width:100%;max-width:100%;min-height:42px;padding:.35rem;border:1px solid var(--border,#cbd5e1);border-radius:8px;background:var(--bg-card,#f8fafc);color:var(--text-main,#183054);font:inherit}
        .acx-circuit .acx-circuit-meters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.4rem;margin:0}
        .acx-circuit .acx-circuit-meters>div{padding:.5rem;border:1px solid var(--border,#cbd5e1);border-radius:8px;min-width:0}
        .acx-circuit .acx-circuit-meters dt{font-size:.77rem;color:var(--text-muted,#475978)}
        .acx-circuit .acx-circuit-meters dd{margin:0;font-size:.89rem;font-weight:760}
        .acx-circuit .acx-circuit-meters small{color:var(--text-muted,#475978);font-size:.71rem;display:block}
        .acx-circuit [data-circuit-compare] tr th{font-weight:750}
        .acx-circuit [data-circuit-compare] small{display:block;color:var(--text-muted,#475978)}
        .acx-circuit [data-circuit-checks]{padding-inline-start:1.3rem;font-size:.85rem;line-height:1.55}
        .acx-circuit [data-circuit-checks] li[data-ok=true]{color:var(--lab-scene-teal,#08796d);font-weight:750}
        .acx-circuit details{margin-top:.8rem}
        .acx-circuit details summary{font-weight:760;cursor:pointer}
      </style>
      <div class="acx-layout">
        <section class="acx-stage" aria-label="لوحة الدائرة وأجهزة القياس">
          <span class="acx-chip" data-circuit-progress>1 من 3 · قارن التوصيلَين</span>
          <div data-circuit-art></div>
          <dl class="acx-circuit-meters">
            <div><dt>تيار البطارية</dt><dd data-circuit-amps>لم يُقَس</dd></div>
            <div><dt>المصباح أ</dt><dd data-circuit-lamp-a>لم يُقَس</dd><small data-circuit-volts-a></small></div>
            <div><dt>المصباح ب</dt><dd data-circuit-lamp-b>لم يُقَس</dd><small data-circuit-volts-b></small></div>
          </dl>
          <h4>دفتر القياس</h4>
          <p class="acx-note">هذا الدفتر يجمّع القياسات للجهد والمقاومة الظاهرَين الآن. ثبّتهما عندما تقارن التوالي بالتوازي حتى يكون التوصيل هو المتغيّر الوحيد.</p>
          <table data-circuit-compare aria-label="قراءات التوالي والتوازي عند الإعداد نفسه">
            <thead><tr><th scope="col">التوصيل</th><th scope="col">التيار</th><th scope="col">أ · ب</th></tr></thead>
            <tbody data-circuit-log></tbody>
          </table>
        </section>
        <section class="acx-controls" aria-label="تجميع الدائرة واختبارها">
          <p><strong>المهمة:</strong> حافظ على إضاءة مصباحَي الممر: قدرة ${unit(TARGET_WATTS,'W')} على الأقل لكل مصباح، وتيار بطارية لا يتجاوز ${unit(CURRENT_LIMIT,'A')}. بعدها افتح مسار أ وتحقّق من أن مصباح ب يظل مضيئًا.</p>
          <p class="acx-note"><strong>ابدأ هكذا:</strong> اختر تواليًا واضغط «شغّل وقِس». كرّر بالتوازي دون تغيير الجهد أو المقاومة. بعد ذلك قِس ما يحدث عند فتح مسار أ.</p>
          <div class="acx-circuit-fields">
            <label>جهد البطارية<select data-circuit-voltage><option value="3">3 فولت</option><option value="6" selected>6 فولت</option></select></label>
            <label>مقاومة كل مصباح<select data-circuit-load><option value="12" selected>12 أوم</option><option value="24">24 أوم</option></select></label>
          </div>
          <fieldset>
            <legend>1. اختر مسار الأسلاك</legend>
            <div class="acx-actions">
              <button type="button" class="acx-btn" data-circuit-wire="open" aria-pressed="true">افصل سلكًا</button>
              <button type="button" class="acx-btn" data-circuit-wire="series" aria-pressed="false">توالٍ</button>
              <button type="button" class="acx-btn" data-circuit-wire="parallel" aria-pressed="false">توازٍ</button>
            </div>
          </fieldset>
          <fieldset>
            <legend>2. اختبر الدائرة</legend>
            <div class="acx-actions">
              <button type="button" class="acx-btn acx-primary" data-circuit-test>شغّل وقِس</button>
              <button type="button" class="acx-btn" data-circuit-fault disabled>افتح مسار أ واختبر ب</button>
              <button type="button" class="acx-btn" data-circuit-reset>ابدأ من جديد</button>
            </div>
          </fieldset>
          <ul data-circuit-checks aria-label="شروط نجاح التصميم">
            <li data-circuit-check="compare">قياس التوالي والتوازي بالإعداد نفسه</li>
            <li data-circuit-check="normal">المصباحان مضيئان والتيار ضمن الحد</li>
            <li data-circuit-check="fault">المصباح ب يبقى مضيئًا عند فتح مسار أ</li>
          </ul>
          <div class="acx-result" data-circuit-result role="status"></div>
          <fieldset data-circuit-think hidden>
            <legend>اختبر فهمك</legend>
            <p class="acx-note">في التصميم الناجح، لماذا لا ينطفئ ب عندما ينفتح فرع أ؟</p>
            <div class="acx-actions">
              <button type="button" class="acx-btn" data-circuit-reason="path" aria-pressed="false">له مسار مغلق مستقل</button>
              <button type="button" class="acx-btn" data-circuit-reason="split" aria-pressed="false">لأن الجهد ينقسم بين الفرعين</button>
            </div>
            <p class="acx-note" data-circuit-think-feedback role="status"></p>
          </fieldset>
        </section>
      </div>
      <details class="acx-note">
        <summary>ليه تختلف القراءة بين التوالي والتوازي؟</summary>
        <p>في التوالي يوجد مسار واحد. ينقسم الجهد على المصباحين المتماثلين، وفتح المسار يقطع التيار عنهما. في التوازي يوجد مساران، فيأخذ كل مصباح جهد البطارية كاملًا ويستمر الفرع المغلق وحده إذا فُتح الفرع الآخر.</p>
        <p>التيار في المصباح = جهده ÷ مقاومته، والقدرة = الجهد × التيار. في التوازي يجمع المصدر تياري الفرعين؛ إذا تجاوز الطلب الحد الافتراضي، تقطع الحماية التيار لذلك الاختبار. نفترض مصابيح بمقاومة ثابتة وإضاءة كافية من 1.2 واط. هذه لوحة افتراضية بجهد منخفض وليست تعليمات لتوصيل أجهزة حقيقية.</p>
      </details>
    </div>`;
    const el = key => root.querySelector(`[data-circuit-${key}]`);
    const buttons = [...root.querySelectorAll('[data-circuit-wire]')];
    let wiring = 'open', reading = null, reported = saved===true||saved?.completed===true, reason=null;
    const records = new Map();
    const config = () => ({voltage:Number(el('voltage').value), resistance:Number(el('load').value), wiring});
    const setupRecords = () => {
      const {voltage,resistance} = config();
      const key = voltage+':'+resistance;
      if (!records.has(key)) records.set(key, {});
      return records.get(key);
    };
    const setText = (key, value) => { el(key).textContent = value; };
    const say = msg => setText('result',msg);

    function render() {
      const cfg = config(), measured = setupRecords();
      el('art').innerHTML = schematic(cfg,reading);
      for (const b of buttons) b.setAttribute('aria-pressed',String(b.dataset.circuitWire===wiring));
      el('fault').disabled = wiring === 'open' || !measured[wiring];
      el('amps').innerHTML = reading?unit(reading.total,'A'):'لم يُقَس';
      el('lamp-a').innerHTML = reading?unit(reading.pA,'W'):'لم يُقَس';
      el('lamp-b').innerHTML = reading?unit(reading.pB,'W'):'لم يُقَس';
      el('volts-a').innerHTML = reading && !(reading.fault && wiring === 'parallel') ? unit(reading.vA,'V') : (reading ? 'الفرع مفتوح' : '');
      el('volts-b').innerHTML = reading?unit(reading.vB,'V'):'';
      el('log').innerHTML = ['series','parallel'].map(mode=>{
        const result = measured[mode], label = mode==='series'?'توالٍ':'توازٍ';
        return result ?
          `<tr data-active="${mode===wiring}"><th scope="row">${label}</th><td>${unit(result.total,'A')}${result.tripped?`<small>فصلت الحماية (الطلب ${unit(result.demand,'A')})</small>`:''}</td><td>${unit(result.pA,'W')} · ${unit(result.pB,'W')}</td></tr>` :
          `<tr data-active="${mode===wiring}"><th scope="row">${label}</th><td colspan="2">لم تختبره بعد</td></tr>`;
      }).join('');
      const both = Boolean(measured.series && measured.parallel);
      const ordinary = measured[wiring];
      const fault = measured[wiring+'Fault'];
      const normalOK = Boolean(ordinary && !ordinary.tripped && ordinary.pA>=TARGET_WATTS && ordinary.pB>=TARGET_WATTS);
      const faultOK = Boolean(fault && !fault.tripped && fault.pA===0 && fault.pB>=TARGET_WATTS);
      for (const [key,ok] of [['compare',both],['normal',normalOK],['fault',faultOK]]) {
        root.querySelector(`[data-circuit-check="${key}"]`).dataset.ok = String(ok);
      }
      const won=both&&normalOK&&faultOK;
      setText('progress',won?'اكتمل · التصميم ينجح عند العطل':both&&normalOK?'3 من 3 · اختبر فتح مسار أ':both?'2 من 3 · اضبط الإضاءة والتيار':'1 من 3 · قارن التوصيلَين');
      el('think').hidden=!won;
      return won;
    }

    function test(fault) {
      const cfg= config(), measured = setupRecords();
      if (fault && (wiring === 'open' || !measured[wiring])) return;
      reading = bench(cfg,fault);
      measured[wiring+(fault?'Fault':'')] = reading;
      const won = render();
      if (won) {
        say('نجحت! أبقيت المصباح ب مضيئًا بعد فتح مسار أ. وقياسك للدائرتين بيّن الفرق بين مسار واحد وفرعين مستقلّين.');
        if (!reported) { reported = true; complete(); }
      } else {
        const needCompare = Boolean(measured[wiring] && measured[wiring+'Fault'] && reading.fault && wiring==='parallel' &&
          !measured.series && !measured.parallel.tripped && measured.parallel.pA>=TARGET_WATTS && measured.parallel.pB>=TARGET_WATTS && reading.pB>=TARGET_WATTS);
        say(explain(cfg,reading)+(needCompare?' بقي فقط أن تقيس التوالي بنفس البطارية والمصباحين، ثم تعود إلى تصميمك.':''));
      }
    }
    el('test').addEventListener('click',()=>test(false));
    el('fault').addEventListener('click',()=>test(true));
    function resetReflection(){
      reason=null;
      setText('think-feedback','');
      root.querySelectorAll('[data-circuit-reason]').forEach(btn=>btn.setAttribute('aria-pressed','false'));
    }
    root.querySelectorAll('[data-circuit-reason]').forEach(btn=>btn.addEventListener('click',()=>{
      reason=btn.dataset.circuitReason;
      root.querySelectorAll('[data-circuit-reason]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      setText('think-feedback',reason==='path'
        ? 'صحيح. التيار يحتاج طريقًا مغلقًا من البطارية وإليها. في التوازي يبقى طريق ب كاملًا حتى مع وجود فجوة في أ.'
        : 'الجهد ينقسم بين المصباحين المتماثلين في التوالي، لا في التوازي. ارجع للمخطط وتتبع فرع ب من البطارية وإليها.');
    }));
    const restartMeasure = msg => {reading=null;resetReflection();render();say(msg);};
    buttons.forEach(b=>b.addEventListener('click',()=>{
      wiring=b.dataset.circuitWire;
      restartMeasure('حدّثت الأسلاك. اضغط «شغّل وقِس» لترى القراءة.');
    }));
    for (const key of ['voltage','load']) el(key).addEventListener('change',()=>
      restartMeasure('غيّرت أحد المكونات. شغّل اللوحة وسجّل القياس لهذا الإعداد.'));
    el('reset').addEventListener('click',()=>{
      records.clear(); wiring='open'; el('voltage').value='6'; el('load').value='12';
      restartMeasure('اللوحة الآن مفصولة والقراءات فارغة. اختر مكوّناتك وجرّب مسارًا جديدًا.');
    });
    render();
    say(saved?'سبق أن أنهيت التحدّي. جرّب دائرة بجهد أقل وقارن سطوع المصابيح.':
      'جرّب تشغيل اللوحة وهي مفصولة أولًا. بعدها أغلق المسار وقارن قراءتي التوالي والتوازي.');
  }
};
