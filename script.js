(() => {
  'use strict';

  const config = window.INVITATION_CONFIG || {};
  const byId = (id) => document.getElementById(id);
  const setText = (id, value) => {
    const element = byId(id);
    if (element && value) element.textContent = value;
  };
  const setTextAll = (selector, value) => {
    if (!value) return;
    document.querySelectorAll(selector).forEach((element) => {
      element.textContent = value;
    });
  };

  const configuredTime = String(config.time || '13:00 a 20:00 hs');
  const timeMatch = configuredTime.match(/(\d{1,2}:\d{2})\s*a\s*(\d{1,2}:\d{2})\s*(hs)?/i);
  if (timeMatch) {
    setText('event-time-start', timeMatch[1]);
    setText('event-time-separator', 'A');
    setText('event-time-end', timeMatch[2]);
    setText('event-time-suffix', 'HS');
    setTextAll('[data-mobile-time="start"]', timeMatch[1]);
    setTextAll('[data-mobile-time="separator"]', 'A');
    setTextAll('[data-mobile-time="end"]', timeMatch[2]);
    setTextAll('[data-mobile-time="suffix"]', 'HS');
  } else {
    setText('event-time', configuredTime.toUpperCase());
  }
  setText('event-address', config.addressShort || 'Av. Guillermo Hudson 5723');
  setText('hero-date', config.heroDate || 'SÁBADO 9 DE ENERO DE 2027');

  const locationLink = byId('location-link');
  if (locationLink && config.mapsUrl) locationLink.href = config.mapsUrl;

  const rsvpLink = byId('rsvp-link');
  const phone = String(config.whatsappNumber || '').replace(/\D/g, '');
  if (rsvpLink && phone) {
    const message = String(
      config.whatsappMessage || 'Hola Dani, quiero confirmar mi asistencia al cumple de Lean!'
    ).replace(/\uFFFD/g, '').trim();

    const whatsappUrl = new URL(`https://wa.me/${phone}`);
    whatsappUrl.searchParams.set('text', message);
    rsvpLink.href = whatsappUrl.toString();
  }

  // Música: comienza al tocar Descubrir y puede pausarse/reanudarse desde el control flotante.
  const discoverButton = byId('discover-invitation');
  const celebration = byId('celebracion');
  const musicToggle = byId('music-toggle');
  const musicToggleLabel = byId('music-toggle-label');
  let invitationAudio = null;

  const updateMusicControl = (isPlaying, hasEnded = false) => {
    if (!musicToggle) return;
    musicToggle.hidden = false;
    musicToggle.setAttribute('aria-pressed', String(isPlaying));
    const label = isPlaying ? 'Pausar música' : (hasEnded ? 'Reproducir música' : 'Reanudar música');
    musicToggle.setAttribute('aria-label', label);
    if (musicToggleLabel) musicToggleLabel.textContent = label;
  };

  const createInvitationAudio = () => {
    if (invitationAudio || !config.musicFile) return;
    invitationAudio = new Audio(config.musicFile);
    invitationAudio.preload = 'auto';
    invitationAudio.volume = 0.75;
    invitationAudio.addEventListener('play', () => updateMusicControl(true));
    invitationAudio.addEventListener('pause', () => {
      if (!invitationAudio.ended) updateMusicControl(false);
    });
    invitationAudio.addEventListener('ended', () => updateMusicControl(false, true));
  };

  const playInvitationAudio = () => {
    createInvitationAudio();
    if (!invitationAudio) return;
    if (invitationAudio.ended) invitationAudio.currentTime = 0;
    invitationAudio.play().catch((error) => {
      console.warn('No se pudo iniciar la reproducción:', error);
    });
  };

  if (discoverButton && celebration) {
    discoverButton.addEventListener('click', () => {
      if (invitationAudio && invitationAudio.paused) {
        playInvitationAudio();
      } else if (!invitationAudio) {
        playInvitationAudio();
      }
      celebration.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (musicToggle) {
    musicToggle.addEventListener('click', () => {
      if (!invitationAudio) return;
      if (invitationAudio.paused) {
        playInvitationAudio();
      } else {
        invitationAudio.pause();
      }
    });
  }

  // Animaciones de aparición al desplazarse, respetando la preferencia de movimiento reducido.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Navegación suave de los enlaces internos.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();
