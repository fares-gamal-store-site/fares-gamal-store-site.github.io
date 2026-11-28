(function(){
var h=FG.h,$=FG.$,sb=FG.sb;
var GN={ff:'فري فاير (جواهر)',pubg:'ببجي (شدات UC)',ef:'إي فوتبول (كوينز)'};
var secsCache=[];
function ok(el,t){FG.msg(el,'ok',t);}
function er(el,e){FG.msg(el,'err',FG.errText(e));}
function box(){return h('div',{class:'box'});}
function sec(t,s){return h('h2',{class:'sec'},t+' ',h('small',{text:s}));}
function saveSetting(key,val){return sb.from('site_settings').upsert({key:key,value:val,updated_at:new Date().toISOString()});}
function getSettings(){return sb.from('site_settings').select('key,value').then(function(r){var o={};(r.data||[]).forEach(function(x){o[x.key]=x.value;});return o;});}
function toggle(on,fn){var b=h('button',{class:'sw'+(on?' on':''),type:'button',onclick:function(){var n=!b.classList.contains('on');b.classList.toggle('on',n);fn(n);}});return b;}

var TABS=[['ads','الإعلانات'],['shahn','أسعار الشحن'],['nums','الأرقام والروابط'],['secs','الأقسام'],['reps','البلاغات'],['brk','طلبات الوساطة'],['chan','القناة'],['set','الإعدادات'],['own','الإدارة']];
var VIEWS={};

VIEWS.ads=function(p){
  p.appendChild(sec('قبول الإعلانات','APPROVAL'));
  var q=box();p.appendChild(q);
  var live=box();p.appendChild(sec('الإعلانات المنشورة','LIVE'));p.appendChild(live);
  function load(){
    sb.from('ads').select('*').order('created_at',{ascending:false}).limit(100).then(function(r){
      FG.clear(q);FG.clear(live);
      var L=r.data||[],pend=L.filter(function(a){return a.status==='pending';}),app=L.filter(function(a){return a.status==='approved';});
      if(!pend.length)q.appendChild(h('div',{class:'empty2',text:'مفيش إعلانات مستنية.'}));
      pend.forEach(function(a){
        var reason=h('input',{class:'in',maxlength:'200',placeholder:'سبب الرفض (اختياري)',style:'margin-top:8px'});
        q.appendChild(h('div',{class:'item'},h('div',{class:'t',text:a.title}),h('div',{class:'m',text:'القسم: '+a.section+' · البائع: '+a.poster_name+' · السعر: '+FG.fmtPrice(a.price)}),h('div',{class:'m',text:a.description}),
          a.image_url?h('a',{href:a.image_url,target:'_blank',rel:'noopener',class:'m',text:'عرض الصورة'}):null,reason,
          h('div',{class:'acts2'},h('button',{class:'ok',type:'button',text:'قبول ونشر',onclick:function(){sb.from('ads').update({status:'approved',reject_reason:null}).eq('id',a.id).then(load);}}),
            h('button',{type:'button',text:'رفض',onclick:function(){sb.from('ads').update({status:'rejected',reject_reason:reason.value.trim()||null}).eq('id',a.id).then(load);}}))));
      });
      if(!app.length)live.appendChild(h('div',{class:'empty2',text:'مفيش إعلانات منشورة.'}));
      app.forEach(function(a){live.appendChild(h('div',{class:'item'},h('div',{class:'t',text:a.title}),h('div',{class:'m',text:a.poster_name+' · '+a.section}),h('div',{class:'acts2'},h('button',{type:'button',text:'حذف',onclick:function(){if(confirm('حذف الإعلان؟'))sb.from('ads').delete().eq('id',a.id).then(load);}}))));});
    });
  }
  load();
};

VIEWS.shahn=function(p){
  p.appendChild(sec('أسعار وباقات الشحن','TOP-UP'));
  var b=box();p.appendChild(b);
  p.appendChild(h('p',{class:'hint',text:'السعر الفاضي بيظهر "قريبًا" في الموقع. كل تعديل بيتحفظ بزر حفظ جنب الباقة.'}));
  function load(){
    sb.from('packages').select('*').order('sort').then(function(r){
      FG.clear(b);var L=r.data||[];
      ['ff','pubg','ef'].forEach(function(g){
        b.appendChild(h('div',{class:'gt',text:GN[g]}));
        L.filter(function(x){return x.game===g;}).forEach(function(x){
          var n=h('input',{class:'in',value:x.name,maxlength:'60'}),pr=h('input',{class:'in',value:x.price||'',maxlength:'20',placeholder:'قريبًا',style:'max-width:90px'});
          b.appendChild(h('div',{class:'row2'},n,pr,h('button',{class:'rm',type:'button',text:'حفظ',onclick:function(){sb.from('packages').update({name:n.value.trim(),price:pr.value.trim()||null}).eq('id',x.id).then(function(z){if(z.error)alert(FG.errText(z.error));});}}),
            h('button',{class:'rm',type:'button',text:'حذف',onclick:function(){sb.from('packages').delete().eq('id',x.id).then(load);}})));
        });
        var nn=h('input',{class:'in',maxlength:'60',placeholder:'اسم باقة جديدة'}),np=h('input',{class:'in',maxlength:'20',placeholder:'السعر',style:'max-width:90px'});
        b.appendChild(h('div',{class:'row2'},nn,np,h('button',{class:'rm',type:'button',text:'+ إضافة',onclick:function(){if(!nn.value.trim())return;sb.from('packages').insert({game:g,name:nn.value.trim(),price:np.value.trim()||null,sort:Date.now()%100000000}).then(load);}})));
      });
    });
  }
  load();
};

VIEWS.nums=function(p){
  p.appendChild(sec('أرقام الموقع','NUMBERS'));
  var b=box();p.appendChild(b);
  p.appendChild(sec('الجروبات والقنوات','LINKS'));
  var lb=box();p.appendChild(lb);
  var msg=h('div',{class:'msg',style:'margin:12px 16px'});
  getSettings().then(function(S){
    var nums=JSON.parse(JSON.stringify(S.numbers||{wasata:[],shahn:[],office:[]})),groups=JSON.parse(JSON.stringify(S.groups||{ff:[],pubg:[],ef:[]})),chs=JSON.parse(JSON.stringify(S.channels||{}));
    var inputs={nums:{},groups:{},chs:{}};
    function listGroup(root,store,key,title,ph,cls){
      root.appendChild(h('div',{class:'gt',text:title}));
      var holder=h('div');root.appendChild(holder);
      store[key]=[];
      function addRow(v){var i=h('input',{class:'in '+cls,value:v||'',placeholder:ph,maxlength:'300'});store[key].push(i);var row=h('div',{class:'row2'},i,h('button',{class:'rm',type:'button',text:'حذف',onclick:function(){store[key]=store[key].filter(function(x){return x!==i;});row.remove();}}));holder.appendChild(row);}
      (key in (store.__src||{})?store.__src[key]:[]).forEach(addRow);
      root.appendChild(h('button',{class:'btn ghost',type:'button',style:'padding:8px',text:'+ إضافة',onclick:function(){addRow('');}}));
    }
    inputs.nums.__src=nums;inputs.groups.__src=groups;
    [['wasata','وساطة'],['shahn','شحن'],['office','المكتب والدعم']].forEach(function(x){listGroup(b,inputs.nums,x[0],x[1],'رقم واتساب','ltr');});
    [['ff','جروبات فري فاير'],['pubg','جروبات ببجي'],['ef','جروبات إي فوتبول']].forEach(function(x){listGroup(lb,inputs.groups,x[0],x[1],'https://chat.whatsapp.com/...','ltr');});
    lb.appendChild(h('div',{class:'gt',text:'قنوات الواتساب'}));
    [['shahn','قناة الشحن والإثباتات'],['ff','قناة فري فاير'],['pubg','قناة ببجي'],['ef','قناة بيس'],['private','قناة الحسابات الخاصة']].forEach(function(x){
      var i=h('input',{class:'in ltr',value:chs[x[0]]||'',maxlength:'300',placeholder:'https://whatsapp.com/channel/...'});inputs.chs[x[0]]=i;
      lb.appendChild(h('div',{class:'fld',style:'margin-top:8px'},h('label',{text:x[1]}),i));
    });
    p.appendChild(h('div',{style:'padding:0 16px'},h('button',{class:'btn',type:'button',text:'حفظ الأرقام والروابط',onclick:function(){
      var N={},G={},C={},bad=null;
      for(var k in inputs.nums){if(k==='__src')continue;N[k]=inputs.nums[k].map(function(i){return i.value.trim();}).filter(Boolean);N[k].forEach(function(v){if(!/^[0-9+]{8,16}$/.test(v))bad='رقم غير صالح: '+v;});}
      for(var g in inputs.groups){if(g==='__src')continue;G[g]=inputs.groups[g].map(function(i){return i.value.trim();}).filter(Boolean);G[g].forEach(function(v){if(!/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+(\?[^\s]*)?$/.test(v))bad='لينك جروب غير صالح: '+v;});}
      for(var c in inputs.chs){var v=inputs.chs[c].value.trim();if(v){if(!/^https:\/\/whatsapp\.com\/channel\/[A-Za-z0-9]+$/.test(v))bad='لينك قناة غير صالح: '+v;C[c]=v;}}
      if(bad){FG.msg(msg,'err',bad);return;}
      Promise.all([saveSetting('numbers',N),saveSetting('groups',G),saveSetting('channels',C)]).then(function(r){var e=r.filter(function(x){return x.error;})[0];if(e)er(msg,e.error);else ok(msg,'تم الحفظ. الموقع اتحدّث.');});
    }}),msg));
  });
};

VIEWS.secs=function(p){
  p.appendChild(sec('الأقسام','SECTIONS'));
  var b=box();p.appendChild(b);
  var nb=box();p.appendChild(nb);
  function load(){
    sb.from('sections').select('*').order('sort').then(function(r){
      FG.clear(b);
      (r.data||[]).forEach(function(s){
        var n=h('input',{class:'in',value:s.name,maxlength:'40'});
        b.appendChild(h('div',{class:'tg'},n,h('button',{class:'rm',type:'button',text:'حفظ الاسم',onclick:function(){sb.from('sections').update({name:n.value.trim()}).eq('slug',s.slug).then(load);}}),toggle(s.enabled,function(v){sb.from('sections').update({enabled:v}).eq('slug',s.slug);})));
      });
    });
  }
  load();
  var slug=h('input',{class:'in ltr',maxlength:'20',placeholder:'رمز القسم بالإنجليزي (مثال: tiktok)'}),nm=h('input',{class:'in',maxlength:'40',placeholder:'اسم القسم',style:'margin-top:8px'});
  nb.appendChild(h('span',{class:'lb',text:'إضافة قسم جديد'}));nb.appendChild(slug);nb.appendChild(nm);
  nb.appendChild(h('button',{class:'btn',type:'button',text:'إضافة قسم',onclick:function(){
    if(!/^[a-z0-9_-]{2,20}$/.test(slug.value.trim())||!nm.value.trim())return alert('الرمز لازم إنجليزي (حروف صغيرة وأرقام) والاسم مطلوب.');
    sb.from('sections').insert({slug:slug.value.trim(),name:nm.value.trim(),sort:Date.now()%100000}).then(function(x){if(x.error)alert(FG.errText(x.error));else{slug.value='';nm.value='';load();}});
  }}));
};

VIEWS.reps=function(p){
  p.appendChild(sec('البلاغات والحظر','REPORTS'));
  var b=box();p.appendChild(b);p.appendChild(sec('المحظورين','BANNED'));var bb=box();p.appendChild(bb);
  function load(){
    Promise.all([sb.from('reports').select('*').eq('status','open').order('created_at',{ascending:false}).limit(50),sb.from('profiles').select('id,username,email,role').eq('banned',true)]).then(function(r){
      FG.clear(b);FG.clear(bb);
      var L=r[0].data||[];
      if(!L.length)b.appendChild(h('div',{class:'empty2',text:'مفيش بلاغات مفتوحة.'}));
      L.forEach(function(x){
        b.appendChild(h('div',{class:'item'},h('div',{class:'t',text:'بلاغ: '+x.reason}),h('div',{class:'m',text:FG.fmtDate(x.created_at)+(x.ad_id?' · على إعلان '+x.ad_id.slice(0,8):'')}),
          h('div',{class:'acts2'},
            x.target_user?h('button',{class:'ok',type:'button',text:'حظر صاحب الإعلان',onclick:function(){if(!confirm('تحظر المستخدم؟'))return;sb.rpc('admin_set_ban',{target:x.target_user,flag:true}).then(function(z){if(z.error)alert(FG.errText(z.error));else sb.from('reports').update({status:'banned'}).eq('id',x.id).then(load);});}}):null,
            h('button',{type:'button',text:'تجاهل',onclick:function(){sb.from('reports').update({status:'ignored'}).eq('id',x.id).then(load);}}))));
      });
      var B=r[1].data||[];
      if(!B.length)bb.appendChild(h('div',{class:'empty2',text:'لسه مفيش محظورين.'}));
      B.forEach(function(u){bb.appendChild(h('div',{class:'item'},h('div',{class:'t',text:u.username}),h('div',{class:'m ltr',text:u.email}),h('div',{class:'acts2'},h('button',{type:'button',text:'فك الحظر',onclick:function(){sb.rpc('admin_set_ban',{target:u.id,flag:false}).then(load);}}))));});
    });
  }
  load();
};

VIEWS.brk=function(p){
  p.appendChild(sec('طلبات الوساطة','BROKERAGE'));
  var b=box();p.appendChild(b);
  function load(){
    sb.from('brokerage_requests').select('*').order('created_at',{ascending:false}).limit(50).then(function(r){
      FG.clear(b);var L=r.data||[];
      if(!L.length)b.appendChild(h('div',{class:'empty2',text:'مفيش طلبات.'}));
      L.forEach(function(x){
        b.appendChild(h('div',{class:'item'},h('div',{class:'t',text:x.details}),h('div',{class:'m',text:FG.fmtDate(x.created_at)+(x.ad_id?' · إعلان '+x.ad_id.slice(0,8):'')+' · الحالة: '+({new:'جديد',taken:'اتستلم',rejected:'مرفوض'}[x.status])}),
          x.status==='new'?h('div',{class:'acts2'},h('button',{class:'ok',type:'button',text:'استلام',onclick:function(){sb.from('brokerage_requests').update({status:'taken'}).eq('id',x.id).then(load);}}),h('button',{type:'button',text:'رفض',onclick:function(){sb.from('brokerage_requests').update({status:'rejected'}).eq('id',x.id).then(load);}})):null));
      });
    });
  }
  load();
};

VIEWS.chan=function(p){
  p.appendChild(sec('القناة','CHANNEL'));
  var c=box();p.appendChild(c);
  var body=h('textarea',{class:'in',maxlength:'2000',placeholder:'اكتب المنشور...',style:'min-height:110px'}),img=h('input',{type:'file',accept:'image/jpeg,image/png,image/webp',style:'margin-top:8px'}),msg=h('div',{class:'msg'});
  c.appendChild(body);c.appendChild(img);
  var btn=h('button',{class:'btn',type:'button',text:'نشر في القناة',onclick:function(){
    var t=body.value.trim();if(!t)return FG.msg(msg,'err','اكتب نص المنشور.');
    btn.disabled=true;
    FG.uploadImage(img.files[0]).then(function(url){return sb.from('posts').insert({body:t,image_url:url});}).then(function(x){btn.disabled=false;if(x.error)er(msg,x.error);else{body.value='';img.value='';ok(msg,'اتنشر.');load();}}).catch(function(e){btn.disabled=false;FG.msg(msg,'err',e&&e.message?e.message:'مشكلة في الرفع.');});
  }});
  c.appendChild(btn);c.appendChild(msg);
  var l=box();p.appendChild(sec('المنشورات','POSTS'));p.appendChild(l);
  function load(){sb.from('posts').select('*').order('created_at',{ascending:false}).limit(30).then(function(r){FG.clear(l);var L=r.data||[];if(!L.length)l.appendChild(h('div',{class:'empty2',text:'مفيش منشورات.'}));L.forEach(function(x){l.appendChild(h('div',{class:'item'},h('div',{class:'t',text:x.body.slice(0,120)}),h('div',{class:'m',text:FG.fmtDate(x.created_at)}),h('div',{class:'acts2'},h('button',{type:'button',text:'حذف',onclick:function(){if(confirm('حذف المنشور؟'))sb.from('posts').delete().eq('id',x.id).then(load);}}))));});});}
  load();
};

VIEWS.set=function(p){
  p.appendChild(sec('إعدادات الموقع','SETTINGS'));
  var b=box();p.appendChild(b);
  getSettings().then(function(S){
    var site=S.site||{};
    var nm=h('input',{class:'in',value:site.name||'',maxlength:'60'}),cm=h('input',{class:'in',value:site.commission===null||site.commission===undefined?'':site.commission,inputmode:'numeric',maxlength:'5',placeholder:'لسه متحددتش'}),sc=h('input',{class:'in',value:site.scam||'',maxlength:'300'}),fn=h('input',{class:'in ltr',value:site.footer_number||'',maxlength:'16'});
    var req=site.require_approval!==false,mt=!!site.maintenance;
    b.appendChild(h('span',{class:'lb',text:'اسم الموقع'}));b.appendChild(nm);
    b.appendChild(h('span',{class:'lb',text:'نسبة الوساطة %'}));b.appendChild(cm);
    b.appendChild(h('span',{class:'lb',text:'نص تحذير النصب'}));b.appendChild(sc);
    b.appendChild(h('span',{class:'lb',text:'رقم الفوتر (اختياري)'}));b.appendChild(fn);
    b.appendChild(h('div',{class:'tg',style:'margin-top:8px'},h('span',{text:'مراجعة الإعلانات قبل النشر (الإعلانات بتتراجع دايمًا حاليًا)'}),toggle(req,function(v){req=v;})));
    var msg=h('div',{class:'msg'});
    b.appendChild(h('button',{class:'btn',type:'button',text:'حفظ الإعدادات',onclick:function(){
      var c=cm.value.trim();if(c!==''&&!/^\d{1,3}(\.\d)?$/.test(c))return FG.msg(msg,'err','النسبة غير صالحة.');
      saveSetting('site',{name:nm.value.trim(),commission:c===''?null:Number(c),scam:sc.value.trim(),require_approval:req,maintenance:mt,footer_number:fn.value.trim()}).then(function(x){if(x.error)er(msg,x.error);else ok(msg,'تم الحفظ.');});
    }}));
    b.appendChild(msg);
  });
};

VIEWS.own=function(p){
  if(!FG.isOwner()){p.appendChild(h('div',{class:'empty2'},h('b',{text:'للمالك بس'}),'إدارة الأدمنز ونقل الملكية متاحين للمالك فقط.'));return;}
  p.appendChild(sec('الملكية','OWNERSHIP'));
  var o=box();p.appendChild(o);
  o.appendChild(h('span',{class:'lb',text:'المالك الحالي'}));o.appendChild(h('div',{class:'in ltr',text:FG.me.email}));
  var tm=h('input',{class:'in ltr',type:'email',maxlength:'120',placeholder:'إيميل المالك الجديد',style:'margin-top:12px'}),tmsg=h('div',{class:'msg'});
  o.appendChild(tm);
  o.appendChild(h('div',{class:'warnb',style:'margin-top:10px',text:'نقل الملكية: الإيميل الجديد لازم يسجّل بنفس الإيميل ويأكده ويقبل النقل من صفحة حسابه. وقتها هو المالك وإنت بتبقى أدمن. الطلب بيفضل صالح 7 أيام.'}));
  o.appendChild(h('button',{class:'btn ghost',type:'button',text:'إرسال طلب نقل الملكية',onclick:function(){
    if(!tm.value.trim())return;if(!confirm('تأكيد طلب نقل الملكية لـ '+tm.value.trim()+'؟'))return;
    sb.rpc('owner_request_transfer',{new_email:tm.value.trim()}).then(function(x){if(x.error)er(tmsg,x.error);else{ok(tmsg,'الطلب اتسجّل. خلّي الشخص ده يسجّل ويقبل من صفحة حسابه.');loadT();}});
  }}));
  o.appendChild(tmsg);
  var tinfo=h('div',{class:'m',style:'color:var(--mut);font-size:11.5px;margin-top:10px'});o.appendChild(tinfo);
  function loadT(){sb.from('ownership_transfers').select('*').eq('status','pending').order('created_at',{ascending:false}).limit(1).then(function(r){var t=(r.data||[])[0];FG.clear(tinfo);if(t){tinfo.appendChild(document.createTextNode('طلب معلّق إلى: '+t.to_email+' '));tinfo.appendChild(h('a',{href:'#',text:'إلغاء',onclick:function(e){e.preventDefault();sb.rpc('owner_cancel_transfer').then(loadT);}}));}});}
  loadT();
  p.appendChild(sec('الأدمنز','ADMINS'));
  var a=box();p.appendChild(a);
  var am=h('input',{class:'in ltr',type:'email',maxlength:'120',placeholder:'إيميل الأدمن الجديد'}),amsg=h('div',{class:'msg'});
  var list=h('div');a.appendChild(list);
  a.appendChild(h('span',{class:'lb',text:'إضافة أدمن (المالك بس)'}));a.appendChild(am);
  a.appendChild(h('button',{class:'btn',type:'button',text:'إضافة أدمن',onclick:function(){
    if(!am.value.trim())return;
    sb.rpc('owner_add_admin',{admin_email:am.value.trim()}).then(function(x){if(x.error)er(amsg,x.error);else{ok(amsg,x.data==='promoted'?'اتحوّل لأدمن.':'اتسجّلت دعوة. أول ما يسجّل ويأكد الإيميل هيبقى أدمن.');am.value='';loadA();}});
  }}));
  a.appendChild(amsg);
  function loadA(){
    Promise.all([sb.from('profiles').select('id,username,email,role').in('role',['admin','owner']),sb.from('admin_invites').select('email')]).then(function(r){
      FG.clear(list);
      (r[0].data||[]).forEach(function(u){list.appendChild(h('div',{class:'item'},h('div',{class:'t',text:u.username+(u.role==='owner'?' (مالك)':'')}),h('div',{class:'m ltr',text:u.email}),u.role==='admin'?h('div',{class:'acts2'},h('button',{type:'button',text:'إزالة',onclick:function(){if(confirm('إزالة الأدمن؟'))sb.rpc('owner_remove_admin',{target:u.id}).then(loadA);}})):null));});
      (r[1].data||[]).forEach(function(i){list.appendChild(h('div',{class:'item'},h('div',{class:'t',text:'دعوة معلّقة'}),h('div',{class:'m ltr',text:i.email}),h('div',{class:'acts2'},h('button',{type:'button',text:'إلغاء الدعوة',onclick:function(){sb.rpc('owner_cancel_invite',{inv_email:i.email}).then(loadA);}}))));});
    });
  }
  loadA();
};

FG.boot('login',function(){
  var gate=$('#gate');
  if(!FG.me){gate.appendChild(h('div',{class:'card'},h('h2',{text:'لوحة الإدارة'}),h('div',{class:'wl',text:'سجّل دخول بحساب أدمن.'}),h('a',{class:'btn',href:'login.html',text:'تسجيل الدخول'})));return;}
  if(!FG.isAdmin()){gate.appendChild(h('div',{class:'card'},h('h2',{text:'غير مسموح'}),h('div',{class:'wl',text:'الحساب ده مش أدمن.'})));return;}
  $('#panel').hidden=false;
  var tabs=$('#tabs'),pane=$('#pane'),cur=null;
  function show(k){
    cur=k;
    Array.prototype.forEach.call(tabs.children,function(b){b.classList.toggle('on',b.getAttribute('data-k')===k);});
    FG.clear(pane);VIEWS[k](pane);window.scrollTo(0,0);
  }
  TABS.forEach(function(t){tabs.appendChild(h('button',{type:'button','data-k':t[0],text:t[1],onclick:function(){show(t[0]);}}));});
  show('ads');
});
})();
