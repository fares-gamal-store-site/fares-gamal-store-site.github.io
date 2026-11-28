(function(){var sb=FG.sb;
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
FG.uploadImage=uploadImage;})();
