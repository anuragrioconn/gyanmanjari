/* =========================================
   1. NEXT GMSAT DATE
   First Sunday after today (India time)
========================================= */
(() => {
  const label = document.getElementById("next-test");
  if (!label) return;

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  const date = new Date(`${today}T00:00:00Z`);

  // First Sunday strictly after today
  date.setUTCDate(date.getUTCDate() + (7 - date.getUTCDay()));

  const text = new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);

  label.textContent = `Next GMSAT: ${text}`;
})();

/* =========================================
   2. HEADER: MOBILE MENU + SCROLL SHADOW
========================================= */
(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const toggle = header.querySelector(".site-header__toggle");
  const nav = header.querySelector(".site-header__nav");

  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  };

  const isOpen = () => {
    return toggle.getAttribute("aria-expanded") === "true";
  };

  toggle.addEventListener("click", () => {
    setOpen(!isOpen());
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setOpen(false);
    }
  });

  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  const mediaQuery = matchMedia("(min-width: 961px)");

  const handleResize = () => setOpen(false);

  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener("change", handleResize);
  } else {
    mediaQuery.addListener(handleResize);
  }

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 20);
  };

  window.addEventListener("scroll", onScroll, {
    passive: true,
  });

  onScroll();
})();

/* =========================================
   3. GMSAT REGISTRATION FORM
========================================= */
(() => {
  const form = document.getElementById("register");
  if (!form) return;

  const button = form.querySelector('[type="submit"]');
  const status = form.querySelector(".reg__status");

  if (!button || !status) return;

  const fields = ["student", "mobile", "medium", "group"].map(
    (name) => form.elements[name],
  );

  if (fields.some((field) => !field)) return;

  // Clean mobile number
  const cleanMobile = (value) => {
    return value.replace(/[\s-]/g, "").replace(/^(\+91|91(?=\d{10}$)|0)/, "");
  };

  const rules = {
    student: (value) =>
      value.trim().length >= 2 ? "" : "Enter the student’s name.",

    mobile: (value) =>
      /^[6-9]\d{9}$/.test(cleanMobile(value))
        ? ""
        : "Enter a valid 10-digit mobile number.",

    medium: (value) => (value ? "" : "Choose a medium."),

    group: (value) => (value ? "" : "Choose a group."),
  };

  const validate = (field) => {
    if (!rules[field.name]) return true;

    const message = rules[field.name](field.value);

    field.setAttribute("aria-invalid", String(Boolean(message)));

    const errorElement = document.getElementById(`err-${field.name}`);

    if (errorElement) {
      errorElement.textContent = message;
    }

    return !message;
  };

  form.noValidate = true;
  button.disabled = false;

  // Validate fields while typing
  form.addEventListener("input", (event) => {
    if (
      event.target.name &&
      event.target.getAttribute("aria-invalid") === "true"
    ) {
      validate(event.target);
    }
  });

  form.addEventListener("change", (event) => {
    if (
      event.target.name &&
      event.target.getAttribute("aria-invalid") === "true"
    ) {
      validate(event.target);
    }
  });

  // Form submission
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    status.textContent = "";

    const invalid = fields.filter((field) => !validate(field));

    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    // Spam protection
    if (form.elements.website && form.elements.website.value) {
      return;
    }

    const endpoint = form.dataset.endpoint;

    if (!endpoint) {
      status.textContent =
        "Preview mode: your details look correct, but nothing was sent. The form is not connected yet.";
      return;
    }

    const data = new FormData(form);

    data.set("mobile", cleanMobile(data.get("mobile")));

    data.delete("website");

    // Preserve campaign tracking parameters
    new URLSearchParams(window.location.search).forEach((value, key) => {
      if (/^(utm_|gclid|fbclid)/.test(key)) {
        data.set(key, value);
      }
    });

    button.disabled = true;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: data,
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      form.reset();

      fields.forEach((field) => {
        field.setAttribute("aria-invalid", "false");

        const errorElement = document.getElementById(`err-${field.name}`);

        if (errorElement) {
          errorElement.textContent = "";
        }
      });

      status.textContent =
        "Thank you! Your GMSAT registration has been received.";
    } catch (error) {
      console.error("Registration error:", error);

      status.textContent =
        "We could not send your details. Please check your connection and try again.";
    } finally {
      button.disabled = false;
    }
  });

  // Registration links focus the student field
  document.querySelectorAll('a[href="#register"]').forEach((link) => {
    link.addEventListener("click", () => {
      form.elements.student.focus({
        preventScroll: true,
      });
    });
  });
})();

