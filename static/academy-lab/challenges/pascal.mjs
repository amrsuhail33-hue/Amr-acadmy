const LOAD_KG = 1200;
const GRAVITY = 9.81;
const LOAD_N = LOAD_KG * GRAVITY;
const SMALL_CM2 = 2;
const LEVER = 8;
const STROKE_CM = 6;
const GOAL_CM = 6;
const MAX_STROKES = 12;
const HAND_TRAVEL_M = LEVER * STROKE_CM / 100;
const format = new Intl.NumberFormat('ar-u-nu-latn', {maximumFractionDigits: 2});
const n = v => format.format(v);
const qty = (v, unit) => `<bdi>${n(v)} ${unit}</bdi>`;
const oilVolume = SMALL_CM2 * STROKE_CM;
const palette = {
  ink: 'var(--lab-scene-ink, #183054)',
  mute: 'var(--lab-scene-muted, #475978)',
  line: 'var(--lab-scene-line, #cbd5e1)',
  paper: 'var(--lab-scene-paper, #f8fafc)',
  blue: 'var(--lab-scene-blue, #2563eb)',
  teal: 'var(--lab-scene-teal, #0d9488)'
};

function art() {
  const {ink,mute,line,paper,blue,teal} = palette;
  const guide = Array.from({length:7},(_,i)=>{
    const y=198-18*i;
    return `<path d="M453 ${y}h${i%2===0?12:7}" stroke="${mute}" stroke-width="1.5"/>
      ${i%2===0?`<text x="470" y="${y+4}" direction="ltr" fill="${mute}" font-size="12">${n(i)}</text>`:''}`;
  }).join('');
  return `<svg class="acx-pascal-art" viewBox="0 0 490 304" role="img" aria-label="رسم رافعة هيدروليكية فيها ذراع يدوي ومكبسان متصلان بالزيت" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="acx-pascal-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0v22" fill="none" stroke="${line}" stroke-opacity=".36"/></pattern>
      <pattern id="acx-pascal-tread" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="${ink}"/><rect width="4" height="12" fill="${mute}"/></pattern>
      <linearGradient id="acx-pascal-oil" x2="0" y2="1"><stop stop-color="${blue}" stop-opacity=".84"/><stop offset="1" stop-color="${teal}" stop-opacity=".82"/></linearGradient>
      <linearGradient id="acx-pascal-car" x2="0" y2="1"><stop stop-color="${blue}"/><stop offset="1" stop-color="${teal}"/></linearGradient>
    </defs>
    <rect x="1" y="1" width="488" height="302" rx="18" fill="${paper}" stroke="${line}"/>
    <rect x="2" y="2" width="486" height="300" rx="17" fill="url(#acx-pascal-grid)"/>
    <path d="M27 264H455" stroke="${ink}" stroke-width="2"/>
    <path d="M38 270H438" stroke="${line}" stroke-width="3" stroke-dasharray="5 6"/>
    <path d="M111 233v11h216v-10" fill="none" stroke="${ink}" stroke-width="17" stroke-linejoin="round"/>
    <path d="M111 233v11h216v-10" fill="none" stroke="url(#acx-pascal-oil)" stroke-width="11" stroke-linejoin="round"/>
    <path d="m205 241 6 3-6 3m17-6 6 3-6 3m17-6 6 3-6 3" stroke="${paper}" fill="none" stroke-width="1.5" opacity=".9"/>
    <path d="M245 90H453" stroke="${teal}" stroke-opacity=".85" stroke-width="2" stroke-dasharray="5 5"/>
    <text x="400" y="109" text-anchor="middle" fill="${teal}" font-size="13" font-weight="700" direction="rtl">الهدف: 6 سم</text>
    <path d="M452 90v108" stroke="${mute}" stroke-opacity=".8" stroke-width="1.5"/>${guide}
    <text x="470" y="216" fill="${mute}" text-anchor="middle" font-size="11" direction="rtl">سم</text>
    <rect x="91" y="175" width="41" height="66" rx="6" fill="${line}" stroke="${ink}" stroke-width="2"/>
    <rect x="97" y="196" width="29" height="39" rx="2" fill="url(#acx-pascal-oil)"/>
    <g class="acx-pascal-piston">
      <path d="M111 165v29" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
      <path d="M98 194h27" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
    </g>
    <g class="acx-pascal-lever">
      <path d="M77 163l99-28" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
      <path d="M145 144l31-9" stroke="${teal}" stroke-width="12" stroke-linecap="round"/>
    </g>
    <path d="M77 160v65" stroke="${ink}" stroke-width="4"/><circle cx="77" cy="163" r="7" fill="${paper}" stroke="${ink}" stroke-width="3"/>
    <text x="116" y="123" fill="${ink}" text-anchor="middle" direction="rtl" font-size="15">ذراع المضخة</text>
    <text x="186" y="223" fill="${blue}" text-anchor="middle" direction="rtl" font-size="14">زيت محصور</text>
    <path class="acx-pascal-rod" d="M327 88v148" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>
    <rect data-pascal-cylinder x="305" y="203" width="44" height="40" rx="4" fill="${line}" stroke="${ink}" stroke-width="2"/>
    <rect data-pascal-oil x="310" y="211" width="34" height="28" rx="3" fill="url(#acx-pascal-oil)"/>
    <rect data-pascal-head x="304" y="206" width="46" height="6" rx="3" fill="${blue}" stroke="${ink}" stroke-width="1.5"/>
    <g class="acx-pascal-carriage">
      <rect x="261" y="190" width="132" height="8" rx="2" fill="url(#acx-pascal-tread)"/>
      <path d="M272 174l4-13 18-5 12-15h34l15 15 20 5 8 10v9H272z" fill="url(#acx-pascal-car)" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M300 156l9-11h28l12 11z" fill="${paper}" stroke="${ink}" stroke-width="1.4"/>
      <path d="M324 146v9m-12 9h12m14 0h11" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M375 165h5" stroke="${paper}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="295" cy="180" r="9" fill="${ink}"/><circle cx="360" cy="180" r="9" fill="${ink}"/>
      <circle cx="295" cy="180" r="3.5" fill="${line}"/><circle cx="360" cy="180" r="3.5" fill="${line}"/>
      <path d="M396 197H451" stroke="${teal}" stroke-width="2" stroke-dasharray="3 4"/>
    </g>
    <text x="328" y="286" fill="${ink}" text-anchor="middle" direction="rtl" font-size="15">مكبس الرفع</text>
  </svg>`;
}

