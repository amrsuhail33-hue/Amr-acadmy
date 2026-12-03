// Diagram-only views of idealized Academy engineering models.
const ink = 'var(--lab-scene-ink,#193250)';
const muted = 'var(--lab-scene-muted,#496783)';
const blue = 'var(--lab-scene-blue,#2469ca)';
const teal = 'var(--lab-scene-teal,#007d76)';
const line = 'var(--lab-scene-line,#a0b5c9)';
const paper = 'var(--lab-scene-paper,#ffffff)';
const num = new Intl.NumberFormat('ar-u-nu-latn', { maximumFractionDigits: 2 });
const measure = (n, unit) => unit ? `${num.format(n)} ${unit}` : num.format(n);
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const frac = (m, i, n) => clamp((n - m.vars[i][2]) / (m.vars[i][3] - m.vars[i][2]), 0, 1);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const tx = (x,y,s,c=ink,size=16) =>
  `<text x="${x}" y="${y}" text-anchor="middle" direction="rtl" fill="${c}" font-size="${size}" font-weight="640">${esc(s)}</text>`;
const ln = (x1,y1,x2,y2,c=ink,w=2,dash='') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const rect = (x,y,w,h,c,stroke='none',r=4,o=1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" opacity="${o}"/>`;
const circ = (x,y,r,c,stroke='none') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}"/>`;
const path = (d,c=ink,w=2,f='none',o=1) =>
  `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="${f}" opacity="${o}"/>`;
const arrow = (x1,y1,x2,y2,c=blue,w=2) => {
  const a=Math.atan2(y2-y1,x2-x1), h=Math.min(8,Math.hypot(x2-x1,y2-y1)*0.38);
  const x3=x2-h*Math.cos(a-.58),y3=y2-h*Math.sin(a-.58),x4=x2-h*Math.cos(a+.58),y4=y2-h*Math.sin(a+.58);
  return ln(x1,y1,x2,y2,c,w)+path(`M ${x3} ${y3} L ${x2} ${y2} L ${x4} ${y4}`,c,w);
};
const dim = (x1,y1,x2,y2,c=muted) => arrow(x1,y1,x2,y2,c,1.6)+arrow(x2,y2,x1,y1,c,1.6);
const base = (x,y) =>
  path(`M ${x} ${y} L ${x-13} ${y+22} H ${x+13} Z`,ink,2,paper) + ln(x-20,y+26,x+20,y+26,line,2);
const footer = (model, values) =>
  rect(28,225,424,28,blue,'none',9,.11) + tx(240,245,`${model.output[0]}: ${measure(model.calc(...values), model.output[1] === 'دون وحدة' ? '' : model.output[1])}`,ink,16);
const card = (title, svg, caption, model, values) =>
  ({title, svg: `<g direction="ltr">${svg}${footer(model,values)}</g>`, caption});
const input = (m,i,n) => measure(n,m.vars[i][1]);

function midspan({model:m,values:v}) {
  const [p,l]=v, half=78+61*frac(m,1,l), left=240-half, right=240+half, y=77;
  const R=p/2, moment=m.calc(p,l), graphY=167, max=m.calc(m.vars[0][3],m.vars[1][3]);
  const height=48*moment/max, arrowLen=15+19*frac(m,0,p), reactionLen=arrowLen/2;
  return card('القوة ثابتة أحيانًا، لكن ذراع العزم يتغيّر',
    tx(240,23,`حمل المنتصف: ${input(m,0,p)}`,blue,15) +
    arrow(240,72-arrowLen,240,72,blue,2.8) +
    ln(left,y,right,y,ink,6) + base(left,y+4) + base(right,y+4) +
    arrow(left-22,106,left-22,106-reactionLen,teal,2.6) + arrow(right+22,106,right+22,106-reactionLen,teal,2.6) +
    tx(left-19,57,measure(R,'كيلونيوتن'),teal,13) + tx(right+19,57,measure(R,'كيلونيوتن'),teal,13) +
    ln(left,112,left,132,line,1,'4 3') + ln(240,82,240,132,line,1,'4 3') +
    dim(left,130,240,130,muted) +
    tx((left+240)/2,150,`نصف البحر: ${measure(l/2,'م')}`,muted,14) +
    tx((right+240)/2,134,`البحر الكامل: ${input(m,1,l)}`,muted,14) +
    ln(left,graphY,right,graphY,line,1.5) +
    path(`M ${left} ${graphY} L 240 ${graphY+height} L ${right} ${graphY} Z`,teal,0,teal,.20) +
    path(`M ${left} ${graphY} L 240 ${graphY+height} L ${right} ${graphY}`,teal,2.65) +
    ln(240,graphY,240,graphY+height,muted,1.2,'4 3') + circ(240,graphY+height,3.5,teal,paper) +
    tx(408,211,'مقدار العزم',teal,13),
    'السهمان الأخضران ردّا المسندين، وينقسم الحمل بينهما بالتساوي. السهم الأفقي يبيّن ذراع رد المسند إلى المنتصف. المثلث يبيّن مقدار العزم، لا شكل انحناء العارضة أو ترخيمها.',m,v);
}

function section({model:m,values:v}) {
  const [b,h]=v, scale=4.1, w=b*scale,hh=h*scale,center=143,mid=106,x=center-w/2,y=mid-hh/2;
  const edge=hh*.18, area=b*h;
  return card('المساحة نفسها قد تتوزع على ارتفاع مختلف',
    rect(x,y,w,hh,blue,'none',1,.20) +
    rect(x,y,w,edge,teal,'none',0,.36) + rect(x,y+hh-edge,w,edge,teal,'none',0,.36) +
    rect(x,y,w,hh,'none',ink,1) +
    ln(x-14,mid,x+w+31,mid,blue,1.9,'5 4') +
    ln(x,y+hh,x,195,line,1,'4 3') + ln(x+w,y+hh,x+w,195,line,1,'4 3') +
    dim(x,195,x+w,195) + tx(center,217,`العرض: ${input(m,0,b)}`,muted,14) +
    ln(x+w,y,230,y,line,1,'4 3') + ln(x+w,y+hh,230,y+hh,line,1,'4 3') +
    dim(230,y,230,y+hh) +
    tx(348,55,`الارتفاع: ${input(m,1,h)}`,muted,15) +
    tx(348,82,`مساحة المقطع: ${measure(area,'سم²')}`,ink,15) +
    tx(348,121,'المتقطع: المحور الأفقي',blue,14) +
    tx(348,151,'التظليل يبرز البعد عن المحور',teal,14) +
    tx(348,203,'عزم المساحة خاصية هندسية',muted,14),
    'نرسم جميع المقاطع بالمقياس البصري نفسه. سم⁴ ليست وحدة قوة أو عزم انحناء. منطقتا التظليل قرب الحافتين تُبرزان فكرة بُعد المساحة عن المحور ولا تمثّلان توزيع إجهاد أو حملًا على المقطع.',m,v);
}

