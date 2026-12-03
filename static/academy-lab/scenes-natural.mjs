// All dimensions are schematic except when explicitly described as proportional.
const ink = 'var(--lab-scene-ink, #16263d)';
const muted = 'var(--lab-scene-muted, #4b6079)';
const blue = 'var(--lab-scene-blue, #3478db)';
const teal = 'var(--lab-scene-teal, #0f9f8a)';
const line = 'var(--lab-scene-line, #a9bdd3)';
const paper = 'var(--lab-scene-paper, #f7fbff)';
const amber = '#df932c';
const num = new Intl.NumberFormat('ar-u-nu-latn', {maximumFractionDigits: 2});
const smallNum = new Intl.NumberFormat('ar-u-nu-latn', {maximumFractionDigits: 5});
const clamp = (n,min,max)=>Math.max(min,Math.min(max,n));
const pct = (n,d)=>clamp(n/d,0,1);
const label = (x,y,text,clr=ink,size=15) => `<text x="${x}" y="${y}" fill="${clr}" text-anchor="middle" font-size="${size}" font-weight="650" direction="rtl">${text}</text>`;
const rect = (x,y,w,h,fill,extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const circle = (x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const segment = (x1,y1,x2,y2,stroke=ink,w=2,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const arrow = (x1,y1,x2,y2,col=ink,w=3) => {
  if (Math.hypot(x2-x1,y2-y1)<1) return '';
  const angle=Math.atan2(y2-y1,x2-x1), h=Math.min(9,Math.hypot(x2-x1,y2-y1)/2);
  const u=[x2-h*Math.cos(angle-0.52),y2-h*Math.sin(angle-0.52)];
  const v=[x2-h*Math.cos(angle+0.52),y2-h*Math.sin(angle+0.52)];
  return segment(x1,y1,x2,y2,col,w)+segment(u[0],u[1],x2,y2,col,w)+segment(v[0],v[1],x2,y2,col,w);
};
const frame = (svg)=>rect(2,2,476,256,paper,`rx="18" stroke="${line}" stroke-opacity=".35"`)+svg;
const badge = (x,y,text,clr=blue)=>rect(x-82,y-18,164,32,clr,'rx="16" opacity=".13"')+label(x,y+4,text,ink,14);
const stars = [[54,29],[101,57],[164,33],[346,34],[411,41],[430,79],[47,104],[366,111],[395,152],[76,168],[45,198],[417,210],[111,205],[355,199]]
 .map(([x,y],i)=>circle(x,y,i%3===0?2.2:1.25,muted,`opacity="${i%3===0?.65:.39}"`)).join('');

function hill({model,values:[rise,run]}) {
  const origin=67, bottom=172, far=origin+116+214*pct(run,1000), top=bottom-104*pct(rise,100);
  const grade=model.calc(rise,run);
  return {title:'الانحدار يقارن الارتفاع بالمسافة الأفقية', caption:'المثلث تخطيطي ومقياسه الرأسي مختلف عن الأفقي. استعمل الطول الأفقي المبيّن بالخط المتقطّع، لا طول الطريق الأزرق المائل.',
    svg:frame(badge(240,36,`الانحدار: ${num.format(grade)}٪`,teal)+
      `<path d="M ${origin} ${bottom} L ${far} ${top} L ${far} ${bottom} Z" fill="${teal}" opacity=".18"/>`+
      segment(origin,bottom,far,top,blue,5)+segment(origin,bottom+4,far,bottom+4,ink,2,'stroke-dasharray="5 5"')+
      (rise>0?segment(far,top,far,bottom,teal,3)+`<path d="M ${far-12} ${bottom} V ${bottom-12} H ${far}" fill="none" stroke="${muted}" stroke-width="1.5"/>`:'')+
      circle(origin,bottom,5,blue)+circle(far,top,5,blue)+
      label((origin+far)/2,197,`المسافة الأفقية: ${num.format(run)} م`,ink,13)+
      label(Math.min(far+35,427),rise===0?151:(top+bottom)/2-4,`${num.format(rise)} م`,ink,14)+
      segment(68,214,412,214,line,1)+label(240,239,`أي ارتفاع ${num.format(grade)} م لكل 100 م أفقيًا`,ink,15))};
}

function seismic({model,values:[lag,vs]}) {
  const d=model.calc(lag,vs), tP=d/6, tS=d/vs;
  const left=72, right=432, fx=t=>left+(right-left)*pct(t,180);
  const timing=(t,y,color)=>{
    const x=fx(t);
    return segment(left,y,right,y,line,2)+segment(left,y,x,y,color,4)+circle(x,y,6,color)
      +segment(x,y+8,x,151,color,1.5,'stroke-dasharray="4 5"');
  };
  const timeTicks=[0,30,60,90,120,150,180].map(t=>{
    const x=fx(t);
    return segment(x,151,x,158,line,1.5)+label(x,176,num.format(t),muted,12);
  }).join('');
  return {title:'المحطة نفسها تسجّل وصولين مختلفين', caption:'كل صف يبدأ وقت حدوث الزلزال، ونقطته الملوّنة تمثّل لحظة الوصول إلى المحطة. محور الزمن ثابت لتقارن المحاولات. الفرق بين الوصولين يساعد في تقدير البُعد، لا اتجاه المصدر، ولا يمثّل مقدار الزلزال.',
    svg:frame(
      badge(137,35,`وصول P: ${num.format(tP)} ث`,blue)+badge(343,35,`وصول S: ${num.format(tS)} ث`,teal)+
      label(42,85,'P',blue,18)+label(42,126,'S',teal,18)+timing(tP,80,blue)+timing(tS,121,teal)+
      segment(left,151,right,151,muted,1.5)+timeTicks+
      label(256,194,'الزمن منذ حدوث الزلزال (ثانية)',muted,12)+
      segment(fx(tP),207,fx(tS),207,amber,4)+
      segment(fx(tP),201,fx(tP),213,amber,2)+segment(fx(tS),201,fx(tS),213,amber,2)+
      label(119,239,`فرق الوصول: ${num.format(lag)} ث`,ink,14)+
      label(350,239,`البُعد المقدّر: ${num.format(d)} كم`,ink,14))};
}

function geothermal({model,values:[depth,gradient]}) {
  const surface=15, temperature=model.calc(depth,gradient), increase=temperature-surface;
  const at=d=>62+d*29, bore=at(depth), scale=t=>260+(t-surface)/225*169;
  const layers=['#e7c48e','#d9a673','#ba7661','#935264'];
  const depthAxis=Array.from({length:6},(_,i)=>{
    const y=at(i);return segment(56,y,65,y,muted,1)+label(43,y+4,num.format(i),ink,11);
  }).join('');
  return {title:'أين تقيس الحرارة، وكم زادت عن سطح الأرض؟',
    caption:'المحور الأيسر يحدد عمق المسبار، والشريط الأيمن يبدأ عند حرارة السطح الثابتة 15 °م. الطبقات اللونية تخطيطية ولا تحدد نوع الصخور أو حرارة باطن الأرض العميق.',
    svg:frame(label(133,34,'عمق المسبار (كم)',ink,14)+
      layers.map((col,i)=>rect(69,at(0)+i*36.25,155,36.25,col,`opacity="${.53+i*.073}"`)).join('')+
      `<path d="M69 62 l25 -9 l22 8 l32 -10 l29 7 l47 -7 v11 H69 Z" fill="${teal}"/>`+
      segment(63,at(0),63,at(5),muted,1)+depthAxis+
      segment(118,48,118,bore,ink,4)+circle(118,bore,8,amber,`stroke="${ink}" stroke-width="2"`)+
      segment(127,bore,213,bore,ink,1.5,'stroke-dasharray="4 3"')+
      label(145,235,`عمق القياس: ${num.format(depth)} كم`,ink,13)+
      label(344,49,'حرارة الصخور المقدّرة',muted,14)+label(344,81,`${num.format(temperature)} °م`,ink,24)+
      label(346,119,`التدرّج: ${num.format(gradient)} °م/كم`,ink,13)+
      label(346,154,`زيادة عن السطح: ${num.format(increase)} °م`,ink,13)+
      segment(260,191,429,191,line,7)+segment(260,191,Math.max(260.001,scale(temperature)),191,amber,7)+
      circle(scale(temperature),191,7,amber)+label(261,215,'15 °م',muted,12)+label(429,215,'240 °م',muted,12))};
}

function orbit({model,values:[axis,mass]}) {
  const year=model.calc(axis,mass), cx=129, cy=125;
  const r=27+54*Math.log1p(axis)/Math.log(11), sr=8+14*Math.sqrt(mass/3);
  const theta=-0.6, px=cx+r*Math.cos(theta), py=cy+r*Math.sin(theta);
  const turn=145*Math.sqrt(pct(year,50)), a=1.12, b=1.48;
  return {title:'ساعة المدار: سنة واحدة تعني دورة كاملة',
    caption:'نموذج مدار دائري للتوضيح؛ رمز النجم يكبر مع الكتلة لا مع قطره الحقيقي. حجم المدار وطول مؤشر المدة مضغوطان بصريًا، فلا تستخدمهما بدل الأرقام المكتوبة.',
    svg:frame(stars+
      label(cx,32,'المدار المشاهد من أعلى',ink,14)+
      circle(cx,cy,r,'none',`stroke="${blue}" stroke-width="2.2" stroke-dasharray="6 5"`)+
      segment(cx,cy,px,py,muted,1.6,'stroke-dasharray="3 4"')+
      circle(cx,cy,sr+5,amber,'opacity=".2"')+circle(cx,cy,sr,amber)+
      arrow(cx+r*Math.cos(a),cy+r*Math.sin(a),cx+r*Math.cos(b),cy+r*Math.sin(b),blue,2)+
      circle(px,py,8,teal,`stroke="${paper}" stroke-width="2"`)+
      label(cx,229,`نصف المحور: ${num.format(axis)} وحدة فلكية`,ink,13)+
      label(343,55,`كتلة النجم: ${num.format(mass)} × الشمس`,ink,14)+
      label(343,101,'مدة دورة واحدة',muted,14)+
      label(343,130,`${num.format(year)} سنة أرضية`,ink,21)+
      segment(271,164,416,164,line,8)+segment(271,164,271+turn,164,teal,8)+
      label(342,198,'من موضع إلى الموضع نفسه',muted,12))};
}

function transit({model,values:[planet,star]}) {
  const depth=model.calc(planet,star), s=37+29*pct(star,160), pr=s*planet/star;
  const signal=(loss)=>83+79*pct(loss,25), lowY=signal(depth);
  return {title:'يقيس التلسكوب نسبة الضوء المحجوب',
    caption:'دائرة التحديد المتقطعة تبرز موضع الكوكب الصغير ولا تمثّل حجمه. المحور الرأسي للضوء المتبقّي ثابت؛ منحنى العبور مبسّط ولا يقدّر مدته أو تأثير اختلاف سطوع سطح النجم.',
    svg:frame(stars+
      label(116,35,'قرصا النجم والكوكب',ink,14)+label(336,35,'الضوء الذي يصل إلى التلسكوب',ink,14)+
      circle(113,121,s+5,amber,'opacity=".12"')+circle(113,121,s,amber)+
      circle(113,121,pr,ink)+circle(113,121,Math.max(3,pr+2),'none',`stroke="${ink}" stroke-width="1.3" opacity=".71" stroke-dasharray="2 2"`)+
      segment(113,121,113+s,121,ink,1.3,'opacity=".46"')+
      segment(231,83,439,83,muted,1.1,'stroke-dasharray="4 4"')+segment(231,162,439,162,line,1.4)+
      arrow(231,171,231,64,muted,1.5)+arrow(231,162,450,162,muted,1.5)+
      label(208,87,'100٪',ink,11)+label(208,166,'75٪',ink,11)+
      `<path d="M237 83 H263 Q278 83 285 ${lowY} H385 Q391 ${lowY} 403 83 H436" fill="none" stroke="${teal}" stroke-width="3.5"/>`+
      circle(334,lowY,4,teal)+label(337,191,'من قبل العبور إلى ما بعده',muted,12)+
      label(114,206,`نصف القطر: ${num.format(planet)} للكوكب`,ink,13)+
      label(114,226,`و${num.format(star)} للنجم (بوحدة الأرض)`,ink,12)+
      badge(341,229,`أقصى تعتيم: ${smallNum.format(depth)}٪`,teal))};
}

function gravity({model,values:[mass,radius]}) {
  const g=model.calc(mass,radius), earth=model.calc(1,1), maxG=model.calc(5,.5);
  const cx=132,cy=116,r=22+38*pct(radius,2.5), arrowLen=6+39*Math.log1p(g)/Math.log1p(maxG);
  const measure=v=>152*Math.log1p(v)/Math.log1p(maxG);
  const ray=(theta)=>{
    const px=t=>cx+Math.cos(theta)*t, py=t=>cy+Math.sin(theta)*t;
    return arrow(px(r+arrowLen+5),py(r+arrowLen+5),px(r+4),py(r+4),blue,2.6);
  };
  return {title:'في أي اتجاه تتسارع الأجسام عند سطح الكوكب؟',
    caption:'تتجه أسهم التسارع نحو مركز الكوكب الكروي مع إهمال الدوران. نقارن القياس عند السطح بجاذبية سطح الأرض؛ أطوال الأسهم والشريطين مضغوطة بصريًا، فاقرأ القيم المكتوبة.',
    svg:frame(stars+
      circle(cx,cy,r,teal,'opacity=".29"')+
      circle(cx,cy,r,'none',`stroke="${teal}" stroke-width="2.5"`)+
      segment(cx,cy,cx+r,cy,ink,1.7,'stroke-dasharray="5 4"')+circle(cx,cy,4,ink)+
      [0,Math.PI,Math.PI*1.5].map(ray).join('')+
      label(127,201,`نصف القطر: ${num.format(radius)} × الأرض`,ink,13)+
      label(127,230,`الكتلة: ${num.format(mass)} × الأرض`,ink,13)+
      label(346,53,'مقارنة تسارع السطح',ink,15)+
      label(346,99,`الأرض: ${num.format(earth)} م/ث²`,ink,14)+
      segment(270,119,422,119,line,8)+segment(270,119,270+measure(earth),119,muted,8)+
      label(346,157,`الكوكب: ${num.format(g)} م/ث²`,ink,14)+
      segment(270,178,422,178,line,8)+segment(270,178,270+measure(g),178,blue,8)+
      label(346,223,`${num.format(g/earth)} × جاذبية سطح الأرض`,ink,13))};
}

function roofRain({model,values:[rain,area]}) {
  const gross=rain*area, total=model.calc(rain,area), loss=gross-total;
  const r=pct(rain,70), w=90+pct(area,250)*160, h=46*pct(total,14000), x=174-w/2;
  const catchW=372*pct(total,17500), lossW=372*pct(loss,17500);
  const drops=Array.from({length:Math.round(29*r)},(_,i)=>{
    const dx=60+(i*79)%250, dy=56+(i*43)%39;
    return segment(dx,dy,dx-4,dy+10,blue,2,`opacity="${.45+i%4*.14}"`);
  }).join('');
  const pipe=`M ${x+w} 128 L 380 141 V 150`;
  return {title:'أين ذهب ماء المطر الذي سقط على السطح؟',
    caption:'نعرض حجمًا لكل واقعة مطر، لا معدل تدفّق كل ثانية. في النموذج يصل 80٪ إلى الخزان، ويضيع 20٪ في الجمع. ارتفاع الماء رمزي ولا يعني أن للخزان سعة محدّدة.',
    svg:frame(
      badge(123,35,`السقف: ${num.format(area)} م² أفقية`,teal)+badge(356,35,`المطر: ${num.format(rain)} ملم`,blue)+drops+
      rect(x+8,126,w-16,56,line,'rx="5" opacity=".38"')+
      `<path d="M ${x} 128 L 174 96 L ${x+w} 128 Z" fill="${ink}" opacity=".85"/>`+
      rect(163,148,22,34,paper,'rx="3" opacity=".72"')+
      `<path d="${pipe}" fill="none" stroke="${muted}" stroke-width="5" stroke-linejoin="round" opacity=".74"/>`+
      (total>0?`<path d="${pipe}" fill="none" stroke="${blue}" stroke-width="2.5" stroke-dasharray="4 4" stroke-linejoin="round"/>`:'')+
      rect(347,151,68,51,teal,'rx="8" opacity=".13"')+rect(350,200-h,62,h,teal,'rx="2" opacity=".65"')+
      rect(347,151,68,51,'none',`rx="8" stroke="${teal}" stroke-width="2.5"`)+
      label(174,201,`سقط على السطح: ${num.format(gross)} لتر`,ink,14)+
      rect(54,207,372,15,line,'rx="4" opacity=".23"')+rect(54,207,catchW,15,teal)+rect(54+catchW,207,lossW,15,amber)+
      circle(58,240,5,teal)+label(155,244,`في الخزان: ${num.format(total)} لتر`,ink,13)+
      circle(267,240,5,amber)+label(354,244,`فاقد: ${num.format(loss)} لتر`,ink,13))};
}

function lake({model,values:[rain,evap]}) {
  const diff=model.calc(rain,evap), startY=146, water=startY-diff/80*52;
  const left=y=>47+(y-88)*90/119, right=y=>434-(y-88)*86/119;
  const drops=Array.from({length:Math.round(rain/8)},(_,i)=>{
    const x=103+(i*37)%140,y=57+(i*29)%23;
    return segment(x,y,x-5,y+11,blue,2,'opacity=".8"');
  }).join('');
  const vapour=Array.from({length:Math.ceil(evap/20)},(_,i)=>{
    const x=268+i*20, y2=Math.max(54,water-19-evap*.35);
    return arrow(x,water-4,x,y2,amber,2.25);
  }).join('');
  const status=diff>0?'ارتفاع':diff<0?'هبوط':'لا تغيّر';
  const mark=diff===0?'':arrow(238,startY,238,water,ink,1.8);
  return {title:'المطر والتبخّر يغيّران المنسوب في اتجاهين متعاكسين',
    caption:'الخط المتقطع يحدّد المنسوب في بداية كل حالة. الأسهم البرتقالية تمثّل التبخّر. المشهد يقارن التغير الرأسي بالمليمتر لا أحجام المياه الكلية في بحيرة حقيقية.',
    svg:frame(
      `<path d="M47 88 L137 207 H348 L434 88 V216 H47 Z" fill="${ink}" opacity=".18"/>`+
      `<path d="M ${left(water)} ${water} H ${right(water)} L348 207 H137 Z" fill="${blue}" opacity=".35"/>`+
      segment(left(startY),startY,right(startY),startY,ink,1.5,'stroke-dasharray="5 5"')+
      segment(left(water),water,right(water),water,blue,2.5)+mark+
      drops+vapour+badge(125,34,`مطر: ${num.format(rain)} ملم`,blue)+badge(355,34,`تبخّر: ${num.format(evap)} ملم`,teal)+
      label(113,226,'الخط المتقطع: البداية',muted,12)+
      badge(329,231,diff===0?'لا تغيّر: 0 ملم':`${status}: ${num.format(Math.abs(diff))} ملم`,teal))};
}

function solar({model,values:[area,sun]}) {
  const output=model.calc(area,sun), incident=area*sun, blocks=Math.ceil(area/5), intensity=pct(sun,8);
  const usedW=354*pct(output,320), receivedW=354*pct(incident,320);
  const rays=Array.from({length:5},(_,i)=>{
    const a=-.7+i*.32, x=81,y=87;
    return segment(x+24*Math.cos(a),y+24*Math.sin(a),x+(37+15*intensity)*Math.cos(a),
      y+(37+15*intensity)*Math.sin(a),amber,2.8,`opacity="${.24+intensity*.76}"`);
  }).join('');
  const panels=Array.from({length:blocks},(_,i)=>{
    const x=152+(i%4)*69,y=80+Math.floor(i/4)*39, w=54*(area-i*5>=5?1:(area-i*5)/5);
    return `<path d="M${x+8} ${y} h${w} l-8 29 h-${w} Z" fill="${blue}" opacity="${.53+.29*intensity}" stroke="${ink}" stroke-width="1.2"/>`+
      (w>15?segment(x+4,y+14.5,x+w+4,y+14.5,paper,1):'')+
      (w>26?segment(x+8+w/2,y,x+w/2,y+29,paper,1):'');
  }).join('');
  return {title:'كم من ضوء يوم كامل يصبح كهرباء؟',
    caption:'تشير مساحة الألواح المرسومة إلى المساحة المختارة. الشريط يجمع الطاقة اليومية الساقطة، ويظهر الجزء المتحوّل إلى كهرباء باللون الأخضر. النموذج ثابت الكفاءة ولا يقدّر إنتاج اللحظة أو أثر الظل.',
    svg:frame(badge(124,31,`مساحة الألواح: ${num.format(area)} م²`,teal)+
      badge(356,31,`إشعاع يومي: ${num.format(sun)} ك.و.س/م²`,blue)+
      circle(81,87,22,amber,`opacity="${.49+.51*intensity}"`)+rays+panels+
      label(240,175,`الطاقة الساقطة على الألواح: ${num.format(incident)} ك.و.س في اليوم`,ink,14)+
      rect(63,190,354,17,line,'rx="4" opacity=".24"')+rect(63,190,receivedW,17,amber,'opacity=".47"')+
      rect(63,190,usedW,17,teal)+circle(92,237,5,teal)+
      label(189,242,`كهرباء: ${num.format(output)} ك.و.س/يوم`,ink,14)+
      label(368,242,'كفاءة التحويل: 20٪',ink,13))};
}

function reflect({model,values:[sun,reflected]}) {
  const heat=model.calc(sun,reflected), returned=sun-heat, R=reflected/100;
  const barX=52, barW=376, reflectX=barW*pct(returned,1000), absorbedX=barW*pct(heat,1000);
  const warm='#c85848';
  return {title:'ميزانية الإشعاع عند سطح معتم',caption:'السهم الأصفر يسقط على السطح، والأزرق يرتد منه. تحت الرسم، مجموع الجزأين الملونين يساوي الإشعاع الساقط. الأحمر يمثّل ما يمتصه السطح، لا ضوءًا يعبر السقف، ولا يحسب النموذج درجة حرارته.',
    svg:frame(
      label(130,37,`ساقط: ${num.format(sun)} واط/م²`,ink,14)+
      label(350,37,`معامل الانعكاس: ${num.format(reflected)}٪`,ink,14)+
      arrow(144,60,233,119,amber,3+8*pct(sun,1000))+arrow(241,118,324,63,blue,2+9*pct(returned,1000))+
      segment(237,62,237,130,muted,1.5,'stroke-dasharray="4 5"')+
      rect(86,126,308,22,ink,`rx="6" opacity="${.17+(1-R)*.72}"`)+
      rect(86,126,308,22,'none',`rx="6" stroke="${muted}" stroke-width="1.5"`)+
      label(240,174,'تقسيم القدرة الشمسية الساقطة لكل متر مربع',muted,13)+
      rect(barX,190,barW,20,line,'rx="4" opacity=".24"')+
      rect(barX,190,reflectX,20,blue)+rect(barX+reflectX,190,absorbedX,20,warm)+
      circle(61,233,6,blue)+label(151,238,`منعكس: ${num.format(returned)} واط/م²`,ink,13)+
      circle(263,233,6,warm)+label(355,238,`ممتص: ${num.format(heat)} واط/م²`,ink,13))};
}


function mapScale({model,values:[length,scale]}) {
  const km=model.calc(length,scale), end=92+291*pct(length,20), center=(92+end)/2;
  const grid=Array.from({length:8},(_,i)=>segment(63+50*i,45,63+50*i,185,line,1,'opacity=".24"')).join('')+
    Array.from({length:4},(_,i)=>segment(43,49+42*i,437,49+42*i,line,1,'opacity=".24"')).join('');
  return {title:'خريطة مصغّرة ومسافة على الأرض',caption:'الخط الأزرق قياس مستقيم على الورق، لا طريق المشي. عند تثبيت طول الخط ورفع مقام المقياس تتغيّر المسافة الحقيقية؛ موقع العلامتين على الورقة لا يتغيّر.',
    svg:frame(grid+
      `<path d="M41 73 Q115 37 185 76 T310 67 T437 76 M38 162 Q148 180 203 145 T342 153 T441 157" fill="none" stroke="${teal}" stroke-width="4" opacity=".37"/>`+
      `<path d="M43 132 Q93 153 116 118 T196 97 T292 140 T436 95" fill="none" stroke="${muted}" stroke-width="4" stroke-dasharray="7 5" opacity=".41"/>`+
      label(240,31,`المقياس: 1 إلى ${num.format(scale*1000)}`,ink,14)+
      segment(92,128,end,128,blue,4)+circle(92,128,6,blue)+circle(end,128,6,blue)+
      label(92,110,'أ',ink,14)+label(end,110,'ب',ink,14)+
      label(center,151,`${num.format(length)} سم`,ink,14)+
      badge(240,225,`على الأرض: ${num.format(km)} كم`,teal))};
}

function porosity({model,values:[volume,percent]}) {
  const water=model.calc(volume,percent), side=57+73*Math.cbrt(pct(volume,500)), x=129-side/2, y=123-side/2;
  const pores=Array.from({length:Math.round(percent/2)},(_,i)=>{
    const order=(i*11)%25, px=x+(order%5+.5)*side/5, py=y+(Math.floor(order/5)+.5)*side/5;
    return circle(px,py,side/24,blue,`stroke="${paper}" stroke-width="1"`);
  }).join('');
  const fill=95*pct(water,250);
  return {title:'فراغات داخل العينة، لا خارجها',caption:'النقاط الزرقاء ترمز إلى نسبة الفراغات ولا تمثّل عدًّا حقيقيًا للمسام. الأنبوب المدرّج يبيّن كمية الماء اللازمة لملء هذه الفراغات إذا كانت متّصلة.',
    svg:frame(
      label(129,35,`عينة: ${num.format(volume)} سم³`,ink,14)+
      rect(x,y,side,side,amber,`rx="14" opacity=".36" stroke="${muted}" stroke-width="3"`)+pores+
      label(129,218,`المسامية: ${num.format(percent)}٪`,ink,15)+
      arrow(218,125,280,125,muted,2)+
      label(352,37,'ماء يملأ الفراغات',ink,15)+
      rect(318,67,68,134,blue,'rx="11" opacity=".12"')+
      rect(319,199-fill,66,fill,blue,'rx="4" opacity=".66"')+
      rect(318,67,68,134,'none',`rx="11" stroke="${blue}" stroke-width="2"`)+
      Array.from({length:5},(_,i)=>segment(372,199-i*19,386,199-i*19,muted,1)).join('')+
      label(353,231,`${num.format(water)} مل`,ink,15))};
}

function dew({model,values:[air,rh]}) {
  const point=model.calc(air,rh), scale=t=>57+(t+20)/70*365;
  const p=scale(point), a=scale(air), gap=air-point;
  const ticks=[-20,-10,0,10,20,30,40,50].map(t=>
    segment(scale(t),126,scale(t),137,line,1)+label(scale(t),155,num.format(t),muted,12)
  ).join('');
  return {title:'كم تحتاج إلى تبريد الهواء حتى يتشبّع؟',
    caption:'اتبع الفرق بين المؤشرين: يتكثّف الماء على سطح عندما يبرد سطحه بما يكفي لبلوغ درجة الندى. عند رطوبة 100٪ يلتقي المؤشران؛ لا يعني هذا أن كل سطح عليه قطرات.',
    svg:frame(badge(240,30,`الرطوبة: ${num.format(rh)}٪`,teal)+
      label(118,68,`الندى: ${num.format(point)} °م`,blue,14)+
      label(352,68,`الهواء: ${num.format(air)} °م`,ink,14)+
      segment(57,126,422,126,line,3)+ticks+
      segment(p,126,p,92,blue,3)+circle(p,103,7,blue)+
      segment(a,126,a,111,amber,4)+circle(a,117,6,amber)+
      (gap>0.05?arrow(a,183,p,183,blue,2):circle(p,183,4,blue))+
      label(240,213,`التبريد المطلوب: ${num.format(gap)} °م`,ink,15)+
      label(240,235,'الحرارة على المحور بالدرجة المئوية',muted,12))};
}

function parallax({model,values:[basis,angle]}) {
  const d=model.calc(basis,angle);
  const half=28+103*pct(basis,2), starX=240, baseY=189;
  const h=41+99*Math.log1p(d)/Math.log(81), sy=baseY-h;
  const left=starX-half, right=starX+half;
  return {title:'نجم واحد يُرصد من موقعين',caption:'يلتقي خطّا النظر عند النجم نفسه، ويبدأ كل منهما من موقع رصد مختلف. الزاوية المرسومة مكبّرة للتوضيح، بينما القيمة المكتوبة هي الزاوية الفلكية.',
    svg:frame(stars+
      segment(left,baseY,starX,sy,blue,2)+segment(right,baseY,starX,sy,teal,2)+
      segment(starX,baseY,starX,sy,line,2,'stroke-dasharray="4 5"')+
      segment(left,baseY,right,baseY,ink,2)+
      `<path d="M ${starX} ${sy+24} Q ${starX+8} ${sy+26} ${starX+half*.25} ${sy+Math.min(38,h*.25)}" fill="none" stroke="${amber}" stroke-width="2.5"/>`+
      `<path d="M240 ${sy-10} l2 7 l8 3 l-8 2 l-2 8 l-2 -8 l-8 -2 l8 -3 Z" fill="${amber}"/>`+
      circle(left,baseY,7,blue)+circle(right,baseY,7,teal)+
      label(112,37,`الزاوية: ${smallNum.format(angle)} ث قوسية`,ink,13)+
      label(366,37,`المسافة: ${num.format(d)} فرسخ`,ink,13)+
      label(left,211,'الرصد أ',ink,12)+label(right,211,'الرصد ب',ink,12)+
      label(240,236,`نصف خط الأساس: ${num.format(basis)} وحدة فلكية`,ink,14))};
}

function trees({model,values:[area,coverage]}) {
  const covered=model.calc(area,coverage), count=coverage/2, cell=32;
  const grid=Array.from({length:50},(_,i)=>{
    const col=i%10, row=Math.floor(i/10), x=81+col*cell, y=58+row*26;
    const active=(i*17)%50<count;
    return rect(x,y,cell-3,23,active?teal:line,`rx="3" opacity="${active?.68:.28}"`)+
      (active?circle(x+14,y+10,6,teal,`stroke="${paper}" stroke-width="1"`):'');
  }).join('');
  return {title:'حيّ كامل في شبكة من أعلى',caption:'كل خانة تمثّل 2٪ من مساحة الحي. الخانات الخضراء تُحصي الغطاء الشجري من أعلى، بصرف النظر عن اتجاه ظل الشمس. تكبير الحي يزيد مساحة الخانة ولا يغيّر النسبة.',
    svg:frame(label(240,36,`حيّ مساحته ${num.format(area)} هكتار · غطاء شجري ${num.format(coverage)}٪`,ink,15)+
      grid+badge(240,221,`${num.format(covered)} م² مغطاة`,teal))};
}

function plates({model,values:[rate,years]}) {
  const km=model.calc(rate,years);
  const half=13+122*Math.sqrt(pct(km,9600)), l=240-half,r=240+half;
  const rock=(edge,side)=>{
    const inland=side==='west'?38:442, sign=side==='west'?-1:1;
    return `<path d="M${inland},105 H${edge+sign*20} L${edge},125 V171 H${inland} Z" fill="${amber}" stroke="${muted}" stroke-width="2" opacity=".67"/>`+
      segment(inland,156,edge,156,paper,3,'opacity=".55"');
  };
  return {title:'كيف تتسع الفجوة بين صفيحتين على زمن طويل؟',
    caption:'الفجوة الزرقاء ترمز إلى التباعد الكلي منذ البداية، ولا تعرض التضاريس الفعلية للمحيط. مقياسها البصري مضغوط؛ الرقم بالكيلومتر هو نتيجة النموذج.',
    svg:frame(badge(124,37,`المعدل: ${num.format(rate)} سم/سنة`,blue)+badge(356,37,`الزمن: ${num.format(years)} مليون سنة`,teal)+
      rect(38,105,404,66,blue,'rx="8" opacity=".24"')+rock(l,'west')+rock(r,'east')+
      arrow(224,83,165,83,muted,2)+arrow(256,83,315,83,muted,2)+
      segment(l,183,l,200,blue,1.5)+segment(r,183,r,200,blue,1.5)+segment(l,193,r,193,blue,3)+
      badge(240,229,`${num.format(km)} كم تباعدًا`,teal))};
}

function starlight({model,values:[luminosity,distance]}) {
  const flux=model.calc(luminosity,distance), detectorX=132+27*distance;
  const signal=303*Math.log1p(18*flux)/Math.log1p(360), strength=pct(luminosity,20);
  const cx=82,cy=116;
  const rays=[-.21,-.105,0,.105,.21].map(slope=>segment(cx+19,cy+slope*19,detectorX,cy+slope*(detectorX-cx),amber,
    1.2+1.6*strength,`opacity="${.35+.6*strength}"`)).join('');
  return {title:'يتوزع الضوء على مساحة أكبر كلما ابتعد الكاشف',
    caption:'يمثّل الرمز نجمًا صغيرًا مقارنةً ببُعده، والخطوط تشرح انتشار الضوء ولا تمثّل عدّ الفوتونات. الكاشف ثابت الحجم؛ شريط التدفق مضغوط بصريًا كي تظهر القيم الصغيرة.',
    svg:frame(stars+
      badge(121,31,`اللمعان: ${num.format(luminosity)} مرة`,teal)+badge(355,31,`البعد: ${num.format(distance)} مرة`,blue)+
      circle(cx,cy,27,amber,`opacity="${.17+.38*strength}"`)+circle(cx,cy,16,amber)+rays+
      rect(detectorX-5,98,10,36,blue,'rx="4"')+label(detectorX,181,'الكاشف',ink,14)+
      segment(75,215,378,215,line,12)+segment(75,215,75+signal,215,teal,12)+
      label(240,245,`التدفق الضوئي النسبي: ${smallNum.format(flux)} مرة`,ink,14))};
}

function marsSignal({model,values:[distance,processing]}) {
  const total=model.calc(distance,processing), leg=(total-processing)/2;
  const earthX=95, marsX=246+68*pct(distance-.4,2.2);
  const start=51, span=378, travelW=span*leg/64, processW=span*processing/64;
  return {title:'رسالة تذهب، ومسبار يجهّز الرد، وإشارة تعود',
    caption:'أزرق للذهاب، وبرتقالي للتجهيز، وأخضر للعودة. جزآ السفر متساويان في هذا النموذج. مواقع الكوكبين في الرسم رمزية؛ شريط الزمن السفلي على مقياس ثابت لتقارن المحاولات.',
    svg:frame(stars+badge(240,32,`الانتظار الكلّي: ${num.format(total)} دقيقة`,teal)+
      circle(earthX,102,22,blue,'opacity=".24"')+circle(earthX,102,15,blue)+
      circle(marsX,102,18,amber,'opacity=".23"')+circle(marsX,102,12,amber)+
      arrow(earthX+25,85,marsX-22,85,blue,3)+arrow(marsX-22,114,earthX+25,114,teal,3)+
      label(earthX,143,'الأرض',ink,13)+label(marsX,143,'المسبار',ink,13)+
      label(104,173,`ذهاب: ${num.format(leg)} د`,ink,13)+
      label(240,173,`تجهيز: ${num.format(processing)} د`,ink,13)+
      label(378,173,`عودة: ${num.format(leg)} د`,ink,13)+
      rect(start,187,span,15,line,'rx="4" opacity=".26"')+rect(start,187,travelW,15,blue)+
      rect(start+travelW,187,processW,15,amber)+rect(start+travelW+processW,187,travelW,15,teal)+
      [0,16,32,48,64].map(t=>{
        const x=start+span*t/64;
        return segment(x,205,x,211,muted,1)+label(x,227,num.format(t),muted,12);
      }).join('')+
      label(240,247,'الدقائق منذ إرسال السؤال',muted,12))};
}

function windTurbine({model,values:[speed,area]}) {
  const power=model.calc(speed,area), powerMax=model.calc(14,600);
  const cx=237, cy=112, radius=19+53*Math.sqrt(pct(area,600));
  const windLen=35+76*pct(speed-3,11), powerWidth=350*Math.log1p(power)/Math.log1p(powerMax);
  const rotor=[0,120,240].map(a=>
    `<path d="M ${cx-4} ${cy+3} Q ${cx-7} ${cy-radius*.35} ${cx+2} ${cy-radius} Q ${cx+12} ${cy-radius*.74} ${cx+4} ${cy-3} Z" transform="rotate(${a} ${cx} ${cy})" fill="${teal}" stroke="${ink}" stroke-width="1.35"/>`
  ).join('');
  return {title:'مساحة تمر بها الرياح وقدرة يلتقطها التوربين',
    caption:'الدائرة المتقطّعة هي قرص مرور الشفرات كما نراه من الأمام. طول أسهم الرياح يرمز إلى السرعة، لا إلى طول مسارها. شريط القدرة غير خطي لتمييز القراءات الصغيرة؛ الرقم المكتوب هو الناتج بالكيلوواط.',
    svg:frame(
      badge(119,31,`الرياح: ${num.format(speed)} م/ث`,blue)+badge(361,31,`مساحة القرص: ${num.format(area)} م²`,teal)+
      [83,106,129].map(y=>arrow(47,y,47+windLen,y,blue,2+pct(speed,14)*2)).join('')+
      label(99,156,'مؤشّر السرعة',muted,12)+
      `<path d="M ${cx-8} 176 L ${cx-4} 119 H ${cx+4} L ${cx+8} 176 Z" stroke="${muted}" fill="${line}" stroke-width="2"/>`+
      circle(cx,cy,radius+5,teal,'opacity=".13"')+
      circle(cx,cy,radius+5,'none',`stroke="${teal}" stroke-width="2" stroke-dasharray="5 4"`)+rotor+
      circle(cx,cy,7,paper,`stroke="${ink}" stroke-width="2"`)+
      segment(197,188,277,188,line,1.8)+
      label(379,124,'القدرة التقريبية',muted,13)+label(379,147,`${num.format(power)} ك.و`,ink,18)+
      segment(65,216,415,216,line,10)+segment(65,216,65+powerWidth,216,teal,10)+
      label(240,245,'شريط القدرة · مقياس غير خطي',muted,12))};
}

function densityPlanet({model,values:[mass,radius]}) {
  const density=model.calc(mass,radius), maxDensity=model.calc(4,.7);
  const cx=124,cy=122, earthR=33, r=earthR*radius;
  const power=155*Math.log1p(density)/Math.log1p(maxDensity);
  return {title:'كيف تغيّر كتلة الكرة وحجمها متوسط الكثافة؟',
    caption:'الدائرة المتقطّعة تبيّن نصف قطر الأرض للمقارنة. حجم الكرة ثلاثي الأبعاد؛ المساحة التي تراها هنا ليست حجمها. لون الرسم لا يحدد تركيب الجسم، وشريط الكثافة غير خطي.',
    svg:frame(stars+
      label(125,34,'مقارنة الأحجام',ink,15)+
      circle(cx,cy,r+6,blue,'opacity=".12"')+circle(cx,cy,r,blue,'opacity=".56"')+
      `<path d="M${cx-r*.65} ${cy-r*.36} Q${cx} ${cy-r*.72} ${cx+r*.61} ${cy-r*.37} M${cx-r*.63} ${cy+r*.34} Q${cx} ${cy+r*.74} ${cx+r*.57} ${cy+r*.36}" fill="none" stroke="${paper}" stroke-width="3" opacity=".75"/>`+
      circle(cx,cy,earthR,'none',`stroke="${ink}" stroke-width="2" stroke-dasharray="4 4"`)+
      segment(cx,cy,cx+r,cy,ink,2)+circle(cx,cy,3,ink)+circle(cx+r,cy,4,blue,`stroke="${paper}" stroke-width="1.5"`)+
      label(126,223,`نصف القطر: ${num.format(radius)} × الأرض`,ink,13)+
      label(338,50,`الكتلة: ${num.format(mass)} × الأرض`,ink,15)+
      label(337,79,`الحجم: ${num.format(radius**3)} × الأرض`,ink,15)+
      label(335,118,'متوسط الكثافة',muted,14)+
      label(335,150,`${num.format(density)} غ/سم³`,ink,22)+
      segment(257,180,412,180,line,8)+segment(257,180,257+power,180,teal,8)+
      label(335,221,'الكتلة ÷ الحجم',muted,14))};
}

function wasteSorting({model,values:[mass,diverted]}) {
  const leftover=model.calc(mass,diverted), other=mass-leftover;
  const split=(x,y1,y2,c)=>arrow(240,y1,x,y2,c,2+5*pct(mass,150));
  const bin=(x,kg,paint)=>{
    const h=51*pct(kg,150), bottom=189;
    return rect(x-45,130,90,62,line,'rx="5" opacity=".3"')+
      rect(x-41,bottom-h,82,h,paint,'rx="2" opacity=".72"')+
      `<path d="M ${x-47} 126 H ${x+47} M ${x-12} 126 V 120 H ${x+12} V 126" fill="none" stroke="${paint}" stroke-width="3" stroke-linecap="round"/>`;
  };
  return {title:'إجمالي واحد ينقسم بين مسارين', caption:'مستوى التعبئة في الوعاءين يقارن الكتلتين على التدريج نفسه؛ لا يدلّ على حجم النفايات أو سعة الوعاء. المسار الآخر يمثّل التحويل عن الحاوية العامة، ولا يضمن إعادة التدوير.',
    svg:frame(badge(240,31,`قبل الفرز: ${num.format(mass)} كغ`,teal)+
      label(240,72,`نسبة التحويل: ${num.format(diverted)}٪`,ink,15)+
      split(124,86,112,blue)+split(356,86,112,teal)+
      bin(124,leftover,blue)+bin(356,other,teal)+
      label(124,211,'متبقٍّ في الحاوية العامة',ink,13)+label(356,211,'محوَّل إلى مسار آخر',ink,13)+
      label(124,238,`${num.format(leftover)} كغ`,ink,16)+label(356,238,`${num.format(other)} كغ`,ink,16))};
}

function slopeAir({model,values:[elevation,gradient]}) {
  const valley=25, summit=model.calc(elevation,gradient), base=186, peak=base-113*pct(elevation,4);
  const fy=t=>180-(t+15)/40*104;
  const scaleTicks=[-15,-5,5,15,25].map(t=>{
    const y=fy(t);
    return segment(351,y,362,y,muted,1.3)+label(392,y+4,`${num.format(t)} °م`,muted,12);
  }).join('');
  return {title:'من دفء الوادي إلى درجة حرارة الهواء في القمة',
    caption:'نغيّر الارتفاع ومعدل تبريد الهواء مع ثبات حرارة الوادي عند 25 °م. الجبل تخطيطي ويمثّل فرق الارتفاع عن الوادي، لا ارتفاعه عن سطح البحر.',
    svg:frame(
      label(131,32,`فرق الارتفاع: ${num.format(elevation)} كم`,ink,14)+
      label(354,32,`التبريد: ${num.format(gradient)} °م/كم`,ink,14)+
      `<path d="M48 ${base} L95 ${base-(base-peak)*.43} L147 ${peak} L186 ${peak+(base-peak)*.48} L221 ${base} Z" fill="${teal}" opacity=".29" stroke="${teal}" stroke-width="2"/>`+
      segment(43,base,232,base,muted,1.2)+
      (elevation>0?segment(147,peak,147,base,ink,1.5,'stroke-dasharray="5 4"'):'')+
      circle(50,base,5,amber)+circle(147,peak,6,blue)+
      label(52,214,'الوادي',ink,13)+label(146,peak-12,'القمة',ink,13)+
      segment(353,76,353,180,line,2)+scaleTicks+
      circle(353,76,5,amber)+circle(338,fy(summit),6,blue)+segment(321,fy(summit),332,fy(summit),blue,1.5)+
      label(340,211,`الوادي 25 °م • أبرد بـ ${num.format(valley-summit)} °م`,ink,13)+
      badge(340,241,`القمة: ${num.format(summit)} °م`,teal))};
}

function applianceEnergy({model,values:[watts,hours]}) {
  const energy=model.calc(watts,hours), cx=94,cy=110;
  const x0=207,x1=444,y0=201,y1=72, end=x0+(x1-x0)*pct(hours,24), top=y0-(y0-y1)*pct(watts,600);
  const blades=[0,120,240].map(a=>
    `<path d="M91 113 Q87 98 97 78 Q111 84 100 104 L97 113 Z" fill="${blue}" stroke="${paper}" stroke-width="1" transform="rotate(${a} ${cx} ${cy})"/>`
  ).join('');
  const timeTicks=[0,6,12,18,24].map(t=>{
    const x=x0+(x1-x0)*t/24;
    return segment(x,y0,x,y0+7,muted,1)+label(x,y0+23,num.format(t),muted,11);
  }).join('');
  const powerTicks=[0,300,600].map(t=>{
    const y=y0-(y0-y1)*t/600;
    return segment(x0-5,y,x1,y,line,1,'stroke-dasharray="4 4"')+label(x0-21,y+4,num.format(t),muted,11);
  }).join('');
  return {title:'الطاقة هي مساحة الرسم: القدرة × الزمن',
    caption:'عرض المستطيل هو عدد ساعات التشغيل وارتفاعه القدرة الثابتة. حاصل الضرب بالواط·ساعة نقسمه على 1000 لنقرأ الطاقة بالكيلوواط·ساعة. منحنى اليوم يبدأ من لحظة تشغيل المروحة في النموذج.',
    svg:frame(
      badge(125,35,`القدرة: ${num.format(watts)} واط`,blue)+badge(357,35,`التشغيل: ${num.format(hours)} ساعة`,teal)+
      circle(cx,cy,40,blue,'opacity=".13"')+circle(cx,cy,38,'none',`stroke="${blue}" stroke-width="2"`)+
      blades+circle(cx,cy,7,teal)+
      segment(cx,151,cx,171,muted,4)+segment(cx-21,174,cx+21,174,muted,4)+
      label(cx,192,hours===0?'لا تشغيل':'وقت تشغيل',muted,12)+
      label(211,57,'واط',muted,12)+powerTicks+
      rect(x0,top,end-x0,y0-top,teal,'opacity=".38"')+
      (hours>0?segment(x0,top,end,top,teal,3)+segment(end,top,end,y0,teal,2,'stroke-dasharray="4 4"'):'')+
      arrow(x0,y0,x1+8,y0,ink,1.6)+arrow(x0,y0,x0,y1-6,ink,1.6)+timeTicks+
      label(323,244,'الوقت (ساعة)',muted,12)+
      badge(104,236,`${num.format(energy)} ك.و.س يوميًا`,teal))};
}

function angularDisk({model,values:[diameter,distance]}) {
  const angle=model.calc(diameter,distance), observerX=53, axisY=118;
  const bodyX=137+103*pct(distance-100,500), bodyR=7+24*pct(diameter,6000);
  const gap=bodyX-observerX, tangentX=bodyX-bodyR**2/gap, tangentDY=bodyR*Math.sqrt(1-(bodyR/gap)**2);
  const tangentAngle=Math.asin(bodyR/gap), arcR=31, arcX=observerX+arcR*Math.cos(tangentAngle);
  const arcY=arcR*Math.sin(tangentAngle), diskR=50*pct(angle,3.5), referenceR=50*.5/3.5;
  return {title:'الزاوية بين طرفي قرص كما يراه الراصد',
    caption:'المشهد الأيسر يوضح خطّي النظر من الراصد إلى طرفي الجسم؛ المسافة والقطر فيه تخطيطيان. يمينًا تُقارن الأقراص على مقياس زاوي ثابت، ويبيّن الخط المتقطّع حلقة مرجعية قطرها 0.5 درجة.',
    svg:frame(
      label(140,32,'من الجانب: الراصد والجسم',ink,14)+label(360,32,'قرص الجسم في السماء',ink,14)+
      segment(287,49,287,191,line,1.2)+
      segment(observerX,axisY,bodyX,axisY,muted,1.5,'stroke-dasharray="4 4"')+
      circle(bodyX,axisY,bodyR,teal,'opacity=".39"')+circle(bodyX,axisY,bodyR,'none',`stroke="${teal}" stroke-width="2"`)+
      segment(observerX,axisY,tangentX,axisY-tangentDY,blue,2)+segment(observerX,axisY,tangentX,axisY+tangentDY,blue,2)+
      `<path d="M ${arcX} ${axisY-arcY} A ${arcR} ${arcR} 0 0 1 ${arcX} ${axisY+arcY}" fill="none" stroke="${amber}" stroke-width="3"/>`+
      circle(observerX,axisY,5,ink)+circle(bodyX,axisY,3,teal)+label(53,151,'الراصد',ink,12)+
      label(140,195,`قطر الجسم: ${num.format(diameter)} كم`,ink,13)+
      label(142,228,`البُعد: ${num.format(distance)} ألف كم`,ink,13)+
      circle(366,axisY,diskR,teal,'opacity=".55"')+circle(366,axisY,referenceR,'none',`stroke="${ink}" stroke-width="1.5" stroke-dasharray="3 3"`)+
      label(365,191,'الحلقة المرجعية: 0.5 درجة',muted,12)+
      badge(363,228,`${num.format(angle)} درجة`,teal))};
}

function tailpipeTrip({model,values:[distance,rate]}) {
  const emissions=model.calc(distance,rate), litres=distance*rate/100;
  const x0=53, x1=427, carX=x0+(x1-x0)*pct(distance,250);
  const q=litres/45, e=pct(emissions,2.31*45);
  const routeTicks=[0,50,100,150,200,250].map(d=>{
    const x=x0+(x1-x0)*d/250;
    return segment(x,101,x,108,muted,1.2)+label(x,124,num.format(d),muted,12);
  }).join('');
  return {title:'من مسافة الرحلة إلى بنزينها ثم عادمها',
    caption:'يتحرك رمز السيارة على تدريج المسافة. الشريط الأيسر يبيّن اللترات المحترقة، والأيمن كتلة CO₂ الخارجة من العادم فقط؛ لا يحسبان تصنيع السيارة أو دورة إنتاج الوقود.',
    svg:frame(badge(125,35,`مسافة الرحلة: ${num.format(distance)} كم`,blue)+
      badge(356,35,`المعدّل: ${num.format(rate)} لتر/100 كم`,teal)+
      segment(x0,99,x1,99,line,7)+segment(x0,99,carX,99,blue,6)+
      `<path d="M ${carX-14} 91 V84 H${carX-9} L${carX-5} 75 H${carX+7} L${carX+13} 84 H${carX+16} V91 Z" fill="${blue}" stroke="${ink}" stroke-width="1.3"/>`+
      circle(carX-8,93,3.4,ink)+circle(carX+11,93,3.4,ink)+routeTicks+
      label(92,145,'المسافة بالكيلومتر',muted,12)+
      rect(55,159,147,79,teal,'rx="10" opacity=".12"')+rect(278,159,147,79,blue,'rx="10" opacity=".11"')+
      label(128,181,'البنزين المستهلك',ink,13)+label(351,181,'ثاني أكسيد الكربون',ink,13)+
      arrow(215,198,263,198,muted,2)+
      label(128,206,`${num.format(litres)} لتر`,ink,16)+label(351,206,`${num.format(emissions)} كغ`,ink,16)+
      segment(69,223,188,223,line,6)+segment(69,223,69+119*q,223,teal,6)+
      segment(292,223,411,223,line,6)+segment(292,223,292+119*e,223,blue,6))};
}

export default {
  'nat-hill-grade':hill,
  'nat-seismic-lag':seismic,
  'nat-geothermal-gradient':geothermal,
  'nat-kepler-year':orbit,
  'nat-transit-depth':transit,
  'nat-surface-gravity':gravity,
  'nat-roof-rain':roofRain,
  'nat-water-balance':lake,
  'nat-solar-roof':solar,
  'nat-reflective-roof':reflect,
  'nat-map-scale':mapScale,
  'nat-rock-porosity':porosity,
  'nat-dew-point':dew,
  'nat-parallax':parallax,
  'nat-tree-canopy':trees,
  'nat-plate-drift':plates,
  'nat-inverse-square-light':starlight,
  'nat-sunlight-delay':marsSignal,
  'nat-wind-material':windTurbine,
  'nat-planet-density':densityPlanet,
  'nat-sorting-bin':wasteSorting,
  'nat-temperature-altitude':slopeAir,
  'nat-motor-energy':applianceEnergy,
  'nat-angular-size':angularDisk,
  'nat-emissions-mileage':tailpipeTrip,
};
