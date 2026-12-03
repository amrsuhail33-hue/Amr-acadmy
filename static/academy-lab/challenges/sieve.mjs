const sieves = [19, 12.5, 9.5, 4.75, 0];
const groups = [
  {mm:7,g:200}, {mm:22,g:80}, {mm:2.5,g:120}, {mm:11,g:240},
  {mm:0.7,g:60}, {mm:16,g:170}, {mm:5.5,g:130}
];
const total = groups.reduce((sum,x)=>sum+x.g,0);
const retained = mm => sieves.findIndex(mesh=>mm>=mesh);
const sieveName = (i) => sieves[i] ? `منخل ${sieves[i]} mm` : 'صينية القاع (Pan)';
const label = (i) => sieves[i] ? `${sieves[i]} mm` : 'الصينية';
const num = value => value.toLocaleString('en',{maximumFractionDigits:2});
const percent = raw => {
  const plain=raw.trim().replace(/[٠-٩۰-۹]/g,ch=>String(ch.charCodeAt(0)-(ch.charCodeAt(0)>=0x6f0?0x6f0:0x660))).replace(/[٫,]/g,'.');
  return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(plain)?Number(plain):NaN;
};

const style = `
<style>
.acx-sieve .sv-groups,.acx-sieve .sv-bins{display:flex;gap:.45rem;flex-wrap:wrap;margin:.5rem 0 1rem}
.acx-sieve .sv-pick[aria-pressed=true]{background:var(--lab-scene-blue,#2366f1);color:white;border-color:transparent}
.acx-sieve .sv-pick[data-sorted=true]{text-decoration:line-through;opacity:.53}
.acx-sieve .sv-live{min-height:3.2rem}.acx-sieve .sv-live:empty::before{content:"اختَر مجموعة من العينة للبدء."}
.acx-sieve .sv-progress{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
.acx-sieve .sv-progress progress{width:min(100%,12rem);accent-color:var(--lab-scene-blue,#2366f1)}
.acx-sieve .sv-figure{margin:0;padding:.2rem}.acx-sieve .sv-figure svg{display:block;width:100%;height:auto}
.acx-sieve .sv-figure figcaption{font-size:.84rem;margin:.3rem 0}
.acx-sieve .sv-summary{margin-top:1rem}
.acx-sieve .sv-table-wrap{overflow-x:auto}.acx-sieve table{width:100%;border-collapse:collapse;min-width:340px}
.acx-sieve td,.acx-sieve th{padding:.55rem .35rem;border-bottom:1px solid var(--lab-scene-line,#c9d7e9);text-align:center}
.acx-sieve input[data-sieve-answer]{width:7rem;padding:.6rem;border:1px solid var(--lab-scene-line,#c9d7e9);border-radius:8px;background:var(--lab-scene-paper,#fff);color:var(--lab-scene-ink,#10223b);font:inherit}
</style>`;

const scene = (active, masses, trace) => {
  const ink='var(--lab-scene-ink, #10223b)', muted='var(--lab-scene-muted, #53657b)', blue='var(--lab-scene-blue, #2366f1)', teal='var(--lab-scene-teal, #008473)', line='var(--lab-scene-line, #c9d7e9)', paper='var(--lab-scene-paper, #fff)';
  const chosen=active>=0?active:trace?.group??-1;
  const preview=chosen<0?'اختَر حجمًا من العينة':`المجموعة: ${groups[chosen].mm} mm`;
  const meshSvg = masses.map((m,i)=>{
    const y=66+i*30, x=109+i*4, w=172-i*8;
    const pebble = [6.8,5.6,4.7,3.7,2.8][i];
    const slot = m ? Array.from({length:Math.min(19,Math.ceil(m/20))},(_,j)=>`<circle cx="${x+8+(j*7)%(w-16)}" cy="${y+15-(j%2)*4}" r="${pebble}" fill="${teal}" opacity=".82"/>`).join('') : '';
    const passing=trace && i<trace.stop;
    const end=trace && i===trace.stop;
    const mark=end?(trace.block?'توقّفت':'تمرّ ↓') : passing?'تمرّ ↓':'';
    return `<path d="M ${x} ${y} H ${x+w} L ${x+w-5} ${y+24} H ${x+5} Z" fill="${paper}" stroke="${end?blue:ink}" stroke-width="${end?3:2}"/>${slot}
      ${mark?`<text x="66" y="${y+17}" text-anchor="middle" fill="${end?blue:teal}" font-weight="750" font-size="13">${mark}</text>`:''}
      <path d="M ${x+6} ${y+21} H ${x+w-6}" stroke="${muted}" stroke-width="2" stroke-dasharray="${i===4?'none':i===0?'8 5':i===1?'6 4':i===2?'4 4':'2 3'}"/>
      <text x="305" y="${y+16}" text-anchor="middle" fill="${ink}" font-size="14">${label(i)}</text>
      <text x="393" y="${y+16}" text-anchor="middle" fill="${m?teal:muted}" font-size="14" direction="ltr">${num(m)} g</text>`;
  }).join('');
  const symbol = chosen<0?'':`<path d="M 159 39 Q 169 24 187 28 Q 200 18 215 31 Q 226 32 229 43 L 223 51 H 164 Z" fill="${blue}" opacity=".75"/>`;
  return `<svg viewBox="0 0 470 238" aria-hidden="true" focusable="false">
    <rect x="3" y="3" width="464" height="232" rx="18" stroke="${line}" fill="${paper}" fill-opacity=".7"/>
    <text x="195" y="22" text-anchor="middle" direction="rtl" fill="${muted}" font-size="14">${preview}</text>
    ${symbol}
    <path d="M 195 49 v 10 m -4 -3 l 4 4 l 4 -4" stroke="${blue}" fill="none" stroke-width="2"/>
    <text x="301" y="45" text-anchor="middle" fill="${muted}" font-size="12">الفتحة</text>
    <text x="395" y="45" text-anchor="middle" fill="${muted}" font-size="12">الكتلة المحجوزة</text>
    ${meshSvg}
  </svg>`;
};

