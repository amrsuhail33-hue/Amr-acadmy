// A fictional separation puzzle. Numbers are teaching data, not instructions for real chromatography.
const dyes = [
  {name:'ندى', letter:'A', rf:.25, shade:'blue'},
  {name:'موج', letter:'B', rf:.4, shade:'blue'},
  {name:'شفق', letter:'C', rf:.7, shade:'teal'},
  {name:'مرجان', letter:'D', rf:.85, shade:'teal'}
];
const unknown=[0,2];
const choices=[40,60,80];
const format = new Intl.NumberFormat('en',{maximumFractionDigits:2});
const fmt = value => format.format(value);

const css = `<style>
.acx-chrom .ch-paper {margin:0}.acx-chrom .ch-paper svg{display:block;width:100%;height:auto}
.acx-chrom .ch-paper figcaption{font-size:.86rem;margin:.45rem 0}
.acx-chrom .ch-dyes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;margin:.5rem 0}
.acx-chrom .ch-dyes button{text-align:center}.acx-chrom .ch-dyes button[aria-pressed=true]{background:var(--primary-light);color:var(--primary);border-color:var(--primary)}
.acx-chrom select,.acx-chrom input{max-width:100%;padding:.45rem .55rem;min-height:42px;border:1px solid var(--border,#c9d7e9);border-radius:10px;background:var(--bg-card,#fff);color:var(--text-main,#10223b);font:inherit}
.acx-chrom input{width:6rem}.acx-chrom .ch-readings{overflow-x:auto;margin-block:.6rem}
.acx-chrom table{border-collapse:collapse;width:100%}
.acx-chrom th,.acx-chrom td{border-bottom:1px solid var(--lab-scene-line,#c9d7e9);text-align:center;padding:.45rem .25rem;font-size:.85rem}
.acx-chrom .ch-live{min-height:2.5rem}.acx-chrom .ch-instructions{margin-block:.6rem}
.acx-chrom [hidden]{display:none!important}
</style>`;

function paper(front, progress) {
  const ink='var(--lab-scene-ink, #10223b)', muted='var(--lab-scene-muted, #53657b)', blue='var(--lab-scene-blue, #2366f1)', teal='var(--lab-scene-teal, #008473)', line='var(--lab-scene-line, #c9d7e9)', background='var(--lab-scene-paper, #fff)';
  const baseY=218, px=2.02, y=baseY-front*progress*px;
  const x=[108,173,238,303,389], names=['A','B','C','D','X'];
  const spots=dyes.map((d,i)=>({lane:i,d})).concat(unknown.map(i=>({lane:4,d:dyes[i]})));
  const symbols=progress>0
    ? spots.map(({lane,d})=>{
      const xx=x[lane], yy=baseY-front*progress*d.rf*px, color=d.shade==='blue'?blue:teal;
      return `<circle cx="${xx}" cy="${yy}" r="9" fill="${color}" opacity=".2"/><circle cx="${xx}" cy="${yy}" r="4" fill="${color}"/>`;
    }).join('')
    : x.map((xx,i)=>`<circle cx="${xx}" cy="${baseY}" r="5" fill="${i===4?muted:i<2?blue:teal}"/>`).join('');
  return `<svg viewBox="0 0 480 278" direction="ltr" aria-hidden="true" focusable="false">
    <rect x="66" y="37" width="366" height="217" rx="15" fill="${background}" stroke="${line}" stroke-width="2"/>
    <rect x="67" y="${y}" width="364" height="${baseY-y}" fill="${blue}" opacity=".08"/>
    ${x.map((xx,i)=>`<line x1="${xx}" x2="${xx}" y1="50" y2="${baseY}" stroke="${line}" opacity="${i===4?.9:.5}"/><text x="${xx}" y="242" text-anchor="middle" fill="${ink}" font-size="16" font-weight="${i===4?800:500}">${names[i]}</text>`).join('')}
    <line x1="70" x2="429" y1="${baseY}" y2="${baseY}" stroke="${muted}" stroke-width="2"/>
    ${progress>0?`<line x1="70" x2="429" y1="${y}" y2="${y}" stroke="${blue}" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="427" y="${y-8}" text-anchor="end" fill="${blue}" font-size="13">${fmt(front*progress)} mm</text>
      <text x="110" y="${y-8}" fill="${muted}" font-size="12" text-anchor="middle" direction="rtl">جبهة الفصل</text>`:''}
    ${[0,10,20,30,40,50,60,70,80].map(d=>{
      const yy=baseY-d*px;
      return `<line x1="51" x2="61" y1="${yy}" y2="${yy}" stroke="${muted}"/><text x="43" y="${yy+4}" text-anchor="end" fill="${muted}" font-size="11">${d}</text>`;
    }).join('')}<text x="43" y="42" text-anchor="end" fill="${muted}" font-size="11">mm</text>
    ${symbols}
    <text x="240" y="272" text-anchor="middle" fill="${muted}" direction="rtl" font-size="13">المسافة مقاسة من خط البداية عند الصفر</text>
  </svg>`;
}

