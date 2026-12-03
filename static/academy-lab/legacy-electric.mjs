// Independent low-voltage diagnosis exercise. No dependency on legacy circuit controls.
const cases = [
  { title:'أ · مقاومتان متساويتان', a:12, b:12, mode:'parallel', voltages:[3,6,9] },
  { title:'ب · مقاومتان مختلفتان', a:6, b:12, mode:'series', voltages:[4.5,9,10.8] },
  { title:'ج · اختبار جديد', a:12, b:24, mode:'parallel', voltages:[4,8,12] }
];
const resistance = s => s.mode==='series'?s.a+s.b:1/(1/s.a+1/s.b);
const fmt = value=>Number(value.toFixed(3)).toString();
const measure = (number,unit)=>`<bdi dir="ltr">${fmt(number)} ${unit}</bdi>`;
const parse = raw => {
  const n=raw.trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x6f0?0x6f0:0x660))).replace(/[٫,]/g,'.');
  return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(n)?Number(n):NaN;
};
const ink='var(--lab-scene-ink,var(--text-main,#20354b))', muted='var(--lab-scene-muted,var(--text-muted,#53687d))',
  blue='var(--lab-scene-blue,var(--primary,#3478db))', teal='var(--lab-scene-teal,#008c77)', line='var(--lab-scene-line,var(--border,#a9bdd3))',
  paper='var(--lab-scene-paper,var(--bg-card,#f7fbff))';
function drawing(s,voltage,closed,revealed) {
  const color=closed?blue:muted;
  const i=closed?voltage/resistance(s):0;
  const rtl=(x,y,text,c=ink,size=15)=>`<text x="${x}" y="${y}" fill="${c}" direction="rtl" text-anchor="middle" font-size="${size}" font-weight="700">${text}</text>`;
  const ltr=(x,y,text,c=ink,size=15)=>`<text x="${x}" y="${y}" fill="${c}" direction="ltr" text-anchor="middle" font-size="${size}" font-weight="700">${text}</text>`;
  const box=(x,y,w,h,fill,border)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${border}" stroke-width="1.5"/>`;
  const path=(d,c=color,w=2.5)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const node=(x,y)=>`<circle cx="${x}" cy="${y}" r="3.5" fill="${color}"/>`;
  const r=(x,y,name)=>box(x-32,y-11,64,22,paper,teal)+ltr(x,y+4,name,ink,12);
  const modeText=revealed?(s.mode==='parallel'?'توازٍ':'توالٍ'):'التوصيل مخفي';
  const circuit=revealed
    ? (s.mode==='series'?
      path('M 266 100 H 314 V 120 H 343 M 407 120 H 423 V 159 H 407 M 343 159 H 314 V 181 H 266',teal)+
      r(375,120,`R₁ ${s.a} Ω`)+r(375,159,`R₂ ${s.b} Ω`)
      : path('M 266 100 H 304 V 159 M 304 120 H 335 M 304 159 H 335 M 399 120 H 428 V 181 H 266 M 399 159 H 428',teal)+
      r(367,120,`R₁ ${s.a} Ω`)+r(367,159,`R₂ ${s.b} Ω`))
    : rtl(357,139,'؟',blue,30)+rtl(357,163,'أي توصيل بالداخل؟',muted,13);
  return `<svg viewBox="0 0 474 230" role="img" aria-label="دائرة افتراضية بجهد ${fmt(voltage)} فولت وتيار كلي ${fmt(i)} أمبير. المفتاح ${closed?'مغلق':'مفتوح'}. ${modeText}." dir="ltr">
    ${box(3,3,468,224,paper,line)}
    ${rtl(134,26,'التيار الكلي قبل تفرّع المسار',muted,13)}
    ${path('M 52 125 V 62 H 98 M 132 62 H 187 M 216 62 H 247 V 100 H 266 M 266 181 H 52 V 151')}
    ${path(`M 187 62 L 216 ${closed?62:46}`,closed?teal:muted,3.2)}
    ${node(187,62)}${node(216,62)}
    ${rtl(202,87,closed?'مغلق':'مفتوح',muted,13)}
    <circle cx="115" cy="62" r="17" fill="${paper}" stroke="${color}" stroke-width="2"/>
    ${ltr(115,67,'A',ink,14)}
    ${path('M 31 124 H 73 M 40 151 H 64',ink,2)}
    ${ltr(81,115,'+',ink,14)}${ltr(80,159,'−',ink,14)}
    ${ltr(120,143,`${fmt(voltage)} V`,ink)}
    ${ltr(115,104,`${fmt(i)} A`,color)}
    ${box(266,79,184,116,paper,revealed?teal:blue)}
    ${circuit}
    ${node(266,100)}${node(266,181)}
    ${rtl(357,101,revealed?`داخل الصندوق: ${modeText}`:'صندوق المقاومتين',ink,14)}
    ${rtl(238,213,closed?'المسار متصل: يمكنك قياس المقاومة من الجهد والتيار.':'المسار مقطوع: التيار صفر ولا نقسم عليه.',muted,13)}
  </svg>`;
}

