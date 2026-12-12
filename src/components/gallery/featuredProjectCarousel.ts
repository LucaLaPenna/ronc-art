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
  const toggle = gallery.querySelector<HTMLButtonElement>(
    '[data-featured-toggle]',
  );
  const previous = gallery.querySelector<HTMLButtonElement>(
    '[data-featured-previous]',
  );
  const next = gallery.querySelector<HTMLButtonElement>('[data-featured-next]');
  if (track && position && controls && slides.length > 1) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let selected = 0;
    let playing = !reducedMotion.matches;
    let hovered = false;
    let focused = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    const stopTimer = () => {
      if (timer) clearInterval(timer);
      timer = undefined;
    };
    const updateToggle = () => {
      if (toggle) {
        toggle.textContent = playing ? 'Pause' : 'Play';
        toggle.setAttribute(
          'aria-label',
          playing ? 'Pause slideshow' : 'Play slideshow',
        );
      }
    };
    const schedule = () => {
      stopTimer();
      if (playing && !hovered && !focused && !document.hidden) {
        timer = setInterval(() => goTo(selected + 1), 6000);
      }
    };
    const goTo = (index: number) => {
      const target = (index + slides.length) % slides.length;
      track.scrollTo({
        left: target * track.clientWidth,
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
      });
    };
    const pause = () => {
      playing = false;
      updateToggle();
      schedule();
    };
    const update = () => {
      selected = Math.max(
        0,
        Math.min(
          slides.length - 1,
          Math.round(track.scrollLeft / track.clientWidth),
        ),
      );
      position.textContent = `${selected + 1} of ${slides.length}`;
      dots.forEach((dot, index) => {
        if (index === selected) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      slides.forEach((slide, index) => {
        slide.tabIndex = index === selected ? 0 : -1;
      });
    };
    toggle?.addEventListener('click', () => {
      playing = !playing;
      updateToggle();
      schedule();
    });
    previous?.addEventListener('click', () => {
      pause();
      goTo(selected - 1);
    });
    next?.addEventListener('click', () => {
      pause();
      goTo(selected + 1);
    });
    dots.forEach((dot, index) =>
      dot.addEventListener('click', () => {
        pause();
        goTo(index);
      }),
    );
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
      track.scrollTo({
        left: selected * track.clientWidth,
        behavior: 'instant',
      });
      update();
    }).observe(track);
    controls.hidden = false;
    updateToggle();
    update();
    schedule();
  }
}

export {};
