/** Scroll to a section by ID with optional smooth behavior */
export const scrollToSection = (sectionId?: string, smooth = true) => {
  if (!sectionId || sectionId === 'hero' || sectionId === 'home') {
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    return;
  }
  const el = document.getElementById(sectionId);
  if (el) {
    const y = el.getBoundingClientRect().top + window.scrollY - 80; // 80px offset for fixed navbar
    window.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' });
  } else {
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
  }
};