function results(masses) {
  let cumulative=0;
  return masses.map((mass,i)=>{
    cumulative += mass;
    return {i,mass,cumulative,retained:100*mass/total,passing:100*(total-cumulative)/total};
  });
}

const gradingCurve = rows => {
  const ink='var(--lab-scene-ink, #10223b)', muted='var(--lab-scene-muted, #53657b)', blue='var(--lab-scene-blue, #2366f1)', line='var(--lab-scene-line, #c9d7e9)';
  const x=mm=>66+330*Math.log(mm/4.75)/Math.log(19/4.75);
  const y=pass=>164-111*pass/100;
  const data=rows.filter(row=>sieves[row.i]>0).reverse();
  return `<svg viewBox="0 0 470 224" aria-hidden="true" focusable="false">
    <text x="235" y="25" text-anchor="middle" fill="${ink}" font-size="16">منحنى التدرّج الحبيبي</text>
    ${[0,25,50,75,100].map(p=>`<line x1="66" x2="396" y1="${y(p)}" y2="${y(p)}" stroke="${line}"/><text x="54" y="${y(p)+4}" text-anchor="end" fill="${muted}" font-size="12">${p}%</text>`).join('')}
    <path d="M 66 53 V164 H396" stroke="${muted}" fill="none"/>
    <polyline points="${data.map(row=>`${x(sieves[row.i])},${y(row.passing)}`).join(' ')}" stroke="${blue}" stroke-width="3" fill="none"/>
    ${data.map(row=>`<circle cx="${x(sieves[row.i])}" cy="${y(row.passing)}" r="4.5" fill="${blue}"/><text x="${x(sieves[row.i])}" y="${y(row.passing)-11}" text-anchor="middle" fill="${ink}" font-size="12">${num(row.passing)}%</text><text x="${x(sieves[row.i])}" y="185" text-anchor="middle" fill="${muted}" font-size="12">${sieves[row.i]}</text>`).join('')}
    <text x="235" y="207" text-anchor="middle" direction="rtl" fill="${ink}" font-size="13">فتحة المنخل (mm) • مقياس لوغاريتمي</text>
  </svg>`;
};

