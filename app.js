const $ = s=>document.querySelector(s);
const el = (s,html)=>{const a=document.createElement(s);a.innerHTML=html;return a};
const home=$('#home'),page=$('#page'),card=$('#card'),library=$('#library'),world=$('#world'),land=$('#landscape');
const strings={
 ru:{compare:'Сравнить',products:'Применение',hero:'Суперфуды будущего',line:'из прошлого',strap:'Просо, сорго и киноа оптом из Индии',all:'Все культуры',cta:'Запросить образцы',sample:'Фото зерна',sound:'Звуки луга',hint:'Наведите курсор на растение',touch:'Коснитесь растения',swipe:'Листайте луг и касайтесь растений',more:'Узнать подробнее',back:'Вернуться на луг',next:'Далее',close:'Закрыть',look:'Как узнать',eat:'На кухне',story:'История',note:'На 100 г сухого зерна, ориентировочно',source:'По данным поставщика. Значения зависят от сорта и обработки.',n:['Белок','Клетчатка','Железо','Кальций'],g:'г',mg:'мг',hide:'Скрыть подписи и метки',show:'Показать подписи и метки',full:'На весь экран',exit:'Выйти из полноэкранного режима',error:'Звук недоступен'},
 en:{compare:'Compare',products:'Uses',hero:'Future superfoods',line:'with ancient roots',strap:'Millets, sorghum and quinoa from India in bulk',all:'All crops',cta:'Request samples',sample:'Grain photo',sound:'Meadow sounds',hint:'Hover over a plant',touch:'Tap a plant',swipe:'Swipe the meadow and tap a plant',more:'Learn more',back:'Back to meadow',next:'Next',close:'Close',look:'In the field',eat:'In the kitchen',story:'History',note:'Approximate values per 100 g of dry grain',source:'Based on supplier data. Values vary by variety and processing.',n:['Protein','Fibre','Iron','Calcium'],g:'g',mg:'mg',hide:'Hide labels and markers',show:'Show labels and markers',full:'Full screen',exit:'Exit full screen',error:'Sound unavailable'}
};
let lang='ru';
try{lang=localStorage.getItem('millets.language')==='en'?'en':'ru'}catch{}
let t=strings[lang],active=-1,current=-1,pinned=false,hideTimer,quiet=false,hoverTimer;
const coarse=matchMedia('(hover:none), (pointer:coarse)');
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const closeButton=()=>'<button class="close button" aria-label="'+t.close+'">'+icon('cross')+'</button>';
const heading=g=>lang==='ru'?g.ru[0].split(' · ')[0]:g.name;
const alias=g=>lang==='ru'?[g.name,g.ru[0].split(' · ')[1]].filter(Boolean).join(' · '):g.en[0];
const picture=i=>{
 const id=grains[i].id;
 return '<img class="plant" alt="" src="'+previews[id]+'">'
};
const warmed=new Map();
function prepare(g){
 if(!warmed.has(g.id)){
   const img=new Image();img.decoding='async';img.src='assets/plants/'+g.id+'.webp';
   warmed.set(g.id,img);
 }
 return warmed.get(g.id)
}
function requestButton(i){return '<button class="button cta" aria-haspopup="dialog" data-request="'+i+'">'+t.cta+'</button>'}

