import './style.css'
import * as T from 'three'
import {build} from './model.js'
import {play} from './sound.js'

const $=s=>document.querySelector(s)
const icons={
 'volume-2':'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 'chevron-down':'M6 9l6 6 6-6',
 maximize:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
 download:'M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5',
 'arrow-left':'M20 12H4m7-7-7 7 7 7',
 'arrow-right':'M4 12h16m-7-7 7 7-7 7',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',
 'rotate-ccw':'M3 4v6h6 M3 10a9 9 0 1 1 1 7'
}
document.querySelectorAll('i').forEach(el=>el.outerHTML='<svg class="lucide" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[el.dataset.lucide]+'"/></svg>')
const themes=[
 ['Retro Cream','f6f1e4 b4b4ad ff5825 363739 292929 252526 ffffff'],
 ['Midnight','343849 202332 9892ff 181925 eeefff eeefff 191938'],
 ['Matcha','e9e9d7 92aa90 3d6557 42594e 294539 19382c ffffff'],
 ['Bubblegum','ffe6ea e69bad b73e68 963455 742441 70213c ffffff'],
 ['Deep Sea','cddfeb 5578a0 ffc445 213d60 182c49 ffffff 322515']
].map(([name,s])=>[name,s.split(' ').map(v=>'#'+v)])
const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,150)
scene.background=new T.Color('#e7e8ea')
const renderer=new T.WebGLRenderer({antialias:true})
const canvas=renderer.domElement
$('#stage').append(canvas)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const {board,keys,targets,dial,paint}=build()
scene.add(board,new T.HemisphereLight(0xffffff,0xc3c4d1,1.85))
const light=new T.DirectionalLight(0xfffbf4,1.75)
light.position.set(-6,12,-6)
light.castShadow=true
Object.assign(light.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.1,far:40})
light.shadow.mapSize.set(2048,2048)
light.shadow.normalBias=.012
light.shadow.radius=4
scene.add(light)
const floor=new T.Mesh(new T.PlaneGeometry(120,120),new T.ShadowMaterial({opacity:.13}))
floor.rotation.x=-Math.PI/2
floor.receiveShadow=true
scene.add(floor)
const shadow=document.createElement('canvas')
shadow.width=1320;shadow.height=768
const ctx=shadow.getContext('2d')
for(const [blur,alpha] of [[35,.35],[12,.32],[65,.22]]){
 ctx.filter='blur('+blur+'px)'
 ctx.fillStyle='rgba(21,24,34,'+alpha+')'
 ctx.fillRect(253,252,830,280)
}
const contact=new T.Mesh(new T.PlaneGeometry(26.4,15.36),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(shadow),depthWrite:false}))
contact.rotation.x=-Math.PI/2
contact.position.y=.005
board.add(contact)
let index=0,angle,tilt,zoom,dirty=true
function reset(){
 angle=innerWidth<640?.34:.25
 tilt=1.02
 zoom=1
 dirty=true
}
reset()
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.setSize(innerWidth,innerHeight)
 dirty=true
}
resize()
window.addEventListener('resize',resize)
function draw(){
 const w=innerWidth,h=innerHeight
 const size=Math.max(w<700?19:21.6,(h<560?11:12.7)*w/h)/zoom
 camera.left=-size/2;camera.right=size/2
 camera.top=size*h/w/2;camera.bottom=-camera.top
 camera.position.set(0,.56+38*Math.sin(tilt),38*Math.cos(tilt))
 camera.lookAt(0,.56,0)
 camera.setViewOffset(w,h,0,-h*.025,w,h)
 camera.updateProjectionMatrix()
 board.rotation.y=angle
 renderer.render(scene,camera)
 dirty=false
}
function select(n){
 index=(n+themes.length)%themes.length
 const [name,colors]=themes[index]
 $('h1').textContent=name
 $('output').textContent='0'+(index+1)+' / 05'
 paint(colors)
 Array.from($('#palette').children).forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
 dirty=true
}
themes.forEach(([name,[a,b,c]],i)=>{
 const button=document.createElement('button')
 button.title=name
 button.setAttribute('aria-label',name)
 button.innerHTML='<span style="background:linear-gradient(to bottom,'+a+' 43%,'+b+' 43% 73%,'+c+' 73%)"></span>'
 button.onclick=()=>select(i)
 $('#palette').append(button)
})
select(0)
$('#prev').onclick=()=>select(index-1)
$('#next').onclick=()=>select(index+1)
$('#reset').onclick=reset
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#save').onclick=()=>{
 const link=document.createElement('a')
 link.download='Keyform-'+themes[index][0]+'.png'
 draw()
 link.href=canvas.toDataURL()
 link.click()
}
const modes=['Thock','Clack','Click','Muted']
let mode=0
const menu=$('#menu')
function toggle(open){
 menu.hidden=!open
 $('#audio').setAttribute('aria-expanded',open)
}
function change(i){
 mode=i%4
 $('#audio span').textContent=modes[mode]
 $('#audio').title=modes[mode]
 $('#audio svg').style.opacity=mode===3?.35:1
 Array.from(menu.children).forEach((btn,j)=>btn.setAttribute('aria-pressed',mode===j))
 dial.rotation.y=-mode*Math.PI/2
 dirty=true
 toggle(false)
}
modes.forEach((name,i)=>{
 const btn=document.createElement('button')
 btn.textContent=name
 btn.onclick=()=>{change(i);play(name)}
 menu.append(btn)
})
change(0)
$('#audio').onclick=()=>toggle(menu.hidden)
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#audio,#menu'))toggle(false)})
const pressed=new Map()
function press(key){
 if(!key)return
 if(key===dial){change(mode+1);play(modes[mode]);return}
 pressed.set(key,performance.now()+115)
 key.position.y=.566
 play(modes[mode],key===keys.Space)
 dirty=true
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape')toggle(false)
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.target.closest('button')&&['Space','Enter'].includes(e.code))return
 press(keys[e.code])
})
const ray=new T.Raycaster()
let drag
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,angle,tilt}
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
 press(ray.intersectObjects(targets,false)[0]?.object)
}
canvas.onpointermove=e=>{
 if(!drag)return
 angle=drag.angle+(e.clientX-drag.x)*.008
 tilt=T.MathUtils.clamp(drag.tilt+(e.clientY-drag.y)*.006,.23,1.55)
 dirty=true
}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{
 zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.62,2.6)
 dirty=true
}
renderer.setAnimationLoop(now=>{
 for(const [key,end] of pressed)if(now>end){
  key.position.y=.735
  pressed.delete(key)
  dirty=true
 }
 if(dirty)draw()
})
