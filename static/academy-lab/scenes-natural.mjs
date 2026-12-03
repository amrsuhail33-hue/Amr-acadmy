// All dimensions are schematic except when explicitly described as proportional.
const ink = 'var(--lab-scene-ink, #16263d)';
const muted = 'var(--lab-scene-muted, #4b6079)';
const blue = 'var(--lab-scene-blue, #3478db)';
const teal = 'var(--lab-scene-teal, #0f9f8a)';
const line = 'var(--lab-scene-line, #a9bdd3)';
const paper = 'var(--lab-scene-paper, #f7fbff)';
const amber = '#df932c';
const num = new Intl.NumberFormat('ar', {maximumFractionDigits: 2});
const smallNum = new Intl.NumberFormat('ar', {maximumFractionDigits: 5});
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
  const origin=70, bottom=199, far=origin+120+165*pct(run,1000), top=bottom-130*pct(rise,100);
  const vX=Math.min(far+52,415);
  return {title:'مثلث الانحدار: ماذا تقيس؟', caption:'الأزرق هو طول المسار المائل. احسب الانحدار بالارتفاع العمودي والمسافة الأفقية فقط، والمقياسان في الرسم ليسا متساويين.',
    svg:frame(`<path d="M ${origin} ${bottom} L ${far} ${top} L ${far} ${bottom} Z" fill="${teal}" opacity=".22"/>`+
      segment(origin,bottom,far,top,blue,6)+segment(origin,bottom,far,bottom,ink,2)+segment(far,bottom,far,top,teal,3,'stroke-dasharray="6 5"')+
      circle(origin,bottom,5,blue)+circle(far,top,5,blue)+badge(240,33,`انحدار ${num.format(model.calc(rise,run))}٪`)+
      label((origin+far)/2,227,`أفقيًا: ${num.format(run)} م`)+label(vX,(bottom+top)/2-8,`${num.format(rise)} م`,ink,13))};
}

function seismic({model,values:[lag,vs]}) {
  const d=model.calc(lag,vs), tP=d/6, tS=d/vs, domain=tS+Math.max(2,.13*tS); const fx=(t)=>72+t/domain*337;
  const wave=(ey,t,col,w,wavelength)=> {
    const end=fx(t); let path=`M72,${ey}`;
    for(let x=74;x<end;x+=2)path+=` L${x},${(ey+8*Math.sin((x-72)/wavelength)).toFixed(2)}`;
    return segment(72,ey,426,ey,line,1)+`<path d="${path} L${end},${ey}" fill="none" stroke="${col}" stroke-width="${w}"/>`+circle(end,ey,5,col)+segment(end,ey,end,183,col,1.7,'stroke-dasharray="4 4"');
  };
  return {title:'مخطط زمني لوصول الموجتين', caption:'تبدأ الموجتان معًا. النقطة الأخيرة على كل صف هي لحظة وصولها إلى المحطة؛ المحور يعيد ضبط مداه مع التجربة. الخط المتعرّج رسم توضيحي وليس تسجيلًا زلزاليًا.',
    svg:frame(badge(240,29,`البُعد: ${num.format(d)} كم`,teal)+
      label(38,88,'P',blue,18)+label(38,145,'S',teal,18)+wave(85,tP,blue,2.7,7)+wave(141,tS,teal,2.7,5)+
      label(fx(tP),70,`${num.format(tP)} ث`,ink,14)+label(fx(tS),125,`${num.format(tS)} ث`,ink,14)+
      arrow(72,183,435,183,muted,2)+segment(fx(tP),199,fx(tS),199,amber,3)+
      segment(fx(tP),193,fx(tP),204,amber,2)+segment(fx(tS),193,fx(tS),204,amber,2)+
      label(241,231,`تأخُّر الموجة S: ${num.format(lag)} ث`))};
}

