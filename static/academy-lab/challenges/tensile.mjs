const AREA = Math.PI * 10 ** 2 / 4;
const GAUGE = 50;
const c={
    ink:'var(--lab-scene-ink,#20354b)', muted:'var(--lab-scene-muted,#53687d)',
    blue:'var(--lab-scene-blue,#3478db)', teal:'var(--lab-scene-teal,#008c77)',
    line:'var(--lab-scene-line,#a9bdd3)', paper:'var(--lab-scene-paper,#f7fbff)',
    amber:'#b06315'
};
const POINTS = Object.freeze([
    {strain:0,stress:0,note:'العينة مثبتة بين الفكين دون حمل. الطول والقطر المعطيان هما قبل الشد.'},
    {strain:.0006,stress:120,key:'elastic',hint:'القوة والاستطالة تكبران بمعدل ثابت، ولم تبدأ استطالة دائمة.',note:'لاحظ الجزء المستقيم في التكبير. لو أزلنا الحمل الآن فالعينة تعود إلى طولها الأصلي تقريبًا.'},
    {strain:.00125,stress:250,key:'yield',hint:'هذه نهاية المجال المرن في النموذج. بعد هذا الحد، لا يختفي كل التشوه عند إزالة الحمل.',note:'بدأ الخضوع: تجاوز هذه النقطة يترك استطالة دائمة بعد إزالة الحمل.'},
    {strain:.025,stress:300,note:'التشوه الآن دائم جزئيًا، لكن العينة ما زالت تتحمل زيادة في الحمل. يسمى ذلك التصلد بالتشوه.'},
    {strain:.13,stress:430,key:'ultimate',hint:'هذا أعلى حمل سجّله الجهاز. العينة ما زالت قطعة واحدة.',note:'هذه قمة الإجهاد الهندسي. سجّل الجهاز حمل الذروة، وبعدها بدأ التضيق الموضعي.'},
    {strain:.19,stress:380,note:'العينة تزداد استطالة، لكن الحمل ينخفض بسبب تضيق المقطع في منطقة صغيرة. هذه مرحلة التخصّر.'},
    {strain:.235,stress:320,key:'fracture',hint:'اقرأ آخر قياس قبل الانفصال. بعده انفصلت العينة وهبط الحمل إلى الصفر.',note:'حدث الكسر بعد هذه القراءة. حمل الكسر هنا أقل من حمل الذروة.'}
]);
const EVENTS = Object.freeze({
    elastic:'المرحلة المرنة',
    yield:'بداية الخضوع',
    ultimate:'أقصى مقاومة شد',
    fracture:'الكسر'
});
const EVENT_CUES={
    elastic:'المرونة تظهر في بداية الاختبار: لو توقف الحمل هناك، يعود طول العينة تقريبًا إلى الأصل.',
    yield:'الخضوع هو بداية التشوه الدائم، وليس أعلى حمل في الاختبار.',
    ultimate:'أقصى مقاومة تتطابق مع أعلى حمل على المنحنى، ولو لم تنكسر العينة بعد.',
    fracture:'الكسر يعني انفصال العينة. انخفاض الحمل وحده لا يكفي للحكم بأنها انفصلت.'
};
const MAX_INDEX = POINTS.length - 1;
const MAX_EVENTS = Object.keys(EVENTS).length;
const f = (n, decimals=2) => n.toFixed(decimals);
const load = point => point.stress * AREA / 1000;
const elongation = point => point.strain * GAUGE;
const xy = (s,st) => [54 + s/.25*432, 204 - st/500*166];
const pos = p => p.map(n=>n.toFixed(2)).join(' ');
const path = points => points.map((p,i) => (i?'L':'M')+' '+pos(p)).join(' ');
function svgChart(index, identified) {
    const points=POINTS.slice(0,index+1);
    const last=points[points.length-1];
    const [x,y]=xy(last.strain,last.stress);
    const note='منحنى الإجهاد والانفعال الهندسي. إحداثيات القراءة الحالية: الانفعال '+f(last.strain*100,3)+' بالمئة، والإجهاد '+last.stress+' ميغاباسكال.'+(index<4?' بداية المنحنى مكبّرة في إطار صغير.':'');
    const mainGrid = [0,100,200,300,400,500].map(v=>{
        const [,y]=xy(0,v);
        return `<path d="M54 ${y}H486" stroke="${c.line}" stroke-width="1"/><text x="48" y="${y+4}" text-anchor="end">${v}</text>`;
    }).join('');
    const axes = [0,5,10,15,20,25].map(v=>{
        const [x]=xy(v/100,0);
        return `<path d="M${x} 204v4" stroke="${c.ink}" stroke-width="1.5"/><text x="${x}" y="221" text-anchor="middle">${v}</text>`;
    }).join('');
    const markers=points.flatMap(p=>{
        if (!p.key || !identified.has(p.key)) return [];
        const [dx,dy]=xy(p.strain,p.stress);
        const texts={elastic:'مرونة',yield:'خضوع',ultimate:'ذروة',fracture:'كسر'};
        const shift=p.key==='elastic' || p.key==='yield' ? 10 : 0;
        return [`<circle cx="${dx}" cy="${dy}" r="4" fill="${c.teal}"/><text x="${dx+shift}" y="${dy-8}" text-anchor="${shift?'start':'middle'}" fill="${c.teal}" font-weight="750">${texts[p.key]}</text>`];
    }).join('');
    const zoom=points.slice(0,3).map(p=>[330+p.strain/.0014*103,156-p.stress/300*60]);
    return `<svg viewBox="0 0 512 252" dir="ltr" role="img" aria-label="${note}" style="border-radius:12px;background:${c.paper}">
        <g fill="${c.ink}" font-size="12">
            <text x="55" y="21" fill="${c.ink}" font-weight="800">الإجهاد (MPa)</text>
            ${mainGrid}${axes}
            <path d="M54 38V204H486" stroke="${c.ink}" stroke-width="1.7" fill="none"/>
            <text x="274" y="242" text-anchor="middle" fill="${c.ink}" font-weight="800">الانفعال الهندسي (%)</text>
        </g>
        ${index>0?`<path d="M54 ${y}H${x}V204" stroke="${c.muted}" stroke-opacity=".72" stroke-dasharray="4 5" fill="none"/>`:''}
        <path d="${path(points.map(p=>xy(p.strain,p.stress)))}" stroke="${c.blue}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${x}" cy="${y}" r="5" fill="${c.amber}" stroke="${c.paper}" stroke-width="1.3"/>
        <g font-size="12">${markers}</g>
        ${index<4 ? `<g font-size="10">
            <rect x="310" y="74" width="150" height="99" rx="8" fill="${c.paper}" stroke="${c.line}"/>
            <text x="385" y="88" fill="${c.ink}" text-anchor="middle" font-weight="800">تكبير البداية: 0–0.14%</text>
            <path d="M330 96V156H438" stroke="${c.line}" fill="none"/>
            <path d="${path(zoom)}" stroke="${c.blue}" stroke-width="2.2" fill="none"/>
            <circle cx="${zoom.at(-1)[0]}" cy="${zoom.at(-1)[1]}" r="3" fill="${c.blue}"/>
        </g>`:''}
    </svg>`;
}
function machineSvg(index) {
    const stretch=Math.round(76*POINTS[index].strain/.235);
    const r=92+stretch;
    const breakLabel=index===MAX_INDEX?'العينة منفصلة بعد الكسر':index>4?'تخصّر العينة قبل الكسر':'جهاز شد يمسك العينة من طرفيها';
    const shape=index===MAX_INDEX ? `M46 46H94L109 53L103 58L109 64L94 71H46Z M130 46H${r}V71H130L116 65L121 58L116 52Z`
        : index>4 ? `M46 46H81Q100 46 110 55Q120 46 135 46H${r}V71H135Q120 71 110 62Q100 71 81 71H46Z`
        : `M46 46H${r}V71H46Z`;
    return `<svg viewBox="0 0 288 106" role="img" aria-label="${breakLabel}" dir="ltr" style="background:${c.paper};border-radius:12px;max-height:130px">
        <rect x="9" y="15" width="270" height="75" rx="15" fill="${c.paper}" stroke="${c.line}"/>
        <path d="${shape}" transform="translate(27 0)" fill="${c.line}" stroke="${c.ink}" stroke-width="1.5"/>
        <rect x="57" y="36" width="23" height="44" rx="4" fill="${c.teal}"/>
        <rect x="${r+22}" y="36" width="23" height="44" rx="4" fill="${c.teal}"/>
        ${index>0?`<path d="M50 58H22l7-5m-7 5 7 5 M${r+51} 58h20l-7-5m7 5-7 5" fill="none" stroke="${c.amber}" stroke-width="2"/>`:''}
        <text x="144" y="27" text-anchor="middle" fill="${c.ink}" font-size="11" font-weight="800">${breakLabel}</text>
        ${index===5?`<path d="M139 86V69" stroke="${c.amber}" stroke-width="1.5"/><text x="143" y="98" fill="${c.muted}" text-anchor="middle" font-size="10">منطقة التخصّر</text>`:''}
    </svg>`;
}
const numeric = raw => Number(String(raw).trim().replace(/[٠-٩۰-۹]/g,char => {
    const c=char.charCodeAt(0);return c>=1776?c-1776:c-1632;
}).replace(/[٫،,]/g,'.'));

