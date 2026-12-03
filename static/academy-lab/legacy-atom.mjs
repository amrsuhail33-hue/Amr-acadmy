/* First three periods, main groups only. Ring diagrams are visual counts,
   not a claim that electrons orbit the nucleus along circular paths. */
const GROUPS=[1,2,13,14,15,16,17,18];
export const atomCards=Object.freeze([
    ['H','الهيدروجين',1,1,1],['He','الهيليوم',2,18,1],
    ['Li','الليثيوم',3,1,2],['Be','البيريليوم',4,2,2],['B','البورون',5,13,2],['C','الكربون',6,14,2],
    ['N','النيتروجين',7,15,2],['O','الأكسجين',8,16,2],['F','الفلور',9,17,2],['Ne','النيون',10,18,2],
    ['Na','الصوديوم',11,1,3],['Mg','المغنيسيوم',12,2,3],['Al','الألومنيوم',13,13,3],['Si','السيليكون',14,14,3],
    ['P','الفوسفور',15,15,3],['S','الكبريت',16,16,3],['Cl','الكلور',17,17,3],['Ar','الأرغون',18,18,3]
].map(([symbol,name,z,group,period])=>Object.freeze({symbol,name,z,group,period})));
const bySymbol=new Map(atomCards.map(a=>[a.symbol,a]));
const fmt=n=>new Intl.NumberFormat('ar',{numberingSystem:'arab'}).format(n);
export function firstShells(z) {
    if(!Number.isInteger(z)||z<1||z>18) throw new RangeError('This model covers only the first 18 neutral atoms');
    return [Math.min(z,2),Math.max(Math.min(z-2,8),0),Math.max(z-10,0)].filter(Boolean);
}
const missions=Object.freeze([
    {short:'هوية الذرة', title:'ابحث عن ذرة متعادلة فيها ٨ إلكترونات', answer:'O',
        clue:'في الذرة المتعادلة، عدد الإلكترونات يساوي عدد البروتونات. الرقم داخل كل بطاقة هو العدد الذري، أي عدد البروتونات.',
        good:'أحسنت! للأكسجين ٨ بروتونات و٨ إلكترونات عندما يكون متعادلًا. العدد الذري ٨ هو ما يحدد أنه أكسجين.',
        wrong:a=>`ذرة ${a.name} المتعادلة فيها ${fmt(a.z)} إلكترونات. ابحث عن الرقم الذري ٨.`},
    {short:'عائلة واحدة', title:'اختر عنصرًا من عائلة الصوديوم في نموذجنا', answer:'Li', fixed:'Na',
        clue:'انظر إلى العمود ١. اختر فلزًا في العمود نفسه، له إلكترون واحد في غلافه الخارجي. الهيدروجين في هذا العمود لكنه ليس فلزًا قلويًا.',
        good:'صحيح! الليثيوم والصوديوم فلزّان قلويان في المجموعة ١. لكلٍّ منهما إلكترون واحد في الغلاف الخارجي، رغم اختلاف عدد الأغلفة.',
        wrong:a=>a.symbol==='Na'?'هذه بطاقة الصوديوم نفسها. اختر عنصرًا آخر من عائلته.':
            a.symbol==='H'?'اختيار مفهوم: الهيدروجين في العمود ١، لكنه ليس فلزًا قلويًا. ابحث عن الليثيوم في هذا العمود.':
            `${a.name} في المجموعة ${fmt(a.group)}. ابحث عن فلز آخر في المجموعة ١.`},
    {short:'غلاف ممتلئ', title:'أي غاز نبيل يمتلئ غلافه الخارجي بإلكترونين؟', answer:'He', fixed:'Ne',
        clue:'الغازات النبيلة في المجموعة ١٨. الغلاف الأول يتّسع لإلكترونين فقط، والأغلفة الخارجية للنيون والأرغون فيها ٨ إلكترونات.',
        good:'صحيح! الهيليوم غاز نبيل لأن غلافه الأول ممتلئ بإلكترونين. النيون أيضًا غاز نبيل، لكن غلافه الخارجي هو الثاني وفيه ٨.',
        wrong:a=>a.group===18?`لاحظ أن غلاف ${a.name} الخارجي يحتوي على ${fmt(firstShells(a.z).at(-1))} إلكترونات. أي غاز نبيل له الغلاف الأول فقط؟`:
            `${a.name} ليس في المجموعة ١٨. قارن عناصر العمود الأخير.`}
]);

