// Zero City instrument artwork. Geometry stays in the coordinate system of each key.
const keys={
 tower:'<path d="M2 26h26M6 26v-9l4-2v11M20 26V15l4 2v9M11 12l4-10 4 10-4 3ZM15 15v11"/><ellipse cx="15" cy="13" rx="14" ry="3.7" transform="rotate(-19 15 13)" stroke-width="1.25"/>',
 status:'<path d="M15 3 26 8v9L15 27 4 17V8Z" fill="#183861"/><path stroke="#93c5fa" d="m1 9 3-3 5-2M29 9l-3-3-5-2M2 18l5 5m21-5-5 5"/><path fill="#ffe6a6" stroke="none" d="m15 5 2.3 8L24 15l-6.7 2-2.3 7-2.3-7L6 15l6.7-2Z"/>',
 term:'<path d="M3 12V6l3-3h6m6 0h9v9m0 6v6l-3 3h-6m-6 0H3v-9"/><g fill="currentColor" stroke="none">'+Array.from({length:9},(_,i)=>'<rect x="'+(7.4+(i%3)*5.8)+'" y="'+(7.4+Math.floor(i/3)*5.8)+'" width="3.6" height="3.6" '+(i===4?'transform="rotate(45 15 15)" fill="#ffe6a6"':'')+'/>').join('')+'</g>',
 room:'<path d="m15 2 12 6.5L15 15 3 8.5Zm0 13v13m-12-16v9L15 28l12-7V12M9 12v7l6 3.5 6-3.5v-7"/><path fill="#4685cf" stroke="none" d="m15 5 6 3.5-6 3.5-6-3.5Z"/>',
 gate:'<g class="balance"><circle cx="15" cy="15" r="10" stroke-dasharray="13 3 7 2 20 3 9 6"/><ellipse cx="15" cy="15" rx="15" ry="4" transform="rotate(-34 15 15)" stroke-width="1"/><circle cx="22.5" cy="7" r="1.4" fill="currentColor"/></g><path d="m15 6 1.7 7.1L23 15l-6.3 1.9L15 24l-1.7-7.1L7 15l6.3-1.9Z" fill="currentColor" stroke="none"/>',
 walk:'<path d="M5 22V6l13-3v7M5 6l7 3v18l-7-3zM16 17h12l-5-5m5 5-5 5"/>',
 guide:'<path d="M5 27V5m0 1c6-7 12 4 21-1l-4 7 3 5c-10 4-13-6-20-1M2 27h7"/><path d="m13 6 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" fill="currentColor" stroke="none"/>',
 core:'<path fill="#43cac1" d="m15 1 12 12-12 16L3 13Z"/><path d="m3 13 12 2 12-2M15 1 9 12l6 17 6-17z" fill="#d9ffef"/><path d="m15 7 3 6-3 9-3-9Z" stroke="none" fill="#06817b"/>',
 star:'<path d="m15 1 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="#70afff"/><path d="m15 1v14L1 15l10-4Zm0 28V15h14l-10 4Z" stroke="none" fill="#e5f9ff"/><path d="m15 10 4 5-4 5-4-5Z" fill="#3461b1"/>',
 medal:'<path d="m15 1 12 7v14l-12 7-12-7V8Z" fill="#ffda7f"/><circle cx="15" cy="15" r="9" fill="#fff4cb"/><path d="m15 8 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#d6983c" stroke="none"/>',
 gear:'<path d="m15 2 11 6v14l-11 6-11-6V8ZM15 2v4m11 16-4-2M4 22l4-2"/><circle cx="15" cy="15" r="5.5"/>',
 arrow:'<path d="M4 15h20m-7-8 8 8-8 8M10 7l8 8-8 8" stroke-width="2.3"/>',
 rewind:'<path d="M13 6 4 15l9 9M5 15h16l5-5" stroke-width="2.3"/>',
 shelf:'<path d="M3 5h5v20H3ZM9 3h6v22H9ZM2 27h26M4 9h4m1 11h6m2-13 5-1 5 17-5 2Z"/><path d="m18 11 5-1m-2 11 5-2"/>',
 work:'<path d="m15 1 11 6-11 6L4 7Zm-12 10 10 6v12L3 23Zm24 0-10 6v12l10-6Z"/><path d="M9 8v4M21 8v4M7 21l4 2"/>',
 nav:'<circle cx="15" cy="15" r="11"/><path d="M15 1v4m0 20v4M1 15h4m20 0h4M21 8l-4 9-9 5 4-10Z"/><path d="m21 8-4 9-5-5Z" fill="currentColor"/>',
}
function keyArt(id){
 return '<svg viewBox="0 0 30 30" class="keyArt" aria-hidden="true">'+keys[id]+'</svg>'
}
function pinIcon(id,g){
 const key=({vault:'work',status:'status',portal:'gate',bureau:'tower',living:'walk',city:'walk',shelf:'shelf',shop:'shelf',study:g==='home'?'room':'rewind'})[id]
 return key?keyArt(key):icon(g)
}
function badgeRail(){
 const xp=(state.xp+(films().xp||0))%100
 return '<i aria-hidden="true" class="rankBar" style="--xp:'+xp+'%"></i>'
}
function stepControl(){
 const moving=state.move
 const ticks=[1,2,4].map(rate=>'<i class="'+(rate<=moving?'lit':'')+'"></i>').join('')
 return '<div class="tools row '+(moving?'':'halted')+'">'+icon('sun')+'<span class="time clock">'+clock()+'</span>'+
 btn('pause',icon(moving?'pause':'play'),'',moving?'暂停':'继续')+
 btn('speed',(moving||1)+'×<span aria-hidden="true">'+ticks+'</span>','rate','倍速')+
 btn('prefs',keyArt('gear'),'','系统设置')+'</div>'
}

