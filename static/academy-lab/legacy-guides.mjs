// Load each guided investigation only when its existing Academy tab is opened.
const entries={
  chem:['legacy-atom-task',()=>import('./legacy-atom.mjs'),'mountLegacyAtom'],
  math:['math-guided-graph',()=>import('./legacy-math.mjs'),'mountMathInvestigation'],
  electric:['legacy-electric-task',()=>import('./legacy-electric.mjs'),'mountLegacyElectric'],
  architecture:['legacy-room-task',()=>import('./legacy-room.mjs'),'mountLegacyRoom'],
  phet:['phet-collision-guide',()=>import('./phet-guide.mjs'),'mountPhetGuide']
};
const loading=new Set();
function mount(tab){
  const entry=entries[tab];if(!entry||loading.has(tab))return;
  const [id,load,exported]=entry, target=document.getElementById(id);
  if(!target)return;
  loading.add(tab);
  load().then(mod=>mod[exported](target)).catch(()=>{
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