function tensile({model:m,values:v}) {
  const [f,d]=v, r=1.62*d, reach=19+46*frac(m,0,f), area=Math.PI*d*d/4;
  return card('كيف تتوزع قوة الشد على المقطع الأصلي؟',
    tx(126,24,`قوة الشد: ${input(m,0,f)}`,blue,15) +
    tx(356,24,`القطر الأصلي: ${input(m,1,d)}`,ink,15) +
    arrow(131,85,131-reach,85,blue,3) + arrow(349,85,349+reach,85,blue,3) +
    rect(131,85-r,218,2*r,blue,blue,3,.18) + rect(131,85-r,218,2*r,'none',blue,3) +
    ln(125,85,355,85,muted,1.4,'5 4') +
    circ(159,174,r,teal,teal) + circ(159,174,r-1.5,paper,teal) +
    dim(159-r,174,159+r,174,teal) +
    tx(317,162,'مساحة المقطع الأصلي',ink,15) +
    tx(317,183,measure(area,'مم²'),teal,16) +
    tx(317,207,'نقسم القوة على مساحة الدائرة',muted,14),
    'السهمان المتعاكسان يبيّنان الشد المحوري. الدائرة تمثّل المقطع قبل الشد وسهم القياس يبيّن قطره. طول السهم يتغير مع القوة وحجم الدائرة يتغير مع القطر، ولا يصف الرسم انكماشها أو فشلها تحت الحمل.',m,v);
}

function hydro({model:m,values:v}) {
  const [h,b]=v, top=70, height=54+67*frac(m,0,h), end=top+height;
  const wall=149, gage=9.81*h, pWidth=71*h/m.vars[0][3];
  const w=52+115*frac(m,1,b), center=353,x=center-w/2;
  return card('ضغط عند نقطة، وقوة على وجه كامل',
    tx(112,24,`عمق القاع: ${input(m,0,h)}`,ink,15) + tx(354,24,`عرض اللوح: ${input(m,1,b)}`,ink,15) +
    tx(114,55,'مقطع جانبي: الضغط',muted,14) + tx(center,55,'رؤية أمامية: مساحة اللوح',muted,14) +
    rect(50,top,wall-50,height,blue,'none',0,.16) + ln(50,top,wall,top,blue,2) +
    ln(wall,top-3,wall,end+3,ink,4) +
    path(`M ${wall+5} ${top} V ${end} h ${pWidth} Z`,teal,1,teal,.17) +
    ln(wall+5,top,wall+5+pWidth,end,teal,1.7) +
    [.28,.54,.80].map(t=>arrow(wall-7-77*t*h/m.vars[0][3],top+height*t,wall-7,top+height*t,blue,2)).join('') +
    rect(x,top,w,height,blue,'none',2,.18) + rect(x,top,w,height,'none',ink,2) +
    ln(x,top,x+w,top,blue,2) +
    dim(x,top+height*.5,x+w,top+height*.5,blue) +
    tx(121,214,`ضغط القاع: ${measure(gage,'كيلوباسكال')}`,teal,13) +
    tx(center,214,`مساحة اللوح: ${measure(b*h,'م²')}`,ink,13),
    'المثلث يرسم زيادة الضغط مع العمق. غيّر العرض وحده: لن يتغير المثلث أو ضغط القاع، لكن الوجه الأمامي سيكبر فتزداد القوة المجمّعة. الرسم تخطيطي وغير مخصص للتصميم الهندسي.',m,v);
}

function leveling({model:m,values:v}) {
  const [bs,r]=v, datumY=130, scale=31, hi=100+bs, rl=m.calc(bs,r), signal=datumY-bs*scale, pointY=signal+r*scale;
  const staff=(x,foot,color)=>{
    const top=Math.max(41,foot-scale*3);
    const ticks=Array.from({length:16},(_,i)=>{
      const y=foot-i*scale/5;
      return y>=top?ln(x-5,y,x+(i%5===0?9:3),y,color,i%5===0?1.9:1):'';
    }).join('');
    return rect(x-5,top,10,foot-top,paper,color,1) + ticks + ln(x-15,foot,x+15,foot,ink,2.7);
  };
  return card('خط النظر ثابت في كل حالة مقارنة',
    tx(112,26,`المؤخرة BS: ${input(m,0,bs)}`,blue,15) +
    tx(368,26,`قراءة النقطة: ${input(m,1,r)}`,teal,15) +
    ln(83,datumY,409,datumY,line,1.5,'4 5') +
    ln(94,signal,386,signal,ink,1.9,'6 5') +
    rect(226,signal-9,28,15,ink,'none',4) +
    path(`M 240 ${signal+6} V ${signal+22} M 240 ${signal+21} L 219 ${signal+51} M 240 ${signal+21} L 261 ${signal+51}`,muted,1.8) +
    staff(116,datumY,blue) + staff(364,pointY,teal) +
    dim(94,signal,94,datumY,blue) + dim(386,signal,386,pointY,teal) +
    circ(116,signal,4,paper,blue) + circ(364,signal,4,paper,teal) +
    tx(116,157,'مرجع ثابت: 100 م',muted,14) +
    tx(238,209,`خط النظر HI: ${measure(hi,'م')}`,ink,14) +
    tx(381,217,rl<100-1e-9?'النقطة أخفض من المرجع':rl>100+1e-9?'النقطة أعلى من المرجع':'النقطة عند منسوب المرجع',teal,13),
    'الخط الداكن المتقطع هو خط النظر الأفقي، والخط الفاتح منسوب المرجع الثابت. عند زيادة قراءة النقطة دون تغيير المؤخرة، تبتعد قاعدتها إلى الأسفل بينما خط النظر لا يتحرك.',m,v);
}

function grade({model:m,values:v}) {
  const [h,l]=v, a=58,b=230+155*frac(m,1,l), y=113, by=y-h*7;
  const trend=h>0?'صعود':h<0?'هبوط':'طريق أفقي';
  const unitSlope=Math.abs(m.calc(h,l)), showDelta=h>0?'+'+input(m,0,h):input(m,0,h);
  const normalized=h===0?'لا فرق في المنسوب لكل 100 م':`${trend} ${measure(unitSlope,'م')} لكل 100 م أفقية`;
  const xMid=(a+b)/2,yMid=(y+by)/2;
  return card('اقرأ الميل من البداية إلى النهاية',
    tx(240,25,`فرق المنسوب: ${showDelta} · ${trend}`,teal,15) +
    ln(a,y,b+22,y,line,1.7,'5 4') +
    ln(a,y,b,by,blue,5) +
    circ(a,y,4.5,blue) + circ(b,by,4.5,blue) +
    arrow(xMid-12,yMid+(y-by)*12/(b-a)-11,xMid+12,yMid+(by-y)*12/(b-a)-11,blue,1.8) +
    tx(a,y-16,'البداية',ink,14) + tx(b,by+(h>=0?-13:17),'النهاية',ink,14) +
    (h!==0 ? ln(b+7,by,b+21,by,teal,1,'4 4')+arrow(b+21,y,b+21,by,teal,2) : '') +
    ln(a,y+6,a,194,line,1,'3 4') + ln(b,Math.max(y,by)+6,b,194,line,1,'3 4') +
    dim(a,190,b,190) + tx((a+b)/2,183,`أفقيًا: ${input(m,1,l)}`,muted,14) +
    tx(240,217,normalized,ink,15),
    'السهم على الطريق يوضح اتجاه القياس من البداية إلى النهاية. السهم الرأسي يمثل فرق المنسوب، والخط الأفقي المتقطع يبيّن أن المسافة المدخلة ليست طول الخط المائل. الرسم غير مرسوم على مقياس هندسي.',m,v);
}

