import assert from 'node:assert/strict';
import test from 'node:test';
import physics from '../static/academy-lab/physics.mjs';
import chemistry from '../static/academy-lab/chemistry.mjs';
import nature from '../static/academy-lab/natural.mjs';
import engineering from '../static/academy-lab/engineering.mjs';
import physicsScenes from '../static/academy-lab/scenes-physics.mjs';
import chemistryScenes from '../static/academy-lab/scenes-chemistry.mjs';
import natureScenes from '../static/academy-lab/scenes-natural.mjs';
import engineeringScenes from '../static/academy-lab/scenes-engineering.mjs';
import {count,getTask,checkPrediction,tickCount,atTick,tick} from '../static/academy-lab/protocols.mjs';

const groups=[physics,chemistry,nature,engineering];
const models=groups.flat();
test('100 unique models, each with ten guided tasks',()=>{
  for(const group of groups)assert.equal(group.length,25);
  assert.equal(new Set(models.map(m=>m.id)).size,100);
  assert.equal(new Set(models.map(m=>m.title)).size,100);
  assert.equal(count*models.length,1000);
  for(const m of models){
    assert.match(m.id,/^[a-z0-9-]+$/);
    for(const field of ['title','topic','branch','goal','setup','why'])assert.ok(m[field]?.trim(),m.id);
    assert.equal(m.vars.length,2,m.id);
    for(const v of m.vars){
      const [label,unit,min,max,step,initial]=v;
      assert.ok(label&&typeof unit==='string'&&min<max&&step>0&&tickCount(v)>=9&&min<=initial&&initial<=max,m.id);
      assert.ok(Math.abs((max-min)/step-tickCount(v)) < 1e-7,m.id);
    }
    for(let x=0;x<=16;x++)for(let y=0;y<=16;y++)assert.ok(Number.isFinite(m.calc(tick(m.vars[0],x/16),tick(m.vars[1],y/16))),m.id);
  }
});
test('every guided task provides scientific feedback and is actually solvable',()=>{
  for(const m of models)for(let id=0;id<count;id++){
    const task=getTask(m,id),v=m.vars[task.axis],start=task.start;
    assert.ok(task.answer&&task.why&&task.predict&&task.instruction, m.id+':'+id);
    for(const n of [undefined,'NaN','Infinity'])if(n)assert.ok(!task.answer.includes(n));
    const pair=b=>task.axis?[start[0],b]:[b,start[1]];
    const grid=Array.from({length:tickCount(v)+1},(_,i)=>pair(atTick(v,i)));
    const other=m.vars[1-task.axis], gridAll=[...grid,...grid.map(p=>task.axis?[tick(other,.74),p[1]]:[p[0],tick(other,.74)])];
    assert.ok(!task.done(start,null,[]), 'premature '+m.id+':'+id);
    assert.ok(grid.some(values=>task.done(values,start,gridAll)), 'unsolvable '+m.id+':'+id);
  }
});
test('reference numbers: Pascal multiplication and force-area units',()=>{
  const p=models.find(m=>m.id==='phy-pascal');
  assert.equal(p.calc(25,10),250);
  assert.equal(p.calc(30,4),120);
  assert.equal(p.output[1],'N');
});

test('dynamic scenes use the correct models, valid samples, and both inputs',()=>{
  const sceneGroups=[physicsScenes,chemistryScenes,natureScenes,engineeringScenes];
  const catalog=new Map(models.map(m=>[m.id,m]));
  assert.ok(new Set(sceneGroups.flatMap(s=>Object.keys(s))).size>=42);
  sceneGroups.forEach((sceneGroup,i)=>{
    const allowed=new Set(groups[i].map(m=>m.id));
    for(const [id,render] of Object.entries(sceneGroup)){
      assert.ok(allowed.has(id),id);
      const model=catalog.get(id);
      const draw=(x,y)=>{
        const scene=render({model,values:[tick(model.vars[0],x),tick(model.vars[1],y)]});
        assert.ok(scene.title?.trim()&&scene.caption?.trim()&&scene.svg?.trim(),id);
        assert.doesNotMatch(scene.svg, /NaN|Infinity|undefined|<script|\son[a-z]+\s*=/i,id);
        return scene.svg;
      };
      const start=draw(0,0);
      assert.notEqual(start,draw(1,0),id);
      assert.notEqual(start,draw(0,1),id);
      draw(1,1);
      draw(.5,.5);
    }
  });
});

