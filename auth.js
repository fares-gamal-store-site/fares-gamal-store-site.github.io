(function(){
var h=FG.h,$=FG.$,sb=FG.sb;
var signup=/signup/.test(location.pathname);
var card=$('#authCard');
function field(label,attrs){var i=h('input',attrs);return [h('div',{class:'fld'},h('label',{text:label}),i),i];}
function accountView(){
  FG.clear(card);
  card.appendChild(h('h2',{text:'حسابي'}));
  card.appendChild(h('div',{class:'wl',text:FG.me.username+' · '+FG.me.email}));
  card.appendChild(h('div',{class:'wl',text:'الدور: '+({owner:'مالك',admin:'أدمن',user:'مستخدم'}[FG.me.role])+(FG.me.banned?' (محظور)':'')}));
  var msg=h('div',{class:'msg'});
  card.appendChild(h('a',{class:'btn',href:'post.html',text:'إضافة إعلان وإعلاناتي'}));
  if(FG.isAdmin())card.appendChild(h('a',{class:'btn ghost',href:'admin.html',text:'لوحة الإدارة'}));
  sb.rpc('my_pending_transfer').then(function(r){
    if(r.data===true){
      card.appendChild(h('div',{class:'warnb',style:'margin-top:14px',text:'في طلب نقل ملكية الموقع لإيميلك. لو وافقت، إنت هتبقى المالك والمالك الحالي هيبقى أدمن.'}));
      card.appendChild(h('button',{class:'btn',type:'button',text:'قبول ملكية الموقع',onclick:function(){
        if(!confirm('تأكيد: تقبل ملكية الموقع؟'))return;
        sb.rpc('accept_ownership').then(function(x){if(x.error)FG.msg(msg,'err',FG.errText(x.error));else{FG.msg(msg,'ok','بقيت المالك.');FG.loadMe().then(accountView);}});
      }}));
    }
  });
  card.appendChild(h('button',{class:'btn ghost',type:'button',text:'تسجيل الخروج',onclick:function(){sb.auth.signOut().then(function(){location.href='index.html';});}}));
  card.appendChild(msg);
}
function loginView(){
  FG.clear(card);
  card.appendChild(h('h2',{text:'تسجيل الدخول'}));
  card.appendChild(h('div',{class:'wl',text:'أهلًا بيك تاني في متجر فارس جمال'}));
  var e=field('الإيميل',{type:'email',autocomplete:'email',maxlength:'120',class:'ltr'}),p=field('كلمة السر',{type:'password',autocomplete:'current-password',maxlength:'72'});
  var msg=h('div',{class:'msg'});
  card.appendChild(e[0]);card.appendChild(p[0]);
  var btn=h('button',{class:'btn',type:'button',text:'دخول',onclick:function(){
    btn.disabled=true;
    sb.auth.signInWithPassword({email:e[1].value.trim(),password:p[1].value}).then(function(r){
      btn.disabled=false;
      if(r.error){FG.msg(msg,'err',FG.errText(r.error));return;}
      FG.loadMe().then(function(){location.href='login.html';});
    });
  }});
  card.appendChild(btn);card.appendChild(msg);
  card.appendChild(h('div',{class:'new'},h('a',{href:'#',text:'نسيت كلمة السر؟',onclick:function(ev){ev.preventDefault();
    var em=e[1].value.trim();if(!em){FG.msg(msg,'err','اكتب الإيميل الأول.');return;}
    sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+'/login.html'}).then(function(r){if(r.error)FG.msg(msg,'err',FG.errText(r.error));else FG.msg(msg,'ok','لو الإيميل مسجل هيوصلك لينك لتغيير كلمة السر.');});
  }})));
  card.appendChild(h('div',{class:'new'},'لسه ماعندكش حساب؟ ',h('a',{href:'signup.html',text:'اعمل حساب جديد'})));
}
function signupView(){
  FG.clear(card);
  card.appendChild(h('h2',{text:'إنشاء حساب'}));
  card.appendChild(h('div',{class:'wl',text:'حساب جديد في متجر فارس جمال'}));
  card.appendChild(h('div',{class:'warnb',text:'احتفظ بكلمة السر. لو ضاعت تقدر تعمل استرجاع من صفحة الدخول بالإيميل.'}));
  var u=field('اسم المستخدم (3 إلى 24 حرف، من غير مسافات)',{type:'text',maxlength:'24',autocomplete:'username'}),
      ph=field('رقم الموبايل',{type:'tel',maxlength:'16',class:'ltr',autocomplete:'tel',placeholder:'01xxxxxxxxx'}),
      e=field('الإيميل',{type:'email',maxlength:'120',class:'ltr',autocomplete:'email'}),
      p=field('كلمة السر (8 حروف على الأقل)',{type:'password',maxlength:'72',autocomplete:'new-password'});
  [u,ph,e,p].forEach(function(x){card.appendChild(x[0]);});
  var msg=h('div',{class:'msg'});
  var btn=h('button',{class:'btn',type:'button',text:'إنشاء الحساب',onclick:function(){
    var un=u[1].value.trim(),phv=ph[1].value.trim(),em=e[1].value.trim(),pw=p[1].value;
    if(!/^[^<>"'&\s\/\\]{3,24}$/.test(un)){FG.msg(msg,'err','اسم المستخدم غير صالح (3 إلى 24 حرف بدون مسافات أو رموز < > " \' & / \\).');return;}
    if(!/^[0-9+]{8,16}$/.test(phv)){FG.msg(msg,'err','رقم الموبايل غير صالح.');return;}
    if(pw.length<8){FG.msg(msg,'err','كلمة السر أقل من 8 حروف.');return;}
    btn.disabled=true;
    sb.auth.signUp({email:em,password:pw,options:{data:{username:un,phone:phv},emailRedirectTo:location.origin+'/login.html'}}).then(function(r){
      btn.disabled=false;
      if(r.error){FG.msg(msg,'err',FG.errText(r.error));return;}
      if(r.data&&r.data.user&&r.data.user.identities&&r.data.user.identities.length===0){FG.msg(msg,'err','الحساب ده مسجل قبل كده بنفس الإيميل. سجّل دخول بدل ما تعمل حساب جديد.');return;}
      if(r.data&&r.data.session){FG.msg(msg,'ok','تم إنشاء الحساب.');FG.loadMe().then(function(){location.href='login.html';});return;}
      FG.msg(msg,'ok','تم إنشاء الحساب. سجّل دخول.');
    });
  }});
  card.appendChild(btn);card.appendChild(msg);
  card.appendChild(h('div',{class:'new'},'عندك حساب؟ ',h('a',{href:'login.html',text:'سجّل دخول'})));
}
function recoveryView(){
  FG.clear(card);
  card.appendChild(h('h2',{text:'كلمة سر جديدة'}));
  var p=field('كلمة السر الجديدة (8 حروف على الأقل)',{type:'password',maxlength:'72',autocomplete:'new-password'});
  card.appendChild(p[0]);
  var msg=h('div',{class:'msg'});
  var btn=h('button',{class:'btn',type:'button',text:'حفظ',onclick:function(){
    if(p[1].value.length<8){FG.msg(msg,'err','كلمة السر أقل من 8 حروف.');return;}
    sb.auth.updateUser({password:p[1].value}).then(function(r){if(r.error)FG.msg(msg,'err',FG.errText(r.error));else{FG.msg(msg,'ok','تم التغيير.');setTimeout(function(){location.href='login.html';},1200);}});
  }});
  card.appendChild(btn);card.appendChild(msg);
}
var recovery=false;
sb.auth.onAuthStateChange(function(ev){if(ev==='PASSWORD_RECOVERY'){recovery=true;recoveryView();}});
FG.boot('login',function(){
  if(recovery)return;
  if(signup)return signupView();
  if(FG.me)return accountView();
  loginView();
});
})();