function tape({model:m,values:v}) {
  const [l,d]=v, a=d*Math.PI/180, horizontal=m.calc(l,d), rise=l*Math.sin(a);
  const rawLength=142+165*frac(m,0,l), drawingLength=Math.min(rawLength,89/Math.max(Math.sin(a),1e-6));
  const x=64,y=148,x2=x+drawingLength*Math.cos(a),y2=y-drawingLength*Math.sin(a);
  const arc=29, xArc=x+arc*Math.cos(a), yArc=y-arc*Math.sin(a), corner=Math.min(9,(y-y2)*.55);
  const width=value=>280*value/m.vars[0][3];
  const comparison=(at,label,value,color)=>
    tx(61,at+12,label,ink,14) +
    rect(110,at,280,14,line,'none',5,.18) +
    rect(110,at,width(value),14,color,'none',5,.55) +
    tx(424,at+12,measure(value,'م'),ink,14);
  return card('من الشريط المائل إلى المسافة على المخطط',
    tx(240,24,`زاوية الميل من الأفقي: ${input(m,1,d)}`,ink,15) +
    tx(240,47,`فرق الارتفاع التقريبي: ${measure(rise,'م')}`,muted,14) +
    (d>0 ? ln(x,y,x2,y,teal,2.1,'5 4')+ln(x2,y,x2,y2,line,1.8,'5 4') : '') +
    ln(x,y,x2,y2,blue,5) + circ(x,y,4,blue) + circ(x2,y2,4,blue) +
    (d>0 ? path(`M ${x+arc} ${y} A ${arc} ${arc} 0 0 0 ${xArc} ${yArc}`,teal,1.9)
      + path(`M ${x2-corner} ${y} v -${corner} h ${corner}`,teal,1.35) : '') +
    comparison(174,'طول الشريط',l,blue) +
    comparison(199,'على المخطط',horizontal,teal),
    'الشريط المائل هو الوتر، والإسقاط الأفقي هو ضلع المثلث المجاور للقوس. المثلث يكبَّر تلقائيًا ليظهر بوضوح؛ أما الشريطان فلهما مقياس مشترك فتستطيع مقارنة الطولين مباشرة.',m,v);
}

function sieve({model:m,values:v}) {
  const [total,held]=v, pass=total-held, gaugeL=48, W=385, mToW=mass=>W*mass/m.vars[0][3];
  const split=gaugeL+mToW(held);
  const branch=(x,w,name,data,color)=>{
    return rect(x,124,w,54,color,'none',8,.13) + rect(x,124,w,54,'none',color,8) +
      tx(x+w/2,145,name,color,14) + tx(x+w/2,165,measure(data,'غ'),ink,16);
  };
  return card('احسب الكتلة ثم اقسمها على العينة كلها',
    tx(240,25,`العينة الجافة الكلية: ${input(m,0,total)}`,ink,15) +
    rect(gaugeL,44,W,30,line,'none',6,.18) +
    (held>0?rect(gaugeL,44,mToW(held),30,blue,'none',0,.53):'') +
    (pass>0?rect(split,44,mToW(pass),30,teal,'none',0,.53):'') +
    rect(gaugeL,44,mToW(total),30,'none',ink,0) +
    ln(gaugeL,86,gaugeL+mToW(total),86,muted,1.4) +
    ln(gaugeL,81,gaugeL,91,muted,1.5) + ln(gaugeL+mToW(total),81,gaugeL+mToW(total),91,muted,1.5) +
    tx(240,110,'هذا الطول هو كتلة العينة: المقام',muted,14) +
    branch(50,177,'محجوز متراكم',held,blue) + branch(253,177,'مارّ من المنخل',pass,teal) +
    tx(240,213,`النسبة المارة: ${measure(pass,'غ')} ÷ ${measure(total,'غ')} × 100`,ink,15),
    'الشريط يقسم العينة إلى كتلتين: المحجوز المتراكم (هذا المنخل وما فوقه)، والجزء المار. الشريطان الملونان لهما مقياس كتلة واحد. نسبة المرور تستخدم طول الجزء المار قياسًا إلى طول العينة كلها.',m,v);
}

function continuity({model:m,values:v}) {
  const [u,d]=v, middle=94, inlet=31, outlet=inlet*d/10, out=m.calc(u,d);
  const velMax=m.calc(m.vars[0][3],m.vars[1][2]), arrowLength=speed=>9+56*Math.sqrt(speed/velMax);
  const liters=(diameter,speed)=>1000*Math.PI*(diameter/100)**2/4*speed;
  const qIn=liters(10,u),qOut=liters(d,out), area=100*(d/10)**2;
  const band=(x,caption,value)=>rect(x,160,174,34,blue,'none',7,.10)+tx(x+87,181,`${caption}: ${measure(value,'لتر/ث')}`,ink,14);
  return card('مقطع أضيق، سرعة أعلى، والتصرّف محفوظ',
    tx(110,24,'قطر المدخل ثابت: 10 سم',muted,15) +
    tx(365,24,`قطر المخرج: ${input(m,1,d)}`,muted,15) +
    path(`M 55 ${middle-inlet} H 185 L 303 ${middle-outlet} H 429 V ${middle+outlet} H 303 L 185 ${middle+inlet} H 55 Z`,blue,1,blue,.16) +
    path(`M 55 ${middle-inlet} H 185 L 303 ${middle-outlet} H 429 M 55 ${middle+inlet} H 185 L 303 ${middle+outlet} H 429`,ink,2.6) +
    [-.55,0,.55].map(t=>arrow(82,middle+t*inlet,82+arrowLength(u),middle+t*inlet,blue,2)).join('') +
    [-.55,0,.55].map(t=>arrow(325,middle+t*outlet,325+arrowLength(out),middle+t*outlet,teal,2)).join('') +
    tx(111,146,`دخول: ${input(m,0,u)}`,blue,14) +
    tx(368,146,`خروج: ${measure(out,'م/ث')}`,teal,14) +
    band(42,'الداخل',qIn) + tx(240,182,'=',ink,18) + band(264,'الخارج',qOut) +
    tx(240,216,`مساحة المخرج: ${measure(area,'%')} من مساحة المدخل`,muted,14),
    'الأسهم تمثّل متوسط السرعة تمثيلًا تخطيطيًا وبالمقياس البصري نفسه. القراءتان باللتر في الثانية تمثّلان التصرّف، لا السرعة. تساويهما صحيح لكل حالة منفردة، ولا يعني ثبات التصرّف عند تغيير سرعة المدخل.',m,v);
}

