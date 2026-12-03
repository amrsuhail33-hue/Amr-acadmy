// SVG fragments for domain-specific physics scenes. Numeric labels are separate from
// Arabic runs so mixed-script text follows each run's reading direction.
const C = {
  ink: 'var(--lab-scene-ink, #132746)',
  muted: 'var(--lab-scene-muted, #475978)',
  blue: 'var(--lab-scene-blue, #2563eb)',
  teal: 'var(--lab-scene-teal, #0d9488)',
  line: 'var(--lab-scene-line, #cbd5e1)',
  paper: 'var(--lab-scene-paper, #f8fafc)'
};
const n = new Intl.NumberFormat('ar-u-nu-latn', { maximumFractionDigits: 2 });
const num = v => n.format(Math.abs(v) < 1e-8 ? 0 : v);
const r = (v, steps = 100) => Math.round(steps * v) / steps;
const rad = degrees => Math.PI * degrees / 180;
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
const ar = (x, y, content, color = C.ink, size = 15, anchor = 'middle') =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}" direction="rtl" unicode-bidi="embed">${content}</text>`;
const ltr = (x, y, content, color = C.ink, size = 16, anchor = 'middle') =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}" direction="ltr" unicode-bidi="embed" font-weight="700">${content}</text>`;
const line = (x1,y1,x2,y2,color=C.line,w=2,dash='') =>
  `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const rect = (x,y,w,h,color, stroke='none', rx=0, opacity=1) =>
  `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${rx}" fill="${color}" stroke="${stroke}" opacity="${opacity}"/>`;
const disk = (x,y,radius,color,stroke='none') =>
  `<circle cx="${r(x)}" cy="${r(y)}" r="${r(radius)}" fill="${color}" stroke="${stroke}"/>`;
const path = (d,color, w=2, fill='none') =>
  `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round"/>`;
const angleFromVertical = (cx, cy, radius, a0, a1) => {
  const pt = a => [r(cx + radius * Math.sin(rad(a))), r(cy - radius * Math.cos(rad(a)))];
  return `M ${pt(a0).join(' ')} A ${radius} ${radius} 0 0 ${a1 > a0 ? 1 : 0} ${pt(a1).join(' ')}`;
};
function arrow(x1,y1,x2,y2,c=C.blue,w=3) {
  const angle = Math.atan2(y2-y1,x2-x1);
  const tip = Math.min(9, Math.hypot(x2-x1,y2-y1)*0.35);
  return line(x1,y1,x2,y2,c,w) + path(
    `M ${r(x2-tip*Math.cos(angle+0.5))} ${r(y2-tip*Math.sin(angle+0.5))} L ${r(x2)} ${r(y2)} L ${r(x2-tip*Math.cos(angle-0.5))} ${r(y2-tip*Math.sin(angle-0.5))}`,c,w);
}
function poly(samples, color=C.blue, w=3) {
  return path(samples.map(([x,y],i)=>`${i?'L':'M'}${r(x)} ${r(y)}`).join(' '),color,w);
}
function cart(x,y,w=68,color=C.blue) {
  return rect(x-w/2,y-8,w,16,color,'none',4) + disk(x-w*.33,y+11,6,C.ink) + disk(x+w*.33,y+11,6,C.ink);
}
function car(x,y) {
  return path(`M ${x-40} ${y} L ${x-35} ${y-14} L ${x-22} ${y-17} L ${x-13} ${y-29} H ${x+17} L ${x+28} ${y-16} L ${x+41} ${y-12} V ${y} Z`,C.ink,2,C.blue) +
    path(`M ${x-16} ${y-17} L ${x-9} ${y-25} H ${x+13} L ${x+21} ${y-17} Z`,C.paper,1,C.paper) + disk(x-26,y+1,8,C.ink)+disk(x+28,y+1,8,C.ink)+disk(x-26,y+1,3,C.paper)+disk(x+28,y+1,3,C.paper);
}
function zigzag(x1,y,x2,color=C.ink) {
  const pts = [[x1,y]];
  for (let i=1;i<=9;i++) pts.push([x1+(x2-x1)*i/10,y+(i%2 ? -7 : 7)]);
  pts.push([x2,y]);
  return poly(pts,color,2);
}

function pascal({model, values:[force,ratio]}) {
  const output=model.calc(force,ratio);
  const areaSmall=20, inputCM=4, travel=inputCM/ratio, work=force*inputCM/100;
  const pressureKPa=force/(areaSmall/10000)/1000;
  const widthB=21*Math.sqrt(ratio);
  const a=113,b=350;
  return {
    title:'مكبسا باسكال: تكبير القوة لا يعني تكبير الشغل',
    svg: ar(a,24,'قوة المكبس الصغير',C.muted,14)+ltr(a,45,`F₁ = ${num(force)} N`,C.teal,16)+
      ar(b,24,'قوة المكبس الكبير',C.muted,14)+ltr(b,45,`F₂ = ${num(output)} N`,C.blue,16)+
      path(`M ${a} 101 V 160 H ${b} V 101`,C.blue,15)+
      rect(a-10.5,105,21,57,C.blue,C.ink,2,.8)+rect(b-widthB/2,105,widthB,57,C.blue,C.ink,2,.8)+
      rect(a-12.5,99,25,8,C.ink,'none',2)+rect(b-widthB/2-2,99,widthB+4,8,C.ink,'none',2)+
      arrow(a,75,a,96,C.teal,3)+arrow(b,96,b,72,C.blue,3)+
      ar(229,113,'زيادة الضغط نفسها',C.muted,13)+ltr(229,136,`${num(pressureKPa)} kPa`,C.ink,14)+
      ar(a,185,'مشوار المكبس الصغير',C.muted,13)+ltr(a,205,`${num(inputCM)} cm`,C.teal,15)+
      ar(b,185,'مشوار المكبس الكبير',C.muted,13)+ltr(b,205,`${num(travel)} cm`,C.blue,15)+
      ar(186,238,'الشغل الداخل = الشغل الخارج',C.muted,13)+ltr(365,240,`${num(work)} J`,C.ink,16),
    caption:`نسبة المساحتين ${num(ratio)}. عرضا المكبسين يمثّلان قطرين فتتبع الأقطار الجذر التربيعي لنسبة المساحتين. يزيح دخول المكبس 4 سم حجم السائل نفسه الذي يستقبله مكبس الخرج. الشغل الداخل والخارج كلاهما ${num(work)} جول في النموذج المثالي.`
  };
}

function newton({model, values:[f,m]}) {
  const a=model.calc(f,m), time=.5, speed=a*time, distance=.5*a*time*time;
  const x=d=>58+d*91;
  const ticks=Array.from({length:5},(_,i)=>line(x(i),179,x(i),185,C.muted,1)+ltr(x(i),200,`${i} m`,C.muted,11)).join('');
  const markers=[0,.25,.5,.75].map(t=>disk(x(distance*t*t),171,2.5,C.teal)).join('');
  const speedX=t=>324+t*220, speedY=v=>108-v*4;
  const cartX=x(distance), bodyWidth=35+m*2.3;
  return {
    title:'عربة نيوتن: الحركة خلال نصف ثانية',
    svg: ar(98,30,'القوة المحصّلة',C.muted,14)+ltr(98,52,`F = ${num(f)} N`,C.teal,14)+
      ar(215,30,'كتلة العربة والحمولة',C.muted,14)+ltr(215,52,`m = ${num(m)} kg`,C.ink,14)+
      ar(120,91,'تبدأ العربة من السكون',C.muted,13)+
      ar(378,18,'تغيّر السرعة مع الزمن',C.muted,14)+
      line(speedX(0),speedY(15),speedX(0),speedY(0),C.ink,1.2)+line(speedX(0),speedY(0),speedX(.5),speedY(0),C.ink,1.2)+
      line(speedX(0),speedY(15),speedX(.5),speedY(15),C.line,1,'4 4')+
      ltr(319,speedY(15)+4,'15 m/s',C.muted,10,'end')+ltr(319,speedY(0)+4,'0',C.muted,10,'end')+
      ltr(speedX(.5),123,'0.5 s',C.muted,10)+
      line(speedX(0),speedY(0),speedX(.5),speedY(speed),C.blue,2.6)+disk(speedX(.5),speedY(speed),3.8,C.blue,C.paper)+
      line(x(0),129,x(0),178,C.muted,1,'4 4')+
      line(28,177,448,177,C.ink,2.5)+ticks+markers+cart(cartX,160,bodyWidth)+
      (f>0?arrow(cartX-13,136,cartX-13+18+f*1.2,136,C.teal,3):'')+
      ar(121,222,'التسارع الثابت',C.muted,13)+ltr(121,246,`a = ${num(a)} m/s²`,C.ink,16)+
      ar(346,222,'السرعة بعد نصف ثانية',C.muted,13)+ltr(346,246,`v = ${num(speed)} m/s`,C.blue,16),
    caption:f===0?
      'القوة المحصّلة صفر، لذلك التسارع صفر. العربة كانت ساكنة في البداية وتظل ساكنة في هذه اللقطة. لو بدأت متحركةً بدلًا من ذلك، لبقيت سرعتها ثابتة عند انعدام القوة المحصّلة.':
      `على المسار تتحرك العربة ${num(distance)} متر خلال نصف ثانية، والنقاط الصغيرة تشير إلى مواضعها في أزمنة متساوية. السهم الأخضر يمثل القوة، لا السرعة. في منحنى السرعة، الميل يمثل التسارع، وقيمة السرعة عند نصف ثانية هي ${num(speed)} م/ث.`
  };
}