/* =========================================
   4. NEET / JEE / BOARDS RESULTS TABS
========================================= */
(() => {
  const box = document.querySelector(".results");
  if (!box) return;

  const tabs = [...box.querySelectorAll('[role="tab"]')];
  const pause = box.querySelector(".results__pause");

  if (!tabs.length || !pause) return;

  const select = (tab) => {
    tabs.forEach((item) => {
      const active = item === tab;

      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;

      const panelId = item.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;

      if (panel) {
        panel.hidden = !active;
      }
    });
  };

  const setPaused = (paused) => {
    box.classList.toggle("is-paused", paused);
    pause.textContent = paused ? "Play" : "Pause";
  };

  const move = (from, step) => {
    const index = tabs.indexOf(from);

    return tabs[(index + step + tabs.length) % tabs.length];
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      select(tab);
      setPaused(true);
    });

    tab.addEventListener("keydown", (event) => {
      const step = {
        ArrowRight: 1,
        ArrowLeft: -1,
      }[event.key];

      if (!step) return;

      event.preventDefault();

      const next = move(tab, step);

      select(next);
      next.focus();
    });

    // Automatically advance when CSS animation finishes
    tab.addEventListener("animationend", (event) => {
      if (event.target !== tab) return;
      if (box.classList.contains("is-paused")) return;

      if (
        tabs.indexOf(tab) ===
        tabs.findIndex((item) => item.getAttribute("aria-selected") === "true")
      ) {
        select(move(tab, 1));
      }
    });
  });

  pause.addEventListener("click", () => {
    setPaused(!box.classList.contains("is-paused"));
  });
})();

/* =========================================
   5. INTRO SECTION: MOUSE GLOW EFFECT
========================================= */
(() => {
  const section = document.querySelector(".intro");

  const allowed = matchMedia(
    "(pointer: fine) and (prefers-reduced-motion: no-preference)",
  );

  if (!section || !allowed.matches) return;

  section.addEventListener("pointermove", (event) => {
    const box = section.getBoundingClientRect();

    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;

    section.style.setProperty("--x", `${x * 100}%`);
    section.style.setProperty("--y", `${y * 100}%`);

    section.style.setProperty("--shift-x", `${(0.5 - x) * 24}px`);

    section.style.setProperty("--shift-y", `${(0.5 - y) * 16}px`);
  });
})();

/* =========================================
   6. ADMISSION PROCESS SCROLL ANIMATION
========================================= */
(() => {
  const items = document.querySelectorAll(".process li");

  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => {
      item.classList.remove("is-waiting");
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.remove("is-waiting");

        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.3,
    },
  );

  items.forEach((item, index) => {
    item.style.transitionDelay = `${index * 0.12}s`;

    item.classList.add("is-waiting");

    observer.observe(item);
  });
})();

/* =========================================
   7. IMAGE LIGHTBOX
   Click to open / ESC / Background to close
========================================= */
(() => {
  const lightbox = document.getElementById("imageLightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const closeButton = document.querySelector(".lightbox-close");

  if (!lightbox || !lightboxImage || !closeButton) {
    console.warn("Lightbox HTML elements are missing.");
    return;
  }

  // Open lightbox
  document.addEventListener("click", (event) => {
    const image = event.target.closest(".lightbox-trigger");

    if (!image) return;

    event.preventDefault();

    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt || "";

    lightbox.classList.add("active");

    document.body.style.overflow = "hidden";
  });

  // Close lightbox
  const closeLightbox = () => {
    lightbox.classList.remove("active");

    lightboxImage.src = "";

    document.body.style.overflow = "";
  };

  closeButton.addEventListener("click", closeLightbox);

  // Close on background click
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  // Close using Escape key
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("active")) {
      closeLightbox();
    }
  });
})();

// Academic programs: switch details, and pre-select the group in the form.
(() => {
  const section = document.querySelector(".programs");
  if (!section) return;
  const tabs = [...section.querySelectorAll('[role="tab"]')];

  const select = (tab) => {
    tabs.forEach((item) => {
      const active = item === tab;
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute("aria-controls")).hidden =
        !active;
    });
  };
  select(tabs[0]);

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (event) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
        event.key
      ];
      if (!step) return;
      event.preventDefault();
      const next = tabs[(index + step + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });

  section.querySelectorAll("[data-group]").forEach((link) => {
    link.addEventListener("click", () => {
      const field = document.querySelector('#register [name="group"]');
      if (field && link.dataset.group) {
        field.value = link.dataset.group;
        field.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });
  });
})();

