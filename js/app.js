// =========================================================================
    // STATE
    // =========================================================================
    let currentSlide = 0;
    const totalSlides = SLIDES_META.length;
    let isTransitioning = false;
    let wheelCooldown = false;
    let autoplayTimer = null;
    let isAutoplaying = false;
    let soundEnabled = false;
    let motionEnabled = true;
    let activeRagStage = 0;
    let activeFilter = 'all';
    let pulseIntensity = 0;
    let audioCtx = null;

    // Subtle Web Audio API synthesizer for keynote feel
    function playTone(freq = 520, duration = 0.08, type = 'sine', gainVal = 0.03) {
      if (!soundEnabled) return;
      try {
        if (!audioCtx) {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
      } catch (e) {}
    }

    function showToast(msg) {
      const toast = document.getElementById('toast');
      document.getElementById('toastText').textContent = msg;
      toast.classList.remove('opacity-0', '-translate-y-2');
      toast.classList.add('opacity-100', 'translate-y-0');
      setTimeout(() => {
        toast.classList.add('opacity-0', '-translate-y-2');
        toast.classList.remove('opacity-100', 'translate-y-0');
      }, 2200);
    }

    function copyToClipboard(text, successMsg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopy(text, successMsg));
      } else {
        fallbackCopy(text, successMsg);
      }
    }

    function fallbackCopy(text, successMsg) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(successMsg);
      } catch (e) {
        showToast('Could not copy automatically');
      }
      document.body.removeChild(ta);
    }

