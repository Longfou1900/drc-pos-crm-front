/**
 * Spawns a glowing particle that flies in a curved arc from the clicked
 * "Add to cart" button directly into the header cart icon, then triggers a
 * crisp jump/bounce ripple on the cart button.
 */
export function flyToCart(sourceEl?: HTMLElement | null) {
  if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const cartTarget = document.getElementById('drc-cart-target');
  if (!cartTarget) return;

  const targetRect = cartTarget.getBoundingClientRect();
  const startRect = sourceEl?.getBoundingClientRect();
  if (!startRect) {
    triggerCartBounce(cartTarget);
    return;
  }

  const startX = startRect.left + startRect.width / 2;
  const startY = startRect.top + startRect.height / 2;
  const endX = targetRect.left + targetRect.width / 2;
  const endY = targetRect.top + targetRect.height / 2;

  // Create 3 trailing particles for a dynamic shooting-star effect
  [0, 55, 110].forEach((delay, idx) => {
    const dot = document.createElement('div');
    dot.className = 'drc-fly-particle';
    const size = idx === 0 ? 14 : idx === 1 ? 10 : 7;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${startX}px`;
    dot.style.top = `${startY}px`;
    dot.style.opacity = `${1 - idx * 0.25}`;
    document.body.appendChild(dot);

    const midX = (startX + endX) / 2;
    const midY = Math.min(startY, endY) - 110 - idx * 14;

    const anim = dot.animate(
      [
        { left: `${startX}px`, top: `${startY}px`, transform: 'translate(-50%, -50%) scale(1.1)', opacity: 1 - idx * 0.25 },
        { left: `${midX}px`, top: `${midY}px`, transform: 'translate(-50%, -50%) scale(1.35)', opacity: 1 - idx * 0.2 },
        { left: `${endX}px`, top: `${endY}px`, transform: 'translate(-50%, -50%) scale(0.35)', opacity: 0.2 },
      ],
      {
        duration: 580,
        delay,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      },
    );

    anim.onfinish = () => {
      dot.remove();
      if (idx === 0) triggerCartBounce(cartTarget);
    };
  });
}

function triggerCartBounce(el: HTMLElement) {
  el.classList.remove('animate-cart-pop');
  // Force reflow so rapid consecutive clicks replay the jump
  void el.offsetWidth;
  el.classList.add('animate-cart-pop');
  window.setTimeout(() => el.classList.remove('animate-cart-pop'), 600);
}
