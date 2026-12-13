import {
  coverflowQuery,
  placeCoverflowSlides,
} from './featuredProjectCoverflow';

const gallery = document.querySelector<HTMLElement>('[data-featured-gallery]');
if (gallery) {
  const track = gallery.querySelector<HTMLElement>('[data-featured-track]');
  const slides = Array.from(
    gallery.querySelectorAll<HTMLAnchorElement>('[data-featured-slide]'),
  );
  const dots = Array.from(
    gallery.querySelectorAll<HTMLButtonElement>('[data-featured-dot]'),
  );
  const position = gallery.querySelector<HTMLElement>(
    '[data-featured-position]',
  );
  const controls = gallery.querySelector<HTMLElement>('.featured-controls');
  const previous = gallery.querySelector<HTMLButtonElement>(
    '[data-featured-previous]',
  );
  const next = gallery.querySelector<HTMLButtonElement>('[data-featured-next]');
  if (track && position && controls && slides.length > 1) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Rotates every 6 seconds, including while the page scrolls, so visitors
    // see more than one photo. It stops for good once the visitor swipes,
    // uses the arrow keys or picks a photo, since they have taken control.
    const rotationIntervalMs = 6_000;
    let selected = 0;
    let playing = !reducedMotion.matches;
    let hovered = false;
    let focused = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    const stopTimer = () => {
      if (timer) clearInterval(timer);
      timer = undefined;
    };
    const schedule = () => {
      stopTimer();
      if (playing && !hovered && !focused && !document.hidden) {
        timer = setInterval(() => goTo(selected + 1), rotationIntervalMs);
      }
    };
    const goTo = (index: number) => {
      const target = (index + slides.length) % slides.length;
      if (coverflowQuery.matches) {
        selected = target;
        placeCoverflowSlides(slides, selected);
        update();
        return;
      }
      track.scrollTo({
        left: target * track.clientWidth,
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
      });
    };
    const pause = () => {
      playing = false;
      schedule();
    };
    const update = () => {
      // On desktop the track does not scroll; goTo sets the selection.
      if (!coverflowQuery.matches) {
        selected = Math.max(
          0,
          Math.min(
            slides.length - 1,
            Math.round(track.scrollLeft / track.clientWidth),
          ),
        );
      }
      position.textContent = `${selected + 1} of ${slides.length}`;
      dots.forEach((dot, index) => {
        if (index === selected) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      slides.forEach((slide, index) => {
        slide.tabIndex = index === selected ? 0 : -1;
      });
    };
    dots.forEach((dot, index) =>
      dot.addEventListener('click', () => {
        pause();
        goTo(index);
      }),
    );
    const step = (direction: number) => {
      pause();
      goTo(selected + direction);
    };
    previous?.addEventListener('click', () => step(-1));
    next?.addEventListener('click', () => step(1));
    // On desktop a click on a neighbouring photo brings it to the front
    // instead of opening its project.
    slides.forEach((slide, index) =>
      slide.addEventListener('click', (event) => {
        if (!coverflowQuery.matches || index === selected) return;
        event.preventDefault();
        pause();
        goTo(index);
      }),
    );
    const applyLayout = () => {
      if (coverflowQuery.matches) placeCoverflowSlides(slides, selected);
      else track.scrollTo({ left: selected * track.clientWidth });
      update();
    };
    coverflowQuery.addEventListener('change', applyLayout);
    track.addEventListener('pointerdown', pause);
    track.addEventListener('wheel', pause, { passive: true });
    track.addEventListener('scroll', update, { passive: true });
    gallery.addEventListener('mouseenter', () => {
      hovered = true;
      schedule();
    });
    gallery.addEventListener('mouseleave', () => {
      hovered = false;
      schedule();
    });
    gallery.addEventListener('focusin', () => {
      focused = true;
      schedule();
    });
    gallery.addEventListener('focusout', (event) => {
      if (!gallery.contains(event.relatedTarget as Node | null)) {
        focused = false;
        schedule();
      }
    });
    gallery.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        pause();
        goTo(selected + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
    document.addEventListener('visibilitychange', schedule);
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) pause();
    });
    new ResizeObserver(() => {
      if (!coverflowQuery.matches) {
        track.scrollTo({
          left: selected * track.clientWidth,
          behavior: 'instant',
        });
      }
      update();
    }).observe(track);
    controls.hidden = false;
    gallery.dataset.interactive = '';
    applyLayout();
    schedule();
  }
}

export {};
