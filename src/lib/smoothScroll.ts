export const smoothScrollTo = (targetId: string, offset: number = 80) => {
  const target = document.querySelector(targetId);
  if (target) {
    const targetPosition = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: targetPosition, behavior: 'smooth' });
  }
};

export const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string, offset: number = 80) => {
  if (href.startsWith('#')) {
    e.preventDefault();
    smoothScrollTo(href, offset);
  }
};
