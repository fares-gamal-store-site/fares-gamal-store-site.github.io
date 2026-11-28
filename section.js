(function(){
var h=FG.h,$=FG.$,sb=FG.sb;
var g=new URLSearchParams(location.search).get('g')||'ff';
if(!/^[a-z0-9_-]{1,20}$/.test(g))g='ff';
FG.boot('accounts',function(){
 return Promise.all([FG.settings(),sb.from('sections').select('*').order('sort'),sb.from('ads').select('*').eq('section',g).eq('status','approved').order('created_at',{ascending:false}).limit(50)]).then(function(r){
  var S=r[0],secs=r[1].data||[],ads=r[2].data||[];
  var cur=secs.filter(function(s){return s.slug===g;})[0];
  $('#stitle').textContent=cur?cur.name:'الحسابات';
  var tabs=$('#stabs');
  secs.filter(function(s){return s.enabled;}).forEach(function(s){
    tabs.appendChild(h('button',{class:s.slug===g?'on':'',onclick:function(){location.href='section.html?g='+s.slug;}},s.name));
  });
  var gw=$('#sgroups'),groups=(S.groups||{})[g]||[],ch=(S.channels||{})[g];
  if(groups.length){
    var b=h('div',{class:'grp'},h('div',{class:'gh',text:'جروبات واتساب'}));
    var w=h('div',{class:'nums'});
    groups.forEach(function(u,i){w.appendChild(h('a',{href:u,target:'_blank',rel:'noopener',text:groups.length>1?'فرع '+(i+1):'الجروب'}));});
    b.appendChild(w);
    if(ch)b.appendChild(h('a',{class:'chnl',href:ch,target:'_blank',rel:'noopener',text:'قناة العرض على واتساب'}));
    gw.appendChild(b);
  }else if(ch){gw.appendChild(h('div',{class:'grp'},h('a',{class:'chnl',href:ch,target:'_blank',rel:'noopener',text:'قناة العرض على واتساب'})));}
  var mm=((S.numbers||{}).wasata||[])[0];
  var A=$('#sads');
  if(!ads.length)A.appendChild(h('div',{class:'empty2'},h('b',{text:'لسه مفيش إعلانات في القسم ده'}),'أول إعلان بيتنشر بعد مراجعة الإدارة.'));
  ads.forEach(function(a){A.appendChild(FG.card({name:a.poster_name,date:a.created_at,image:a.image_url||null,tag:cur&&cur.name,title:a.title,text:a.description.length>160?a.description.slice(0,160)+'...':a.description,price:a.price,showPrice:true,waNum:mm,waText:'مهتم بالإعلان: '+a.title+' (#'+a.id.slice(0,8)+')',detailsHref:'listing.html?id='+a.id}));});
 });
});
})();
