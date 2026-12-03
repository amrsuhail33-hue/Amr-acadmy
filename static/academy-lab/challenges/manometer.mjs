// All heights are simulated. The same datum is used on both sides of the U-tube.
const cases = [
  { name:'1 · ماء / خزان أزرق', fluid:'ماء', rho:1000, tank:5, air:13, color:'#2298e3' },
  { name:'2 · زيت / خزان ذهبي', fluid:'زيت', rho:800, tank:12, air:6, color:'#d89126' },
  { name:'3 · ماء / خزان أخضر', fluid:'ماء', rho:1000, tank:11, air:7, color:'#2298e3' },
  { name:'4 · زيت / خزان بنفسجي', fluid:'زيت', rho:800, tank:4, air:14, color:'#d89126' },
  { name:'5 · ماء / خزان رمادي', fluid:'ماء', rho:1000, tank:9, air:9, color:'#2298e3' }
];

const g = 9.81;
const y0 = 226;
const y = h => y0 - h * 10;
const nf = new Intl.NumberFormat('ar', { maximumFractionDigits: 2, numberingSystem: 'latn' });
const fmt = n => nf.format(n);
const signed = n => n > 0 ? '+' + fmt(n) : n < 0 ? '−' + fmt(-n) : fmt(0);
const close = (n, factor=1) => Math.round(n*factor*100)/100;
const LTR = 'dir="ltr"';
const formula = '<bdi dir="ltr">p<sub>g</sub> = ρg(h<sub>open</sub> − h<sub>connected</sub>)</bdi>';
const sr = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0';
const stepNo = ['1','2','3'];
const stepNames = ['اقرأ المسطرة','قارن الضغطين','احسب الفرق'];
const arrowRule = 'ضغط الغاز الأعلى يخفض سطح السائل في طرفه ويرفع السطح في الطرف الآخر.';
const zeroRule = 'الضغط المقاس نسبةً للجو يساوي صفرًا عند تساوي الضغطين؛ الضغط المطلق للخزان عندها يساوي الضغط الجوي، وليس صفرًا.';

function drawing(s) {
  const t = y(s.tank), a = y(s.air);
  const outline = 'M 118 58 V 216 Q 118 256 158 256 H 282 Q 322 256 322 216 V 58';
  const liquid = `M 118 ${t} V 216 Q 118 256 158 256 H 282 Q 322 256 322 216 V ${a}`;
  const ticks = Array.from({length:17}, (_,i)=>{
    const yt=y(i), major=i%2===0;
    return `<line x1="${major?202:209}" y1="${yt}" x2="${major?236:229}" y2="${yt}" stroke="var(--lab-scene-muted,#4a6682)" stroke-width="${major?1.4:1}"/>` +
      (major?`<text x="248" y="${yt+3.5}" text-anchor="start" direction="ltr" fill="var(--lab-scene-ink,#193250)" font-size="12">${fmt(i)}</text>`:'');
  }).join('');
  return `<svg viewBox="0 0 440 292" width="100%" role="img" aria-label="أنبوب قياس على شكل U، متصل بالخزان يسارًا ومفتوح للجو يمينًا" style="display:block;max-height:350px">
    <g direction="ltr" fill="none">
      <rect x="8" y="8" width="424" height="273" rx="19" fill="var(--lab-scene-paper,#fff)" opacity=".52" stroke="var(--lab-scene-line,#a0b5c9)"/>
      <line x1="58" y1="${y0}" x2="379" y2="${y0}" stroke="var(--lab-scene-muted,#4a6682)" stroke-width="1.1" stroke-dasharray="5 5" opacity=".5"/>
      <path d="M 67 60 H 118 V 83" stroke="var(--lab-scene-ink,#193250)" stroke-width="40" stroke-linejoin="round"/>
      <path d="M 67 60 H 118 V 83" stroke="var(--lab-scene-paper,#fff)" stroke-width="28" stroke-linejoin="round"/>
      <path d="${outline}" stroke="var(--lab-scene-ink,#193250)" stroke-width="36"/>
      <path d="${outline}" stroke="var(--lab-scene-paper,#fff)" stroke-width="30"/>
      <path d="M 66 60 H 118 V 84" stroke="var(--lab-scene-paper,#fff)" stroke-width="24" stroke-linejoin="round"/>
      <rect x="27" y="43" width="45" height="37" rx="7" fill="var(--lab-scene-blue,#2469ca)" stroke="var(--lab-scene-ink,#193250)" stroke-width="2"/>
      <path d="${liquid}" stroke="${s.color}" stroke-width="25"/>
      <path d="M 105.5 ${t} Q 118 ${t+1.8} 130.5 ${t} M 309.5 ${a} Q 322 ${a+1.8} 334.5 ${a}" stroke="var(--lab-scene-ink,#193250)" stroke-width="1.7"/>
      <line x1="133" x2="202" y1="${t}" y2="${t}" stroke="var(--lab-scene-blue,#2469ca)" stroke-dasharray="3 4" stroke-width="1.9"/>
      <line x1="272" x2="307" y1="${a}" y2="${a}" stroke="var(--lab-scene-teal,#007d76)" stroke-dasharray="3 4" stroke-width="1.9"/>
      <rect x="211" y="59" width="17" height="175" rx="6" fill="var(--lab-scene-line,#a0b5c9)" opacity=".25"/>
      ${ticks}
      <g text-anchor="middle" direction="rtl" fill="var(--lab-scene-ink,#193250)" font-weight="700">
        <text x="106" y="30" font-size="14">متصل بالخزان</text>
        <text x="328" y="30" font-size="14">مفتوح للجو</text>
        <text x="219" y="45" font-size="13">سم</text>
        <text x="373" y="${y0+16}" font-size="10">مرجع القياس</text>
      </g>
    </g>
  </svg><span style="${sr}">القراءة المكافئة للرسم: سطح الطرف المتصل عند ${fmt(s.tank)} سم، وسطح الطرف المفتوح عند ${fmt(s.air)} سم.</span>`;
}