test('each applied challenge has a distinct stable entry and mounting API',async()=>{
  const {default: challenges}=await import('../static/academy-lab/challenge-index.mjs');
  assert.ok(challenges.length>=5);
  assert.equal(new Set(challenges.map(x=>x.id)).size,challenges.length);
  assert.equal(new Set(challenges.slice(0,5).map(x=>x.tag)).size,5);
  for(const c of challenges){
    assert.match(c.id,/^[a-z0-9-]+$/);
    assert.match(c.icon,/^[a-z0-9-]+$/);
    assert.equal(typeof c.mount,'function');
    assert.ok(c.title?.trim()&&c.description?.trim()&&c.tag?.trim());
  }
});

test('second set of hands-on scenarios follows the five original experiments',async()=>{
  const {default: challenges}=await import('../static/academy-lab/challenge-index.mjs');
  assert.deepEqual(challenges.slice(0,10).map(x=>x.id),
    ['pascal','manometer','beam','sieve','optics','leveling','tensile','flow','circuit','chromatography']);
  assert.equal(new Set(challenges.slice(5,10).map(x=>x.tag)).size,5);
});

test('checks are answerable, accept real predictions and use Western numerals',()=>{
  for(const m of models) for(let i=0;i<count;i++){
    const t=getTask(m,i), {check}=t;
    assert.doesNotMatch(t.instruction,/[٠-٩]/);
    assert.ok(check?.reason,m.id);
    assert.equal(checkPrediction(t,undefined),null);
    if(check.options){
      assert.equal(check.options.filter(([value])=>checkPrediction(t,value)).length,1,`${m.id}:${i}`);
    }else{
      assert.equal(checkPrediction(t,check.target),true);
      assert.equal(checkPrediction(t,check.target+Math.abs(check.target)+10),false);
    }
  }
});
test('nature models retain all original tailored lessons and a scene for each additional one',()=>{
  const selected=nature.filter(m=>m.lesson);
  for(const id of ['nat-dew-point','nat-map-scale','nat-parallax','nat-rock-porosity','nat-tree-canopy','nat-seismic-lag','nat-reflective-roof'])assert.ok(selected.some(m=>m.id===id),id);
  for(const {id,lesson} of selected){
    for(const key of ['audience','context','focus'])assert.ok(lesson[key]?.trim(),id);
    assert.ok(natureScenes[id],id);
  }
});

test('comparison presets fit existing instruments and encode scientific reference cases',async()=>{
  const {comparisons}=await import('../static/academy-lab/compare-cases.mjs');
  const authored=models.filter(m=>m.lesson?.investigation).map(m=>[m.id,m.lesson.investigation]);
  for(const [id,scenario] of [...Object.entries(comparisons),...authored]){
    const m=models.find(m=>m.id===id);
    assert.ok(m?.lesson,id);
    assert.ok([...Object.keys(physicsScenes),...Object.keys(chemistryScenes),...Object.keys(natureScenes),...Object.keys(engineeringScenes)].includes(id),id);
    assert.ok([2,3].includes(scenario.cases.length),id);
    assert.ok(scenario.choices[scenario.correct]&&scenario.why,id);
    assert.equal(new Set(scenario.cases.map(([,params])=>params.join(','))).size,scenario.cases.length,id);
    for(const [,params] of scenario.cases) params.forEach((value,i)=>{
      const v=m.vars[i], n=(value-v[2])/v[4];
      assert.ok(value>=v[2]&&value<=v[3]&&Math.abs(n-Math.round(n))<1e-8,id);
    });
  }
  const read=id=>comparisons[id].cases.map(([,p])=>models.find(m=>m.id===id).calc(...p));
  const [a,b]=read('chem-mass-percent'); assert.equal(a,10);assert.ok(b>5&&b<5.3);
  const [c,d]=read('eng-soil-dry-density');assert.ok(c>d);
  const [e,f]=read('eng-permeability');assert.ok(Math.abs(e/2-f)<1e-10);
  const [g,h]=read('phy-pendulum');assert.ok(Math.abs(h/g-Math.sqrt(2))<1e-10);
  const [j,k]=read('phy-string-frequency');assert.ok(Math.abs(j-k)<1e-10);
  const [l,m]=read('nat-seismic-lag');assert.ok(Math.abs(2*l-m)<1e-10);
  assert.deepEqual(read('nat-reflective-roof'),[600,200]);
  assert.deepEqual(read('phy-door-torque'),[6,3,6]);
  assert.deepEqual(read('phy-insulation'),[8,4,8]);
  assert.deepEqual(read('eng-roof-runoff').map(v=>Number(v.toFixed(3))),[.9,1.8,1.8]);
  assert.deepEqual(read('eng-earthwork-section'),[460,460,560]);
  assert.deepEqual(read('chem-dalton'),[25,50,70]);
});

