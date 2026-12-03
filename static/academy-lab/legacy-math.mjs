/* Standalone, offline-friendly investigation for the Mathematics tab. */
const CASES = Object.freeze([
    {label:'خط صاعد', points:[[0,1],[2,5]], labelA:'أ', labelB:'ب',
        intro:'ابدأ من محور الصادات: أحد الهدفين فوق نقطة الأصل مباشرةً.'},
    {label:'خط نازل', points:[[-2,0],[2,-4]], labelA:'أ', labelB:'ب',
        intro:'تحرّك من أ إلى ب باتجاه اليمين. هل ترتفع قيمة y أم تنخفض؟'},
    {label:'خط أفقي', points:[[-3,3],[2,3]], labelA:'أ', labelB:'ب',
        intro:'إحداثيا x مختلفان لكن ارتفاع النقطتين واحد. أي قيمة للميل تبقي الخط أفقيًا؟'},
    {label:'ميل كسري', points:[[-2,-2],[4,1]], labelA:'أ', labelB:'ب',
        intro:'قس المسافة الأفقية والتغيّر الرأسي بشكل منفصل. قد يكون الميل بين الصفر والواحد.'}
]);
const START = Object.freeze([0,0]);
const xrange = [-6,6];
const yrange = [-6,6];
const px = x => 48+(x-xrange[0])*26;
const py = y => 22+(yrange[1]-y)*24;
const display = n=>String(Number(n.toFixed(2))).replace('-', '−');
const pair = (x,y)=>`(${display(x)}, ${display(y)})`;
const eq = (m,b)=>m===0?'y = '+display(b):`y = ${m===1?'x':m===-1?'−x':display(m)+'x'}${b ? ' '+(b>0?'+':'−')+' '+display(Math.abs(b)):''}`;
function derive(points) {
    const [[xa,ya],[xb,yb]]=points;
    const dx=xb-xa, dy=yb-ya, m=dy/dx;
    return {dx,dy,m,b:ya-m*xa};
}

function plot(t,m,b,help) {
    const points=[];
    function add(x,y){if(x>=xrange[0]&&x<=xrange[1]&&y>=yrange[0]&&y<=yrange[1]&&!points.some(([a,c])=>a===x&&c===y))points.push([x,y]);}
    for(const x of xrange)add(x,m*x+b);
    if(m!==0)for(const y of yrange)add((y-b)/m,y);
    const css='var(--text-main,#0f172a)', muted='var(--text-muted,#53647b)', border='var(--border,#d6e1ed)', blue='var(--primary,#2563eb)';
    const grid=Array.from({length:13},(_,i)=>i-6).map(i=>{
        const x=px(i),y=py(i), color=i===0?muted:border;
        const labels=i!==0&&i%2===0?`<text x="${x}" y="${py(0)+15}" text-anchor="middle">${display(i)}</text>
            <text x="${px(0)-9}" y="${y+4}" text-anchor="end">${display(i)}</text>`:'';
        return `<path d="M${x} ${py(6)}V${py(-6)} M${px(-6)} ${y}H${px(6)}" stroke="${color}" stroke-width="${i===0?1.6:1}"/>${labels}`;
    }).join('');
    const [[x1,y1],[x2,y2]]=t.points;
    const style=`paint-order:stroke;stroke:var(--bg-card,#fff);stroke-width:4px;stroke-linecap:round;stroke-linejoin:round`;
    const triangle=help?`<path d="M${px(x1)} ${py(y1)} H${px(x2)} V${py(y2)}" fill="none" stroke="#d97706" stroke-width="3" stroke-dasharray="6 4"/>
        <text x="${(px(x1)+px(x2))/2}" y="${py(y1)-8}" text-anchor="middle" fill="${css}" style="${style}">Δx</text>
        ${y1!==y2?`<text x="${px(x2)+8}" y="${(py(y1)+py(y2))/2+4}" fill="${css}" style="${style}">Δy</text>`:''}`:'';
    const linear=points.length>1?`<path d="M${px(points[0][0])} ${py(points[0][1])}L${px(points[1][0])} ${py(points[1][1])}" stroke="${blue}" stroke-width="3.2" stroke-linecap="round"/>`:'';
    return `<svg viewBox="0 0 388 331" width="100%" role="img" aria-label="رسم بياني عليه هدفان؛ خط محاولتك: ${eq(m,b)}" dir="ltr" style="display:block;max-height:330px;border-radius:12px;background:var(--bg-card,#fff)">
        <g fill="${muted}" font-size="11" font-family="sans-serif">${grid}
            <text x="${px(6)+12}" y="${py(0)+4}" fill="${css}" font-weight="700">x</text>
            <text x="${px(0)+7}" y="${py(6)-7}" fill="${css}" font-weight="700">y</text>
        </g>
        ${triangle}${linear}
        <circle cx="${px(0)}" cy="${py(b)}" r="5" fill="${blue}" stroke="var(--bg-card,#fff)" stroke-width="1.5"/>
        <g font-size="15" font-weight="800" fill="${css}">${t.points.map(([x,y],i)=>`<circle cx="${px(x)}" cy="${py(y)}" r="6" fill="#f59e0b" stroke="var(--bg-card,#fff)" stroke-width="2"/>
            <text x="${px(x)+10}" y="${py(y)-7}" style="${style}">${i?t.labelB:t.labelA}</text>`).join('')}</g>
    </svg>`;
}