function drySoil({model:m,values:v}) {
  const [wet,moisture]=v, dry=m.calc(...v), water=wet-dry;
  const x=47, maxWidth=386, scale=maxWidth/m.vars[0][3], soilW=dry*scale, waterW=water*scale;
  const waterLabel=waterW>=65?tx(x+soilW+waterW/2,115,'ماء',ink,15):'';
  return card('من أي جزء جاء وزن العينة؟',
    tx(240,23,`محتوى الماء: ${input(m,1,moisture)} من كتلة الحبيبات`,muted,15) +
    rect(x,41,14,14,teal,'none',3,.66) + tx(120,53,'كتلة الحبيبات',ink,14) +
    rect(x+161,41,14,14,blue,'none',3,.47) + tx(281,53,'كتلة الماء',ink,14) +
    tx(240,80,`القراءة الرطبة: ${input(m,0,wet)}`,ink,15) +
    rect(x,92,maxWidth,35,line,'none',5,.19) +
    rect(x,92,soilW,35,teal,'none',4,.55) +
    rect(x+soilW,92,waterW,35,blue,'none',3,.48) +
    ln(x+soilW,92,x+soilW,127,paper,2) +
    tx(x+soilW/2,115,'حبيبات',ink,15) + waterLabel +
    tx(240,152,`الماء وحده: ${measure(water,'كغ لكل م³')}`,blue,15) +
    rect(x,165,maxWidth,25,line,'none',4,.19) +
    rect(x,165,soilW,25,teal,'none',4,.55) +
    tx(240,213,'بعد استبعاد كتلة الماء: حبيبات فقط',muted,15),
    'عرض الشريط يمثّل الكتلة في متر مكعب من الحجم الكلي نفسه، لا المسامية أو انكماش التربة. الجزآن العلويان يجمعان إلى الكتلة الرطبة، والسفلي يحتفظ بكتلة الحبيبات وحدها.',m,v);
}

function seepage({model:m,values:v}) {
  const [head,length]=v, hRight=107, hLeft=hRight-14-58*frac(m,0,head);
  const yc=149,left=48,right=432, plug=102+107*frac(m,1,length), plugL=240-plug/2, plugR=240+plug/2;
  const q=m.calc(...v), maxQ=m.calc(m.vars[0][3],m.vars[1][2]), run=14+64*q/maxQ;
  const dots=Array.from({length:Math.floor((plug-12)/15)},(_,i)=>[0,1,2].map(j=>circ(plugL+12+15*i+(j%2)*3,136+j*12,2,teal)).join('')).join('');
  return card('قياس الجريان خلال عمود تربة',
    tx(240,21,`فرق الرأس: ${input(m,0,head)}`,blue,15) +
    rect(left,hLeft,58,174-hLeft,blue,'none',0,.2) +
    rect(right-58,hRight,58,174-hRight,blue,'none',0,.2) +
    path(`M ${left} 43 V 174 H 106 V ${yc+21} M 106 ${yc-21} V 43 M 374 43 V ${yc-21} M 374 ${yc+21} V 174 H ${right} V 43`,ink,2.5) +
    ln(left,hLeft,106,hLeft,blue,2) + ln(374,hRight,right,hRight,blue,2) +
    ln(107,hLeft,122,hLeft,muted,1,'3 3') + ln(107,hRight,122,hRight,muted,1,'3 3') +
    dim(122,hLeft,122,hRight,blue) +
    rect(106,yc-21,268,42,blue,'none',0,.19) +
    rect(plugL,yc-21,plug,42,teal,'none',0,.29) +
    ln(106,yc-21,374,yc-21,ink,2.5) + ln(106,yc+21,374,yc+21,ink,2.5) +
    ln(plugL,yc-21,plugL,yc+21,teal,1.5) + ln(plugR,yc-21,plugR,yc+21,teal,1.5) + dots +
    arrow(240-run/2,yc,240+run/2,yc,blue,2.8) +
    dim(plugL,184,plugR,184,muted) +
    tx(240,205,`طول التربة: ${input(m,1,length)} · الميل: ${measure(head/length,'')}`,ink,15),
    'الماء يجري من الرأس الأعلى إلى الأدنى. طول العينة في الرسم تخطيطي، والسهم يطول عندما يزيد التصريف. الرقم بجانب الطول هو الميل الهيدروليكي، وهو نسبة بلا وحدة: فرق الرأس مقسومًا على مسافة المرور.',m,v);
}

function roofRunoff({model:m,values:v}) {
  const [rain,area]=v, wet=frac(m,0,rain), footprint=Math.sqrt(area/m.vars[1][3]);
  const left=54, frontY=135, rise=23+25*footprint, width=94+146*footprint, right=left+width, back=34+33*footprint;
  const drops=4+Math.round(9*wet);
  const raindrops=Array.from({length:drops},(_,i)=>{
    const x=left+28+i*(width-7)/(drops-1), y=40+(i%3)*5;
    return ln(x,y,x-7,y+15+11*wet,blue,2);
  }).join('');
  const out=m.calc(...v), outlet=right+16;
  const w=2+5*Math.sqrt(out/m.calc(m.vars[0][3],m.vars[1][3])), run=17+33*Math.sqrt(out/m.calc(m.vars[0][3],m.vars[1][3]));
  return card('من سقوط المطر إلى مخرج الماء',
    tx(240,23,`شدة المطر: ${input(m,0,rain)}`,blue,15) + raindrops +
    path(`M ${left} ${frontY} L ${left+back} ${frontY-rise} H ${right+back} L ${right} ${frontY} Z`,ink,2,blue,.14) +
    path(`M ${left} ${frontY} H ${right} V 164 H ${left} Z M ${right} ${frontY} L ${right+back} ${frontY-rise} V ${164-rise} L ${right} 164 Z`,muted,2,paper) +
    path(`M ${left} ${frontY} L ${left+back} ${frontY-rise} H ${right+back} L ${right} ${frontY} Z`,ink,2) +
    arrow(left+width*.36,frontY-rise*.72,left+width*.30,frontY-3,blue,2) +
    arrow(left+width*.70,frontY-rise*.72,left+width*.64,frontY-3,blue,2) +
    path(`M ${left} ${frontY+3} H ${right+7} Q ${outlet} ${frontY+3} ${outlet} ${frontY+13} V 181 H ${outlet+14}`,teal,4) +
    arrow(outlet+16,181,outlet+16+run,181,blue,w) +
    tx(left+width/2,156,`مساحة السطح: ${input(m,1,area)}`,ink,14) +
    tx(240,211,'السهم الخارج يرمز إلى التصريف، لا سرعة كل قطرة',muted,14),
    'يتّسع شكل السطح مع المساحة، وتزيد خطوط المطر مع شدته. في النموذج يخرج 90% من المطر من المزراب عند الذروة. الرسم تخطيطي ولا يصف حجم المزراب اللازم.',m,v);
}

