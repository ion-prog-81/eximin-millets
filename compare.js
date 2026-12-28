// Offer Millets, nutrition and application tables. The first four metrics are in grains.js.
// Magnesium, zinc, GI, kcal, followed by the eight original application flags.
const comparisonData = {
  pearl: [130, 3, 55, 378, '11111110'],
  finger: [140, 2.5, 60, 336, '11110100'],
  foxtail: [95, 2, 50, 351, '11110100'],
  kodo: [85, 1.8, 52, 346, '11110001'],
  proso: [115, 1.5, 65, 358, '10000001'],
  sorghum: [165, 1.5, 60, 339, '11110001'],
  quinoa: [197, 3.1, 53, 368, '11110100'],
  barnyard: [95, 2.2, 48, 342, '11110000'],
  little: [85, 2.5, 45, 340, '11100100'],
  browntop: [100, 2, 48, 348, '11100000']
};
const comparisonRoute=()=>['#compare','#compare/uses'].includes(location.hash);
const tableState=[{key:1,dir:-1},{key:-1,dir:-1}];
const foodColumns=[2,3,1,0,null,null,null,null,4,5];
function compareRows(){
 return Object.entries(comparisonData).map(([id,data])=>{
   const index=grains.findIndex(g=>g.id===id), g=grains[index];
   const categories=usesFor(g).map(p=>p.cat);
   return {g,index,nutrients:g.nut.concat(data.slice(0,4)),
    marks:foodColumns.map((cat,i)=>Number(data[4][i]==='1'||categories.includes(cat))),categories};
 })
}
function renderComparison(){
 const ru=lang==='ru',uses=location.hash==='#compare/uses',state=tableState[Number(uses)];
 const title=ru?'Сравнение культур':'Compare crops';
 const tabs=ru?['Состав зерна','По продуктам']:['Nutrition','Food uses'];
 const crop=ru?'Культура':'Crop';
 const metrics=ru?['Белок','Клетчатка','Железо','Кальций','Магний','Цинк','Гликемический индекс','Энергия']:['Protein','Fibre','Iron','Calcium','Magnesium','Zinc','Glycaemic index','Energy'];
 const units=ru?['г','г','мг','мг','мг','мг','','ккал']:['g','g','mg','mg','mg','mg','','kcal'];
 const foods=ru?['Каши','Выпечка','Хлопья и завтраки','Снеки и батончики','Детское питание','ЗОЖ-продукты','Спортпит и функциональное питание','Промышленность и корма','Паста и лапша','Готовые блюда']:['Porridge','Baking','Breakfast cereals','Snacks and bars','Baby food','Health foods','Sports and functional foods','Industry and feed','Pasta and noodles','Prepared meals'];
 const labels=uses?foods:metrics;
 const legend=ru?['Не подходит','Подходит']:['Not suitable','Suitable'];
 const badge=n=>'<span class="flag flag'+n+'" aria-hidden="true">'+['−','+'][n]+'</span>';
 const intro=uses?(ru?'Выберите категорию, чтобы увидеть подходящие культуры вверху таблицы.':'Choose a category to bring matching crops to the top.'):(ru?'Содержание питательных веществ и калорийность указаны на 100 г сухого зерна. Нажмите на заголовок столбца, чтобы отсортировать строки.':'Nutrient and energy values are shown per 100 g of dry grain. Select a column heading to sort the rows.');
 const note=uses?(ru?'Оценка относится к вариантам применения из подборки Эксимин. Для специализированного питания пригодность сырья проверяют по спецификации партии и требованиям к готовому продукту.':'Ratings apply to the uses in the Eximin selection. For specialised foods, check batch specifications and finished product requirements.'):(ru?'Данные ориентировочные. Гликемический индекс (ГИ) зависит от способа приготовления.':'Values are approximate. The glycaemic index (GI) depends on how the food is prepared.');
 document.title=title+' · '+(ru?'Эксимин':'Eximin');
 page.innerHTML='<div class="navline"><a href="#meadow">'+t.back+'</a><a href="#products">'+(ru?'Идеи для продуктов':'Product ideas')+' →</a></div>'+
 '<section class="market comparison"><div class="compareHead"><h1 tabindex="-1">'+title+'</h1><div class="switchTable">'+tabs.map((name,i)=>'<a href="#compare'+(i?'/uses':'')+'"'+(i===Number(uses)?' aria-current="page"':'')+'>'+name+'</a>').join('')+'</div></div>'+
 '<p class="intro">'+intro+'</p>'+
 (uses?'<div class="keyList">'+[1,0].map(k=>'<span>'+badge(k)+legend[k]+'</span>').join('')+'</div>':'')+
 '<label class="chooseColumn">'+(uses?(ru?'Категория':'Category'):(ru?'Показатель':'Nutrient'))+
 '<select>'+(uses?'<option value="-1">'+(ru?'Все категории':'All categories')+'</option>':'')+labels.map((n,k)=>'<option value="'+k+'">'+n+'</option>').join('')+'</select></label>'+
 '<div class="tablePane" tabindex="0" role="region" aria-label="'+tabs[+uses]+'"><table class="'+(uses?'usesGrid':'nutGrid')+'" aria-label="'+title+' · '+tabs[+uses]+'"></table></div>'+
 '<p class="tableNote">'+note+'</p><div class="sourcing"><div><h2>'+(ru?'Выбрали продукт для пробы?':'Chosen a product to try?')+'</h2><p>'+(ru?'Укажите его в запросе на образцы и оптовые цены.':'Include it in your request for samples and wholesale prices.')+'</p></div>'+requestButton(-1)+'</div></section>';
 const pane=page.querySelector('.tablePane'),table=pane.querySelector('table'),select=page.querySelector('.chooseColumn select');
 const all=compareRows(),columns=uses?[0,1,2,3,8,9,4,5,6,7]:[1,0,2,3,4,5,7,6];
 const maxima=metrics.map((_,k)=>Math.max(...all.map(row=>row.nutrients[k])));
 function draw(move=false){
  const key=state.key,dir=state.dir;
  const order=columns.slice();
  if(move&&key!==-1)order.unshift(...order.splice(order.indexOf(key),1));
  const rows=all.slice(),prop=uses?'marks':'nutrients';
  if(key>=0)rows.sort((a,b)=>dir*(a[prop][key]-b[prop][key]));
  select.value=String(key);
  table.innerHTML='<thead><tr><th scope="col">'+crop+'</th>'+order.map(k=>{
   const label=!uses&&k===6?(ru?'ГИ':'GI'):labels[k];
   const unit=uses?'':units[k];
   const sorted=key===k,sort=sorted?' aria-sort="'+(dir===1?'ascending':'descending')+'"':'';
   return '<th scope="col"'+sort+'><button data-sort="'+k+'" title="'+labels[k]+'" aria-label="'+labels[k]+(unit?', '+unit:'')+'">'+label+(unit?' <small>'+unit+'</small>':'')+'<span aria-hidden="true">'+(sorted?(dir===1?' ↑':' ↓'):'')+'</span></button></th>'
  }).join('')+'</tr></thead><tbody>'+rows.map(row=>{
   const name=heading(row.g);
   return '<tr><th scope="row"><a href="'+link(row.index)+'"><img alt="" src="assets/grain/'+row.g.id+'.webp"><span>'+name+(ru?'<small>'+row.g.name+'</small>':'')+'</span></a></th>'+order.map(k=>{
    const v=row[prop][k],sel=k===key?' class="selectedCol"':'';
    if(!uses){
     const bar='<span class="bar" style="--pct:'+Math.round(100*v/maxima[k])+'%"></span>';
     return '<td'+sel+'>'+v.toLocaleString(lang)+(k===key?bar:'')+'</td>'
    }
    const cat=foodColumns[k],text=name+' · '+labels[k]+' · '+legend[v];
    const cell=row.categories.includes(cat)?'<a href="#products?crop='+row.g.id+'&amp;type='+cat+'" aria-label="'+text+'">'+badge(v)+'</a>':'<span role="img" aria-label="'+text+'">'+badge(v)+'</span>';
    return '<td'+sel+' title="'+text+'">'+cell+'</td>'
   }).join('')+'</tr>'
  }).join('')+'</tbody>';
 }
 select.onchange=()=>{state.key=Number(select.value);state.dir=-1;draw(true);pane.scrollLeft=0};
 table.onclick=e=>{
  const button=e.target.closest('button[data-sort]');
  if(!button)return;
  const k=Number(button.dataset.sort),x=pane.scrollLeft,y=pane.scrollTop;
  state.dir=state.key===k?-state.dir:-1;state.key=k;
  const narrow=pane.scrollWidth>pane.clientWidth;
  draw(narrow);
  table.querySelector('[data-sort="'+k+'"]').focus({preventScroll:true});
  pane.scrollLeft=narrow?0:x;pane.scrollTop=y;
 };
 draw(matchMedia('(max-width:1100px)').matches);
 window.scrollTo(0,0);page.querySelector('h1').focus({preventScroll:true});
}
