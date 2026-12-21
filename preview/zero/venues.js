// A plain map id changes rooms. Only a counter inside the room opens a service.
// Coordinates are relative to the artwork, before the mobile camera crop.
const venuePins={
 exchange:()=>[
  ['exchange:0','购买','shop',13,48,24,43,'blue'],
  ['exchange:1','出售','swap',89,51,22,40]
 ],
 market:()=>[
  ['market:0','技巧值兑换','star',12,48,24,45,'blue'],
  ['market:1','道具交换','swap',87,51,25,40]
 ],
 shop:()=>[['shop:0','官方体验剧本','book',47,52,56,42,'blue']],
 library:()=>[
  ['library:0','租阅剧本','book',19,48,32,42,'blue'],
  ['library:1','我的捐赠','edit',83,57,29,38]
 ],
 bureau:()=>[
  ['bureau:0',state.hall?'权限与凭证':'报到登记','person',14,62,27,41],
  ['bureau:2','管理局委托','ring',63,35,25,38,'gold'],
  ['bureau:5','固定任务','list',89,61,22,40,'blue'],
  ['bureau:1','官方活动','flag',35,37,13,21],
  ['bureau:3','跨世界悬赏','goal',40,59,17,20],
  ['bureau:4','玩家悬赏','flag',63,64,17,19]
 ],
 museum:()=>[23.5,50.6,78].map((x,j)=>[
  state.wins.includes(j)?'inspect:'+j:'museum:'+j,story[j][5]+'核心','core',x,66,20,47,state.wins.includes(j)?'gold':''
 ]),
 exhibit:()=>[['exhibit:0','剧情回顾','film',50,51,33,32,'blue']]
}
const venues=new Map()
for(const [id,title,glyph,zone] of spots){
 if(!venuePins[id])continue
 venues.set(id,{title,glyph,zone})
 rooms[id]=[title,district[zone]]
 art[id]='zero/places/'+id+'.webp'
}

function venueScene(){
 const {title,glyph,zone}=venues.get(here)
 const name='<div class="venueName">'+pinIcon(here,glyph)+'<div><small>零界市　/　'+district[zone]+'</small><strong>'+title+'</strong></div></div>'
 const pins=venuePins[here]().map(([page,...args])=>marker('counter:'+page,...args)).join('')
 return name+'<div class="venuePins">'+pins+'</div>'
}
function venueBack(){
 return btn('city',keyArt('rewind')+'<b>返回地图</b>','placeBtn backToCity')
}
function venueLight(place){
 const area={
  exchange:[27,53,55,9],market:[46,15,12,39],shop:[33,55,32,16],
  library:[39,45,21,18],bureau:[55,31,17,35],museum:[19,36,63,20],exhibit:[20,12,60,21]
 }[place]
 return '<div class="air venueAir" aria-hidden="true">'+sparkles(9,...area)+'</div>'
}