function geothermal({model,values:[depth,gradient]}) {
  const temperature=model.calc(depth,gradient), y=76+depth/5*134;
  const scale = (t)=>75+(t-15)/225*337;
  const layers=['#e7c48e','#d9a673','#ba7661','#935264'];
  return {title:'مقطع داخل القشرة الأرضية',caption:'اتبع المسبر إلى العمق المحدد ثم اقرأ الحرارة. ألوان الطبقات للتمييز البصري فقط ولا تمثّل صخورًا بعينها.',
    svg:frame(layers.map((col,i)=>rect(48,77+i*37,190,37,col,`rx="2" opacity="${.58+i*.07}"`)).join('')+
      `<path d="M48 77 l33 -10 l29 8 l42 -11 l40 10 l46 -6 v10 h-190z" fill="${teal}"/>`+
      segment(102,53,102,y,ink,4)+circle(102,y,9,amber,`stroke="${ink}" stroke-width="2"`)+
      segment(112,y,210,y,ink,1,'stroke-dasharray="4 3"')+label(174,Math.min(233,y+20),`عمق ${num.format(depth)} كم`,ink,13)+
      label(345,91,'الحرارة المقدّرة',muted,14)+label(345,130,`${num.format(temperature)} °م`,ink,25)+
      label(345,162,`${num.format(gradient)} °م لكل كم`,muted,13)+segment(75,238,412,238,line,7)+
      segment(75,238,Math.max(75.01,scale(temperature)),238,amber,7)+circle(scale(temperature),238,7,amber))};
}

function orbit({model,values:[axis,mass]}) {
  const year=model.calc(axis,mass), r=40+56*Math.log(1+axis)/Math.log(11), sr=13+17*Math.sqrt(mass/3);
  const angle=-.58, px=240+r*Math.cos(angle), py=129+r*Math.sin(angle);
  return {title:'كوكب على مدار حول نجمه',caption:'رسم تخطيطي دائري: اتّساع المدار يتبع البعد المختار، وكبر رمز النجم يرمز إلى كتلته ولا يمثّل قطره الفعلي. الرقم أعلى الرسم مدة دورة كاملة.',
    svg:frame(stars+
      circle(240,129,r,'none',`stroke="${blue}" stroke-width="2" stroke-dasharray="6 6"`)+
      segment(240,129,px,py,muted,1,'stroke-dasharray="3 4"')+
      circle(240,129,sr+6,amber,'opacity=".22"')+circle(240,129,sr,amber)+
      circle(px,py,10,teal,`stroke="${paper}" stroke-width="2"`)+
      badge(116,36,`السنة: ${num.format(year)} سنة أرضية`,teal)+
      label(105,238,`البعد: ${num.format(axis)} وحدة فلكية`,ink,13)+
      label(368,238,`كتلة النجم: ${num.format(mass)} شمس`,ink,13))};
}

function transit({model,values:[planet,star]}) {
  const fraction=model.calc(planet,star), s=37+29*pct(star,160), pr=s*planet/star;
  // A separate signal trace magnifies the fractional dip for legibility.
  const dip=0.5+48*Math.sqrt(pct(fraction,25));
  return {title:'ماذا يرى تلسكوب أثناء العبور؟',caption:'قرص الكوكب يظهر كنقطة أمام النجم. الهبوط في مخطط الضوء مكبّر بصريًا لتراه؛ قيمة النقص المئوية المكتوبة هي نتيجة النموذج.',
    svg:frame(stars+
      circle(118,128,s+6,amber,'opacity=".16"')+circle(118,128,s,amber)+
      segment(43,128,189,128,muted,1,'stroke-dasharray="4 6"')+
      circle(118,128,pr,ink)+circle(118,128,Math.max(3,pr+2),'none',`stroke="${ink}" stroke-width="1" opacity=".66" stroke-dasharray="2 2"`)+
      arrow(219,197,442,197,muted,1.5)+arrow(219,197,219,69,muted,1.5)+
      `<path d="M228 94 H258 Q270 94 276 ${94+dip} H344 Q351 ${94+dip} 360 94 H431" fill="none" stroke="${teal}" stroke-width="4"/>`+
      label(328,66,'ضوء النجم كما نرصده',ink,15)+label(328,226,`نقص ${smallNum.format(fraction)}٪`,ink,16)+
      label(118,226,'قرصا النجم والكوكب',ink,14))};
}

