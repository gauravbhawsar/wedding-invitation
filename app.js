(() => {
  const wedding = window.WEDDING || {};
  const $ = (id) => document.getElementById(id);
  const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const groom = wedding.groom || 'Gaurav';
  const bride = wedding.bride || 'Rutuja';

  const textMap = {
    entryInvocation: wedding.invocation,
    heroInvocation: wedding.invocation,
    entryCouple: `${groom} & ${bride}`,
    groomName: groom,
    brideName: bride,
    groomNameCard: groom,
    brideNameCard: bride,
    closingGroom: groom,
    closingBride: bride,
    heroHeadline: wedding.headline,
    weddingDateLabel: wedding.weddingDateLabel,
    welcomeMessage: wedding.welcomeMessage,
    venueName: wedding.venueName,
    venueAddress: wedding.venueAddress
  };
  Object.entries(textMap).forEach(([id, value]) => {
    if ($(id) && value) $(id).textContent = value;
  });

  document.title = `${groom} & ${bride} | Wedding Invitation`;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute('content', `Join ${groom} and ${bride} for their wedding celebrations in Shegaon.`);
  const shareTitle = document.querySelector('meta[property="og:title"]');
  const shareDescription = document.querySelector('meta[property="og:description"]');
  if (shareTitle) shareTitle.setAttribute('content', `${groom} & ${bride} | Wedding Invitation`);
  if (shareDescription) shareDescription.setAttribute('content', wedding.welcomeMessage || 'Join us for a celebration of love and togetherness.');

  // Background Music Controller
  const entry = $('entryScreen');
  const envelope = $('openInvitation');
  const musicButton = $('musicButton');
  const backgroundMusic = $('backgroundMusic');
  const musicConfig = wedding.music || {};
  const audioFile = musicConfig.audioFile || 'assets/mangal-rang.mp3';
  const targetVolume = Math.min(1, Math.max(0, Number(musicConfig.volume ?? 0.42)));

  let musicIsOn = false;
  let audioFileReady = false;
  let chimeInterval = null;
  let audioCtx = null;

  backgroundMusic.loop = true;
  backgroundMusic.volume = targetVolume;
  if (audioFile) backgroundMusic.src = audioFile;

  function ensureAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playGentleFestiveNote(freq, duration = 0.72, gainPeak = 0.03) {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const subGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);
      subGain.gain.setValueAtTime(0.16, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      osc2.connect(subGain);
      subGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    } catch (_) {}
  }

  function startChimeLoop() {
    stopChimeLoop();
    const notes = [293.66, 329.63, 369.99, 440.00, 493.88, 440.00, 369.99, 329.63];
    let step = 0;
    playGentleFestiveNote(notes[0], 0.8, 0.028);
    step = 1;
    chimeInterval = window.setInterval(() => {
      if (!musicIsOn || audioFileReady) return;
      playGentleFestiveNote(notes[step % notes.length], 0.78, 0.026);
      step += 1;
    }, 950);
  }

  function stopChimeLoop() {
    if (chimeInterval) {
      window.clearInterval(chimeInterval);
      chimeInterval = null;
    }
  }

  function updateMusicButton(on) {
    musicIsOn = on;
    if (!musicButton) return;
    musicButton.classList.toggle('is-playing', on);
    musicButton.setAttribute('aria-pressed', String(on));
    musicButton.setAttribute('aria-label', on ? 'Turn wedding background music off' : 'Turn wedding background music on');
    musicButton.title = on ? 'Turn music off' : 'Turn music on';
  }

  async function setMusic(on) {
    if (!on) {
      backgroundMusic.pause();
      stopChimeLoop();
      updateMusicButton(false);
      return;
    }
    ensureAudioContext();
    if (audioFile) {
      try {
        backgroundMusic.volume = targetVolume;
        await backgroundMusic.play();
        audioFileReady = true;
        stopChimeLoop();
        updateMusicButton(true);
        return;
      } catch (_) {
        audioFileReady = false;
      }
    }
    startChimeLoop();
    updateMusicButton(true);
  }

  backgroundMusic.addEventListener('canplaythrough', () => {
    audioFileReady = true;
    if (musicIsOn) {
      stopChimeLoop();
      void backgroundMusic.play().catch(() => {});
    }
  });
  backgroundMusic.addEventListener('play', () => {
    audioFileReady = true;
    stopChimeLoop();
    updateMusicButton(true);
  });
  backgroundMusic.addEventListener('error', () => {
    audioFileReady = false;
    if (musicIsOn) startChimeLoop();
  });


  // =========================================================================
  // Flower Dropping Animation (40 seconds after tapping the envelope)
  // =========================================================================
  let flowerDropScheduled = false;
  let flowerSpawnTimer = null;

  function spawnFallingFlower() {
    const layer = $('flowerDropLayer');
    if (!layer) return;

    const petals = ['✿', '❀', '❁', ' petals'.trim()];
    const glyphList = ['✿', '❀', '❁', '🌸'];
    const colors = ['#d96b82', '#e88d67', '#f0b65a', '#c94a63', '#f4a9b8'];

    const el = document.createElement('span');
    el.className = 'falling-flower';
    el.textContent = glyphList[Math.floor(Math.random() * glyphList.length)];
    el.style.left = `${Math.random() * 96}%`;
    el.style.color = colors[Math.floor(Math.random() * colors.length)];
    el.style.fontSize = `${16 + Math.round(Math.random() * 14)}px`;

    const fallDuration = 4800 + Math.round(Math.random() * 3200);
    const driftX = `${(Math.random() * 140 - 70).toFixed(0)}px`;
    const spinDeg = `${(Math.random() > 0.5 ? 1 : -1) * (240 + Math.round(Math.random() * 360))}deg`;

    el.style.setProperty('--fall-duration', `${fallDuration}ms`);
    el.style.setProperty('--drift-x', driftX);
    el.style.setProperty('--spin-deg', spinDeg);

    layer.appendChild(el);
    window.setTimeout(() => {
      if (el && el.parentNode) el.remove();
    }, fallDuration + 250);
  }

  function startFlowerDropImmediately() {
    if (flowerDropScheduled) return;
    flowerDropScheduled = true;

    // Immediate celebratory shower of flowers as soon as the user taps the envelope
    for (let i = 0; i < 18; i++) {
      window.setTimeout(spawnFallingFlower, i * 110);
    }
    if (!flowerSpawnTimer) {
      flowerSpawnTimer = window.setInterval(spawnFallingFlower, 550);
    }
  }

  function openInvitationScreen(ev) {
    if (ev) ev.preventDefault();
    const envEl = $('openInvitation') || envelope;
    const entryEl = $('entryScreen') || entry;
    if (!envEl || envEl.classList.contains('is-open')) return;
    envEl.classList.add('is-open');
    const tapLabel = $('tapLabel');
    if (tapLabel) tapLabel.textContent = 'WITH LOVE, OPENING YOUR INVITATION';
    void setMusic(true);
    startFlowerDropImmediately();
    if (entryEl) {
      // Unhurried, graceful reveal: flap + card rise (~1.9s) followed by soft fade (~1.35s)
      window.setTimeout(() => {
        entryEl.classList.add('is-leaving');
        entryEl.style.pointerEvents = 'none';
        window.setTimeout(() => {
          if (entryEl && entryEl.parentNode) entryEl.remove();
        }, 1450);
      }, 1900);
    }
  }
  window.__openInv = openInvitationScreen;

  if (envelope && entry) {
    envelope.addEventListener('click', openInvitationScreen);
  }

  if (musicButton) {
    musicButton.addEventListener('click', () => {
      void setMusic(!musicIsOn);
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        if (entry && entry.parentNode) entry.remove();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        targetEl.querySelectorAll('.reveal-on-scroll').forEach((el) => el.classList.add('is-visible'));
        if (targetEl.classList.contains('reveal-on-scroll')) targetEl.classList.add('is-visible');
      }
    });
  });

  // Render / sync Family Blessings section from wedding.familyBlessings
  const fb = wedding.familyBlessings;
  const familyGridEl = $('familyGrid');
  if (fb && familyGridEl) {
    if ($('familyEyebrow')) {
      $('familyEyebrow').textContent = fb.eyebrow || '';
      $('familyEyebrow').style.display = fb.eyebrow ? '' : 'none';
    }
    if ($('familyHeading')) {
      $('familyHeading').innerHTML = `With the blessings of <em>our<br>families</em>`;
    }
    if ($('familySubtitle') && fb.subtitle) $('familySubtitle').textContent = fb.subtitle;

    const renderSide = (sideKey, defaultLabel, defaultName) => {
      const side = fb[sideKey] || {};
      const label = sideKey === 'groom'
        ? (fb.groomSideLabel || defaultLabel)
        : (fb.brideSideLabel || defaultLabel);
      const personName = sideKey === 'groom' ? groom : bride;
      const groups = [
        { title: 'GRANDPARENTS', list: Array.isArray(side.grandparents) ? side.grandparents : [] },
        { title: 'PARENTS', list: Array.isArray(side.parents) ? side.parents : [] },
        { title: 'SIBLINGS', list: Array.isArray(side.siblings) ? side.siblings : [] }
      ].filter((g) => g.list.length > 0);

      return `
        <div class="family-column" id="${sideKey}FamilyCard">
          <p class="family-side-label">${safe(label)}</p>
          <h3>${safe(personName || defaultName)}</h3>
          ${groups.map((g) => `
            <div class="family-group">
              <h4>${safe(g.title)}</h4>
              <ul>
                ${g.list.map((name) => `<li>${safe(name)}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>`;
    };

    familyGridEl.innerHTML = renderSide('groom', "GROOM'S FAMILY", 'Gaurav') + renderSide('bride', "BRIDE'S FAMILY", 'Rutuja');
  }

    function eventDateLabel(event) {
    if (event.dateLabel) return event.dateLabel;
    if (!event.date) return 'Date to be announced';
    const date = new Date(`${event.date}T12:00:00`);
    return Number.isNaN(date.getTime()) ? event.date : date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  function eventTimeLabel(event) {
    if (event.timeLabel) return event.timeLabel;
    if (!event.time) return 'Time to be announced';
    const [hour, minute] = event.time.split(':').map(Number);
    const date = new Date(); date.setHours(hour, minute, 0, 0);
    return date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  }

  const events = Array.isArray(wedding.events) ? wedding.events : [];
  const mapQuery = wedding.mapQuery || wedding.venueAddress || '';
  const directionsUrl = wedding.mapUrl || (mapQuery ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}` : '#venue');
  const eventListEl = $('eventList');
  if (eventListEl) {
    eventListEl.innerHTML = events.map((event, index) => `
      <article class="event-card">
        <div class="event-art"><img src="${safe(event.image || '')}" alt="${safe(event.imageAlt || `${event.title || 'Wedding event'} illustration`)}" loading="lazy"></div>
        <div class="event-details">
          <h3>${safe(event.title || 'Wedding celebration')}</h3>
          <div class="event-detail-row"><span class="detail-icon" aria-hidden="true">▦</span><span>${safe(eventDateLabel(event))}</span></div>
          <div class="event-detail-row"><span class="detail-icon" aria-hidden="true">◷</span><span>${safe(eventTimeLabel(event))}</span></div>
          ${event.description ? `<div class="event-detail-row event-description"><span class="description-spacer" aria-hidden="true"></span><span>${safe(event.description)}</span></div>` : ''}
          <div class="event-actions">
            ${event.date ? `<button class="event-calendar" type="button" data-event-index="${index}">ADD TO CALENDAR</button>` : ''}
          </div>
        </div>
      </article>`).join('');
  }

  if ($('directionsLink') && directionsUrl !== '#venue') {
    $('directionsLink').href = directionsUrl;
    $('directionsLink').target = '_blank';
  }
  if ($('mapFrame') && mapQuery) {
    const iframe = document.createElement('iframe');
    iframe.title = 'Map showing the wedding venue';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.src = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;
    $('mapFrame').replaceChildren(iframe);
  }

  function dateTimeInZone(date, time, timeZone) {
    const [year, month, day] = date.split('-').map(Number);
    const [hour, minute] = (time || '12:00').split(':').map(Number);
    const wallClockAsUtc = Date.UTC(year, month - 1, day, hour || 0, minute || 0);
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone || 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date(wallClockAsUtc));
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    const formattedAsUtc = Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day), Number(values.hour), Number(values.minute), Number(values.second));
    return new Date(wallClockAsUtc - (formattedAsUtc - wallClockAsUtc));
  }
  function icsStamp(date) { return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z'); }
  function downloadCalendar(event) {
    if (!event || !event.date) return;
    const startDate = dateTimeInZone(event.date, event.time, wedding.timeZone || 'Asia/Kolkata');
    if (Number.isNaN(startDate.getTime())) return;
    const start = icsStamp(startDate);
    const end = icsStamp(new Date(startDate.getTime() + 2 * 60 * 60 * 1000));
    const ics = [
      'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Gaurav and Rutuja Wedding//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
      `UID:${Date.now()}-${Math.random().toString(16).slice(2)}@wedding-invitation`,
      `DTSTAMP:${icsStamp(new Date())}`,
      `DTSTART:${start}`,`DTEND:${end}`,`SUMMARY:${(event.title || 'Wedding celebration').replace(/[,;]/g, ' ')}`,
      `LOCATION:${(event.venue || wedding.venueName || '')} ${(event.address || wedding.venueAddress || '')}`.trim(),
      `DESCRIPTION:${(event.description || '').replace(/[,;]/g, ' ')}`,
      'END:VEVENT','END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(event.title || 'wedding-event').toLowerCase().replace(/[^a-z0-9]+/g,'-')}.ics`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }
  if (eventListEl) {
    eventListEl.addEventListener('click', (event) => {
      const button = event.target.closest('[data-event-index]');
      if (button) downloadCalendar(events[Number(button.dataset.eventIndex)]);
    });
  }

  const revealTargets = document.querySelectorAll(
    '.hero-open-content, .family-section .section-heading, .family-column, .events-section .section-heading, .event-card, .venue-section .section-heading, .venue-card, .map-frame, .closing-section, .site-footer'
  );
  revealTargets.forEach((element, index) => {
    element.classList.add('reveal-on-scroll');
    element.style.setProperty('--reveal-delay', `${Math.min(index % 5, 4) * 90}ms`);
  });

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((item) => {
        if (item.isIntersecting) {
          item.target.classList.add('is-visible');
          observer.unobserve(item.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });
    revealTargets.forEach((element) => revealObserver.observe(element));
  } else {
    revealTargets.forEach((element) => element.classList.add('is-visible'));
  }
})();