function rings(a) {
    const counts=firstShells(a.z), [cx,cy]=[61,58];
    const rings=counts.map((count,i)=>{
        const r=19+i*15, outer=i===counts.length-1;
        const points=Array.from({length:count},(_,k)=>{
            const t=(-.5+2*k/count+i*.09)*Math.PI;
            return `<circle cx="${(cx+r*Math.cos(t)).toFixed(2)}" cy="${(cy+r*Math.sin(t)).toFixed(2)}" r="${outer?3.1:2.6}" fill="${outer?'#d97706':'#2563eb'}" stroke="#fff" stroke-width=".6"/>`;
        }).join('');
        return `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${outer?'#d3a04e':'#94b8e9'}" stroke-width="1.1" fill="none"/>${points}`;
    }).join('');
    return `<svg viewBox="0 0 122 116" role="img" aria-label="توزيع إلكترونات ${a.name}: ${counts.map(fmt).join('، ')}" width="100%" style="display:block;max-height:118px;background:#eaf4ff;border-radius:11px">
        ${rings}<circle cx="${cx}" cy="${cy}" r="11.5" fill="#1e40af"/>
        <text x="${cx}" y="${cy+3.5}" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">${a.symbol}</text>
    </svg>`;
}
function objectCard(a,kicker) {
    const counts=firstShells(a.z);
    return `<article style="min-width:0;border:1px solid var(--border,#d8e3ef);padding:5px 7px;border-radius:12px">
        <p class="acx-note">${kicker} · <strong>${a.name}</strong> <bdi>${a.symbol}</bdi></p>
        ${rings(a)}
        <p class="acx-note">${fmt(a.z)} بروتون / ${fmt(a.z)} إلكترون</p>
        <p class="acx-note">الغلاف الخارجي: <strong>${fmt(counts.at(-1))}</strong></p>
    </article>`;
}