function gravity({model,values:[mass,radius]}) {
  const g=model.calc(mass,radius), r=35+48*pct(radius,2.5), tip=113-r, arrowLen=16+45*Math.log1p(g)/Math.log1p(200);
  return {title:'اتجاه الجاذبية وقيمتها على السطح',caption:'السهمان يتجهان إلى مركز الكوكب. طول السهم يزداد مع التسارع، لكنه ليس مسطرة خطية؛ الرقم المكتوب هو القيمة المحسوبة.',
    svg:frame(stars+
      circle(240,127,r,blue,'opacity=".27"')+
      `<path d="M ${240-r*.74} ${127-r*.40} q ${r*.38} ${-r*.45} ${r*.77} ${-r*.08} t ${r*.49} ${r*.2} M ${240-r*.32} ${127+r*.63} q ${r*.68} ${-r*.42} ${r*.92} ${-r*.13}" fill="none" stroke="${teal}" stroke-width="5" opacity=".85"/>`+
      circle(240,127,r,'none',`stroke="${blue}" stroke-width="3"`)+circle(240,127,4,ink)+
      arrow(240-r-arrowLen-7,127,240-r-6,127,blue,4)+arrow(240+r+arrowLen+7,127,240+r+6,127,blue,4)+
      badge(113,35,`التسارع: ${num.format(g)} م/ث²`,teal)+
      label(130,234,`نصف القطر: ${num.format(radius)} أرض`,ink,14)+label(350,234,`الكتلة: ${num.format(mass)} أرض`,ink,14))};
}

function roofRain({model,values:[rain,area]}) {
  const total=model.calc(rain,area), r=pct(rain,70), a=pct(area,250), w=90+a*160, h=106*pct(total,14000), start=185-w/2;
  const drops=Array.from({length:Math.round(30*r)},(_,i)=>{
    const x=54+(i*79)%259, y=43+(i*43)%55;
    return segment(x,y,x-5,y+11,blue,2,`opacity="${.43+i%4*.14}"`);
  }).join('');
  return {title:'مطر ينساب من السطح إلى الخزان',caption:'ازدياد عدد القطرات يرمز إلى مطر أكثر. عرض السطح يرمز إلى المساحة الأفقية، وامتلاء الخزان مقياس بصري للإنتاج، لا لسعته الفعلية.',
    svg:frame(drops+
      rect(start+7,143,w-14,70,line,'rx="5" opacity=".5"')+
      `<path d="M ${start} 147 L 185 101 L ${start+w} 147 Z" fill="${ink}" opacity=".84"/>`+
      rect(171,169,28,44,paper,'rx="4" opacity=".78"')+
      `<path d="M ${start+w} 147 H 390 V 117" fill="none" stroke="${blue}" stroke-width="4" stroke-linejoin="round"/>`+
      rect(357,111,74,107,teal,'rx="8" opacity=".15"')+rect(358,217-h,72,h,teal,'rx="2" opacity=".76"')+
      rect(357,111,74,107,'none',`rx="8" stroke="${teal}" stroke-width="3"`)+
      label(186,238,`مساحة السطح: ${num.format(area)} م²`,ink,14)+label(393,238,`${num.format(total)} لتر`,ink,14)+
      badge(370,34,`مطر: ${num.format(rain)} ملم`,blue))};
}