function earthwork({model:m,values:v}) {
  const [a,b]=v, average=(a+b)/2, x0=80,x1=400,baseY=158;
  const y=n=>baseY-95*n/m.vars[0][3];
  const ya=y(a), yb=y(b), ym=y(average), xm=(x0+x1)/2;
  return card('كيف يتراكم حجم الردم بين المقطعين؟',
    tx(240,23,'المساحة على طول الطريق',ink,16) +
    ln(x0,baseY,x0,50,muted,1.5) + ln(x0,baseY,x1,baseY,muted,1.5) +
    path(`M ${x0} ${baseY} V ${ya} L ${x1} ${yb} V ${baseY} Z`,blue,1,blue,.17) +
    ln(x0,ya,x1,yb,blue,3) +
    ln(x0,ym,x1,ym,teal,1.6,'6 5') +
    circ(x0,ya,4,blue) + circ(x1,yb,4,blue) + circ(xm,ym,4,teal) +
    tx(x0+12,45,`البداية: ${input(m,0,a)}`,ink,15) + tx(x1-12,45,`النهاية: ${input(m,1,b)}`,ink,15) +
    dim(x0,181,x1,181,muted) +
    tx(240,177,'20 م',muted,14) +
    tx(240,212,`الخط المتقطع: متوسط المساحة ${measure(average,'م²')}`,teal,15),
    'ارتفاع الخط في الرسم يمثل مساحة المقطع، وليس ارتفاع الردم نفسه. يفترض النموذج تغير المساحة على خط مستقيم؛ لذلك يعطي متوسط الطرفين مع المسافة حجم الردم التقديري.',m,v);
}

function soilPorosity({model:m,values:v}) {
  const [n,s]=v, air=m.calc(...v), pores=n*10, water=pores-air, solid=1000-pores;
  const x=46,width=388, y=99,h=42;
  const xp=vol=>x+width*vol/1000, seam=xp(solid), waterEnd=xp(solid+water), end=xp(1000);
  const segment=(start,volume,color,word)=>{
    if(volume<=0) return '';
    const w=width*volume/1000;
    return rect(start,y,w,h,color,'none',0,.5) + (w>=65?tx(start+w/2,y+27,word,ink,15):'');
  };
  const legend=(cx,color,title,volume)=>
    rect(cx-53,178,15,15,color,'none',3,.58) +
    tx(cx+9,190,title,ink,15) + tx(cx,211,measure(volume,'لتر'),muted,15);
  return card('قسّم حجم العينة بين الحبيبات والماء والهواء',
    tx(240,23,`مسامية ${input(m,0,n)} · تشبّع ${input(m,1,s)}`,ink,15) +
    tx(240,48,'طول الشريط يمثّل 1000 لتر من الحجم الكلي',muted,14) +
    path(`M ${seam} 90 V 77 H ${end} V 90`,muted,1.6) +
    tx((seam+end)/2,72,'الفراغات',muted,14) +
    segment(x,solid,line,'حبيبات') + segment(seam,water,blue,'ماء') +
    segment(waterEnd,air,teal,'هواء') +
    rect(x,y,width,h,'none',ink,0,1) +
    tx(240,163,`إجمالي الفراغات: ${measure(pores,'لتر')}`,muted,14) +
    legend(109,line,'حبيبات',solid) + legend(240,blue,'ماء',water) + legend(371,teal,'هواء',air),
    'الشريط تمثيل لحصص الحجم، لا لمواضع الماء والحبيبات. المسامية تحدد طول قوس الفراغات؛ والتشبّع يبدّل حصتي الماء والهواء داخل القوس من دون أن يغيّر طوله.',m,v);
}

function darcyFriction({model:m,values:v}) {
  const [length,speed]=v, loss=m.calc(...v);
  const sourceX=55, endX=255+128*frac(m,0,length), pipeY=153;
  const startY=68, maxLoss=m.calc(m.vars[0][3],m.vars[1][3]);
  const finishY=startY+65*loss/maxLoss;
  const flow=12+49*frac(m,1,speed);
  const piezo=(px,y)=>{
    return path(`M ${px-8} 47 V ${pipeY} M ${px+8} 47 V ${pipeY}`,ink,1.9) +
      rect(px-7,y,14,pipeY-y,blue,'none',0,.32) + ln(px-7,y,px+7,y,blue,2.5);
  };
  return card('فرق قراءة عمودي قياس على أنبوب أفقي',
    tx(240,23,`سرعة الماء: ${input(m,1,speed)}`,blue,15) +
    tx(sourceX+11,41,'مدخل',ink,14) + tx(endX,41,'مخرج',ink,14) +
    rect(sourceX-20,pipeY,endX-sourceX+43,25,blue,'none',0,.16) +
    ln(sourceX-20,pipeY,sourceX-8,pipeY,ink,2.5) +
    ln(sourceX+8,pipeY,endX-8,pipeY,ink,2.5) + ln(endX+8,pipeY,endX+23,pipeY,ink,2.5) +
    ln(sourceX-20,pipeY+25,endX+23,pipeY+25,ink,2.5) +
    piezo(sourceX,startY) + piezo(endX,finishY) +
    ln(sourceX+8,startY,endX-8,finishY,teal,2.2,'5 4') +
    (finishY-startY>6 ? dim(endX+22,startY,endX+22,finishY,teal) : '') +
    ln(endX+9,finishY,endX+25,finishY,teal,1,'3 3') +
    ln(endX+9,startY,endX+25,startY,teal,1,'3 3') +
    arrow((sourceX+endX-flow)/2,pipeY+12,(sourceX+endX+flow)/2,pipeY+12,blue,2.6) +
    dim(sourceX,195,endX,195,muted) +
    tx((sourceX+endX)/2,216,`طول الأنبوب: ${input(m,0,length)}`,muted,15),
    'الأنبوبتان تقيسان ارتفاع عمود الماء عند المدخل والمخرج. الفرق الرأسي يمثّل فاقد الرأس. الرسم تخطيطي ومضخّم رأسيًا؛ طول السهم يرمز للسرعة ولا يوجد تسريب.',m,v);
}

function trapezoidArea({model:m,values:v}) {
  const [w1,w2]=v, average=(w1+w2)/2, x1=81,x2=399,mid=(x1+x2)/2,y=112;
  const half=w=>2.45*w;
  const a=half(w1), b=half(w2), c=half(average);
  const outline=`M ${x1} ${y-a} L ${x2} ${y-b} V ${y+b} L ${x1} ${y+a} Z`;
  return card('مسقط أفقي للشريط المقاس',
    tx(96,25,`البداية: ${input(m,0,w1)}`,ink,15) +
    tx(384,25,`النهاية: ${input(m,1,w2)}`,ink,15) +
    tx(240,46,'المتقطع: مستطيل بالعرض المتوسط',teal,14) +
    path(outline,blue,2.4,blue,.16) + path(outline,blue,2.3) +
    ln(x1,y-c,x2,y-c,teal,1.7,'6 4') + ln(x1,y+c,x2,y+c,teal,1.7,'6 4') +
    ln(x1,y-c,x1,y+c,teal,1.7,'6 4') + ln(x2,y-c,x2,y+c,teal,1.7,'6 4') +
    ln(x1-9,y-a,x1,y-a,muted,1) + ln(x1-9,y+a,x1,y+a,muted,1) +
    ln(x2,y-b,x2+9,y-b,muted,1) + ln(x2,y+b,x2+9,y+b,muted,1) +
    dim(x1-9,y-a,x1-9,y+a,muted) + dim(x2+9,y-b,x2+9,y+b,muted) +
    dim(mid,y-c,mid,y+c,teal) +
    ln(x1,y+a+5,x1,188,line,1,'4 3') + ln(x2,y+b+5,x2,188,line,1,'4 3') +
    dim(x1,188,x2,188,muted) + tx(240,182,'40 م',muted,13) +
    tx(240,213,`العرض المتوسط بين الطرفين: ${measure(average,'م')}`,ink,15),
    'يظهر شريط الأرض النموذجي بالخط الأزرق، والمستطيل المكافئ في المساحة بالخط المتقطع. اختلاف العرضين يغيّر شكل الشريط؛ مساحة المستطيل تبقى مساوية له إذا كان عرض المستطيل هو المتوسط. الرسم تخطيطي.',m,v);
}