export default {
  id:'sieve', title:'مختبر التحليل المنخلي', tag:'فرز ووزن', icon:'layer-group',
  description:'افرز عيّنة ركام افتراضية، وزِن المحجوز فوق كل منخل، ثم اقرأ منحنى التدرّج الحبيبي.',
  mount(root, {complete, saved}={}) {
    let active=-1, placements=new Map(), reported=false, trace=null;
    const wasSaved=saved===true||saved?.complete===true||saved?.completed===true;
    let solved=Boolean(wasSaved);
    root.innerHTML = `<div class="acx-sieve">${style}
      <div class="acx-layout">
        <div class="acx-stage">
          <figure class="sv-figure"><div data-sieve-scene></div><figcaption>أكبر فتحة في الأعلى. عند اختيار منخل تظهر رحلة الحبة خطوة بخطوة؛ وتُضاف كتلتها فقط عندما تسجّل المحجوز الصحيح.</figcaption></figure>
        </div>
        <div class="acx-controls">
          <p class="acx-note">كل مجموعة تمثّل حبيبات بحجم واحد. الصحن الأخير بلا فتحات، لذلك يجمع كل ما مرّ من المناخل.</p>
          <p><strong>كيف تفرز؟</strong> ابدأ من أكبر فتحة. إذا كانت الحبة أصغر من الفتحة تمرّ للأسفل؛ أول منخل لا تستطيع المرور منه هو المنخل الذي يحجزها. إذا مرّت من الجميع تصل إلى صينية القاع.</p>
          <div class="sv-progress"><span class="acx-chip" data-sieve-count>0 من 7 مجموعات</span><progress aria-label="تقدم فرز العينة" max="7" value="0"></progress><span class="acx-chip" data-sieve-mass>0 / 1000 g</span></div>
          ${wasSaved?'<p class="acx-note">أكملت هذا المختبر سابقًا. يمكنك إعادة التجربة.</p>':''}
          <div><strong id="ac-sieve-group-label">1. اختر مجموعة من العينة</strong>
            <div class="sv-groups" role="group" aria-labelledby="ac-sieve-group-label">${groups.map((p,i)=>`<button type="button" class="acx-btn sv-pick" data-sieve-group="${i}" aria-pressed="false"><bdi>${p.mm} mm</bdi> · <bdi>${p.g} g</bdi></button>`).join('')}</div>
          </div>
          <div><strong id="ac-sieve-bin-label">2. إلى أي منخل أو صينية تذهب؟</strong>
            <div class="sv-bins" role="group" aria-labelledby="ac-sieve-bin-label">${sieves.map((_,i)=>`<button type="button" class="acx-btn" data-sieve-bin="${i}">${sieveName(i)}</button>`).join('')}</div>
          </div>
          <p class="acx-result sv-live" data-sieve-feedback role="status" aria-live="polite"></p>
          <div class="acx-actions"><button type="button" class="acx-btn" data-sieve-report disabled>احسب النتائج</button><button type="button" class="acx-btn" data-sieve-reset>ابدأ من جديد</button></div>
        </div>
      </div>
      <section class="sv-summary" data-sieve-summary hidden></section>
    </div>`;
    const get = key => root.querySelector(`[data-sieve-${key}]`);
    const masses = () => {
      const bins=sieves.map(()=>0);
      placements.forEach((bin,i)=>{bins[bin]+=groups[i].g;});
      return bins;
    };
    const announce = msg => { get('feedback').textContent=msg; };
    const render = () => {
      const bins=masses();
      get('scene').innerHTML=scene(active,bins,trace);
      get('count').textContent=`${placements.size} من ${groups.length} مجموعات`;
      root.querySelector('progress').value=placements.size;
      get('mass').textContent=`${bins.reduce((sum,m)=>sum+m,0)} / ${total} g`;
      get('report').disabled=placements.size!==groups.length;
      root.querySelectorAll('[data-sieve-group]').forEach(btn=>{
        const i=Number(btn.dataset.sieveGroup), used=placements.has(i);
        btn.disabled=used;
        btn.dataset.sorted=String(used);
        btn.setAttribute('aria-pressed', String(i===active));
      });
    };
    const showReport = () => {
      if (placements.size!==groups.length) return;
      reported=true;
      const bins=masses(), rows=results(bins), expected=rows[2].passing;
      const summary=get('summary');
      summary.hidden=false;
      summary.innerHTML=`<h3 tabindex="-1" data-sieve-report-title>نتائج العيّنة</h3>
        <div class="acx-layout">
          <div class="acx-stage">
            <figure class="sv-figure">${gradingCurve(rows)}<figcaption>المنحنى يعرض النسبة المارّة لكل فتحة، ويستثني صينية القاع لأنها بلا فتحة.</figcaption></figure>
          </div>
          <div class="acx-controls">
            <div class="sv-table-wrap" tabindex="0" role="region" aria-label="جدول نتائج التحليل المنخلي"><table><thead><tr><th scope="col">المنخل</th><th scope="col">محجوز هنا (g)</th><th scope="col">محجوز هنا (%)</th><th scope="col">متراكم (g)</th><th scope="col">المارّ (%)</th></tr></thead>
            <tbody>${rows.map(row=>`<tr><th scope="row">${label(row.i)}</th><td>${num(row.mass)}</td><td>${num(row.retained)}</td><td>${num(row.cumulative)}</td><td>${row.i===4?'—':num(row.passing)}</td></tr>`).join('')}</tbody>
            <tfoot><tr><th scope="row">الإجمالي</th><td>${total}</td><td>100</td><td>—</td><td>—</td></tr></tfoot></table></div>
            <p class="acx-note">المارّ (%) = 100 − المحجوز التراكمي (%). احسب التراكمي من أعلى منخل حتى المنخل المطلوب، وليس من المنخل المطلوب وحده.</p>
            <form data-sieve-quiz>
              <label for="ac-sieve-answer"><strong>اختبر نفسك:</strong> كم النسبة المئوية المارّة من منخل <bdi>9.5 mm</bdi>؟</label>
              <div class="acx-actions"><div><input id="ac-sieve-answer" data-sieve-answer type="text" inputmode="decimal" autocomplete="off" dir="ltr" required> <span aria-hidden="true">%</span></div><button type="submit" class="acx-btn">تحقّق من إجابتي</button></div>
              <p class="acx-result" role="status" data-sieve-quiz-feedback></p>
            </form>
          </div>
        </div>`;
      let quiz=get('quiz');
      quiz.addEventListener('submit',event=>{
        event.preventDefault();
        const input=get('answer'), note=get('quiz-feedback'), value=percent(input.value);
        if (Math.abs(value-expected)<.005) {
          input.removeAttribute('aria-invalid');
          note.textContent=`صحيح! المحجوز المتراكم ${num(rows[2].cumulative)} g، والباقي يساوي ${num(total*expected/100)} g. إذن ${num(expected)}% من العينة أصغر من فتحة 9.5 mm.`;
          if (!solved) {solved=true; if (typeof complete==='function') complete();}
        } else {
          input.setAttribute('aria-invalid','true');
          const above=rows.slice(0,3).map(row=>row.mass);
          const retainedCumulative=100*rows[2].cumulative/total;
          if(!Number.isFinite(value)||value<0||value>100) note.textContent='أدخل رقمًا من 0 إلى 100، دون علامة النسبة.';
          else if(Math.abs(value-rows[2].retained)<.005) note.textContent='هذه نسبة المحجوز على هذا المنخل وحده. المطلوب هو ما مرّ منه؛ ابدأ بجمع كل المحجوز من الأعلى إلى هذه الفتحة.';
          else if(Math.abs(value-retainedCumulative)<.005) note.textContent='هذه نسبة المحجوز المتراكم. المطلوب نسبة ما مرّ منه، أي الجزء المكمّل إلى 100%.';
          else note.textContent=`اطرح مجموع المحجوز (${above.join(' + ')} g) من كتلة العينة، ثم اقسم الباقي على ${total} g واضرب في 100.`;
        }
      });
      get('report-title').focus();
    };
    root.querySelectorAll('[data-sieve-group]').forEach(btn=>btn.addEventListener('click',()=>{
      const i=Number(btn.dataset.sieveGroup);
      if (placements.has(i)) return;
      active=i; trace=null;
      announce(`اخترت حبيبات ${groups[i].mm} mm بكتلة ${groups[i].g} g. عند أي منخل تتوقف؟`);
      render();
    }));
    root.querySelectorAll('[data-sieve-bin]').forEach(btn=>btn.addEventListener('click',()=>{
      if (active<0) {announce('اختر مجموعة أولًا، ثم اختر مكان احتجازها.'); return;}
      const i=Number(btn.dataset.sieveBin), g=groups[active], correct=retained(g.mm);
      trace={group:active,stop:Math.min(i,correct),block:i>=correct};
      if (i!==correct) {
        announce(i<correct
          ? `فتحة ${sieves[i]} mm أكبر من حبة ${g.mm} mm، لذلك تمرّ منها. جرّب منخلًا أدق أو الصينية.`
          : `لم تصل الحبة إلى هذه الطبقة: توقّفت عند ${sieveName(correct)}، كما يبيّن الرسم. جرّب هذا المنخل.`);
        render();
        return;
      }
      placements.set(active,i); active=-1;
      const why=i===sieves.length-1?'مرّت الحبيبات من جميع المناخل.':`حجمها ${g.mm} mm وفتحة هذا المنخل ${sieves[i]} mm؛ فلم تمرّ.`;
      announce(`صحيح، أُضيفت ${g.g} g إلى ${sieveName(i)}. ${why}${placements.size===groups.length?' انتهى الفرز؛ احسب النتائج.':' اختر المجموعة التالية.'}`);
      render();
      (placements.size===groups.length?get('report'):root.querySelector('[data-sieve-group]:not(:disabled)'))?.focus({preventScroll:true});
    }));
    get('report').addEventListener('click',()=>{
      if(reported) get('report-title').focus(); else showReport();
    });
    get('reset').addEventListener('click',()=>{
      active=-1; placements.clear(); reported=false; trace=null;
      get('summary').replaceChildren(); get('summary').hidden=true;
      announce('رجعت العينة إلى البداية. اختر مجموعة لتبدأ الفرز.');
      render();
    });
    render();
  }
};
