// Desktop layout for the homepage carousel: the selected photo sits centred
// as a framed card, with its neighbours stacked behind it on either side.
// The matching styles live in src/styles/desktop/heroCarousel.css and use the
// same breakpoint, so phones keep the swipeable full-width carousel.
export const coverflowQuery = window.matchMedia('(min-width: 1024px)');

// With fewer than five photos one side would show two neighbours and the
// other side one, so the stack shows a single neighbour each side instead.
const reachFor = (count: number) => (count >= 5 ? 2 : 1);

export function placeCoverflowSlides(slides: HTMLElement[], selected: number) {
  const count = slides.length;
  const half = Math.floor(count / 2);
  const reach = reachFor(count);
  slides.forEach((slide, index) => {
    // Wraps around, so the last photo sits to the left of the first.
    const offset = ((index - selected + count + half) % count) - half;
    const distance = Math.abs(offset);
    slide.style.setProperty('--offset', String(offset));
    slide.style.setProperty('--distance', String(distance));
    slide.dataset.coverflow = distance > reach ? 'hidden' : 'visible';
  });
}
