/* Preparation for PhET Collision Lab. The study runs offline and does not load PhET. */
const trials = Object.freeze([
    {label:'١. عربتان متماثلتان', m1:1,m2:1,u1:1,u2:0,e:1,
        clue:'عربة زرقاء متحركة تصطدم بعربة صفراء ساكنة. كتلتهما متساوية والتصادم مرن.',
        question:'ماذا تتوقع بعد التصادم؟', answer:'transfer',
        options:[['transfer','تتوقف الزرقاء وتتحرك الصفراء'],['reverse','ترتد الزرقاء نحو اليسار'],['stick','تلتصقان وتتحركان معًا']],
        explain:'في هذا التصادم المرن، تتبادل الكتلتان المتساويتان السرعتين. انتقلت سرعة العربة الزرقاء إلى الصفراء.'},
    {label:'٢. الخفيفة والثقيلة', m1:.5,m2:2,u1:1,u2:0,e:1,
        clue:'العربة الزرقاء أخف من الصفراء الساكنة، والتصادم مرن.',
        question:'أي اتجاه ستأخذه الزرقاء بعد الاصطدام بالعربة الأثقل؟', answer:'left',
        options:[['right','تواصل نحو اليمين'],['left','ترتد نحو اليسار'],['still','تبقى ساكنة بعد التصادم']],
        explain:'الزرقاء أخف؛ ترتد نحو اليسار في هذا الإعداد. الصفراء تتحرك نحو اليمين بسرعة أقل من سرعة الزرقاء قبل التصادم.'},
    {label:'٣. تلتصقان بعد اللقاء', m1:1.5,m2:1,u1:1,u2:-.5,e:0,
        clue:'العربتان تتجهان إحداهما نحو الأخرى. عند التصادم تلتصقان.',
        question:'ما اتجاه السرعة المشتركة بعد التصادم؟', answer:'right',
        options:[['left','نحو اليسار'],['still','تتوقف العربتان'],['right','نحو اليمين']],
        explain:'زخم الزرقاء نحو اليمين أكبر من زخم الصفراء نحو اليسار. الزخم الكلي موجب، ولذلك تتحرك الكتلة الملتصقة نحو اليمين.'}
]);

/** One-dimensional isolated collision, 0 <= e <= 1. Signed positive = right. */
export function cartCollision(m1,m2,u1,u2,e) {
    if (![m1,m2,u1,u2,e].every(Number.isFinite) || m1<=0 || m2<=0 || e<0 || e>1) {
        throw new RangeError('Invalid cart masses, velocities, or restitution');
    }
    const energy=(x,y)=>.5*(m1*x*x+m2*y*y);
    const momentum=(x,y)=>m1*x+m2*y;
    const p=momentum(u1,u2), rel=u1-u2;
    // The demo carts are ordered left to right; if not approaching, they do not collide.
    const v1=rel>0?(p-m2*e*rel)/(m1+m2):u1;
    const v2=rel>0?(p+m1*e*rel)/(m1+m2):u2;
    return {v1,v2,p,q:momentum(v1,v2),before:energy(u1,u2),after:energy(v1,v2),collided:rel>0};
}

