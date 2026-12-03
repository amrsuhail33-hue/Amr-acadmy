const presets = {
  center: { title:'الحمل في المنتصف', L:1.5, W:200, a:0.75, at:15 },
  offset: { title:'الحمل أقرب إلى المسند A', L:1.2, W:150, a:0.4, at:10 },
};
const ticks=30;
const fmt=new Intl.NumberFormat('ar-u-nu-latn', {maximumFractionDigits:2});
const number=(v)=>fmt.format(Math.abs(v)<1e-10?0:v);
const unit=(v,u)=>`${number(v)} ${u}`;
const c={
  ink:'var(--lab-scene-ink,#20354b)', muted:'var(--lab-scene-muted,#53687d)',
  blue:'var(--lab-scene-blue,#3478db)', teal:'var(--lab-scene-teal,#008c77)',
  line:'var(--lab-scene-line,#a9bdd3)', paper:'var(--lab-scene-paper,#f7fbff)',
  amber:'#a95319',
};
const x1=62,x2=438, X=(t)=>x1+(x2-x1)*t/ticks;
const svgLine=(a,b,x,y,stroke=c.ink,w=2,dash='')=>`<line x1="${a}" y1="${b}" x2="${x}" y2="${y}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
const svgText=(x,y,text,fill=c.ink,s=13)=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${s}" font-weight="650" text-anchor="middle" direction="rtl">${text}</text>`;
const svgCircle=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const polygon=(points,fill,stroke='none',opacity=1)=>`<polygon points="${points}" fill="${fill}" stroke="${stroke}" opacity="${opacity}"/>`;
const arrow=(x,top,bottom,stroke,tip=7)=> {
  const t=Math.sign(bottom-top)*tip;
  return svgLine(x,top,x,bottom,stroke,2.5)+polygon(`${x},${bottom} ${x-4},${bottom-t} ${x+4},${bottom-t}`,stroke);
};
const support=(x,roller)=>polygon(`${x},92 ${x-13},111 ${x+13},111`,c.paper,c.ink)+
  (roller?svgCircle(x-7,116,4,c.paper,c.ink)+svgCircle(x+7,116,4,c.paper,c.ink):'')+
  svgLine(x-17,roller?122:114,x+17,roller?122:114,c.ink,1.5);
const calc=(p,t)=>{
  const x=p.L*t/ticks;
  const B=p.W*p.a/p.L, A=p.W-B;
  return {x,A,B,M:t<=p.at?A*x:B*(p.L-x)};
};