function spring({model, values:[force,stiffness]}) {
  const extension=model.calc(force,stiffness);
  const start=63, zero=115, y=cm=>zero+3.15*cm, end=y(extension);
  const coil=(x,bottom,color)=>poly([[x,start],[x,start+6],
    ...Array.from({length:14},(_,i)=>[x+(i%2?10:-10),start+9+i*(bottom-start-17)/13]),
    [x,bottom-4],[x,bottom]],color,3);
  const scale=Array.from({length:31},(_,cm)=>{
    const major=cm%5===0;
    return line(405,y(cm),major?422:414,y(cm),major?C.muted:C.line,major?1.5:1)+
      (major?ltr(433,y(cm)+4,num(cm),C.muted,11,'start'):'');
  }).join('');
  const arrowHeight=12+force*.53;
  return {
    title:'زنبرك الميزان: قِس زيادة الطول من الصفر',
    svg: ar(111,31,'الطول دون شد',C.muted,14)+ar(276,31,'بعد تعليق الحمل',C.ink,14)+
      ar(420,32,'مسطرة الاستطالة',C.muted,14)+ltr(420,52,'cm',C.muted,12)+
      line(70,start,153,start,C.ink,3)+line(234,start,318,start,C.ink,3)+
      line(98,zero,423,zero,C.muted,1.3,'5 5')+
      coil(111,zero,C.muted)+coil(276,end,C.blue)+
      disk(111,zero,3.5,C.paper,C.muted)+disk(276,end,4,C.paper,C.teal)+
      rect(404,zero-3,19,y(30)-zero+6,C.line,'none',3,.28)+
      line(406,zero-2,406,y(30)+4,C.ink,1.4)+scale+
      (extension>0?line(292,end,406,end,C.teal,2,'4 3')+path(`M401 ${r(end-3)} L407 ${r(end)} L401 ${r(end+3)} Z`,C.teal,1,C.teal):'')+
      (force>0?rect(262,end+5,28,13,C.teal,C.ink,3)+arrow(238,end+20,238,end+20+arrowHeight,C.teal,2.3):'')+
      ltr(106,242,`k = ${num(stiffness)} N/m`,C.ink,14)+
      ltr(275,242,`F = ${num(force)} N`,C.teal,14)+
      ltr(413,242,`Δx = ${num(extension)} cm`,C.blue,14),
    caption:force===0?
      'عند عدم الشد تتطابق نهايتا الزنبركين مع صفر المسطرة. الصفر يشير إلى عدم وجود استطالة، لا إلى أن طول الزنبرك الكلّي صفر.':
      `خط الصفر الرمادي محاذٍ لنهاية الزنبرك قبل تعليق الحمل. يمتد الخط الأخضر من نهاية الزنبرك المشدود إلى قراءة ${num(extension)} سم؛ هذه هي زيادة الطول وحدها. طول الزنبرك الأصلي تخطيطي، وتدرّجات المسطرة تمثّل الاستطالة.`
  };
}

function waves({model,values:[f,speed]}) {
  const wavelength=model.calc(f,speed), periodMS=1000/f;
  const X=(value,extent)=>55+371*value/extent;
  const plot=(extent,spacing,y,color)=>poly(Array.from({length:461},(_,i)=>{
    const x=extent*i/460;
    return [X(x,extent),y-18*Math.cos(2*Math.PI*x/spacing)];
  }),color,2.5);
  const ticks=(extent,step,y)=>Array.from({length:Math.round(extent/step)+1},(_,i)=>{
    const v=i*step, xp=X(v,extent);
    return line(xp,y,xp,y+5,C.muted,1)+ltr(xp,y+19,num(v),C.muted,11);
  }).join('');
  const markPeaks=(spacing,extent,y,color)=>spacing<=extent?
    disk(X(0,extent),y-18,3.7,color,C.paper)+disk(X(spacing,extent),y-18,3.7,color,C.paper)+
    line(X(0,extent),y-24,X(spacing,extent),y-24,color,1.3):'';
  return {
    title:'الموجة الصوتية: لقطة في المكان وتسجيل مع الزمن',
    svg: ar(164,23,'لقطة مكانية في لحظة واحدة',C.muted,14)+ltr(380,23,`λ = ${num(wavelength)} m`,C.blue,16)+
      line(X(0,3),64,X(3,3),64,C.line,1.2,'4 5')+plot(3,wavelength,64,C.blue)+markPeaks(wavelength,3,64,C.blue)+
      line(X(0,3),91,X(3,3),91,C.ink,1.2)+ticks(3,.5,91)+ar(422,126,'المسافة بالمتر',C.muted,12)+
      ar(159,139,'تسجيل زمني عند نقطة ثابتة',C.muted,14)+ltr(379,139,`f = ${num(f)} Hz`,C.teal,16)+
      line(X(0,5),175,X(5,5),175,C.line,1.2,'4 5')+plot(5,periodMS,175,C.teal)+markPeaks(periodMS,5,175,C.teal)+
      line(X(0,5),201,X(5,5),201,C.ink,1.2)+ticks(5,1,201)+ar(421,239,'الزمن بالملّي ثانية',C.muted,12)+
      ltr(137,248,`c = ${num(speed)} m/s`,C.ink,14),
    caption:`الأزرق يبيّن كيف يختلف الضغط عبر المسافة في اللحظة نفسها؛ ${wavelength>3?'القمة التالية تقع خارج نافذة الرسم.':'المسافة بين القمتين الملوّنتين هي طول الموجة.'} الأخضر يبيّن تغيّر الضغط مع الزمن عند نقطة ثابتة، وزمن الدورة ${num(periodMS)} ملّي ثانية. شكل الموجة لا يمثّل حركة الهواء إلى أعلى وأسفل.`
  };
}

function echo({model,values:[distance,speed]}) {
  const ms=1000*model.calc(distance,speed), outMS=ms/2, limit=120;
  const left=64, wall=105+distance*2.85;
  const mid=(left+wall)/2;
  const xt=t=>54+t*.465;
  const ticks=[0,200,400,600,800].map(t=>line(xt(t),198,xt(t),205,C.muted,1)+ltr(xt(t),218,num(t),C.muted,10)).join('');
  const separate=ms>=limit;
  return {
    title:'الصدى: زمن الطريق إلى الجدار وزمن الرحلة الكاملة',
    svg: ar(123,26,'بعد السطح العاكس',C.muted,14)+ltr(123,47,`d = ${num(distance)} m`,C.ink,14)+
      ar(356,26,'سرعة الصوت',C.muted,14)+ltr(356,47,`c = ${num(speed)} m/s`,C.ink,14)+
      rect(36,62,408,68,C.paper,C.line,10)+
      rect(wall-3,71,8,49,C.muted,'none',2)+
      disk(left,97,12,C.ink)+disk(left+2,97,4.5,C.paper)+
      arrow(left+15,84,wall-8,84,C.blue,2.7)+arrow(wall-8,112,left+15,112,C.teal,2.7)+
      ar(mid,79,'ذهاب',C.blue,11)+ar(mid,107,'عودة',C.teal,11)+
      ar(239,151,'الزمن منذ إطلاق الصوت (ملّي ثانية)',C.muted,13)+
      line(xt(0),198,xt(800),198,C.ink,1.3)+ticks+
      line(xt(limit),161,xt(limit),198,C.muted,1.7,'4 4')+
      line(xt(0),173,xt(outMS),173,C.blue,2.7)+disk(xt(outMS),173,3.5,C.blue,C.paper)+
      line(xt(0),186,xt(ms),186,C.teal,2.7)+disk(xt(ms),186,3.7,C.teal,C.paper)+
      ltr(98,240,`${Math.round(outMS)} ms`,C.blue,15)+ar(98,255,'الانعكاس',C.muted,11)+
      ltr(245,240,`${Math.round(ms)} ms`,C.teal,15)+ar(245,255,'العودة إلى المصدر',C.muted,11)+
      ltr(392,240,'120 ms',C.ink,15)+ar(392,255,'حدّ فصل الحساس',C.muted,11),
    caption:`طول المسار ذهابًا وعودة ${num(distance*2)} متر. الشريط الأزرق يبيّن زمن بلوغ الجدار، والأخضر زمن عودة الصوت إلى المصدر. ${separate?'يستطيع حساس التمرين فصل الصدى عن النبضة الأصلية عند هذه القراءة.':'يعود الصوت قبل حد الحساس في التمرين، فلا يميّزه عن النبضة الأصلية. لا يعني ذلك أن الانعكاس اختفى.'}`
  };
}

