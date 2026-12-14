import { React, createRoot, createPortal, useEffect, useState, useId, useAnimate } from './runtime'
import type {Axis, Model, Point, Puzzle, Controls, Concept} from './types'
import {cases,companions,at,best,close,num,parse,rotate,shapes,ticks,traceLabel} from './reasoning'
export {cases,companions,at,best,close,parse,shapes,traceLabel} from './reasoning'

const marks = ['أ','ب','ج']
const storageKey = 'amr-lab-applications-v1'
function records():string[] {
  try{
    const stored=JSON.parse(localStorage.getItem(storageKey)||'[]')
    return Array.isArray(stored)?stored.filter(id=>typeof id==='string'):[]
  }catch{return []}
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function Value({n,u}:{n:number;u?:string}) {
  return <bdi dir="ltr" className="lx-val">{num(n)}{u&&u!=='—'?' '+u:''}</bdi>
}
function Glyph({name}:{name:'check'|'book'|'hint'|'rewind'|'play'|'pause'|'step'|'target'|'again'}) {
  const d={
    check:'M4 13l5 5L20 6',book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
    hint:'M9 17c0-4-4-4-4-9a7 7 0 0114 0c0 5-4 5-4 9zM10 21h4',
    rewind:'M4 5v14M20 5 8 12l12 7Z',play:'M6 4v16l13-8Z',pause:'M7 5v14M17 5v14',step:'M19 5v14M4 5l11 7-11 7Z',
    target:'M14 3a9 9 0 10 7 7M13 8a4.2 4.2 0 10 3 3M12 12l9-9M17 3v4h4',
    again:'M3 11a9 9 0 1 1 2 7M3 4v7h7'
  }[name]
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d}/></svg>
}
function useProgress(id:string){
  const [done,setDone]=useState(()=>records().includes(id))
  const [success,setSuccess]=useState(false)
  const [attempts,setAttempts]=useState(0)
  const [message,setMessage]=useState('')
  const [hint,setHint]=useState(false)
  const [partial,setPartial]=useState(false)
  function check(ok:boolean, text:string, progress=false){
    setPartial(progress)
    if(success)return
    setMessage(text);setSuccess(ok);setAttempts(n=>n+1)
    if(ok){
      setDone(true)
      try{localStorage.setItem(storageKey,JSON.stringify([...new Set([...records(),id])]))}catch{}
    }
  }
  return {success,attempts,message,hint,setHint,check,done,partial}
}
type Progress=ReturnType<typeof useProgress>
function Head({state,label}:{state:Progress;label:string}){
  return <div className="lx-top ed-flex ed-flex-wrap ed-items-center ed-justify-between ed-gap-2">
    <span className="ed-inline-flex ed-items-center ed-gap-2"><Glyph name="target"/>{label}</span>
    {state.done&&<span className="lx-stamp"><Glyph name="check"/> تمّ الحل</span>}
  </div>
}
function Verdict({state,hint,again,children}:{state:Progress;hint:string;again:()=>void;children?:React.ReactNode}){
  const [scope,animate]=useAnimate<HTMLDivElement>()
  const id=useId()
  useEffect(()=>{
    if(!state.attempts||!scope.current||reduced()||!scope.current.animate)return
    const a=animate(scope.current,{opacity:[.55,1],transform:['translateY(3px)','translateY(0px)']},{duration:.2})
    return ()=>a.stop()
  },[state.attempts,scope,animate])
  return <>
    <div id={id} className="lx-hint" hidden={!state.hint||state.success}>{hint}</div>
    <div role="status" aria-atomic="true" ref={scope}>
      {state.message&&<div className={'lx-verdict '+(state.success||state.partial?'lx-good':'lx-warn')}>
        <b>{state.success||state.partial?'أحسنت!':'جرّب مرة أخرى.'}</b> {state.message}
      </div>}
    </div>
    {state.success&&children}
    <div className="ed-flex ed-flex-wrap ed-items-center ed-gap-3">
      {!state.success&&<button type="button" className="lx-link" aria-controls={id} aria-expanded={state.hint}
        onClick={()=>state.setHint(!state.hint)}><Glyph name="hint"/>{state.hint?'أخفِ التلميح':'تلميح'}</button>}
      {state.attempts>0&&<button type="button" className="lx-link" onClick={again}><Glyph name="again"/>أعد المحاولة</button>}
    </div>
  </>
}