export default {
  id: 'pascal',
  title: 'أنقذ السيارة: الرافعة الهيدروليكية',
  tag: 'تحدّي تصميم',
  description: 'اختر مكبس الرفع، واضبط قوة يدك، ثم اضغط المضخّة بنفسك. هل تستطيع رفع السيارة قبل نفاد الضغطات؟',
  icon: 'car-side',
  mount(root, {complete = () => {}, saved = false} = {}) {
    root.innerHTML = `<div class="acx-pascal">
      <style>
        .acx-pascal-art{display:block;width:100%;height:auto}
        .acx-pascal .acx-pascal-carriage,.acx-pascal .acx-pascal-rod{transition:transform 320ms cubic-bezier(.25,.8,.3,1)}
        .acx-pascal .acx-pascal-rod{transform-origin:327px 236px}
        .acx-pascal .acx-pascal-lever{transform-origin:77px 163px}
        .acx-pascal .acx-pascal-stroke .acx-pascal-lever{animation:acxPascalLever 360ms ease}
        .acx-pascal .acx-pascal-stroke .acx-pascal-piston{animation:acxPascalPiston 360ms ease}
        @keyframes acxPascalLever{0%,100%{transform:rotate(0)}45%{transform:rotate(13deg)}}
        @keyframes acxPascalPiston{0%,100%{transform:translateY(0)}45%{transform:translateY(8px)}}
        .acx-pascal-fields{display:grid;gap:.5rem;margin-block:.75rem}
        .acx-pascal-fields label{font-weight:650;display:grid;gap:.3rem}
        .acx-pascal-fields select{width:100%;border:1px solid var(--lab-scene-line,#cbd5e1);background:var(--lab-scene-paper,#f8fafc);color:var(--lab-scene-ink,#183054);border-radius:.65rem;padding:.6rem;font:inherit;min-height:44px}
        .acx-pascal-meters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.45rem;margin-block:.65rem}
        .acx-pascal-meters>div{padding:.5rem .6rem;border:1px solid var(--lab-scene-line,#cbd5e1);border-radius:.65rem;background:var(--lab-scene-paper,#f8fafc);color:var(--lab-scene-ink,#183054)}
        .acx-pascal-meters dt{font-size:.8rem;margin-block-end:.2rem}
        .acx-pascal-meters dd{margin:0;font-weight:750}
        .acx-pascal-progress{display:flex;align-items:center;justify-content:space-between;gap:.65rem;flex-wrap:wrap;margin:.55rem 0}
        .acx-pascal progress{flex:1 1 7rem;max-width:100%;height:.8rem;accent-color:var(--lab-scene-teal,#0d9488)}
        .acx-pascal bdi{white-space:nowrap}
        .acx-pascal .acx-pascal-check{margin-block-start:.85rem}
        .acx-pascal .acx-pascal-check[hidden]{display:none}
        .acx-pascal details{margin-block:1rem .2rem}
        .acx-pascal summary{cursor:pointer;font-weight:650}
        .acx-pascal .acx-pascal-status{margin-block:.65rem;min-height:2.4em}
        @media (prefers-reduced-motion:reduce){
          .acx-pascal .acx-pascal-carriage,.acx-pascal .acx-pascal-rod{transition:none}
          .acx-pascal .acx-pascal-stroke .acx-pascal-lever,.acx-pascal .acx-pascal-stroke .acx-pascal-piston{animation:none}
        }
      </style>
      <div class="acx-layout">
        <section class="acx-stage" aria-label="مشهد الرافعة">
          ${art()}
          <div class="acx-pascal-progress">
            <span class="acx-chip">الارتفاع: <span data-pascal-height>${qty(0,'cm')}</span> من ${qty(GOAL_CM,'cm')}</span>
            <progress data-pascal-progress max="${GOAL_CM}" value="0" aria-label="ارتفاع المنصة نحو الهدف"></progress>
            <span class="acx-chip">باقي <strong data-pascal-left>${n(MAX_STROKES)}</strong> ضغطة</span>
          </div>
          <p class="acx-note">كتلة السيارة ${qty(LOAD_KG,'kg')}. وزنها هو قوة الجاذبية المؤثرة عليها ويُقاس بالنيوتن.</p>
        </section>
        <section class="acx-controls" aria-label="مفاتيح تصميم الرافعة">
          <p class="acx-note"><strong>قبل الضخ:</strong> قارِن قوة الرفع بوزن السيارة أولًا. إذا كفت، فانظر كم ترفعها الضغطة الواحدة. للوصول إلى 6 سم في 12 ضغطة تحتاج إلى نصف سنتيمتر على الأقل في كل ضغطة.</p>
          <div class="acx-pascal-fields">
            <label>مساحة مكبس الرفع
              <select data-pascal-ram><option value="12">12 سم² · صغير</option><option value="20">20 سم² · متوسط</option><option value="28">28 سم² · كبير</option></select>
            </label>
            <label>أقصى قوة تدفع بها ذراع المضخة
              <select data-pascal-hand><option value="100">100 نيوتن</option><option value="120">120 نيوتن</option><option value="160" selected>160 نيوتن</option><option value="200">200 نيوتن</option></select>
            </label>
          </div>
          <dl class="acx-pascal-meters">
            <div><dt>أقصى قوة رفع متاحة</dt><dd data-pascal-force></dd></div>
            <div><dt>وزن السيارة</dt><dd>${qty(LOAD_N,'N')}</dd></div>
            <div><dt>الارتفاع في ضغطة ناجحة</dt><dd data-pascal-rise></dd></div>
            <div><dt>قوة اليد اللازمة لبدء الرفع</dt><dd data-pascal-min></dd></div>
          </dl>
          <div class="acx-actions">
            <button class="acx-btn" type="button" data-pascal-pump>اضغط المضخّة</button>
            <button class="acx-btn" type="button" data-pascal-reset>ابدأ من جديد</button>
          </div>
          <p class="acx-result acx-pascal-status" data-pascal-status role="status"></p>
          <fieldset class="acx-pascal-check" data-pascal-concept hidden>
            <legend>تحقّق من فهمك</legend>
            <p class="acx-note">إذا كبّرت مكبس الرفع وأبقيت قوة يدك كما هي، ماذا يتغير عند مقارنة ضغطتين ناجحتين؟</p>
            <div class="acx-actions">
              <button type="button" class="acx-btn" data-pascal-predict="both" aria-pressed="false">تزيد القوة والارتفاع</button>
              <button type="button" class="acx-btn" data-pascal-predict="trade" aria-pressed="false">تزيد القوة ويقلّ الارتفاع</button>
              <button type="button" class="acx-btn" data-pascal-predict="same" aria-pressed="false">لا يتغير الارتفاع</button>
            </div>
            <p class="acx-result" data-pascal-concept-reply role="status"></p>
          </fieldset>
        </section>
      </div>
      <details class="acx-note">
        <summary>لماذا يعطي المكبس الأكبر قوة أعلى وحركة أقل؟</summary>
        <p>يضاعف الذراع قوة اليد 8 مرات على مكبس المضخة الصغير. مساحة ذلك المكبس 2 سم²، ويتحرك 6 سم في الضغطة الكاملة. لذلك يرسل كل مرة الحجم نفسه من الزيت، 12 سم³.</p>
        <p>الضغط ينتقل عبر الزيت. المكبس الأوسع يتلقى قوة أكبر من الضغط نفسه، لكنه يحتاج زيتًا أكثر لكل سنتيمتر يرتفعه. في تصميمك الحالي، كل ضغطة ناجحة ترفع السيارة <span data-pascal-why-rise></span>.</p>
        <p>عند استخدام أقل قوة كافية، الشغل على الذراع والشغل في رفع السيارة متساويان في هذا النموذج: <span data-pascal-work></span> لكل ضغطة ناجحة. الفرق في القوة يقابله فرق في المسافة.</p>
        <p>نفترض زيتًا غير قابل للانضغاط ورافعةً بلا احتكاك أو تسرّب، وصمامًا يمنع هبوط السيارة بين الضغطات. الأبعاد في الرسم للتوضيح؛ هذا التحدّي ليس دليلًا لاختيار رافعة حقيقية.</p>
      </details>
    </div>`;

    const at = id => root.querySelector(`[data-pascal-${id}]`);
    const ram = at('ram'), hand = at('hand'), pump = at('pump'), drawing = root.querySelector('.acx-pascal-art');
    const carriage = root.querySelector('.acx-pascal-carriage'), rod = root.querySelector('.acx-pascal-rod');
    let attempts = 0, successful = 0, height = 0, won = false, reported = false;

    function render() {
      const area = Number(ram.value);
      const handN = Number(hand.value);
      const ratio = area / SMALL_CM2;
      const capacity = handN * LEVER * ratio;
      const riseCM = STROKE_CM / ratio;
      const minHand = LOAD_N / (LEVER * ratio);
      const work = minHand * HAND_TRAVEL_M;
      const width = 10 * Math.sqrt(area);
      const adjustRect = (target, span) => { at(target).setAttribute('x', String(327 - span / 2)); at(target).setAttribute('width', String(span)); };
      adjustRect('cylinder', width + 10);
      adjustRect('oil', width);
      adjustRect('head', width - 2);
      carriage.style.transform = `translateY(${-18 * height}px)`;
      rod.style.transform = `scaleY(${(40 + 18 * height) / 148})`;
      at('force').innerHTML = qty(capacity,'N');
      at('rise').innerHTML = qty(riseCM,'cm');
      at('height').innerHTML = qty(height,'cm');
      at('min').innerHTML = qty(minHand,'N');
      at('why-rise').innerHTML = qty(riseCM,'cm');
      at('work').innerHTML = qty(work,'J');
      at('left').textContent = n(MAX_STROKES - attempts);
      at('progress').value = height;
      pump.disabled = won || attempts >= MAX_STROKES;
      ram.disabled = hand.disabled = attempts > 0;
      at('concept').hidden = attempts === 0;
      return {capacity, riseCM, minHand};
    }

    function say(message) { at('status').textContent = message; }
    function initialMessage() {
      return saved ? 'سبق أن أكملت التحدّي. جرّب تصميمًا آخر ولاحظ ما يتغيّر.' :
        'اختر تصميمك، ثم اضغط المضخّة. لتغيير التصميم بعد بدء المحاولة، اضغط «ابدأ من جديد».';
    }
    const concepts = [...root.querySelectorAll('[data-pascal-predict]')];
    for (const button of concepts) button.addEventListener('click', () => {
      for (const choice of concepts) choice.setAttribute('aria-pressed',String(choice===button));
      const msg = {
        both:'صحيح أن المكبس الأكبر يعطي قوة رفع أكبر عند ضغط الزيت نفسه. لكن الضغطة ترسل حجم الزيت نفسه، فينتشر على مساحة أكبر ويقلّ الارتفاع.',
        trade:'صحيح. مساحة أكبر تعطي قوة أعلى عند الضغط نفسه، لكن كمية الزيت الثابتة في الضغطة توزّع على مساحة أوسع، فيقلّ الارتفاع.',
        same:'الذي يبقى ثابتًا هو حجم الزيت الذي يدخل في الضغطة، لا المسافة. المسافة = الحجم ÷ مساحة مكبس الرفع، فتقلّ عندما تكبر المساحة.'
      };
      at('concept-reply').textContent = msg[button.dataset.pascalPredict];
    });
    ram.addEventListener('change', render);
    hand.addEventListener('change', render);
    at('reset').addEventListener('click', () => {
      attempts = successful = height = 0;
      won = false;
      drawing.classList.remove('acx-pascal-stroke');
      for (const choice of concepts) choice.setAttribute('aria-pressed','false');
      at('concept-reply').textContent = '';
      render();
      say('أعدنا المنصة إلى نقطة البداية. تستطيع الآن تغيير التصميم والمحاولة مجددًا.');
      ram.focus();
    });
    pump.addEventListener('click', () => {
      if (won || attempts >= MAX_STROKES) return;
      const design = render();
      attempts++;
      if (design.capacity < LOAD_N) {
        const reason = `قوة الرفع المتاحة ${n(design.capacity)} نيوتن، وهي أقل من وزنها البالغ ${n(LOAD_N)} نيوتن.`;
        const remedy = Number(hand.options[hand.options.length-1].value) < design.minHand ?
          'حتى أعلى قوة يد متاحة لا تكفي لهذا المكبس؛ أعد المحاولة بمكبس أوسع.' :
          `أعد المحاولة بقوة يد تتجاوز ${n(design.minHand)} نيوتن، أو غيّر مساحة المكبس.`;
        say(`${attempts >= MAX_STROKES?'انتهت الضغطات دون رفع.':'لم ترتفع السيارة:'} ${reason} ${remedy}`);
      } else {
        successful++;
        height = successful * design.riseCM;
        drawing.classList.remove('acx-pascal-stroke');
        // Restart the short lever gesture without using timers or gating rapid clicks.
        drawing.getBoundingClientRect();
        drawing.classList.add('acx-pascal-stroke');
        if (height + 1e-9 >= GOAL_CM) {
          won = true;
          say(`نجحت! رفعت السيارة ${n(height)} سم في ${n(attempts)} ضغطات. تحقّق شرطان: قوة الرفع ${n(design.capacity)} نيوتن تجاوزت وزن السيارة، وكل ضغطة رفعتها ${n(design.riseCM)} سم.`);
        } else if (attempts >= MAX_STROKES) {
          const needed = Math.ceil(GOAL_CM / design.riseCM - 1e-9);
          say(`انتهت الضغطات عند ${n(height)} سم. لم تنقصك القوة: كل ضغطة ضخت ${n(oilVolume)} سم³ من الزيت، لكن المكبس الواسع تحرّك ${n(design.riseCM)} سم فقط. كنت تحتاج إلى ${n(needed)} ضغطة؛ جرّب مكبسًا أصغر مع قوة يد تكفي.`);
        } else {
          say(`ارتفعت السيارة ${n(design.riseCM)} سم في هذه الضغطة. بقي ${n(Math.max(0,GOAL_CM - height))} سم إلى الهدف.`);
        }
      }
      render();
      if (won && !reported) {
        reported = true;
        complete();
      }
    });
    render();
    say(initialMessage());
  }
};
