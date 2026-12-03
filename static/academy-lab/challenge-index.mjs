import pascal from './challenges/pascal.mjs';
import manometer from './challenges/manometer.mjs';
import beam from './challenges/beam.mjs';
import sieve from './challenges/sieve.mjs';
import optics from './challenges/optics.mjs';
import leveling from './challenges/leveling.mjs';
import tensile from './challenges/tensile.mjs';
import flow from './challenges/flow.mjs';
import circuit from './challenges/circuit.mjs';
import chromatography from './challenges/chromatography.mjs';

// Stable URLs; branch/topic labels match the existing model catalogue.
const phy='الفيزياء', civil='الهندسة المدنية', chem='الكيمياء';
const inTopic=(module,branch,topic,keywords='')=>({...module,branch,topic,keywords});

export default [
  inTopic(pascal,phy,'الموائع','الضغط هيدروليك رافعة'),
  inTopic(manometer,civil,'ميكانيكا الموائع','مانومتر ضغط قياس منسوب'),
  inTopic(beam,civil,'مقاومة المواد','عزم الانحناء عارضة'),
  inTopic(sieve,civil,'ميكانيكا التربة','مناخل منخل فرز تدرج الحبيبات'),
  inTopic(optics,phy,'الضوء','انكسار انعكاس سنل'),
  inTopic(leveling,civil,'المساحة','تسوية مناسيب منسوب BS IS FS HI RL'),
  inTopic(tensile,civil,'مقاومة المواد','شد إجهاد انفعال كسر'),
  inTopic(flow,civil,'ميكانيكا الموائع','تدفق تصرف تسرب استمرارية'),
  inTopic(circuit,phy,'الكهرباء','دائرة مقاومة توالي توازي'),
  inTopic(chromatography,chem,'التحليل الكيميائي','كروماتوغرافيا كروماتوجرافيا فصل اصباغ Rf'),
];