function options() {
  return '<option value="">اختر القراءة</option>' +
    Array.from({length:17}, (_,h)=>`<option value="${h}">${fmt(h)} سم</option>`).join('');
}

const signLabels = {'1':'موجب: ضغط الخزان أعلى من الجوي', '-1':'سالب: ضغط الخزان أقل من الجوي', '0':'صفر: الضغط يساوي الجوي'};

function mount(root, {complete, saved} = {}) {
  let index = 0;
  let rewarded = saved === true || saved?.complete === true || saved?.done === true;
  const solved = new Set();

  function draw() {
    const s = cases[index];
    const dh = s.air - s.tank;
    const gPressure = close(s.rho * g * dh / 100);
    const sign = Math.sign(dh);
    let phase = 0;
    let selectedSign = null;
    let selectedValue = null;
    root.innerHTML = `
      <div class="acx-actions" style="margin-block-end:.75rem;align-items:center">
        <label>الحالة:
          <select data-mano-case>${cases.map((c,i)=>`<option value="${i}"${i===index?' selected':''}>${c.name}</option>`).join('')}</select>
        </label>
        <button type="button" class="acx-btn" data-mano-reset>إعادة الحالة</button>
        <span class="acx-chip" data-mano-counter>${fmt(solved.size)} / ${fmt(cases.length)} حالات في هذه الجولة</span>
      </div>
      <div class="acx-actions" aria-label="خطوات استخدام المانومتر" style="margin-block-end:.55rem">
        ${stepNames.map((name,i)=>`<span class="${i===0?'acx-chip':'acx-note'}" data-mano-step="${i}"${i===0?' aria-current="step"':''}>${stepNo[i]}. ${name}</span>`).join('')}
      </div>
      <div class="acx-layout">
        <div class="acx-stage">
          ${drawing(s)}
          <div class="acx-actions"><span class="acx-chip">السائل: ${s.fluid}</span><span class="acx-chip">الكثافة: ${fmt(s.rho)} كغ/م³</span></div>
          <p class="acx-note">اقرأ أسفل التقعّر الطفيف عند سطح كل عمود، ثم اتبع خطه الأفقي المتقطّع إلى المسطرة. كل تدريجة قصيرة = 1 سم. الخط الرمادي عند الأسفل هو صفر الارتفاع المشترك، وليس قراءة أحد الطرفين.</p>
        </div>
        <div class="acx-controls">
          <div data-mano-panel="0">
            <strong>${stepNo[0]}. سجّل القراءتين</strong>
            <div style="display:grid;gap:.45rem;margin-block:.6rem">
              <label style="display:grid;gap:.1rem">يسارًا: الطرف المتصل بالخزان <select data-mano-connected>${options()}</select></label>
              <label style="display:grid;gap:.1rem">يمينًا: الطرف المفتوح للجو <select data-mano-open>${options()}</select></label>
            </div>
          </div>
          <div data-mano-panel="1" hidden>
            <strong>${stepNo[1]}. توقّع إشارة الضغط</strong>
            <p data-mano-record></p>
            <p>الهواء يضغط على الطرف المفتوح. قارِن سطحه بسطح السائل في الطرف المتصل بالخزان: أيُّ الضغطين دفع السائل إلى مستوى أخفض؟</p>
            <div style="display:grid;gap:.45rem" data-mano-signs>
              ${[1,-1,0].map(n=>`<button type="button" class="acx-btn" data-mano-sign="${n}" aria-pressed="false">${signLabels[n]}</button>`).join('')}
            </div>
          </div>
          <div data-mano-panel="2" hidden>
            <strong>${stepNo[2]}. احسب الضغط المقاس</strong>
            <p>${formula}، حيث <bdi dir="ltr">ρ</bdi> كثافة <strong>سائل الأنبوب</strong> الظاهرة بجانب الرسم، و<bdi dir="ltr">g = 9.81 m/s²</bdi>. حوّل فرق الارتفاع من سم إلى م قبل التعويض، واترك الإشارة كما هي.</p>
            <p data-mano-height></p>
            <div class="acx-actions" data-mano-answers></div>
          </div>
          <div class="acx-actions" style="margin-block:.75rem">
            <button type="button" class="acx-btn acx-primary" data-mano-check>تحقق من القراءتين</button>
          </div>
          <p class="acx-result" data-mano-feedback role="status">ابدأ بالخطّين المتقطّعين عند سطحي السائل، ثم سجّل الرقمين قبل حساب أي فرق.</p>
        </div>
      </div>`;

    const get = sel => root.querySelector(sel);
    const announce = msg => { get('[data-mano-feedback]').textContent = msg; };
    const choose = (el,sel) => root.querySelectorAll(sel).forEach(other=>{
      const active=other===el;
      other.setAttribute('aria-pressed',String(active));
      other.style.outline=active?'2px solid var(--lab-scene-blue,#2469ca)':'';
      other.style.outlineOffset=active?'1px':'';
    });
    const advance = next => {
      get(`[data-mano-panel="${phase}"]`).hidden=true;
      phase=next;
      const active=get(`[data-mano-panel="${next}"]`);
      active.hidden=false;
      root.querySelectorAll('[data-mano-step]').forEach(el=>{
        const now = Number(el.dataset.manoStep)===next;
        el.className = now ? 'acx-chip' : 'acx-note';
        if (now) el.setAttribute('aria-current','step'); else el.removeAttribute('aria-current');
      });
      active.querySelector('button,select')?.focus();
    };

    get('[data-mano-case]').addEventListener('change', e=>{
      const next = Number(e.currentTarget.value);
      if (!cases[next]) return;
      index=next;
      draw();
      get('[data-mano-case]').focus();
    });
    get('[data-mano-reset]').addEventListener('click', ()=>{
      draw();
      get('[data-mano-connected]').focus();
    });
    root.querySelectorAll('[data-mano-sign]').forEach(el=>el.addEventListener('click', ()=>{
      selectedSign=Number(el.dataset.manoSign);
      choose(el,'[data-mano-sign]');
      announce('اضغط «تحقق من الإشارة» عندما تكون جاهزًا.');
    }));

    const check = get('[data-mano-check]');
    check.addEventListener('click', ()=>{
      if (phase===0) {
        const tank=get('[data-mano-connected]').value, air=get('[data-mano-open]').value;
        if (tank==='' || air==='') return announce('اختر قراءة لكل طرف أولًا.');
        if (Number(tank)!==s.tank || Number(air)!==s.air) {
          const which = Number(tank)!==s.tank && Number(air)!==s.air ? 'الطرفين' : Number(tank)!==s.tank ? 'الطرف المتصل يسارًا' : 'الطرف المفتوح يمينًا';
          return announce(`أعد قراءة ${which}. تتبّع خط السطح الأفقي إلى المسطرة. إذا كان عند التدريجة القصيرة بين رقمين، خذ الرقم الذي بينهما، لا أقرب رقم مكتوب.`);
        }
        get('[data-mano-record]').textContent=`المتصل: ${fmt(s.tank)} سم | المفتوح: ${fmt(s.air)} سم.`;
        check.textContent='تحقق من الإشارة';
        announce('القراءتان صحيحتان. لا تختَر الإشارة من ارتفاع عمود واحد؛ قارِن السطحين أولًا.');
        advance(1);
      } else if (phase===1) {
        if (selectedSign===null) return announce('اختر الإشارة أولًا.');
        if (selectedSign!==sign) {
          if (sign===0) return announce(`انظر إلى خطّي السطح: على المستوى نفسه. ${zeroRule}`);
          if (selectedSign===0) return announce(`السطحان ليسا على المستوى نفسه. ${arrowRule} تأكّد أي طرف متصل بالخزان قبل اختيار الإشارة.`);
          return announce(`قارنت في الاتجاه المعاكس. ${arrowRule} السطح الأخفض هنا في الطرف ${sign>0?'المتصل بالخزان':'المفتوح للجو'}.`);
        }
        get('[data-mano-height]').innerHTML=`فرق الارتفاع = <bdi ${LTR}>${fmt(s.air)} − ${fmt(s.tank)}</bdi> سم. اختر قيمة الضغط بالباسكال.`;
        let possibilities = sign===0 ? [200,0,-200,981] : [gPressure,close(gPressure,100),-gPressure,close(gPressure,0.1)];
        // Deterministic rotations make answer positions vary between cases.
        const shift=(index+1)%possibilities.length;
        possibilities=possibilities.slice(shift).concat(possibilities.slice(0,shift));
        const answers=get('[data-mano-answers]');
        possibilities.forEach(value=>{
          const button=document.createElement('button');
          button.type='button';
          button.className='acx-btn';
          button.dataset.manoAnswer=String(value);
          button.setAttribute('aria-pressed','false');
          button.innerHTML=`<bdi ${LTR}>${signed(value)}</bdi> باسكال`;
          button.addEventListener('click', ()=>{
            selectedValue=value;
            choose(button,'[data-mano-answer]');
            announce('اضغط «تحقق من الحساب» لتثبيت الإجابة.');
          });
          answers.append(button);
        });
        check.textContent='تحقق من الحساب';
        announce(sign===0?'الإشارة صحيحة. فرق الارتفاع صفر، فماذا ينتج بعد الضرب في الكثافة والجاذبية؟':
          'الإشارة صحيحة. احسب «المفتوح ناقص المتصل» بهذا الترتيب، ثم حوّل الفرق إلى المتر واضرب في الكثافة والجاذبية.');
        advance(2);
      } else if (phase===2) {
        if (selectedValue===null) return announce('اختر قيمة الضغط أولًا.');
        if (selectedValue!==gPressure) {
          if (sign===0) return announce(`طرحت قراءتين متساويتين. الكثافة والجاذبية لا تغيران نتيجة الضرب في صفر. ${zeroRule}`);
          if (Math.sign(selectedValue)!==sign) return announce('المقدار صحيح لكن الإشارة معكوسة. حافظ على ترتيب «المفتوح ناقص المتصل»؛ السالب يعني أقل من الضغط الجوي.');
          if (selectedValue===close(gPressure,100)) return announce('النتيجة أكبر بمئة مرة. عوّضت بفرق الارتفاع بالسنتيمتر بدل المتر؛ اقسمه على 100 أولًا.');
          return announce('تحرّكت الفاصلة منزلة إضافية. للتحويل من سم إلى م اقسم على 100 فقط، أي حرّك الفاصلة منزلتين، ثم اضرب في الكثافة والجاذبية.');
        }
        phase=3;
        check.disabled=true;
        root.querySelectorAll('[data-mano-answer]').forEach(btn=>{btn.disabled=true;});
        solved.add(index);
        get('[data-mano-counter]').textContent=`${fmt(solved.size)} / ${fmt(cases.length)} حالات في هذه الجولة`;
        const reason=sign>0?'ضغط الخزان أعلى من الضغط الجوي؛ لذلك كان السطح المتصل بالخزان أخفض.':sign<0?'ضغط الخزان أقل من الضغط الجوي بهذا المقدار. الإشارة السالبة لا تعني أن الضغط المطلق سالب.':zeroRule;
        get('[data-mano-feedback]').innerHTML=`أحسنت! ${formula}. المفتوح − المتصل = <bdi ${LTR}>${signed(dh)}</bdi> سم، أي <bdi ${LTR}>${signed(dh/100)}</bdi> م بعد القسمة على 100. بالضرب في <bdi ${LTR}>${fmt(s.rho)} × ${fmt(g)}</bdi> تحصل على <bdi ${LTR}>${signed(gPressure)}</bdi> باسكال. ${reason}`;
        if (!rewarded) {
          rewarded=true;
          if (typeof complete==='function') complete();
        }
      }
    });
  }
  draw();
}

export default {
  id: 'manometer',
  title: 'مختبر المانومتر: اقرأ القراءتين',
  tag: 'قراءة جهاز',
  icon: 'ruler-vertical',
  description: 'اقرأ مستويي السائل على المسطرة، ثم اكتشف إن كان ضغط الخزان أعلى أو أقل من ضغط الجو واحسب الفرق.',
  mount,
};