// Campus: clicking a tab opens it and changes the photo above.
(() => {
  const panels = [...document.querySelectorAll('.campus__panel')];
  const view = document.querySelector('.campus__view');
  if (!view) return;
  const photos = [...view.querySelectorAll('img')];

  panels.forEach((panel, index) => {
    panel.addEventListener('click', () => {
      panels.forEach((item, i) => {
        item.classList.toggle('is-open', i === index);
        item.querySelector('button').setAttribute('aria-expanded', String(i === index));
        photos[i].classList.toggle('is-active', i === index);
      });
      // On small screens, bring the photo back if it has scrolled away
      if (view.getBoundingClientRect().bottom < 180) view.scrollIntoView({ block: 'start' });
    });
  });
})();



// Experience: swipeable video row. A video loads only when tapped.
(() => {
  // Add or remove YouTube Shorts here: just the ID from the link
  const VIDEO_IDS = [
    'HzpJgFsJ3QM', 'jTWLFbBGQEE', 'kIs_MYB3CVc', 'xTyFA-j1PHw', 'uVYkn5Qu_fU', '_xbwIiaV7BU',
    '2UsQTWmhiGM', 'onUlHF9rG8U', 'uN_CB9QtpvY', '1dyeQx_XUJA', '9QUY-qVKQ-s',
  ];
  const YT = 'https://www.youtube-nocookie.com';

  const root = document.querySelector('.videos');
  if (!root) return;
  const track = root.querySelector('.videos__track');
  const prev = root.querySelector('.videos__prev');
  const next = root.querySelector('.videos__next');
  const count = root.querySelector('.videos__count');
  const bar = root.querySelector('.videos__progress span');

  const ICONS = `<span class="video__icon" aria-hidden="true">
  <svg class="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>
  </span>`;

  VIDEO_IDS.forEach((id, index) => {
    const item = document.createElement('li');
    item.innerHTML = `<div class="video" data-id="${id}" data-n="${index + 1}" data-state="idle">
      <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360">
      <button type="button" class="video__btn" aria-label="Play video ${index + 1} of ${VIDEO_IDS.length}">
        ${ICONS}
      </button>
    </div>`;
    track.append(item);
  });

  const reset = (card) => {
    card.querySelector('iframe')?.remove();
    card.dataset.state = 'idle';
    card.querySelector('.video__btn').setAttribute('aria-label', `Play video ${card.dataset.n} of ${VIDEO_IDS.length}`);
  };

  // The first tap loads YouTube's player with all its controls
  track.addEventListener('click', (event) => {
    const button = event.target.closest('.video__btn');
    if (!button) return;
    const card = button.closest('.video');
    track.querySelectorAll('.video[data-state="playing"]').forEach(reset); // one video at a time

    const frame = document.createElement('iframe');
    const params = new URLSearchParams({ autoplay: 1, rel: 0, playsinline: 1, enablejsapi: 1 });
    if (location.protocol.startsWith('http')) params.set('origin', location.origin);
    frame.src = `${YT}/embed/${card.dataset.id}?${params}`;
    frame.title = `Video ${card.dataset.n}`;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    // Ask YouTube to tell us when the video ends
    frame.addEventListener('load', () => {
      const post = (message) => frame.contentWindow?.postMessage(JSON.stringify(message), YT);
      post({ event: 'listening', id: card.dataset.id, channel: 'widget' });
      post({ event: 'command', func: 'addEventListener', args: ['onStateChange'], id: card.dataset.id, channel: 'widget' });
    });
    card.querySelector('img').after(frame);
    card.dataset.state = 'playing';
  });

  addEventListener('message', (event) => {
    if (event.origin !== YT) return;
    let data;
    try { data = JSON.parse(event.data); } catch { return; }
    const code = data.event === 'onStateChange' ? data.info : data.info?.playerState;
    if (code !== 0) return;
    const card = [...track.querySelectorAll('.video iframe')].find((f) => f.contentWindow === event.source)?.closest('.video');
    if (card) reset(card); // finished: back to the thumbnail, ready to replay
  });

  // One click moves one video; the row is the width of the cards plus the gap
  const step = () => {
    const first = track.querySelector('li');
    return first.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));

  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    const first = Math.min(VIDEO_IDS.length, Math.round(track.scrollLeft / step()) + 1);
    const perView = Math.max(1, Math.floor(track.clientWidth / step() + 0.3));
    const last = Math.min(VIDEO_IDS.length, first + perView - 1);
    prev.disabled = track.scrollLeft < 4;
    next.disabled = track.scrollLeft > max - 4;
    count.textContent = first === last ? `Video ${first} of ${VIDEO_IDS.length}` : `Videos ${first}-${last} of ${VIDEO_IDS.length}`;
    bar.style.setProperty('--p', `${Math.max(10, (last / VIDEO_IDS.length) * 100)}%`);
  };
  track.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();

