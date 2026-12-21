// Host the screening inside an active fullscreen document to retain the browser grant.
const gameDisplay=(()=>{
 const doc=document, html=doc.documentElement
 const installed=()=>navigator.standalone===true||matchMedia('(display-mode:standalone), (display-mode:fullscreen)').matches
 const active=()=>!!(doc.fullscreenElement||doc.webkitFullscreenElement||host()?.active())
 const touch=()=>matchMedia('(pointer:coarse), (any-pointer:coarse), (max-height:520px), (max-width:600px)').matches
 let frame=null
 function update(){
  html.classList.toggle('fitScreen',touch()||installed()||active())
  html.classList.toggle('immersive',active())
  html.classList.toggle('appMode',installed()&&!active())
  doc.querySelectorAll('[data-id="expand"],[data-a="full"]').forEach(b=>{
   const label=active()?'退出全屏':'全屏'
   b.title=label;b.setAttribute('aria-label',label)
   const word=b.querySelector('.expandWord')
   if(word)word.textContent=label
  })
  if(frame)frame.contentWindow?.gameDisplay?.update()
 }
 function guide(){
  if(doc.querySelector('.screenHelp'))return
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
  const message=apple?'在 Safari 中点「分享」→「添加到主屏幕」，开启「作为网页 App 打开」。之后从桌面图标进入。':'请用系统浏览器或 Chrome 打开，在菜单里选「安装应用」或「添加到主屏幕」，再从桌面图标启动。'
  const popup=doc.createElement('div')
  popup.className='screenHelp'
  popup.innerHTML='<section role="dialog" aria-modal="true" aria-label="全屏提示"><h2>全屏游玩</h2><p>当前浏览器未允许网页全屏。</p><p>'+message+'</p><button type="button">知道了</button></section>'
  const previous=doc.activeElement
  const dismiss=()=>{popup.remove();previous?.focus({preventScroll:true});doc.removeEventListener('keydown',key,true)}
  const key=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();dismiss()}}
  popup.querySelector('button').onclick=dismiss
  popup.onclick=e=>{if(e.target===popup)dismiss()}
  doc.addEventListener('keydown',key,true)
  doc.querySelector('main').append(popup)
  popup.querySelector('button').focus({preventScroll:true})
 }
 async function toggle(){
  // A nested screening delegates the request to the fullscreen owner.
  if(host())return host().toggle()
  if(active()){
   try{await (doc.exitFullscreen||doc.webkitExitFullscreen).call(doc)}catch{}
   update();return
  }
  const request=html.requestFullscreen||html.webkitRequestFullscreen
  if(!request)return guide()
  try{
   await request.call(html,{navigationUI:'hide'})
   if(active()&&touch())try{await screen.orientation?.lock?.('landscape')}catch{}
  }catch{if(!active())guide()}
  update()
 }
 function host(){
  try{if(window.frameElement?.id==='filmScreen')return parent.gameDisplay}catch{}
 }
 function launch(url){
  if(!active())return location.assign(url)
  if(frame)return
  frame=doc.createElement('iframe')
  frame.id='filmScreen'
  frame.title='星海渡口 · 剧本'
  frame.src=url
  frame.allow='fullscreen; autoplay'
  frame.onload=()=>{frame?.focus();update()}
  doc.querySelector('main').inert=true
  doc.body.append(frame)
 }
 function returnHome(){
  if(host())return host().returnHome()
  if(!frame)return location.assign('./')
  frame.remove();frame=null
  const main=doc.querySelector('main')
  main.inert=false
  main.querySelector('.threshold')?.remove()
  doc.dispatchEvent(new Event('cityreturn'))
  update()
 }
 for(const name of ['fullscreenchange','webkitfullscreenchange'])doc.addEventListener(name,update)
 for(const name of ['fullscreenerror','webkitfullscreenerror'])doc.addEventListener(name,()=>{if(!active())guide()})
 matchMedia('(display-mode:standalone), (display-mode:fullscreen)').addEventListener?.('change',update)
 window.addEventListener('resize',update)
 doc.addEventListener('DOMContentLoaded',update)
 update()
 return {toggle,launch,returnHome,update,active,embedded:()=>!!frame}
})()
window.gameDisplay=gameDisplay