function weightedEstimate({model:m,values:v}) {
  const [n,mean]=v, result=m.calc(n,mean), total=20+n, share=20/total;
  const left=55, right=425, split=left+(right-left)*share;
  const axis=(value)=>140+(426-140)*(value-10)/60;
  const plotTick=(value)=>ln(axis(value),98,axis(value),195,line,1,'4 4') + tx(axis(value),211,measure(value,''),muted,12);
  const plot=(label,value,y,color)=>
    tx(77,y+5,`${label}: ${measure(value,'')}`,ink,14) +
    ln(axis(10),y,axis(70),y,line,1.5) +
    circ(axis(value),y,6,color,paper);
  return card('وزن كل فريق وموقع المتوسط',
    tx(240,22,`عدد القراءات: ${measure(total,'قراءة')}`,ink,15) +
    rect(left,32,split-left,28,blue,'none',0,.49) +
    rect(split,32,right-split,28,teal,'none',0,.50) +
    rect(left,32,right-left,28,'none',ink,0) +
    ln(split,32,split,60,ink,1.2) +
    tx(146,80,'الأول: 20 قراءة',blue,14) + tx(335,80,`الثاني: ${measure(n,'قراءة')}`,teal,14) +
    [10,20,30,40,50,60,70].map(plotTick).join('') +
    plot('الأول',30,108,blue) +
    plot('الثاني',mean,143,teal) +
    plot('المجمّع',result,178,ink),
    'الشريط يبيّن حصة كل فريق من عدد القراءات. موضع المتوسط المجمّع يقترب من علامة الفريق صاحب الحصة الأكبر، إلا إذا تطابق المتوسطان أصلًا. الرسم لا يعرض توزيع القراءات داخل الفريقين.',m,v);
}

function thermalExpansion({model:m,values:v}) {
  const [length,heat]=v, change=m.calc(...v);
  const start=49, end=start+102+204*frac(m,0,length);
  const max=m.calc(m.vars[0][3],m.vars[1][3]), extra=65*change/max, hotEnd=end+extra;
  const delta=change===0
    ? tx(240,204,'لا تغيّر في الطول عند ثبات درجة الحرارة',muted,14)
    : dim(end,176,hotEnd,176,teal) + tx(240,204,'الجزء المضاف مكبَّر في الرسم لتراه',muted,14);
  return card('قبل التسخين وبعده عند المرجع نفسه',
    tx(240,24,`الطول الأصلي: ${input(m,0,length)} · ارتفاع الحرارة: ${input(m,1,heat)}`,ink,15) +
    ln(start,61,start,155,line,1.5,'5 4') +
    tx(123,67,'قبل التسخين',ink,15) +
    rect(start,77,end-start,17,blue,'none',7,.55) +
    circ(end,85,4,blue) +
    ln(end,85,end,181,muted,1.6,'4 4') +
    tx(123,122,'بعد التسخين',ink,15) +
    rect(start,133,end-start,17,teal,'none',7,.52) +
    (change>0?rect(end,133,extra,17,teal,'none',2,.94):'') +
    circ(hotEnd,141,4,teal) +
    (change>0?ln(hotEnd,141,hotEnd,181,teal,1.6,'4 4'):'') +
    delta,
    'نحاذي الطرف الأيسر على خط مرجعي للمقارنة فقط؛ ليس مثبتًا بمشبك. موضع الطرف الآخر يبيّن الزيادة الحرة. الاستطالة مكبّرة على نحو مختلف عن الطول الأصلي، فلا تقسها من الرسم.',m,v);
}

function reynoldsPipe({model:m,values:v}) {
  const [u,d]=v, re=m.calc(...v);
  const y=94,h=16+43*frac(m,1,d), left=56,right=428, run=25+53*frac(m,0,u);
  const regime=re<2300?'جريان صفائحي مرجّح':re>4000?'جريان مضطرب مرجّح':'مجال انتقالي تقريبي';
  const c=re<2300?teal:re>4000?blue:muted;
  const minimum=m.calc(m.vars[0][2],m.vars[1][2]), maximum=m.calc(m.vars[0][3],m.vars[1][3]), axisL=70,axisR=410;
  const scale=value=>axisL+(axisR-axisL)*Math.log(value/minimum)/Math.log(maximum/minimum);
  const a=scale(2300), b=scale(4000), pointer=scale(re);
  const stream=[-.52,0,.52].map(r=>{
    const yy=y+r*h;
    const wiggle=re<2300?0:re<=4000?h*.16:h*.32;
    return path(`M ${left+12} ${yy} C 143 ${yy-wiggle} 161 ${yy+wiggle} 222 ${yy} S 305 ${yy-wiggle} 365 ${yy}`,c,1.6,'none',.8);
  }).join('');
  return card('قطر الأنبوب وسرعة الماء ورقم رينولدز',
    tx(116,24,`السرعة: ${input(m,0,u)}`,ink,15) +
    tx(370,24,`القطر: ${input(m,1,d)}`,ink,15) +
    rect(left,y-h,right-left,2*h,blue,'none',4,.13) +
    ln(left,y-h,right,y-h,ink,2.4) + ln(left,y+h,right,y+h,ink,2.4) +
    stream +
    arrow(79,y-6,79+run,y-6,blue,2.8) + dim(411,y-h,411,y+h,muted) +
    tx(240,170,regime,c,14) +
    ln(axisL,187,a,187,teal,5) + ln(a,187,b,187,muted,5) + ln(b,187,axisR,187,blue,5) +
    ln(a,184,a,194,ink,1.6) + ln(b,184,b,194,ink,1.6) + circ(pointer,187,6,ink,paper) +
    tx(a-8,210,'2300',muted,13) + tx(b+8,210,'4000',muted,13),
    'عرض الأنبوب وسهم السرعة تمثيلان تخطيطيان للمدخلين. الخطوط توحي بالأنماط ولا تحاكي حركة الماء الفعلية. مقياس رقم رينولدز لوغاريتمي والعتبتان تقريبيتان لجريان أنبوب دائري.',m,v);
}

