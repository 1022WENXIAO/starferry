// Zero City • location and HUD
const district=['核心区','交易区','社区展览','管理区','生活区']
const spots=[
 ['study','奇点公寓','home',0,55,63],['bureau','时空管理中心','ring',0,47,32],['shop','书店','book',0,44,70],['library','图书馆','library',0,43,53],
 ['market','异界集市','shop',1,20,58],['exchange','零点商业街','swap',1,10,44],
 ['museum','零点博物馆','core',2,73,33],['exhibit','万象展厅','film',2,88,44]]
const future=[['影院'],['奇点银行'],['中央广场','黑街'],['奇点工坊','研究所','警察局','世界教会','高塔理事会'],['零界医院','城市公园','零界酒馆','零速飞递','奉天承运物流公司']]
const shortcuts=[['shelf','书架','book'],['status','角色状态','system'],['vault','工作室','grid'],['cinema','私人影院','film'],['gallery','私人展廊','medal'],['portal','传送门','ring'],['living','客厅','sofa'],...spots.map(([id,t,i])=>['visit:'+id,t,i])]
const filmKey='starferry-paper-test'
function films(){try{return JSON.parse(localStorage.getItem(filmKey))||{}}catch{return {}}}
const logs=()=>films().archive||[]
const defaults={nick:films().name||'云岫',uid:String(Math.floor(10000000+Math.random()*89999999)),coins:120,tech:films().coins??60,cash:80,attrs:[0,0,0,0,0],spec:[0,0,0],bag:['折光刃','星轨弓','短杖','星砂','薄荷糖'],stock:['星砂','星砂','信标'],hands:[null,null],skills:[0,1,2],missions:{},volume:true,xp:0}
for(const k in defaults)state[k]??=defaults[k]
rooms.study[0]='活动厅';rooms.city[0]='零界市'
const user=()=>esc(state.nick),rank=()=>state.hall?'正式旅客':'见习旅客'
const level=()=>1+Math.floor((state.xp+(films().xp||0))/100)
const face=()=>'<svg class="fitFigure" viewBox="356 2 370 358"><use href="#dollBase"/>'+equipList().map(g=>g[5]).join('')+'</svg>'
const assets=()=>[['core','奉献值',money()],['star','技巧值',state.tech],['medal','奇点币',state.cash]]
function badge(){return assets().map(([g,t,n])=>btn('charge',keyArt(g)+'<small>'+t+'</small><b>'+n+'</b>'+icon('plus'),'fund',t+' · 充值商店')).join('')}
const homeLinks=[['study','活动厅','home'],['bed','卧室','bed'],['bath','卫浴','bath'],['living','客厅','sofa'],['vault','工作室','grid'],['cinema','私人影院','film'],['gallery','私人展廊','core'],['shelf','书架','book']]
function marker(id,t,g,x,y,w,h,c=''){
 const css='left:'+x+'%;top:'+y+'%;'
 return (w?'<button class="zone" data-id="'+id+'" aria-hidden="true" tabindex="-1" style="'+css+'width:'+w+'%;height:'+h+'%"></button>':'')+'<button class="mark '+c+'" data-id="'+id+'" style="'+css+'"><span><em>'+pinIcon(id,g)+'</em>'+t+'<b aria-hidden="true"></b></span><i></i></button>'
}
function interior(){
 const back=marker('study','活动厅','back',8.5,45,11,55)
 switch(here){
 case 'study':return marker('bed','卧室','bed',9.4,45,11,53)+marker('living','客厅','go',93.5,46,12,57,'blue')+marker('portal','传送门','ring',73.6,35,13,21,'gold')+btn('desk',screen,'scmd')
 case 'bed':return back+marker('rest','休息','watch',50,69,44,32)+marker('shelf','书架','book',91,39,14,46,'blue')
 case 'bath':return back
 case 'living':return back+marker('city','出门','go',86,46,14,52,'blue')
 }
}
function cityMap(){
 const open=spots.map(([id,t,g,z,x,y])=>marker(id,(focusPlace===id&&focusLabel?esc(focusLabel)+' · ':'')+t,g,x,y,0,0,focusPlace===id?'gold':z===block?'blue':'')).join('')
 const shutPins=[[0,62,40],[1,28,43],[2,69,53],[3,17,22],[4,86,61]].map(([i,x,y])=>marker('future:'+i,i===3||i===4?district[i]:future[i][0],'lock',x,y,0,0,'pending')).join('')
 return open+shutPins+'<div class="district">'+district.map((t,i)=>btn('zone:'+i,t,block===i?'sel':'')).join('')+'</div>'
}
function draw(){
 const city=here==='city',inside=venues.has(here)
 const fullLabel=gameDisplay.active()?'退出全屏':'全屏'
 const expand=btn('expand','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><path d="M6 9V6h3m6 12h3v-3"/></svg><span class="expandWord">'+fullLabel+'</span>','expand',fullLabel)
 const tools='<div class="tools row citySettings">'+expand+btn('prefs',keyArt('gear')+'系统设置','','系统设置')+'</div>'
 const who=btn('account','<i>'+face()+'</i><span><b>'+user()+'</b><small>UID '+state.uid+'</small></span>'+icon('down'),'identity')
 const top='<header>'+linework+who+'<div class="wallet">'+badge()+'</div>'+tools+'</header>'
 const left=btn('status',keyArt('status')+'<span><small>LV. '+String(level()).padStart(2,'0')+'　'+rank()+'</small><b>角色状态</b></span>'+badgeRail()+icon('go'),'statusBtn')
 const place=inside?venueBack():btn(city?'map':'rooms',keyArt(city?'nav':'room')+'<span><small>'+(city?'零界市':'奇点公寓')+'</small><b>'+(city?district[block]:rooms[here][0])+'</b></span>'+icon('down'),'placeBtn')
 const mini=city||inside?[['study','回家','home'],['goals','目标','goal']]:here==='study'?[['shelf','书架','book'],['vault','工作室','grid']]:[['study','活动厅','home'],['shelf','书架','book']]
 const tail='<div class="dock"><div class="minibar">'+mini.map(([id,t,g])=>btn(id,id==='shelf'?keyArt('shelf'):id==='vault'?keyArt('work'):icon(g),'',t)).join('')+'</div>'+btn('toggle',keyArt('term')+'<span><small>TERMINAL</small>数据终端</span>','dockmain '+(!state.readMail?'dot':''))+'</div>'
 const taskBtn=here==='study'?btn('guide',keyArt('guide')+(state.hall?'委托指南':'新手指引'),'hints'):here==='living'?btn('invite',icon('person')+'邀请参观','hints'):here==='bed'?btn('looks',icon('person')+'外观','hints'):''
 mountRoom(top+(city?cityMap():inside?venueScene():interior())+'<footer><div class="row hudL">'+left+place+'</div>'+taskBtn+(phone?'':tail)+'</footer>'+(phone?terminal():''))
}
function go(dest){
 const districtToShow=dest==='city' ? venues.get(here)?.zone : null
 clearTimeout(timer);$('#toast').className=''
 close();here=dest;phone=false;editSlots=false;historyUI=[]
 focusPlace='';focusLabel='';block=districtToShow??0
 save();draw()
}
function locate(id,label=''){
 const spot=spots.find(t=>t[0]===id)
 if(!spot)return
 go('city');block=spot[3];focusPlace=id;focusLabel=label;draw()
}
function openUI(id,replace=false){
 if(dialog!=='console')historyUI=[]
 else if(!replace&&pageUI!==id)historyUI.push(pageUI)
 pageUI=id
 const [a,n,m]=id.split(':'),i=+n||0
 if(['shop','library','shelf','volume','reader','upload','draftpage'].includes(a))return reading(a,n,m)

 if(a==='talk'){
  const [name,role,text,options]=[
   ['白芷','时空管理中心 · 登记员',['第一次来？把凭证放在这里，我来帮你盖章。','报到后可以接取委托。每完成一个新的世界，你的权限就会提升一级。','日常和周常可以在固定任务里抽取。只需挑一张合适的技能卡。'],['怎样提升权限？','怎么接取固定任务？','pass','查看凭证']],
   ['季弦','图书馆 · 馆员',['这里的每一本书，都来自另一位旅客。想试试哪一个故事？','临时借阅 1 天，长期借阅 30 天。租期按实际天数计算。','在奇点公寓的书架里，能看到所有借来的书。到期后它会自动归还。'],['一本能借多久？','借到的书在哪里？','shelf','打开书架']],
   ['阿澄','异界集市 · 摊主',['欢迎光临！今天刚到一批从星海捞起的星砂。','技巧值可以在这里换材料。想用奇点币买卖物品，沿着海边去零点商业街吧。','工作室里，两份星砂能合成一个信标。它用来演示制造和拆解，也可以出售。'],['怎么交易？','信标怎么做？','vault','去工作室']]
  ][i]
  return plain(name,role,'<div class="chatNPC"><div class="npc n'+i+'"></div><div><small>'+role+'</small><h3>'+name+'</h3><p>'+text[+m||0]+'</p>'+btn('ask:'+i+':1',options[0],'lightbtn')+btn('ask:'+i+':2',options[1],'lightbtn')+action(options[2],options[3])+'</div></div>')
 }
 if(a==='slot'){
 let cur=state.quick?.[i]
 return shell('快捷方式','PIN / 0'+(i+1),'<div class="quickpick">'+shortcuts.map(([id,t,g],j)=>btn('bind:'+i+':'+j,icon(g)+t,cur===id?'active':'')).join('')+'</div>'+(cur?btn('bind:'+i+':-1','移除','lightbtn'):''),'','mid')
 }
 if(a==='map'){
 const data=[spots.map(([k,t,g,z])=>[g,t,district[z],'locate:'+k,'定位']),[['person','白芷','时空管理中心 · 登记员','locate:bureau:白芷','定位'],['person','季弦','图书馆 · 馆员','locate:library:季弦','定位'],['person','阿澄','异界集市 · 摊主','locate:market:阿澄','定位']],[['flag','潮汐观测','管理中心 · 跨世界悬赏','locate:bureau','定位'],['book','五湖四海捐书会','图书馆 · 创作活动','locate:library','定位']]]
 return shell('零界导航','CITY / SEARCH',bar(['指定地点','关键 NPC','城市事件'],i,a)+'<input id="finder" autocomplete="off" placeholder="搜索地点、人物或事件">'+list(data[i])+'<p id="nohit" hidden>没有匹配的地点</p>')
 }
 if(a==='future'||a==='zone'){
 const items=spots.filter(t=>t[3]===i).map(([k,t,g])=>[g,t,'已开放',k,'进入'])
 return shell(district[i],'ZERO CITY / 0'+(i+1),list(items.concat(future[i].map(t=>['lock',t,t==='奇点工坊'?'玩家创意工坊 · 奉献值结算':'城市建设中',null,'暂未开放']))),'','mid')
 }
 if(a==='rooms')return shell('奇点公寓','HOME / 01',tiles(homeLinks),'','mid')
 if(a==='desk')return shell('个人电脑','DESKTOP / 01','<div class="pc"><div><small>快捷入口　/　12</small>'+tiles([...homeLinks,['status','状态检视','person'],['portal','传送门','ring'],['city','零界市','compass'],['bureau','管理中心','library']])+'</div><div><small>数据终端　/　09</small>'+terminal()+'</div></div>')
 if(a==='status'||a==='stats'||a==='hand'||a==='skill'||a==='item')return character(a,i)
 if(systemPage(a,i,m))return
 services(a,i,m)
}
function tiles(links){return '<div class="tiles">'+links.map(([id,t,g])=>btn(id,(id.startsWith('setskill:')?glyphFor(t.split(' · ')[0],g):pinIcon(id,g))+t)).join('')+'</div>'}
