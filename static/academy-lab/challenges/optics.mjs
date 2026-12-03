const M = Object.freeze({
    air:   {label:'الهواء', n:1,    color:'#e0f2fe', accent:'#0369a1'},
    water: {label:'الماء',   n:1.33, color:'#bae6fd', accent:'#075985'},
    glass: {label:'الزجاج', n:1.50, color:'#ccfbf1', accent:'#0f766e'}
});
const CASES = Object.freeze([
    {id:'water-in', label:'من الهواء إلى الماء', short:'داخل الماء', from:'air', to:'water', angle:40,
        hook:'تخيّل شعاع ضوء يدخل إلى الماء من الأعلى. في أي اتجاه ينحني بعد عبور السطح؟'},
    {id:'water-out', label:'من الماء إلى الهواء', short:'خارج الماء', from:'water', to:'air', angle:32,
        hook:'الشعاع الآن يبدأ من داخل الماء. هل يصبح أقرب إلى العمود عندما يخرج، أم أبعد؟'},
    {id:'glass-out', label:'محاولة الخروج من الزجاج', short:'داخل الزجاج', from:'glass', to:'air', angle:55,
        hook:'الشعاع يحاول الخروج من الزجاج بزاوية كبيرة. توقّع هل سيعبر السطح أصلًا.'}
]);
const PRED = Object.freeze({
    toward: {letter:'أ', title:'يعبر ويقترب من العمود', short:'أقرب إلى العمود', color:'#2563eb'},
    away: {letter:'ب', title:'يعبر ويبتعد عن العمود', short:'أبعد عن العمود', color:'#7c3aed'},
    reflect: {letter:'ج', title:'يرتد كله ولا يعبر', short:'يرتد بالكامل', color:'#be123c'}
});
const DEG = Math.PI / 180;
const fmt = number => String(Number(number.toFixed(1)));

export function traceLight(from, to, angle) {
    const n1 = M[from].n;
    const n2 = M[to].n;
    const sine = n1 * Math.sin(angle*DEG) / n2;
    const critical = n1 > n2 ? Math.asin(n2/n1)/DEG : null;
    if (sine > 1 + 1e-10) return {kind:'reflect', angle, critical};
    const second = Math.asin(Math.min(1, sine))/DEG;
    if (Math.abs(second-90) < 1e-6) return {kind:'grazing', angle:second, critical};
    if (Math.abs(second-angle) < 1e-9) return {kind:'same', angle:second, critical};
    return {kind:second < angle ? 'toward' : 'away', angle:second, critical};
}

const SOURCE = [302, 176];
function endpoint(angle, dir, minLength = 300) {
    const dx = Math.sin(angle*DEG) * (dir === 'incoming' ? -1 : 1);
    const dy = Math.cos(angle*DEG) * (dir === 'bottom' ? 1 : -1);
    const limits = [minLength];
    if (Math.abs(dx) > 1e-8) limits.push((dx > 0 ? 580 - SOURCE[0] : SOURCE[0]-33) / Math.abs(dx));
    if (Math.abs(dy) > 1e-8) limits.push((dy > 0 ? 326-SOURCE[1] : SOURCE[1]-40) / Math.abs(dy));
    const k = Math.min(...limits);
    return [SOURCE[0]+dx*k,SOURCE[1]+dy*k];
}
const pos = p => p.map(x => x.toFixed(2)).join(' ');
const seg = (a,b) => 'M '+pos(a)+' L '+pos(b);
function arc(degrees, r, direct) {
    if (degrees < .1) return '';
    const sign = direct === 'in' ? -1 : 1;
    const dx = SOURCE[0] + sign*Math.sin(degrees*DEG)*r;
    const dy = SOURCE[1] + (direct === 'out' ? 1 : -1)*Math.cos(degrees*DEG)*r;
    const sx = SOURCE[0], sy = SOURCE[1]+(direct === 'out'?r:-r);
    return 'M '+sx+' '+sy+' A '+r+' '+r+' 0 0 '+(direct === 'back' ? 1 : 0)+' '+dx.toFixed(2)+' '+dy.toFixed(2);
}