export default {
  id:'chromatography', title:'بصمة الألوان: كروماتوغرافيا الورق', tag:'فصل وتعرّف', description:'شاهد الأصباغ تنفصل إلى بقع، ثم قارن المسافات لكشف مكوّنَي عينة مجهولة.', icon:'fingerprint',
  mount(root,{complete,saved}={}) {
    let stage='ready', animationToken=0, awarded=false;
    const selected=new Set();
    root.innerHTML=`<div class="acx-chrom">${css}
      <div class="acx-layout">
        <div class="acx-stage">
          <span class="acx-chip" data-ch-progress>1 من 3 · جهّز الورقة</span>
          <figure class="ch-paper"><div data-ch-paper></div><figcaption data-ch-caption>خط البداية يجمع البقع قبل الفصل. الأعمدة A إلى D للأصباغ المرجعية وX للمجهول.</figcaption></figure>
        </div>
        <div class="acx-controls">
          <p class="acx-note"><strong>الهدف:</strong> حدِّد صبغتَي العينة المجهولة X عن طريق مقارنة بصمتها بأصباغ معلومة فُصلت معها في الظروف نفسها.</p>
          <p class="ch-instructions">ابدأ الفصل، ثم قارن ارتفاع بقعتَي X بمراكز البقع المرجعية. اختر صبغتين واحسب معامل حركة البقعة الأقرب. لا تعتمد على اللون وحده: توجد صبغتان متشابهتان في كل لون.</p>
          ${saved?'<p class="acx-note">أكملت هذا المختبر سابقًا. يمكنك تجربة مسافة أخرى للجبهة.</p>':''}
          <div class="acx-actions">
            <label for="ac-ch-front">مسافة الجبهة في المحاكاة <select id="ac-ch-front" data-ch-front>${choices.map(n=>`<option value="${n}" ${n===60?'selected':''}>${n} mm</option>`).join('')}</select></label>
            <button type="button" class="acx-btn acx-primary" data-ch-develop>ابدأ الفصل</button>
            <button type="button" class="acx-btn" data-ch-reset>إعادة التجربة</button>
          </div>
          <p class="acx-result ch-live" role="status" data-ch-feedback>العينة X قد تحتوي على أكثر من صبغة. طوّر الورقة لتقرأ البصمة.</p>
          <div data-ch-readout hidden>
            <div class="ch-readings" data-ch-table></div>
            <p class="acx-note"><strong>معامل الحركة Rf</strong> = مسافة مركز البقعة عن البداية ÷ مسافة جبهة الفصل. هو نسبة بلا وحدة بين 0 و1.</p>
            <form data-ch-quiz>
              <div><strong id="ac-ch-dye-label">1. اختر الصبغتين الموجودتين في العينة X</strong>
                <div class="ch-dyes" role="group" aria-labelledby="ac-ch-dye-label">${dyes.map((d,i)=>`<button data-ch-dye="${i}" type="button" class="acx-btn" aria-pressed="false">${d.name} <bdi>(${d.letter})</bdi></button>`).join('')}</div>
              </div>
              <label for="ac-ch-rf"><strong>2.</strong> كم Rf للبقعة الأقرب إلى خط البداية في X؟</label>
              <div class="acx-actions"><input id="ac-ch-rf" data-ch-rf type="number" step="any" min="0" max="1" inputmode="decimal" required placeholder="0.00"><button data-ch-submit type="submit" class="acx-btn acx-primary">تحقّق من البصمة</button></div>
              <p class="acx-result ch-live" data-ch-answer role="status" hidden></p>
              <p class="acx-note" data-ch-transfer hidden></p>
            </form>
          </div>
        </div>
      </div>
    </div>`;
    const get = key => root.querySelector(`[data-ch-${key}]`);
    const front = () => Number(get('front').value);
    const setStatus = msg => {get('feedback').textContent=msg;};
    const answer = message => {
      const target=get('answer');
      target.textContent=message;
      target.hidden=!message;
    };
    const draw = progress => {get('paper').innerHTML=paper(front(),progress);};
    const setButtons = () => {
      root.querySelectorAll('[data-ch-dye]').forEach(btn=>{
        btn.setAttribute('aria-pressed', String(selected.has(Number(btn.dataset.chDye))));
      });
    };
    const readout = () => {
      const d=front();
      get('table').innerHTML=`<table><caption>مسافات البقع عن خط البداية. مسافة الجبهة المشتركة: <bdi>${d} mm</bdi></caption><thead><tr><th scope="col">العمود</th><th scope="col">المسافة (mm)</th></tr></thead><tbody>${
        dyes.map(x=>`<tr><th scope="row">${x.name} <bdi>(${x.letter})</bdi></th><td><bdi>${fmt(d*x.rf)}</bdi></td></tr>`).join('')
      }<tr><th scope="row">المجهول X</th><td><bdi>${unknown.map(i=>fmt(d*dyes[i].rf)).join(' ، ')}</bdi></td></tr></tbody></table>`;
      get('readout').hidden=false;
    };
    get('develop').addEventListener('click',()=>{
      if(stage!=='ready') return;
      stage='developing';
      get('progress').textContent='2 من 3 · راقب فصل البقع';
      get('front').disabled=true;
      get('develop').disabled=true;
      setStatus('ترتفع الجبهة على الورقة، وتتحرك بعض الأصباغ مسافة أكبر من غيرها.');
      const token=++animationToken;
      const finish=()=>{
        if(token!==animationToken||!get('paper')?.isConnected) return;
        stage='developed';
        get('progress').textContent='3 من 3 · قارن البصمات';
        draw(1);
        get('caption').textContent='الخط الأزرق المتقطّع هو الجبهة. قارن مركز كل بقعة في X بمراكز البقع المرجعية.';
        setStatus('اكتمل الفصل. ظهرت بقعتان في X. قارن موقعيهما بالأعمدة الأربعة.');
        readout();
      };
      const win=root.ownerDocument.defaultView;
      if(!win?.requestAnimationFrame || win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {finish(); return;}
      let start;
      const frame=now=>{
        if(token!==animationToken||!get('paper')?.isConnected) return;
        if(start===undefined) start=now;
        const t=Math.min(1,(now-start)/1200);
        if(t===1) finish();
        else {draw(t);win.requestAnimationFrame(frame);}
      };
      win.requestAnimationFrame(frame);
    });
    get('reset').addEventListener('click',()=>{
      animationToken++;
      stage='ready';
      selected.clear();
      get('front').disabled=false;
      get('develop').disabled=false;
      get('readout').hidden=true;
      get('transfer').hidden=true;
      get('progress').textContent='1 من 3 · جهّز الورقة';
      get('rf').value='';
      answer('');
      get('caption').textContent='خط البداية يجمع البقع قبل الفصل. الأعمدة A إلى D للأصباغ المرجعية وX للمجهول.';
      setStatus('رجعت الورقة إلى خط البداية. يمكنك تغيير مسافة الجبهة ثم الفصل مجددًا.');
      draw(0);setButtons();
    });
    get('front').addEventListener('change',()=>{if(stage==='ready')draw(0);});
    root.querySelectorAll('[data-ch-dye]').forEach(btn=>btn.addEventListener('click',()=>{
      const i=Number(btn.dataset.chDye);
      if(selected.has(i)) selected.delete(i);
      else if(selected.size===2) {answer('تظهر بقعتان في X. ألغِ تحديد صبغة قبل اختيار بديل.');return;}
      else selected.add(i);
      setButtons();
      answer('');
    }));
    get('quiz').addEventListener('submit',event=>{
      event.preventDefault();
      if(stage!=='developed') return;
      const guess=get('rf').valueAsNumber, low=Math.min(...unknown.map(i=>dyes[i].rf));
      get('transfer').hidden=true;
      if(selected.size!==2){answer('حدّد صبغتين، واحدة لكل بقعة في X.');return;}
      if(!unknown.every(i=>selected.has(i))){
        const matched = unknown.filter(i=>selected.has(i)).length;
        const spot = !selected.has(unknown[0]) ? 'السفلى، الأقرب إلى البداية' : 'العليا، الأبعد عن البداية';
        answer(matched ? `طابقت بقعةً واحدة. راجع البقعة ${spot}: اقرأ ارتفاعها في X ثم ابحث عن الارتفاع نفسه في الأعمدة المرجعية. اللون وحده لا يميّز الصبغات.`
          : 'اللون وحده لا يميّز الصبغات. ابدأ من بقعة X السفلى، واقرأ المسافة على المسطرة أو الجدول قبل اختيار الصبغة المطابقة.');
        return;
      }
      if(Math.abs(guess-low)>.0049 || !Number.isFinite(guess)){
        const high=Math.max(...unknown.map(i=>dyes[i].rf));
        answer(Math.abs(guess-high)<.005 ? 'هذه قيمة البقعة العليا. المطلوب معامل حركة البقعة الأقرب إلى خط البداية.'
          : `تطابق اختيار الصبغتين. لحساب Rf للبقعة الأقرب، اقسم ${fmt(front()*low)} mm على مسافة الجبهة ${front()} mm. لا تُدخل المسافة وحدها أو النسبة بالمئة.`);
        return;
      }
      answer(`أحسنت! العينة تحتوي ندى (A) وشفق (C). للبقعة الأقرب: ${fmt(front()*low)} ÷ ${front()} = ${fmt(low)}.`);
      get('transfer').textContent='جرّب الآن مسافة جبهة أخرى. تتغيّر المسافة المطلقة للبقعة، لكن Rf يبقى نفسه في نموذجنا ما دامت ظروف الفصل نفسها. إذا تغيّرت الظروف، لا تقارن قيمة من تجربة بقيمة من تجربة مختلفة مباشرةً.';
      get('transfer').hidden=false;
      if(!awarded){awarded=true;if(typeof complete==='function') complete();}
    });
    draw(0);
  }
};
