// Equipment and local game rules
kit.push(['full','头','全整','全覆面具','445 45 215 217','<path d="M457 86 Q529 36 614 88 L592 194 L530 244 L470 189Z" fill="#243650" stroke="#f7da97" stroke-width="4"/><path d="M478 129L518 147M586 129L548 147M532 123V207" stroke="#e9c875" stroke-width="7"/>'])
const weapons={'折光刃':'持械 · 单手','星轨弓':'远程 · 双手','短杖':'持械 · 单手'}
const skills=['洞察','交涉','追踪','护盾','急救','破译','隐匿','格挡','闪避','采集','校准','共鸣','分析','凝神']
const attrNames=['学识','洞察','共情','敏捷','力量'],specNames=ZeroRules.names
const inv=()=>state.bag
const beaconNote='制造样品，可出售或拆解，暂无剧本用途'
function passiveStats(){
 const rows=specNames.map((name,i)=>{
  const xp=state.spec[i],full=xp>=ZeroRules.cap
  const indices=attrNames.map((_,k)=>k).filter(k=>ZeroRules.attributes[k]===i)
  const scale=ZeroRules.specialty(state.spec,indices[0]).factor.toFixed(2)
  return '<div class="passiveRow"><div><strong>'+name+' <b>×'+scale+'</b></strong><p>'+indices.map(k=>attrNames[k]).join('、')+'　·　经验 '+xp+'</p></div>'+(full?'<em>已满级</em>':btn('train:'+i,'提升','ua'))+'</div>'
 }).join('')
 return '<div class="passives"><h3>行为专精 <small>全部生效</small></h3><p>按行动属性自动匹配，不占技能槽。</p>'+rows+'<p>每次消耗 5 技巧值，增加 10 经验。<br>每 10 经验提高 0.10 倍，上限 ×1.50。</p></div>'
}
const cargo=(t,g)=>'<b>'+glyphFor(t,g)+'</b><span>'+t+'</span>'
const cash=()=>assets().map(([g,t,n])=>t+' '+n).join('　/　')
const plain=(title,code,body,badge='')=>shell(title,code,body,badge,'mid')
const line=(title,sub,id,label,g='star')=>[g,title,sub,id,label]
function character(a,i){
 const tabs=btn('status','装备与技能',a==='status'?'ua':'lightbtn')+btn('stats','数值与专精',a==='stats'?'ua':'lightbtn')
 if(a==='hand')return plain(['左手','右手'][i],'EQUIP / HAND',list([line('赤手','解除当前持有的武器','equip:'+i+':-1','卸下'),...inv().flatMap((t,k)=>weapons[t]?[line(t,weapons[t],'equip:'+i+':'+k,'使用','core')]:[])]))
 if(a==='skill')return plain('技能槽 '+(i+1),'SKILL / 14',tiles(skills.map((t,j)=>['setskill:'+i+':'+j,t+(state.skills.includes(j)?' · 已用':''),'star']))+btn('setskill:'+i+':-1','清空此格','lightbtn'))
 if(a==='item'){
 const t=inv()[i]
 return plain(t,'BAG / '+(i+1),list([line('随身物品',weapons[t]||(t==='信标'?beaconNote:'材料或消耗品'),'store:'+i,'存入仓库','grid'),...(weapons[t]?[0,1].map(j=>line(['左手','右手'][j],'装备后依然占用行囊格','equip:'+j+':'+i,'使用')):t==='薄荷糖'?[line('清新薄荷','使用后获得 5 点探索专精经验','eat:'+i,'使用')]:[])]))
 }
 const portrait='<div class="silhouette"><svg class="fitFigure" viewBox="0 0 1024 1536"><use href="#dollBase"/>'+equipList().map(t=>t[5]).join('')+'</svg></div>'
 if(a==='stats'){
 const left=level()+2-state.attrs.reduce((a,b)=>a+b,0)
 return shell(user()+' · '+rank(),'02 / 属性','<div class="sheetrow">'+portrait+'<div><h3>Lv. '+level()+'　'+rank()+'</h3><p>升级经验 '+((state.xp+(films().xp||0))%100)+' / 100　·　可分配 '+left+' 点</p>'+list(attrNames.map((t,k)=>line(t,'基础 '+([5,6,5,4,4][k]+(films().bonus?.[k]||0))+'　+ '+state.attrs[k],left>0?'add:'+k:null,left>0?'加点':'')))+ '</div>'+passiveStats()+'</div>',tabs,'wide')
 }
 const slots=areas.map((t,k)=>btn('fit:'+k,gearIcon(glyphs[k])+'<b>'+t+'</b><span>'+ (equipList().filter(g=>g[1]===t).map(g=>g[3]).join('、')||'未穿戴')+'</span>'+icon('go'),'part'+(equipList().some(g=>g[1]===t)?' worn':''))).join('')
 const hands=state.hands.map((t,k)=>btn('hand:'+k,['左手','右手'][k]+' · '+(t||'赤手'),'lightbtn')).join('')
 const grid=(len,key,items,cls)=>'<div class="slots '+cls+'">'+Array.from({length:len},(_,j)=>items[j]?btn(key+':'+j,cargo(items[j],key==='skill'?'star':weapons[items[j]]?'ring':'core'),'filled'+(key==='item'&&state.hands.includes(items[j])&&items.indexOf(items[j])===j?' held':'')):key==='skill'?btn('skill:'+j,icon('plus')):'<div></div>').join('')+'</div>'
 return shell(user()+' · '+rank(),'01 / 状态','<div class="load"><div><small>装备 · 配饰　/　07</small>'+slots+'<div class="hands">'+hands+'</div></div>'+portrait+'<div><small>巡查技能卡　/　14</small>'+grid(14,'skill',state.skills.map(k=>skills[k]),'skills')+'<small>随身行囊　/　'+inv().length+' OF 10</small>'+grid(10,'item',inv(),'bag')+'<p>武器保留在行囊中，双手武器同时占用左右手。</p>'+btn('vault','整理仓库　'+icon('go'),'lightbtn')+'</div></div>',tabs,'wide')
}
function systemPage(a,i,m){
 const panel=(t,content,code='SYSTEM')=>{plain(t,code,content);return true}
 const tab=(labels)=>bar(labels,i,a)
 if(a==='account')return panel('旅客账户',list([line(user(),'UID '+state.uid+'　/　'+rank(),'rename','改名','person'),line('存档管理',mem?'自动保存在本机浏览器，云存档暂未接入。':'本机存储不可用','backup','保存副本','inbox'),line('名下资产',cash(),'record:5','查看','core'),line('账号与安全','本地试玩身份','prefs:1','管理','system')]))
 if(a==='backup')return panel('存档副本','<p>仅备份当前浏览器中的公寓、装备及剧本记录。</p>'+action('export','下载本地备份'))
 if(a==='rename')return panel('修改昵称','<input id="nick" maxlength="8" placeholder="输入昵称，最多 8 个字">'+action('nameOK','确认修改'))
 if(a==='prefs'){
 const items=[
 [line('音画','操作音效 · '+(state.volume?'开':'关'),'audio','切换','play'),line('界面动效',state.reduce?'精简':'标准','motion','切换'),line('语言 / 操作','简体中文　·　点击、触摸、Esc 返回'),line('隐私','本机存档 · 访问统计沿用原试玩页设置')],
 [line(user(),'本地身份　/　UID '+state.uid,'account','查看'),...['退出登录','切换账号','删除账号'].map(t=>line(t,'未接入账号服务',null,'未开放','lock'))],
 ['客服','意见反馈','提交 BUG','举报'].map((t,j)=>line(t,'本地记录，暂不发送至服务器','feedback:'+j,'填写','chat')),
 [line('运行信息','V0.1　/　'+(navigator.onLine?'网络可用':'离线')+'　/　单机演示服'),line('服务器选择','仅本地服务可用',null,'默认'),line('新手引导','重新查看公寓玩法','guide','重看'),line('会员 / 通行证','权益预览','charge','查看')]]
 return panel('系统设置',tab(['基础设置','账号与安全','服务与支持','运行与其他'])+list(items[i]))
 }
 if(a==='feedback')return panel(['客服','意见反馈','提交 BUG','举报'][i],'<textarea id="report" maxlength="500" placeholder="仅在本机保存">'+esc(state.feedback?.[i]||'')+'</textarea>'+action('note:'+i,'保存草稿'))
 if(a==='charge')return panel('充值商店','<p>'+cash()+'</p>'+list([line('奇点币补给','充值服务尚未接入',null,'不可购买','medal'),line('会员 · 通行证','权益预览，暂未开放',null,'敬请期待','ticket'),line('试玩补给','仅一次　·　奉献值 +30　技巧值 +10　奇点币 +20',state.gift?null:'gift',state.gift?'已领取':'免费领取')]),'SHOP / PREVIEW')
 if(a==='guide')return panel('欢迎来到零界市',list([line('01　从免费剧本开始','跟随电台信号，学会调查与选择。','training','进入练习','ring'),line('02　出门报到','客厅出门，去时空管理中心盖章。','living','去客厅','door'),line('03　整备与出发','穿戴装备，带上技能卡，再从活动厅传送。','status','查看状态','person'),line('04　带故事回家','在图书馆借阅剧本，在公寓书架阅读。','visit:library','去借阅','book')]),'GUIDE / 01')
 if(a==='record'){
 const events=logs().map(t=>line(esc(t.world),esc(t.ending),null,'已归档','film'))
 const data=[[line(user(),'UID '+state.uid+'　/　Lv. '+level()),line('当前地点',rooms[here][0],'status','角色状态')],[line('初次登记','管理中心盖章',null,state.hall?'已完成':'待报到'),line('拾光者','通关官方世界',null,state.wins.length+' / 3')],events.length?events:[line('暂无事件','从传送门出发')],[line(rank(),'当前称号')],[line('入住奇点公寓','活动厅'),...events],[line('货币',cash()),line('名下房产','奇点公寓 × 1'),line('库存物品','仓库 '+state.stock.length+'　/　行囊 '+inv().length+'　/　装备 '+equipList().length,'vault','查看'),line('财富总和',state.cash+' 奇点币 · 两种积分与房产单独统计')]]
 return panel('旅客档案',tab(['基础信息','成就','完成事件','称号','履历','资产'])+list(data[i]),'ARCHIVE')
 }
 return false
}
const wares=['星砂','薄荷糖','信标','折光刃','星轨弓'],prices=[5,8,14,24,35]
const tasks=['每日阅读','每周穿越','潮汐观测','长安来信','霓虹终站']
const period=ZeroRules.period
const done=i=>i===0?state.lastRead===period(0):i===1?state.lastTrip===period(1):state.wins.includes(i-2)
const job=i=>{
 const claimed=state.missions[i]===period(i)
 return line(tasks[i],['读一本已订购或租阅的书','通关一次正式剧本',...worlds][i]+'　·　奉献值 +10',claimed?null:done(i)?'reward:'+i:!i?'shelf':i===1?'portal':'launch:'+(i-2),claimed?'已领取':done(i)?'领取':'前往','flag')
}
const unique=a=>[...new Set(a)]
const group=(arr,op,label)=>unique(arr).map(t=>line(t,'持有 '+arr.filter(q=>q===t).length+' 件'+(t==='信标'?' · '+beaconNote:''),op+':'+arr.indexOf(t),label,'core'))
function services(a,i,m){
 const page=(name,labels,rows,sub='CITY',extra='')=>shell(name,sub,(labels?bar(labels,i,a):'')+list(rows)+extra,'','shortUI')
 const donate=line('五湖四海捐书会','季弦 · 让更多人听见你的故事','visit:library','去图书馆','book')
 const practice=line('雾海灯塔 · 初次放映','免费练习　/　接听电台信号','training','开始','ring')
 const formal=worlds.map((t,j)=>line(t,['寻找潮汐核心','取回余音核心','护送回声核心'][j],'launch:'+j,state.wins.includes(j)?'重玩':'出发','ring'))

 if(a==='invite'||a==='looks')return plain(a==='invite'?'邀请好友参观':'切换外观','COMING SOON',notice('暂未开放'))
 if(a==='archive')return page('票根册',null,logs().map((t,k)=>line(esc(t.world),esc(t.ending),'replay:'+k,'回顾','ticket')),'TICKETS',state.hall?stub('时空管理中心',1,'已登记'):action('visit:bureau','领取见习凭证'))
 if(a==='portal')return portalMenu()
 if(a==='bureau')return page('时空管理中心',['报到','官方活动','管理局委托','跨世界悬赏','玩家悬赏','固定任务'],[
 [line('白芷 · 登记员',state.hall?'权限等级 '+(1+state.wins.length)+'　/　每首次通关一个世界提升一级':'第一次来零界市？请先在这里登记。','pass',state.hall?'查看凭证':'报到','person')],
 [donate,line('星轨补给','见习旅客免费礼包','charge','查看')],formal,[job(2)],[job(3)], [job(0),job(1),line('离线巡查','每日、每周、活动　/　离线抽卡','patrol','抽取')]][i],'BUREAU')
 if(a==='pass')return credential()
 if(a==='patrol')return page('离线巡查',['日常','周常','活动'],state.rounds?.[i+':'+(i===1?period(1):period(0))]?[line('本期已完成','下期刷新后可重新抽取')]:state.card?.[i]==null?[line('今日巡查','不消耗模型额度，按本地日期刷新','drawCard:'+i,'抽取')]:[line(['帮走失的乘客找到车站','守住即将熄灭的灯塔','把遗失的书送到图书馆'][state.card[i]],'选择携带的技能协助市民',null,'技巧值 +5'),...state.skills.filter(k=>k!=null).map(k=>line(skills[k],'以此技能处理','resolve:'+i,'使用'))],'OFFLINE / 01',state.skills.some(t=>t!=null)?'':action('status','先装备技能'))
 if(a==='goals')return page('零点目标',['日常','周常','悬赏','委托','手册','帮助','百科','图鉴'],[[job(0)],[job(1)],[job(2),job(3)],[job(4),line('固定任务','离线巡查','patrol','前往')],[line('旅客手册','从活动厅开始','guide','查看')],[line('自选快捷位','点击空格添加，铅笔可编辑。'),line('剧本节奏','进入官方剧本后，可切换回合制和即时模式。'),line('行为专精','探索、交涉、战斗自动参与判定，不占技能槽。')],[line('三种货币','奉献值订阅，技巧值兑换，奇点币交易。')],worlds.map((t,k)=>line(story[k][5]+'核心',t,null,state.wins.includes(k)?'已收藏':'未获得','core'))][i],'GOALS')
 if(a==='news')return page('时空资讯',['活动','公告','邮箱'+(state.readMail?'':' •')],[[donate],[line('零界市开放','核心区、交易区和社区展览可前往。','city','去看看')],[line('给新来的你','登记员白芷 · '+(state.readMail?'已读':'未读'),'letter','阅读','inbox')]][i],'NEWS')
 if(a==='letter'){state.readMail=true;save();return plain('给新来的你','MAIL / 01','<article>窗外列车经过时，抬头看看那座高塔。那里就是时空管理中心。\n\n带上你的票根，我在登记处等你。\n\n—— 白芷</article>'+action('visit:bureau','前往管理中心'))}
 if(a==='social')return page('社交 Online',['NPC 对话','论坛','查找玩家','好友','聊天'],[[line('白芷','请先在管理中心登记。'),line('季弦','欢迎来借书。')],[line('剧本交流区','分享剧情与见闻')],[line('玩家 ID','查找与添加好友')],[line('西橘','示例好友 · 离线')],[line(['世界频道','组队频道','好友频道'][+m||0],'暂未开放发言')]][i],'PREVIEW / 暂未开放',i===4?tiles(['世界','组队','好友'].map((t,j)=>['social:4:'+j,t,'chat'])):i===2?'<input disabled placeholder="输入玩家 ID">':'')
 if(a==='market'||a==='exchange'){
 const market=a==='market',sell=!market&&i===1
 const rows=sell?unique(state.stock).map(t=>line(t,'售价 '+Math.floor(prices[wares.indexOf(t)]/2)+' 奇点币','sell:'+wares.indexOf(t),'出售','swap')):market&&i?[line('星砂 × 2','兑换信标 × 1 · 制造样品','craft','兑换','swap')]:wares.map((t,j)=>line(t,prices[j]+(market?' 技巧值':' 奇点币')+(t==='信标'?' · '+beaconNote:''),'buy:'+j+':'+(market?0:1),market?'兑换':'购买','shop'))
 return page(market?'异界集市':'零点商业街',market?['技巧值兑换','道具交换']:['购买','出售仓库物品'],rows,'TRADE','<div class="rline"><p>'+cash()+'</p>'+action('vault','查看仓库')+'</div>')
 }
 if(a==='vault')return page('工作室',['仓库','行囊','制造与处理'],[group(state.stock,'take','携带'),group(inv(),'store','存入'),[line('制造信标','消耗星砂 × 2 · 制造后存入仓库','craft','制造'),line('拆解信标','返还星砂 × 1','recycle','拆解')]][i],'WORKSHOP',(i===2?'<p>信标仅用于演示制作与交易，暂无剧本用途。</p>':'')+'<p>行囊 '+inv().length+' / 10　·　仓库 '+state.stock.length+' 件</p>')
 if(a==='cinema'||a==='exhibit'){
 const rows=logs().map((t,j)=>line(esc(t.world),esc(t.ending),'replay:'+j,'回放','film'))
 return page(a==='cinema'?'私人影院':'万象展厅',null,rows.length?rows:[line('还没有录像','完成并结算剧本后可在此回顾。','portal','出发')],a==='cinema'?'ARCHIVE':'EXHIBIT / 本机记录')
 }
 if(a==='replay'){const v=logs()[i];return plain(esc(v.world),'REPLAY',list(v.log.map((l,j)=>line('第 '+(j+1)+' 幕',esc(l.act?l.act+' · '+l.feedback:l.text||'已完成'),'','', 'film')))+'<article>'+esc(v.ending)+'　'+esc(v.desc||'')+'</article>')}
 if(a==='museum'||a==='gallery'){
 const exhibits=worlds.map((t,j)=>line(story[j][5]+'核心',t,state.wins.includes(j)?'inspect:'+j:'launch:'+j,state.wins.includes(j)?'鉴赏':'寻找','core'))
 return page(a==='museum'?'零点博物馆':'私人展廊',null,a==='museum'?[exhibits[i]]:exhibits,'COLLECTION')
 }
 if(a==='inspect')return plain(story[i][5]+'核心','COLLECTION','<div class="keepsake" style="background-image:url(assets/world'+i+'.webp)">'+icon('core')+'</div><article>'+story[i][0]+'</article>')
}
function dispatch(id){
 const [a,n,m]=id.split(':'),i=+n||0,j=+m||0
 if(a==='expand')return gameDisplay.toggle()
 if(dialog==='equipment')return dress(id)
 const refresh=(text='',next=pageUI)=>{save();draw();openUI(next,true);if(text)toast(text)}
 if(rooms[id]&&id!=='hall')return go(id)
 if(a==='counter'&&venues.has(here))return openUI(id.slice('counter:'.length))
 if(a==='fit'){
  wardrobe();area=i;return wardrobe()
 }
 if(a==='uiExit')return shut()
 if(a==='uiBack')return backUI()
 if(a==='ask')return openUI('talk:'+i+':'+j,true)
 if(a==='tab')return openUI(n+':'+m,true)
 if(a==='toggle'){if(dialog)return shut();phone=!phone;editSlots=false;return draw()}
 if(a==='editSlots'){editSlots=!editSlots;return dialog?openUI('desk',true):draw()}
 if(a==='zone'){block=i;focusPlace='';draw()}
 if(a==='bind'){
  let q=state.quick||[null,null,null,null],v=shortcuts[j]?.[0]||null
  q=q.map(t=>t===v?null:t);q[i]=v;state.quick=q;save();editSlots=false
  if(historyUI.includes('desk')){historyUI=[];openUI('desk',true)}else shut()
  return toast(v?'快捷方式已设置':'已移除')
 }
 if(a==='visit'&&(n==='study'||venues.has(n)))return go(n)
 if(a==='locate')return locate(n,m)
 if(a==='rest')return toast('休息片刻，精神好多了')
 if(a==='nameOK'){let t=$('#nick').value.trim();if(!t)return toast('请输入昵称');state.nick=t;return refresh('已改名','account')}
 if(a==='note'){state.feedback??={};state.feedback[i]=$('#report').value;return refresh('已保存至本机','prefs:2')}
 if(a==='audio'||a==='motion'){const k=a==='audio'?'volume':'reduce';state[k]=!state[k];document.body.classList.toggle('still',!!state.reduce);return refresh('已更新')}
 if(a==='export'){
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify({apartment:state,screening:films()})],{type:'application/json'}));link.download='Starferry-'+state.uid+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);return
 }
 if(a==='gift'){if(state.gift)return;state.gift=true;state.coins+=30;state.tech+=10;state.cash+=20;return refresh('已领取试玩补给')}
 if(a==='stamp'){state.hall=true;state.stamp=true;return refresh('','pass')}
 if(a==='pay'){pay(i,j);return draw()}
 if(a==='reader'&&owns(i)){state.lastRead=period(0);save()}
 if(a==='donate'){
  const t=$('#title').value.trim(),s=$('#story').value.trim();if(!t||!s)return toast('请填写剧本名和正文')
  state.donations.unshift({t,s});return refresh('已保存到本机','library:1')
 }
 if(a==='reward'){
  if(!done(i)||state.missions[i]===period(i))return
  state.coins+=10;state.missions[i]=period(i);return refresh('奉献值 +10')
 }
 if(a==='drawCard'||a==='resolve'){
  state.card??={};state.rounds??={}
  const k=i+':'+(i===1?period(1):period(0))
  if(state.rounds[k])return toast('本期已完成')
  if(a==='drawCard')state.card[i]=Math.floor(Math.random()*3)
  else if(state.card[i]!=null){delete state.card[i];state.tech+=5;state.rounds[k]=true}
  return refresh(a==='resolve'?'巡查完成　技巧值 +5':'已抽取任务')
 }
 if(a==='equip'){
  const t=inv()[j]||null
  if(state.hands.includes('星轨弓'))state.hands=[null,null]
  if(t&&state.hands[1-i]===t&&inv().filter(v=>v===t).length<2)state.hands[1-i]=null
  if(t==='星轨弓')state.hands=[t,t];else state.hands[i]=t
  return refresh(t?'已装备 '+t:'已卸下','status')
 }
 if(a==='setskill'){state.skills=state.skills.map(v=>v===j?null:v);state.skills[i]=j===-1?null:j;return refresh('技能已更新','status')}
 if(a==='add'&&state.attrs.reduce((a,b)=>a+b,0)<level()+2){state.attrs[i]++;return refresh('属性 +1')}
 if(a==='train'){if(state.spec[i]>=ZeroRules.cap)return toast('该专精已满级');if(state.tech<5)return toast('技巧值不足');state.spec[i]+=10;state.tech-=5;return refresh(specNames[i]+'专精经验 +10')}
 if(a==='eat'||a==='store'||a==='take'){
  if(a==='take'&&inv().length>=10)return toast('行囊已满')
  const src=a==='take'?state.stock:inv(),t=src[i];if(!t)return
  if(a==='eat'&&state.spec[0]>=ZeroRules.cap)return toast('探索专精已满级')
  src.splice(i,1)
  if(a==='eat')state.spec[0]+=5
  else if(a==='take')inv().push(t)
  else {state.stock.push(t);if(!inv().includes(t))state.hands=state.hands.map(v=>v===t?null:v);else if(t!=='星轨弓'&&state.hands.every(v=>v===t)&&inv().filter(v=>v===t).length===1)state.hands[1]=null}
  return refresh('已更新',pageUI.startsWith('item')?'status':pageUI)
 }
 if(a==='craft'||a==='recycle'){
  let t=a==='craft'?'星砂':'信标',cnt=a==='craft'?2:1
  if(state.stock.filter(v=>v===t).length<cnt)return toast('仓库内'+t+'不足')
  while(cnt--)state.stock.splice(state.stock.indexOf(t),1)
  state.stock.push(a==='craft'?'信标':'星砂');return refresh('已存入仓库')
 }
 if(a==='buy'){
  const k=j?'cash':'tech';if(state[k]<prices[i])return toast('余额不足')
  state[k]-=prices[i];state.stock.push(wares[i]);return refresh(wares[i]+' 已存入仓库')
 }
 if(a==='sell'){
  const pos=state.stock.indexOf(wares[i]);if(pos<0)return
  state.stock.splice(pos,1);state.cash+=Math.floor(prices[i]/2);return refresh('已出售')
 }
 if(['classic','training','launch','resume'].includes(a)){
  if(films().run&&a!=='resume')return plain('上次剧本尚未结束','RESUME',list([line(esc(films().run.w.title),'先继续或在剧本内退出，再选择新剧本。','resume','继续')]))
  save();launchLight('screening.html?via='+(a==='launch'?i:a)+'&v=6');return
 }
 openUI(id)
}
document.addEventListener('click',e=>{
 if(e.target===veil)return shut()
 const b=e.target.closest('button[data-id]');if(!b||b.disabled)return
 playTouch(b,b.dataset.id)
})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 if(dialog==='console')return backUI()
 if(dialog==='equipment')return dress('gear-exit')
 if(phone)return dispatch('toggle')
 if(here!=='study')go(venues.has(here)?'city':here==='city'?'living':'study')
})
document.addEventListener('cityreturn',()=>{
 try{Object.assign(state,JSON.parse(localStorage.getItem(K))||{})}catch{}
 document.body.classList.toggle('still',!!state.reduce)
 go('study')
})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
window.addEventListener('storage',e=>{if(!gameDisplay.embedded()&&e.key===K&&e.newValue){try{Object.assign(state,JSON.parse(e.newValue));if(!document.hidden&&!dialog)draw()}catch{}}})
document.body.classList.toggle('still',!!state.reduce)
state.wins=unique([...state.wins,...logs().filter(t=>t.official).map(t=>worlds.indexOf(t.world)).filter(k=>k>=0)])
save();draw()
