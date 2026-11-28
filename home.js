(function(){
var h=FG.h,$=FG.$,sb=FG.sb;
var GN={ff:'فري فاير',pubg:'ببجي موبايل',ef:'بيس / eFootball'};
FG.boot('home',function(){
 return Promise.all([FG.settings(),sb.from('sections').select('*').order('sort'),sb.from('packages').select('*').eq('active',true).order('sort'),
   sb.from('ads').select('id,title,price,image_url,poster_name,created_at,section,description').eq('status','approved').order('created_at',{ascending:false}).limit(6)]).then(function(r){
  var S=r[0],secs=r[1].data||[],pk=r[2].data||[],ads=r[3].data||[];
  var nums=S.numbers||{},groups=S.groups||{},ch=S.channels||{},site=S.site||{};
  $('#scam').textContent=site.scam||'';
  var mm=(nums.wasata||[])[0];
  if(mm)$('#askMm').setAttribute('href',FG.waLink(mm,'أريد طلب وساطة'));
  // contact block
  var c=$('#chans');
  function numCard(code,title,sub,list){return h('div',{class:'ch'},h('div',{class:'hd'},h('span',{class:'pi'},h('span',{text:code})),h('div',null,h('b',{text:title}),h('small',{text:sub}))),FG.numsRow(list));}
  c.appendChild(numCard('MM','قسم الوساطة','لطلبات الوساطة وتأكيد الصفقات',nums.wasata));
  c.appendChild(numCard('TOP','قسم الشحن','لطلبات شحن الجواهر والشدات والكوينز',nums.shahn));
  c.appendChild(numCard('OF','المكتب والدعم','واتساب',nums.office));
  var gc=h('div',{class:'ch'},h('div',{class:'hd'},h('span',{class:'pi'},h('span',{text:'GR'})),h('div',null,h('b',{text:'جروبات عرض الحسابات'}),h('small',{text:'جروبات الواتساب الرسمية لعرض وبيع الحسابات'}))));
  ['ff','pubg','ef'].forEach(function(g){
    var l=groups[g]||[]; if(!l.length)return;
    gc.appendChild(h('div',{class:'grl',text:GN[g]}));
    var w=h('div',{class:'nums'});
    l.forEach(function(u,i){w.appendChild(h('a',{href:u,target:'_blank',rel:'noopener'},h('span',{text:l.length>1?'فرع '+(i+1):'الجروب'})));});
    gc.appendChild(w);
  });
  c.appendChild(gc);
  var cc=h('div',{class:'ch'},h('div',{class:'hd'},h('span',{class:'pi'},h('span',{text:'CH'})),h('div',null,h('b',{text:'قنوات الواتساب'}),h('small',{text:'قنوات فارس الرسمية: عروض وإثباتات وشحن'}))));
  var cl=h('div',{class:'chn'});
  [['shahn','قناة الشحن والإثباتات'],['ff','قناة عرض فري فاير'],['pubg','قناة عرض ببجي'],['ef','قناة عرض بيس'],['private','قناة الحسابات الخاصة']].forEach(function(x){
    if(ch[x[0]])cl.appendChild(h('a',{href:ch[x[0]],target:'_blank',rel:'noopener'},h('span',{text:x[1]}),h('i',{text:'‹'})));
  });
  cc.appendChild(cl);c.appendChild(cc);
  // sections
  var sw=$('#secs');
  secs.forEach(function(s){
    var live=s.enabled;
    var href=live?(s.slug==='ff'||s.slug==='pubg'||s.slug==='ef'?'section.html?g='+s.slug:'section.html?g='+s.slug):'#';
    var a=h('a',{class:'sc'+(live?'':' soon'),href:live?href:'#'},h('span',{class:'ghost',text:s.slug.toUpperCase()}),h('span',{class:'ab'},h('span',{text:s.slug.slice(0,2).toUpperCase()})),h('div',null,h('b',{text:s.name}),h('small',{text:live?'حسابات':'قريبًا'})));
    sw.appendChild(a);
  });
  // shahn
  var nsh=nums.shahn||[];
  $('#shNote').textContent='كل الشحن رسمي بالآي دي وبضمان فارس. الأسعار والباقات بتتأكد على واتساب قبل الدفع.';
  var tw=$('#topups');
  var desc={ff:'جواهر رسمية على الآي دي مباشرة',pubg:'شدات UC رسمية على الآي دي',ef:'كوينز وحزم رسمية على حسابك'};
  ['ff','pubg','ef'].forEach(function(g){
    var mine=pk.filter(function(p){return p.game===g;});
    var box=h('div',{class:'tp'},h('div',{class:'ti'},h('b',{text:GN[g]}),h('span',{text:desc[g]})));
    if(mine.length){
      mine.forEach(function(p){
        box.appendChild(h('div',{class:'pr'},h('span',{class:'pp'},p.name+' : ',h('b',{text:p.price?p.price+' ج.م':'قريبًا'})),nsh[0]?h('a',{href:FG.waLink(nsh[0],'أريد شحن: '+GN[g]+' - '+p.name),target:'_blank',rel:'noopener',text:'اطلب شحن'}):null));
      });
    }else{
      box.appendChild(h('div',{class:'pr'},h('span',{class:'pp'},'الأسعار والباقات: ',h('b',{text:'قريبًا'})),nsh[0]?h('a',{href:FG.waLink(nsh[0],'أريد شحن: '+GN[g]),target:'_blank',rel:'noopener',text:'اطلب شحن'}):null));
    }
    tw.appendChild(box);
  });
  if(ch.shahn)$('#shCh').appendChild(h('a',{class:'chnbtn',href:ch.shahn,target:'_blank',rel:'noopener',text:'قناة الشحن والإثباتات على واتساب'}));
  // latest ads
  var L=$('#latest');
  if(!ads.length){
    L.appendChild(h('div',{class:'empty'},h('span',{class:'gh',text:'NO ADS YET'}),h('b',{text:'لسه مفيش إعلانات'}),h('p',{text:'القسم ده مستني أول إعلان. ضيف إعلانك وخليه أول حاجة الناس تشوفها.'}),h('a',{href:'post.html'},h('span',{text:'+ ضيف إعلانك'}))));
  }else{
    var nm={};secs.forEach(function(s){nm[s.slug]=s.name;});
    ads.forEach(function(a){
      L.appendChild(FG.card({name:a.poster_name,date:a.created_at,image:a.image_url||null,tag:nm[a.section],title:a.title,price:a.price,showPrice:true,waNum:mm,waText:'مهتم بالإعلان: '+a.title+' (#'+a.id.slice(0,8)+')',detailsHref:'listing.html?id='+a.id}));
    });
  }
  var f=$('#foot');
  f.appendChild(document.createTextNode('المكتب والدعم: '));
  (nums.office||[]).forEach(function(n,i){if(i)f.appendChild(document.createTextNode(' · '));f.appendChild(h('a',{href:FG.waLink(n),text:n}));});
  if(site.footer_number){f.appendChild(h('br'));f.appendChild(h('a',{href:FG.waLink(site.footer_number),text:site.footer_number}));}
 });
});
})();