function lake({model,values:[rain,evap]}) {
  const diff=model.calc(rain,evap), water=151-diff/80*53;
  const left=(y)=>47+(y-94)*90/121, right=(y)=>434-(y-94)*86/121;
  const drops=Array.from({length:Math.round(rain/8)},(_,i)=>{
    const x=102+(i*37)%150, y=65+(i*29)%40;
    return segment(x,y,x-6,y+12,blue,2,'opacity=".76"');
  }).join('');
  const v=Array.from({length:Math.round(evap/16)},(_,i)=>arrow(283+i*19,143,283+i*19,117-evap/80*29,amber,2)).join('');
  return {title:'ميزان ماء بحيرة خلال فترة واحدة',caption:'الخط المتقطع هو منسوب البداية. الماء فوقه إذا غلب المطر، وتحته إذا غلب التبخّر؛ السهام الصفراء تشير إلى ماء يغادر البحيرة.',
    svg:frame(
      `<path d="M47 94 L137 215 H348 L434 94 V229 H47 Z" fill="${ink}" opacity=".21"/>`+
      `<path d="M ${left(water)} ${water} H ${right(water)} L348 215 H137 Z" fill="${blue}" opacity=".4"/>`+
      segment(left(151),151,right(151),151,ink,1.6,'stroke-dasharray="5 6"')+
      drops+v+badge(128,36,`مطر: ${num.format(rain)} ملم`)+badge(352,36,`تبخّر: ${num.format(evap)} ملم`,teal)+
      label(240,204,`تغيّر المنسوب: ${num.format(diff)} ملم`,ink,17))};
}

function solar({model,values:[area,sun]}) {
  const output=model.calc(area,sun), n=Math.ceil(area/5), intensity=sun/8;
  const rays=Array.from({length:5},(_,i)=>{ const a=-.94+i*.32; return segment(85+33*Math.cos(a),85+33*Math.sin(a),85+(48+18*intensity)*Math.cos(a),85+(48+18*intensity)*Math.sin(a),amber,2.6,`opacity="${.23+intensity*.77}"`); }).join('');
  const panels=Array.from({length:n},(_,i)=>{
    const x=153+(i%4)*66, y=99+Math.floor(i/4)*50;
    const fullness=clamp((area-i*5)/5,.12,1), w=57*fullness;
    return `<path d="M${x+8} ${y} h${w} l-8 32 h-${w} Z" fill="${blue}" opacity="${.48+intensity*.34}" stroke="${ink}" stroke-width="1.2"/>`+
      (w>17?segment(x+4,y+16,x+w+4,y+16,paper,1):'')+
      (w>30?segment(x+8+w/2,y,x+w/2,y+32,paper,1):'');
  }).join('');
  return {title:'من طاقة الشمس إلى كهرباء في البيت',caption:'المساحة الأكبر تزيد مساحة الألواح الظاهرة، والأشعة الأقوى تزيد الإشعاع الداخل. يفترض النموذج أن 20٪ من الطاقة الشمسية الساقطة تتحول إلى كهرباء.',
    svg:frame(circle(85,85,27,amber,`opacity="${.46+intensity*.54}"`)+rays+panels+
      label(309,45,`مساحة الألواح: ${num.format(area)} م²`,ink,15)+label(109,183,`${num.format(sun)} ك.و.س/م²`,ink,13)+
      arrow(292,185,292,207,teal)+badge(292,229,`${num.format(output)} ك.و.س يوميًا`,teal))};
}

function reflect({model,values:[sun,reflected]}) {
  const intensity=sun/1000, R=reflected/100, heat=model.calc(sun,reflected);
  return {title:'تقسيم الأشعة الشمسية عند السطح',caption:'السهم الأصفر يدخل إلى السطح، والأزرق يخرج منه، والأحمر يرمز إلى الطاقة الممتصّة. السطح معتم فلا يمر الضوء من خلاله. هذا ليس نموذجًا لدرجة حرارة السطح.',
    svg:frame(rect(68,155,344,37,ink,`rx="8" opacity="${.23+(1-R)*.67}"`)+
      arrow(165,66,229,149,amber,4+9*intensity)+arrow(239,148,308,68,blue,2+11*intensity*R)+
      arrow(235,158,235,204,'#c85848',2+11*intensity*(1-R))+
      label(123,49,`ساقط: ${num.format(sun)} واط/م²`,ink,15)+
      label(344,49,`منعكس: ${num.format(sun*R)} واط/م²`,ink,15)+
      badge(235,232,`ممتص: ${num.format(heat)} واط/م²`,teal))};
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
};