function refraction({model,values:[inc,nIndex]}) {
  const theta=model.calc(inc,nIndex), surfaceAngle=90-theta;
  const px=238,py=106;
  const inX=px-79*Math.sin(rad(inc)), inY=py-79*Math.cos(rad(inc));
  const outX=px+104*Math.sin(rad(theta)), outY=py+104*Math.cos(rad(theta));
  const accepted=surfaceAngle>=54&&surfaceAngle<=56;
  return {
    title:'انكسار الضوء: شعاع واحد، وزاويتان حسب المرجع',
    svg: rect(32,py,416,131,C.blue,'none',5,.11)+
      line(32,py,448,py,C.ink,2.1)+line(px,19,px,224,C.muted,1.5,'5 5')+
      ar(93,30,'هواء',C.muted,13)+ltr(93,48,'n ≈ 1',C.ink,13)+
      ar(91,138,'مادة شفافة',C.muted,13)+ltr(91,157,`n = ${num(nIndex)}`,C.ink,14)+
      ar(363,27,'السقوط من العمود',C.muted,13)+ltr(363,47,`${num(inc)}°`,C.teal,15)+
      ar(109,187,'الانكسار من العمود',C.muted,13)+ltr(109,209,`${num(theta)}°`,C.blue,16)+
      ar(382,151,'الانكسار من السطح',C.muted,13)+ltr(382,173,`${num(surfaceAngle)}°`,C.teal,16)+
      ar(372,214,accepted?'داخل نافذة الحساس':'خارج نافذة الحساس',C.muted,12)+
      ar(240,252,'زاوية السطح = 90° − زاوية العمود',C.muted,14)+
      arrow(inX,inY,px,py,C.teal,3)+arrow(px,py,outX,outY,C.blue,3)+
      (inc>0?path(angleFromVertical(px,py,34,-inc,0),C.teal,1.8):'')+
      (theta>0?path(angleFromVertical(px,py,37,180-theta,180),C.blue,2.1):'')+
      path(angleFromVertical(px,py,57,90,180-theta),C.teal,2.1)+disk(px,py,4,C.paper,C.ink),
    caption:`القوس الأزرق يبدأ من العمود والقوس الأخضر السفلي يبدأ من سطح المادة. يقيس قانون سنيل ${num(theta)}° من العمود، فيقيس الحساس ${num(surfaceAngle)}° من السطح للشعاع نفسه. نافذة الحساس التعليمية هي 54–56° من السطح.`
  };
}

function malus({model, values:[input,angle]}) {
  const output=model.calc(input,angle);
  const percent=100*output/input;
  const sensorMinimum=20, fractionMaximum=30;
  const x=240,y=103, radius=28;
  const stripX=53, stripW=374;
  const axis=(cx,color,deg)=>`<g transform="rotate(${r(deg)} ${cx} ${y})">${line(cx,y-22,cx,y+22,color,3.5)}</g>`;
  const grid=`<g transform="rotate(${r(angle)} ${x} ${y})">${[-15,-8,0,8,15].map(offset=>
    line(x+offset,y-(offset===0?22:17),x+offset,y+(offset===0?22:17),C.blue,offset===0?3.2:1.2)).join('')}</g>`;
  return {
    title:'قانون مالوس: الزاوية تحدد نسبة الضوء المار',
    svg: ar(108,24,'ضوء مستقطَب داخل',C.muted,14)+ltr(108,47,`I₁ = ${num(input)} W/m²`,C.ink,14)+
      ar(x,24,'زاوية محور المرشح',C.muted,14)+ltr(x,47,`${num(angle)}°`,C.blue,15)+
      ar(373,24,'ضوء خارج',C.muted,14)+ltr(373,47,`I₂ = ${num(output)} W/m²`,C.teal,14)+
      arrow(149,y,194,y,C.muted,1.8)+arrow(284,y,331,y,C.muted,1.8)+
      disk(108,y,radius,C.paper,C.line)+axis(108,C.teal,0)+
      disk(x,y,radius,C.paper,C.ink)+line(x,y-24,x,y+24,C.muted,1,'4 4')+grid+
      disk(373,y,radius,C.paper,C.line)+(output>0?axis(373,C.blue,angle):ar(373,107,'لا نفاذ',C.muted,12))+
      ar(240,149,'محاور الاستقطاب مرئية من الأمام',C.muted,13)+
      ar(92,176,'نسبة النفاذ',C.muted,13)+ltr(290,177,`${num(percent)}%`,C.teal,16)+
      rect(stripX,190,stripW,12,C.line,'none',5)+
      (percent>0?rect(stripX,190,stripW*percent/100,12,C.teal,'none',5):'')+
      line(stripX+stripW*.30,186,stripX+stripW*.30,208,C.ink,1.5,'3 3')+
      ltr(stripX,222,'0%',C.muted,11)+ltr(stripX+stripW*.30,222,'30%',C.ink,12)+ltr(stripX+stripW,222,'100%',C.muted,11)+
      ar(193,249,'حدّ النفاذ في المهمة',C.muted,12)+
      ltr(356,249,`I₂ ≥ ${sensorMinimum} W/m²`,C.ink,13),
    caption:output===0?
      'المحوران متعامدان. لا ينفذ الضوء في هذا النموذج المثالي، لذلك لا يصل ضوء إلى الحساس ولا نرسم محورًا للضوء الخارج. الأسهم بين الدوائر تبيّن ترتيب المراحل فقط.':
      `الخط في كل دائرة يبيّن محور الاستقطاب من الأمام، والأسهم بين الدوائر تبيّن ترتيب المراحل. ينفذ ${num(percent)}%؛ ${percent<=fractionMaximum+1e-9?'هذا ضمن الحد النسبي في المهمة.':'هذه النسبة أعلى من الحد المطلوب.'} الشدة المقاسة ${num(output)} واط/م²، ${output>=sensorMinimum?'وهي تكفي الحساس.':'وهي أقل من احتياج الحساس.'}`
  };
}

function circuit({model,values:[v,resistance]}) {
  const current=model.calc(v,resistance), power=v*current, target=5;
  const top=Math.max(20,20*Math.ceil(model.calc(6,resistance)/20));
  const X=voltage=>225+35*voltage, Y=mA=>187-mA*114/top;
  return {
    title:'قانون أوم: اختر جهدًا ومقاومة معًا لتثبيت التيار',
    svg: ar(103,29,'دائرة تعليمية منخفضة الجهد',C.muted,14)+
      ar(113,53,'الأميتر على التوالي',C.muted,12)+
      path('M44 116V80H91 M123 80H174V109 M174 148V176H44V137',C.ink,2.2)+
      line(30,116,58,116,C.ink,3)+line(36,137,52,137,C.ink,3)+
      disk(107,80,16,C.paper,C.muted)+ltr(107,85,'A',C.ink,15)+
      `<g transform="rotate(90 174 128.5)">${zigzag(154.5,128.5,193.5,C.blue)}</g>`+
      ltr(72,137,`${num(v)} V`,C.ink,13)+ltr(127,137,`${num(resistance)} Ω`,C.blue,13)+
      (current>0?arrow(135,176,83,176,C.teal,2.8):ar(104,163,'لا تيار',C.muted,12))+
      ar(324,29,'التيار مع تغيّر الجهد',C.muted,14)+
      line(X(0),Y(0),X(6),Y(0),C.ink,1.3)+line(X(0),Y(0),X(0),Y(top),C.ink,1.3)+
      ltr(217,Y(top)+4,num(top),C.muted,11,'end')+ltr(217,Y(0)+4,'0',C.muted,11,'end')+
      ltr(221,62,'mA',C.muted,11)+ltr(451,204,'V',C.muted,11)+
      Array.from({length:7},(_,i)=>line(X(i),Y(0),X(i),Y(0)+5,C.muted,1)+ltr(X(i),205,num(i),C.muted,11)).join('')+
      line(X(0),Y(target),X(6),Y(target),C.teal,1.2,'4 4')+ar(358,51,'هدف المهمة',C.muted,11)+ltr(411,51,'5 mA',C.teal,12)+
      line(X(0),Y(0),X(6),Y(model.calc(6,resistance)),C.blue,2.8)+
      line(X(v),Y(current),X(v),Y(0),C.muted,1.3,'3 4')+disk(X(v),Y(current),4.6,C.teal,C.paper)+
      ar(102,224,'قراءة التيار',C.muted,13)+ltr(102,247,`I = ${num(current)} mA`,C.teal,16)+
      ar(348,224,'قدرة المقاومة',C.muted,13)+ltr(348,247,`P = ${num(power)} mW`,C.ink,16),
    caption:current===0?
      'الجهد الآن صفر، لذلك لا يمر تيار. الخط الأزرق يبيّن التيار المتوقع لو تغيّر الجهد مع ثبات المقاومة، والخط المتقطع يبيّن هدف المهمة: 5 ملّيامبير.':
      `الأميتر يقرأ ${num(current)} ملّيامبير، والنقطة تمثّل الإعداد الحالي. ميل الخط يزداد عندما تصغر المقاومة. الخط المتقطع هو هدف 5 ملّيامبير، وقدرة المقاومة الآن ${num(power)} ملّيواط؛ تيار متساوٍ لا يعني بالضرورة قدرة متساوية.`
  };
}

function divider({model,values:[r1,r2]}) {
  const second=model.calc(r1,r2), first=6-second;
  const amps=6000/(r1+r2);
  const width=349, split=64+width*first/6;
  return {
    title:'مقسّم الجهد: نسبة الجهد ليست مقدار التيار',
    svg: ltr(131,24,`R₁ = ${num(r1)} Ω`,C.blue,14)+ltr(333,24,`R₂ = ${num(r2)} Ω`,C.teal,14)+
      path('M54 82V61H91 M180 61H288 M375 61H421V157H54V106',C.ink,2)+
      line(41,82,67,82,C.ink,2.8)+line(46,106,62,106,C.ink,2.8)+ltr(92,104,'6 V',C.ink,14)+
      zigzag(91,61,180,C.blue)+zigzag(288,61,375,C.teal)+
      disk(245,61,4,C.ink)+disk(421,61,4,C.ink)+
      path('M245 61V114H309 M343 114H421V61',C.muted,1.4)+
      disk(326,114,16,C.paper,C.muted)+ltr(326,120,'V',C.ink,14)+
      ar(330,145,'القياس بين طرفي المقاومة الثانية',C.muted,12)+
      arrow(189,157,130,157,C.ink,2.2)+
      ltr(138,145,`I = ${num(amps)} mA`,C.ink,14)+
      ltr(139,187,`${num(first)} V`,C.blue,15)+ltr(338,187,`${num(second)} V`,C.teal,15)+
      rect(64,197,split-64,18,C.blue)+rect(split,197,413-split,18,C.teal)+
      ar(240,243,'مجموع فرقَي الجهد يساوي 6 فولت',C.muted,14),
    caption:`المقياس يقرأ ${num(second)} فولت على المقاومة الثانية، وهي الجزء الأخضر من الشريط. التيار ${num(amps)} ملّيامبير يمر نفسه في كلتا المقاومتين، ولا يسحب المقياس المثالي تيارًا. في المهمة: ${amps<=8?'التيار لا يتجاوز 8 ملّيامبير.':'التيار يتجاوز 8 ملّيامبير.'} ${Math.abs(second-2)<1e-8?'الجهد المطلوب متحقق.':'الجهد لا يساوي 2 فولت.'}`
  };
}