function nominalStrain({model:m,values:v}) {
  const [extension,original]=v, start=85,end=start+83+201*frac(m,1,original);
  const extra=64*frac(m,0,extension), changed=end+extra;
  const specimen=(y,finish,color)=>
    rect(start-24,y-12,finish-start+48,24,line,'none',8,.28) +
    rect(start,y-12,finish-start,24,color,'none',2,.4) +
    ln(start,y-19,start,y+18,color,2.8) + ln(finish,y-19,finish,y+18,color,2.8);
  const lengthNote=extension===0?'علامتا القياس على المسافة الأصلية':`طول القياس بعد الشد: ${measure(original+extension,'مم')}`;
  return card('الطول المقاس هو بين العلامتين فقط',
    tx(125,24,`الطول الأصلي: ${input(m,1,original)}`,blue,15) +
    tx(359,24,`الاستطالة: ${input(m,0,extension)}`,teal,15) +
    tx(240,53,'قبل الشد',ink,14) +
    specimen(78,end,blue) +
    dim(start,104,end,104,blue) +
    ln(end,96,end,181,muted,1.5,'4 3') +
    tx(240,126,'بعد الشد',ink,14) +
    specimen(153,changed,teal) +
    (extension>0?rect(end,141,extra,24,teal,'none',2,.7)+
      ln(changed,170,changed,188,teal,1.5,'4 3')+dim(end,182,changed,182,teal):'') +
    tx(240,210,lengthNote,ink,15),
    'العلامتان تحدان منطقة القياس الفعلية، والجزء الملوّن الزائد يرمز إلى الاستطالة المكبَّرة، لا إلى بدء تغيّر شكل المقطع. الانفعال يقارن هذه الزيادة بطول المنطقة الأصلية.',m,v);
}

function azimuthEast({model:m,values:v}) {
  const [length,angle]=v, a=angle*Math.PI/180;
  const x=240,y=121, r=length*.78, endX=x+r*Math.sin(a), endY=y-r*Math.cos(a);
  const e=m.calc(...v), north=length*Math.cos(a), hasEast=Math.abs(e)>1e-8, arc=24;
  const cx=x+arc*Math.sin(a), cy=y-arc*Math.cos(a), projectionY=Math.abs(y-endY)<3?y+11:y;
  const eastText=hasEast?(`${measure(Math.abs(e),'م')} ${e>0?'شرقًا':'غربًا'} من نقطة البداية`):'لا انتقال شرقًا أو غربًا';
  const cardinal=(n)=>Math.abs(n)<1e-8?'لا انتقال شمالًا أو جنوبًا':`${measure(Math.abs(n),'م')} ${n>0?'شمالًا':'جنوبًا'}`;
  return card('إسقاط المسار على محور الشرق والغرب',
    tx(240,22,`المسار: ${input(m,0,length)} · السمت: ${input(m,1,angle)}`,ink,15) +
    ln(x,36,x,204,line,1.6) + ln(104,y,376,y,line,1.6) +
    tx(208,42,'شمال',muted,14) + tx(272,202,'جنوب',muted,14) +
    tx(403,y+5,'شرق (+)',muted,14) + tx(74,y+5,'غرب (−)',muted,14) +
    (angle>0?path(`M ${x} ${y-arc} A ${arc} ${arc} 0 ${angle>180?1:0} 1 ${cx} ${cy}`,muted,1.75,'none',.86):'') +
    (hasEast?ln(endX,endY,endX,projectionY,teal,1.7,'4 4')+arrow(x,projectionY,endX,projectionY,teal,2.6)+circ(endX,projectionY,4,teal,paper):'') +
    arrow(x,y,endX,endY,blue,3) + circ(x,y,4.5,ink,paper) + circ(endX,endY,4,blue,paper) +
    tx(107,211,cardinal(north),muted,13) + tx(362,211,eastText,teal,13),
    'قوس السمت يبدأ من أعلى المخطط (الشمال) ويدور مع عقارب الساعة. نسقط رأس المسار الأزرق عموديًا على المحور الأفقي لقراءة المركبة الشرقية، ويُزاح سهمها الأخضر قليلًا إذا تطابق مع المسار حتى يبقى واضحًا. المحوران لهما المقياس نفسه.',m,v);
}

function torsionRod({model:m,values:v}) {
  const [t,d]=v, theta=m.calc(t,d), h=13+22*frac(m,1,d);
  const left=63,right=249, cy=110,cx=365,r=30+25*frac(m,1,d);
  const marked=1.38*Math.atan(theta/1.3), rx=cx+(r-5)*Math.sin(marked), ry=cy-(r-5)*Math.cos(marked);
  const arcR=r*.54, ax=cx+arcR*Math.sin(marked),ay=cy-arcR*Math.cos(marked);
  const fixed=Array.from({length:8},(_,j)=>ln(left-22,72+j*11,left-5,63+j*11,j%2?line:muted,1.2)).join('');
  return card('قراءة الالتواء من دوران علامة الطرف',
    tx(122,24,`عزم الليّ: ${input(m,0,t)}`,ink,15) +
    tx(361,24,`القطر: ${input(m,1,d)}`,ink,15) +
    rect(left,cy-h,right-left,2*h,blue,'none',2,.26) +
    ln(left,cy-h,right,cy-h,blue,2) + ln(left,cy+h,right,cy+h,blue,2) +
    `<ellipse cx="${right}" cy="${cy}" rx="${h*.24}" ry="${h}" fill="${paper}" stroke="${blue}" stroke-width="2"/>` +
    ln(left,cy-h*.72,right,cy-h*.72*Math.cos(marked),teal,2,'5 4') +
    ln(left,58,left,160,ink,3) + fixed +
    tx(79,174,'الطرف المثبّت',muted,14) + tx(225,174,'الطرف الحر',muted,14) +
    circ(cx,cy,r,paper,blue) +
    ln(cx,cy,cx,cy-r+5,muted,2,'5 4') +
    path(`M ${cx} ${cy-arcR} A ${arcR} ${arcR} 0 0 1 ${ax} ${ay}`,teal,2) +
    ln(cx,cy,rx,ry,teal,3) + circ(rx,ry,4,teal) + circ(cx,cy,3,ink) +
    tx(164,207,'طول القضيب ثابت: 0.50 م',muted,14) +
    tx(364,197,'رؤية مقطع الطرف الحر',ink,14) +
    tx(364,215,'دوران العلامة مكبَّر',teal,13),
    'الخط المتقطع في المقطع يبيّن وضع العلامة قبل الليّ، والأخضر موضعها بعده. الرسم يضخّم الدوران لتسهيل رؤيته ولا يعطي مقياسًا يُقاس منه؛ قراءة الزاوية العددية هي نتيجة النموذج.',m,v);
}