const link=i=>'#grain/'+grains[i].id;
const val=(g,k)=>g.nut[k].toLocaleString(lang)+'&nbsp;'+(k>1?t.mg:t.g);
const spots=grains.map((g,i)=>{
 const b=el('button','<span class="dot"></span>'),[x,y,w,h]=g.pos;
 b.className='spot';b.style.cssText='left:'+x/16.72+'%;top:'+y/9.41+'%;width:'+w/16.72+'%;height:'+h/9.41+'%;--delay:-'+i*.73+'s';
 b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','card');
 b.onpointermove=e=>{
   if(e.pointerType!=='mouse'||pinned||dragging||coarse.matches)return;
   clearTimeout(hideTimer);
   if(active===i||hoverTimer)return;
   hoverTimer=setTimeout(()=>{hoverTimer=0;if(!pinned&&!dragging&&b.matches(':hover'))show(i)},active<0?90:160)
 };
 b.onpointerleave=deferHide;
 b.onclick=()=>{if(pinned&&active===i)hide();else{show(i);pinned=true}};
 b.onfocus=()=>{if(b.matches(':focus-visible')){hide();reveal(i);show(i)}};
 b.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey&&active===i){e.preventDefault();$('.more').focus()}};
 $('#targets').append(b);return b
});
function clearHover(){clearTimeout(hoverTimer);hoverTimer=0;clearTimeout(hideTimer)}
function deferHide(){clearHover();if(!pinned)hideTimer=setTimeout(hide,490)}
function hide(){
 clearHover();
 if(active>=0)spots[active].setAttribute('aria-expanded','false');
 active=-1;pinned=false;card.hidden=true
}
function dismiss(){const last=active;hide();if(last>=0&&document.activeElement!==spots[last]){spots[last].focus({preventScroll:true});hide()}}
function show(i){
 if(quiet||current!==-1)return;
 clearTimeout(hideTimer);
 if(i===active)return;
 hide();active=i;prepare(grains[i]);
 const g=grains[i],copy=g[lang];
 spots[i].setAttribute('aria-expanded','true');
 const facts={finger:[3,1],barnyard:[2,1],little:[1,2],pearl:[0,2],browntop:[1,0]}[g.id]||[0,1];
 card.innerHTML=closeButton()+'<h2>'+heading(g)+'</h2><p class="sub">'+alias(g)+'</p><p class="summary">'+copy[1]+'</p>'+usePreview(g)+'<div class="mini">'+facts.map(k=>'<span>'+t.n[k]+' '+val(g,k)+'</span>').join('')+'</div><p class="note">'+t.note+'</p><a class="button more" href="'+link(i)+'">'+t.more+'</a>'+requestButton(i);
 card.setAttribute('aria-label',g.name);card.hidden=false;card.scrollTop=0;card.querySelector('.close').onclick=dismiss;
 moveCard();
}
function moveCard(){
 if(active<0)return;
 const r=spots[active].getBoundingClientRect(), w=card.offsetWidth,h=card.offsetHeight,x=r.x+r.width/2,y=r.y+r.height/2;
 let left=x+ (x<innerWidth/2?38:-w-38),top=y-h*.5;
 if(innerWidth<740){left=(innerWidth-w)*.5;top=y>innerHeight*.54?y-h-30:y+30}
 left=Math.max(14,Math.min(innerWidth-w-14,left));top=Math.max(14,Math.min(innerHeight-h-14,top));
 card.style.left=left+'px';card.style.top=top+'px';
}
card.onpointerenter=clearHover;
card.onpointerleave=deferHide;
card.onfocusin=()=>clearTimeout(hideTimer);
card.onkeydown=e=>{if(e.key==='Tab'&&e.target.matches('[data-request]')&&!e.shiftKey){
 e.preventDefault();const n=spots[active+1]||$('.audio');hide();n.focus()
}};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#card,.spot'))hide()});
document.addEventListener('focusin',e=>{if(!e.target.closest('#card,.spot'))hide()});
function reveal(i){land.scrollLeft=grains[i].pos[0]/1672*world.clientWidth-land.clientWidth*.5}
function ui(){
 document.documentElement.lang=lang;
 const logo=$('.brand img');logo.src='assets/eximin-'+lang+'.svg';logo.alt=lang==='ru'?'Эксимин':'Eximin';
 label($('.catalog'),t.all);label($('.audio'),t.sound);
 document.querySelectorAll('[data-t]').forEach(n=>n.textContent=t[n.dataset.t]);
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
 spots.forEach((s,i)=>s.setAttribute('aria-label',heading(grains[i])+' · '+alias(grains[i])));
 label($('#hide'),quiet?t.show:t.hide);
 label($('#full'),document.fullscreenElement?t.exit:t.full);
 $('.hint span').textContent=land.scrollWidth>innerWidth+5?(coarse.matches?t.swipe:lang==='ru'?'Прокрутите луг и выберите растение':'Scroll the meadow and select a plant'):coarse.matches?t.touch:t.hint;
}
function label(b,s){b.title=s;b.setAttribute('aria-label',s)}
function render(){
 hide();if(library.open)library.close();const last=current,wasMarket=!!$('.market');
 current=grains.findIndex((g,i)=>link(i)===location.hash);
 const reading=current>=0||productRoute()||comparisonRoute();
 if(reading)sound.pause();
 home.hidden=reading;page.hidden=!reading;document.body.classList.toggle('reading',reading);
 ui();
 const uses=$('.applications');
 uses.href=current>=0?'#products?crop='+grains[current].id:'#products';
 if(productRoute())uses.setAttribute('aria-current','page');else uses.removeAttribute('aria-current');
 const comparison=$('.compareNav');
 if(comparisonRoute()){comparison.setAttribute('aria-current','page');renderComparison();return}
 comparison.removeAttribute('aria-current');
 if(productRoute()){renderMarket();return}
 document.title=(reading?heading(grains[current]):t.hero+' '+t.line)+' · '+(lang==='ru'?'Эксимин':'Eximin');
 if(reading){
  const i=current,n=(i+1)%grains.length,g=grains[i],copy=g[lang];
  page.innerHTML='<div class="navline"><a href="#meadow">'+t.back+'</a><a href="'+link(n)+'">'+t.next+' · '+heading(grains[n])+'</a></div>'+
  '<article class="detail">'+picture(i)+'<div><p class="latin">'+g.latin+'</p><h1 tabindex="-1">'+heading(g)+'</h1><p class="sub">'+alias(g)+'</p>'+
  '<p>'+copy[1]+'</p><div class="productTools"><button class="grainPhoto" aria-haspopup="dialog"><img alt="" src="assets/grain/'+g.id+'.webp">'+t.sample+'</button>'+requestButton(i)+'</div>'+cropUses(g)+'<div class="nutrition">'+g.nut.map((_,k)=>'<div><strong>'+val(g,k)+'</strong><span>'+t.n[k]+'</span></div>').join('')+'</div><p class="note">'+t.note+'. '+t.source+'</p><a class="seeAll" href="#compare">'+(lang==='ru'?'Сравнить состав всех культур':'Compare all nutrient profiles')+' →</a>'+
  [t.look,t.eat,t.story].map((s,k)=>'<h2>'+s+'</h2><p>'+copy[k+2]+'</p>').join('')+'</div></article>';
  const art=page.querySelector('.plant'),big=prepare(g);
  big.decode().then(()=>{art.src=big.src}).catch(()=>{});
  page.querySelector('.grainPhoto').onclick=()=>openPhoto(i);
  page.querySelector('h1').focus({preventScroll:true});
  window.scrollTo(0,0)
 }else{if(last!==current)reveal(last);else if(wasMarket)reveal(5);page.replaceChildren();window.scrollTo(0,0)}
}
window.addEventListener('hashchange',render);
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
 lang=b.dataset.lang;t=strings[lang];try{localStorage.setItem('millets.language',lang)}catch{}render()
});
$('.catalog').onclick=()=>{
 hide();library.innerHTML=closeButton()+'<h2 id="libtitle">'+t.all+'</h2><div class="library">'+grains.map((g,i)=>'<a href="'+link(i)+'">'+picture(i)+'<span><b>'+heading(g)+'</b><small>'+alias(g)+'</small></span></a>').join('')+'</div>';
 library.showModal();library.scrollTop=0
};
library.onclick=e=>{if(e.target.closest('a'))library.close()};
function toggleQuiet(){
 quiet=!quiet;hide();document.body.classList.toggle('quiet',quiet);$('#targets').inert=quiet;
 $('#hide').setAttribute('aria-pressed',quiet);ui()
}
$('#hide').onclick=toggleQuiet;
document.addEventListener('keydown',e=>{if(!e.defaultPrevented&&e.key==='Escape'&&!library.open&&!$('#request').open&&!$('#viewer').open){if(active>=0)dismiss();else if(quiet)toggleQuiet();else if((current>=0||productRoute()||comparisonRoute())&&!document.fullscreenElement)location.hash='meadow'}});
$('#full').hidden=!document.fullscreenEnabled;
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#full').hidden=true}};
document.onfullscreenchange=()=>{$('#full').innerHTML=icon(document.fullscreenElement?'shrink':'expand');ui()};
const sound=$('#ambience'),audioButton=$('.audio');
sound.volume=.46;
audioButton.onclick=async()=>{
 if(!sound.paused){sound.pause();return}
 try{await sound.play()}catch{audioButton.querySelector('span').textContent=t.error}
};
sound.onplay=sound.onpause=()=>{audioButton.setAttribute('aria-pressed',!sound.paused)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)sound.pause()});
land.onscroll=()=>{if(active>=0){if(coarse.matches)hide();else moveCard()}};
land.addEventListener('wheel',e=>{if(land.scrollWidth>innerWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.ctrlKey)land.scrollLeft+=e.deltaY},{passive:true});
let dragging=false,start=0,from=0;
land.onpointerdown=e=>{if(e.pointerType==='mouse'&&land.clientWidth<world.clientWidth){start=e.clientX;from=land.scrollLeft;dragging=true}};
window.addEventListener('pointermove',e=>{if(dragging&&Math.abs(e.clientX-start)>6){land.setPointerCapture(e.pointerId);land.scrollLeft=from+start-e.clientX;hide()}});
window.addEventListener('pointerup',()=>dragging=false);
window.addEventListener('resize',()=>{if(current<0&&!productRoute()&&!comparisonRoute()){hide();reveal(5);ui()}});
render();if(current<0&&!productRoute()&&!comparisonRoute())reveal(5);