test('five authored investigations retain exact teaching cases',()=>{
  const expected={
    'phy-spring':[6,3,6], 'eng-soil-porosity':[300,100,300],
    'chem-freezing-point':[-.372,-.744,-.744],
    'nat-plate-drift':[800,800,1600], 'nat-inverse-square-light':[.5,.125,.5]
  };
  for(const [id,result] of Object.entries(expected)){
    const m=models.find(m=>m.id===id);
    assert.equal(m.lesson.investigation.cases.length,3,id);
    assert.deepEqual(m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(6))),result,id);
  }
});

test('second set of authored investigations validates physical relationships and units',()=>{
  const series=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>m.calc(...p));
  };
  const [a,b,c]=series('phy-buoyancy');assert.ok(c>a&&a>b);
  const [d,e,f]=series('eng-darcy-head');assert.ok(Math.abs(d*2-e)<1e-10&&Math.abs(d*4-f)<1e-10);
  assert.deepEqual(series('chem-absorbance'),[.1,.2,.2]);
  assert.deepEqual(series('nat-roof-rain'),[1280,2560,2560]);
});

test('the Academy PhET companion conserves momentum and teaches both collision limits',async()=>{
  const {cartCollision}=await import('../static/academy-lab/phet-guide.mjs');
  for(const m1 of [.5,1,1.5,2])for(const m2 of [.5,1,1.5,2]){
    const u1=1,u2=0;
    const elastic=cartCollision(m1,m2,u1,u2,1), sticking=cartCollision(m1,m2,u1,u2,0);
    for(const {v1,v2} of [elastic,sticking]) assert.ok(Math.abs(m1*v1+m2*v2-m1)<1e-10);
    assert.ok(Math.abs(m1*elastic.v1**2+m2*elastic.v2**2-m1)<1e-10);
    assert.equal(sticking.v1,sticking.v2);
  }
});

test('heat, signed grade, dilution and survey comparisons preserve their reference readings',()=>{
  const outputs=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,v])=>Number(m.calc(...v).toFixed(2)));
  };
  assert.deepEqual(outputs('phy-water-heating'),[83.72,125.58,62.79]);
  assert.deepEqual(outputs('eng-road-grade'),[2,-2,-2]);
  assert.deepEqual(outputs('chem-molarity'),[.6,.3,.3]);
  assert.deepEqual(outputs('nat-hill-grade'),[10,10,20]);
  const [a,b,c]=outputs('nat-sunlight-delay');
  assert.ok(Math.abs(b-a-9.98)<.02&&Math.abs(c-a-5)<.02);
});

test('acceleration, surveyed area, saturation and wind scenarios retain their reference behavior',()=>{
  const reads=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>m.calc(...p));
  };
  assert.deepEqual(reads('phy-newton-cart'),[4,3.6,5]);
  assert.deepEqual(reads('eng-trapezoid-area'),[480,440,480]);
  assert.deepEqual(reads('chem-solubility'),[100,150,150]);
  const [a,b,c]=reads('nat-wind-material');assert.ok(Math.abs(b/a-8)<1e-9&&Math.abs(c/a-2)<1e-9);
});

test('echo, weighted measures, and volume-related teaching cases yield their reference values',()=>{
  const reads=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(5)));
  };
  assert.deepEqual(reads('phy-echo'),[.11765,.14706,.125]);
  assert.deepEqual(reads('eng-weighted-estimate'),[40,43.33333,30]);
  assert.deepEqual(reads('chem-isotope-average'),[24.8,26,27.2]);
  assert.deepEqual(reads('nat-planet-density'),[5.51,.68875,11.02]);
  assert.deepEqual(reads('nat-sorting-bin'),[30,20,40]);
});

test('optics, projection, phase change and observational model decisions use verified inputs',()=>{
  const reads=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(2)));
  };
  assert.deepEqual(reads('phy-thin-lens'),[13.33,28,37.5]);
  assert.deepEqual(reads('eng-tape-slope'),[40,37.59,34.47]);
  assert.deepEqual(reads('chem-fusion'),[60,120,60]);
  assert.deepEqual(reads('nat-transit-depth'),[1,4,1]);
  assert.deepEqual(reads('nat-geothermal-gradient'),[55,95,95]);
});

