(function(){
var h=FG.h,$=FG.$,sb=FG.sb;
function uploadImage(file){
  if(!file)return Promise.resolve(null);
  var okT={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
  if(!okT[file.type])return Promise.reject({message:'نوع الصورة غير مدعوم (jpg / png / webp بس).'});
  if(file.size>2*1024*1024)return Promise.reject({message:'الصورة أكبر من 2 ميجا.'});
  var path=FG.me.id+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,10)+'.'+okT[file.type];
  return sb.storage.from('ad-images').upload(path,file,{contentType:file.type,upsert:false}).then(function(r){
    if(r.error)throw r.error;
    return FG.SB_URL+'/storage/v1/object/public/ad-images/'+path;
  });
}
FG.uploadImage=uploadImage;
FG.boot('accounts',function(){
 var f=$('#postForm');
 if(!FG.me){f.appendChild(h('div',{class:'warnb',text:'لازم تسجّل دخول الأول عشان تضيف إعلان.'}));f.appendChild(h('a',{class:'btn',href:'login.html',text:'تسجيل الدخول'}));$('#mine').appendChild(h('div',{class:'empty2',text:'سجّل دخول لتشوف إعلاناتك.'}));return;}
 if(FG.me.banned){f.appendChild(h('div',{class:'msg err',text:'حسابك محظور.'}));return;}
 return Promise.all([sb.from('sections').select('slug,name').eq('enabled',true).order('sort'),FG.settings()]).then(function(r){
  var sel=h('select',null);(r[0].data||[]).forEach(function(s){sel.appendChild(h('option',{value:s.slug,text:s.name}));});
  var title=h('input',{type:'text',maxlength:'80',placeholder:'مثال: حساب فري فاير ليفل 70'});
  var desc=h('textarea',{maxlength:'1000',placeholder:'وصف الحساب'});
  var price=h('input',{type:'number',min:'0',max:'99999999',step:'1',inputmode:'numeric',placeholder:'السعر بالجنيه (سيبه فاضي لو على الاتفاق)'});
  var img=h('input',{type:'file',accept:'image/jpeg,image/png,image/webp'});
  var msg=h('div',{class:'msg'});
  var btn=h('button',{class:'btn',type:'button',text:'نشر الإعلان',onclick:function(){
    var t=title.value.trim(),d=desc.value.trim();
    if(t.length<3||d.length<5){FG.msg(msg,'err','اكتب عنوان ووصف.');return;}
    btn.disabled=true;FG.msg(msg,'ok','جاري الرفع...');
    uploadImage(img.files[0]).then(function(url){
      return sb.from('ads').insert({section:sel.value,title:t,description:d,price:price.value===''?null:Number(price.value),image_url:url});
    }).then(function(x){
      btn.disabled=false;
      if(x.error){FG.msg(msg,'err',FG.errText(x.error));return;}
      title.value='';desc.value='';price.value='';img.value='';
      FG.msg(msg,'ok','اتبعت للمراجعة. هيظهر في القسم بعد موافقة الإدارة.');loadMine();
    }).catch(function(e){btn.disabled=false;FG.msg(msg,'err',e&&e.message&&/الصورة/.test(e.message)?e.message:FG.errText(e));});
  }});
  [['القسم',sel],['العنوان',title],['الوصف',desc],['السعر',price],['صورة (اختياري، حد أقصى 2 ميجا)',img]].forEach(function(x){f.appendChild(h('div',{class:'fld'},h('label',{text:x[0]}),x[1]));});
  f.appendChild(btn);f.appendChild(msg);
  loadMine();
 });
 function loadMine(){
  sb.from('ads').select('id,title,status,reject_reason,created_at,price').eq('user_id',FG.me.id).order('created_at',{ascending:false}).limit(30).then(function(r){
    var m=FG.clear($('#mine')),L=r.data||[];
    if(!L.length)m.appendChild(h('div',{class:'empty2',text:'لسه مضفتش إعلانات.'}));
    L.forEach(function(a){
      var st={pending:'في انتظار المراجعة',approved:'منشور',rejected:'مرفوض'}[a.status];
      m.appendChild(h('div',{class:'pc'},h('div',{class:'bd'},h('span',{class:'stt '+a.status,text:st}),h('h3',{text:a.title,style:'margin-top:8px'}),a.reject_reason?h('div',{class:'tx',text:'السبب: '+a.reject_reason}):null,
        h('div',{class:'acts'},a.status==='approved'?h('button',{type:'button',text:'فتح',onclick:function(){location.href='listing.html?id='+a.id;}}):null,
          h('button',{type:'button',text:'حذف',onclick:function(){if(!confirm('تحذف الإعلان؟'))return;sb.from('ads').delete().eq('id',a.id).then(loadMine);}})))));
    });
  });
 }
});
})();