const viewer=$('#viewer'), request=$('#request');
function openPhoto(i){
 const g=grains[i];
 viewer.innerHTML=closeButton()+'<h2 id="viewTitle">'+heading(g)+'</h2><p>'+alias(g)+'</p><img alt="'+t.sample+'" src="assets/grain/'+g.id+'.webp">'+requestButton(i);
 viewer.showModal()
}
const chosen=new Set();
let details='';
const email='info@eximin.ru';
function openRequest(i,idea){
 if(viewer.open)viewer.close();
 hide();
 const ru=lang==='ru';
 if(productRoute()&&i<0)i=marketCrop();
 if(i>=0)chosen.add(i);
 const use=products[idea]?.[lang]?.[0]||marketCategory();
 request.innerHTML=closeButton()+'<h2 id="requestTitle">'+t.cta+'</h2>'+
 '<p>'+(ru?'Получите бесплатные образцы и оптовые цены. Если не выберете отдельные культуры, в запрос войдут все десять.':'Request free samples and wholesale prices. Leave the boxes empty to include all ten crops.')+'</p>'+
 (use?'<p class="requestUse">'+(ru?'Планируемый продукт — ':'Intended product — ')+use+'</p>':'')+
 '<fieldset><legend>'+(ru?'Что вас интересует?':'Which crops would you like?')+'</legend>'+
 grains.map((g,k)=>'<label><input type="checkbox" value="'+k+'" '+(chosen.has(k)?'checked':'')+'>'+heading(g)+'</label>').join('')+
 '</fieldset><label class="details">'+(ru?'Компания, город и объём закупки':'Company, city and order volume')+
 '<textarea rows="2" maxlength="360" placeholder="'+(ru?'Например, пекарня в Казани, 200 кг в месяц':'For example, a bakery in Kazan, 200 kg per month')+'"></textarea></label>'+
 '<div class="send"><a id="email" class="button cta">'+(ru?'Открыть письмо':'Open email')+'</a><button type="button" class="button copy">'+(ru?'Скопировать запрос':'Copy request')+'</button></div>'+
 '<p class="note" role="status">'+(ru?'Откроется черновик. Отправьте его из своей почты.':'Send the prepared draft from your email app.')+'</p>'+
 '<div class="contact"><a href="mailto:'+email+'">'+email+'</a><a href="tel:+74952336655">+7 (495) 233-66-55</a></div>';
 const field=request.querySelector('textarea'), mail=$('#email'),status=request.querySelector('[role=status]'),help=status.textContent;
 field.value=details;
 let body='';
 function compose(){
   status.textContent=help;
   const picks=[...chosen].map(k=>(ru?heading(grains[k]).toLocaleLowerCase('ru'):heading(grains[k]))+(ru?' ('+grains[k].name+')':'')).join(', ');
   const subject=ru?'Запрос образцов и оптовых цен':'Sample and wholesale price request';
   body=(ru?'Здравствуйте!\n\nПрошу предоставить образцы и сообщить оптовые цены, минимальную партию и условия доставки.\n\nВыбранные культуры — ':'Hello,\n\nPlease send samples and share your wholesale prices, minimum order quantities and shipping terms.\n\nI am interested in ')+(picks||(ru?'весь ассортимент':'all crops in the catalogue'))+'.'+(use?'\n\n'+(ru?'Планируемый продукт — ':'Intended product — ')+use+'.':'')+(details.trim()?'\n\n'+details.trim():'')+(ru?'\n\nСпасибо!':'\n\nThank you!');
   mail.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 }
 request.querySelectorAll('input').forEach(box=>box.onchange=()=>{if(box.checked)chosen.add(+box.value);else chosen.delete(+box.value);compose()});
 field.oninput=()=>{details=field.value;compose()};
 request.querySelector('.copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(body);status.textContent=ru?'Запрос скопирован. Вставьте его в письмо на '+email:'Request copied. Paste it into a message to '+email}
   catch{
     let manual=request.querySelector('.manual');if(!manual){manual=el('textarea','');manual.className='manual';manual.readOnly=true;status.after(manual)}
     manual.value=body;manual.select();status.textContent=ru?'Скопируйте выделенный текст.':'Copy the selected text.'
   }
 };
 compose();request.showModal();request.scrollTop=0
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-request]');
 if(b)openRequest(b.dataset.request===''?current:+b.dataset.request,b.dataset.idea)
});
for(const dlg of [request,viewer,library])dlg.addEventListener('click',e=>{
 if(e.target.closest('.close'))dlg.close();
 else if(e.target===dlg){
   const b=dlg.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()
 }
});