export function mountLegacyElectric(host) {
  if(!host)return;
  let caseIndex=0, voltIndex=1, closed=false, answered=false, revealed=false;
  const readings=new Map();
  host.innerHTML=`
    <section class="acx-shelf acx-mount" dir="rtl" aria-label="مهمة قياس المقاومة المكافئة">
      <div class="acx-shelf-head">
        <div><h4>ما الذي يخفيه صندوق المقاومات؟</h4><p>استخدم الجهد والتيار الكلي لتعرف المقاومة التي يراها المصدر، ثم شخّص طريقة التوصيل.</p></div>
        <span class="acx-chip">تحدٍّ داخل الدائرة</span>
      </div>
      <div class="acx-layout">
        <div class="acx-stage">
          <div data-electric-diagnosis-scene></div>
          <p class="acx-note">مخطط افتراضي مستقل. العداد A موضوع قبل الصندوق حتى يقيس التيار الكلي، لا تيار مقاومة بعينها.</p>
          <div class="acx-actions"><span class="acx-chip" data-electric-diagnosis-pair></span></div>
          <div style="display:grid;gap:.25rem">
            <label for="legacy-diagnosis-case">حالة الصندوق</label>
            <select class="select" id="legacy-diagnosis-case" data-electric-diagnosis-case style="padding:.35rem .55rem;width:max-content;max-width:100%">${cases.map((c,i)=>`<option value="${i}"${i===0?' selected':''}>${c.title}</option>`).join('')}</select>
            <label for="legacy-diagnosis-voltage">الجهد الافتراضي</label>
            <select class="select" id="legacy-diagnosis-voltage" data-electric-diagnosis-voltage style="padding:.35rem .55rem;width:max-content;max-width:100%"></select>
          </div>
          <div class="acx-actions">
            <button type="button" class="acx-btn" data-electric-diagnosis-switch aria-pressed="false">إغلاق المفتاح</button>
            <button type="button" class="acx-btn acx-primary" data-electric-diagnosis-record>سجّل القراءة</button>
            <button type="button" class="acx-btn" data-electric-diagnosis-reset>إعادة القياس</button>
          </div>
        </div>
        <div class="acx-controls">
          <span class="acx-chip" data-electric-diagnosis-progress>1 · القياس</span>
          <p class="acx-note" data-electric-diagnosis-instruction>أغلق المفتاح وسجّل قراءتين عند جهدين مختلفين.</p>
          <table aria-label="جهد المصدر والتيار الذي مرّ فيه"><thead><tr><th scope="col">الجهد (V)</th><th scope="col">التيار الكلي (A)</th></tr></thead><tbody data-electric-diagnosis-table></tbody></table>
          <form data-electric-diagnosis-form hidden>
            <label for="legacy-diagnosis-ohms">المقاومة المكافئة بالأوم</label>
            <p class="acx-note" id="legacy-ohms-help">اقسم الجهد على التيار الكلي في صف واحد: <bdi dir="ltr">R = V ÷ I</bdi>. ثم راجع النتيجة باستخدام الصف الآخر.</p>
            <div class="acx-actions"><input id="legacy-diagnosis-ohms" class="select" dir="ltr" type="text" autocomplete="off" inputmode="decimal" aria-describedby="legacy-ohms-help" style="width:90px;max-width:100%;padding:.4rem" data-electric-diagnosis-ohms> <span>Ω</span>
            <button type="submit" class="acx-btn acx-primary">تحقّق من الحساب</button></div>
          </form>
          <fieldset data-electric-diagnosis-mode hidden>
            <legend>كيف وصلنا المقاومتين؟</legend>
            <div class="acx-actions">
              <button type="button" class="acx-btn" data-electric-diagnosis-guess="series">توالٍ</button>
              <button type="button" class="acx-btn" data-electric-diagnosis-guess="parallel">توازٍ</button>
            </div>
          </fieldset>
          <p class="acx-result" data-electric-diagnosis-feedback role="status" aria-live="polite"></p>
        </div>
      </div>
    </section>`;
  const get=key=>host.querySelector('[data-electric-diagnosis-'+key+']');
  const state=()=>cases[caseIndex];
  const voltage=()=>state().voltages[voltIndex];
  const say=s=>{get('feedback').textContent=s;};
  function updateVoltageOptions(){
    get('voltage').innerHTML=state().voltages.map((v,i)=>`<option value="${i}"${i===voltIndex?' selected':''}>${fmt(v)} V</option>`).join('');
  }
  function render(){
    const s=state(), v=voltage();
    get('scene').innerHTML=drawing(s,v,closed,revealed);
    get('pair').innerHTML=`المقاومتان داخل الصندوق: ${measure(s.a,'Ω')} و${measure(s.b,'Ω')}`;
    get('switch').textContent=closed?'فتح المفتاح':'إغلاق المفتاح';
    get('switch').setAttribute('aria-pressed',String(closed));
    get('table').innerHTML=readings.size?[...readings.entries()].map(([v,i])=>`<tr><td>${measure(v,'V')}</td><td>${measure(i,'A')}</td></tr>`).join(''):'<tr><td colspan="2">لم تُسجّل قراءة بعد.</td></tr>';
    get('progress').textContent=revealed?'✓ اكتمل التشخيص':answered?'3 · التشخيص':readings.size>=2?'2 · الحساب':'1 · القياس';
    get('instruction').textContent=revealed?'جرّب حالة أخرى أو غيّر الجهد ولاحظ ثبات المقاومة.':
      answered?'قارن المقاومة المحسوبة بقيمتي المقاومتين داخل الصندوق.':
      readings.size>=2?'احسب المقاومة من إحدى القراءتين، وتحقق أنها نفسها للأخرى.':
      'أغلق المفتاح وسجّل قراءتين عند جهدين مختلفين.';
    get('form').hidden=readings.size<2||answered;
    get('mode').hidden=!answered||revealed;
  }
  function reset(){
    voltIndex=1;closed=false;answered=false;revealed=false;readings.clear();
    get('ohms').value='';get('ohms').removeAttribute('aria-invalid');
    updateVoltageOptions();render();
  }
  get('case').addEventListener('change',event=>{
    caseIndex=Number(event.currentTarget.value);
    reset();say('صندوق جديد. أغلق المفتاح وابدأ القياس.');
  });
  get('voltage').addEventListener('change',event=>{voltIndex=Number(event.currentTarget.value);render();});
  get('switch').addEventListener('click',()=>{
    closed=!closed;render();
    say(closed?'المفتاح مغلق. اقرأ التيار الكلي من العداد، ثم سجّل القراءة.':'المفتاح مفتوح، لذلك التيار صفر. لا يمكن استخراج مقاومة الصندوق من هذه القراءة.');
  });
  get('record').addEventListener('click',()=>{
    const v=voltage();
    if(!closed){say('لا تسجّل تيار الصفر: أغلق المفتاح حتى يمرّ التيار خلال الصندوق.');return;}
    if(readings.has(v)){say('هذا الجهد موجود في الجدول. اختر جهدًا آخر لكي تتحقق من ثبات المقاومة.');return;}
    readings.set(v,v/resistance(state()));
    render();
    say(readings.size===1?'سجّلت القراءة الأولى. اختر جهدًا غيره ثم سجّل الثانية.':'القراءتان من الصندوق نفسه. التيار يتغيّر مع الجهد، فما النسبة بينهما؟');
    if(readings.size===2&&!answered)get('ohms').focus({preventScroll:true});
  });
  get('ohms').addEventListener('input',()=>get('ohms').removeAttribute('aria-invalid'));
  get('form').addEventListener('submit',event=>{
    event.preventDefault();
    if(readings.size<2||answered)return;
    const input=get('ohms'), value=parse(input.value), target=resistance(state());
    if(!Number.isFinite(value)||Math.abs(value-target)>.05){
      input.setAttribute('aria-invalid','true');
      const [[v,i]]=[...readings];
      if(!Number.isFinite(value))say('اكتب قيمة عددية بالأوم، دون الرمز Ω.');
      else if(Math.abs(value-i/v)<.025)say('يبدو أنك قلبت القسمة. الجهد هو البسط، والتيار الكلي هو المقام.');
      else say(`ابدأ من أول صف: اقسم ${fmt(v)} فولت على ${fmt(i)} أمبير، ثم كرّرها للصف الآخر.`);
      return;
    }
    answered=true;render();
    say(`صحيح. المقاومة المكافئة ${fmt(target)} أوم من أيّ من القراءتين. هل تساوي مجموع المقاومتين أم هي أصغر من كل واحدة؟`);
    host.querySelector('[data-electric-diagnosis-guess]')?.focus({preventScroll:true});
  });
  host.querySelectorAll('[data-electric-diagnosis-guess]').forEach(button=>button.addEventListener('click',()=>{
    if(!answered||revealed)return;
    const s=state(), picked=button.dataset.electricDiagnosisGuess;
    if(picked!==s.mode){
      say(picked==='series'
        ? `في التوالي نجمع المقاومتين فنحصل على ${fmt(s.a+s.b)} أوم، وهي ليست القيمة التي قستها. فكر في مسارين للتيار.`
        : 'في التوازي تكون المقاومة المكافئة أصغر من أصغر مقاومة منفردة. قارن ذلك بالقيمة التي قستها.');
      return;
    }
    revealed=true;render();
    say(s.mode==='series'
      ? `صحيح: توالٍ. يوجد مسار واحد يحمل التيار نفسه خلال المقاومتين، فتُجمعان: ${s.a} + ${s.b} = ${fmt(resistance(s))} أوم.`
      : `صحيح: توازٍ. يقسّم فرعان التيار عند الجهد نفسه؛ لذا تكون المقاومة المكافئة ${fmt(resistance(s))} أوم، أقل من كل مقاومة منفردة.`);
    get('case').focus({preventScroll:true});
  }));
  get('reset').addEventListener('click',()=>{reset();say('بدأ قياس جديد للحالة نفسها.');get('switch').focus({preventScroll:true});});
  reset();
}

export default mountLegacyElectric;