function idealBuckling({model:m,values:v}) {
  const [length,moment]=v, P=m.calc(...v), lengthRange=frac(m,0,length);
  const bottom=199, height=74+71*lengthRange, top=bottom-height, x=123;
  const maxP=m.calc(m.vars[0][2],m.vars[1][3]);
  const bar=(y,label,part,value,color)=>
    tx(335,y,label,ink,14) + rect(267,y+10,156,11,line,'none',4,.20) +
    rect(267,y+10,156*part,11,color,'none',4,.56) + tx(335,y+40,value,muted,14);
  return card('عمود مثالي ونمط انبعاج جانبي تخطيطي',
    tx(114,24,`الطول: ${input(m,0,length)}`,ink,15) +
    tx(352,24,`عزم المساحة: ${input(m,1,moment)}`,ink,15) +
    ln(x,top,x,bottom,blue,4) +
    path(`M ${x} ${top} C ${x+54} ${top+height*.29} ${x+54} ${top+height*.71} ${x} ${bottom}`,teal,2.2,'none',.83) +
    circ(x,top,4.5,paper,ink) + circ(x,bottom,4.5,paper,ink) +
    arrow(x,top-22,x,top-7,ink,2.1) +
    dim(72,top,72,bottom,muted) + ln(75,top,110,top,line,1,'4 4') +
    ln(75,bottom,110,bottom,line,1,'4 4') +
    tx(128,219,'المؤشر الجانبي شكل افتراضي',teal,13) +
    bar(74,'عزم المساحة الثاني',moment/m.vars[1][3],input(m,1,moment),teal) +
    bar(141,'الحمل النظري مقارنة بأعلى قيمة في النشاط',P/maxP,measure(P,'كيلونيوتن'),blue) +
    tx(335,218,'اتجاه الضغط محوري، والانبعاج جانبي',muted,13),
    'الخط المستقيم هو محور العمود، والمنحنى يرسم شكلًا ممكنًا للانبعاج المرن فقط، لا مقدار الانحراف. تغيّر الطول وعزم المساحة يغيران الحمل النظري. النموذج يقتصر على المثال الدراسي ولا يحكم على الأمان الحقيقي.',m,v);
}

function beamShear({model:m,values:v}) {
  const [p,a]=v, left=m.calc(p,a), right=-(p-left);
  const xL=75,xR=405, load=xL+(xR-xL)*a/6, top=81, zero=165;
  const yp=zero-left*.95, yn=zero-right*.95;
  const signed=n=>n>0?'+'+measure(n,'كيلونيوتن'):measure(n,'كيلونيوتن');
  return card('قصٌ ثابت بين القوى وقفزة عند الحمل',
    tx(119,24,`الحمل: ${input(m,0,p)}`,blue,15) +
    tx(352,24,`بعده عن A: ${input(m,1,a)}`,ink,15) +
    ln(xL,top,xR,top,ink,6) + base(xL,top+4) + base(xR,top+4) +
    tx(xL,124,'A',muted,14) + tx(xR,124,'B',muted,14) +
    arrow(load,47,load,top-5,blue,2.9) +
    arrow(xL-18,109,xL-18,109-(16+22*(left/p)),teal,2.5) +
    arrow(xR+18,109,xR+18,109-(16+22*(-right/p)),teal,2.5) +
    ln(xL,zero,xR,zero,line,1.6,'5 4') + tx(56,zero+5,'0',muted,14) +
    rect(xL,yp,load-xL,zero-yp,teal,'none',0,.20) +
    rect(load,zero,xR-load,yn-zero,blue,'none',0,.17) +
    ln(load,top+6,load,yp,muted,1.1,'4 4') +
    path(`M ${xL} ${zero} V ${yp} H ${load}`,teal,2.8) +
    ln(load,yp,load,yn,ink,2.1) + path(`M ${load} ${yn} H ${xR} V ${zero}`,blue,2.8) +
    tx(124,216,`قبل الحمل: ${signed(left)}`,teal,13) +
    tx(355,216,`بعد الحمل: ${signed(right)}`,blue,13),
    'القص الموجب فوق خط الصفر والسالب تحته. عند الحمل يهبط المخطط فجأة بقيمة القوة نفسها: نأخذ القراءة من جانبي الحمل، لا من داخل خط القفزة. النتيجة الرئيسية هي قص المقطع قبل الحمل قرب A.',m,v);
}

function fluidGauge({model:m,values:v}) {
  const [rho,h]=v, left=147,right=333, center=240, middle=102, sep=h*1.25;
  const low=middle+sep, high=middle-sep, tone=.34+.43*frac(m,0,rho);
  const tube=(a,b)=>`M ${left} ${a} V 159 Q ${left} 189 179 189 H 301 Q ${right} 189 ${right} 159 V ${b}`;
  const pipe=tube(46,46).replace(`M ${left} 46`,`M 89 46 H ${left}`),fill=tube(low,high);
  const wall=(d,c,w,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="round" opacity="${o}"/>`;
  return card('فرق المنسوب والكثافة في أنبوب U',
    tx(127,24,'اليسار: جهة الخزان',ink,14) + tx(354,24,'اليمين: مفتوح للجو',ink,14) +
    wall(pipe,ink,27) + wall(pipe,paper,20) +
    rect(55,32,37,28,blue,ink,5,.53) +
    wall(fill,blue,15,tone) +
    ln(left-7,low,left+7,low,teal,2.1) + ln(right-7,high,right+7,high,teal,2.1) +
    ln(left+18,low,center,low,line,1.5,'4 4') + ln(center,high,right-18,high,line,1.5,'4 4') +
    (h>0?dim(center,high,center,low,teal):circ(center,middle,3.5,teal)) +
    tx(center+32,middle-7,`${measure(h,'سم')}`,teal,14) +
    tx(118,217,`الكثافة: ${input(m,0,rho)}`,ink,14) +
    tx(361,217,`الفرق الرأسي: ${measure(h/100,'م')}`,muted,14),
    'يتبدّل فرق السطحين مع مدخل الارتفاع، وتغمق درجة لون السائل لتمييز الكثافة دون تغيير المنسوب. في الرسم الطرف الأيسر ضغطه أعلى إذا كان سطحه أخفض. القراءة مقدار الفرق وليست الضغط المطلق.',m,v);
}

export default {
  'eng-midspan-moment': midspan,
  'eng-beam-section': section,
  'eng-tensile-section': tensile,
  'eng-hydrostatic-wall': hydro,
  'eng-leveling-hi': leveling,
  'eng-road-grade': grade,
  'eng-tape-slope': tape,
  'eng-sieve-pass': sieve,
  'eng-continuity-pipe': continuity,
  'eng-soil-dry-density': drySoil,
  'eng-permeability': seepage,
  'eng-roof-runoff': roofRunoff,
  'eng-earthwork-section': earthwork,
  'eng-soil-porosity': soilPorosity,
  'eng-darcy-head': darcyFriction,
  'eng-trapezoid-area': trapezoidArea,
  'eng-weighted-estimate': weightedEstimate,
  'eng-thermal-expansion': thermalExpansion,
  'eng-reynolds': reynoldsPipe,
  'eng-nominal-strain': nominalStrain,
  'eng-azimuth-east': azimuthEast,
  'eng-torsion': torsionRod,
  'eng-beam-shear': beamShear,
  'eng-fluid-gauge': fluidGauge,
  'eng-column-ideal-buckling': idealBuckling,
};
