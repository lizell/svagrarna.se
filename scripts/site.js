// Svågrarna – meny i mobil, innehållsförteckning i artiklar och herofilmen.
(() => {
  const header = document.querySelector('.site-header');
  const toggle = header && header.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  const desktop = window.matchMedia('(min-width: 1024px)');

  if (header && toggle && nav) {
    const label = toggle.querySelector('.menu-toggle__label');

    const setOpen = (open) => {
      header.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'Stäng' : 'Meny';
    };

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Alla länkar i sidhuvudet stänger menyn, även Kontakt-knappen utanför den,
    // så att menyn inte ligger kvar över målet när sidan scrollar dit.
    header.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (header.classList.contains('is-open') && !header.contains(event.target)) setOpen(false);
    });

    desktop.addEventListener('change', () => setOpen(false));
  }

  // Innehållsförteckningen i artiklar är alltid öppen på desktop. Rubriken går
  // då inte att stänga med klick, Enter eller mellanslag (alla ger ett click)
  // och ligger utanför tabbordningen. I mobil fälls den ut och ihop som vanligt.
  const toc = document.querySelector('details.toc');
  const tocSummary = toc && toc.querySelector('summary');
  if (toc && tocSummary) {
    const syncToc = () => {
      if (desktop.matches) {
        toc.open = true;
        tocSummary.setAttribute('tabindex', '-1');
      } else {
        tocSummary.removeAttribute('tabindex');
      }
    };
    tocSummary.addEventListener('click', (event) => {
      if (desktop.matches) event.preventDefault();
    });
    syncToc();
    desktop.addEventListener('change', syncToc);
  }

  // Herofilmen spelas en gång utan ljud och stannar på sista bilden. Den startar
  // inte för den som valt reducerad rörelse eller sparar data; då visas
  // stillbilden och knappen låter besökaren starta filmen själv.
  const film = document.querySelector('.hero__video');
  const filmToggle = film && film.parentElement.querySelector('.film-toggle');
  if (film && filmToggle) {
    const filmLabel = filmToggle.querySelector('.visually-hidden');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);

    const syncFilm = () => {
      const playing = !film.paused && !film.ended;
      filmToggle.classList.toggle('is-playing', playing);
      filmLabel.textContent = playing ? 'Pausa filmen' : film.ended ? 'Spela filmen igen' : 'Spela filmen';
    };

    let autoStart = null; // väntande automatstart; knappen tar över från den

    film.muted = true;
    filmToggle.hidden = false;
    filmToggle.addEventListener('click', () => {
      if (autoStart) autoStart.disconnect();
      if (film.paused || film.ended) {
        if (film.ended) film.currentTime = 0;
        film.play().catch(syncFilm);
      } else {
        film.pause();
      }
    });
    ['play', 'pause', 'ended'].forEach((type) => film.addEventListener(type, syncFilm));
    syncFilm();

    // Starta först när filmen syns, så att den inte hinner ta slut under
    // vecket i mobilen och inte laddas av den som aldrig scrollar dit.
    if (!reduceMotion.matches && !saveData) {
      if ('IntersectionObserver' in window) {
        autoStart = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            autoStart.disconnect();
            film.play().catch(syncFilm);
          }
        }, { threshold: 0.6 });
        autoStart.observe(film);
      } else {
        film.play().catch(syncFilm);
      }
    }
  }
})();
