// Optional transfer questions are separate from the instrument settings and reading log.
export const measurementChecks={
  'eng-tensile-section':{
    prompt:'احسب مساحة المقطع الأصلي للعينة في الحالة الأولى، بالملّيمتر المربّع.',
    unit:'mm²',target:16*Math.PI,tolerance:.15,
    hint:'القطر 8 mm؛ نصف القطر 4 mm. مساحة الدائرة تساوي π × مربع نصف القطر.',
    why:'صحيح: مساحة الدائرة π × 4² تساوي نحو 50.27 mm²، وهي المساحة الأصلية المستخدمة في الإجهاد الاسمي.'
  },
  'phy-series-divider':{
    prompt:'في الإعداد الناجح، كم تبلغ المقاومة الكلّية التي تراها بطارية 6 V؟',
    unit:'Ω',target:1200,tolerance:1,
    hint:'حوّل 5 mA إلى أمبير، ثم اقسم جهد البطارية على التيار الكلّي.',
    why:'صحيح: 6 V ÷ 0.005 A = 1200 Ω، وهو مجموع المقاومتين 800 و400 Ω.'
  },
  'eng-nominal-strain':{
    prompt:'في الحالة الأولى، اكتب الانفعال ككسر عشري بلا علامة النسبة المئوية.',
    unit:'بلا وحدة',target:.008,tolerance:.00005,
    hint:'لقراءة الانفعال باعتباره كسرًا، اقسم القيمة المعروضة بالنسبة المئوية على 100.',
    why:'صحيح: 0.8% تعني 0.008 من طول القياس الأصلي. الانفعال نسبة بلا وحدة.'
  },
  'eng-thermal-expansion':{
    prompt:'حوّل الاستطالة المقروءة في الحالة الأولى إلى ميكرومتر.',
    unit:'µm',target:960,tolerance:1,
    hint:'كل 1 mm يعادل 1000 µm. اضرب القراءة بالمليمتر في 1000.',
    why:'صحيح: 0.96 mm تساوي 960 µm. تبدّلت الوحدة، لا مقدار الاستطالة.'
  },
  'phy-malus':{
    prompt:'في الحالة الثالثة، كم بالمئة من شدة الضوء الساقط لم تنفذ عبر المرشّح؟',
    unit:'%',target:75,tolerance:.1,
    hint:'اقسم الشدة النافذة على الشدة الساقطة، ثم اطرح النسبة النافذة من 100%.',
    why:'صحيح: 25 من 100 واط/م² نفذت، أي 25%، والباقي 75% لم ينفذ.'
  }
};
export function parseMeasurement(value){
  const normalized=String(value).trim().replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)-(d.charCodeAt(0)>=0x6f0?0x6f0:0x660))).replace(/[٫,]/g,'.');
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)?Number(normalized):NaN;
}
export function acceptsMeasurement(question,value){
  return Number.isFinite(value)&&Math.abs(value-question.target)<=question.tolerance;
}
