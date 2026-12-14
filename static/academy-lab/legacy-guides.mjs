// Load each guided investigation only when its existing Academy tab is opened.
const entries={
  chem:['legacy-atom-task',()=>import('./legacy-atom.mjs'),'mountLegacyAtom'],
  math:['math-guided-graph',()=>import('./legacy-math.mjs'),'mountMathInvestigation'],
  electric:['legacy-electric-task',()=>import('./legacy-electric.mjs'),'mountLegacyElectric'],
  architecture:['legacy-room-task',()=>import('./legacy-room.mjs'),'mountLegacyRoom'],
  phet:['phet-collision-guide',()=>import('./phet-guide.mjs'),'mountPhetGuide']
};
const loading=new Set();
async function practice(tab,slot){
  try{
    const [kit,{models}]=await Promise.all([import('./lesson-kit.mjs'),import('./shelf.mjs')]);
    slot.replaceChildren();
    kit.mountCompanion(slot,tab,Object.fromEntries(models.map(m=>[m.id,m.title])));
  }catch{
    const retry=document.createElement('button');
    retry.type='button';retry.className='al-action';
    retry.textContent='إعادة تحميل أسئلة التطبيق';
    retry.onclick=()=>practice(tab,slot);
    slot.replaceChildren(retry);
  }
}
function mount(tab){
  const entry=entries[tab];if(!entry||loading.has(tab))return;
  const [id,load,exported]=entry, target=document.getElementById(id);
  if(!target)return;
  loading.add(tab);
  load().then(mod=>{
    mod[exported](target);
    const slot=document.createElement('div');
    target.after(slot);
    practice(tab,slot);
  }).catch(()=>{
    loading.delete(tab);
    const retry=document.createElement('button');
    retry.type='button';retry.className='al-action';
    retry.textContent='تعذّر فتح النشاط. أعد التحميل';
    retry.addEventListener('click',()=>mount(tab),{once:true});
    target.replaceChildren(retry);
  });
}
window.addEventListener('academy-tab-open',event=>mount(event.detail));
mount(document.querySelector('#simulator-tabs [data-tab].active')?.dataset.tab);

let disposeCurve;
window.addEventListener('academy-calculus',async({detail})=>{
  disposeCurve?.();disposeCurve=undefined;
  if(!detail)return;
  try{
    const kit=await import('./lesson-kit.mjs');
    if(detail.holder.isConnected)disposeCurve=kit.showCurve(detail);
  }catch{
    detail.holder.textContent='تعذّر تحميل الرسم. يمكنك إعادة الحساب للمحاولة مجددًا.';
  }
});