function diagram(m, angle, choice, revealed) {
    const [cx,cy] = SOURCE;
    const top = M[m.from], bottom = M[m.to];
    const inP = endpoint(angle,'incoming');
    const candidateAngles = {toward:Math.max(5,angle-18), away:Math.min(85,angle+18), reflect:angle};
    const prediction = !revealed ? Object.entries(PRED).map(([key,p]) => {
        const end = endpoint(candidateAngles[key],key==='reflect'?'top':'bottom',key==='reflect'?140:(key==='away'?208:126));
        const color = p.color;
        return `<path d="${seg(SOURCE,end)}" stroke="${color}" opacity="${choice===key?'.9':'.48'}" stroke-width="${choice===key?3:2}" stroke-dasharray="6 7" fill="none"/>
            <g data-optics-target="${key}" tabindex="0" role="button" aria-pressed="${choice===key}" aria-label="${p.title}" style="cursor:pointer">
                <title>${p.title}</title>
                <circle cx="${end[0]}" cy="${end[1]}" r="22" fill="transparent"/>
                <circle cx="${end[0]}" cy="${end[1]}" r="13" fill="${choice===key?color:'#fff'}" stroke="${color}" stroke-width="2"/>
                <text x="${end[0]}" y="${end[1]+5}" text-anchor="middle" fill="${choice===key?'white':color}" font-weight="800" pointer-events="none">${p.letter}</text>
            </g>`;
    }).join('') : '';
    let launched = '';
    if (revealed) {
        const isTIR = revealed.kind==='reflect';
        const end=endpoint(revealed.angle, isTIR?'top':'bottom');
        const color=isTIR?'#be123c':'#065f46';
        const labelX=Math.max(75, Math.min(557, end[0]+(isTIR?-8:6)));
        const labelY=Math.min(342, isTIR?end[1]+26 : end[1]+18);
        const label=isTIR?'الشعاع المرتد':revealed.kind==='grazing'?'الشعاع على الحد':'الشعاع المنكسر';
        launched=`<path data-optics-reveal d="${seg(SOURCE,end)}" stroke="${color}" stroke-width="5" stroke-linecap="round" fill="none"/>
            <path d="${arc(revealed.angle,36,isTIR?'back':'out')}" stroke="${color}" stroke-width="2" fill="none"/>
            <circle cx="${end[0]}" cy="${end[1]}" r="5" fill="${color}"/>
            <text x="${labelX}" y="${labelY}" text-anchor="middle" fill="${color}" font-size="13" font-weight="800">${label}</text>`;
    }
    return `<svg viewBox="0 0 610 354" aria-label="مخطط مسار الشعاع، العمود خط متقطّع" width="100%" style="display:block;max-height:460px;border-radius:16px;overflow:hidden" dir="ltr">
        <rect width="610" height="176" fill="${top.color}"/>
        <rect y="176" width="610" height="178" fill="${bottom.color}"/>
        <path d="M0 176H610" stroke="#164e63" stroke-width="2"/>
        <path d="M302 28V326" stroke="#64748b" stroke-width="2" stroke-dasharray="6 7"/>
        <text x="302" y="22" text-anchor="middle" fill="#334155" font-size="14" font-weight="700">العمود</text>
        <rect x="16" y="10" width="99" height="27" rx="13" fill="#fff" opacity=".89"/>
        <text x="65" y="28" text-anchor="middle" fill="${top.accent}" font-weight="800" font-size="14">${top.label}</text>
        <rect x="16" y="317" width="99" height="27" rx="13" fill="#fff" opacity=".89"/>
        <text x="65" y="335" text-anchor="middle" fill="${bottom.accent}" font-weight="800" font-size="14">${bottom.label}</text>
        <path d="${seg(inP,SOURCE)}" stroke="#c2410c" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="${arc(angle,53,'in')}" stroke="#9a3412" stroke-width="2" fill="none"/>
        <text x="${cx-48}" y="${cy-13}" text-anchor="middle" fill="#9a3412" font-size="14" font-weight="800">${angle}°</text>
        ${prediction}${launched}
        <circle cx="${cx}" cy="${cy}" r="6" fill="#fff" stroke="#164e63" stroke-width="2"/>
    </svg>`;
}

const outcome = r => {
    if (r.kind==='reflect') return `انعكاس كلي داخلي: زاوية الارتداد ${fmt(r.angle)}° ولا يعبر الشعاع إلى الوسط الثاني.`;
    if (r.kind==='grazing') return 'عند الزاوية الحرجة: الشعاع المنكسر يسير بمحاذاة السطح (90° من العمود).';
    if (r.kind==='same') return 'يعبر الشعاع دون انحراف؛ يصطدم عموديًا على السطح.';
    return `الشعاع يعبر ويصبح ${PRED[r.kind].short}. زاوية الانكسار ${fmt(r.angle)}° من العمود.`;
};
const criticalHelp = r => r.critical === null
    ? 'لا يحدث انعكاس كلي هنا؛ الشعاع ينتقل من معامل انكسار أصغر إلى أكبر.'
    : `الزاوية الحرجة لهذا الانتقال ${fmt(r.critical)}°. إذا تجاوزتها زاوية السقوط، لن يعبر الشعاع إلى الوسط الثاني.`;

