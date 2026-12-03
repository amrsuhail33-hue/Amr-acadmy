// One fictional survey run, two instrument setups, and one shared turning point.
// The loop's arithmetic check is intentionally distinct from its benchmark misclosure.
const rows = [
  { point:'BM', station:'1', reading:'1.425', type:'BS', cue:'مرجع البداية', hi:'hi-1', rlFixed:'100.000' },
  { point:'A', station:'1', reading:'0.965', type:'IS', cue:'نقطة بينية', rl:'rl-a' },
  { point:'TP', station:'1', reading:'1.885', type:'FS', cue:'آخر قراءة قبل النقل', rl:'rl-tp' },
  { point:'TP', station:'2', reading:'0.755', type:'BS', cue:'نفس النقطة، بعد النقل', hi:'hi-2', repeats:true },
  { point:'B', station:'2', reading:'1.315', type:'IS', cue:'نقطة بينية', rl:'rl-b' },
  { point:'END', station:'2', reading:'0.495', type:'FS', cue:'آخر قراءة في المسار', rl:'rl-end' },
];
const keys = [
  ['hi-1',101.425,'HI عند الجهاز 1','ابدأ بمنسوب BM وزِد عليه قراءة المؤخرة، ولا تطرحها.'],
  ['rl-a',100.460,'RL عند A','اطرح قراءة A من ارتفاع الجهاز 1. انخفاض قراءة القامة يعني عادةً ارتفاع النقطة، عند ثبات الجهاز.'],
  ['rl-tp',99.540,'RL عند TP','TP لا تنتقل. احسب منسوبها أولًا بطرح قراءة FS من ارتفاع الجهاز 1.'],
  ['hi-2',100.295,'HI عند الجهاز 2','ابدأ بمنسوب TP الذي حسبته، ثم اجمع عليه قراءة BS الجديدة بعد نقل الجهاز.'],
  ['rl-b',98.980,'RL عند B','B قِيسَت من الجهاز 2، فلا تستخدم ارتفاع الجهاز 1.'],
  ['rl-end',99.800,'RL عند END','استخدم HI للجهاز 2 ناقص قراءة المقدمة النهائية. لا تنسخ المنسوب المعلوم؛ ستقارنه بقياسك في الخطوة التالية.'],
];
const closure = [
  ['sum-bs',2.180,'ΣBS: مجموع المؤخرات','اجمع قراءتي المؤخرة فقط: أول قراءة على BM، ثم أول قراءة على TP بعد النقل.'],
  ['sum-fs',2.380,'ΣFS: مجموع المقدّمات','اجمع قراءتي المقدّمة فقط: آخر قراءة من كل جهاز. لا تجمع IS.'],
  ['delta-staff',-.200,'ΣBS − ΣFS','اطرح مجموع المقدّمات من مجموع المؤخرات. اكتب السالب إذا كان الناتج أقل من صفر.'],
  ['delta-rl',-.200,'RL المقاس للنهاية − RL للبداية','اطرح منسوب BM من منسوب END الذي حسبته، لا من قيمته المنشورة.'],
  ['misclosure',.002,'خطأ الإغلاق: END المقاس − END المعلوم','قارن المنسوب الذي حسبته للنهاية بالمنسوب المعلوم 99.798 م، وليس بمنسوب البداية.'],
];
const typeLabels = {BS:'مؤخرة', IS:'بينية', FS:'مقدّمة'};
const arab = new Intl.NumberFormat('ar', {numberingSystem:'latn', maximumFractionDigits:0});
const fmt = n => arab.format(n);
const solution = Object.fromEntries([...keys,...closure]);
const ink='var(--lab-scene-ink,#193250)', muted='var(--lab-scene-muted,#496783)', blue='var(--lab-scene-blue,#2469ca)', teal='var(--lab-scene-teal,#007d76)', stroke='var(--lab-scene-line,#a0b5c9)', paper='var(--lab-scene-paper,#fff)';
const flex='display:grid;gap:.4rem';
const isolation = 'dir="ltr"';
const yFor = (value) => 152 - (value-99)*42;
const field = (id,label) => `<input type="text" inputmode="decimal" autocomplete="off" ${isolation} data-level-calc="${id}" aria-label="${label} بالمتر" placeholder="0.000" style="width:100%;min-width:66px;max-width:130px;padding-inline:.35rem;text-align:center" />`;

