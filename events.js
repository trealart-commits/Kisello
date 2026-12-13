const more = document.querySelector('.more');
const remaining = document.querySelector('#remaining');
const photos = [...document.querySelectorAll('.album a')];
const viewer = document.querySelector('.viewer');
const image = viewer.querySelector('img');
const film = document.querySelector('.film');
let current = 0;
let resumeFilm = false;

remaining.hidden = true;
more.hidden = false;
more.addEventListener('click', () => {
  remaining.hidden = !remaining.hidden;
  more.setAttribute('aria-expanded', String(!remaining.hidden));
  more.textContent = remaining.hidden ? 'Больше фотографий' : 'Свернуть альбом';
  if (!remaining.hidden) {
    remaining.querySelector('a').focus({preventScroll:true});
    remaining.scrollIntoView({block:'start'});
  }
});

function showPhoto(index) {
  current = (index + photos.length) % photos.length;
  const link = photos[current];
  image.alt = link.querySelector('img').alt;
  image.src = link.href;
  viewer.querySelector('span').textContent = (current + 1) + ' / ' + photos.length;
}

photos.forEach((link, index) => {
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    resumeFilm = !film.paused;
    film.pause();
    showPhoto(index);
    viewer.showModal();
  });
});
viewer.addEventListener('close', () => {
  if (resumeFilm) film.play().catch(() => {});
});
viewer.addEventListener('click', event => {
  if (event.target === viewer || event.target.closest('.close')) viewer.close();
  if (event.target.closest('.prev')) showPhoto(current - 1);
  if (event.target.closest('.next')) showPhoto(current + 1);
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(current - 1);
  if (event.key === 'ArrowRight') showPhoto(current + 1);
});

let start;
viewer.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
viewer.addEventListener('touchend', event => {
  if (!start) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy))) showPhoto(current + (dx < 0 ? 1 : -1));
  start = null;
});