function capacitor({model,values:[cap,t]}) {
  const v=model.calc(cap,t), threshold=3, source=5;
  const tau=cap*0.001; // 1000 Ω × capacitance in farads
  const crossing=-tau*Math.log1p(-threshold/source);
  const X=time=>185+time*51;
  const Y=value=>189-value*24;
  const trace=poly(Array.from({length:201},(_,i)=>[X(i/40),Y(model.calc(cap,i/40))]));
  const timingOK=crossing>=.5&&crossing<=1;
  const ticks=Array.from({length:6},(_,i)=>ltr(175,Y(i)+4,num(i),C.muted,11,'end')+ltr(X(i),207,num(i),C.muted,11)).join('');
  return {
    title:'شحن المكثّف: متى يعبر المنحنى جهد تشغيل المؤشّر؟',
    svg: ar(89,29,'دائرة افتراضية',C.muted,14)+ltr(89,50,`C = ${num(cap)} µF`,C.ink,14)+
      path('M45 114V88H69 M117 88H140V124 M140 140V169H45V134',C.ink,2.1)+
      zigzag(69,88,117,C.blue)+
      line(33,114,57,114,C.ink,2.8)+line(38,134,52,134,C.ink,2.8)+
      line(127,124,153,124,C.teal,2.9)+line(127,140,153,140,C.teal,2.9)+
      ltr(91,75,'1 kΩ',C.blue,12)+ltr(80,132,'5 V',C.ink,14)+
      ltr(89,194,`τ = ${num(tau)} s`,C.muted,13)+
      ar(312,28,'جهد المكثّف مع الزمن (فولت)',C.muted,14)+
      rect(X(.5),Y(source),X(1)-X(.5),Y(0)-Y(source),C.teal,'none',0,.15)+
      line(X(0),Y(0),X(5),Y(0),C.ink,1.3)+line(X(0),Y(0),X(0),Y(source),C.ink,1.3)+ticks+
      line(X(0),Y(source),X(5),Y(source),C.line,1.4,'5 4')+
      line(X(0),Y(threshold),X(5),Y(threshold),C.muted,1.2,'4 5')+
      ltr(415,Y(threshold)-7,'3 V',C.muted,11)+
      trace+line(X(crossing),Y(threshold),X(crossing),Y(0),C.teal,1.3,'3 4')+
      disk(X(crossing),Y(threshold),4.3,C.teal,C.paper)+
      line(X(t),Y(v),X(t),Y(0),C.muted,1,'3 4')+disk(X(t),Y(v),4.2,C.blue,C.paper)+
      ar(417,225,'الزمن بالثواني',C.muted,12)+
      ltr(155,246,`${num(t)} s → ${num(v)} V`,C.blue,14)+
      ltr(364,246,`3 V → ${crossing.toFixed(3)} s`,C.teal,14),
    caption:`النقطة الزرقاء قراءة عند لحظة القياس التي اخترتها، بينما الخضراء تحدّد أول بلوغ لـ3 فولت. الشريط المظلّل هو وقت التشغيل المطلوب (0.5 إلى 1 ثانية). ${timingOK?'يبلغ المكثّف جهد التشغيل داخل النافذة.':crossing<.5?'يبلغ المكثّف جهد التشغيل قبل النافذة.':'يبلغ المكثّف جهد التشغيل بعد النافذة.'}`
  };
}

function pendulum({model, values:[length,gravity]}) {
  const period=model.calc(length,gravity);
  const amplitude=12;
  const pivot=[98,66];
  const sketchLength=49+length*36;
  const bobAt=deg=>[pivot[0]+sketchLength*Math.sin(rad(deg)),pivot[1]+sketchLength*Math.cos(rad(deg))];
  const [bobX,bobY]=bobAt(amplitude);
  const [otherX,otherY]=bobAt(-amplitude);
  const x=t=>207+22.8*t;
  const y=theta=>132-theta*3.8;
  const trace=poly(Array.from({length:401},(_,i)=>{
    const t=i/40;
    return [x(t),y(amplitude*Math.cos(2*Math.PI*t/period))];
  }),C.blue,2.7);
  const ticks=[0,2,4,6,8,10].map(t=>line(x(t),186,x(t),191)+ltr(x(t),207,num(t),C.muted,11)).join('');
  const oneCycle=x(period);
  return {
    title:'البندول: دورة = عودة إلى الموضع والحالة نفسيهما',
    svg: ar(99,32,'نقطة التعليق',C.muted,14)+
      line(61,60,135,60,C.ink,3)+disk(...pivot,4,C.ink)+
      line(...pivot,pivot[0],pivot[1]+sketchLength+8,C.muted,1,'4 4')+
      path(`M${r(otherX)} ${r(otherY)} A${r(sketchLength)} ${r(sketchLength)} 0 0 0 ${r(bobX)} ${r(bobY)}`,C.line,1.8)+
      line(...pivot,bobX,bobY,C.blue,2.8)+disk(bobX,bobY,8,C.teal,C.paper)+
      ltr(100,242,`L = ${num(length)} m`,C.ink,15)+
      ar(319,32,'زاوية ميل الثقل مع الزمن',C.muted,15)+
      ltr(319,55,`g = ${num(gravity)} m/s²`,C.ink,14)+
      line(x(0),y(amplitude)-4,x(0),186,C.ink,1.4)+line(x(0),186,x(10),186,C.ink,1.4)+
      line(x(0),y(0),x(10),y(0),C.line,1.5,'4 4')+
      ltr(199,y(amplitude)+4,'+12°',C.muted,11,'end')+ltr(199,y(0)+4,'0°',C.muted,11,'end')+ltr(199,y(-amplitude)+4,'−12°',C.muted,11,'end')+
      trace+disk(x(0),y(amplitude),3.5,C.teal)+disk(oneCycle,y(amplitude),3.5,C.teal)+
      line(oneCycle,y(amplitude),oneCycle,y(-amplitude)+5,C.teal,1.2,'3 4')+ticks+
      ar(411,229,'الزمن بالثواني',C.muted,12)+ltr(280,242,`T = ${num(period)} s`,C.teal,16),
    caption:`المشهد الأيسر لقطة التحرير قرب أحد الطرفين. القمتان الملوّنتان في المنحنى هما بدايتا دورتين متتاليتين؛ تفصل بينهما ${num(period)} ثانية. بلوغ الطرف المقابل وحده يستغرق نصف دورة. طول الخيط في الرسم تخطيطي، وزمن المنحنى محسوب بالنموذج.`
  };
}

function stringFrequency({model,values:[length,tension]}) {
  const frequency=model.calc(length,tension);
  const speed=Math.sqrt(tension/0.01);
  const visualStart=49, visualEnd=visualStart+length*315;
  const visualMid=(visualStart+visualEnd)/2;
  const y0=73;
  const stringPoints=Array.from({length:61},(_,i)=>[visualStart+(visualEnd-visualStart)*i/60,Math.sin(Math.PI*i/60)*23]);
  const x=tms=>52+tms*4.7;
  const y=norm=>164-norm*24;
  const trace=poly(Array.from({length:481},(_,i)=>{
    const tms=i/6;
    return [x(tms),y(Math.cos(2*Math.PI*frequency*tms/1000))];
  }),C.blue,2.5);
  const ticks=[0,20,40,60,80].map(t=>line(x(t),196,x(t),202)+ltr(x(t),217,num(t),C.muted,11)).join('');
  return {
    title:'الوتر: شكل الاهتزاز وتردّده',
    svg: ar(240,23,'النمط الأساسي: الطرفان ثابتان',C.muted,15)+
      line(visualStart,y0,visualEnd,y0,C.line,1.5,'5 4')+
      poly(stringPoints.map(([x,a])=>[x,y0+a]),C.line,2)+
      poly(stringPoints.map(([x,a])=>[x,y0-a]),C.teal,3)+
      line(visualStart,y0-10,visualStart,y0+10,C.ink,4)+line(visualEnd,y0-10,visualEnd,y0+10,C.ink,4)+
      disk(visualMid,y0-23,4,C.blue,C.paper)+
      ltr(118,111,`L = ${num(length)} m`,C.ink,13)+ltr(339,111,`F = ${num(tension)} N`,C.ink,13)+
      line(x(0),y(1)-5,x(0),196,C.ink,1.4)+line(x(0),196,x(80),196,C.ink,1.4)+line(x(0),y(0),x(80),y(0),C.line,1.5,'5 4')+trace+ticks+
      ltr(119,242,`f = ${num(frequency)} Hz`,C.blue,15)+ar(353,241,'زمن اهتزاز منتصف الوتر (ملّي ثانية)',C.muted,13),
    caption:`الشكل العلوي يوضح وضعين متقابلين للوتر، والنقطة الملوّنة عند منتصفه حيث تكون الحركة أكبر. سرعة الموجة على الوتر ${num(speed)} م/ث. تحت الرسم ترى حركة النقطة نفسها خلال 80 ملّي ثانية؛ زيادة عدد الدورات في النافذة نفسها تعني نغمة أحدّ، حتى لو بقيت السعة المرسومة ثابتة.`
  };
}

