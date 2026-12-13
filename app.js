const hero=document.getElementById('home');
const heroSlides=[...hero.querySelectorAll('.hero-media .hero-image')];
const heroControls=hero.querySelector('.hero-slideshow-controls');
const heroToggle=hero.querySelector('.hero-slideshow-toggle');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let heroIndex=0;
let heroPaused=reducedMotion.matches;
let heroVisible=true;
let heroInteracting=false;
let heroTimer;
let heroTransition=0;
const advanceHero=()=>setHeroSlide((heroIndex+1)%heroSlides.length);
function updateHeroPlayback(){
  clearInterval(heroTimer);
  heroToggle.setAttribute('aria-label',heroPaused?'Продолжить смену фотографий':'Приостановить смену фотографий');
  heroToggle.title=heroToggle.getAttribute('aria-label');
  heroToggle.firstElementChild.textContent=heroPaused?'▶':'Ⅱ';
  const current=heroSlides[heroIndex];
  const playing=!heroPaused&&heroVisible&&!heroInteracting&&!document.hidden;
  if(current instanceof HTMLVideoElement){
    if(!playing){current.pause();return;}
    current.play().catch(()=>{
      if(current===heroSlides[heroIndex]&&!heroPaused&&!heroInteracting&&heroVisible&&!document.hidden)advanceHero();
    });
  }else if(playing)heroTimer=setInterval(advanceHero,6000);
}
async function setHeroSlide(index){
  const request=++heroTransition;
  const next=heroSlides[index];
  if(next instanceof HTMLImageElement){
    try{await next.decode();}catch{return;}
  }
  if(request!==heroTransition)return;
  const previous=heroSlides[heroIndex];
  if(previous!==next&&previous instanceof HTMLVideoElement){previous.pause();previous.currentTime=0;}
  heroIndex=index;
  heroSlides.forEach((slide,i)=>slide.classList.toggle('is-active',i===index));
  hero.querySelectorAll('[data-hero-slide]').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  updateHeroPlayback();
}
heroSlides.filter(slide=>slide instanceof HTMLVideoElement).forEach(video=>{
  video.muted=true;
  video.playsInline=true;
  video.addEventListener('ended',()=>{if(video===heroSlides[heroIndex]&&!heroPaused)advanceHero();});
});
heroControls.hidden=false;
hero.querySelectorAll('[data-hero-slide]').forEach(button=>button.addEventListener('click',()=>{
  const index=Number(button.dataset.heroSlide);
  heroPaused=!(heroSlides[index] instanceof HTMLVideoElement);
  if(!heroPaused)heroInteracting=false;
  setHeroSlide(index);
}));
heroToggle.addEventListener('click',()=>{heroPaused=!heroPaused;updateHeroPlayback();});
heroControls.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){heroInteracting=true;updateHeroPlayback();}});
heroControls.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse'){heroInteracting=false;updateHeroPlayback();}});
heroControls.addEventListener('focusin',event=>{if(event.target.matches(':focus-visible')){heroInteracting=true;updateHeroPlayback();}});
heroControls.addEventListener('focusout',event=>{
  if(!heroControls.contains(event.relatedTarget)){heroInteracting=false;updateHeroPlayback();}
});
document.addEventListener('visibilitychange',updateHeroPlayback);
new IntersectionObserver(entries=>{
  heroVisible=entries[0].isIntersecting;
  updateHeroPlayback();
}).observe(hero);
reducedMotion.addEventListener('change',event=>{if(event.matches)heroPaused=true;updateHeroPlayback();});
updateHeroPlayback();

const seasons = {
  spring: {kicker:'Весна / Пробуждение',title:'Помочь саду войти в сезон',copy:'Оцениваем, как растения перенесли зиму, и составляем план ухода на период роста.',items:['Осмотр деревьев и кустарников','Обрезка плодовых и декоративных до цветения','Формирующая обрезка хвойных','Подбор подкормок и защитных мероприятий','Посадки','Монтаж автополива']},
  summer: {kicker:'Лето / Рост и форма',title:'Сохранить красоту в разгар лета',copy:'Следим за состоянием растений, поддерживаем форму и учитываем нагрузку жары и засухи.',items:['Санитарная обрезка и коррекция приростов','Подпорки для плодовых','Поддерживающая стрижка изгородей','Уход за цветниками и розарием','Контроль состояния растений','Оценка полива, мульчирование и уход за почвой','Борьба с вредителями']},
  autumn: {kicker:'Осень / Подготовка к отдыху',title:'Заложить основу следующего сезона',copy:'Приводим сад в порядок и подбираем работы, которые помогут растениям подготовиться к зиме.',items:['Формирующая обрезка хвойных','Санитарная обрезка плодовых после листопада','Оценка потребности в подкормках и защите','Планирование посадок и обновлений','Подготовка укрытий для молодых саженцев и теплолюбивых видов','Влагозарядный полив']},
  winter: {kicker:'Зима / Наблюдение и замысел',title:'Время увидеть сад по-новому',copy:'Оцениваем структуру сада и планируем будущие изменения. Возможность работ зависит от погоды и состояния растений.',items:['Оценка структуры крон и композиций','Подбор растений, проектирование изменений','Защита от снега и сугробов','Восстановление декоративности поломанных деревьев и кустарников']}
};
const tabs = [...document.querySelectorAll('[data-season]')];
function setSeason(key, focus = false) {
  const data = seasons[key];
  tabs.forEach(tab => {const active = tab.dataset.season === key; tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1; if(active && focus) tab.focus();});
  document.getElementById('season-panel').setAttribute('aria-labelledby', 'tab-' + key);
  document.getElementById('season-copy').textContent = data.copy;
  const list = document.getElementById('season-list'); list.replaceChildren();
  data.items.forEach((item,i)=>{const row=document.createElement('div');row.className='season-item';const number=document.createElement('span');number.textContent='0'+(i+1);const text=document.createElement('span');text.textContent=item;row.append(number,text);list.append(row);});
}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>setSeason(tab.dataset.season));tab.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%4;if(e.key==='ArrowLeft')next=(i+3)%4;if(e.key==='Home')next=0;if(e.key==='End')next=3;if(next!==undefined){e.preventDefault();setSeason(tabs[next].dataset.season,true);}});});
const calendarMonth=Number(new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Moscow',month:'numeric'}).format(new Date()));
setSeason(['winter','spring','summer','autumn'][Math.floor(calendarMonth/3)%4]);
document.querySelectorAll('[data-compare]').forEach(compare=>{
  const range=compare.querySelector('input[type=range]');
  const update=()=>compare.style.setProperty('--split',`${range.value}%`);
  range.addEventListener('input',update);
  compare.querySelectorAll('[data-position]').forEach(button=>{
    button.addEventListener('click',()=>{range.value=button.dataset.position;update();});
  });
  update();
});