// =========================================================================
    // PRESENTATION DECK LOGIC
    // =========================================================================
    function renderChapterDots() {
      const container = document.getElementById('chapterDots');
      container.innerHTML = SLIDES_META.map((s, idx) => `
        <button data-goto="${idx}" class="chapter-dot whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-lg font-mono text-[11px] transition-all flex items-center gap-1.5 ${
          idx === currentSlide
            ? 'bg-[#A3E635] text-[#09090B] font-bold shadow'
            : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#09090B]/70'
        }" aria-label="Go to slide ${s.num}: ${s.title}">
          <span>${s.num}</span>
          <span class="hidden sm:inline">${s.title}</span>
        </button>
      `).join('');

      container.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => goToSlide(parseInt(btn.dataset.goto, 10)));
      });
    }

    function renderOverviewGrid() {
      const grid = document.getElementById('overviewGrid');
      grid.innerHTML = SLIDES_META.map((s, idx) => `
        <button data-overview-goto="${idx}" class="text-left p-5 rounded-xl border transition-all ${
          idx === currentSlide
            ? 'bg-[#A3E635]/12 border-[#A3E635] text-[#FAFAFA]'
            : 'bg-[#09090B]/80 border-[#3F3F46] hover:border-[#A3E635]/70 text-[#D4D4D8]'
        }">
          <div class="flex items-center justify-between mb-2">
            <span class="font-mono text-xs font-bold ${idx === currentSlide ? 'text-[#A3E635]' : 'text-[#71717A]'}">SLIDE ${s.num}</span>
            ${idx === currentSlide ? '<span class="font-mono text-[10px] px-2 py-0.5 rounded bg-[#A3E635] text-[#09090B] font-bold">CURRENT</span>' : ''}
          </div>
          <div class="font-display font-bold text-lg text-[#FAFAFA]">${s.title}</div>
          <p class="text-xs text-[#A1A1AA] mt-1 leading-relaxed">${s.desc}</p>
        </button>
      `).join('');

      grid.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          closeModal('overviewModal');
          goToSlide(parseInt(btn.dataset.overviewGoto, 10));
        });
      });
    }

    function goToSlide(index) {
      if (isTransitioning || index === currentSlide || index < 0 || index >= totalSlides) return;
      isTransitioning = true;

      const direction = index > currentSlide ? 'next' : 'prev';
      const slides = document.querySelectorAll('.slide');
      const outgoing = slides[currentSlide];
      const incoming = slides[index];

      outgoing.classList.remove('active');
      outgoing.classList.add(direction === 'next' ? 'exit-prev' : 'exit-next');

      incoming.classList.remove('exit-prev', 'exit-next');
      incoming.classList.add('active');

      currentSlide = index;
      document.getElementById('headerSlideNum').textContent = SLIDES_META[index].num;
      document.getElementById('headerSlideTitle').textContent = SLIDES_META[index].title;

      renderChapterDots();
      triggerPulse(0.75);
      playTone(direction === 'next' ? 480 : 380, 0.09, 'triangle', 0.028);

      // Reset autoplay bar animation if running
      if (isAutoplaying) restartAutoplayBar();

      setTimeout(() => {
        outgoing.classList.remove('exit-prev', 'exit-next');
        isTransitioning = false;
      }, 520);
    }

    function nextSlide() {
      goToSlide((currentSlide + 1) % totalSlides);
    }

    function prevSlide() {
      goToSlide((currentSlide - 1 + totalSlides) % totalSlides);
    }

    function restartAutoplayBar() {
      const bar = document.getElementById('autoplayBar');
      bar.classList.remove('running');
      void bar.offsetWidth;
      bar.classList.add('running');
    }

    function toggleAutoplay() {
      const btn = document.getElementById('autoplayBtn');
      const bar = document.getElementById('autoplayBar');
      isAutoplaying = !isAutoplaying;

      if (isAutoplaying) {
        btn.innerHTML = '<i data-lucide="pause" class="w-3.5 h-3.5 text-[#A3E635]"></i>';
        btn.classList.add('border-[#A3E635]');
        restartAutoplayBar();
        autoplayTimer = setInterval(nextSlide, 7000);
        showToast('Auto-present started (7s/slide)');
      } else {
        btn.innerHTML = '<i data-lucide="play" class="w-3.5 h-3.5"></i>';
        btn.classList.remove('border-[#A3E635]');
        bar.classList.remove('running');
        bar.style.width = '0%';
        clearInterval(autoplayTimer);
        autoplayTimer = null;
        showToast('Auto-present paused');
      }
      if (window.lucide) lucide.createIcons();
    }

    // =========================================================================
    // RAG PIPELINE EXPLORER (SLIDE 03)
    // =========================================================================
    function renderRagPipeline() {
      const grid = document.getElementById('ragStageGrid');
      grid.innerHTML = RAG_STAGES.map((st, idx) => `
        <button data-rag-idx="${idx}" class="p-3 rounded-xl border text-left transition-all ${
          idx === activeRagStage
            ? 'bg-[#A3E635] text-[#09090B] border-[#A3E635] font-bold shadow-lg shadow-[#A3E635]/20'
            : 'bg-[#18181B]/80 text-[#D4D4D8] border-[#3F3F46] hover:border-[#A3E635]/70'
        }">
          <div class="font-mono text-[10px] ${idx === activeRagStage ? 'text-[#09090B]/70' : 'text-[#A3E635]'}">${st.num}</div>
          <div class="font-display font-bold text-sm mt-0.5 truncate">${st.short}</div>
        </button>
      `).join('');

      grid.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeRagStage = parseInt(btn.dataset.ragIdx, 10);
          renderRagPipeline();
          triggerPulse(0.65);
          playTone(360 + activeRagStage * 75, 0.08, 'sine', 0.025);
        });
      });

      const cur = RAG_STAGES[activeRagStage];
      document.getElementById('ragStageBadge').textContent = `STAGE ${cur.num}`;
      document.getElementById('ragStageTag').textContent = cur.tag;
      document.getElementById('ragStageTitle').textContent = cur.title;
      document.getElementById('ragStageDesc').textContent = cur.desc;
      document.getElementById('ragStageCode').textContent = cur.code;
      document.getElementById('ragStageTools').innerHTML = cur.tools
        .map((t) => `<span class="px-2.5 py-1 rounded-md bg-[#09090B] border border-[#3F3F46] font-mono text-[11px] text-[#A3E635]">${t}</span>`)
        .join('');
    }

    // =========================================================================
    // PROJECTS GRID & MODAL (SLIDE 04)
    // =========================================================================
    function renderProjects() {
      const grid = document.getElementById('projectsGrid');
      const filtered = activeFilter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === activeFilter);

      grid.innerHTML = filtered.map((p) => `
        <article class="carbon-card tilt-card rounded-2xl p-5 flex flex-col justify-between cursor-pointer group" data-project-id="${p.id}">
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded ${
                p.lang === 'Python'
                  ? 'bg-[#A3E635]/15 text-[#A3E635] border border-[#A3E635]/40'
                  : 'bg-[#09090B] text-[#D4D4D8] border border-[#3F3F46]'
              }">${p.lang}</span>
              ${p.stars > 0
                ? `<span class="font-mono text-[11px] text-[#A3E635] inline-flex items-center gap-1"><i data-lucide="star" class="w-3 h-3 fill-[#A3E635]"></i> ${p.stars}</span>`
                : `<i data-lucide="arrow-up-right" class="w-4 h-4 text-[#71717A] group-hover:text-[#A3E635] transition-colors"></i>`
              }
            </div>
            <h3 class="font-display font-bold text-lg text-[#FAFAFA] group-hover:text-[#A3E635] transition-colors leading-snug">
              ${p.displayName}
            </h3>
            <p class="text-xs text-[#A1A1AA] mt-2 leading-relaxed line-clamp-3">
              ${p.desc}
            </p>
          </div>

          <div class="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-[#3F3F46]/60">
            ${p.tags.slice(0, 3).map((t) => `<span class="font-mono text-[10px] px-2 py-0.5 rounded bg-[#09090B] text-[#A1A1AA] border border-[#27272A]">${t}</span>`).join('')}
          </div>
        </article>
      `).join('');

      if (window.lucide) lucide.createIcons();

      // Attach click + 3D tilt hover
      grid.querySelectorAll('.tilt-card').forEach((card) => {
        card.addEventListener('click', () => {
          const proj = PROJECTS.find((p) => p.id === card.dataset.projectId);
          if (proj) openProjectModal(proj);
        });

        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(700px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-3px)`;
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
        });
      });
    }

    function openProjectModal(proj) {
      document.getElementById('modalLang').textContent = proj.lang;
      document.getElementById('modalStars').innerHTML = proj.stars > 0
        ? `<i data-lucide="star" class="w-3 h-3 text-[#A3E635] fill-[#A3E635]"></i> ${proj.stars} star`
        : 'Public Repo';
      document.getElementById('modalTitle').textContent = proj.displayName;
      document.getElementById('modalDesc').textContent = proj.desc;
      document.getElementById('modalTags').innerHTML = proj.tags
        .map((t) => `<span class="font-mono text-[11px] px-2.5 py-1 rounded-md bg-[#09090B] border border-[#3F3F46] text-[#A3E635]">${t}</span>`)
        .join('');
      document.getElementById('modalLink').href = proj.url;

      const modal = document.getElementById('projectModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      if (window.lucide) lucide.createIcons();
      triggerPulse(0.6);
      playTone(580, 0.08, 'sine', 0.025);
    }

    function openOverviewModal() {
      renderOverviewGrid();
      const modal = document.getElementById('overviewModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      playTone(440, 0.07, 'sine', 0.022);
    }

    function closeModal(id) {
      const modal = document.getElementById(id);
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    // =========================================================================
    // EVENT LISTENERS & INIT
    // =========================================================================
    function bindEvents() {
      document.getElementById('brandHomeBtn').addEventListener('click', () => goToSlide(0));
      document.getElementById('prevSlideBtn').addEventListener('click', prevSlide);
      document.getElementById('nextSlideBtn').addEventListener('click', nextSlide);
      document.getElementById('autoplayBtn').addEventListener('click', toggleAutoplay);
      document.getElementById('overviewBtn').addEventListener('click', openOverviewModal);
      document.getElementById('closeProjectModal').addEventListener('click', () => closeModal('projectModal'));
      document.getElementById('closeOverviewModal').addEventListener('click', () => closeModal('overviewModal'));

      // Close modals on backdrop click
      ['projectModal', 'overviewModal'].forEach((id) => {
        document.getElementById(id).addEventListener('click', (e) => {
          if (e.target.id === id) closeModal(id);
        });
      });

      // CTA goto buttons
      document.querySelectorAll('[data-goto]').forEach((btn) => {
        btn.addEventListener('click', () => goToSlide(parseInt(btn.dataset.goto, 10)));
      });

      // Sound toggle
      document.getElementById('soundToggleBtn').addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        const btn = document.getElementById('soundToggleBtn');
        btn.innerHTML = `<i data-lucide="${soundEnabled ? 'volume-2' : 'volume-x'}" class="w-4 h-4"></i>`;
        btn.classList.toggle('text-[#A3E635]', soundEnabled);
        btn.classList.toggle('text-[#A1A1AA]', !soundEnabled);
        if (window.lucide) lucide.createIcons();
        if (soundEnabled) playTone(640, 0.08, 'sine', 0.03);
        showToast(soundEnabled ? 'Presentation SFX enabled' : 'Sound muted');
      });

      // Motion toggle
      document.getElementById('motionToggleBtn').addEventListener('click', () => {
        motionEnabled = !motionEnabled;
        const btn = document.getElementById('motionToggleBtn');
        btn.classList.toggle('text-[#A3E635]', motionEnabled);
        btn.classList.toggle('text-[#71717A]', !motionEnabled);
        showToast(motionEnabled ? '3D motion enabled' : '3D motion paused');
      });

      // RAG Pipeline nav buttons
      document.getElementById('ragPrevBtn').addEventListener('click', () => {
        activeRagStage = (activeRagStage - 1 + RAG_STAGES.length) % RAG_STAGES.length;
        renderRagPipeline();
        triggerPulse(0.6);
        playTone(360 + activeRagStage * 70, 0.08, 'sine', 0.024);
      });
      document.getElementById('ragNextBtn').addEventListener('click', () => {
        activeRagStage = (activeRagStage + 1) % RAG_STAGES.length;
        renderRagPipeline();
        triggerPulse(0.6);
        playTone(360 + activeRagStage * 70, 0.08, 'sine', 0.024);
      });
      document.getElementById('ragPulseBtn').addEventListener('click', () => {
        triggerPulse(1.4);
        playTone(720, 0.14, 'sawtooth', 0.022);
      });

      // Project filter buttons
      document.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeFilter = btn.dataset.filter;
          document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('pill-active'));
          btn.classList.add('pill-active');
          renderProjects();
          triggerPulse(0.45);
          playTone(520, 0.06, 'triangle', 0.02);
        });
      });

      // Stack domain cards interactive focus
      document.querySelectorAll('.stack-card').forEach((card) => {
        card.addEventListener('click', () => {
          const map = { ai: 'Data Science, ML & RAG', frontend: 'Frontend & UI/UX', backend: 'Backend & Tooling' };
          const key = card.dataset.stack;
          document.getElementById('stackFocusLabel').textContent = map[key] || 'All Domains';
          document.querySelectorAll('.stack-card').forEach((c) => c.classList.remove('border-[#A3E635]'));
          card.classList.add('border-[#A3E635]');
          triggerPulse(1.0);
          playTone(key === 'ai' ? 620 : key === 'frontend' ? 500 : 420, 0.09, 'sine', 0.026);
        });
      });

      // Copy handle & Copy brief
      document.getElementById('copyHandleBtn').addEventListener('click', () => {
        copyToClipboard('@TheMaryamIsmail', 'Copied @TheMaryamIsmail');
      });

      document.getElementById('copyBriefBtn').addEventListener('click', () => {
        const name = document.getElementById('briefName').value.trim() || 'there';
        const type = document.getElementById('briefType').value;
        const idea = document.getElementById('briefIdea').value.trim() || 'Would love to collaborate on an upcoming build.';
        const brief = `Hi Maryam,\n\nI'm ${name}. I checked out your portfolio and GitHub (@TheMaryamIsmail) and wanted to reach out regarding a ${type} project.\n\nDetails: ${idea}\n\nLooking forward to connecting!`;
        copyToClipboard(brief, 'Brief copied! Ready to send on LinkedIn.');
      });

      // Keyboard navigation
      window.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;

        if (e.key === 'Escape') {
          closeModal('projectModal');
          closeModal('overviewModal');
          return;
        }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
          e.preventDefault();
          nextSlide();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          prevSlide();
        } else if (e.key >= '1' && e.key <= '6') {
          goToSlide(parseInt(e.key, 10) - 1);
        }
      });

      // Debounced wheel navigation (ignores inner scroll areas unless at edge)
      window.addEventListener('wheel', (e) => {
        const modalOpen = !document.getElementById('projectModal').classList.contains('hidden') ||
                          !document.getElementById('overviewModal').classList.contains('hidden');
        if (modalOpen || wheelCooldown) return;

        const scrollArea = e.target.closest('.slide-scroll-area');
        if (scrollArea && scrollArea.scrollHeight > scrollArea.clientHeight + 4) {
          const atBottom = scrollArea.scrollTop + scrollArea.clientHeight >= scrollArea.scrollHeight - 4;
          const atTop = scrollArea.scrollTop <= 4;
          if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) return;
        }

        if (Math.abs(e.deltaY) > 32) {
          wheelCooldown = true;
          if (e.deltaY > 0) nextSlide();
          else prevSlide();
          setTimeout(() => { wheelCooldown = false; }, 650);
        }
      }, { passive: true });

      // Touch swipe navigation
      let touchStartX = 0;
      let touchStartY = 0;
      window.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
      }, { passive: true });
      window.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].screenX - touchStartX;
        const dy = e.changedTouches[0].screenY - touchStartY;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) nextSlide();
          else prevSlide();
        }
      }, { passive: true });
    }

    window.addEventListener('DOMContentLoaded', () => {
      renderChapterDots();
      renderRagPipeline();
      renderProjects();
      bindEvents();
      initThreeJS();
      if (window.lucide) lucide.createIcons();
    });