export default {
  id:'beam',
  title:'أين تنحني العارضة أكثر؟',
  tag:'تحقيق هندسي',
  description:'حرّك مقطع القياس على عارضة بسيطة، سجّل قراءاتك، ثم قارن بين حمل في المنتصف وحمل خارج المنتصف.',
  icon:'bridge',
  mount(root,{complete,saved}={}) {
    const makeCase=()=>({probe:0,measured:new Set(),solved:false});
    let attempts={center:makeCase(),offset:makeCase()}, current='center';
    const savedComplete=saved===true||saved?.completed===true||saved?.complete===true;
    let sent=Boolean(savedComplete), activePointer=null;
    root.innerHTML=`
      <section class="acx-layout" dir="rtl" aria-label="تحقيق العارضة البسيطة">
        <div class="acx-stage">
          <p class="acx-note">المجسّ الأزرق يربط موضع القطع على العارضة بنقطة العزم أسفلها. السهم البرتقالي هو الحمل، والسهمان الأخضران هما ردّا المسندين.</p>
          <svg data-beam-svg viewBox="0 0 500 308" width="100%" role="img" aria-label="عارضة بسيطة ومخطط العزم؛ يمكنك لمس العارضة لنقل المجس" style="display:block;width:100%;touch-action:pan-y"></svg>
          <div class="acx-actions" aria-label="حالة الحمل">
            <button type="button" class="acx-btn" data-beam-load="center">① الحمل بالمنتصف</button>
            <button type="button" class="acx-btn" data-beam-load="offset">② الحمل خارج المنتصف</button>
          </div>
          <label for="acx-beam-position"><strong>موضع مجسّ القياس من المسند A</strong></label>
          <input id="acx-beam-position" data-beam-probe type="range" min="0" max="30" value="0" step="1" dir="ltr" style="display:block;width:100%;margin:.65rem 0" aria-describedby="acx-beam-help">
          <p id="acx-beam-help" class="acx-note">المس العارضة أو حرّك المنزلق. بالأسهم تتحرّك خطوة، وHome وEnd تنقلانك للطرفين.</p>
        </div>
        <div class="acx-controls">
          <p class="acx-chip" data-beam-progress></p>
          <h3>دفتر القياس</h3>
          <p class="acx-note">العزم هنا يقيس أثر القوى على الانحناء عند المقطع، وليس مقدار هبوط العارضة.</p>
          <p data-beam-values></p>
          <p class="acx-result" data-beam-readout></p>
          <p class="acx-note" data-beam-meaning></p>
          <div class="acx-actions">
            <button type="button" class="acx-btn" data-beam-record>سجّل هذه القراءة</button>
            <button type="button" class="acx-btn" data-beam-check>هذا موضع أكبر عزم</button>
          </div>
          <p class="acx-note" data-beam-list></p>
          <details class="acx-note" data-beam-log hidden>
            <summary>مقارنة القراءات المسجّلة</summary>
            <ul data-beam-log-list style="padding-inline-start:1.25rem;margin-block:.35rem"></ul>
          </details>
          <p class="acx-result" data-beam-feedback role="status" aria-live="polite"></p>
          <details class="acx-note" data-beam-proof hidden>
            <summary>كيف حسبنا ردود الأفعال والعزم؟</summary>
            <p data-beam-equations></p>
          </details>
          <div class="acx-actions"><button type="button" class="acx-btn" data-beam-reset>أعد التحقيق</button></div>
        </div>
      </section>`;
    const el=(selector)=>root.querySelector(selector);
    const svg=el('[data-beam-svg]'), probe=el('[data-beam-probe]'), feedback=el('[data-beam-feedback]');
    const recordBtn=el('[data-beam-record]'), checkBtn=el('[data-beam-check]'), list=el('[data-beam-list]');
    const entry=()=>attempts[current];
    const show=(text)=>{feedback.textContent=text;};
    const all=()=>Object.values(attempts).every(s=>s.solved);
    const intro=()=>savedComplete?'أنهيت التحقيق سابقًا. تقدر تعيد اللعب وتتأكد من فكرتك.':'ابدأ بقياس العزم عند المسند A، ثم جرّب نقطة داخلية والمسند B.';
    function render() {
      const p=presets[current], s=entry(), {A,B,x,M}=calc(p,s.probe);
      const top=85, base=210, maxY=70, chartTop=base-maxY, xp=X(s.probe), xLoad=X(p.at);
      const max=calc(p,p.at).M;
      const xm=(t)=>base-maxY*calc(p,t).M/max;
      svg.innerHTML=`
        <rect x="2" y="2" width="496" height="304" rx="18" fill="${c.paper}" stroke="${c.line}" stroke-opacity=".48"/>
        ${svgText(250,26,p.title,c.ink,16)}
        ${svgLine(x1,top,x2,top,c.ink,8)}
        ${support(x1,false)}${support(x2,true)}
        ${svgText(x1,137,'A')}${svgText(x2,137,'B')}
        ${arrow(x1-24,86+36*A/p.W,86,c.teal,7)}${arrow(x2+24,86+36*B/p.W,86,c.teal,7)}
        ${arrow(xLoad,50,top-5,c.amber,8)}
        ${svgText(xLoad,44,unit(p.W,'نيوتن'),c.ink,13)}
        ${svgLine(xp,72,xp,218,c.blue,1.6,'5 5')}${svgCircle(xp,85,8,c.blue,c.paper)}
        ${svgLine(x1,base,x2,base,c.muted,1.7)}${svgLine(x1,base,x1,chartTop,c.muted,1.2)}
        ${svgText(141,156,'مخطط عزم الانحناء',c.ink,13)}
        ${s.solved
          ? polygon(`${x1},${base} ${xLoad},${chartTop} ${x2},${base}`,c.teal,'none',.23)+
            svgLine(x1,base,xLoad,chartTop,c.teal,2.6)+svgLine(xLoad,chartTop,x2,base,c.teal,2.6)+
            svgCircle(xLoad,chartTop,5,c.teal)+svgText(xLoad,chartTop-7,unit(max,'ن.م'),c.teal,12)
          : [...s.measured].map(t=>svgCircle(X(t),xm(t),4,c.teal,c.paper)).join('')}
        ${svgCircle(xp,xm(s.probe),6,c.blue,c.paper)}
        ${svgText(x1,228,'0',c.muted,12)}${svgText(x2,228,unit(p.L,'م'),c.muted,12)}
        ${s.solved? `
          ${svgText(250,249,'مخطط قوة القص (V)',c.ink,13)}
          ${svgLine(x1,276,x2,276,c.muted,1)}
          ${svgLine(x1,276,x1,276-18*A/p.W,c.teal,2)}
          ${svgLine(x1,276-18*A/p.W,xLoad,276-18*A/p.W,c.teal,3)}
          ${svgLine(xLoad,276-18*A/p.W,xLoad,276+18*B/p.W,c.teal,2)}
          ${svgLine(xLoad,276+18*B/p.W,x2,276+18*B/p.W,c.teal,3)}
          ${svgLine(x2,276+18*B/p.W,x2,276,c.teal,2)}
          ${svgText((x1+xLoad)/2,259,'قص موجب',c.teal,11)}
          ${svgText((xLoad+x2)/2,301,'قص سالب',c.teal,11)}
        ` : svgText(250,274,'النقاط الخضراء قراءاتك المسجّلة. يظهر المنحنى كاملًا بعد الحل.',c.muted,12)}
      `;
      probe.value=String(s.probe);
      probe.setAttribute('aria-valuetext',`${unit(x,'متر')} من المسند A، العزم ${unit(M,'نيوتن·متر')}`);
      el('[data-beam-values]').textContent=`طول العارضة ${unit(p.L,'م')}. رد الفعل عند A: ${unit(A,'نيوتن')} ↑، وعند B: ${unit(B,'نيوتن')} ↑.`;
      el('[data-beam-readout]').textContent=`المقطع عند ${unit(x,'م')} من A · العزم ${unit(M,'نيوتن·متر')}`;
      el('[data-beam-progress]').textContent=`${number(Object.values(attempts).filter(x=>x.solved).length)} من حالتين`;
      const hasLeft=s.measured.has(0), hasRight=s.measured.has(ticks), hasInner=[...s.measured].some(t=>t>0&&t<ticks);
      list.textContent=`${hasLeft?'✓':'○'} المسند A · ${hasInner?'✓':'○'} مقطع داخلي · ${hasRight?'✓':'○'} المسند B`;
      const supportHere=s.probe===0||s.probe===ticks;
      el('[data-beam-meaning]').textContent=supportHere
        ? 'أنت عند مسند بسيط. ذراع رد الفعل عند هذا الطرف يساوي صفرًا، لذلك لا يوجد عزم عند المسند نفسه.'
        : s.solved
          ? (s.probe===p.at?'عند الحمل يتغير القص فجأة من موجب إلى سالب. لذلك يتوقف العزم عن الصعود ويبدأ بالانخفاض.'
              : s.probe<p.at?`من جهة A: الذراع ${unit(x,'م')}، والعزم يساوي رد A مضروبًا في هذا الذراع.`
                :`من جهة B: الذراع ${unit(p.L-x,'م')}، والعزم يساوي رد B مضروبًا في هذا الذراع.`)
          : 'جرّب مقطعًا آخر وقارن. تضاعف قراءة العزم لا يعني أن هبوط العارضة تضاعف؛ القياس هنا عزم فقط.';
      const log=el('[data-beam-log]');
      log.hidden=s.measured.size===0;
      el('[data-beam-log-list]').innerHTML=[...s.measured].sort((a,b)=>a-b).map(t=>{
        const reading=calc(p,t);
        const where=t===0?'المسند A':t===ticks?'المسند B':`مقطع عند ${unit(reading.x,'م')} من A`;
        return `<li>${where}: <bdi>${unit(reading.M,'نيوتن·متر')}</bdi></li>`;
      }).join('');
      const proof=el('[data-beam-proof]');
      proof.hidden=!s.solved;
      if(s.solved) {
        el('[data-beam-equations]').textContent=`وازن العزوم حول A: رد الفعل عند B يساوي الحمل × بُعده عن A ÷ طول العارضة، أي ${unit(B,'نيوتن')}. رد الفعل عند A يساوي الحمل ناقص رد الفعل عند B، أي ${unit(A,'نيوتن')}. قبل الحمل، اقْطَع العارضة واقرأ الجزء الأيسر: العزم يساوي رد A × المسافة من A. بعد الحمل، استخدم الجزء الأيمن: العزم يساوي رد B × المسافة من B.`;
      } else {proof.open=false;}
      recordBtn.disabled=s.measured.has(s.probe)||s.solved;
      checkBtn.disabled=s.solved;
      for(const button of root.querySelectorAll('[data-beam-load]')) {
        const id=button.dataset.beamLoad, preset=presets[id];
        button.setAttribute('aria-pressed',String(current===id));
        button.title=preset.title+(attempts[id].solved?' (تم الحل)':'');
      }
    }
    const setProbe=(n)=>{
      if(!Number.isFinite(n))return;
      const t=Math.min(ticks,Math.max(0,Math.round(n)));
      if(t!==entry().probe){entry().probe=t;render();}
    };
    probe.addEventListener('input',()=>setProbe(Number(probe.value)));
    function svgPoint(ev) {
      const transform=svg.getScreenCTM();
      if(!transform)return null;
      const pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;
      return pt.matrixTransform(transform.inverse());
    }
    svg.addEventListener('pointerdown',(ev)=>{
      if(ev.button!==0)return;
      const pt=svgPoint(ev);
      if(!pt||pt.y<59||pt.y>111||pt.x<x1-17||pt.x>x2+17)return;
      activePointer=ev.pointerId;
      svg.setPointerCapture?.(ev.pointerId);
      setProbe((pt.x-x1)/(x2-x1)*ticks);
    });
    svg.addEventListener('pointermove',(ev)=>{
      if(ev.pointerId!==activePointer)return;
      const pt=svgPoint(ev);if(pt)setProbe((pt.x-x1)/(x2-x1)*ticks);
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture']) svg.addEventListener(event,()=>{activePointer=null;});
    root.querySelectorAll('[data-beam-load]').forEach(button=>button.addEventListener('click',()=>{
      const next=button.dataset.beamLoad;if(next===current)return;
      current=next;
      show(entry().solved?'هذه الحالة محلولة. حرّك المجس وقارن قراءاتك بالمخطط.':'حمّلنا الحالة الجديدة. قِس عند الطرفين وفي مقطع داخلي قبل اختيار القمة.');
      render();
    }));
    recordBtn.addEventListener('click',()=>{
      const s=entry(), p=presets[current];if(s.solved)return;
      const prior=[...s.measured].at(-1);
      s.measured.add(s.probe);
      const {M}=calc(p,s.probe);
      const previous=prior===undefined?null:calc(p,prior);
      const compare=previous&&Math.abs(previous.M-M)>1e-9
        ? ` ${M>previous.M?'أعلى':'أقل'} من قراءتك السابقة عند ${unit(previous.x,'م')} من A.` : '';
      show(s.probe===0||s.probe===ticks?'قراءة الطرف صفر. المسند البسيط يردّ بقوة لكنه لا يفرض عزمًا عند هذا الطرف.':`سجّلت ${unit(M,'نيوتن·متر')}.${compare} جرّب قراءة على الجانب الآخر من الحمل وقارن.`);
      render();
    });
    checkBtn.addEventListener('click',()=>{
      const s=entry(), p=presets[current];
      if(s.solved)return;
      if(!s.measured.has(0)||!s.measured.has(ticks)||![...s.measured].some(t=>t>0&&t<ticks)){
        const missing=[!s.measured.has(0)&&'المسند A',![...s.measured].some(t=>t>0&&t<ticks)&&'مقطع داخلي',!s.measured.has(ticks)&&'المسند B'].filter(Boolean);
        show(`القراءات المتبقية قبل اختيار القمة: ${missing.join('، ')}. حرّك المجس إلى كل موضع ثم اضغط «سجّل هذه القراءة».`);return;
      }
      if(s.probe!==p.at){
        show(s.probe<p.at?'لم تصل إلى القمة. حرّك المجس يمينًا نحو السهم البرتقالي وراقب العزم.':'تجاوزت القمة. حرّك المجس يسارًا نحو السهم البرتقالي وراقب العزم.');return;
      }
      const {M,x}=calc(p,s.probe);
      s.solved=true;
      show(all()
        ?`أحسنت، حللت الحالتين! القمة تحت الحمل، وليست دائمًا في المنتصف. في الحالة المتناظرة ردّا المسندين متساويان، وفي الثانية ردّ المسند الأقرب أكبر. قبل الحمل العزم يصعد مع القص الموجب وبعده ينخفض.`
        :`صحيح! أكبر عزم ${unit(M,'نيوتن·متر')} عند ${unit(x,'م')} من A. قبل الحمل العزم يزيد، وبعده ينقص. جرّب الحالة الثانية.`);
      render();
      if(all()&&!sent){sent=true;if(typeof complete==='function')complete();}
    });
    el('[data-beam-reset]').addEventListener('click',()=>{
      attempts={center:makeCase(),offset:makeCase()};current='center';activePointer=null;
      show('بدأت جولة جديدة. تحرّك من المسند A وسجّل قراءاتك.');render();
    });
    show(intro());render();
  },
};