function doorTorque({model,values:[force,distance]}) {
  const torque=model.calc(force,distance);
  const hinge=72, doorY=135, tip=420;
  const x=d=>hinge+(tip-hinge)*d;
  const handX=x(distance), arrowEnd=doorY+12+force*1.8;
  const graduations=Array.from({length:6},(_,i)=>{
    const d=i/5, pt=x(d);
    return line(pt,238,pt,244,C.muted,1)+ltr(pt,257,num(d),C.muted,11);
  }).join('');
  return {
    title:'فتح الباب: القوة وذراعها من أعلى',
    svg: ar(112,34,'مفصلة ثابتة',C.muted,13)+line(110,42,hinge,101,C.muted,1.2,'4 4')+
      ar(273,30,'دفع عمودي على الباب',C.muted,14)+ltr(273,55,`F = ${num(force)} N`,C.teal,16)+
      ltr(394,94,`M = ${num(torque)} N·m`,C.ink,16)+ltr(235,94,`d = ${num(distance)} m`,C.blue,14)+
      rect(48,85,12,87,C.line,'none',3)+line(53,89,53,169,C.ink,1.5)+
      rect(hinge,doorY-6,tip-hinge+4,12,C.blue,'none',5,.35)+line(hinge,doorY,tip,doorY,C.blue,2.5)+
      disk(hinge,doorY,7,C.paper,C.ink)+disk(hinge,doorY,3,C.ink)+
      path('M43 135 A29 29 0 0 1 72 106',C.muted,2)+arrow(68,106,82,106,C.muted,2)+
      disk(handX,doorY,5,C.teal,C.paper)+arrow(handX,doorY+4,handX,arrowEnd,C.teal,3)+
      line(hinge,doorY+12,hinge,232,C.line,1,'4 4')+line(handX,arrowEnd+6,handX,232,C.line,1,'4 4')+
      line(hinge,221,handX,221,C.blue,2)+line(hinge,216,hinge,226,C.blue,2)+line(handX,216,handX,226,C.blue,2)+
      line(hinge,238,tip,238,C.line,1)+graduations+ltr(437,257,'m',C.muted,11),
    caption:`النقطة الخضراء هي مكان الدفع، والسهم الأخضر يمثّل القوة العمودية. الخط الأزرق أسفل الباب يبيّن البعد عن المفصلة: ${num(distance)} متر. العزم ${num(torque)} نيوتن·متر، والسهم المنحني يوضّح اتجاه الدوران المتوقع لا مقدار زاوية الفتح.`
  };
}

function insulation({model,values:[thickness,delta]}) {
  const flux=model.calc(thickness,delta);
  const y0=97, h=thickness*4.55, y1=y0+h;
  const yInner=213;
  const arrowCount=flux===0?0:Math.min(5,1+Math.floor(Math.log1p(flux)/1.4));
  const spread=Array.from({length:arrowCount},(_,i)=>53+(i+1)*236/(arrowCount+1));
  const width=Math.min(7,1.5+0.55*Math.sqrt(flux));
  const bands=Array.from({length:Math.max(0,Math.floor(h/9))},(_,i)=>
    line(40,y0+7+i*9,295,y0+7+i*9,C.line,1,'3 6')).join('');
  return {
    title:'مقطع السقف: مسار التوصيل خلال طبقة العزل',
    svg: rect(32,43,270,186,C.paper,C.line,12)+
      ar(165,32,'من جهة السطح الخارجي',C.muted,14)+
      rect(39,y0,257,h,C.blue,'none',1,.15)+bands+
      line(39,y0,296,y0,C.ink,2)+line(39,y1,296,y1,C.ink,2)+
      spread.map(x=>arrow(x,64,x,yInner,C.teal,width)).join('')+
      (flux===0?ar(165,155,'لا تدفق: فرق الحرارة صفر',C.muted,13):'')+
      ar(166,249,'من جهة الغرفة',C.muted,14)+
      line(296,y0,307,y0,C.blue,1.5)+line(296,y1,307,y1,C.blue,1.5)+line(307,y0,307,y1,C.blue,1.5)+
      ar(394,53,'فرق حرارة الوجهين',C.muted,14)+ltr(394,74,`ΔT = ${num(delta)} °C`,C.ink,14)+
      ar(394,112,'سماكة طبقة العزل',C.muted,14)+ltr(394,135,`d = ${num(thickness)} cm`,C.blue,14)+
      ar(394,187,'التدفق لكل متر مربع',C.muted,14)+ltr(394,210,`${num(flux)} W/m²`,C.teal,17),
    caption:flux===0?
      'وجها العازل عند درجة الحرارة نفسها، لذلك لا يعبر صافي حرارة بالتوصيل في هذا النموذج، مهما كانت سماكة العازل. المنطقة المظللة تمثّل سماكة الطبقة.':
      `المنطقة المظللة هي العازل، والأسهم تبيّن انتقال الحرارة من الوجه الأسخن إلى الأبرد، لا حركة الهواء. عند السماكة وفرق الحرارة المحددين تنتقل الحرارة بمعدل ${num(flux)} واط لكل متر مربع. عرض الأسهم وكثرتها للتمييز بين التدفقات، وليسا مقياسَيْن عدديَّيْن.`
  };
}

function buoyancy({model,values:[volume,density]}) {
  const force=model.calc(volume,density);
  const displacedMass=volume*density/1000;
  // The outline is a cross-section of a cube; its edge follows the cube root of volume.
  const side=24*Math.cbrt(volume), midpoint=[152,147];
  const [x,y]=midpoint;
  const arrowX=242, start=y, arrowLen=15+41*force/(20*1300*9.81/1000);
  const vX=v=>320+v*5.85;
  const ticks=[0,5,10,15,20].map(v=>line(vX(v),130,vX(v),137,C.muted,1)+ltr(vX(v),153,num(v),C.muted,11)).join('');
  return {
    title:'الطفو: الحجم المزاح والقوة الصاعدة ليسا الشيء نفسه',
    svg: ar(154,28,'جسم مغمور تمامًا',C.ink,15)+
      rect(39,63,244,151,C.paper,C.line,9)+
      rect(43,82,236,128,C.blue,'none',4,.13)+
      line(43,82,279,82,C.blue,2)+ar(91,71,'سطح السائل',C.muted,12)+
      rect(x-side/2,y-side/2,side,side,C.paper,C.ink,4)+
      rect(x-side/2,y-side/2,side,side,C.teal,C.ink,4,.25)+
      line(x-side/2,y,x+side/2,y,C.line,1,'4 4')+disk(x,y,3,C.ink)+
      line(x+side/2,y,arrowX,y,C.line,1.4,'4 5')+
      arrow(arrowX,start,arrowX,start-arrowLen,C.teal,3.3)+
      ar(156,240,'السهم الأخضر: قوة السائل إلى أعلى',C.muted,13)+
      ar(380,36,'كثافة السائل',C.muted,13)+ltr(380,57,`ρ = ${num(density)} kg/m³`,C.blue,13)+
      ar(380,89,'حجم السائل المزاح',C.muted,13)+ltr(380,108,`V = ${num(volume)} L`,C.ink,13)+
      rect(320,120,vX(20)-320,10,C.line,'none',4)+rect(320,120,vX(volume)-320,10,C.blue,'none',4)+ticks+
      ar(380,180,'قوة الطفو',C.muted,13)+ltr(380,202,`${num(force)} N`,C.teal,17)+
      ar(380,228,'كتلة السائل المزاح',C.muted,12)+ltr(380,247,`${num(displacedMass)} kg`,C.ink,13),
    caption:`الجسم مغمور بالكامل، فحجم السائل المزاح ${num(volume)} لتر، وكتلته ${num(displacedMass)} كغ. السهم يمثّل قوة السائل الصاعدة، لا حركة الجسم ولا وزنه. عند تغيير الكثافة وحدها يبقى الجسم والحجم كما هما، لكن تتغيّر كتلة السائل المزاح والقوة.`
  };
}