test('radiation, expansion, boiling and orbital scenarios have validated reference readings',()=>{
  const reads=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(6)));
  };
  assert.deepEqual(reads('phy-malus'),[40,15,25]);
  assert.deepEqual(reads('eng-thermal-expansion'),[.96,.96,1.92]);
  const [below,lowerPressure,higherTemp]=reads('chem-boiling-altitude');
  assert.ok(below<-27&&lowerPressure>0&&higherTemp>lowerPressure);
  const [a,b,c]=reads('nat-kepler-year');assert.ok(Math.abs(8*a-b)<.00001&&Math.abs(b/2-c)<.00001);
  assert.deepEqual(reads('nat-solar-roof'),[10,16,16]);
});

test('measurement transfer accepts local numerals and rejects invalid or unrelated units',async()=>{
  const {parseMeasurement,acceptsMeasurement,measurementChecks}=await import('../static/academy-lab/measurement-checks.mjs');
  assert.equal(parseMeasurement('٩٦٠'),960);
  assert.equal(parseMeasurement('٧٥٫٠'),75);
  assert.ok(Number.isNaN(parseMeasurement('75 %')));
  assert.ok(Number.isNaN(parseMeasurement('')));
  assert.ok(acceptsMeasurement(measurementChecks['phy-malus'],75));
  assert.ok(!acceptsMeasurement(measurementChecks['eng-thermal-expansion'],.96));
});

test('sound, flow, strain, light and altitude cases preserve expected scientific relations',()=>{
  const reads=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>m.calc(...p));
  };
  assert.deepEqual(reads('phy-beat-frequency'),[3,3,0]);
  const r=reads('eng-reynolds').map(v=>Math.round(v));assert.deepEqual(r,[2000,2000,6000]);
  const e=reads('eng-nominal-strain').map(v=>Number(v.toFixed(2)));assert.deepEqual(e,[.8,.4,.8]);
  const [a,b,c]=reads('chem-spectral-energy');assert.ok(Math.abs(a-c)<1e-9&&a>b);
  assert.deepEqual(reads('nat-temperature-altitude'),[15,10,1]);
});

test('timing, azimuth, ion count and energy/water balance decisions preserve expected values',()=>{
  const reads=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(2)));
  };
  assert.deepEqual(reads('phy-capacitor-charge'),[4.82,3.8,2.68]);
  assert.deepEqual(reads('eng-azimuth-east'),[20,20,-20]);
  assert.deepEqual(reads('chem-ion-electrons'),[12,10,10]);
  assert.deepEqual(reads('nat-motor-energy'),[.2,.8,.4]);
  assert.deepEqual(reads('nat-water-balance'),[10,0,-10]);
});

test('light, divider, flow, cubic volume and angular size cases are consistent',()=>{
  const v=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(6)));
  };
  assert.deepEqual(v('phy-double-slit'),[1.1,1.65,3.3]);
  assert.deepEqual(v('phy-series-divider'),[2,2,3]);
  assert.deepEqual(v('eng-continuity-pipe'),[.8,3.2,.8]);
  const [a,b,c]=v('chem-crystal-density');assert.ok(Math.abs(a/8-b)<.00001&&Math.abs(a/4-c)<.00001);
  const [d,e,f]=v('nat-angular-size');assert.equal(d,e);assert.ok(f>d);
});

test('wave, torsion, gas, gravity and emissions investigations retain reference values',()=>{
  const v=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(2)));
  };
  assert.deepEqual(v('phy-sound-wave'),[1,1,2]);
  assert.deepEqual(v('eng-torsion'),[.46,.93,1.11]);
  const [gasA,gasB,gasC]=v('chem-ideal-gas');assert.equal(gasA,gasC);assert.ok(gasB<gasA);
  assert.deepEqual(v('nat-surface-gravity'),[9.81,2.45,9.81]);
  assert.deepEqual(v('nat-emissions-mileage'),[18.48,13.86,20.79]);
});

test('virtual generator, temperature gap, classroom column and pressure scenarios have expected readings',()=>{
  const v=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(2)));
  };
  assert.deepEqual(v('phy-hand-generator'),[150.8,150.8,125.66]);
  assert.deepEqual(v('phy-expansion'),[3.68,2.76,3.68]);
  assert.deepEqual(v('eng-column-ideal-buckling'),[24.67,6.17,24.67]);
  assert.deepEqual(v('eng-hydrostatic-wall'),[16.55,38.63,45.98]);
  assert.deepEqual(v('chem-effusion'),[1,2,.5]);
});