// Talents and equipment use the same silhouettes in the tray and the picker.
const etchings={
 '洞察':'M2 12Q12-2 22 12Q12 26 2 12ZM12 7a5 5 0 1 0 .01 0M12 11v2M12 1v2m0 18v2',
 '交涉':'M2 4h14v10H9l-4 4v-4H2ZM16 9h6v10h-3v3l-4-3H9v-2M6 8h6',
 '追踪':'M3 10V5l2-3h4l1 5-1 5H4Zm1 4 5 1v3H5Zm10 1V9l3-3 4 2v6l-2 3Zm0 3 5 1-2 3h-3Z',
 '护盾':'M12 2 3 6v6l3 6 6 4 6-4 3-6V6ZM12 6v12l5-5V8Z',
 '急救':'M8 8V3h8v5h5v8h-5v5H8v-5H3V8Z',
 '破译':'M7 11V7a5 5 0 0 1 10-1M4 10h16v11H4ZM12 14v3M2 13h2m16 5h2',
 '隐匿':'M12 2Q4 4 3 19l6 3-3-6 1-5 5-4 5 4 1 5-3 6 6-3Q20 4 12 2ZM9 13l2 1m2 0 2-1',
 '格挡':'M2 3h4l14 14-3 3L2 6ZM14 21l7-7m-3 4 4 4M14 8l6-6h2v4l-6 6M5 14l5 5M2 22l6-6',
 '闪避':'M12 2 5 13h6l-1 9 9-13h-6ZM3 6h4m10 12h4m-5 3h2',
 '采集':'M4 20C1 8 12 6 21 3c-1 9-4 18-15 16ZM2 22 16 9M9 15v-4m3 1h4',
 '校准':'M2 9V3h6m8 0h6v6m0 6v6h-6m-8 0H2v-6M12 7a5 5 0 1 0 .01 0M12 4v6m0 4v6M5 12h5m4 0h5',
 '共鸣':'M2 10v4m4-9v14m4-12v10m4-15v20m4-15v10m4-7v4',
 '分析':'M10 2a8 8 0 1 0 .01 0M16 16l6 6M6 12l4-4 2 3 3-4',
 '凝神':'M12 2 5 12l7 10 7-10ZM12 8v8M5 3l-4 9 4 9m14 0 4-9-4-9',
 '折光刃':'M7 14 17 3l5-1-1 6-11 9ZM4 12l8 8M2 22l6-6M12 12l8-8',
 '星轨弓':'M3 3Q17 3 15 9Q21 7 21 21ZM2 22 21 3M15 3h6v6M3 1v4m16 16h4',
 '短杖':'M3 19 13 9l2 2L5 22ZM14 10l-3-6 5-2 6 6-2 5zM16 2l-1 6 7 .1M8 15l2 2',
 '星砂':'M3 5h12v3H3ZM6 8v3l-3 5v5h12v-5l-3-5V8M4 16l6-2 5 3m4-15 1 3 3 1-3 1-1 3-1-3-2-1 2-1ZM19 15v4m-2-2h4',
 '薄荷糖':'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0ZM8 9 2 10l2-7 6-1-1 6m7 7 6-1-2 7-6 1 1-6M9 15l6-6',
 '信标':'M12 8 6 22h12ZM9 16h6M8 5Q2 9 8 13M5 2Q-3 9 5 16M16 5q6 4 0 8m3-11q8 7 0 14'
}
function glyphFor(label,fallback){
 const d=etchings[label]
 return d?'<svg aria-hidden="true" viewBox="0 0 24 24" class="engraved"><path d="'+d+'"/></svg>':icon(fallback)
}
// A split track links the clock and the account with the balance display.
const linework='<svg class="hudTrack" viewBox="0 0 960 44" aria-hidden="true"><g id="leftTrack"><path d="M168 13h24l10 10h82l9-9h11M210 27h50l4 4h19"/><path class="strip" d="M215 23h44M266 23h5m5 0h4"/><path class="chip" d="m190 13 4-4 4 4-4 4Z"/><path class="pulse" d="M172 13h20l10 10h82l9-9h11" pathLength="100"/></g><use href="#leftTrack" transform="translate(960,0) scale(-1,1)"/></svg>'