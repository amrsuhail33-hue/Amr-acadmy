import { test } from 'node:test'
import assert from 'node:assert/strict'
import {cases,companions,at,best,close,parse,shapes,traceLabel} from '../static/academy-lab/lesson-kit.mjs'
import {models,challenges,loadModels,loadChallenges} from '../static/academy-lab/shelf.mjs'
import original from '../static/academy-lab/challenge-index.mjs'
import {getTask,atTick,tickCount,count,vlsEqual} from '../static/academy-lab/protocols.mjs'
import {comparisons} from '../static/academy-lab/compare-cases.mjs'

const all=[]
const names=[]
for(const [group,load] of Object.entries(loadModels)){
  const [{default:family},{default:draw}]=await load()
  for(const m of family){
    all.push(m)
    const {id,title,goal,branch,topic,lesson}=m
    names.push({id,title,goal,branch,topic,group,inquiry:(lesson?.investigation||comparisons[id])?.title})
    assert.equal(typeof draw[id],'function',id)
  }
}
test('lightweight index matches source, routes and instruments',async()=>{
  assert.deepEqual(models,JSON.parse(JSON.stringify(names)))
  assert.deepEqual(challenges,JSON.parse(JSON.stringify(original.map(({id,title,tag,icon,description,topic,branch,keywords,objective})=>
    ({id,title,tag,icon,description,topic,branch,keywords,objective})))))
  for(const c of challenges)assert.equal((await loadChallenges[c.id]()).default.mount,original.find(x=>x.id===c.id).mount)
  assert.equal(models.length,100)
  assert.equal(new Set(models.map(m=>m.id)).size,100)
  assert.deepEqual(Object.keys(cases).sort(),models.map(m=>m.id).sort())
  assert.equal(new Set(Object.values(cases).map(q=>q.question)).size,100)
})
function onDial(v,n){
  const k=(n-v[2])/v[4]
  return n>=v[2]&&n<=v[3]&&Math.abs(k-Math.round(k))<1e-6
}
test('all applications use attainable settings and distinguishable answers',()=>{
  const errors=[]
  const run=(condition,m,s)=>{if(!condition)errors.push([m.id,s])}
  for(const m of all){
    const q=cases[m.id], p=q.puzzle, v=m.vars[p.axis], w=m.vars[1-p.axis]
    run(!!q.question&&!!q.insight&&/\{.+?\}/.test(q.law)&&/\[.+?\]/.test(q.law),m,q.law)
    function y(pair){
      pair.forEach((n,i)=>run(onDial(m.vars[i],n),m,[n,m.vars[i]]))
      const result=m.calc(...pair)
      run(Number.isFinite(result),m,pair)
      return result
    }
    if('held' in p)run(onDial(w,p.held),m,[p.held,w])
    if(p.kind==='shape'){
      const opts=shapes(m,p)
      run(opts.flat().every(x=>Number.isFinite(x)&&x>=0&&x<=1),m,'range')
      run(new Set(opts.map(traceLabel)).size===3,m,opts.map(traceLabel))
      for(let i=0;i<opts.length;i++)for(let j=0;j<i;j++)
        run(opts[i].some((n,k)=>Math.abs(n-opts[j][k])>.05),m,'curves too similar')
    }else if(p.kind==='compare'){
      const out=p.points.map(y),goal=Math[p.goal](...out)
      run(out[best(m,p)]===goal&&out.filter(v=>v===goal).length===1,m,out)
    }else if(p.kind==='match'){
      const out=p.inputs.map(x=>y(at(p.axis,x,p.held)).toPrecision(5))
      run(new Set(out).size===3,m,out)
    }else{
      const value=y(p.point)
      if(p.kind==='dial'){
        const solutions=Array.from({length:tickCount(v)+1},(_,i)=>atTick(v,i))
          .filter(x=>Math.abs(m.calc(...at(p.axis,x,p.point[1-p.axis]))-value)<Math.max(1e-9,Math.abs(value)*1e-8))
        run(solutions.length===1&&solutions[0]!==v[2],m,solutions)
      }else{
        run(p.kind==='solve'&&close(Number(value.toPrecision(5)),value)&&!close(value+1+Math.abs(value),value),m,value)
      }
    }
  }
  assert.equal(errors.length,0,JSON.stringify(errors))
})
test('measurement guide aligns with 1,000 activities and never exposes inverse answers',()=>{
  assert.equal(count*all.length,1000)
  for(const m of all)for(let i=0;i<count;i++){
    const t=getTask(m,i),v=m.vars[t.axis]
    assert.equal(t.steps.length,[2,1,0,3,4][t.mode])
    if(t.mode===2){
      assert.ok(!t.done(t.start,null,[]))
      assert.ok(Array.from({length:tickCount(v)+1},(_,k)=>at(t.axis,atTick(v,k),t.start[1-t.axis])).some(pt=>t.done(pt,null,[])),m.id)
    }else{
      assert.ok(t.steps.every(pt=>pt.every((n,j)=>onDial(m.vars[j],n))),m.id)
      assert.ok(t.done(t.steps.at(-1),t.steps[0],t.steps),m.id)
      assert.ok(t.steps.every((p,k)=>!t.steps.slice(0,k).some(q=>vlsEqual(m,p,q))))
    }
  }
})
test('every challenge and every guided tab includes actionable, specific feedback and a working follow-up route',()=>{
  assert.deepEqual(Object.keys(companions).sort(),[...challenges.map(c=>c.id),'math','chem','architecture','phet','electric'].sort())
  for(const item of Object.values(companions).flat()){
    assert.ok(models.some(m=>m.id===item.related),item.related)
    assert.equal(new Set(item.options).size,3)
    assert.equal(new Set(item.feedback).size,3)
    assert.ok(item.feedback.every(f=>f.length>10)&&item.prompt&&item.hint)
  }
})
test('Arabic and Latin numeric entry, tolerances and rejects',()=>{
  for(const raw of ['−٠٫٣٥','-۰,۳۵','-3.5e-1',' -.35 '])assert.equal(parse(raw),-.35)
  for(const raw of ['','+','1..2','1رمز','0x4','null','3 - 2','∞','1e666'])assert.ok(!Number.isFinite(parse(raw)))
  assert.ok(close(9.96,10)&&!close(9.94,10)&&!close(NaN,10)&&close(0,0))
})
test('reference readings respect signs, scale factors and the stated units',()=>{
  const samples=[
    ['phy-pascal',[30,8],240],
    ['phy-pendulum',[1,9.8],2.007089923],
    ['phy-ohm-current',[6,200],30],
    ['chem-gibbs',[20,300],-4],
    ['chem-isotope-average',[28,26],25.04],
    ['chem-spectral-energy',[500,2],.4785062624],
    ['eng-sieve-pass',[500,125],75],
    ['eng-trapezoid-area',[12,8],400],
    ['nat-dew-point',[20,100],20],
    ['nat-surface-gravity',[2,2],4.903325]
  ]
  for(const [id,point,expected] of samples){
    const m=all.find(m=>m.id===id)
    assert.ok(Math.abs(m.calc(...point)-expected)<1e-7,id)
  }
})