function waterHeating({model,values:[mass,delta]}) {
  const energy=model.calc(mass,delta);
  const budget=90;
  const remaining=budget-energy;
  const liquidBase=193;
  const liquidSurface=liquidBase-(mass/2.1)*111;
  const temp=20+delta, T=n=>188-(n-20)*1.77;
  const ready=energy<=budget;
  const gaugeW=114*Math.min(energy/budget,1);
  const gaugeColor=ready?C.teal:C.blue;
  const marks=[0.5,1,1.5,2].map(kg=>{
    const y=liquidBase-kg/2.1*111;
    return line(51,y,62,y,C.ink,1.3)+ltr(47,y+4,num(kg),C.ink,11,'end');
  }).join('');
  return {
    title:'تسخين الماء: الكتلة والحرارة والطاقة على مقاييس مختلفة',
    svg: ar(130,29,'كمية الماء',C.muted,14)+ltr(130,52,`m = ${num(mass)} kg`,C.ink,14)+
      path('M62 72V184 Q62 199 77 199 H182 Q196 199 196 184 V72',C.ink,2.7)+
      rect(67,liquidSurface,124,liquidBase-liquidSurface,C.blue,'none',3,.22)+line(69,liquidSurface,189,liquidSurface,C.blue,2)+marks+
      ltr(42,81,'kg',C.muted,11)+
      rect(56,205,146,12,C.line,C.muted,4)+line(68,222,187,222,C.line,1.5)+
      (delta>0?[110,135,160].map(x=>arrow(x,244,x,224,C.teal,2)).join(''):ar(130,245,'لا طاقة تسخين',C.muted,12))+
      ar(253,29,'الحرارة المستهدفة',C.muted,14)+ltr(253,52,`${num(temp)} °C`,C.teal,14)+
      rect(245,73,14,116,C.paper,C.line,7)+
      (delta>0?line(252,188,252,T(temp),C.teal,5):'')+
      disk(252,190,10,C.teal,C.paper)+
      [20,40,60,80].map(t=>line(261,T(t),269,T(t),C.muted,1)+ltr(274,T(t)+4,num(t),C.muted,11,'start')).join('')+
      ar(252,225,'البداية دائمًا',C.muted,12)+ltr(252,244,'20 °C',C.ink,12)+
      ar(388,33,'الطاقة المطلوبة',C.muted,14)+ltr(388,56,`${num(energy)} kJ`,gaugeColor,17)+
      ar(388,107,'مخزون الطاقة',C.muted,14)+ltr(388,128,'90 kJ',C.ink,13)+
      rect(331,145,114,13,C.line,'none',5)+
      (gaugeW>0?rect(331,145,gaugeW,13,gaugeColor,'none',5):'')+
      ar(388,186,ready?'متبقٍّ من المخزون':'نقص في المخزون',C.muted,13)+
      ltr(388,208,`${num(Math.abs(remaining))} kJ`,gaugeColor,15),
    caption:delta===0?
      'بقيت حرارة الماء عند 20°م. لا يحتاج الماء إلى طاقة لزيادة درجة حرارته هنا لأن الزيادة المطلوبة صفر، حتى لو غيّرنا الكتلة.':
      `ارتفعت حرارة الماء في الحساب من 20 إلى ${num(temp)}°م، أي بمقدار ${num(delta)} درجة. مستوى الماء يوضح الكتلة، والمقياس يوضح درجة الحرارة المستهدفة لا أن التسخين تم فعلًا. ${ready?'الطاقة المتاحة تكفي للوصول إليها في هذا النموذج.':'المخزون لا يكفي للوصول إليها؛ قارن العجز بجانب شريط الطاقة.'}`
  };
}

function thinLens({model,values:[object,focal]}) {
  const image=model.calc(object,focal), magnification=image/object;
  const lens=239, axis=127, x=d=>lens+d*2.12;
  const objectX=x(-object), imageX=x(image), imageH=21*magnification;
  const objectY=axis-21, imageY=axis+imageH;
  const railEnd=x(30);
  const fits=image<=30+1e-9;
  return {
    title:'العدسة المحدّبة: الشاشة في موضع تقاطع الشعاعين',
    svg: ar(100,25,'بعد الجسم',C.muted,14)+ltr(100,47,`dₒ = ${num(object)} cm`,C.ink,15)+
      ar(240,25,'عدسة محدّبة',C.muted,14)+ltr(240,47,`f = ${num(focal)} cm`,C.teal,15)+
      ar(383,25,'بعد الصورة الحقيقية',C.muted,14)+ltr(383,47,`dᵢ = ${num(image)} cm`,C.blue,15)+
      line(30,axis,464,axis,C.line,1.5,'5 4')+
      path(`M ${lens} 72 Q ${lens+15} ${axis} ${lens} 182 Q ${lens-15} ${axis} ${lens} 72 Z`,C.ink,1.5,C.paper)+
      line(imageX,88,imageX,Math.max(168,imageY+5),C.muted,1.5,'3 4')+
      poly([[objectX,objectY],[lens,objectY],[imageX,imageY]],C.blue,2.3)+
      poly([[objectX,objectY],[lens,axis],[imageX,imageY]],C.teal,2.3)+
      arrow(objectX,axis,objectX,objectY,C.ink,2.8)+
      arrow(imageX,axis,imageX,imageY,C.ink,2.8)+disk(imageX,imageY,3.5,C.blue,C.paper)+
      disk(x(-focal),axis,3,C.ink,C.paper)+disk(x(focal),axis,3,C.ink,C.paper)+
      ltr(x(-focal),axis+16,'F',C.muted,11)+ltr(x(focal),axis+16,'F',C.muted,11)+
      line(objectX,axis+7,objectX,154,C.line,1,'3 4')+ar(objectX,173,'الجسم',C.muted,14)+
      ar(98,216,fits?'الموضع ضمن مدى الشاشة':'الموضع أبعد من مدى الشاشة',C.muted,13)+
      line(lens,226,railEnd,226,C.blue,2)+line(lens,221,lens,231,C.blue,1.5)+line(railEnd,221,railEnd,231,C.blue,1.5)+
      ltr((lens+railEnd)/2,247,'30 cm',C.blue,13)+ltr(391,239,`|m| = ${num(magnification)}`,C.ink,16),
    caption:`الشعاع الأزرق يصل إلى العدسة موازيًا للمحور، ثم يمر بالبؤرة F. الشعاع الأخضر يمر بمركز العدسة من دون تغيير اتجاهه. يتلاقيان عند موضع الشاشة المحسوب على بعد ${num(image)} سم، فتظهر صورة مقلوبة مقدار تكبيرها ${num(magnification)}. خط 30 سم يبيّن نهاية سكة الشاشة في المهمة. يمكن للعدسة تكوين صورة أبعد من ذلك.`
  };
}

function beatFrequency({model,values:[first,second]}) {
  const rate=model.calc(first,second);
  const x=t=>55+371*t;
  const y0=121, amplitude=45;
  const upper=Array.from({length:401},(_,i)=>{
    const t=i/400;
    return [x(t),y0-amplitude*Math.abs(Math.cos(Math.PI*rate*t))];
  });
  const lower=upper.map(([px,py])=>[px,2*y0-py]);
  const outline=[...upper,...lower.slice().reverse()].map(([px,py],i)=>
    `${i?'L':'M'} ${r(px)} ${r(py)}`).join(' ')+' Z';
  const peaks=rate>0?Array.from({length:rate+1},(_,i)=>disk(x(i/rate),y0-amplitude,rate>9?2:3.4,C.teal,C.paper)).join(''):'';
  const ticks=[0,.25,.50,.75,1].map(t=>line(x(t),182,x(t),188,C.muted,1)+ltr(x(t),202,num(t),C.muted,11)).join('');
  return {
    title:'ضبط النغمات: ما الذي يقوله غلاف النبض؟',
    svg: ar(123,24,'النغمة المرجعية',C.muted,14)+ltr(123,45,`f₁ = ${num(first)} Hz`,C.ink,15)+
      ar(355,24,'النغمة المختبرة',C.muted,14)+ltr(355,45,`f₂ = ${num(second)} Hz`,C.ink,15)+
      `<g opacity=".15">${path(outline,'none',0,C.blue)}</g>`+
      line(x(0),y0,x(1),y0,C.line,1.2,'4 5')+
      poly(upper,C.blue,2.7)+poly(lower,C.blue,2.7)+peaks+
      (rate===0?ar(240,127,'سعة ثابتة: لا نبضات',C.ink,15):'')+
      line(x(0),182,x(1),182,C.ink,1.2)+ticks+
      ar(389,223,'الزمن بالثواني',C.muted,13)+
      ar(100,242,'معدل النبض',C.muted,14)+ltr(234,243,`|${num(first)} − ${num(second)}| = ${num(rate)} Hz`,C.teal,16),
    caption:rate===0?
      'تردد النغمتين متساوٍ. يبقى غلاف السعة ثابتًا لأننا اخترنا أن تبدأ الموجتان في الطور نفسه. انعدام النبض هنا ليس انعدامًا للصوت.':
      `الرسم يبيّن غلاف سعة الإشارة المركبة لا اهتزازها السريع. بين كل قمتين متتاليتين دورة نبض واحدة: معدلها هنا ${num(rate)} نبضة في الثانية. الشكل يتعلّق بمقدار فرق الترددين، ويبقى كما هو إذا عكسنا أيهما أعلى.`
  };
}

