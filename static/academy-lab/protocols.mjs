export const count = 10;
const formatter = new Intl.NumberFormat('ar', {numberingSystem:'arab', maximumSignificantDigits:5});
export const number = value => Number.isFinite(value) ? formatter.format(value) : '—';
export const reading = (n, unit) => [number(n), unit].filter(Boolean).join(' ');
export const tickCount = ([,,min,max,step]) => Math.round((max-min)/step);
export const atTick = (v, index) => Number((v[2] + v[4]*index).toPrecision(13));
export const tick = (v, fraction) => atTick(v, Math.round(tickCount(v)*fraction));
const nearly = (a,b,step) => Math.abs(a-b) < step/10;
export function getTask(m, id) {
  const axis = id % 2, other = 1-axis, mode = Math.floor(id/2);
  const v=m.vars[axis], w=m.vars[other];
  const format=(value, index=axis)=>reading(value,m.vars[index][1]);
  const out=value=>reading(value,m.output[1]);
  const held=tick(w, [0.50,0.30,0.60,0.42,0.74][mode]);
  const low=tick(v,0.15), mid=tick(v,0.5), high=tick(v,0.85);
  const target=tick(v,axis===0?0.66:0.36);
  const turn=tick(v,axis===0?0.32:0.71), near=tick(v,0.55);
  const pair = (a,b=held) => axis ? [b,a] : [a,b];
  const evalAt=(a,b=held)=>m.calc(...pair(a,b));
  const rule = 'ثبّت ' + w[0] + ' عند ' + format(held,other) + '؛ ';
  const fixed=vls=>nearly(vls[other],held,w[4]);
  const is=(vls,x)=>fixed(vls)&&nearly(vls[axis],x,v[4]);
  let label, title, instruction, predict, answer, start, done, hint;
  if(mode===0){
    label='مقارنة مضبوطة';
    title='غيّر '+v[0]+' فقط';
    instruction=rule+'ابدأ من '+format(low)+' وسجّل القراءة A، ثم اضبط '+v[0]+' على '+format(high)+' وقارن القراءتين.';
    predict='هل '+m.output[0]+' سيزيد أم ينقص أم يبقى ثابتًا؟';
    answer='القراءة الأولى '+out(evalAt(low))+'، والثانية '+out(evalAt(high))+'.';
    start=pair(low);done=(values, ref)=>Boolean(ref && is(ref,low) && is(values,high));
    hint='سجّل A عند القيمة الأولى، ثم حرّك المؤشر إلى القيمة الثانية دون تغيير العامل المثبّت.';
  }else if(mode===1){
    label='توقّع ثم قِس';
    title='توقّع قراءة '+m.output[0];
    instruction=rule+'انطلق من '+format(mid)+' ثم قِس الناتج عند '+format(turn)+'.';
    predict='خمّن الناتج رقميًا قبل تحريك المؤشر. كم تتوقع أن تصبح القراءة؟';
    answer='تتغيّر القراءة من '+out(evalAt(mid))+' إلى '+out(evalAt(turn))+'.';
    start=pair(mid);done=values=>is(values,turn);
    hint='اضبط القيمة الجديدة مع إبقاء العامل الآخر ثابتًا.';
  }else if(mode===2){
    label='تحدّي الوصول للقيمة';
    title='أوصل الناتج إلى الهدف بتغيير '+v[0];
    const goal=evalAt(target), alternate=[low,high,mid].find(x=>Math.abs(evalAt(x)-goal)>Math.max(Math.abs(goal)*1e-9,1e-12));
    instruction=rule+'غيّر '+v[0]+' حتى تصل إلى قراءة '+out(goal)+'. ابحث بنفسك عن الضبط المناسب.';
    predict='أي اتجاه في المؤشر سيقرّبك من الهدف؟ راقب أيضًا شكل المنحنى.';
    answer='قيمة '+format(target)+' تحقق القراءة المطلوبة. قد توجد قيمة أخرى تعطي النتيجة نفسها إذا لم يكن المنحنى متزايدًا أو متناقصًا طوال المجال.';
    start=pair(alternate??low);done=values=>fixed(values)&&Math.abs(m.calc(...values)-goal)<=Math.max(Math.abs(goal)*1e-8,1e-11)&&!nearly(values[axis],start[axis],v[4]);
    hint='طابِق القراءة المستهدفة بدون تغيير العامل المثبّت.';
  }else if(mode===3){
    label='رسم العلاقة';
    title='اقرأ المنحنى عبر ثلاث نقاط';
    const points=[low,mid,high];
    instruction=rule+'اضبط '+v[0]+' بالتتابع على '+points.map(x=>format(x)).join('، ')+'، واضغط «سجّل قراءة» عند كل نقطة.';
    predict='هل الفروق بين النتائج متقاربة، أم أن المنحنى يتغيّر بشكل أسرع في جزء منه؟';
    answer='القراءات حسب ترتيب النقاط: '+points.map(x=>out(evalAt(x))).join('، ')+'. قارن فرق القراءة بين كل نقطتين مع فرق المدخلات بينهما.';
    start=pair(tick(v,0.25));done=(values,ref,pointsSaved)=>points.every(x=>pointsSaved.some(sample=>is(sample,x)));
    hint='اضبط كل نقطة وسجّلها؛ تظهر نقاط القياس على الرسم.';
  }else{
    label='إعادة الاختبار';
    title='هل تتغيّر استجابة '+m.output[0]+' عندما يتغيّر ظرف التجربة؟';
    const old=tick(w,0.22);
    const a=evalAt(near,old), b=evalAt(high,old), c=evalAt(near,held), d=evalAt(high,held);
    const pairs=[pair(near,old),pair(high,old),pair(near),pair(high)];
    instruction='قارن القياس عند '+format(near)+' و'+format(high)+' مرةً مع '+w[0]+' = '+format(old,other)+' ومرةً مع '+format(held,other)+'. سجّل القراءات الأربع بزر «سجّل قراءة».';
    predict='هل تغيّر '+m.output[0]+' بين النقطتين بنفس المقدار في الحالتين؟';
    answer='فرق القراءتين في الحالة الأولى '+out(b-a)+'، وفي الثانية '+out(d-c)+'. الإشارة توضّح اتجاه التغيّر.';
    start=pairs[0];done=(values,ref,pointsSaved)=>pairs.every(p=>pointsSaved.some(s=>vlsEqual(m,s,p)));
    hint='سجّل قياسين في كل ظرف، أربع قراءات بالمجموع.';
  }
  return {axis, mode, label,title,instruction,predict,answer,start,done,hint, why:m.why};
}
export const vlsEqual = (m,a,b) => a.every((x,i)=>nearly(x,b[i],m.vars[i][4]));