// Gallery: filter chips and photo viewer
(() => {
  const grid = document.querySelector('.gallery__grid');
  const viewer = document.querySelector('.lightbox');
  if (!grid || !viewer) return;

  // Swap src for the real photos when you have them (keep category names the same)
  const PHOTOS = [
    ['academic', 'Academic block', '/assets/gallery/Academic Block.webp'], ['sports', 'Sports Ground', '/assets/gallery/Sports Ground.webp'], ['labs', 'Physics laboratory', 'assets/gallery/Physics Lab.webp'],
    ['residential', 'Residential rooms', '/assets/gallery/Residential Rooms.webp'], ['classrooms', 'Smart classroom', '/assets/gallery/Smart Classroom.webp'], ['dining', 'Dining hall', '/assets/gallery/Dinning Hall.webp'],
    ['academic', 'Library and study area', '/assets/gallery/Reading Room.webp'], ['labs', 'Chemistry laboratory', '/assets/gallery/Chemistry Hall.webp'], ['sports', 'Cricket Ground', '/assets/gallery/Cricket Turf.webp'],
    ['classrooms', 'Lecture hall', '/assets/gallery/Lecture Hall.webp'], ['residential', 'Hostel Common Room', '/assets/gallery/Hostel Common Room.webp'], ['dining', 'Hygienic kitchen', '/assets/gallery/Hygenic Kitchen.webp'],
  ];
  // Placeholder pictures drawn in code. Replace with e.g. `assets/gallery/lab-1.webp` per photo
  const COLORS = { academic: ['#3f4b9d', '#1a2238'], labs: ['#da2128', '#5a1020'], classrooms: ['#f47929', '#9a5518'], residential: ['#3f4b9d', '#da2128'], dining: ['#f47929', '#da2128'], sports: ['#1a2238', '#3f4b9d'] };
  const placeholder = (category, title) => 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${COLORS[category][0]}"/><stop offset="1" stop-color="${COLORS[category][1]}"/></linearGradient></defs><rect width="1200" height="900" fill="url(#g)"/><text x="600" y="460" font-family="sans-serif" font-size="48" text-anchor="middle" fill="#fff">${title}</text></svg>`);

  PHOTOS.forEach(([category, title, src]) => {
  const item = document.createElement('li');

  item.dataset.category = category;

  item.innerHTML = `
    <button type="button" aria-label="View photo: ${title}">
      <img
        src="${src}"
        alt="${title}"
        loading="lazy"
        width="1200"
        height="900"
      >
      <span>${title}</span>
    </button>
  `;

  grid.append(item);
});

  const tiles = [...grid.children];
  const visible = () => tiles.filter((tile) => !tile.hidden);

  document.querySelector('.gallery__filters').addEventListener('click', (event) => {
    const chip = event.target.closest('button');
    if (!chip) return;
    chip.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === chip));
    tiles.forEach((tile) => {
      tile.hidden = chip.dataset.filter !== 'all' && tile.dataset.category !== chip.dataset.filter;
    });
  });

  let current = 0;
  const show = (index) => {
    const list = visible();
    current = (index + list.length) % list.length;
    const img = list[current].querySelector('img');
    viewer.querySelector('img').src = img.src;
    viewer.querySelector('img').alt = img.alt;
    viewer.querySelector('figcaption').textContent = `${img.alt}  (${current + 1} of ${list.length})`;
  };
  grid.addEventListener('click', (event) => {
    const tile = event.target.closest('li');
    if (!tile) return;
    show(visible().indexOf(tile));
    viewer.showModal();
  });
  viewer.querySelector('.lightbox__prev').addEventListener('click', () => show(current - 1));
  viewer.querySelector('.lightbox__next').addEventListener('click', () => show(current + 1));
  viewer.querySelector('.lightbox__close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); }); // click outside
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
})();

// Footer: current year
document.getElementById('year')?.replaceChildren(new Date().getFullYear());