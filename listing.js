(function(){
var h=FG.h,$=FG.$,sb=FG.sb;
var id=new URLSearchParams(location.search).get('id')||'';
FG.boot('accounts',function(){
 if(!/^[0-9a-f-]{36}$/i.test(id)){$('#ad').appendChild(h('div',{class:'empty2',text:'الإعلان مش موجود.'}));return;}
 return Promise.all([FG.settings(),sb.from('ads').select('*').eq('id',id).maybeSingle(),sb.from('sections').select('slug,name')]).then(function(r){
  var S=r[0],a=r[1].data,secs=r[2].data||[];
  if(!a){$('#ad').appendChild(h('div',{class:'empty2',text:'الإعلان مش موجود أو لسه متراجعش.'}));$('#actionsBox').hidden=true;return;}
  var nm='';secs.forEach(function(s){if(s.slug===a.section)nm=s.name;});
  var mm=((S.numbers||{}).wasata||[]);
  var card=FG.card({name:a.poster_name,date:a.created_at,image:a.image_url||null,tag:nm,title:a.title,text:a.description,price:a.price,showPrice:true,waNum:mm[0],waText:'مهتم بالإعلان: '+a.title+' (#'+a.id.slice(0,8)+')'});
  if(a.status!=='approved')card.querySelector('.bd').insertBefore(h('span',{class:'stt '+a.status,text:a.status==='pending'?'في انتظار المراجعة':'مرفوض'}),card.querySelector('.bd').firstChild);
  $('#ad').appendChild(card);
  $('#mmNums').appendChild(FG.numsRow(mm));
  var f=$('#mmForm');
  if(!FG.me){f.appendChild(h('a',{class:'btn ghost',href:'login.html',text:'سجّل دخول عشان تبلّغ أو تطلب وساطة من الموقع'}));return;}
  var msg=h('div',{class:'msg'});
  var det=h('textarea',{class:'in',maxlength:'1000',placeholder:'تفاصيل طلب الوساطة (السعر المتفق عليه، طريقة التسليم)'});
  var b1=h('button',{class:'btn',type:'button',text:'اطلب وساطة على الإعلان ده',onclick:function(){
    var d=det.value.trim();if(d.length<3){FG.msg(msg,'err','اكتب التفاصيل.');return;}
    b1.disabled=true;
    sb.from('brokerage_requests').insert({ad_id:a.id,details:d}).then(function(x){b1.disabled=false;if(x.error)FG.msg(msg,'err',FG.errText(x.error));else{det.value='';FG.msg(msg,'ok','تم إرسال الطلب. فارس هيتواصل معاك على الواتساب.');}});
  }});
  var rs=h('textarea',{class:'in',maxlength:'500',placeholder:'سبب البلاغ'});
  var b2=h('button',{class:'btn ghost',type:'button',text:'إبلاغ عن الإعلان',onclick:function(){
    var d=rs.value.trim();if(d.length<3){FG.msg(msg,'err','اكتب سبب البلاغ.');return;}
    b2.disabled=true;
    sb.from('reports').insert({ad_id:a.id,target_user:a.user_id,reason:d}).then(function(x){b2.disabled=false;if(x.error)FG.msg(msg,'err',FG.errText(x.error));else{rs.value='';FG.msg(msg,'ok','وصل البلاغ للإدارة. شكرًا.');}});
  }});
  f.appendChild(det);f.appendChild(b1);f.appendChild(h('div',{style:'height:14px'}));f.appendChild(rs);f.appendChild(b2);f.appendChild(msg);
 });
});
})();
