(function(){
var h=FG.h,$=FG.$,sb=FG.sb;
FG.boot('channel',function(){
 return sb.from('posts').select('*').order('created_at',{ascending:false}).limit(50).then(function(r){
  var f=$('#feed'),L=r.data||[];
  if(!L.length)f.appendChild(h('div',{class:'empty2'},h('b',{text:'لسه مفيش منشورات'}),'أول ما فارس ينشر حاجة هتظهر هنا.'));
  L.forEach(function(p){f.appendChild(FG.card({name:'فارس جمال',badge:'الإدارة',date:p.created_at,image:p.image_url||undefined,text:p.body}));});
 });
});
})();