export function mountLegacyAtom(root) {
    if(!root)return ()=>{};
    let index=0, chosen=null, hinted=false;
    const solved=new Set();
    const q=s=>root.querySelector(s);
    const current=()=>missions[index];
    root.innerHTML=`<section class="acx-shelf acx-mount" lang="ar" dir="rtl" data-atom-investigation>
        <header class="acx-shelf-head"><div><p class="al-kicker">الجدول الدوري خطوة بخطوة</p><h3>محقّق الذرّات</h3>
        <p>اقرأ العدد الذري، قارن الأغلفة، واستدلّ على عائلة العنصر.</p></div><span class="acx-chip" data-atom-progress></span></header>
        <div class="acx-actions" aria-label="جولات محقّق الذرات" role="group">${missions.map((t,i)=>`<button class="acx-btn" type="button" data-atom-trial="${i}">${t.short}</button>`).join('')}</div>
        <div class="acx-layout" style="margin-top:8px">
            <section class="acx-stage" aria-label="اختيار عنصر من الجدول">
                <p class="acx-note">أوّل ٣ دورات · الأرقام فوق الأعمدة للمجموعات وداخل البطاقات للأعداد الذرية.</p>
                <div dir="ltr" aria-label="عناصر الدورات الثلاث الأولى" style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px;align-items:stretch">
                    ${GROUPS.map(g=>`<span aria-hidden="true" class="acx-note" style="text-align:center">${fmt(g)}</span>`).join('')}
                    ${atomCards.map(a=>`<button type="button" class="acx-btn" data-atom-symbol="${a.symbol}" aria-label="${a.name}، العدد الذري ${fmt(a.z)}، المجموعة ${fmt(a.group)}" aria-pressed="false" style="grid-column:${GROUPS.indexOf(a.group)+1};grid-row:${a.period+1};display:grid;place-content:center;gap:1px;min-width:0;padding:2px 0"><small style="font-size:.64rem;line-height:1">${fmt(a.z)}</small><bdi><strong>${a.symbol}</strong></bdi></button>`).join('')}
                </div>
                <div data-atom-detail style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px"></div>
            </section>
            <section class="acx-controls" aria-label="مهمتك">
                <h4 data-atom-title></h4>
                <p class="acx-note">اختر عنصرًا من الجدول، وافحص تمثيل ذرّته قبل تثبيت إجابتك.</p>
                <div class="acx-actions"><button type="button" class="acx-btn acx-primary" data-atom-check disabled>تحقّق من اختياري</button>
                    <button type="button" class="acx-btn" data-atom-hint aria-pressed="false">تلميح</button>
                    <button type="button" class="acx-btn" data-atom-reset>إعادة الجولة</button></div>
                <p class="acx-note" data-atom-clue hidden></p>
                <div class="acx-result" role="status" data-atom-feedback></div>
                <details class="acx-note"><summary>حدود رسم الأغلفة</summary>
                    <p>هذا رسم تعليمي لعدد الإلكترونات في كل غلاف لذرّات متعادلة فقط. الدوائر لا تعني أن الإلكترونات تسير في مسارات دائرية، ولا نتوقع من هذا الرسم وحده كل خواص العنصر.</p>
                </details>
            </section>
        </div>
    </section>`;
    const nodes=[...root.querySelectorAll('[data-atom-symbol]')];
    const tabs=[...root.querySelectorAll('[data-atom-trial]')];
    function draw() {
        const task=current();
        q('[data-atom-title]').textContent=task.title;
        q('[data-atom-progress]').textContent=`${fmt(solved.size)} / ${fmt(missions.length)} جولات`;
        tabs.forEach((btn,i)=>{
            btn.setAttribute('aria-pressed',String(i===index));
            btn.textContent=(solved.has(i)?'✓ ':'')+missions[i].short;
        });
        nodes.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.atomSymbol===chosen)));
        q('[data-atom-check]').disabled=!chosen;
        q('[data-atom-hint]').setAttribute('aria-pressed',String(hinted));
        q('[data-atom-clue]').hidden=!hinted;
        q('[data-atom-clue]').textContent=task.clue;
        q('[data-atom-detail]').innerHTML=(task.fixed?objectCard(bySymbol.get(task.fixed),'للمقارنة'):'')+
            (chosen?objectCard(bySymbol.get(chosen),'اختيارك'):'');
    }
    function message(s){q('[data-atom-feedback]').textContent=s;}
    function load(i){index=i;chosen=null;hinted=false;message('');draw();}
    const listener=e=>{
        const b=e.target.closest('button');
        if(!b||!root.contains(b)||b.disabled)return;
        if(b.hasAttribute('data-atom-trial'))load(Number(b.dataset.atomTrial));
        else if(b.hasAttribute('data-atom-symbol')){chosen=b.dataset.atomSymbol;message('');draw();}
        else if(b.hasAttribute('data-atom-hint')){hinted=!hinted;draw();}
        else if(b.hasAttribute('data-atom-reset'))load(index);
        else if(b.hasAttribute('data-atom-check')){
            if(chosen===current().answer){
                solved.add(index);draw();
                message(current().good+(solved.size===missions.length?' أكملت الجولات الثلاث.':''));
            } else message(current().wrong(bySymbol.get(chosen)));
        }
    };
    root.addEventListener('click',listener);
    draw();
    return ()=>root.removeEventListener('click',listener);
}
export default mountLegacyAtom;
