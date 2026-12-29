const grid=document.querySelector('.project-grid');
const dialog=document.getElementById('photo-dialog');
const comparison=dialog.querySelector('.project-photo-pair');
const collage=document.createDocumentFragment();

grid.querySelectorAll('.project').forEach(project=>{
  const title=project.querySelector('h3').textContent;
  const description=[...project.querySelectorAll(':scope > p')].map(p=>p.textContent).join(' ');
  project.querySelectorAll('.project-photo-pair').forEach(pair=>{
    const [before,after]=pair.querySelectorAll('img');
    if(!before||!after)return;
    const label=pair.previousElementSibling?.matches('h4')?pair.previousElementSibling.textContent:title;
    const tile=document.createElement('button');
    tile.type='button';
    tile.className='collage-tile';
    tile.setAttribute('aria-haspopup','dialog');
    const media=document.createElement('span');
    media.className='collage-media';
    for(const [source,kind] of [[after,'after'],[before,'before']]){
      const img=source.cloneNode();
      img.alt='';
      img.className='collage-'+kind;
      media.append(img);
    }
    const badge=document.createElement('span');
    badge.className='collage-badge';
    badge.textContent=pair.dataset.badge||'До / После';
    const caption=document.createElement('span');
    caption.className='collage-caption';
    caption.textContent=label;
    media.append(badge);
    tile.append(media,caption);
    tile.addEventListener('click',()=>{
      dialog.querySelector('h2').textContent=label;
      dialog.querySelector('.comparison-description').textContent=label===title?description:title+' · '+description;
      comparison.replaceChildren(...Array.from(pair.children,node=>node.cloneNode(true)));
      dialog.classList.remove("single-photo");
      dialog.showModal();
    });
    collage.append(tile);
  });
});
if(collage.childElementCount){
  grid.classList.add('portfolio-collage');
  grid.replaceChildren(collage);
}
dialog.querySelector('button').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const {left,right,top,bottom}=dialog.getBoundingClientRect();
  if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)dialog.close();
});

document.querySelectorAll('.garden-photos a').forEach(link=>{
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    const photo=link.querySelector('img').cloneNode();
    photo.loading='eager';
    dialog.classList.add('single-photo');
    dialog.querySelector('h2').textContent=photo.alt;
    dialog.querySelector('.comparison-description').textContent='';
    comparison.replaceChildren(photo);
    dialog.showModal();
  });
});