function doubleSlit({model,values:[distance,separation]}) {
  const gap=model.calc(distance,separation);
  const count=1+2*Math.floor((3+1e-9)/gap);
  const plate=108, screen=171+distance*103;
  const sep=12+separation*31, midY=86, startY=midY-sep/2, endY=midY+sep/2;
  const X=mm=>54+(mm+3)*62;
  const bands=Array.from({length:241},(_,i)=>{
    const mm=-3+6*(i+.5)/241;
    const brightness=Math.cos(Math.PI*mm/gap)**2;
    return rect(54+i*372/241,164,372/241+.15,32,'#e1efff','none',0,.08+.92*brightness);
  }).join('');
  const ticks=[-3,-2,-1,0,1,2,3].map(mm=>line(X(mm),196,X(mm),204,C.muted,1)+ltr(X(mm),218,num(mm),C.muted,11)).join('');
  return {
    title:'تداخل شقين: الأهداب داخل نافذة ثابتة حول المركز',
    svg: ar(124,24,'المسافة بين الشقين',C.muted,14)+ltr(124,45,`d = ${num(separation)} mm`,C.ink,14)+
      ar(356,24,'بعد الشاشة عن الشقين',C.muted,14)+ltr(356,45,`L = ${num(distance)} m`,C.ink,14)+
      rect(39,57,402,66,C.paper,C.line,9)+
      line(plate,63,plate,startY-4,C.ink,4)+line(plate,startY+4,plate,endY-4,C.ink,4)+line(plate,endY+4,plate,117,C.ink,4)+
      arrow(57,startY,plate-7,startY,C.teal,2)+arrow(57,endY,plate-7,endY,C.teal,2)+
      line(plate,startY,screen,midY,C.blue,2)+line(plate,endY,screen,midY,C.teal,2)+
      line(screen,65,screen,115,C.ink,3)+disk(screen,midY,3.5,C.teal,C.paper)+
      ar(240,148,'شريط الكاميرا: من −3 إلى +3 مم',C.muted,14)+
      rect(54,164,372,32,'#172742')+bands+ticks+
      line(X(0),149+9,X(0),163,C.teal,1.7)+
      ltr(147,246,`Δx = ${num(gap)} mm`,C.blue,15)+
      ar(335,245,`الأهداب المضيئة: ${num(count)}`,C.ink,14),
    caption:`لوحة الشقين والشاشة أعلاه تخطيطية. أسفلها ترى الشريط الذي تلتقطه الكاميرا: المركز هدب مضيء، وتتكرر الأهداب المضيئة على جانبيه كل ${num(gap)} مم تقريبًا. الإطار ثابت؛ تغيير عدد الأهداب ناتج عن تغيير تباعدها لا عرض الصورة المقصوصة.`
  };
}

function handGenerator({model,values:[turns,rev]}) {
  const peak=model.calc(turns,rev), max=Math.max(200,200*Math.ceil(peak/200));
  const X=t=>211+t*226, y0=104, Y=v=>y0-v*53/max;
  const trace=poly(Array.from({length:401},(_,i)=>{
    const t=i/400;
    return [X(t),Y(peak*Math.sin(2*Math.PI*rev*t))];
  }),C.blue,2.6);
  const tPeak=rev>0?1/(4*rev):0;
  const allowed=rev<=3;
  return {
    title:'المولّد اليدوي: الجهد المتناوب وقمّته',
    svg: ar(112,24,'ملف بين قطبين مغناطيسيين',C.muted,14)+
      rect(39,75,28,66,C.blue,'none',4,.24)+rect(153,75,28,66,C.teal,'none',4,.31)+
      ltr(53,113,'N',C.ink,15)+ltr(167,113,'S',C.ink,15)+
      [84,106,128].map(y=>arrow(71,y,150,y,C.line,1.6)).join('')+
      line(109,64,109,151,C.muted,1.3,'4 4')+
      path('M 89 91 L 122 80 L 127 121 L 96 134 Z',C.ink,2.8)+
      path('M 93 92 L 119 84 L 124 120 L 99 130 Z',C.ink,1.4)+
      (rev>0?path('M 95 62 Q 110 52 127 62',C.teal,2)+arrow(121,59,127,62,C.teal,2):'')+
      ltr(109,171,`N = ${num(turns)}`,C.ink,14)+
      ar(112,194,'عدد اللفات',C.muted,12)+
      ar(322,24,'الجهد في دائرة مفتوحة (ملّيفولت)',C.muted,14)+
      line(X(0),Y(max),X(0),Y(-max),C.ink,1.4)+line(X(0),y0,X(1),y0,C.line,1.4,'5 4')+
      ltr(204,Y(max)+4,'+'+num(max),C.muted,11,'end')+ltr(204,y0+4,'0',C.muted,11,'end')+
      ltr(204,Y(-max)+4,'−'+num(max),C.muted,11,'end')+
      trace+(rev>0?disk(X(tPeak),Y(peak),3.7,C.teal,C.paper):'')+
      line(X(0),166,X(1),166,C.ink,1.2)+
      [0,.25,.50,.75,1].map(t=>line(X(t),166,X(t),171,C.muted,1)+ltr(X(t),184,num(t),C.muted,11)).join('')+
      ar(398,202,'الزمن بالثواني',C.muted,12)+
      ar(119,222,'سرعة الدوران',C.muted,13)+ltr(119,244,`${num(rev)} rev/s`,C.ink,15)+
      ar(348,222,'قمة الجهد',C.muted,13)+ltr(348,244,`${num(peak)} mV`,C.teal,16),
    caption:rev===0?
      'الملف ساكن؛ لا يتغيّر التدفق المغناطيسي فلا يتولد جهد، مهما زاد عدد اللفات. الرسم يقيس الجهد دون حمل، ولا يقدّر القدرة الكهربائية.':
      `هذا منحنى الجهد خلال ثانية واحدة. كل دورة للمقبض تنتج دورة جهد؛ ${num(rev)} دورة/ث تعطي ${num(rev)} هرتز. القمة المعلّمة ${num(peak)} ملّيفولت. ${allowed?'سرعة الدوران لا تتجاوز حدّ المهمة.':'سرعة الدوران تتجاوز حدّ المهمة.'} مقياس الجهد العمودي يتكيّف مع القمة لتظل مرئية.`
  };
}

function expansion({model,values:[length,delta]}) {
  const mm=model.calc(length,delta), gap=3;
  const Z=v=>91+v*18.4;
  const coldEnd=96+length*23.7;
  const guide=Array.from({length:7},(_,i)=>{
    const v=i*3;
    return line(Z(v),193,Z(v),201,C.muted,1)+ltr(Z(v),215,num(v),C.muted,10);
  }).join('');
  const fits=mm<=gap+1e-9;
  return {
    title:'تمدّد الألومنيوم: انظر إلى زيادة الطول لا طول القضيب كله',
    svg: ar(117,25,'الطول قبل التسخين',C.muted,14)+ltr(117,45,`L₀ = ${num(length)} m`,C.ink,14)+
      ar(355,25,'ارتفاع درجة الحرارة',C.muted,14)+ltr(355,45,`ΔT = ${num(delta)} °C`,C.ink,14)+
      rect(53,66,coldEnd-53,30,C.line,C.ink,5)+
      line(52,57,52,102,C.muted,2)+line(coldEnd,59,coldEnd,103,C.blue,1.6,'4 4')+
      ar((53+coldEnd)/2,87,'القضيب',C.ink,13)+
      ar(242,123,'تكبير حركة الطرف بعد التسخين (مم)',C.muted,14)+
      rect(Z(0),145,Z(gap)-Z(0),47,C.teal,'none',0,.16)+
      line(Z(0),144,Z(0),194,C.ink,1.4)+line(Z(gap),143,Z(gap),194,C.teal,1.4,'4 4')+
      (mm>0?arrow(Z(0),175,Z(mm),175,C.blue,2.8):disk(Z(0),175,4,C.blue,C.paper))+
      (mm>0?line(Z(mm),159,Z(mm),191,C.blue,1.7):'')+
      line(Z(0),193,Z(18),193,C.ink,1.3)+guide+
      ltr(340,153,'3 mm',C.teal,13)+ar(340,172,'فجوة المقارنة',C.muted,12)+
      ltr(240,245,`ΔL = ${num(mm)} mm`,C.blue,16),
    caption:delta===0?
      'الحرارة لم ترتفع، فزيادة الطول صفر حتى لو كان القضيب طويلًا. المخطط السفلي يكبّر الزيادة بالملّيمتر؛ رسم القضيب العلوي تخطيطي.':
      `السهم في المخطط المكبّر يبيّن زيادة الطول ${num(mm)} مم، لا الطول الكلي. ${fits?'الزيادة تقع ضمن فراغ 3 مم في المقارنة.':'الزيادة الحرة أكبر من 3 مم؛ الفجوة المرجعية لا تكفي.'} ظلّ 3 مم حدّ للمقارنة، وليس حاجزًا يعبره القضيب في النموذج الحر.`
  };
}

function parallelResistors({model,values:[r1,r2]}) {
  const eq=model.calc(r1,r2), i1=6000/r1, i2=6000/r2, total=i1+i2;
  const xs=[225,376];
  const branch=(x,clr,current)=>line(x,72,x,98,C.ink,2)+line(x,136,x,161,C.ink,2)+
    `<g transform="rotate(90 ${x} 117)">${zigzag(x-19,117,x+19,clr)}</g>`+
    disk(x,72,3.5,C.ink)+disk(x,161,3.5,C.ink)+arrow(x+26,101,x+26,132,clr,1.7+current/30);
  return {
    title:'التوازي: جهد واحد وتياران يلتقيان عند المصدر',
    svg: ar(65,29,'المصدر',C.muted,13)+ltr(65,48,'6 V',C.ink,14)+
      ar(225,29,'الفرع الأول',C.muted,13)+ltr(225,49,`R₁ = ${num(r1)} Ω`,C.blue,14)+
      ar(376,29,'الفرع الثاني',C.muted,13)+ltr(376,49,`R₂ = ${num(r2)} Ω`,C.teal,14)+
      path('M65 108V72H406 M406 161H65V130',C.ink,2.2)+
      line(51,108,79,108,C.ink,2.8)+line(57,130,73,130,C.ink,2.8)+
      branch(xs[0],C.blue,i1)+branch(xs[1],C.teal,i2)+
      ltr(174,127,`${num(i1)} mA`,C.blue,14)+ltr(325,127,`${num(i2)} mA`,C.teal,14)+
      ltr(226,185,'6 V',C.ink,13)+ltr(377,185,'6 V',C.ink,13)+
      arrow(126,72,176,72,C.ink,1.8)+ar(113,219,'تيار المصدر الكلي',C.muted,13)+
      ltr(113,243,`${num(total)} mA`,C.ink,16)+
      ar(345,219,'المقاومة المكافئة',C.muted,13)+ltr(345,243,`${num(eq)} Ω`,C.blue,16),
    caption:`كلا الفرعين عند 6 فولت. تيار الأول ${num(i1)} ملّيامبير، وتيار الثاني ${num(i2)} ملّيامبير، لذلك تيار المصدر الكلي هو مجموعهما، ${num(total)} ملّيامبير. إذا بقي المجموع نفسه، تبقى المقاومة المكافئة، حتى لو تبدّل تيار كل فرع.`
  };
}

