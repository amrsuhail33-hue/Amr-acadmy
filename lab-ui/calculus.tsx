import {React,createRoot,useState} from './runtime'
import {num} from './reasoning'

type View={
  holder:HTMLElement;mode:'integral'|'tangent'|'primitive';fn:string;derived?:string;a?:number;b?:number
  compileMath:(raw:string,allowX:boolean)=>((x:number)=>number)
  simpson:(raw:string,a:number,b:number,n:number)=>number
}
function Curve({data}:{data:View}){
  const {fn,derived,mode,compileMath,simpson,a=-3,b=3}=data
  const area=mode==='integral', shift=mode==='primitive'
  const [k,setK]=useState(area?100:50)
  const start=area?a:-3,end=area?b:3
  if(start===end)return <p>حدّا التكامل متساويان. طول الفترة صفر، ولذلك يساوي التكامل صفرًا.</p>
  const x=shift?0:start+(end-start)*k/100, c=Number(((k-50)/10).toFixed(1))
  const left=Math.min(start,end),right=Math.max(start,end)
  try{
    const f=compileMath(fn,true),h=derived?compileMath(derived,true):f
    const curve=shift?h:f
    const samples=Array.from({length:201},(_,i)=>{
      const t=left+(right-left)*i/200
      return {x:t,y:curve(t)}
    })
    const ys=samples.map(p=>p.y)
    const bottom=Math.min(0,...ys)-(shift?5:0), top=Math.max(0,...ys)+(shift?5:0)
    const pad=(top-bottom)*.1||1
    const low=bottom-pad,high=top+pad
    if(!Number.isFinite(high-low+right-left))throw Error()
    const sx=(v:number)=>55+306*(v-left)/(right-left),sy=(v:number)=>18+155*(high-v)/(high-low)
    const path=(offset:number)=>samples.map((p,i)=>(i?'L':'M')+sx(p.x).toFixed(2)+' '+sy(p.y+offset).toFixed(2)).join(' ')
    const index=end>start?2*k:200-2*k
    const sample=shift?c:x
    const slope=mode==='tangent'?h(x):0, y=curve(x)+(shift?c:0)
    const value=area?simpson(fn,start,x,1000):shift?h(0)+c:slope
    const output=area?'∫ ≈ '+num(value):shift?'F(0) = '+num(value):'f′(x) = '+num(slope)
    const label=area?'غيّر نهاية الجزء المظلّل':shift?'غيّر ثابت التكامل':'حرّك نقطة التماس'
    const note=area?'يبدأ التظليل من الحد الأول. ما فوق المحور موجب وما تحته سالب عند السير يمينًا. ينعكس تأثير الإشارتين عند السير يسارًا.':
      shift?'الخط المتقطّع عند C = 0. يغيّر الثابت ارتفاع المنحنى بالمقدار نفسه عند كل نقطة ويبقى ميله عندها ثابتًا.':
      'الخط المائل أو الأفقي هو المماس. ميله عند النقطة يعطي قيمة المشتقة. قارن الميل يسار الصفر ويمينه.'
    const addPath=area?samples.slice(Math.min(index,end>start?0:200),Math.max(index,end>start?0:200)+1):[]
    const dx=Math.min((right-left)*.23,(high-low)*.32/Math.max(Math.abs(slope),1e-18))
    const xa=Math.max(left,x-dx),xb=Math.min(right,x+dx)
    const read=(shift?'C':'x')+' = '+num(sample)
    return <div className="lx lx-calculus">
      <div className="ed-flex ed-justify-between ed-flex-wrap ed-gap-2">
        <bdi dir="ltr">{read}</bdi><bdi className="lx-var1" dir="ltr">{output}</bdi>
      </div>
      <svg viewBox="0 0 392 204" role="img" aria-label={label+'، '+read+'، '+output} direction="ltr">
        {[0,.25,.5,.75,1].map(r=><path key={r} d={'M55 '+(18+155*r)+'h306 M'+(55+306*r)+' 18v155'} stroke="currentColor" strokeOpacity=".13" />)}
        <path stroke="currentColor" strokeOpacity=".56" d={'M55 '+sy(0)+'h306'+(left<=0&&right>=0?' M'+sx(0)+' 18v155':'')}/>
        {area&&<path d={'M'+sx(addPath[0].x)+' '+sy(0)+addPath.map(p=>' L'+sx(p.x)+' '+sy(p.y)).join('')+' L'+sx(addPath[addPath.length-1].x)+' '+sy(0)+'Z'}
          fill="var(--lx-teal)" opacity=".19"/>}
        {shift&&<path stroke="currentColor" strokeDasharray="4 4" fill="none" strokeWidth="1.75" d={path(0)}/>}
        <path d={path(shift?c:0)} stroke="var(--lx-blue)" strokeWidth="2.7" fill="none"/>
        {mode==='tangent'&&<line x1={sx(xa)} x2={sx(xb)} y1={sy(y+(xa-x)*slope)} y2={sy(y+(xb-x)*slope)} stroke="var(--lx-teal)" strokeWidth="3"/>}
        <line x1={sx(x)} x2={sx(x)} y1={sy(0)} y2={sy(y)} stroke="var(--lx-teal)" strokeDasharray="3 3"/>
        <circle cx={sx(x)} cy={sy(y)} r="5" fill="var(--lx-teal)" stroke="var(--bg-card)" strokeWidth="1.8"/>
        <g fill="currentColor" fontSize="13" direction="ltr">
          {[left,(left+right)/2,right].map((n,i)=><text textAnchor="middle" key={i} x={sx(n)} y={195}>{num(n)}</text>)}
          {[high,low].map((n,i)=><text key={i} textAnchor="end" x="50" y={sy(n)+5} textLength={num(n).length>6?44:undefined} lengthAdjust="spacingAndGlyphs">{num(n)}</text>)}
        </g>
      </svg>
      <label>{label}<input type="range" min="0" max="100" step="1" dir={end<start?'rtl':'ltr'} value={k}
        aria-valuetext={read} onChange={e=>setK(e.currentTarget.valueAsNumber)}/></label>
      <p className="lx-note">{note}</p>
      {area&&<p className="lx-note">الرسم تقريبي للدوال المتصلة على الفترة. تأكد من خلوها من نقاط عدم التعريف.</p>}
    </div>
  }catch{return <p>تعذّر رسم الدالة في هذا المجال. تحقّق من مجال التعريف وحدود الرسم.</p>}
}
export function showCurve(data:View){
  const root=createRoot(data.holder)
  root.render(<Curve data={data}/>)
  return ()=>root.unmount()
}