test('all nature models offer assessed investigations with scene and scientific readings',async()=>{
  const {comparisons}=await import('../static/academy-lab/compare-cases.mjs');
  assert.equal(nature.filter(m=>m.lesson?.investigation||comparisons[m.id]).length,25);
  const values=id=>{
    const m=nature.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(1)));
  };
  assert.deepEqual(values('nat-map-scale'),[4,8,4]);
  assert.deepEqual(values('nat-rock-porosity'),[50,100,40]);
  const [a,b,c]=values('nat-dew-point');assert.ok(a<18&&b>18&&c>b);
  assert.deepEqual(values('nat-parallax'),[5,2.5,5]);
  assert.deepEqual(values('nat-tree-canopy'),[20000,30000,40000]);
});

test('Pascal work, angle references, shear, stress and heating decisions have expected readings',()=>{
  const v=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(2)));
  };
  assert.deepEqual(v('phy-pascal'),[100,100,200]);
  assert.deepEqual(v('phy-refraction'),[29.63,25.37,35.26]);
  assert.deepEqual(v('eng-beam-shear'),[13.5,4.5,9]);
  assert.deepEqual(v('eng-tensile-section'),[79.58,39.79,79.58]);
  assert.deepEqual(v('chem-heat-capacity'),[20.92,20.92,41.84]);
});

test('Ohm, span, section, ideal vapor and first-order comparisons have verified reference values',()=>{
  const v=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(2)));
  };
  assert.deepEqual(v('phy-ohm-current'),[5,5,10]);
  assert.deepEqual(v('eng-midspan-moment'),[10,20,20]);
  assert.deepEqual(v('eng-beam-section'),[1000,2250,1440]);
  assert.deepEqual(v('chem-raoult'),[8,4,8]);
  assert.deepEqual(v('chem-first-order'),[100,49.66,24.66]);
});

test('graded sieve, sight height, abstract pH and light cases retain expected physical relations',()=>{
  const v=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(2)));
  };
  assert.deepEqual(v('eng-sieve-pass'),[62.5,70,50]);
  assert.deepEqual(v('eng-leveling-hi'),[100.3,99.7,100.3]);
  assert.deepEqual(v('chem-buffer'),[4.8,4.5,5.1]);
  const [a,b,c]=v('chem-osmotic-pressure');assert.ok(Math.abs(2*a-b)<.02&&Math.abs(1.1*a-c)<.02);
  assert.deepEqual(v('chem-fluorescence'),[200,400,400]);
});

test('circuit, light threshold, fluid pressure and equilibrium cases retain their reference values',()=>{
  const v=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(3)));
  };
  assert.deepEqual(v('phy-parallel-resistors'),[200,200,300]);
  const [a,b,c]=v('phy-light-distance');assert.ok(a<.12&&b>=.12&&c<.12);
  assert.deepEqual(v('eng-fluid-gauge'),[1569.6,2354.4,2354.4]);
  assert.deepEqual(v('chem-gibbs'),[4,0,-4]);
  assert.deepEqual(v('chem-equilibrium'),[.5,1,2]);
});

test('all 100 models retain individually authored instruction, assessment and dynamic visuals',async()=>{
  const {comparisons}=await import('../static/academy-lab/compare-cases.mjs');
  const scenes={...physicsScenes,...engineeringScenes,...chemistryScenes,...natureScenes};
  for(const m of models){
    const inquiry=m.lesson?.investigation??comparisons[m.id];
    assert.ok(m.lesson?.audience&&m.lesson?.context&&m.lesson?.focus,m.id);
    assert.ok(inquiry?.choices[inquiry.correct]&&inquiry.why,m.id);
    assert.equal(typeof scenes[m.id],'function',m.id);
  }
  assert.equal(Object.keys(scenes).length,100);
});

test('the final five models have validated reasoning cases',()=>{
  const v=id=>{
    const m=models.find(m=>m.id===id);
    return m.lesson.investigation.cases.map(([,p])=>Number(m.calc(...p).toFixed(2)));
  };
  assert.deepEqual(v('phy-momentum-cart'),[1.33,.8,1]);
  const [a,b,c]=v('phy-gas-piston');assert.ok(Math.abs(b-2*a)<.02);assert.equal(b,c);
  assert.deepEqual(v('chem-arrhenius').map(Math.round),[20,30,9]);
  assert.deepEqual(v('chem-enzyme-model'),[50,66.67,80]);
  assert.deepEqual(v('chem-diffusion'),[6,24,12]);
});