function picture(active=0) {
  const staff = [
    {label:'BM',x:52,rl:100,high:101.425,clr:blue},
    {label:'A',x:143,rl:100.460,high:101.425,clr:blue},
    {label:'TP',x:269,rl:99.540,high:101.425,clr:ink},
    {label:'B',x:401,rl:98.980,high:100.295,clr:teal},
    {label:'END',x:487,rl:99.800,high:100.295,clr:teal},
  ];
  const shape=staff.map((p,i)=> (i?'L':'M')+` ${p.x} ${yFor(p.rl)}`).join(' ');
  const row=rows[active], target=staff.find(p=>p.label===row.point);
  const primary=row.station==='1', sight=primary?101.425:100.295, stationColor=primary?blue:teal;
  const line=(from,to,h,c,highlight)=>`<line x1="${from}" y1="${yFor(h)}" x2="${to}" y2="${yFor(h)}" stroke="${c}" stroke-width="${highlight?2.8:1.5}" opacity="${highlight?1:.55}" stroke-dasharray="5 4"/>`;
  const tripod=(x,h,c)=>{const y=yFor(h);return `<path d="M ${x} ${y+5} V ${y+20} M ${x} ${y+18} L ${x-12} ${y+43} M ${x} ${y+18} L ${x+12} ${y+43}" fill="none" stroke="${c}" stroke-width="2"/><rect x="${x-11}" y="${y-4}" width="22" height="8" rx="2" fill="${c}"/>`;};
  const labels=staff.map(({label,x,rl,high,clr})=>{
    const bottom=yFor(rl), top=yFor(high)-11;
    return `<line x1="${x}" x2="${x}" y1="${top}" y2="${bottom}" stroke="${clr}" stroke-width="3.2" stroke-linecap="round"/><circle cx="${x}" cy="${bottom}" r="4" fill="${ink}"/><text x="${x}" y="${bottom+19}" fill="${ink}" text-anchor="middle" font-size="14" font-weight="700">${label}</text>`;
  }).join('');
  return `<svg viewBox="0 0 535 193" width="100%" role="img" aria-label="مخطط مسار تسوية: الجهاز الأول يرى BM ثم A ثم TP. الجهاز الثاني يبدأ من نفس TP ثم B ثم END." style="display:block;max-height:245px">
    <g direction="ltr">
      <rect x="3" y="3" width="529" height="185" rx="14" fill="${paper}" stroke="${stroke}"/>
      <path d="${shape} L 487 177 H 52 Z" fill="${stroke}" opacity=".23"/>
      <path d="${shape}" fill="none" stroke="${muted}" stroke-width="2.4" stroke-linecap="round"/>
      ${line(52,269,101.425,blue,primary)}${line(269,487,100.295,teal,!primary)}
      ${tripod(188,101.425,blue)}${tripod(346,100.295,teal)}
      ${labels}
      <line x1="${target.x-10}" y1="${yFor(sight)}" x2="${target.x-10}" y2="${yFor(target.rl)}" stroke="${stationColor}" stroke-width="2.5"/>
      <path d="M ${target.x-14} ${yFor(sight)} h 8 M ${target.x-14} ${yFor(target.rl)} h 8" stroke="${stationColor}" stroke-width="2"/>
      <circle cx="269" cy="${yFor(101.425)}" r="4" fill="${paper}" stroke="${blue}" stroke-width="2"/>
      <circle cx="269" cy="${yFor(100.295)}" r="4" fill="${paper}" stroke="${teal}" stroke-width="2"/>
      <text x="185" y="30" direction="rtl" text-anchor="middle" fill="${blue}" font-size="15" font-weight="700">الجهاز 1</text>
      <text x="346" y="71" direction="rtl" text-anchor="middle" fill="${teal}" font-size="15" font-weight="700">الجهاز 2</text>
    </g>
  </svg>`;
}

function parseMeasurement(raw) {
  const cleaned=raw.trim()
    .replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-0x660))
    .replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-0x6f0))
    .replace(/[٫,]/g,'.')
    .replace(/−/g,'-');
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(cleaned) ? Number(cleaned) : NaN;
}

function correct(el,id) {
  const n=parseMeasurement(el.value);
  return Number.isFinite(n) && Math.abs(n-solution[id])<.000501;
}