function lightDistance({model,values:[power,distance]}) {
  const level=model.calc(power,distance), limit=.12, detected=level>=limit;
  const src=76, receiver=src+distance*64, y0=112, fan=(receiver-src)*.22;
  const area=4*Math.PI*distance*distance;
  const readLevel=value=>new Intl.NumberFormat('en',{maximumFractionDigits:3,useGrouping:false}).format(value);
  return {
    title:'مصباح وكاشف: العبرة بما يصل لكل متر مربع',
    svg: ar(112,27,'قدرة الضوء المنبعث',C.muted,13)+ltr(112,49,`P = ${num(power)} W`,C.ink,15)+
      ar(359,27,'المسافة إلى الكاشف',C.muted,13)+ltr(359,49,`r = ${num(distance)} m`,C.ink,15)+
      `<g opacity="${r(.1+.24*power/21)}">${path(`M ${src} ${y0} L ${r(receiver)} ${r(y0-fan)} L ${r(receiver)} ${r(y0+fan)} Z`,'none',0,C.blue)}</g>`+
      line(src,y0,receiver,y0,C.blue,1.5,'5 4')+
      line(src,y0,receiver,y0-fan,C.blue,1.5)+line(src,y0,receiver,y0+fan,C.blue,1.5)+
      disk(src,y0,9,C.blue,C.paper)+
      line(receiver,y0-15,receiver,y0+15,C.ink,3)+disk(receiver,y0,4,detected?C.teal:C.muted,C.paper)+
      ar(265,194,'العتبة 0.12 واط/م²',C.muted,13)+
      ltr(111,224,`${readLevel(level)} W/m²`,detected?C.teal:C.ink,16)+
      ar(111,246,'الإشعاع عند الكاشف',C.muted,12)+
      ar(352,224,detected?'الكاشف يستجيب':'الكاشف لا يستجيب',detected?C.teal:C.muted,16)+
      ltr(352,246,`4πr² = ${num(area)} m²`,C.ink,13),
    caption:`القطاع الملوّن مجرد مقطع من الانتشار الكروي، لا حزمة موجّهة. عند مسافة ${num(distance)} متر تتوزع قدرة الضوء على مساحة ${num(area)} م². يصل إلى الكاشف ${readLevel(level)} واط/م²؛ ${detected?'تبلغ القراءة عتبة الاستجابة أو تتجاوزها.':'القراءة أدنى من عتبة الاستجابة.'}`
  };
}

function momentumCart({model,values:[m1,m2]}) {
  const common=model.calc(m1,m2), total=m1+m2;
  const momentum=2*m1, beforeKE=2*m1, afterKE=.5*total*common**2;
  const w1=38+m1*16, w2=38+m2*16;
  const left=241-w1/2, right=241+w2/2+4;
  return {
    title:'التحام عربتين: زخم النظام محفوظ والطاقة الحركية تنقص',
    svg: ar(78,25,'قبل التلامس',C.muted,14)+
      ltr(152,53,`m₁ = ${num(m1)} kg`,C.blue,14)+ltr(344,53,`m₂ = ${num(m2)} kg`,C.teal,14)+
      line(39,103,439,103,C.ink,2.1)+cart(152,86,w1,C.blue)+cart(344,86,w2,C.teal)+
      arrow(183,86,227,86,C.blue,2.5)+ltr(247,91,'2 m/s',C.ink,11,'start')+
      ltr(412,91,'0 m/s',C.muted,11)+
      ar(78,132,'بعد الالتحام',C.muted,14)+ltr(242,135,`${num(total)} kg`,C.ink,14)+
      line(39,184,439,184,C.ink,2.1)+cart(left,167,w1,C.blue)+cart(right,167,w2,C.teal)+
      line(238,168,248,168,C.ink,3)+
      arrow(318,167,322+common*33,167,C.blue,2.6)+ltr(425,151,`v = ${num(common)} m/s`,C.blue,13)+
      ar(129,213,'الزخم قبل وبعد',C.muted,13)+ltr(129,237,`${num(momentum)} kg·m/s`,C.ink,14)+
      ar(357,213,'الطاقة الحركية',C.muted,13)+ltr(357,237,`${num(beforeKE)} → ${num(afterKE)} J`,C.teal,14),
    caption:`السهم يدلّ على اتجاه الحركة. زخم النظام ${num(momentum)} كغ·م/ث قبل التصادم وبعده؛ والكتلة المجمّعة تحدد سرعة العربتين الملتحمتين. نقصت الطاقة الحركية بمقدار ${num(beforeKE-afterKE)} جول وتحولت إلى أشكال أخرى كالحرارة والتشوه.`
  };
}

function gasPiston({model,values:[volume,temp]}) {
  const pressure=model.calc(volume,temp), reference=model.calc(1,240);
  const capX=42+volume*48,Y=p=>196-p*.42,X=v=>205+(v-.5)*118;
  const samples=t=>Array.from({length:141},(_,i)=>{
    const v=.5+2*i/140;
    return [X(v),Y(model.calc(v,t))];
  });
  const dots=Array.from({length:16},(_,i)=>{
    const px=45+(capX-50)*((i*.618034+.07)%1);
    const py=86+57*((i*.381966+.2)%1);
    return disk(px,py,2.1,C.teal);
  }).join('');
  return {
    title:'المكبس المثالي: طريقان لمضاعفة الضغط',
    svg: ar(104,27,'كمية الغاز ثابتة',C.muted,14)+ltr(104,50,'0.04 mol',C.ink,14)+
      rect(42,76,capX-42,74,C.teal,'none',2,.17)+dots+
      path('M176 75H42V151H176',C.ink,2)+
      line(capX,76,capX,150,C.ink,4)+line(capX,112,183,112,C.ink,2)+
      ltr(111,174,`V = ${num(volume)} L`,C.ink,14)+ltr(111,195,`T = ${num(temp)} K`,C.teal,14)+
      ar(326,27,'الضغط عند ثبات الحرارة المختارة',C.muted,13)+
      line(X(.5),Y(0),X(2.5),Y(0),C.ink,1.2)+line(X(.5),Y(0),X(.5),Y(320),C.ink,1.2)+
      ltr(199,Y(320)+4,'320',C.muted,10,'end')+ltr(199,Y(0)+4,'0',C.muted,10,'end')+ltr(204,53,'kPa',C.muted,10)+
      Array.from({length:5},(_,i)=>{
        const vol=.5+i*.5;
        return line(X(vol),Y(0),X(vol),Y(0)+5,C.muted,1)+ltr(X(vol),214,num(vol),C.muted,10);
      }).join('')+
      line(X(.5),Y(2*reference),X(2.5),Y(2*reference),C.teal,1.3,'4 5')+
      `<g stroke-dasharray="4 4">${poly(samples(240),C.muted,1.4)}</g>`+
      poly(samples(temp),C.blue,2.6)+
      disk(X(1),Y(reference),3.8,C.paper,C.muted)+disk(X(volume),Y(pressure),4.4,C.teal,C.paper)+
      ltr(132,244,`P = ${num(pressure)} kPa`,C.blue,15)+
      ltr(363,244,`2P₀ = ${num(2*reference)} kPa`,C.teal,13),
    caption:`عدد النقاط لا يتغيّر؛ تحرّك المكبس في الرسم يغيّر الحجم فقط. المنحنى الأزرق عند الحرارة المختارة، والرمادي عند 240 كلفن. النقطة الجوفاء تمثّل أ (1 لتر، 240 كلفن) بضغط ${num(reference)} كيلوباسكال. الخط الأخضر المتقطّع يقع عند ضعف هذا الضغط.`
  };
}

export default {
  'phy-pascal': pascal,
  'phy-buoyancy': buoyancy,
  'phy-newton-cart': newton,
  'phy-momentum-cart': momentumCart,
  'phy-door-torque': doorTorque,
  'phy-pendulum': pendulum,
  'phy-insulation': insulation,
  'phy-water-heating': waterHeating,
  'phy-expansion': expansion,
  'phy-gas-piston': gasPiston,
  'phy-spring': spring,
  'phy-sound-wave': waves,
  'phy-string-frequency': stringFrequency,
  'phy-echo': echo,
  'phy-beat-frequency': beatFrequency,
  'phy-refraction': refraction,
  'phy-thin-lens': thinLens,
  'phy-double-slit': doubleSlit,
  'phy-light-distance': lightDistance,
  'phy-malus': malus,
  'phy-ohm-current': circuit,
  'phy-series-divider': divider,
  'phy-parallel-resistors': parallelResistors,
  'phy-capacitor-charge': capacitor,
  'phy-hand-generator': handGenerator
};