export default {
    id:'optics', title:'مختبر مسار الضوء', tag:'توقّع وتتّبع',
    description:'توقّع إلى أين يذهب الشعاع بين الهواء والماء والزجاج. ثم أطلقه واكتشف متى ينعكس بالكامل.',
    icon:'eye',
    mount(root, {complete=()=>{}, saved}={}) {
        const solved = new Set(saved === true || saved?.completed ? CASES.map(c=>c.id):[]);
        let index=0, guess=null, reveal=null, feedback='', practice=false, angle=CASES[0].angle;
        let completeSent=solved.size===CASES.length;
        const current=()=>CASES[index];
        function paintStage(animate=false) {
            const host=root.querySelector('[data-optics-stage]');
            host.innerHTML=diagram(current(),angle,guess,reveal);
            if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
                const path=host.querySelector('[data-optics-reveal]');
                if (path?.animate) {
                    const len=path.getTotalLength();
                    path.animate([{strokeDasharray:`${len} ${len}`,strokeDashoffset:len},
                        {strokeDasharray:`${len} ${len}`,strokeDashoffset:0}],{duration:550,easing:'ease-out'});
                }
            }
        }
        function draw(animate=false) {
            const c=current();
            const hint=reveal ? criticalHelp(reveal) : 'اقرأ زاوية السقوط من الخط المتقطّع، لا من سطح الفصل.';
            root.innerHTML=`<div lang="ar" dir="rtl" data-optics>
                <p class="acx-note"><strong>هدفك:</strong> حل ثلاث مهام. توقّع المسار أولًا ثم أطلق الشعاع لتقارن توقعك بما يوضّحه قانون سنيل.</p>
                <div class="acx-actions" aria-label="اختر المهمة">${CASES.map((trial,i)=>
                    `<button type="button" class="acx-btn" data-optics-trial="${i}" aria-pressed="${i===index}">${solved.has(trial.id)?'✓ ':''}${i+1}. ${trial.short}</button>`).join('')}</div>
                <div class="acx-layout">
                    <section class="acx-stage" aria-label="لوحة تجربة الضوء">
                        <div data-optics-stage style="direction:ltr"></div>
                        <p class="acx-note">${hint}</p>
                    </section>
                    <section class="acx-controls" aria-label="التحكّم في الشعاع">
                        <span class="acx-chip" data-optics-progress>${solved.size} / ${CASES.length} مهام</span>
                        <h3>${c.label}</h3>
                        <p>${c.hook}</p>
                        <p class="acx-note">${M[c.from].label}: <bdi>n = ${M[c.from].n}</bdi> • ${M[c.to].label}: <bdi>n = ${M[c.to].n}</bdi> • السقوط: <bdi>${angle}°</bdi></p>
                        ${practice ? `<label for="optics-angle">جرّب تغيير زاوية السقوط</label>
                            <input id="optics-angle" type="range" min="5" max="80" value="${angle}" step="1">
                            <p class="acx-note">هذا وضع استكشاف. لإنجاز المهمة اخترها مرة أخرى وجرّب الزاوية الأصلية.</p>`
                        : `<p><strong>اختر توقّعك:</strong></p>
                            <div class="acx-actions" aria-label="الاتجاه المتوقع">${Object.entries(PRED).map(([key,p])=>
                                `<button type="button" class="acx-btn" data-optics-guess="${key}" aria-pressed="${guess===key}">${p.letter}. ${p.title}</button>`).join('')}</div>`}
                        <div class="acx-actions">
                            <button type="button" class="acx-btn" data-optics-launch ${!guess&&!practice?'disabled':''}>أطلق الشعاع</button>
                            ${reveal&&!practice?`<button type="button" class="acx-btn" data-optics-practice>استكشف زوايا أخرى</button>`:''}
                            <button type="button" class="acx-btn" data-optics-reset>إعادة الجولة</button>
                            ${solved.has(c.id)&&solved.size<CASES.length?`<button type="button" class="acx-btn" data-optics-next>المهمة التالية</button>`:''}
                        </div>
                        <div class="acx-result" aria-live="polite" data-optics-feedback>
                            ${feedback? `<strong>${feedback}</strong><br>` : ''}${reveal?outcome(reveal):'لم يُطلَق الشعاع بعد.'}
                            ${solved.size===CASES.length?'<p><strong>أكملت المهام الثلاث!</strong> جرّب الاستكشاف وقارن زاويتين على جانبي الزاوية الحرجة.</p>':''}
                        </div>
                        <details class="acx-note"><summary>كيف حسبنا المسار؟</summary>
                            <p>قانون سنيل: <bdi>n₁ sin(θ₁) = n₂ sin(θ₂)</bdi>. يقاس كل اتجاه من العمود على السطح. النموذج يوضّح الشعاع المنكسر، أو الشعاع المرتد فقط في حالة الانعكاس الكلي؛ لا يرسم الانعكاس الجزئي.</p>
                        </details>
                    </section>
                </div>
            </div>`;
            paintStage(animate);
        }
        function load(i) {
            if (!CASES[i]) return;
            index=i; angle=current().angle; guess=null; reveal=null; feedback=''; practice=false; draw();
        }
        function predict(key) {
            if (!PRED[key] || practice) return;
            guess=key; reveal=null; feedback=''; draw();
            root.querySelector('[data-optics-guess="'+key+'"]')?.focus({preventScroll:true});
        }
        function launch() {
            if (!guess&&!practice) return;
            const c=current();
            reveal=traceLight(c.from,c.to,angle);
            let doneNow=false;
            if (!practice) {
                if (reveal.kind===guess) {
                    solved.add(c.id);
                    feedback='توقّع صحيح!';
                    if (solved.size===CASES.length && !completeSent) { completeSent=true; doneNow=true; }
                } else feedback='المسار مختلف عن توقّعك. غيّر تنبؤك وحاول مرة أخرى.';
            } else feedback='لاحظ كيف تتغيّر الزاوية، أو يختفي الشعاع العابر.';
            draw(true);
            root.querySelector('[data-optics-launch]')?.focus({preventScroll:true});
            if (doneNow) complete();
        }
        const click=e=>{
            const btn=e.target.closest('[data-optics-trial],[data-optics-guess],[data-optics-target],[data-optics-launch],[data-optics-practice],[data-optics-reset],[data-optics-next]');
            if (!btn || !root.contains(btn)) return;
            if ('opticsTrial' in btn.dataset) {
                load(Number(btn.dataset.opticsTrial));
                root.querySelector('[data-optics-trial="'+index+'"]')?.focus({preventScroll:true});
            } else if (btn.dataset.opticsGuess||btn.dataset.opticsTarget) predict(btn.dataset.opticsGuess||btn.dataset.opticsTarget);
            else if ('opticsLaunch' in btn.dataset) launch();
            else if ('opticsPractice' in btn.dataset) {
                practice=true; guess=null; reveal=null; feedback=''; draw();
                root.querySelector('#optics-angle')?.focus({preventScroll:true});
            } else if ('opticsReset' in btn.dataset) {
                load(index);
                root.querySelector('[data-optics-reset]')?.focus({preventScroll:true});
            } else if ('opticsNext' in btn.dataset) {
                load(CASES.findIndex(c=>!solved.has(c.id)));
                root.querySelector('[data-optics-trial="'+index+'"]')?.focus({preventScroll:true});
            }
        };
        const keydown=e=>{
            if ((e.key==='Enter'||e.key===' ') && e.target.dataset.opticsTarget) {
                e.preventDefault(); predict(e.target.dataset.opticsTarget);
            }
        };
        const change=e=>{
            if (e.target.id!=='optics-angle') return;
            angle=Number(e.target.value); reveal=null; feedback='';
            if (e.type==='change') {
                draw();
                root.querySelector('#optics-angle')?.focus({preventScroll:true});
            } else {
                paintStage();
                root.querySelector('[data-optics-feedback]').textContent='أطلق الشعاع لترى ما تغيّر.';
            }
        };
        root.addEventListener('click',click);
        root.addEventListener('keydown',keydown);
        root.addEventListener('input',change);
        root.addEventListener('change',change);
        draw();
        return ()=>{
            root.removeEventListener('click',click);
            root.removeEventListener('keydown',keydown);
            root.removeEventListener('input',change);
            root.removeEventListener('change',change);
        };
    }
};
