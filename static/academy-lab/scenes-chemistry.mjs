// Conceptual views for the virtual chemistry models, each using the lab's 480×260 SVG space.
const ink = 'var(--lab-scene-ink)', muted = 'var(--lab-scene-muted)';
const blue = 'var(--lab-scene-blue)', teal = 'var(--lab-scene-teal)';
const line = 'var(--lab-scene-line)', paper = 'var(--lab-scene-paper)';
const fmt = new Intl.NumberFormat('ar-u-nu-latn', {maximumFractionDigits: 2});
const f = x => fmt.format(x);
const tag = (x,y,s,options={}) => {
  const {size=16,c=ink,weight=600,dir='rtl'} = options;
  return `<text x="${x}" y="${y}" text-anchor="middle" direction="${dir}" font-size="${size}" font-weight="${weight}" fill="${c}">${s}</text>`;
};
const label = (x,y,s) => tag(x,y,s,{size:15,c:muted});
const number = (x,y,s,unit='') => tag(x,y,`${f(s)} ${unit}`.trim(),{size:18,dir:'ltr'});
const rect = (x,y,w,h,c,rad=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${c}"/>`;
const border = (x,y,w,h,rad=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="none" stroke="${line}" stroke-width="2"/>`;
const seg = (x1,y1,x2,y2,c=muted,w=2) => `<line x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const dot = (x,y,r,c,opacity=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${opacity}"/>`;
const group = (body,opacity) => `<g opacity="${opacity}">${body}</g>`;
const points = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const key = (x,y,c,s) => dot(x+52,y-5,5,c)+label(x,y,s);
const arrow = (x,y,a,b,c=blue) => {
  const theta = Math.atan2(b-y,a-x), d = angle => [a-10*Math.cos(angle),b-10*Math.sin(angle)];
  return seg(x,y,a,b,c,2.5)+seg(a,b,...d(theta+.55),c,2.5)+seg(a,b,...d(theta-.55),c,2.5);
};
const vessel = (x,y,w,h) => `<path d="M${x} ${y}v${h-8}q0 8 8 8h${w-16}q8 0 8-8v-${h-8}" fill="none" stroke="${muted}" stroke-width="3" stroke-linecap="round"/>`;
const cloud = (count,x,y,w,h,color=blue) => points(count,i=>dot(x+(w*(i*.618033989+.34)%w),y+(h*(i*.414213562+.19)%h),3.3,color,.84));

export default {
  'chem-molarity': ({model,values:[n,v]}) => {
    const bottom=183, drawHeight=112, at=liters=>bottom-drawHeight*liters/2.5;
    const top=at(v), h=bottom-top, count=Math.max(1,Math.round(n*14));
    const ticks=[.5,1,1.5,2,2.5].map(liters=>{
      const y=at(liters);
      return seg(196,y,208,y,muted,1.5)+tag(232,y+4,f(liters)+' L',{size:12,c:muted,dir:'ltr'});
    }).join('');
    const svg=label(142,26,'كمية السكّر الذائب')+number(142,51,n,'mol')+
      group(rect(77,top,130,h,blue,4),.17)+
      seg(78,top,205,top,blue,1.5)+
      cloud(count,84,top+4,102,Math.max(1,h-8),blue)+vessel(74,63,136,121)+ticks+
      label(142,217,'حجم المحلول النهائي')+number(142,240,v,'L')+
      rect(274,74,166,110,paper,15)+border(274,74,166,110,15)+
      label(357,105,'كمية السكّر ÷ الحجم')+
      number(357,135,model.calc(n,v),'mol/L')+
      label(357,162,'هذه هي المولارية');
    return {title:'كمية السكّر في الحجم النهائي',svg,
      caption:'النقاط تمثّل السكّر الذائب تقريبًا، ومستوى السائل على تدريج كأس القياس يبيّن الحجم النهائي. عند إضافة الماء وحده يبقى عدد النقاط ثابتًا؛ وعند أخذ نصف المحلول المتجانس ينخفض عدد النقاط والحجم معًا.'};
  },
  'chem-mass-percent': ({model,values:[s,w]}) => {
    const mass=s+w, percent=model.calc(s,w);
    const x=42, full=396, y=149, unit=full/280;
    const dissolved=s*unit, water=w*unit;
    // A single fixed mass scale makes water additions and mass conservation visible.
    const axis=[0,70,140,210,280].map(g=>{
      const xx=x+g*unit;
      return seg(xx,183,xx,190,muted,1.5)+tag(xx,207,f(g),{size:12,c:muted,dir:'ltr'});
    }).join('');
    const svg=label(92,36,'كتلة السكّر')+number(92,62,s,'g')+
      tag(165,61,'+',{dir:'ltr',size:20,c:muted})+
      label(237,36,'كتلة الماء')+number(237,62,w,'g')+
      tag(308,61,'=',{dir:'ltr',size:20,c:muted})+
      label(383,36,'كتلة المحلول')+number(383,62,mass,'g')+
      seg(42,82,438,82,line,1)+
      tag(240,116,'النسبة الكتلية للسكّر: '+f(percent)+'٪',{size:18})+
      group(rect(x,y,full,22,line,5),.15)+
      rect(x,y,dissolved,22,blue)+rect(x+dissolved,y,water,22,teal)+
      seg(x+mass*unit,y-3,x+mass*unit,177,ink,1.5)+axis+
      label(240,226,'مقياس الكتلة بالغرام')+
      key(135,249,blue,'السكّر المذاب')+key(315,249,teal,'الماء المذيب');
    return {title:'ماذا يدخل في كتلة المحلول؟',svg,
      caption:'الشريط الأزرق كتلة السكّر، والأخضر كتلة الماء. الكتلة الكلّية هي طول الشريطين معًا؛ لذلك تُقسم كتلة السكّر على مجموع الكتلتين، لا على كتلة الماء وحدها.'};
  },
  'chem-solubility': ({model,values:[s,w]}) => {
    const capacity=2*w, dissolved=model.calc(s,w), left=s-dissolved;
    const waterTop=174-(29+w*.55), bed=left*.1, base=173-bed;
    const count=Math.max(1,Math.round(dissolved/10)), spare=capacity-dissolved;
    const status=spare>0?'غير مشبع: يمكن أن يذوب المزيد':left>0?'مشبع، وفي القاع سكّر زائد':'مشبع حتى من دون سكّر في القاع';
    const svg=group(rect(70,waterTop,150,173-waterTop,blue,5),.18)+
      cloud(count,78,waterTop+5,132,Math.max(9,base-waterTop-10),blue)+
      (left>0?rect(70,base,150,bed,teal,4):'')+vessel(66,62,158,113)+
      label(145,27,'كتلة الماء')+number(145,49,w,'g')+
      key(128,201,blue,'سكر ذائب')+key(128,225,teal,'سكر غير ذائب')+
      label(350,31,'سعة الذوبان')+number(350,52,capacity,'g')+
      label(350,80,'السكّر الذائب')+number(350,102,dissolved,'g')+
      seg(275,119,425,119,line)+label(350,146,'السكّر غير الذائب')+number(350,168,left,'g')+
      label(350,201,'سعة متبقّية')+number(350,224,spare,'g')+
      tag(242,250,status,{c:ink,size:14});
    return {title:'المحلول المشبع لا يحتاج إلى راسب ظاهر',svg,
      caption:'النقاط تمثّل السكّر الذائب تقريبًا. الشريط الأخضر يمثّل الزائد غير الذائب في القاع. سعة الذوبان تخص كمية الماء عند درجة الحرارة المفترضة ولا ترتفع بمجرد إضافة المزيد من السكّر.'};
  },
  'chem-raoult': ({model,values:[x,p]}) => {
    const lower=model.calc(x,p), maxPressure=24;
    const sensor=(cx,y,value)=>{
      const left=cx-60,w=120;
      return group(rect(left,y,w,10,line,4),.6)+rect(left,y,w*value/maxPressure,blue,4)+
        seg(left,y+13,left,y+18,muted,1)+seg(left+w,y+13,left+w,y+18,muted,1)+
        tag(left,y+31,'0',{size:11,c:muted,dir:'ltr'})+tag(left+w,y+31,'24',{size:11,c:muted,dir:'ltr'});
    };
    const tank=(cx,fraction,pressure)=>{
      const lx=cx-79,ly=54,ww=158,hh=119;
      const vaporCount=Math.max(pressure>0?1:0,Math.round(pressure*0.65));
      const liquid=points(18,i=>{
        const row=Math.floor(i/9), col=i%9, position=(i*7+3)%18;
        return dot(lx+15+15.9*col+row*3,ly+87+row*14,3.7,position<Math.round(fraction*18)?blue:teal);
      });
      return rect(lx,ly,ww,hh,paper,13)+border(lx,ly,ww,hh,13)+
        group(rect(lx+3,ly+66,ww-6,hh-69,blue,8),.17)+
        seg(lx+3,ly+66,lx+ww-3,ly+66,blue,1.4)+
        cloud(vaporCount,lx+13,ly+9,ww-27,47,blue)+liquid+
        number(cx,195,pressure,'kPa')+sensor(cx,204,pressure);
    };
    const same=Math.abs(x-1)<1e-9;
    const status=same?'الوعاءان يحتويان ماءً نقيًا':'حرارة واحدة للمقارنة';
    const svg=tag(240,23,status,{size:14,c:muted})+
      label(124,46,'مرجع: ماء نقي')+label(356,46,same?'الحالة: ماء نقي':'الحالة: محلول افتراضي')+
      tank(124,1,p)+tank(356,x,lower)+
      seg(240,55,240,233,line,1)+
      key(124,251,blue,'ماء: سائل وبخار')+key(353,251,teal,'مذاب غير متطاير');
    return {title:'ضغط البخار عند اتزان السائل والبخار',svg,
      caption:'نقارن هنا الوعاءين عند نفس الحرارة وعلى مقياس ضغط واحد (0–24 kPa). النقاط رموز نوعية: الأزرق ماء في السائل أو البخار، والأخضر مذاب يبقى في السائل. لا يمثّل عددها قياسًا مباشرًا لعدد الجزيئات.'};
  },
  'chem-osmotic-pressure': ({model,values:[c,t]}) => {
    const pressure=model.calc(c,t), N=Math.max(1,Math.round(c*160));
    const left=80, right=400, max=model.calc(.1,330), stop=left+(right-left)*pressure/max;
    const svg=label(144,27,'ماء نقي')+label(336,27,'محلول سكّر مخفّف')+
      group(rect(72,42,336,97,blue,9),.12)+border(72,42,336,97,9)+
      `<line x1="240" x2="240" y1="42" y2="139" stroke="${ink}" stroke-width="3" stroke-dasharray="4 4"/>`+
      cloud(N,268,55,117,70,teal)+arrow(111,89,253,89,blue)+
      label(149,119,'ميل انتقال الماء')+label(323,121,'السكّر يبقى هنا')+
      label(240,163,'فرق الضغط الذي يوازن الميل')+number(240,187,pressure,'kPa')+
      group(rect(left,199,right-left,12,line,4),.55)+rect(left,199,stop-left,12,blue,4)+
      seg(stop,195,stop,215,ink,1.4)+number(125,244,c,'mol/L')+number(355,244,t,'K');
    return {title:'ما الضغط اللازم لموازنة ميل الماء؟',svg,
      caption:'السهم يبيّن اتجاه ميل انتقال الماء قبل موازنته بفرق الضغط. الغشاء المتقطّع يسمح بعبور الماء دون السكّر الممثّل بالنقاط. عند تطبيق فرق الضغط المعروض نظريًا يتوقّف الانتقال الصافي.'};
  },
  'chem-fluorescence': ({model,values:[n,q]}) => {
    const out=model.calc(n,q), fraction=q/100;
    const amber='#b45309';
    const x=40,y=207,w=400,h=15;
    const d=w*fraction;
    const darts=(k,from,to,color)=>points(k,i=>{
      const lineY=72+12*i;
      return arrow(from,lineY,to,lineY,color);
    });
    const incoming=Math.max(1,Math.round(5*n/3000));
    const outgoing=Math.max(1,Math.round(5*out/2850));
    const marker=rect(198,54,84,91,paper,13)+border(198,54,84,91,13)+
      group(rect(205,88,70,50,amber,8),.14)+
      cloud(8,211,99,57,31,amber)+label(240,82,'صبغة تخيّلية');
    const svg=label(95,31,'فوتونات ممتصّة')+number(95,53,n,'')+
      label(385,31,'فوتونات التألّق')+number(385,53,out,'')+
      group(darts(incoming,46,185,blue),.78)+group(darts(outgoing,295,434,amber),.83)+
      marker+label(240,167,'النموذج يعدّ فوتونات، لا وحدات طاقة')+
      tag(240,195,'من كل 100 فوتون ممتصّ',{size:15})+
      rect(x,y,w,h,line,4)+rect(x,y,d,h,teal,4)+
      seg(x+d,y-3,x+d,y+h+3,ink,1.35)+
      label(120,247,'تألّق: '+f(q)+'٪')+label(354,247,'دون فوتون تألّق: '+f(100-q)+'٪');
    return {title:'عداد العدد ومقياس المردود الكمّي',svg,
      caption:'الأسهم على اليسار ترمز إلى الفوتونات التي امتصّتها الصبغة، لا كل الضوء الساقط. الأسهم الصفراء تمثّل ضوء التألّق الجديد، وليس ضوءًا نافذًا. الشريط يوزّع كل مئة فوتون ممتصّ إلى الحصتين. عدد الأسهم للتوضيح؛ القيم المكتوبة هي العدّ المتوقع.'};
  },
  'chem-diffusion': ({model,values:[x,d]}) => {
    const center=240, scale=31, edge=x*scale;
    const extent=[.13,.24,.39,.57,.72,.85,1.01,1.18,1.39,1.62,1.88];
    const rms=Math.sqrt(extent.reduce((acc,v)=>acc+v*v,0)/extent.length);
    const time=model.calc(x,d);
    const particles=points(extent.length,j=>[-1,1].map((sign,k)=>{
      const xx=center+sign*extent[j]/rms*edge;
      const y=92+((j*29+k*11)%34);
      return dot(xx,y,j%4===0?3.2:2.7,teal,.76);
    }).join(''));
    const ticks=[-6,-4,-2,0,2,4,6].map(mm=>{
      const xx=center+mm*scale;
      return seg(xx,142,xx,149,muted,1.2)+tag(xx,162,f(mm),{size:11,c:muted,dir:'ltr'});
    }).join('');
    const l=center-edge,r=center+edge;
    const svg=tag(center,27,'إزاحة جسيمات الصبغة حول البداية',{size:16})+
      rect(35,52,410,91,paper,14)+border(35,52,410,91,14)+
      group(rect(37,76,406,65,blue,10),.12)+
      seg(center,61,center,141,muted,1.3)+
      group(rect(l,77,2*edge,64,teal,0),.17)+
      seg(l,77,l,141,teal,1.6)+seg(r,77,r,141,teal,1.6)+particles+
      tag(center,69,'البداية',{size:12,c:muted})+ticks+
      label(center,181,'إزاحة موقّعة على محور واحد (mm)')+
      seg(48,193,432,193,line,1)+
      label(120,215,'الزمن المميز')+number(120,239,time,'min')+
      label(353,215,'من البداية إلى إحدى العلامتين')+number(353,239,x,'mm');
    return {title:'الاتساع حول نقطة البداية وليس جبهة صلبة',svg,
      caption:'النقاط عيّنة توضيحية ثابتة على محور واحد؛ مواضعها الرأسية لتفادي التراكب فقط. المسافة المميّزة تمتد من البداية إلى إحدى العلامتين، وبعض الجسيمات تتجاوزها. يبيّن المؤقّت زمن بلوغ هذا الاتساع في النموذج.'};
  },
  'chem-enzyme-model': ({model,values:[s,k]}) => {
    const current=model.calc(s,k), x0=225, y0=199, w=215, h=135;
    const x=s=>x0+w*s/12, y=p=>y0-h*p/100;
    const graph=points(49,i=>`${x(i/4)},${y(model.calc(i/4,k))} `);
    const pieces=points(20,i=>{
      const px=44+(i%5)*23, py=77+Math.floor(i/5)*23, filled=Math.max(0,Math.min(1,current/5-i));
      return group(rect(px,py,19,19,line,3),.32)+(filled?rect(px,py+19-19*filled,19,19*filled,teal,2):'')+
        border(px,py,19,19,3);
    });
    const yTicks=[0,50,100].map(v=>seg(x0,y(v),x0+w,y(v),line,1)+
      tag(x0-15,y(v)+4,f(v)+'٪',{size:11,dir:'ltr',c:muted})).join('');
    const kmGuides=seg(x(k),y(50),x(k),y0,muted,1.6)+dot(x(k),y(50),5,muted);
    return {title:'سرعة ترتفع، ثم يقترب المنحنى من سقفه',
      caption:'المربّعات تبيّن نسبة السرعة من حدها الأعلى فقط؛ لا تمثّل جزيئات أو مواقع حقيقية. النقطة الخضراء قراءتك، والرمادية عند S = Km وحيث السرعة 50٪.',
      svg:label(98,33,'نسبة السرعة')+pieces+number(99,194,current,'٪')+
        tag(99,234,`Km تساوي ${f(k)}`,{size:14,c:muted})+
        label(334,33,'السرعة مقارنةً بحدها الأعلى')+yTicks+
        seg(x0,y0,x0+w,y0,muted,1.5)+seg(x0,y0-h,x0,y0,muted,1.5)+
        points(5,i=>tag(x(i*3),220,f(i*3),{size:12,c:muted,dir:'ltr'}))+
        `<polyline points="${graph}" fill="none" stroke="${blue}" stroke-width="3" stroke-linejoin="round"/>`+
        kmGuides+seg(x(s),y0,x(s),y(current),teal,1.7)+dot(x(s),y(current),5.7,teal)+
        label(334,247,'تركيز S (mmol/L)')};
  },
  'chem-arrhenius': ({model,values:[e,t]}) => {
    const current=model.calc(e,t), left=62, right=425, top=72, bottom=199;
    const x=temp=>left+(right-left)*(temp-250)/200;
    const y=value=>bottom-(bottom-top)*value/60;
    const curve=points(61,i=>{
      const temp=250+200*i/60;
      return `${x(temp).toFixed(2)},${y(model.calc(e,temp)).toFixed(2)} `;
    });
    const grid=[0,15,30,45,60].map(value=>seg(left,y(value),right,y(value),line,1)+
      tag(45,y(value)+4,f(value)+'%',{dir:'ltr',size:12,c:muted})).join('');
    const marks=[250,300,350,400,450].map(temp=>seg(x(temp),bottom,x(temp),bottom+6,muted,1.3)+
      tag(x(temp),222,f(temp),{dir:'ltr',size:12,c:muted})).join('');
    const svg=label(103,24,'الحاجز الطاقي')+number(103,49,e,'kJ/mol')+
      label(366,24,'قيمة العامل عند المؤشّر')+number(366,49,current,'%')+grid+marks+
      seg(left,top,left,bottom,muted,1.4)+seg(left,bottom,right,bottom,muted,1.4)+
      `<polyline points="${curve}" fill="none" stroke="${blue}" stroke-width="3" stroke-linejoin="round"/>`+
      seg(x(t),bottom,x(t),y(current),teal,2)+dot(x(t),y(current),5,teal)+
      label(243,248,'الحرارة المطلقة (K)');
    return {title:'منحنى عامل أرهينيوس، لا منحنى الاتزان',svg,
      caption:'كل منحنى يخص الحاجز المختار. تغيير الحرارة يحرّك نقطة القراءة على المنحنى؛ تغيير الحاجز يغيّر المنحنى. القيم ليست زمنًا ولا نسبة نواتج.'};
  },
  'chem-absorbance': ({model,values:[c,l]}) => {
    const A=model.calc(c,l), transmitted=10**(-A), w=54+l*37, x=157, right=x+w;
    const bar={x:45,y:224,w:390,h:16};
    const svg=group(rect(x,40,w,94,teal,12),.09+.64*c/5)+border(x,40,w,94,12)+
      points(4,i=>arrow(37,68+12*i,x-10,68+12*i,blue))+
      group(points(4,i=>arrow(right+10,68+12*i,443,68+12*i,blue)),.08+.92*transmitted)+
      label(90,52,'ضوء داخل')+label(411,52,'ضوء نافذ')+
      label(x+w/2,28,'العينة الملونة')+number(90,132,100,'%')+number(411,132,100*transmitted,'%')+
      seg(x+4,149,right-4,149,muted,2)+seg(x+4,143,x+4,155,muted,2)+seg(right-4,143,right-4,155,muted,2)+
      number(x+w/2,174,l,'cm')+label(90,155,'الامتصاصية')+number(90,177,A)+
      label(240,212,'الجزء النافذ من الضوء الداخل')+
      group(rect(bar.x,bar.y,bar.w,bar.h,line,5),.6)+
      rect(bar.x,bar.y,bar.w*transmitted,bar.h,blue,3)+
      seg(bar.x+bar.w*transmitted,bar.y-4,bar.x+bar.w*transmitted,bar.y+bar.h+3,ink,1.3);
    return {title:'مسار الضوء عبر الصبغة',svg,
      caption:'عرض العينة يبيّن طول المسار وعمق لونها يبيّن التركيز. الشريط أسفل الرسم يوضح ما نفذ من الضوء الداخل. إذا تضاعفت الامتصاصية فلا يعني ذلك أن نسبة الضوء النافذ انخفضت إلى النصف.'};
  },
  'chem-freezing-point': ({model,values:[m,i]}) => {
    const freezing=model.calc(m,i);
    const left=55, rail=370, at=v=>left+rail*(-v/3);
    const y=176, pointer=at(freezing);
    const ticks=[0,-.5,-1,-1.5,-2,-2.5,-3].map(v=>{
      const x=at(v);
      return seg(x,y+7,x,y+14,muted,1.5)+tag(x,y+34,f(v),{size:13,c:muted,dir:'ltr'});
    }).join('');
    const svg=label(104,37,'مولالية المذاب')+number(104,64,m,'mol/kg')+
      tag(173,64,'×',{dir:'ltr',size:19,c:muted})+
      label(240,37,'معامل الجسيمات')+number(240,64,i)+
      tag(308,64,'=',{dir:'ltr',size:18,c:muted})+
      label(375,37,'مولالية فعّالة')+number(375,64,m*i,'mol/kg')+
      seg(left,82,left+rail,82,line,1)+
      label(107,114,'مرجع الماء النقي')+number(107,138,0,'°C')+
      label(351,114,'تجمّد المحلول')+number(351,138,freezing,'°C')+
      seg(left,y,left+rail,y,line,4)+seg(left,y,pointer,y,blue,4)+
      seg(left,y-11,left,y+7,muted,2)+dot(left,y,4,muted)+
      seg(pointer,y-17,pointer,y+6,blue,2)+dot(pointer,y,6,blue)+ticks+
      label(240,239,'درجة التجمّد (°C): أبرد كلما اتجهنا نحو اليمين');
    return {title:'من الجسيمات الفعّالة إلى درجة التجمّد',svg,
      caption:'علامة الصفر هي درجة تجمّد الماء النقي، والعلامة الزرقاء درجة تجمّد المحلول. المسافة بينهما تمثّل مقدار الانخفاض. المقياس يعرض درجة التجمّد المحسوبة، لا درجة حرارة جهاز تبريد الآن.'};
  },
  'chem-dalton': ({model,values:[x,p]}) => {
    const partialA=model.calc(x,p), partialB=p-partialA;
    const barLeft=42, barWidth=396, at=v=>barLeft+barWidth*v/160;
    const nA=Math.round(28*x);
    const particles=points(28,i=>{
      const col=i%7,row=Math.floor(i/7);
      return dot(65+col*24+(i*13%7),64+row*18+(i*11%5),3.8,(i*11%28)<nA?blue:teal);
    });
    const scale=[0,40,80,120,160].map(value=>{
      const xx=at(value);
      return seg(xx,217,xx,223,muted,1.5)+tag(xx,241,f(value),{size:12,c:muted,dir:'ltr'});
    }).join('');
    const svg=label(139,30,'خليط في وعاء واحد')+
      rect(48,45,184,90,paper,13)+border(48,45,184,90,13)+particles+
      key(100,157,blue,'غاز أ')+key(184,157,teal,'غاز ب')+
      label(348,32,'الضغط الكلّي')+number(348,54,p,'kPa')+
      dot(273,81,4,blue)+label(328,86,'ضغط أ')+number(407,87,partialA,'kPa')+
      dot(273,111,4,teal)+label(328,116,'ضغط ب')+number(407,117,partialB,'kPa')+
      label(348,145,'أ + ب يساوي الضغط الكلّي')+
      label(240,181,'مساهمات الضغط بالكيلوباسكال')+
      group(rect(barLeft,195,barWidth,17,line,5),.28)+
      rect(barLeft,195,at(partialA)-barLeft,17,blue)+
      rect(at(partialA),195,at(p)-at(partialA),17,teal)+
      seg(at(p),190,at(p),215,ink,1.5)+scale;
    return {title:'غازان يشتركان في الضغط الكلّي',svg,
      caption:'النقاط تمثّل تركيب الخليط تقريبًا، لا عدد الجزيئات الحقيقي. شريطا اللون يبيّنان حصة كل غاز من الضغط، ولا يعنيان أنّ الغازين يحتلّان منطقتين منفصلتين.'};
  },
  'chem-boiling-altitude': ({model,values:[t,p]}) => {
    const gap=model.calc(t,p), vapor=p+gap;
    const left=50, rail=375, x=value=>left+rail*value/105;
    const near=Math.abs(gap)<=.5;
    const status=near?'الضغطان متقاربان: قرب بداية الغليان':gap<0?'ضغط البخار أقلّ: دون عتبة الغليان':'ضغط البخار أعلى من ضغط الجو عند هذه الحرارة';
    const bar=(y,value,color)=>group(rect(left,y,rail,15,line,4),.52)+rect(left,y,x(value)-left,15,color,3)+
      seg(x(value),y-6,x(value),y+20,ink,1.4);
    const axis=[0,25,50,75,100].map(n=>seg(x(n),163,x(n),169,muted,1.3)+tag(x(n),186,f(n),{size:12,c:muted,dir:'ltr'})).join('');
    const svg=label(98,29,'حرارة الماء')+number(98,51,t,'°C')+
      label(356,29,'الفرق: بخار − جو')+number(356,51,gap,'kPa')+
      label(115,83,'ضغط بخار الماء')+number(372,81,vapor,'kPa')+bar(91,vapor,blue)+
      label(115,134,'ضغط الجو الخارجي')+number(372,132,p,'kPa')+bar(142,p,teal)+
      axis+label(240,208,'مقياس الضغط المشترك (kPa)')+
      tag(240,241,status,{size:14,c:ink});
    return {title:'مقارنة ضغط البخار بضغط الجو',svg,
      caption:'الشريطان يستخدمان مقياس الضغط نفسه. عند 90°م مثلًا، خفض ضغط الجو يقصّر الشريط الأخضر من غير أن يغيّر ضغط البخار الأزرق. تقارب الطولين يبيّن قرب البداية التقريبية للغليان.'};
  },
  'chem-heat-capacity': ({model,values:[m,d]}) => {
    const Q=model.calc(m,d), other=Q/(m*2.092);
    const left=47, width=386, at=t=>left+width*t/80;
    const track=(y,value,color)=>group(rect(left,y,width,15,line,5),.55)+rect(left,y,at(value)-left,15,color,4)+
      seg(at(value),y-5,at(value),y+19,ink,1.3);
    const ticks=[0,20,40,60,80].map(v=>seg(at(v),170,at(v),177,muted,1.3)+tag(at(v),194,f(v),{size:12,c:muted,dir:'ltr'})).join('');
    const svg=label(126,25,'كتلة كل عيّنة')+number(126,46,m,'kg')+
      label(348,25,'طاقة كل عيّنة')+number(348,46,Q,'kJ')+
      label(125,80,'الماء')+number(370,79,d,'°C')+track(91,d,blue)+
      label(125,132,'مادة افتراضية')+number(370,131,other,'°C')+track(143,other,teal)+
      ticks+label(240,221,'مقياس ارتفاع درجة الحرارة (°C)')+
      tag(240,247,'الحرارة النوعية للمادة الافتراضية نصف قيمة الماء',{size:13,c:muted});
    return {title:'تأثير الحرارة النوعية عند الطاقة نفسها',svg,
      caption:'العينتان متساويتان في الكتلة وتستقبلان الطاقة نفسها. يعرض الشريطان مقدار الزيادة في الحرارة لا درجة الحرارة النهائية. الخواص ثابتة في هذا المثال النظري ولا يحدث تغيّر للحالة.'};
  },
  'chem-gibbs': ({model,values:[h,t]}) => {
    const g=model.calc(h,t), ent=0.08*t;
    const left=47,width=386,x=v=>left+width*(v+32)/64, pointer=x(g);
    const status=Math.abs(g)<1e-8?'لا أفضلية صافية':g<0?'الاتجاه الأمامي مفضّل':'الاتجاه العكسي مفضّل';
    const ticks=[-32,-16,0,16,32].map(n=>seg(x(n),174,x(n),181,muted,1.4)+tag(x(n),198,f(n),{size:12,c:muted,dir:'ltr'})).join('');
    const svg=label(106,28,'تغيّر الإنثالبي')+number(106,52,h,'kJ/mol')+
      tag(240,48,'−',{dir:'ltr',size:19,c:muted})+
      label(372,28,'مساهمة الحرارة والإنتروبي')+number(372,52,ent,'kJ/mol')+
      label(240,85,'تغيّر طاقة غيبس')+number(240,111,g,'kJ/mol')+
      label(118,145,'سالب')+label(240,145,'صفر')+label(362,145,'موجب')+
      seg(left,166,x(0),166,teal,4)+seg(x(0),166,left+width,166,blue,4)+
      seg(pointer,151,pointer,167,ink,2)+dot(pointer,166,5,ink)+ticks+
      tag(240,224,status,{size:17})+label(240,249,'هذا المؤشّر لا يحدّد سرعة التحوّل');
    return {title:'الإشارة تختار اتجاه الأفضلية الحرارية',svg,
      caption:'يشير المؤشّر إلى ناتج طرح مساهمة الحرارة والإنتروبي من تغيّر الإنثالبي. عبور الصفر يغيّر الأفضلية بين الاتجاهين. المقياس ليس مسارًا زمنيًا ولا محاكاة لمعدل التحوّل.'};
  },
  'chem-buffer': ({model,values:[p,r]}) => {
    const ph=model.calc(p,r), left=44, width=392, at=x=>left+width*x/14, marker=at(ph), reference=at(p);
    const share=100*r/(1+r), split=width*share/100;
    const scale=[0,2,4,6,7,8,10,12,14].map(n=>seg(at(n),175,at(n),181,muted,1.4)+tag(at(n),199,f(n),{size:12,c:muted,dir:'ltr'})).join('');
    const svg=label(240,26,'الحصص النسبية لتركيزَي المكوّنين')+
      rect(left,39,width-split,12,blue,3)+rect(left+width-split,39,split,12,teal,3)+
      key(114,72,blue,'الحمض الضعيف')+dot(416,67,5,teal)+label(339,72,'القاعدة المرافقة')+
      label(117,103,'الرقم الهيدروجيني')+number(117,126,ph,'pH')+
      label(362,103,'مرجع تساوي التركيزين')+number(362,126,p,'pKa')+
      seg(left,165,at(7),165,blue,5)+seg(at(7),165,left+width,165,teal,5)+
      seg(at(7),157,at(7),173,line,2)+
      seg(marker,141,marker,165,ink,2)+dot(marker,165,5,ink)+
      seg(reference,166,reference,186,muted,1.5)+dot(reference,167,3,muted)+scale+
      label(240,233,'العلامة العليا: pH · الخط السفلي: pKa')+
      label(240,253,'7 مرجع التعادل التقريبي في هذا المثال');
    return {title:'pH المحلول مقابل pKa المرجعي',svg,
      caption:'الشريط العلوي يوضح حصص التركيز. قد يرتفع pH فوق pKa لكنه يظل في المجال الحمضي تحت 7. عندما يتساوى تركيز المكوّنين تتطابق مواضع علامتَي pH وpKa.'};
  },
  'chem-effusion': ({model,values:[a,b]}) => {
    const ratio=model.calc(a,b), left=46, breadth=390;
    const length=m=>breadth*Math.sqrt(4/m);
    const status=a===b?'المعدّلان متساويان':a<b?'معدّل نفاذ A أكبر':'معدّل نفاذ B أكبر';
    const track=(y,m,color)=>group(rect(left,y,breadth,15,line,4),.54)+rect(left,y,length(m),15,color,3)+
      seg(left+length(m),y-4,left+length(m),y+19,ink,1.2);
    const svg=label(240,28,'معدّلا النفاذ على المقياس النسبي نفسه')+
      tag(76,62,'A',{dir:'ltr',size:16,c:blue})+label(164,62,'الكتلة المولية')+number(364,62,a,'g/mol')+
      track(72,a,blue)+
      tag(76,115,'B',{dir:'ltr',size:16,c:teal})+label(164,115,'الكتلة المولية')+number(364,115,b,'g/mol')+
      track(126,b,teal)+label(240,164,'الشريط الأطول = معدل نفاذ أكبر')+
      label(240,190,'معدل A ÷ معدل B')+number(240,216,ratio)+tag(240,244,status,{size:15});
    return {title:'مقارنة نفاذ غازين افتراضيين',svg,
      caption:'الشريطان يبيّنان معدلَي نفاذ نسبيين على تدريج واحد، لا معدلًا معلومًا بوحدة حجم أو كتلة. عند تساوي الظروف يتغيّر المعدل مع مقلوب الجذر التربيعي للكتلة المولية.'};
  },
  'chem-fusion': ({model,values:[m,l]}) => {
    const energy=model.calc(m,l);
    const left=53, width=374, x=q=>left+width*q/340;
    const r=19+11*Math.sqrt(m);
    const svg=label(108,27,'عند بدء الانصهار')+label(363,27,'بعد اكتمال الانصهار')+
      rect(108-r,76-r,2*r,2*r,blue,6)+
      group(points(16,i=>dot(108-r*.66+(i%4)*r*.44,76-r*.66+Math.floor(i/4)*r*.44,1.8,paper)),.9)+
      vessel(321,51,84,54)+rect(325,100-(10+m*23),76,10+m*23,teal,3)+
      points(9,i=>dot(331+(i*13)%65,96-(i*7)%Math.max(6,5+m*23),1.7,paper))+
      arrow(153,77,310,77,muted)+label(233,62,'تغيّر الحالة')+
      label(108,128,'كتلة العيّنة')+number(108,153,m,'kg')+
      label(363,128,'طاقة الانصهار لكل كغ')+number(363,153,l,'kJ/kg')+
      label(240,177,'الطاقة اللازمة للانصهار الكامل')+number(240,200,energy,'kJ')+
      group(rect(left,215,width,11,line,4),.6)+rect(left,215,x(energy)-left,11,blue,3)+
      seg(x(energy),212,x(energy),229,ink,1.5)+
      [0,85,170,255,340].map(t=>tag(x(t),249,f(t),{size:12,c:muted,dir:'ltr'})).join('');
    return {title:'انصهار كامل لعيّنة نقية',svg,
      caption:'حجم الرمز تقريبي ولا يمثّل كثافة المادة أو تغيّر حجمها. الشريط يقيس الطاقة من بداية الانصهار إلى اكتماله، ولا يمثّل ارتفاع درجة حرارة العيّنة.'};
  },
  'chem-ideal-gas': ({model,values:[v,t]}) => {
    const p=model.calc(v,t), x=48, w=74*v, right=x+w, top=62, bottom=166;
    const velocity=13*Math.sqrt(t/250);
    const clamp=(n,low,high)=>Math.max(low,Math.min(high,n));
    const particles=points(14,i=>{
      const a=x+8+(w-16)*((i*.618033989+.36)%1), b=75+78*((i*.414213562+.12)%1);
      const angle=i*2.4, endX=clamp(a-velocity*Math.cos(angle),x+2,right-2), endY=clamp(b-velocity*Math.sin(angle),top+2,bottom-2);
      return group(seg(a,b,endX,endY,teal,2),.7)+dot(a,b,4,blue);
    });
    const bx=48, bw=382, bEnd=bx+bw*p/model.calc(.5,420);
    const svg=label(193,27,'حيّز الغاز المغلق')+
      rect(x,top,w,bottom-top,paper,8)+border(x,top,w,bottom-top,8)+particles+
      seg(right,top-4,right,bottom+4,muted,4)+seg(right+3,114,right+15,114,muted,3)+
      label(394,65,'حجم الغاز')+number(394,89,v,'L')+
      label(394,126,'الحرارة المطلقة')+number(394,151,t,'K')+
      label(133,195,'ضغط الغاز')+number(344,195,p,'kPa')+
      group(rect(bx,207,bw,13,line,4),.55)+rect(bx,207,bEnd-bx,13,blue,4)+
      seg(bEnd,203,bEnd,224,ink,1.4)+label(240,244,'كمية الغاز ثابتة في الحالات كلها');
    return {title:'ضغط الغاز بين تغيّر الحجم والحرارة',svg,
      caption:'يبقى عدد النقاط ثابتًا. عرض الحيّز يتناسب مع الحجم في هذا الرسم، والأثر خلف النقطة يمثّل اتجاه الحركة وسرعتها التقريبية. الشريط السفلي يقارن قيم الضغط؛ طول أثر الحركة وحده لا يحدّد الضغط.'};
  },
  'chem-spectral-energy': ({model,values:[w,n]}) => {
    const period=w*.16;
    const x0=46, span=388, y0=86, waves=points(130,i=>{
      const offset=span*i/129;
      return `${(x0+offset).toFixed(2)},${(y0-15*Math.sin(2*Math.PI*offset/period)).toFixed(2)} `;
    });
    const a=x0+period/4, b=a+period;
    const energy=model.calc(w,n), eMax=model.calc(400,10), outputX=x0+span*energy/eMax;
    const svg=label(240,27,'شكل الموجة: المسافة بين قمتين متتاليتين')+
      seg(x0,y0,x0+span,y0,line,1)+
      `<polyline fill="none" stroke="${blue}" stroke-width="2.5" stroke-linejoin="round" points="${waves}"/>`+
      seg(a,66,a,55,muted,1.3)+seg(b,66,b,55,muted,1.3)+seg(a,57,b,57,muted,1.3)+
      tag((a+b)/2,50,'λ',{dir:'ltr',size:15,c:ink})+
      label(94,126,'طول الموجة')+number(94,151,w,'nm')+
      label(245,126,'كمية الفوتونات')+number(245,151,n,'µmol')+
      label(380,126,'الطاقة لكل µmol')+number(380,151,model.calc(w,1),'J')+
      label(240,181,'الطاقة الكلية للدفعة')+number(240,205,energy,'J')+
      group(rect(x0,221,span,13,line,4),.52)+rect(x0,221,outputX-x0,13,teal,4)+
      tag(x0,254,'0',{dir:'ltr',size:12,c:muted})+tag(x0+span,254,`${f(eMax)} J`,{dir:'ltr',size:12,c:muted});
    return {title:'طول الموجة وطاقة دفعة الضوء',svg,
      caption:'الموجة مرسومة تخطيطيًا بلون ثابت. عندما يزداد طول الموجة تتباعد القمم وتقل طاقة الفوتون. زيادة كمية الفوتونات لا تغيّر شكل الموجة هنا؛ يظهر أثرها في شريط طاقة الدفعة الكلية.'};
  },
  'chem-isotope-average': ({model,values:[m,p]}) => {
    const mean=model.calc(m,p);
    const light=24, start=53, width=374, x=v=>start+width*(v-light)/6;
    const lightWidth=width*(1-p/100), h=13;
    const meanLabel=new Intl.NumberFormat('ar-u-nu-latn',{maximumFractionDigits:3}).format(mean);
    const axis=points(7,i=>{
      const xx=x(light+i);
      return seg(xx,186,xx,193,muted,1.3)+tag(xx,211,f(light+i),{size:13,c:muted,dir:'ltr'});
    });
    const svg=label(118,25,'النظير الأخفّ')+number(118,50,light,'u')+
      label(359,25,'النظير الأثقل')+number(359,50,m,'u')+
      rect(start,78,lightWidth,h,blue,3)+rect(start+lightWidth,78,width-lightWidth,h,teal,3)+
      number(118,116,100-p,'%')+number(359,116,p,'%')+
      label(240,142,'موقع متوسط الكتلة')+
      seg(start,180,start+width,180,line,4)+
      seg(x(light),180,x(m),180,muted,2)+
      dot(x(light),180,5,blue)+dot(x(m),180,5,teal)+
      seg(x(mean),159,x(mean),175,ink,2)+
      `<path d="M ${x(mean)-5} 173 L ${x(mean)} 181 L ${x(mean)+5} 173 Z" fill="${ink}"/>`+
      axis+tag(240,244,`${meanLabel} u`,{dir:'ltr',size:19});
    return {title:'بين كتلتين ثابتتين: أين يقع المتوسط؟',svg,
      caption:'الأزرق للأخفّ والأخضر للأثقل. الشريط العلوي يعرض نصيب كل نظير من عدد الذرات؛ السهم السفلي يعرض متوسط الكتلة، وليس كتلة نظير ثالث. عند تغيير الوفرة وحدها تبقى علامتا النظيرين في مكانهما.'};
  },
  'chem-ion-electrons': ({model,values:[z,q]}) => {
    const e=model.calc(z,q), paired=Math.min(z,e);
    const counter=(n,x,y,color,symbol,kind)=>points(n,i=>{
      const xx=x+(i%10)*16, yy=y+Math.floor(i/10)*18;
      return `<g data-particle="${kind}">${i>=paired?`<circle cx="${xx}" cy="${yy}" r="7" fill="none" stroke="${ink}" stroke-width="1" stroke-dasharray="2 1"/>`:''}${
        dot(xx,yy,5,color)}${tag(xx,yy+3.1,symbol,{size:9,c:paper,weight:800,dir:'ltr'})}</g>`;
    });
    const charge=`${q>0?'+':''}${f(q)} e`;
    const status=q===0?'يتساوى العددان: ذرّة متعادلة':q>0?'فائض في عدد البروتونات: أيون موجب':'فائض في عدد الإلكترونات: أيون سالب';
    const svg=label(132,28,'بروتونات (+)')+number(132,52,z)+
      label(352,28,'إلكترونات (−)')+number(352,52,e)+
      rect(41,67,181,96,paper,9)+border(41,67,181,96,9)+
      rect(261,67,181,96,paper,9)+border(261,67,181,96,9)+
      counter(z,60,89,teal,'+','p')+counter(e,280,89,blue,'−','e')+
      label(240,187,'الشحنة الصافية: البروتونات ناقص الإلكترونات')+
      tag(240,218,charge,{size:21,dir:'ltr'})+
      label(240,246,status);
    return {title:'ميزان البروتونات والإلكترونات',svg,
      caption:'كل علامة تمثّل جسيمًا واحدًا، والإطار المتقطّع يميّز الجسيمات التي ليس لها مقابل في العدّ. الصندوقان لترتيب العدّ وليسا رسمًا لمواضع الجسيمات داخل الذرّة.'};
  },
  'chem-crystal-density': ({model,values:[a,m]}) => {
    const size=150*a, offset=.29*size, left=140-size/2, top=83, right=left+size, bottom=top+size;
    const volume=new Intl.NumberFormat('ar-u-nu-latn',{maximumFractionDigits:3}).format(a**3);
    const face=(d,opacity)=>`<path d="${d}" stroke="${blue}" stroke-width="2" fill="${blue}" fill-opacity="${opacity}"/>`;
    const svg=label(147,32,'خلية بلورية مكعّبة')+
      face(`M ${left} ${top} L ${left+offset} ${top-offset} H ${right+offset} L ${right} ${top} Z`,.16)+
      face(`M ${right} ${top} L ${right+offset} ${top-offset} V ${bottom-offset} L ${right} ${bottom} Z`,.24)+
      face(`M ${left} ${top} H ${right} V ${bottom} H ${left} Z`,.32)+
      seg(left,bottom+12,right,bottom+12,muted,1.4)+
      seg(left,bottom+7,left,bottom+17,muted,1.4)+seg(right,bottom+7,right,bottom+17,muted,1.4)+
      number((left+right)/2,bottom+35,a,'nm')+
      rect(262,42,179,176,paper,11)+border(262,42,179,176,11)+
      label(352,69,'حجم الخلية = الضلع³')+tag(352,93,`${volume} nm³`,{size:18,dir:'ltr'})+
      label(352,120,'الكتلة المولية للوحدة')+number(352,144,m,'g/mol')+
      seg(281,157,423,157,line,1)+
      label(352,177,'كثافة البلورة')+number(352,201,model.calc(a,m),'g/cm³');
    return {title:'الضلع يتغيّر في ثلاثة أبعاد',svg,
      caption:'النموذج يحتوي على أربع وحدات صيغة لكل خلية دائمًا. طول حافة المكعّب المرسومة يتغيّر مع الضلع؛ حجم الخلية الذي نقسم عليه الكتلة هو مكعّب هذا الطول، لا الطول نفسه.'};
  },
  'chem-first-order': ({model,values:[t,k]}) => {
    const current=model.calc(t,k), half=Math.log(2)/k;
    const x0=214,y0=199,w=226,h=130, x=s=>x0+w*s/24, y=c=>y0-h*c/100;
    const trace=points(49,i=>`${x(i/2)},${y(model.calc(i/2,k))} `);
    const remains=Math.round(15*current/100);
    const guides=[0,50,100].map(c=>seg(x0,y(c),x0+w,y(c),line,1)+
      tag(x0-17,y(c)+4,f(c),{size:12,c:muted,dir:'ltr'})).join('');
    const halfMark=half<=24 ? seg(x(half),y(50),x(half),y0,muted,1.4)
      +dot(x(half),y(50),5,paper)+dot(x(half),y(50),3,muted) : '';
    return {title:'نصف التركيز، لا نقص ثابت في كل دقيقة',
      caption:'لون المؤشّر تخطيطي. المنحنى يرسم التركيز المتبقّي، والنقطة الخضراء هي قراءتك. النقطة الرمادية تحدد أول وصول إلى النصف إن كان نصف العمر داخل 24 دقيقة؛ وإلا تظل قيمته مكتوبة أسفل الوعاء.',
      svg:label(95,35,'المؤشّر المتبقّي')+
        group(rect(59,90,72,99,blue,5),0.10+current/100*.55)+
        cloud(remains,64,99,61,81,blue)+vessel(56,75,78,115)+
        number(95,216,current,'mmol/L')+tag(108,247,`نصف العمر: ${f(half)} دقيقة`,{size:13,c:muted})+
        label(324,29,'التركيز (mmol/L)')+guides+
        seg(x0,y0,x0+w,y0,muted,1.5)+seg(x0,y0-h,x0,y0,muted,1.5)+
        points(5,i=>tag(x(i*6),220,f(i*6),{size:12,c:muted,dir:'ltr'}))+
        `<polyline points="${trace}" fill="none" stroke="${blue}" stroke-width="3" stroke-linejoin="round"/>`+
        halfMark+seg(x(t),y0,x(t),y(current),teal,2)+dot(x(t),y(current),5.5,teal)+
        label(328,247,'الزمن بالدقائق')};
  },
  'chem-equilibrium': ({model,values:[q,k]}) => {
    const indicator=model.calc(q,k), x=240+170*Math.log(indicator)/Math.log(40);
    const side=indicator<.999999?'f':indicator>1.000001?'r':'equal';
    const direction=side==='f'?'التغيّر الصافي نحو B':side==='r'?'التغيّر الصافي نحو A':'اتزان: لا تغيّر صافٍ';
    const svg=label(110,27,'الحالة الحالية')+tag(110,49,`Q = ${f(q)}`,{dir:'ltr',size:18})+
      label(370,27,'مرجع الاتزان')+tag(370,49,`K = ${f(k)}`,{dir:'ltr',size:18})+
      tag(90,106,'A',{dir:'ltr',size:21})+tag(390,106,'B',{dir:'ltr',size:21})+
      group(arrow(135,84,345,84,teal),side==='r'?.25:1)+
      group(arrow(345,114,135,114,blue),side==='f'?.25:1)+
      label(240,147,'موقع الحالة بالنسبة إلى الاتزان')+
      seg(70,167,240,167,teal,4)+seg(240,167,410,167,blue,4)+
      seg(240,160,240,175,muted,1.4)+dot(x,167,5,ink)+
      label(70,190,'أقل من 1')+tag(240,190,'1',{size:13,c:muted,dir:'ltr'})+label(410,190,'أكبر من 1')+
      tag(240,217,`Q/K = ${f(indicator)}`,{dir:'ltr',size:18})+tag(240,245,direction,{size:16});
    return {title:'اتجاهان دائمًا، وقد تتوازن المحصلة',svg,
      caption:'السهم الأبرز يبيّن جهة التغيّر الصافي فقط، ولا يمثّل سرعة مقيسة. عند الاتزان يظل الاتجاهان مرسومين بالقوة نفسها، لأن معدّلَيهما متساويان. موضع نسبة Q/K على مقياس لوغاريتمي.'};
  }
};
