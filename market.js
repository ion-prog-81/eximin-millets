const productRoute=()=>location.hash.split('?')[0]==='#products';
function productParams(){return new URLSearchParams(location.hash.split('?')[1]||'')}
function marketCrop(){return grains.findIndex(g=>g.id===productParams().get('crop'))}
function marketCategory(){
 const cat=productParams().get('type');
 return productRoute()&&/^[0-5]$/.test(cat)?formats[lang][cat]:''
}
function foodPicture(i){
 return '<span class="foodPic" aria-hidden="true" style="background-position:'+i%3*50+'% '+Math.floor(i/3)*100+'%"></span>'
}
const usesFor=g=>products.filter(p=>p.ids.includes(g.id));
function usePreview(g){
 const categories=[...new Set(usesFor(g).map(p=>p.cat))];
 return '<a class="usePreview" href="#products?crop='+g.id+'">'+categories.slice(0,3).map(i=>formats[lang][i]).join(' · ')+' <span aria-hidden="true">→</span></a>'
}
function cropUses(g){
 const ru=lang==='ru',index=grains.indexOf(g);
 return '<section class="examples"><h2>'+(ru?'Что можно производить':'What you can make')+'</h2>'+
 usesFor(g).map(p=>{
   const [title,form,description]=p[lang];
   return '<details class="example"><summary>'+foodPicture(p.cat)+'<span><b>'+title+'</b><small>'+form+'</small></span></summary>'+
    '<div class="useText"><p>'+description+'</p><button class="useRequest" data-request="'+index+'" data-idea="'+products.indexOf(p)+'" aria-haspopup="dialog">'+t.cta+' →</button></div></details>'
 }).join('')+'<a class="seeAll" href="#compare/uses">'+(ru?'Сравнить культуры по применению':'Compare crops by use')+' →</a></section>'
}
function cropLabel(id){
 const i=grains.findIndex(g=>g.id===id);
 return '<a href="'+link(i)+'">'+heading(grains[i])+'</a>'
}
function productCard(p){
 const [title,form,description]=p[lang];
 return '<article class="product"><div class="smallType">'+foodPicture(p.cat)+'<span>'+form+'</span></div>'+
 '<h2>'+title+'</h2><p class="productText">'+description+'</p>'+
 '<div class="species"><b>'+(lang==='ru'?'Подходящие культуры':'Suggested crops')+'</b>'+p.ids.map(cropLabel).join(' · ')+'</div></article>'
}
function renderMarket(keep=false){
 const ru=lang==='ru',f=productParams(),index=marketCrop(),g=grains[index];
 const list=g?usesFor(g):products;
 const activeType=list.some(p=>String(p.cat)===f.get('type'))?f.get('type'):null;
 const found=list.filter(p=>activeType===null||String(p.cat)===activeType);
 const title=ru?'Применение в продуктах':'Food applications';
 document.title=title+' · '+(ru?'Эксимин':'Eximin');
 const target=keep?document.activeElement?.dataset?.filter:null;
 const lastY=window.scrollY;
 const back=g?'<a href="'+link(index)+'">'+heading(g)+'</a>':'';
 page.innerHTML='<div class="navline"><a href="#meadow">'+t.back+'</a>'+back+'</div><section class="market">'+
 '<h1 tabindex="-1">'+title+'</h1><p class="intro">'+(ru?'Выберите культуру или категорию продукта. Посмотрите, где использовать крупу, хлопья, муку или воздушное зерно.':'Choose a crop or a food category to explore uses for whole grains, flakes, flour and puffed grains.')+'</p>'+
 '<a class="seeAll" href="#compare/uses">'+(ru?'Таблица применения культур':'Compare crops by use')+' →</a><div class="formats">'+formats[lang].map((n,i)=>'<button data-filter="type'+i+'" aria-pressed="'+(String(i)===activeType)+'" '+(list.some(p=>p.cat===i)?'':'disabled')+'>'+foodPicture(i)+'<span>'+n+'</span></button>').join('')+'</div>'+
 '<div class="filters"><select data-filter="crop" aria-label="'+(ru?'Культура':'Crop')+'"><option value="">'+t.all+'</option>'+
 grains.map(c=>'<option value="'+c.id+'" '+(c===g?'selected':'')+'>'+heading(c)+'</option>').join('')+'</select>'+
 '<button data-filter="reset">'+(ru?'Сбросить':'Reset')+'</button><span role="status">'+(ru?'Идей для продукта — ':'Product ideas — ')+found.length+'</span></div>'+
 '<div class="products">'+found.map(productCard).join('')+'</div>'+
 '<div class="sourcing"><div><h2>'+(ru?'Хотите проверить идею на пробной партии?':'Ready to test a small batch?')+'</h2><p>'+(ru?'Запросите у Эксимин образцы зерна и оптовые цены.':'Ask Eximin for grain samples and wholesale prices.')+'</p></div>'+requestButton(index)+'</div></section>';
 page.querySelectorAll('[data-filter]').forEach(control=>{
  const update=()=>{
    const k=control.dataset.filter;
    const params=new URLSearchParams();
    const crop=k==='crop'?grains.find(c=>c.id===control.value):g;
    const type=k.startsWith('type')?(k.slice(4)===activeType?null:k.slice(4)):activeType;
    if(k!=='reset'){
      if(crop)params.set('crop',crop.id);
      if(type!==null&&(!crop||usesFor(crop).some(p=>String(p.cat)===type)))params.set('type',type);
    }
    const hash='#products'+(params.size?'?'+params:'');
    history.replaceState(null,'',hash);
    renderMarket(true);
  };
  if(control.tagName==='SELECT')control.onchange=update;else control.onclick=update;
 });
 if(keep){
   if(target)page.querySelector('[data-filter="'+target+'"]')?.focus({preventScroll:true});
   window.scrollTo(0,lastY)
 }else{window.scrollTo(0,0);page.querySelector('h1').focus({preventScroll:true})}
}