// The equation is derived from the same two readings as the drawing, in the instrument's displayed units.
function Equation({model:m,point,substitute=false}:{model:Model;point:Point;substitute?:boolean}){
  const law=cases[m.id].law
  return <div className="lx-law" dir="ltr">{law.split(' | ').map((line,k)=>
    <div key={line}>{line.split(/(\{[^}]+\}|\[[^\]]+\])/g).map((part,i)=>{
      if(part[0]!=='{'&&part[0]!=='[')return part
      const axis=part[0]==='{'?0:1
      const n=point[axis],value=num(n)
      return <strong key={i} className={'lx-var'+axis} title={m.vars[axis][0]}>
        {substitute?(n<0?'('+value+')':value):part.slice(1,-1)}</strong>
    })}{substitute&&k===law.split(' | ').length-1&&<> ≈ <Value n={m.calc(...point)} u={m.output[1]}/></>}</div>)}
  </div>
}
function FormulaPanel({model:m,ctl:c}:{model:Model;ctl:Controls}){
  const [open,setOpen]=useState(false)
  const law=cases[m.id].law
  return <details className="lx lx-equation" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>كيف حُسبت هذه القراءة؟</summary>
    {open&&<>
      <Equation model={m} point={c.point}/>
      {m.vars.map(([name,u],i)=><div key={i} className="lx-term">
        <bdi className={'lx-var'+i}>{law.match(i?/\[([^\]]+)\]/:/\{([^}]+)\}/)?.[1]}</bdi>
        <span>{name}</span><Value u={u} n={c.point[i]}/>
      </div>)}
      <Equation model={m} point={c.point} substitute/>
      <p>{m.why}</p>
      <p className="lx-note">{m.setup}</p>
    </>}
  </details>
}
function Sweep({m,c}:{m:Model;c:Controls}){
  const [reduce,setReduce]=useState(reduced)
  useEffect(()=>{
    const query=matchMedia('(prefers-reduced-motion: reduce)')
    const change=()=>setReduce(query.matches)
    query.addEventListener?.('change',change)
    return ()=>query.removeEventListener?.('change',change)
  },[])
  const v=m.vars[c.axis], other=1-c.axis
  const tick=Math.round((c.point[c.axis]-v[2])/v[4])
  return <div className="lx lx-sweep">
    <div className="lx-sweep-line">
      <label className="lx-axis"><span>غيّر</span>
        <select value={c.axis} onChange={e=>c.setAxis(Number(e.target.value) as Axis)}
          aria-label="المتغيّر في المسح وعلى المحور الأفقي">
          {m.vars.map(([name],i)=><option value={i} key={i}>{name}</option>)}
        </select>
      </label>
      <button className="lx-primary" type="button" data-sweep-play onClick={()=>c.playing?c.stop():c.play(c.axis)}>
        <Glyph name={c.playing?'pause':reduce?'step':'play'}/>
        {c.playing?'إيقاف مؤقت':reduce?'خطوة واحدة':c.hasRun&&tick<ticks(v)?'تابع':'شغّل'}
      </button>
      <button className="lx-btn lx-icon" type="button" disabled={!c.hasRun} onClick={c.rewind}
        aria-label="استعادة القيَم قبل المسح" title="استعادة القيَم قبل المسح"><Glyph name="rewind"/></button>
    </div>
    <div className="lx-track" role="presentation"><span style={{width:(100*tick/ticks(v))+'%'}}/></div>
    <div className="lx-note">المسح يثبّت {m.vars[other][0]} عند <Value n={c.point[other]} u={m.vars[other][1]}/> ويعرض أثر التغيير دون تسجيل قراءات تلقائية.</div>
  </div>
}
function Schema({model:m,p,point}:{model:Model;p:Puzzle;point:Point}) {
  if(p.kind==='compare')return <p className="lx-note">ترتيب القيم في كل خيار هو {m.vars[0][0]} ثم {m.vars[1][0]}.</p>
  if(p.kind==='solve')return <div className="lx-givens">{m.vars.map(([label,u],i)=><div key={i}>{label} <Value n={point[i]} u={u}/></div>)}</div>
  const other=1-p.axis
  return <div className="lx-givens">
    <div>{m.vars[other][0]} <Value n={point[other]} u={m.vars[other][1]}/></div>
    {p.kind==='dial'&&<div>الهدف · {m.output[0]} <Value n={m.calc(...p.point)} u={m.output[1]}/></div>}
    {p.kind==='shape'&&<p>أفقيًا من اليسار إلى اليمين يزداد {m.vars[p.axis][0]}، ورأسيًا تزداد قراءة {m.output[0]} نحو الأعلى.</p>}
  </div>
}
function Sketch({data,reveal}:{data:number[];reveal:boolean}){
  const [scope,animate]=useAnimate<SVGPathElement>()
  useEffect(()=>{
    if(!scope.current||!reveal||reduced()||!scope.current.animate)return
    const a=animate(scope.current,{strokeDashoffset:[1,0]},{duration:.65})
    return ()=>a.stop()
  },[animate,scope,reveal])
  const line=data.map((v,i)=>(i?'L':'M')+(9+87*i/(data.length-1)).toFixed(2)+' '+(56-48*v).toFixed(2)).join(' ')
  return <svg viewBox="0 0 105 66" aria-hidden="true" width="100%" className="lx-curve">
    <path d="M9 8H96V56 M9 32H96 M52.5 8V56" stroke="currentColor" strokeOpacity=".16" strokeDasharray="3 3" fill="none"/>
    <path d="M9 4V57H101m-4-3 4 3-4 3M6 8l3-4 3 4" stroke="currentColor" strokeWidth="1.4" fill="none"/>
    <path ref={scope} d={line} fill="none" pathLength={1} stroke="currentColor" strokeDasharray="1 1" strokeWidth="3.2" strokeLinecap="round"/>
  </svg>
}
type Response={check:(ok:boolean,msg:string,pt?:Point,partial?:boolean)=>void;locked:boolean;insight:string;round:number}
function ShapeQuiz({m,p,r}:{m:Model;p:Extract<Puzzle,{kind:'shape'}>;r:Response}){
  const options=shapes(m,p)
  const [last,setLast]=useState(-1)
  return <div className="ed-grid ed-grid-cols-3 ed-gap-2">
    {rotate([0,1,2],m.id,r.round).map((x,i)=>
      <button key={x} className="lx-btn lx-sketch" type="button" aria-pressed={last===x} disabled={r.locked}
        aria-label={marks[i]+'، '+traceLabel(options[x])} onClick={()=>{
          setLast(x)
          r.check(x===0,x===0?r.insight:(x===1?'راجع اتجاه تغيّر القراءة عند أول زيادة في المدخل. ':'قارن ميل المنحنى في البداية وميله في النهاية. ')+r.insight)
        }}>
        <Sketch data={options[x]} reveal={r.locked&&last===x}/>{marks[i]}</button>)}
  </div>
}
function CompareQuiz({m,p,r}:{m:Model;p:Extract<Puzzle,{kind:'compare'}>;r:Response}){
  const [last,setLast]=useState(-1)
  return <div className="ed-grid ed-gap-2">{rotate([0,1,2],m.id,r.round).map((k,i)=>{
    const pair=p.points[k]
    return <button type="button" key={k} className="lx-btn lx-pair" disabled={r.locked} aria-pressed={last===k}
      onClick={()=>{
        setLast(k)
        const ok=best(m,p)===k
        r.check(ok,(ok?'':'قراءة هذا الاختيار '+num(m.calc(...pair))+'، وهناك قراءة '+(p.goal==='max'?'أكبر':'أصغر')+' منها. ')+r.insight,pair)
      }}>
      <span className="lx-letter">{marks[i]}</span><Value n={pair[0]} u={m.vars[0][1]}/><Value n={pair[1]} u={m.vars[1][1]}/>
    </button>
  })}</div>
}
function MatchQuiz({m,p,r}:{m:Model;p:Extract<Puzzle,{kind:'match'}>;r:Response}){
  const [from,setFrom]=useState<number|null>(null)
  const [matched,setMatched]=useState<number[]>([])
  const left=m.vars[p.axis],outputs=p.inputs.map(x=>m.calc(...at(p.axis,x,p.held)))
  const order=(r.round+m.id.length)%2?[2,0,1]:[1,2,0]
  return <>
    <p className="lx-note">اختر قيمة مدخل ثم اختر قراءتها. اكتمل {matched.length} من 3.</p>
    <div className="ed-grid ed-grid-cols-2 ed-gap-2 lx-match">
      <div><b>{left[0]}</b>{p.inputs.map((x,i)=>
        <button type="button" key={i} className="lx-btn" disabled={matched.includes(i)} aria-pressed={i===from}
          onClick={()=>setFrom(i)}>{matched.includes(i)?<Glyph name="check"/>:null}{marks[i]} <Value n={x} u={left[1]}/></button>)}</div>
      <div><b>{m.output[0]}</b>{order.map(i=>
        <button type="button" key={i} className="lx-btn" disabled={from===null||matched.includes(i)}
          onClick={()=>{
            if(from===null)return
            if(from!==i){ r.check(false,'القراءتان لا تتطابقان. '+r.insight);return }
            const done=[...matched,i];setMatched(done);setFrom(null)
            if(done.length===3)r.check(true,r.insight,at(p.axis,p.inputs[i],p.held))
            else r.check(false,'تمّ الربط الصحيح. أكمل الأزواج المتبقية.',undefined,true)
          }}>{matched.includes(i)?marks[i]+' ':null}<Value n={outputs[i]} u={m.output[1]}/></button>)}</div>
    </div>
  </>
}
function NumberQuiz({m,p,r}:{m:Model;p:Extract<Puzzle,{kind:'solve'|'dial'}>;r:Response}){
  const axis=p.kind==='dial'?p.axis:0,v=m.vars[axis]
  const [value,setValue]=useState(''),[x,setX]=useState(v[2])
  const target=m.calc(...p.point),isDial=p.kind==='dial'
  return <form className="lx-answer" onSubmit={e=>{
    e.preventDefault()
    const sample=at(axis,x,p.point[1-axis])
    const y=isDial?m.calc(...sample):parse(value)
    if(!Number.isFinite(y)){r.check(false,'اكتب قيمة عددية فقط دون رمز الوحدة.');return}
    const ok=isDial?Math.abs(y-target)<Math.max(1e-9,Math.abs(target)*1e-8):close(y,target)
    r.check(ok,ok?r.insight:(isDial?'يعطي ضبطك '+num(y)+'، وهو ':'تقديرك ')+(y>target?'أعلى':'أقل')+' من المطلوب. '+r.insight,p.point)
  }}>
    {isDial?<label>
      <span className="ed-flex ed-flex-wrap ed-justify-between ed-gap-1">{v[0]} <Value n={x} u={v[1]}/></span>
      <input dir="ltr" type="range" aria-label={v[0]} min={v[2]} max={v[3]} step={v[4]} disabled={r.locked}
        value={x} onChange={e=>setX(e.target.valueAsNumber)}/>
    </label>:<label>{m.output[0]} <bdi>{m.output[1]}</bdi>
      <input type="text" autoComplete="off" inputMode="decimal" dir="ltr" value={value} disabled={r.locked}
        onChange={e=>setValue(e.target.value)} placeholder="…" />
      <span className="lx-note">اكتب الرقم فقط. يُقبل تقريب ضمن 0.5%.</span>
    </label>}
    <button className="lx-primary" type="submit" disabled={r.locked}>تحقّق من {isDial?'الضبط':'الإجابة'}</button>
  </form>
}
const puzzleNames={shape:'اقرأ المنحنى',dial:'اضبط الأداة',compare:'اتخذ قرارًا',solve:'حلّ المسألة',match:'اربط القياسات'}
const hints={
  dial:'غيّر القيمة خطوة واحدة، ثم تحقّق من اتجاه الفرق مع الهدف. يمكنك فتح «كيف حُسبت هذه القراءة؟» أسفل أدوات القياس.',
  solve:'راجع وحدات المدخلات والناتج. عوّض بمعطيات المسألة في علاقة النموذج دون تقريب مبكر.',
  compare:'رتّب النتائج بعد حساب أثر المتغيّرين معًا. اختر ما يحقّق شرط السؤال.',
  shape:'تخيّل ثلاث قراءات عند البداية والمنتصف والنهاية. هل ترتفع القراءة أم تنخفض؟ وهل يثبت معدل تغيّرها؟',
  match:'ابدأ بأصغر قيمة للمدخل. راجع اتجاه التغيّر قبل أن تربط بقية القيم.'
}
function Application({m,c,round,again}:{m:Model;c:Pick<Controls,'setPoint'|'setAxis'>;round:number;again:()=>void}){
  const {puzzle:p,question,insight}=cases[m.id]
  const state=useProgress(m.id)
  const [proof,setProof]=useState<Point>()
  const response:Response={check:(ok,text,point,partial)=>{
    if(ok)setProof(point)
    state.check(ok,text,partial)
  },locked:state.success,insight,round}
  return <section className="lx lx-check" data-case-type={p.kind} aria-label="تطبيق مستقل">
    <Head state={state} label={'اختبر فهمك · '+puzzleNames[p.kind]}/>
    <h4>{question}</h4>
    <Schema model={m} p={p} point={'point' in p?p.point:'held' in p?at(p.axis,0,p.held):[0,0]}/>
    {p.kind==='solve'||p.kind==='dial'?<NumberQuiz m={m} p={p} r={response}/>:
      p.kind==='match'?<MatchQuiz m={m} p={p} r={response}/>:
      p.kind==='shape'?<ShapeQuiz m={m} p={p} r={response}/>:<CompareQuiz m={m} p={p} r={response}/>}
    <Verdict state={state} hint={hints[p.kind]} again={again}>
      {proof&&<Equation model={m} point={proof} substitute/>}
      <button className="lx-link" type="button" onClick={()=>{
        if(p.kind==='shape'){
          c.setAxis(p.axis)
          c.setPoint(at(p.axis,m.vars[p.axis][2],p.held))
        }else if(proof)c.setPoint(proof)
        document.getElementById(p.kind==='shape'?'graph':'stage-title')?.focus()
      }}><Glyph name="book"/>{p.kind==='shape'?'استكشف هذا المنحنى':'شاهد آخر حالة صحيحة على الأداة'}</button>
    </Verdict>
  </section>
}
function Lens({m,c,law,challenge}:{m:Model;c:Controls;law:HTMLElement;challenge:HTMLElement}){
  const [round,setRound]=useState(0)
  // The independent puzzle changes only on retry or navigation, never on a measurement tick.
  const {setPoint,setAxis}=c
  const exercise=React.useMemo(()=><Application key={round} round={round} m={m} c={{setPoint,setAxis}}
    again={()=>setRound(r=>r+1)}/>,[round,m,setPoint,setAxis])
  return <>
    <Sweep m={m} c={c}/>
    {createPortal(<FormulaPanel model={m} ctl={c}/>,law)}
    {createPortal(exercise,challenge)}
  </>
}
function Decision({id,q,attempt,again,link}:{id:string;q:Concept;attempt:number;again:()=>void;link:string}){
  const state=useProgress(id)
  const [choice,setChoice]=useState(-1)
  return <>
    <Head state={state} label={'طبّق الفكرة · '+q.title}/>
    <h4>{q.prompt}</h4>
    <div className="lx-choices">
      {rotate([0,1,2],id,attempt).map((j,i)=>
        <button key={j} type="button" className="lx-btn" aria-pressed={choice===j}
          disabled={state.success} onClick={()=>{setChoice(j);state.check(j===0,q.feedback[j])}}>
          <span className="lx-letter">{marks[i]}</span><bdi>{q.options[j]}</bdi>
        </button>)}
    </div>
    <Verdict state={state} hint={q.hint} again={again}>
      <a className="lx-link" href={'#'+q.related}><Glyph name="book"/>جرّب أيضًا · {link}</a>
    </Verdict>
  </>
}
function Companion({id,titles}:{id:string;titles:Record<string,string>}){
  const items=companions[id]
  const [index,setIndex]=useState(0),[round,setRound]=useState(0)
  const q=items[index]
  return <section className="lx lx-extra" data-companion={id} aria-label="مراجعة تطبيقية">
    {items.length>1&&<div className="ed-flex ed-gap-2 ed-flex-wrap" role="group" aria-label="اختر موضوع المراجعة">
      {items.map((item,i)=><button type="button" key={i} className="lx-btn" aria-pressed={index===i}
        onClick={()=>setIndex(i)}>{item.title}</button>)}
    </div>}
    <Decision key={index+'-'+round} id={'extra-'+id+'-'+index} attempt={round} q={q} link={titles[q.related]}
      again={()=>setRound(n=>n+1)}/>
  </section>
}
export function mountCompanion(host:HTMLElement,id:string,titles:Record<string,string>){
  const root=createRoot(host)
  root.render(<Companion id={id} titles={titles}/>)
  return ()=>root.unmount()
}
export function mountLesson(host:HTMLElement,law:HTMLElement,challenge:HTMLElement,model:Model){
  const root=createRoot(host)
  return {
    sync:(ctl:Controls)=>root.render(<Lens m={model} c={ctl} law={law} challenge={challenge}/>),
    dispose:()=>root.unmount()
  }
}
export {showCurve} from './calculus'