const n=(x,d=2)=>x.toFixed(d).replace(/^-(?=0(?:\.0+)?$)/,'').replace('-','−');
const cls='var(--text-main,#0f172a)', muted='var(--text-muted,#52667f)';
function arrow(v) {
    if(Math.abs(v)<1e-8)return '<circle cx="0" cy="40" r="3.6" fill="#496078"/>';
    const tip=Math.sign(v)*(15+Math.min(Math.abs(v),3)*9);
    const left=tip-Math.sign(v)*6;
    return `<path d="M0 40h${tip}M${left} 35L${tip} 40L${left} 45" stroke="${v>0?'#07617b':'#9a3412'}" stroke-width="2.25" stroke-linecap="round" fill="none"/>`;
}
function cart(k,v,x) {
    const outline=k===1?'#1e3a8a':'#92400e', bg=k===1?'#52a7fc':'#f6ba45';
    return `<g data-collision-cart="${k}" style="transform:translateX(${x}px)">
        ${arrow(v)}
        <rect x="-20" y="57" width="40" height="24" rx="4" fill="${bg}" stroke="${outline}" stroke-width="2"/>
        <text x="0" y="73.5" text-anchor="middle" font-size="11.5" fill="#16233d" font-weight="900">${k===1?'أ':'ب'}</text>
        <circle cx="-11" cy="83" r="4.5" fill="#243b5a"/><circle cx="11" cy="83" r="4.5" fill="#243b5a"/>
    </g>`;
}
function stage(root,s,r,animate) {
    const M=48,T=.95,U=.85, p=[199,239];
    const init=[s.u1,s.u2].map((v,i)=>p[i]-v*M*T);
    const final=r?[r.v1,r.v2].map((v,i)=>p[i]+v*M*U):init;
    const ready=Boolean(r);
    root.innerHTML=`<svg viewBox="0 0 438 107" width="100%" role="img" aria-label="${ready?'العربتان بعد الاصطدام':'العربتان قبل الاصطدام'}" dir="ltr" style="display:block;border-radius:13px;background:#e4f1fc">
        <rect x="18" y="87" width="402" height="6" rx="3" fill="#7895af"/>
        <path d="M19 99H420" stroke="#8ba8be" stroke-dasharray="5 6"/>
        <text x="219" y="18" text-anchor="middle" fill="#153a58" font-size="13" font-weight="800">${ready?'بعد التصادم':'قبل التصادم'} · اليمين اتجاه موجب</text>
        ${cart(1,r?r.v1:s.u1,final[0])}${cart(2,r?r.v2:s.u2,final[1])}
        ${ready&&s.e===0?'<text x="219" y="102" text-anchor="middle" fill="#154b65" font-size="10">تتحرك العربتان معًا بعد الالتصاق</text>':''}
    </svg>`;
    if(!animate||!ready||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    root.querySelectorAll('[data-collision-cart]').forEach((node,i)=>{
        if(typeof node.animate!=='function')return;
        node.animate([
            {transform:`translateX(${init[i]}px)`,offset:0},
            {transform:`translateX(${p[i]}px)`,offset:T/(T+U)},
            {transform:`translateX(${final[i]}px)`,offset:1}
        ],{duration:750,easing:'linear'});
    });
}

export function mountPhetGuide(root) {
    if(!root) return ()=>{};
    let i=0, guess='', sandbox=false, opts={m1:1,m2:1,u1:1,u2:-.5,e:1}, result=null, message='';
    const passed=new Set();
    const settings=()=>sandbox?opts:trials[i];
    const q=s=>root.querySelector(s);
    function draw(animate=false) {
        const t=trials[i], s=settings();
        const r=result;
        const momentum=r?.p??(s.m1*s.u1+s.m2*s.u2);
        const energy=r?.before??.5*(s.m1*s.u1*s.u1+s.m2*s.u2*s.u2);
        root.innerHTML=`<section class="acx-shelf acx-mount" lang="ar" dir="rtl" data-phet-collision>
            <header class="acx-shelf-head"><div><p class="al-kicker">قبل أن تفتح PhET</p><h3>لماذا ترتد إحدى العربتين؟</h3>
                <p>توقّع نتيجة التصادم، ثم قارن سرعتَي العربتين وزخمهما.</p></div><span class="acx-chip" data-phet-progress>${passed.size} / ${trials.length} جولات</span></header>
            <div class="acx-actions" role="group" aria-label="جولات التصادم">
                ${trials.map((x,k)=>`<button type="button" class="acx-btn" data-phet-trial="${k}" aria-pressed="${!sandbox&&k===i}">${passed.has(k)?'✓ ':''}${x.label}</button>`).join('')}
                <button type="button" class="acx-btn" data-phet-free aria-pressed="${sandbox}">اختبر إعداداتك</button>
            </div>
            <div class="acx-layout" style="margin-top:9px">
                <section class="acx-stage" aria-label="عربات التصادم والقراءات">
                    <div data-phet-stage></div>
                    <table aria-label="السرعات الموقعة">
                        <thead><tr><th>العربة</th><th>الكتلة</th><th>السرعة قبل</th><th>السرعة بعد</th></tr></thead>
                        <tbody>
                            <tr><th scope="row">أ · زرقاء</th><td><bdi>${n(s.m1,1)} kg</bdi></td><td><bdi>${n(s.u1)} m/s</bdi></td><td><bdi data-phet-v1>${r?n(r.v1)+' m/s':'—'}</bdi></td></tr>
                            <tr><th scope="row">ب · صفراء</th><td><bdi>${n(s.m2,1)} kg</bdi></td><td><bdi>${n(s.u2)} m/s</bdi></td><td><bdi data-phet-v2>${r?n(r.v2)+' m/s':'—'}</bdi></td></tr>
                        </tbody>
                    </table>
                    <p class="acx-note">الزخم الكلي: <bdi>${n(momentum)}${r?' → '+n(r.q):''} kg·m/s</bdi> · الطاقة الحركية: <bdi>${n(energy)}${r?' → '+n(r.after):''} J</bdi></p>
                </section>
                <section class="acx-controls" aria-label="توقع التصادم">
                    ${sandbox?`<h4>اختبر الكتلة ونوع التصادم</h4>
                        <p class="acx-note">الزرقاء تقترب من اليسار والصفراء من اليمين. غيّر الكتل فقط، وقارن المرن بالالتصاق.</p>
                        ${[['m1','كتلة العربة الزرقاء'],['m2','كتلة العربة الصفراء']].map(([v,name])=>`<label>${name} <select data-phet-config="${v}">${[.5,1,1.5,2].map(m=>`<option value="${m}" ${m===opts[v]?'selected':''}>${n(m,1)} kg</option>`).join('')}</select></label>`).join('')}
                        <label>نوع التصادم <select data-phet-config="e"><option value="1" ${opts.e===1?'selected':''}>مرن</option><option value="0" ${opts.e===0?'selected':''}>التصاق تام</option></select></label>`
                    :`<h4>${s.e===1?'تصادم مرن':'تصادم مع التصاق'}</h4><p>${t.clue}</p>
                        <fieldset><legend>${t.question}</legend><div class="acx-actions">${t.options.map(([value,label])=>`<button type="button" class="acx-btn" data-phet-guess="${value}" aria-pressed="${value===guess}">${label}</button>`).join('')}</div></fieldset>`}
                    <div class="acx-actions">
                        <button type="button" class="acx-btn acx-primary" data-phet-run ${!guess&&!sandbox?'disabled':''}>شغّل التصادم</button>
                        <button type="button" class="acx-btn" data-phet-reset>إعادة الجولة</button>
                    </div>
                    <div class="acx-result" role="status" data-phet-feedback>${message}</div>
                    <details class="acx-note"><summary>لماذا يبقى الزخم ثابتًا؟</summary>
                        <p>نفترض مسارًا مستقيمًا دون دفع خارجي مؤثر أثناء التصادم. الزخم هو الكتلة × السرعة الموقعة. الطاقة الحركية الكلية محفوظة في الحالة المرنة فقط؛ مع الالتصاق يتحول بعضها إلى أشكال أخرى مثل الحرارة والصوت.</p>
                        <p>بعدها جرّب في PhET حالة الكتلتين المتساويتين، وبدّل بين المرونة الكاملة والالتصاق التام لتقارن القراءات.</p>
                    </details>
                </section>
            </div>
        </section>`;
        stage(q('[data-phet-stage]'),s,r,animate);
    }
    function focus(s){q(s)?.focus({preventScroll:true});}
    function run(){
        if(!sandbox&&!guess)return;
        const s=settings(), t=trials[i];
        result=cartCollision(s.m1,s.m2,s.u1,s.u2,s.e);
        if(sandbox) message=s.e===0
            ? 'تحرّكت العربتان بسرعة مشتركة؛ لاحظ بقاء الزخم وتناقص الطاقة الحركية.'
            : 'في التصادم المرن لم تتغير الطاقة الحركية الكلية ولا الزخم الكلي. قارن سرعتي العربتين قبل التصادم وبعده.';
        else if(guess===t.answer){passed.add(i);message='صحيح! '+t.explain;}
        else message='هذا ليس المسار المتوقع من القياس. راجع إشارتَي السرعة بعد التصادم ثم جرّب توقعًا آخر.';
        draw(true);focus('[data-phet-run]');
    }
    const click=e=>{
        const b=e.target.closest('button');if(!b||b.disabled||!root.contains(b))return;
        if(b.hasAttribute('data-phet-trial')){
            i=Number(b.dataset.phetTrial);sandbox=false;guess='';result=null;message='';draw();focus(`[data-phet-trial="${i}"]`);
        } else if(b.hasAttribute('data-phet-free')){
            sandbox=true;guess='';result=null;message='';draw();focus('[data-phet-config="m1"]');
        } else if(b.hasAttribute('data-phet-guess')){
            guess=b.dataset.phetGuess;result=null;message='';draw();focus(`[data-phet-guess="${guess}"]`);
        } else if(b.hasAttribute('data-phet-run'))run();
        else if(b.hasAttribute('data-phet-reset')){
            if(sandbox)opts={m1:1,m2:1,u1:1,u2:-.5,e:1};
            guess='';result=null;message='';draw();focus('[data-phet-reset]');
        }
    };
    const change=e=>{
        const field=e.target.dataset.phetConfig;
        if(!sandbox||!['m1','m2','e'].includes(field))return;
        opts[field]=Number(e.target.value);result=null;message='';draw();focus(`[data-phet-config="${field}"]`);
    };
    root.addEventListener('click',click);
    root.addEventListener('change',change);
    draw();
    return ()=>{root.removeEventListener('click',click);root.removeEventListener('change',change);};
}
export default mountPhetGuide;
