import type {Axis, Model, Point, Puzzle, Variable} from './types'
export {cases} from './cases'
export {companions} from './concepts'

const decimals = new Intl.NumberFormat('en', {maximumSignificantDigits:6, useGrouping:false})
export function num(n:number) {
  const v = Math.abs(n) < 1e-12 ? 0 : n
  return v !== 0 && (Math.abs(v)<1e-4 || Math.abs(v)>=1e7) ? v.toExponential(4) : decimals.format(v)
}
export function parse(raw:string) {
  const s = raw.trim().replace(/[٠-٩۰-۹]/g, d=>String(d.charCodeAt(0)%16))
    .replace(/[٫,]/g,'.').replace(/−/g,'-')
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s) ? Number(s) : NaN
}
export const close = (n:number,target:number) => Number.isFinite(n) &&
  Math.abs(n-target)<=Math.max(1e-10,Math.abs(target)*.005)
export const at = (axis:Axis,x:number,held:number):Point => axis===0 ? [x,held] : [held,x]
export const ticks = (v:Variable)=>Math.round((v[3]-v[2])/v[4])
export const step = (v:Variable,i:number)=>Number((v[2]+v[4]*Math.min(ticks(v),Math.max(0,i))).toPrecision(12))
export function rotate<T>(list:T[], seed:string, round=0) {
  const n=Array.from(seed).reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,0)
  const cut = (n+round)%list.length
  return [...list.slice(cut), ...list.slice(0,cut)]
}
export function best(m:Model,p:Extract<Puzzle,{kind:'compare'}>) {
  const out=p.points.map(x=>m.calc(...x))
  return out.indexOf(Math[p.goal](...out))
}
export function shapes(m:Model,p:Extract<Puzzle,{kind:'shape'}>) {
  const v=m.vars[p.axis]
  const readings=Array.from({length:61},(_,i)=>m.calc(...at(p.axis,v[2]+(v[3]-v[2])*i/60,p.held)))
  const lo=Math.min(...readings), hi=Math.max(...readings)
  const curve=readings.map(n=>(n-lo)/(hi-lo))
  const linear=curve.map((_,i)=>curve[0]+(curve[curve.length-1]-curve[0])*i/(curve.length-1))
  const straight=linear.every((x,i)=>Math.abs(x-curve[i])<.025)
  const distractor=straight ? curve.map(x=>x*x) : linear
  return [curve,curve.map(x=>1-x),distractor]
}
export function traceLabel(series:number[]) {
  const a=series[0], b=series[series.length-1], mid=series[Math.floor(series.length/2)]
  const max=series.indexOf(Math.max(...series)), min=series.indexOf(Math.min(...series))
  if(series.every(x=>Math.abs(x-a)<.0001))return 'خط ثابت'
  if(max>0&&max<series.length-1&&min>0&&min<series.length-1)
    return max<min?'يصعد ثم يهبط ثم يصعد':'يهبط ثم يصعد ثم يهبط'
  if(max>0&&max<series.length-1)return 'يصعد ثم يهبط'
  if(min>0&&min<series.length-1)return 'يهبط ثم يصعد'
  const trend=b>a?'يصعد':'يهبط'
  if(series.every((x,i)=>Math.abs(a+(b-a)*i/(series.length-1)-x)<.01))return 'خط مستقيم '+trend
  if(Math.abs(mid-(a+b)/2)<.01)return trend+' ببطء ثم يتسارع ثم يتباطأ'
  if(Math.abs(series[series.length-1]-series[series.length-2])<.000001)return trend+' ثم يستقر'
  return trend+(Math.abs(mid-a)>Math.abs(b-mid)?' بمعدل يتناقص':' بمعدل يتزايد')
}
