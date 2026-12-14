export type Point = [number, number]
export type Axis = 0 | 1
export type Variable = [string, string, number, number, number, number]
export type Model = {
  id: string; title: string; branch: string; topic: string; goal: string; setup: string; why: string
  vars: [Variable, Variable]; output: [string, string]; calc: (a: number, b: number) => number
}
export type Puzzle =
  | { kind: 'solve'; point: Point }
  | { kind: 'dial'; point: Point; axis: Axis }
  | { kind: 'shape'; held: number; axis: Axis }
  | { kind: 'match'; held: number; axis: Axis; inputs: [number, number, number] }
  | { kind: 'compare'; points: [Point, Point, Point]; goal: 'min' | 'max' }
export type Lesson = { law: string; question: string; insight: string; puzzle: Puzzle }
export type Concept = {
  title: string; prompt: string; options: [string,string,string]; feedback: [string,string,string]
  related: string; hint: string
}
export type Controls = {
  point: Point; axis: Axis
  setPoint: (pt: Point) => void; setAxis: (axis: Axis) => void
  play: (axis: Axis) => void; stop: () => void; playing: boolean; rewind: () => void; hasRun: boolean
}
