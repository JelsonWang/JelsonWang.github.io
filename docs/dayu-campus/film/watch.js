'use strict'
;(()=>{
 const shots=filmShots
 const el=id=>document.getElementById(id)
 const video=el('film'),cover=el('cover'),select=el('places'),chapters=el('chapters')
 const pad=n=>String(n).padStart(2,'0')
 const stamp=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))
 let showing=0,pending=null
 const group=new Map()
 for(const [i,s] of shots.entries()){
  if(!group.has(s.chapter)){
   const box=document.createElement('optgroup')
   box.label=s.chapter
   select.append(box)
   const b=document.createElement('button')
   b.className='scene'
   const img=document.createElement('img'),caption=document.createElement('span')
   img.src='film/'+(s.id==='arcade'?'reunion':s.id)+'.webp'
   img.alt=''
   const name=document.createElement('strong'),time=document.createElement('time')
   name.textContent=s.chapter
   time.textContent=stamp(s.at)
   time.dateTime='PT'+s.at+'S'
   caption.append(name,time)
   b.append(img,caption)
   b.onclick=()=>choose(i)
   chapters.append(b)
   group.set(s.chapter,{box,b})
  }
  group.get(s.chapter).box.append(new Option(stamp(s.at)+'　'+s.title,String(i)))
 }
 function describe(i){
  showing=i
  const s=shots[i]
  select.value=String(i)
  for(const [name,{b}] of group)b.setAttribute('aria-pressed',String(s.chapter===name))
  el('title').textContent=s.title
  el('detail').textContent=s.text
  el('num').textContent=pad(i+1)+' / '+shots.length
  el('prev').disabled=i===0
  el('next').disabled=i===shots.length-1
  const hash=s.id==='B202'?s.id:s.site+'/view/'+s.id
  el('enter').href='scene.html?walk=1#'+hash
  el('stationary').href='scene.html?still=1#'+hash
  el('contribute').href='join.html?site='+s.site+'&'+(s.id==='B202'?'room=B202':'spot=view-'+s.id)+'#add'
 }
 function choose(i,save=true){
  if(!shots[i])return
  video.pause()
  pending=null
  video.hidden=true
  const s=shots[i]
  el('still').src='film/'+s.id+'.webp'
  el('playText').textContent=i?'从这里播放':'播放短片'
  cover.setAttribute('aria-label','从“'+s.title+'”开始播放短片')
  cover.hidden=false
  describe(i)
  if(save&&location.hash!=='#'+s.id){
   try{history.replaceState(null,'','#'+s.id)}catch{}
  }
 }
 const byHash=()=>choose(Math.max(0,shots.findIndex(s=>'#'+s.id===location.hash)),false)
 addEventListener('hashchange',byHash)
 el('prev').onclick=()=>choose(showing-1)
 el('next').onclick=()=>choose(showing+1)
 select.onchange=()=>choose(Number(select.value))
 function seek(){
  if(pending!==null&&video.readyState>=1){
   const t=pending
   pending=null
   video.currentTime=t
  }
 }
 video.addEventListener('loadedmetadata',seek)
 video.addEventListener('timeupdate',()=>{
  if(video.hidden||pending!==null||video.seeking)return
  let i=0
  while(i+1<shots.length&&shots[i+1].at<=video.currentTime+.001)i++
  if(i!==showing)describe(i)
 })
 function failed(){
  if(video.hidden)return
  choose(showing,false)
  el('error').hidden=false
 }
 video.addEventListener('error',failed)
 cover.onclick=async()=>{
  el('error').hidden=true
  if(video.error)video.load()
  pending=shots[showing].at
  video.poster=el('still').src
  cover.hidden=true
  video.hidden=false
  seek()
  try{
   await video.play()
  }catch(err){
   if(err.name!=='AbortError'&&err.name!=='NotAllowedError')failed()
  }
 }
 el('selector').hidden=false
 byHash()
})()
