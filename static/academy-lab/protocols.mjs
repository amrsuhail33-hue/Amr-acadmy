export const count = 10;
const formatter = new Intl.NumberFormat('en', {useGrouping:false, maximumSignificantDigits:6});
export const number = value => Number.isFinite(value) ? formatter.format(value) : '—';
export const reading = (n, unit) => '\u2066'+[number(n), unit].filter(Boolean).join(' ')+'\u2069';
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
  let steps=[];
  let label, title, instruction, predict, answer, start, done, hint, check;
  const close=(a,b)=>Math.abs(a-b)<=Math.max(Math.abs(a),Math.abs(b),1e-12)*1e-7;
  const direction=(a,b)=>close(a,b)?0:Math.sign(b-a);
  const choices=(correct,options,reason)=>({correct,options,reason});
  const trends=[[1,'يزيد'],[0,'يبقى ثابتًا'],[-1,'ينقص']];
  if(mode===0){
    label='مقارنة مضبوطة';
    title='غيّر '+v[0]+' فقط';
    instruction=rule+'ابدأ من '+format(low)+' وسجّل القراءة A، ثم اضبط '+v[0]+' على '+format(high)+' وقارن القراءتين.';
    predict='هل '+m.output[0]+' سيزيد أم ينقص أم يبقى ثابتًا؟';
    answer='القراءة الأولى '+out(evalAt(low))+'، والثانية '+out(evalAt(high))+'. بما أننا ثبّتنا '+w[0]+'، نقارن أثر تغيير '+v[0]+' وحده.';
    check=choices(direction(evalAt(low),evalAt(high)),trends,answer);
    start=pair(low);done=(values, ref)=>Boolean(ref && is(ref,low) && is(values,high));
    hint='سجّل A عند القيمة الأولى، ثم حرّك المؤشر إلى القيمة الثانية دون تغيير العامل المثبّت.';
  }else if(mode===1){
    label='توقّع ثم قِس';
    title='توقّع قراءة '+m.output[0];
    instruction=rule+'انطلق من '+format(mid)+' ثم قِس الناتج عند '+format(turn)+'.';
    predict='خمّن الناتج رقميًا قبل تحريك المؤشر. كم تتوقع أن تصبح القراءة؟';
    answer='تتغيّر القراءة من '+out(evalAt(mid))+' إلى '+out(evalAt(turn))+'.';
    start=pair(mid);done=(values,ref,pointsSaved)=>pointsSaved.some(p=>is(p,turn));
    check={target:evalAt(turn),reason:answer};
    instruction+=' سجّل الناتج بعد ضبط القيم.';
    hint='اضبط القيمة الجديدة مع إبقاء العامل الآخر ثابتًا.';
  }else if(mode===2){
    label='تحدّي الوصول للقيمة';
    title='أوصل الناتج إلى الهدف بتغيير '+v[0];
    const goal=evalAt(target), alternate=[low,high,mid].find(x=>Math.abs(evalAt(x)-goal)>Math.max(Math.abs(goal)*1e-9,1e-12));
    instruction=rule+'غيّر '+v[0]+' حتى تصل إلى قراءة '+out(goal)+'. ابحث بنفسك عن الضبط المناسب.';
    predict='قارن القراءة الحالية بالهدف: هل تحتاج أن يزيد الناتج أم ينقص؟ هذا لا يعني بالضرورة تحريك المؤشر في الاتجاه نفسه.';
    answer='قيمة '+format(target)+' تحقق القراءة المطلوبة. قد توجد قيمة أخرى تعطي النتيجة نفسها إذا لم يكن المنحنى متزايدًا أو متناقصًا طوال المجال.';
    start=pair(alternate??low);done=values=>fixed(values)&&Math.abs(m.calc(...values)-goal)<=Math.max(Math.abs(goal)*1e-8,1e-11)&&!nearly(values[axis],start[axis],v[4]);
    hint='طابِق القراءة المستهدفة بدون تغيير العامل المثبّت.';
    const initial=evalAt(start[axis]);
    check=choices(goal===initial?0:Math.sign(goal-initial),trends,'القراءة الابتدائية '+out(initial)+'، والمستهدفة '+out(goal)+'. قارِن الناتجين أولًا، ثم جرّب اتجاه حركة المؤشر.');
  }else if(mode===3){
    label='رسم العلاقة';
    title='اقرأ المنحنى عبر ثلاث نقاط';
    const points=[low,mid,high];
    instruction=rule+'اضبط '+v[0]+' بالتتابع على '+points.map(x=>format(x)).join('، ')+'، واضغط «سجّل قراءة» عند كل نقطة.';
    predict='بين أي نقطتين يتغيّر الناتج أكثر لكل وحدة من '+v[0]+'؟';
    answer='القراءات حسب ترتيب النقاط: '+points.map(x=>out(evalAt(x))).join('، ')+'. قارن فرق القراءة بين كل نقطتين مع فرق المدخلات بينهما.';
    const first=Math.abs((evalAt(mid)-evalAt(low))/(mid-low)), second=Math.abs((evalAt(high)-evalAt(mid))/(high-mid));
    answer+=' اقسم مقدار التغيّر في الناتج على مقدار التغيّر في المدخل في كل جزء: '+number(first)+' في الأول، و'+number(second)+' في الثاني.';
    check=choices(direction(second,first),[[1,'من الأولى إلى الثانية'],[0,'المعدّلان متساويان'],[-1,'من الثانية إلى الثالثة']],answer);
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
    check=choices(Number(close(b-a,d-c)),[[1,'نعم، بنفس المقدار والاتجاه'],[0,'لا، الفرق يتغيّر']],answer);
    predict='هل فرق القراءتين (الثانية ناقص الأولى) متساوٍ في الحالتين؟';
    steps=pairs;
    start=pairs[0];done=(values,ref,pointsSaved)=>pairs.every(p=>pointsSaved.some(s=>vlsEqual(m,s,p)));
    hint='سجّل قياسين في كل ظرف، أربع قراءات بالمجموع.';
  }
  // Only settings already given in the instructions. The inverse task stays undisclosed.
  if(mode===0)steps=[pair(low),pair(high)];
  if(mode===1)steps=[pair(turn)];
  if(mode===3)steps=[low,mid,high].map(x=>pair(x));
  return {axis, mode, steps, label,title,instruction,predict,answer,start,done,hint,check, why:m.why};
}
export const vlsEqual = (m,a,b) => a.every((x,i)=>nearly(x,b[i],m.vars[i][4]));

// A rounded numeric estimate within five percent is accepted; not an exam score.
export function checkPrediction(task, prediction) {
  const {check}=task;
  if(!Number.isFinite(prediction))return null;
  if(check.options)return prediction===check.correct;
  return Math.abs(check.target-prediction)<=Math.max(1e-10,Math.abs(check.target)*0.05);
}