export function mountMathInvestigation(root,{onComplete=()=>{}}={}) {
    if (!root) return ()=>{};
    const solved=new Set();
    let mission=0, values=[...START], clue=false, awarded=false;
    root.innerHTML=`<section lang="ar" dir="rtl" class="acx-shelf acx-mount" data-math-graph>
        <header class="acx-shelf-head"><div><p class="al-kicker">مختبر الرسم البياني</p><h3>وصّل النقطتين بخط مستقيم</h3>
            <p>حرّك الميل والمقطع الصادي حتى يمرّ خط محاولتك بالنقطتين. ثم تحقّق من إجابتك.</p></div>
            <span class="acx-chip" data-math-progress></span></header>
        <div class="acx-actions" role="group" aria-label="تحديات الرسم البياني">${CASES.map((c,i)=>`<button type="button" class="acx-btn" data-math-mission="${i}">${c.label}</button>`).join('')}</div>
        <div class="acx-layout" style="margin-top:9px">
            <section class="acx-stage" aria-label="الرسم البياني">
                <div data-math-plot style="direction:ltr"></div>
                <p class="acx-note">النقطتان البرتقاليتان هدفان ثابتان. النقطة الزرقاء على محور y هي موقع تقاطع خطّك مع المحور.</p>
            </section>
            <section class="acx-controls" aria-label="التحكم في خط المحاولة">
                <h4 data-math-title></h4>
                <p class="acx-note" data-math-scenario></p>
                <p>الهدف أ: <bdi data-math-a></bdi> · الهدف ب: <bdi data-math-b></bdi></p>
                <label>الميل <bdi>m</bdi>: <bdi data-math-slope></bdi>
                    <input type="range" min="-3" max="3" step=".5" data-math-input="0"></label>
                <label>المقطع الصادي <bdi>b</bdi>: <bdi data-math-intercept></bdi>
                    <input type="range" min="-5" max="5" step=".5" data-math-input="1"></label>
                <p>معادلة خطّك: <strong><bdi data-math-equation></bdi></strong></p>
                <div class="acx-actions"><button type="button" class="acx-btn acx-primary" data-math-check>تحقّق من الخط</button>
                    <button type="button" class="acx-btn" aria-pressed="false" data-math-hint>أظهر مثلث الميل</button>
                    <button type="button" class="acx-btn" data-math-reset>أعد المحاولة</button></div>
                <p class="acx-note" data-math-clue hidden></p>
                <div class="acx-result" role="status" data-math-feedback></div>
                <details class="acx-note"><summary>ماذا يعني الميل والمقطع؟</summary>
                    <p>الميل <bdi>m = Δy/Δx</bdi> هو مقدار تغير y لكل وحدة أفقية. المقطع الصادي <bdi>b</bdi> هو قيمة y عند <bdi>x = 0</bdi>. إذا كانت عندك نقطة وميل الخط، احسبه من <bdi>b = y − mx</bdi>.</p>
                </details>
            </section>
        </div>
    </section>`;
    const q=s=>root.querySelector(s), text=(s,t)=>{q(s).textContent=t;};
    const buttons=[...root.querySelectorAll('[data-math-mission]')];
    const sliders=[...root.querySelectorAll('[data-math-input]')];
    function feedback(str){text('[data-math-feedback]',str);}
    function drawPlot() {
        const [m,b]=values;
        q('[data-math-plot]').innerHTML=plot(CASES[mission],m,b,clue);
        text('[data-math-slope]',display(m));
        text('[data-math-intercept]',display(b));
        text('[data-math-equation]',eq(m,b));
        sliders[0].setAttribute('aria-valuetext',display(m));
        sliders[1].setAttribute('aria-valuetext',display(b));
    }
    function drawMission() {
        const t=CASES[mission];
        text('[data-math-title]',t.label);
        text('[data-math-scenario]',t.intro);
        text('[data-math-a]',pair(...t.points[0]));
        text('[data-math-b]',pair(...t.points[1]));
        sliders.forEach((slider,i)=>slider.value=values[i]);
        buttons.forEach((btn,i)=>{
            btn.setAttribute('aria-pressed',String(i===mission));
            btn.textContent=(solved.has(i)?'✓ ':'')+CASES[i].label;
        });
        text('[data-math-progress]',`${solved.size} / ${CASES.length} تحديات`);
        q('[data-math-hint]').setAttribute('aria-pressed',String(clue));
        q('[data-math-hint]').textContent=clue?'أخفِ مثلث الميل':'أظهر مثلث الميل';
        const help=q('[data-math-clue]');
        help.hidden=!clue;
        const {dx,dy}=derive(t.points);
        help.textContent=`من أ إلى ب: الحركة الأفقية ${display(dx)} وحدات، والتغيّر الرأسي ${display(dy)} وحدات. اقسم التغير الرأسي على الأفقي.`;
        drawPlot();
    }
    function load(i){mission=i;values=[...START];clue=false;feedback('');drawMission();}
    function check() {
        const t=CASES[mission], {m,b}=derive(t.points);
        if(values[0]===m && values[1]===b){
            solved.add(mission);drawMission();
            feedback(`صحيح! خطّك يمرّ بالنقطتين. معادلته ${eq(m,b)}. ${solved.size===CASES.length?'أكملت تحديات الرسم الأربعة.':'جرّب تحديًّا آخر.'}`);
            if(solved.size===CASES.length&&!awarded){awarded=true;onComplete();}
        } else if(values[0]===m) feedback('ميل خطّك صحيح. حرّك المقطع الصادي فقط حتى يرتفع أو ينخفض الخط ويصيب الهدفين.');
        else if(values[1]===b) feedback('المقطع الصادي صحيح. اترك قيمة b كما هي وعدّل الميل، فخطّك لا يملك اتجاه نقطتي الهدف ومقدار انحدارهما بعد.');
        else feedback('خطّك لا يمرّ بالنقطتين. ابدأ بضبط الميل من مثلث التغيّر، ثم حرّك المقطع الصادي لتصيب الهدفين.');
    }
    const click=e=>{
        const button=e.target.closest('button');
        if(!button||!root.contains(button))return;
        if(button.hasAttribute('data-math-mission'))load(Number(button.dataset.mathMission));
        else if(button.hasAttribute('data-math-check'))check();
        else if(button.hasAttribute('data-math-hint')){clue=!clue;drawMission();}
        else if(button.hasAttribute('data-math-reset'))load(mission);
    };
    const input=e=>{
        if(!e.target.matches('[data-math-input]'))return;
        values[Number(e.target.dataset.mathInput)]=Number(e.target.value); feedback(''); drawPlot();
    };
    root.addEventListener('click',click);
    root.addEventListener('input',input);
    load(0);
    return ()=>{root.removeEventListener('click',click);root.removeEventListener('input',input);};
}

export default mountMathInvestigation;