export default {
    id:'tensile', title:'آلة الشد: من المرونة إلى الكسر', tag:'قس وحلّل',
    description:'مدّد عينة فولاذ افتراضية، تابع منحنى الإجهاد والانفعال، وسجّل أقصى مقاومة شد.',
    icon:'chart-line',
    mount(root,{complete=()=>{},saved}={}) {
        const identified=new Set();
        let index=0, verified=false, eventGuess='', answer='', feedback='';
        let alreadySaved=Boolean(saved===true||saved?.completed||saved?.complete);
        let retired=false;
        const point=()=>POINTS[index];
        function focus(selector) { root.querySelector(selector)?.focus({preventScroll:true}); }
        function draw() {
            const p=point(), previous=POINTS[index-1];
            const waiting=Boolean(p.key&&!identified.has(p.key));
            const lawsOpen=root.querySelector('[data-tensile-laws]')?.open;
            const loadTrend=previous?load(p)-load(previous):0;
            const trend=previous
                ? (index===MAX_INDEX?`قبل الانفصال كانت الاستطالة ${f(elongation(p),3)} mm؛ بعده لم يعد الجهاز قادرًا على شد قطعة متصلة، فيهبط الحمل إلى الصفر.`
                    : `مقارنة بالقراءة السابقة: زادت الاستطالة ${f(elongation(p)-elongation(previous),3)} mm، و${loadTrend>=0?'زاد':'انخفض'} الحمل ${f(Math.abs(loadTrend),2)} kN.`)
                : 'النقطة البرتقالية هي القراءة الحالية. الإطار الصغير يكبّر أول جزء من المنحنى، حتى يظهر تغيره رغم صِغر الاستطالة.';
            root.innerHTML=`<div lang="ar" dir="rtl" data-tensile>
                <div class="acx-layout">
                    <section class="acx-stage" aria-label="جهاز الشد ومنحنى الاختبار">
                        <span class="acx-chip" data-tensile-stage>${index+1} / ${POINTS.length} قراءات</span>
                        ${machineSvg(index)}
                        ${svgChart(index,identified)}
                        <table aria-label="قراءة الجهاز الآن">
                            <thead><tr><th>حمل الشد</th><th>الاستطالة</th><th>الانفعال</th></tr></thead>
                            <tbody><tr><td data-tensile-load><bdi>${f(load(p),2)} kN</bdi></td><td><bdi>${f(elongation(p),3)} mm</bdi></td><td><bdi>${f(p.strain*100,3)}%</bdi></td></tr></tbody>
                        </table>
                        <p class="acx-note" data-tensile-trend>${trend}</p>
                        <p class="acx-note">${index===MAX_INDEX?'الجدول يعرض آخر قراءة قبل الكسر.':'رسم العينة تخطيطي. نقيس الاستطالة بين نقطتي القياس، لا عبر الجهاز كله.'}</p>
                    </section>
                    <section class="acx-controls" aria-label="أوامر تجربة الشد">
                        <span class="acx-chip" data-tensile-progress>${identified.size} / ${MAX_EVENTS} مراحل</span>
                        <h3>اختبار عينة فولاذ نموذجية</h3>
                        <p class="acx-note">قطر العينة الأصلي <bdi>10 mm</bdi> • طول القياس الأصلي <bdi>50 mm</bdi></p>
                        <p class="acx-note">${waiting ? p.hint : p.note}</p>
                        <div class="acx-actions">
                            <button type="button" class="acx-btn acx-primary" data-tensile-advance ${waiting||index===MAX_INDEX?'disabled':''}>${index===0?'ابدأ الشد':'مدّد العينة خطوة'}</button>
                            <button type="button" class="acx-btn" data-tensile-reset>ابدأ من جديد</button>
                        </div>
                        ${waiting ? `<fieldset><legend>ما المرحلة التي وصلت إليها؟</legend>
                            <div class="acx-actions" aria-label="المراحل">${Object.entries(EVENTS).map(([k,label])=>`<button type="button" class="acx-btn" data-tensile-event="${k}" aria-pressed="${eventGuess===k}">${label}</button>`).join('')}</div>
                        </fieldset>`:''}
                        ${index>3 ? `<p class="acx-note">حمل الذروة المسجّل: <strong><bdi>${f(load(POINTS[4]),2)} kN</bdi></strong></p>` : ''}
                        ${identified.size===MAX_EVENTS ? `<form data-tensile-form><fieldset>
                            <legend>سجّل مقاومة الشد القصوى</legend>
                            <p>استخدم حمل الذروة، لا حمل الكسر. المساحة الأصلية <bdi>${f(AREA,2)} mm²</bdi>.</p>
                            <label for="tensile-answer">الإجهاد الأقصى بوحدة MPa</label>
                            <input id="tensile-answer" type="text" inputmode="decimal" autocomplete="off" dir="ltr" aria-describedby="tensile-math" ${verified?'disabled':''} placeholder="أدخل القيمة">
                            <p id="tensile-math" class="acx-note">اقسم الحمل بالنيوتن على المساحة الأصلية بوحدة mm². كل N/mm² يساوي 1 MPa.</p>
                            <button class="acx-btn acx-primary" ${verified?'disabled':''}>تحقّق من القياس</button>
                        </fieldset></form>`:''}
                        <div class="acx-result" aria-live="polite" data-tensile-feedback>${feedback}</div>
                        <details class="acx-note" data-tensile-laws ${lawsOpen?'open':''}><summary>القوانين المستخدمة</summary>
                            <p>الإجهاد الهندسي <bdi>σ = F/A₀</bdi>؛ حوّل kN إلى N بالضرب في 1000، ثم اقسم على المساحة الأصلية بالملّيمتر المربع. الناتج <bdi>N/mm² = MPa</bdi>.</p>
                            <p>الانفعال الهندسي <bdi>ε = ΔL/L₀</bdi>، وهو دون وحدة؛ اضربه في 100 لقراءته كنسبة مئوية. يمكن ملاحظة التخصّر بعد الذروة.</p>
                        </details>
                    </section>
                </div>
            </div>`;
            const field=root.querySelector('#tensile-answer');
            if (field) field.value=answer;
        }
        function reset() {
            index=0; identified.clear();verified=false;eventGuess='';answer='';feedback='';
            draw();focus('[data-tensile-advance]');
        }
        function onClick(e) {
            const btn=e.target.closest('[data-tensile-advance],[data-tensile-reset],[data-tensile-event]');
            if (!btn||!root.contains(btn)||btn.disabled) return;
            if ('tensileReset' in btn.dataset) { reset();return; }
            if ('tensileAdvance' in btn.dataset) {
                if (index>=MAX_INDEX || point().key&&!identified.has(point().key)) return;
                index++;eventGuess='';feedback='';draw();
                focus(point().key?'[data-tensile-event]':'[data-tensile-advance]');
                return;
            }
            eventGuess=btn.dataset.tensileEvent;
            if (eventGuess===point().key) {
                identified.add(eventGuess);feedback='صحيح! '+point().note;draw();
                focus(index===MAX_INDEX?'#tensile-answer':'[data-tensile-advance]');
            } else {
                feedback=`ليست هذه المرحلة الآن. ${EVENT_CUES[eventGuess]} قارن بما تراه في المنحنى وملاحظة الجهاز.`;
                draw();focus(`[data-tensile-event="${eventGuess}"]`);
            }
        }
        function onSubmit(e) {
            if (!e.target.matches('[data-tensile-form]')) return;
            e.preventDefault();
            if (identified.size!==MAX_EVENTS||verified) return;
            answer=root.querySelector('#tensile-answer').value;
            if (Math.abs(numeric(answer)-POINTS[4].stress) <= 2) {
                verified=true;
                feedback='أحسنت! أقصى مقاومة شد 430 MPa تقريبًا. لاحظ أنها ليست إجهاد الخضوع ولا إجهاد الكسر.';
                draw();
                if (!alreadySaved&&!retired) {alreadySaved=true;complete();}
            } else {
                const value=numeric(answer);
                if(!answer.trim()||!Number.isFinite(value)) feedback='أدخل رقمًا بوحدة MPa، دون كتابة الوحدة داخل الحقل.';
                else if(Math.abs(value-load(POINTS[4]))<.1) feedback='هذه قيمة الحمل بالكيلونيوتن، لا الإجهاد. حوّلها إلى نيوتن ثم اقسم على مساحة المقطع الأصلية.';
                else if(Math.abs(value-POINTS[MAX_INDEX].stress)<=2) feedback='هذه قيمة إجهاد الكسر من آخر قراءة. المطلوب قمة المنحنى قبل التخصّر؛ استعمل حمل الذروة.';
                else if(Math.abs(value-POINTS[2].stress)<=2) feedback='هذه قيمة الخضوع حين يبدأ التشوه الدائم، وليست إجهاد القمة. ابحث عن أكبر حمل مسجّل.';
                else feedback='تأكّد من ثلاث خطوات: حمل الذروة 33.77 kN، حوّله إلى N بالضرب في 1000، ثم اقسم على 78.54 mm².';
                draw();focus('#tensile-answer');
            }
        }
        root.addEventListener('click',onClick);
        root.addEventListener('submit',onSubmit);
        draw();
        return () => { retired=true;root.removeEventListener('click',onClick);root.removeEventListener('submit',onSubmit); };
    }
};
