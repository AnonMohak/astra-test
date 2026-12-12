import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const rows = [
 'Esc 1 2 3 4 5 6 7 8 9 0 - = Backspace:2',
 'Tab:1.5 Q W E R T Y U I O P [ ] \\:1.5 Del',
 'Caps:1.75 A S D F G H J K L ; \' Enter:2.25 PgUp',
 'Shift:2.25 Z X C V B N M , . / Shift:1.75 ↑ PgDn',
 'Ctrl:1.25 Win:1.25 Alt:1.25 Space:6.25 Alt Fn Ctrl ← ↓ →'
]
const codes = [
 'Escape Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace',
 'Tab Q W E R T Y U I O P BracketLeft BracketRight Backslash Delete',
 'CapsLock A S D F G H J K L Semicolon Quote Enter PageUp',
 'ShiftLeft Z X C V B N M Comma Period Slash ShiftRight ArrowUp PageDown',
 'ControlLeft MetaLeft AltLeft Space AltRight ContextMenu ControlRight ArrowLeft ArrowDown ArrowRight'
]
function cap(w){
 const points=[],indices=[]
 // Rounded contours form the gently tapered skirt and rolled top edge.
 for(const [y,inset,r] of [[0,.04,.08],[.045,.025,.09],[.35,.092,.105],[.4,.116,.1],[.42,.15,.08],[.421,.17,.07]]){
  const start=points.length/3
  for(let j=0;j<4;j++)for(let k=0;k<=6;k++){
   const a=(j+k/6)*Math.PI/2
   points.push((j===0||j===3?1:-1)*(w/2-inset-r)+r*Math.cos(a),y,(j<2?1:-1)*(.5-inset-r)+r*Math.sin(a))
   if(start){
    const i=start+j*7+k,n=start+(j*7+k+1)%28
    indices.push(i-28,i,n,n,n-28,i-28)
   }
  }
 }
 const end=points.length/3-28
 for(let i=1;i<27;i++)indices.push(end,end+i+1,end+i)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 return g
}
export function build(){
 const board=new T.Group(), keys={}, targets=[], paints=[], labels=[]
 function part(geometry,color,x,y,z,parent=board){
  const material=new T.MeshStandardMaterial({color:typeof color==='string'?color:0xffffff,roughness:.57})
  if(typeof color==='number')paints.push([material,color])
  const obj=new T.Mesh(geometry,material)
  obj.position.set(x,y,z)
  obj.castShadow=obj.receiveShadow=true
  parent.add(obj)
  return obj
 }
 const box=(x,y,z,r)=>new RoundedBoxGeometry(x,y,z,5,r)
 part(box(16.62,.38,5.62,.17),3,0,.19,0)
 part(box(16.58,.12,5.58,.055),'#151619',0,.365,0)
 part(box(16.64,.31,5.64,.13),3,0,.546,0)
 part(box(16.1,.055,5.1,.025),'#16171b',0,.7,0)
 const shapes={}
 rows.forEach((row,i)=>{
  let x=-8
  row.split(' ').forEach((item,j)=>{
   let [name,width='1']=item.split(':')
   let w=+width,code=codes[i].split(' ')[j]
   if(code.length===1)code='Key'+code
   const tone=['Esc','Enter'].includes(name)?2:(name.length===1&&i<4||name==='Space')?0:1
   const key=part(shapes[w]??=cap(w),tone,x+w/2,.735,i-2)
   keys[code]=key
   targets.push(key)
   x+=w
   if(name==='Space')return
   const canvas=document.createElement('canvas')
   canvas.width=256*w;canvas.height=256
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='white'
   ctx.textAlign='center'
   ctx.textBaseline='middle'
   const arrow='←↑↓→'.includes(name)
   ctx.font='bold '+(arrow?118:name.length===1?74:name.length>3?46:51)+'px Arial'
   ctx.fillText(name,canvas.width/2,130,canvas.width-80)
   const map=new T.CanvasTexture(canvas)
   map.anisotropy=8
   const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
   labels.push([mat,tone])
   const label=new T.Mesh(new T.PlaneGeometry(w,1),mat)
   label.rotation.x=-Math.PI/2
   label.position.y=.425
   key.add(label)
  })
 })
 const dial=part(new T.CylinderGeometry(.426,.426,.42,80),2,7.5,.94,-2)
 targets.push(dial)
 for(let i=0;i<64;i++){
  const a=i*Math.PI/32
  part(new T.CylinderGeometry(.011,.011,.37,5),2,.425*Math.sin(a),0,.425*Math.cos(a),dial)
 }
 part(new T.CylinderGeometry(.405,.42,.025,80),2,0,.22,0,dial)
 part(box(.035,.012,.14,.005),'#fffaf3',0,.235,-.266,dial)
 function paint(colors){
  for(const [mat,i] of paints)mat.color.set(colors[i])
  for(const [mat,i] of labels)mat.color.set(colors[i+4])
 }
 return {board,keys,targets,dial,paint}
}
