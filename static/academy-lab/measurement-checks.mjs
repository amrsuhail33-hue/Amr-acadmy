// Optional transfer questions are separate from the instrument settings and reading log.
export const measurementChecks={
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