function mount(root,{complete,saved}={}) {
  let rewarded = saved === true || saved?.complete === true || saved?.done === true;
  const render = () => {
    let phase=0;
    const classes=rows.map(()=>null);
    const cols=Object.keys(typeLabels);
    root.innerHTML=`
      <div class="acx-layout">
        <section class="acx-stage">
          <strong>مسار الميزان: من المرجع إلى نهاية الطريق</strong>
          <div data-level-diagram>${picture()}</div>
          <p class="acx-note" data-level-observation></p>
          <div class="acx-actions">
            <span class="acx-chip">مرجع البداية: <bdi ${isolation}>100.000 م</bdi></span>
            <span class="acx-chip">منسوب النهاية المعلوم: <bdi ${isolation}>99.798 م</bdi></span>
          </div>
          <p class="acx-note">المخطط للتوضيح. الجهاز تغيّر مكانه عند TP، لكن منسوب الأرض عند TP لم يتغير.</p>
        </section>
        <section class="acx-controls">
          <span class="acx-chip" data-level-progress>0 / 6 قراءات موزّعة</span>
          <strong data-level-step style="display:block">1 · صنّف قراءات القامة</strong>
          <p data-level-instructions>ضع كل قراءة في خانتها: أول قراءة من الجهاز BS، آخر قراءة قبل النقل أو الإنهاء FS، وما بينهما IS.</p>
          <p class="acx-result" data-level-feedback role="status" aria-live="polite">ابدأ من صف BM.</p>
          <div class="acx-actions">
            <button type="button" class="acx-btn acx-primary" data-level-check>تحقق من التصنيف</button>
            <button type="button" class="acx-btn" data-level-reset>إعادة التجربة</button>
          </div>
        </section>
      </div>
      <section class="acx-stage" style="margin-block-start:.75rem">
        <strong>دفتر التسوية</strong>
        <p class="acx-note">كل القيم بالمتر. على الشاشات الصغيرة يمكنك تمرير الجدول أفقيًا.</p>
        <div tabindex="0" role="region" aria-label="جدول دفتر التسوية قابل للتمرير أفقيًا" style="overflow-x:auto">
          <table style="width:100%;min-width:390px;border-collapse:collapse;text-align:center;font-size:.88rem" data-level-book>
            <caption style="text-align:start;font-size:.82rem;color:var(--text-muted);padding-block:.3rem">BS = مؤخرة، IS = بينية، FS = مقدّمة، HI = ارتفاع خط النظر، RL = منسوب النقطة</caption>
            <thead>
              <tr>
                <th scope="col" style="text-align:start">النقطة / الجهاز</th>
                <th scope="col">القراءة</th>
                ${cols.map(c=>`<th scope="col" ${isolation} title="${typeLabels[c]}">${c}</th>`).join('')}
                <th scope="col" hidden data-level-extra ${isolation}>HI</th>
                <th scope="col" hidden data-level-extra ${isolation}>RL</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((r,i)=>`<tr data-level-row="${i}" style="border-block-start:1px solid var(--border)${i===3?';border-block-start-width:2px':''}">
                <th scope="row" style="padding:.4rem .25rem;text-align:start"><bdi ${isolation}>${r.point}</bdi> <span class="acx-chip">${r.station}</span><br><small style="font-weight:400;white-space:nowrap">${r.cue}</small></th>
                <td ${isolation} style="font-variant-numeric:tabular-nums">${r.reading}</td>
                ${cols.map(c=>`<td style="padding:.15rem"><button type="button" class="acx-btn" data-level-place="${i}:${c}" aria-pressed="false" aria-label="الصف ${fmt(i+1)}، ${r.point} من الجهاز ${r.station}: ${typeLabels[c]}" style="min-width:40px;width:100%;padding-inline:0;white-space:nowrap"><bdi ${isolation}>—</bdi></button></td>`).join('')}
                <td hidden data-level-extra style="padding:.2rem">${r.hi?field(r.hi,`ارتفاع الجهاز ${r.station}`):'—'}</td>
                <td hidden data-level-extra style="padding:.2rem">${r.rl?field(r.rl,`منسوب ${r.point}`):r.rlFixed?`<bdi ${isolation}>${r.rlFixed}</bdi>`:r.repeats?'<small>نفس TP</small>':'—'}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <details>
          <summary>تلميح: ما الفرق بين صفّي TP؟</summary>
          <p class="acx-note">خُذ آخر قراءة من الجهاز 1 على TP قبل نقله. ثم خُذ أول قراءة من الجهاز 2 على القامة فوق نفس TP. القراءة الأولى تعطي RL للنقطة، والثانية تُستخدم لحساب HI الجديد.</p>
        </details>
      </section>
      <section class="acx-stage" hidden data-level-closure style="margin-block-start:.75rem">
        <strong>هل الحساب متزن؟</strong>
        <p class="acx-note">يجب أن يساوي <bdi ${isolation}>ΣBS − ΣFS</bdi> تغيّر المنسوب المحسوب. بعد ذلك قارن النهاية المقاسة بالنهاية المعلومة؛ قد ينجح فحص الحساب مع بقاء خطأ صغير في القياس.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(165px,100%),1fr));gap:.55rem">
          ${closure.map(([id,n,label])=>`<div style="${flex}"><span>${label}</span><div style="display:flex;gap:.25rem;align-items:center">${field(id,label)}${id.startsWith('sum-')?'':`<button type="button" class="acx-btn" data-level-sign="${id}" aria-label="بدّل إشارة ${label}" title="بدّل الإشارة">±</button>`}</div></div>`).join('')}
        </div>
      </section>`;
    const get = selector=>root.querySelector(selector);
    const els = selector=>root.querySelectorAll(selector);
    const say = message=>{get('[data-level-feedback]').textContent=message;};
    const progress=get('[data-level-progress]');
    const selectObservation=i=>{
      const r=rows[i];
      get('[data-level-diagram]').innerHTML=picture(i);
      get('[data-level-observation]').textContent=`القياس المحدد: ${r.point} من الجهاز ${r.station}، قراءة القامة ${r.reading} م. الخط العمودي الملوّن يربط سطح الأرض بخط النظر.`;
      els('[data-level-row]').forEach((row,n)=>{row.style.background=n===i?'var(--primary-light)':'';});
    };
    const check=get('[data-level-check]');
    const step=get('[data-level-step]');
    const details=get('[data-level-instructions]');
    const elFor=id=>get(`[data-level-calc="${id}"]`);
    const mark=el=>{el.setAttribute('aria-invalid','true');el.style.outline='2px solid var(--lab-scene-blue,#2469ca)';el.focus();};
    const clear=el=>{el.removeAttribute('aria-invalid');el.style.outline='';};
    const lockRange=rs=>rs.forEach(([id,n])=>{
      const input=elFor(id);
      input.value=n.toFixed(3);
      input.readOnly=true;
      clear(input);
    });
    const checkRange=rs=>{
      for (const [id,n,label,hint] of rs) {
        const el=elFor(id);
        if (!el.value.trim()) {
          say(`أدخل ${label} أولًا.`);
          mark(el);
          return false;
        }
        if (!correct(el,id)) {
          say(`راجع ${label}. ${hint}`);
          mark(el);
          return false;
        }
      }
      return true;
    };
    const place=(i,c)=>{
      const row=rows[i];
      classes[i]=c;
      for(const col of cols){
        const b=get(`[data-level-place="${i}:${col}"]`);
        const picked=c===col;
        b.setAttribute('aria-pressed',String(picked));
        b.firstElementChild.textContent=picked?row.reading:'—';
      }
      progress.textContent=`${fmt(classes.filter(Boolean).length)} / ${fmt(rows.length)} قراءات موزّعة`;
      selectObservation(i);
    };
    els('[data-level-place]').forEach(button=>{
      const [row,col]=button.dataset.levelPlace.split(':');
      button.addEventListener('focus',()=>selectObservation(Number(row)));
      button.addEventListener('click',()=>place(Number(row),col));
    });
    const fieldRows={'hi-1':0,'rl-a':1,'rl-tp':2,'hi-2':3,'rl-b':4,'rl-end':5};
    els('[data-level-calc]').forEach(input=>{
      const i=fieldRows[input.dataset.levelCalc];
      if(i!==undefined) input.addEventListener('focus',()=>selectObservation(i));
      input.addEventListener('input',()=>clear(input));
      input.addEventListener('keydown',e=>{
        if(e.key==='Enter' && !check.disabled){e.preventDefault();check.click();}
      });
    });
    els('[data-level-sign]').forEach(btn=>btn.addEventListener('click',()=>{
      const input=elFor(btn.dataset.levelSign);
      const value=input.value.trim();
      input.value=/^[−-]/.test(value)?value.slice(1):'−'+value.replace(/^\+/, '');
      clear(input);
      input.focus();
    }));
    get('[data-level-reset]').addEventListener('click',()=>{
      render();
      get('[data-level-place="0:BS"]').focus();
    });
    check.addEventListener('click',()=>{
      if(phase===0) {
        const i=rows.findIndex((r,j)=>classes[j]!==r.type);
        if(i!==-1) {
          const r=rows[i];
          say(classes[i]===null
            ? `ضع القراءة ${r.reading} لنقطة ${r.point} من الجهاز ${r.station} في إحدى الخانات.`
            : r.point==='TP'
              ? (i===2?'على TP قبل النقل هذه آخر قراءة من الجهاز 1، وليست قراءة بينية.':'على TP بعد النقل هذه أول قراءة من الجهاز 2، ولا تتغير نقطة القامة.')
              : `راجع ${r.point} مع الجهاز ${r.station}: هل قراءتها أول قراءة، أم في الوسط، أم آخر قراءة؟`);
          get(`[data-level-place="${i}:${classes[i]||cols[0]}"]`).focus();
          return;
        }
        phase=1;
        els('[data-level-place]').forEach(el=>{el.disabled=true;});
        els('[data-level-extra]').forEach(el=>{el.hidden=false;});
        get('[data-level-book]').style.minWidth='535px';
        progress.textContent='✓ التصنيف';
        step.textContent='2 · احسب HI وRL بالترتيب';
        details.textContent='HI = منسوب النقطة المرجعية + BS. ولحساب RL اطرح قراءة القامة من HI للجهاز نفسه. اكتب النتائج إلى أقرب 0.001 م.';
        say('صحيح. على TP سجلنا FS قبل النقل وBS بعده. احسب الآن ارتفاع الجهاز 1 من BM.');
        check.textContent='تحقق من المناسيب';
        elFor('hi-1').focus();
      } else if(phase===1) {
        if(!checkRange(keys)) return;
        phase=2;
        lockRange(keys);
        get('[data-level-closure]').hidden=false;
        step.textContent='3 · افحص الحساب وخطأ الإغلاق';
        details.textContent='احسب مجموع القراءات الخلفية والأمامية، وقارن فرقها بفرق المناسيب. ثم قارن END المقاس بالمنسوب المعلوم.';
        progress.textContent='✓ التصنيف والمناسيب';
        say('المناسيب صحيحة. عند TP توصلنا لنفس منسوب القاعدة: 101.425 − 1.885 = 99.540 م، ثم أضفنا 0.755 م لحساب خط النظر الجديد.');
        check.textContent='تحقق من الإغلاق';
        elFor('sum-bs').focus();
      } else if(phase===2) {
        if(!checkRange(closure)) return;
        phase=3;
        lockRange(closure);
        check.disabled=true;
        els('[data-level-sign]').forEach(btn=>{btn.disabled=true;});
        progress.textContent='✓ أُغلق الدفتر';
        get('[data-level-step]').textContent='✓ أكملت دفتر التسوية';
        get('[data-level-feedback]').innerHTML='اتزن الحساب: <bdi dir="ltr">2.180 − 2.380 = 99.800 − 100.000 = −0.200</bdi> م، أي أن نهاية المسار أخفض من البداية بـ20 سم.';
        get('[data-level-closure]').insertAdjacentHTML('beforeend','<p class="acx-result">خطأ الإغلاق <bdi dir="ltr">99.800 − 99.798 = +0.002</bdi> م، أي أن القياس أعلى من المنسوب المعلوم بـ2 مم. تطابق طرفي فحص الحساب لا يعني انعدام خطأ القياس.</p>');
        if(!rewarded){rewarded=true;if(typeof complete==='function') complete();}
      }
    });
    selectObservation(0);
  };
  render();
}

export default {
  id:'leveling',
  title:'دفتر تسوية: احسب المناسيب',
  tag:'مختبر مساحة',
  description:'صنّف القراءات، انقل جهاز الميزان عند نقطة التحويل، وأغلق دفتر المناسيب بفحص حسابي.',
  icon:'ruler',
  mount,
};
