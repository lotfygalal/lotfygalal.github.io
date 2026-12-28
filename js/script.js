document.addEventListener('DOMContentLoaded', () => {
    const pageProgress = document.getElementById('pageProgress');
    const mobileToggle = document.getElementById('mobileToggle');
    const navMenu = document.querySelector('.nav-menu');
    const navBar = document.querySelector('.top-nav');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const sections = Array.from(document.querySelectorAll('.section'));
    const typewriter = document.getElementById('typewriter');
    const modal = document.getElementById('projectModal');
    const modalImage = document.getElementById('modalImage');
    const modalCaption = document.getElementById('modalCaption');
    const modalCounter = document.getElementById('modalCounter');
    const modalClose = modal ? modal.querySelector('.modal-close') : null;
    const prevBtn = document.getElementById('prevImage');
    const nextBtn = document.getElementById('nextImage');
    const zoomBtn = document.getElementById('zoomImage');
    const profileImage = document.getElementById('profileImage');
    const HEADER_OFFSET = 96;

    let currentImages = [];
    let currentIndex = 0;
    let currentTitle = '';
    let lastFocused = null;
    let programmaticScrollUntil = 0;

    if (typeof VanillaTilt !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
        VanillaTilt.init(document.querySelectorAll('.glass-card, .project-card'), {
            max: 8, speed: 350, glare: false, scale: 1.01
        });
    }

    function updatePageProgress() {
        if (!pageProgress) return;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const width = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
        pageProgress.style.width = `${Math.min(width, 100)}%`;
    }

    function setActiveSection(id) {
        sections.forEach((sec) => sec.classList.toggle('active', sec.id === id));
        navLinks.forEach((link) => {
            const isActive = link.getAttribute('data-section') === id;
            link.classList.toggle('active', isActive);
            if (isActive) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
    }

    // Deterministic scroll-spy: exactly one active section = last section
    // whose top has passed the header line (or the last at page bottom).
    let sectionOffsets = [];
    function cacheSectionOffsets() {
        sectionOffsets = sections.map((sec) => sec.offsetTop);
    }
    function updateScrollSpy() {
        if (!sections.length) return;
        if (!sectionOffsets.length) cacheSectionOffsets();
        const line = window.scrollY + HEADER_OFFSET + 8;
        let current = sections[0];
        sections.forEach((sec, i) => { if (sectionOffsets[i] <= line) current = sec; });
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
            current = sections[sections.length - 1];
        }
        setActiveSection(current.id);
        if (Date.now() > programmaticScrollUntil && window.location.hash !== `#${current.id}`) {
            history.replaceState(null, '', `#${current.id}`);
        }
    }

    function scrollToSection(id, push) {
        const targetEl = document.getElementById(id);
        if (!targetEl) return;
        programmaticScrollUntil = Date.now() + 900;
        setActiveSection(id);
        if (push && window.location.hash !== `#${id}`) {
            history.pushState(null, '', `#${id}`);
        }
        if (id === 'home') {
            if (window.lenis) window.lenis.scrollTo(0, { duration: 0.7 });
            else window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (window.lenis) {
            window.lenis.scrollTo(targetEl, { offset: -HEADER_OFFSET, duration: 0.7 });
        } else {
            window.scrollTo({ top: Math.max(0, targetEl.offsetTop - HEADER_OFFSET), behavior: 'smooth' });
        }
        window.setTimeout(updateScrollSpy, 950);
    }

    function closeMobileMenu() {
        if (navMenu) navMenu.classList.remove('open');
        if (mobileToggle) {
            mobileToggle.setAttribute('aria-expanded', 'false');
            mobileToggle.setAttribute('aria-label', 'Open navigation menu');
            const icon = mobileToggle.querySelector('i');
            if (icon) icon.className = 'fas fa-bars';
        }
    }

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            const open = navMenu.classList.toggle('open');
            mobileToggle.setAttribute('aria-expanded', String(open));
            mobileToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
            const icon = mobileToggle.querySelector('i');
            if (icon) icon.className = open ? 'fas fa-times' : 'fas fa-bars';
        });
    }

    // All in-page anchors: nav, hero CTAs, orbiting skill icons.
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        const id = link.getAttribute('data-section') || link.getAttribute('data-go-section') ||
            (link.getAttribute('href') || '').slice(1);
        if (!id || !document.getElementById(id)) return;
        link.addEventListener('click', (event) => {
            event.preventDefault();
            closeMobileMenu();
            scrollToSection(id, true);
        });
    });

    // Back / forward retraces sections.
    window.addEventListener('popstate', () => {
        const id = window.location.hash.slice(1);
        if (id && document.getElementById(id)) scrollToSection(id, false);
        else scrollToSection('home', false);
    });

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
            scrollTicking = false;
            updatePageProgress();
            if (navBar) navBar.classList.toggle('nav-scrolled', window.scrollY > 20);
            updateScrollSpy();
        });
    }, { passive: true });
    let resizeTimer = 0;
    window.addEventListener('resize', () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => { cacheSectionOffsets(); updateScrollSpy(); }, 150);
    }, { passive: true });
    window.addEventListener('load', cacheSectionOffsets);

    if (typewriter && !typewriter.dataset.started) {
        typewriter.dataset.started = '1';
        const titles = ['QA Testing Engineer', 'Automation Testing Engineer', 'Web, Mobile, and API Specialist'];
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            typewriter.textContent = titles[0];
        } else {
        let titleIndex = 0, charIndex = 0, isDeleting = false;
        (function type() {
            if (document.hidden) { setTimeout(type, 600); return; }
            const currentTitle = titles[titleIndex];
            typewriter.textContent = currentTitle.substring(0, charIndex);
            if (!isDeleting && charIndex < currentTitle.length) { charIndex += 1; setTimeout(type, 85); return; }
            if (!isDeleting && charIndex === currentTitle.length) { isDeleting = true; setTimeout(type, 1800); return; }
            if (isDeleting && charIndex > 0) { charIndex -= 1; setTimeout(type, 40); return; }
            isDeleting = false; titleIndex = (titleIndex + 1) % titles.length; setTimeout(type, 350);
        })();
        }
    }

    /* ---------- Project lightbox ---------- */
    function renderModalImage() {
        if (!currentImages.length) return;
        modalImage.src = currentImages[currentIndex];
        modalImage.alt = `${currentTitle} screenshot ${currentIndex + 1} of ${currentImages.length}`;
        modalImage.classList.remove('zoomed');
        if (zoomBtn) { zoomBtn.setAttribute('aria-pressed', 'false'); zoomBtn.setAttribute('aria-label', 'Zoom image'); }
        if (modalCaption) modalCaption.textContent = currentTitle;
        if (modalCounter) modalCounter.textContent = `${currentIndex + 1} / ${currentImages.length}`;
    }

    function openGallery(link) {
        currentImages = (link.getAttribute('data-images') || '').split(',').map((s) => s.trim()).filter(Boolean);
        if (!currentImages.length || !modal) return;
        const card = link.closest('.project-card');
        currentTitle = link.getAttribute('data-title') ||
            (card && card.querySelector('.project-title') ? card.querySelector('.project-title').textContent.trim() : 'Project');
        currentIndex = 0;
        lastFocused = document.activeElement;
        renderModalImage();
        modal.hidden = false;
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
        if (modalClose) modalClose.focus();
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove('open');
        modal.hidden = true;
        document.body.style.overflow = '';
        if (lastFocused && lastFocused.focus) lastFocused.focus();
    }

    function stepModal(step) {
        if (!currentImages.length) return;
        currentIndex = (currentIndex + step + currentImages.length) % currentImages.length;
        renderModalImage();
    }

    document.querySelectorAll('.open-modal').forEach((link) => {
        link.addEventListener('click', (event) => { event.preventDefault(); openGallery(link); });
    });
    document.querySelectorAll('.project-image').forEach((img) => {
        const card = img.closest('.project-card');
        const link = card ? card.querySelector('.open-modal') : null;
        if (!link) return;
        img.addEventListener('click', () => openGallery(link));
        img.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openGallery(link); }
        });
    });
    if (prevBtn) prevBtn.addEventListener('click', () => stepModal(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepModal(1));
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modal) modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
    function toggleZoom() {
        const zoomed = modalImage.classList.toggle('zoomed');
        if (zoomBtn) {
            zoomBtn.setAttribute('aria-pressed', String(zoomed));
            zoomBtn.setAttribute('aria-label', zoomed ? 'Reset image zoom' : 'Zoom image');
        }
    }
    if (zoomBtn) zoomBtn.addEventListener('click', toggleZoom);
    if (modalImage) modalImage.addEventListener('click', toggleZoom);

    /* ---------- Experience popup ---------- */
    const EXPERIENCE = {
        bugzy: {
            title: 'Bugzy',
            subtitle: 'QA & Automation Testing Engineer (Part Time - Remote)',
            location: 'Saudi Arabia',
            points: [
                'Joined Bugzy when it was a simple bug-tracking tool and tested it as it grew into a complete project-management platform.',
                'Covered the full defect lifecycle, from reporting and tracking to fixing, retesting, and release.',
                'Tested integrations with applications such as Asana, ClickUp, Jira, Trello, Azure DevOps, and others.',
                'Performed performance testing and built test automation.',
                'Used AI generation with Antigravity and AI agents to support testing work.'
            ]
        },
        pemo: {
            title: 'Pemo',
            subtitle: 'QA Engineer (Remote)',
            location: 'UAE',
            points: [
                'Tested web and mobile features in an Agile environment.',
                'Designed and executed test cases covering functional and regression testing.',
                'Performed API testing and validated responses against business requirements.',
                'Reported, tracked, and retested defects until closure.'
            ]
        },
        schaduf: {
            title: 'Schaduf',
            subtitle: 'Embedded Software Engineer (On-site)',
            location: 'Maadi, Egypt',
            points: [
                'Started my career as an embedded systems developer before moving into software testing.',
                'This background gave me a deeper understanding of how systems work internally, which strengthens the way I test software today.'
            ]
        }
    };
    const expModal = document.getElementById('expModal');
    const expTitle = document.getElementById('expModalTitle');
    const expSubtitle = document.getElementById('expModalSubtitle');
    const expLocation = document.getElementById('expModalLocation');
    const expList = document.getElementById('expModalList');
    const expClose = document.getElementById('expModalClose');

    function openExp(key) {
        const data = EXPERIENCE[key];
        if (!data || !expModal) return;
        expTitle.textContent = data.title;
        expSubtitle.textContent = data.subtitle;
        if (expLocation) expLocation.innerHTML = '<i class="fas fa-map-marker-alt" aria-hidden="true"></i> ' + data.location;
        expList.innerHTML = '';
        data.points.forEach((point) => {
            const li = document.createElement('li');
            li.textContent = point;
            expList.appendChild(li);
        });
        lastFocused = document.activeElement;
        expModal.hidden = false;
        document.body.style.overflow = 'hidden';
        if (expClose) expClose.focus();
    }
    function closeExp() {
        if (!expModal) return;
        expModal.hidden = true;
        document.body.style.overflow = '';
        if (lastFocused && lastFocused.focus) lastFocused.focus();
    }
    document.querySelectorAll('.exp-card').forEach((card) => {
        card.addEventListener('click', () => openExp(card.getAttribute('data-exp')));
        card.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openExp(card.getAttribute('data-exp'));
            }
        });
    });
    if (expClose) expClose.addEventListener('click', closeExp);
    if (expModal) expModal.addEventListener('click', (event) => { if (event.target === expModal) closeExp(); });

    document.addEventListener('keydown', (event) => {
        if (expModal && !expModal.hidden) {
            if (event.key === 'Escape') closeExp();
            return;
        }
        if (!modal || modal.hidden) return;
        if (event.key === 'Escape') closeModal();
        if (event.key === 'ArrowLeft') stepModal(-1);
        if (event.key === 'ArrowRight') stepModal(1);
        if (event.key === 'Tab') {
            const focusables = Array.from(modal.querySelectorAll('button'));
            if (!focusables.length) return;
            const first = focusables[0], last = focusables[focusables.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
    });

    if (profileImage && window.matchMedia('(hover: hover)').matches) {
        profileImage.addEventListener('mousemove', (event) => {
            const rect = profileImage.getBoundingClientRect();
            const rotateY = ((event.clientX - rect.left) / rect.width - 0.5) * 7;
            const rotateX = ((event.clientY - rect.top) / rect.height - 0.5) * -7;
            profileImage.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });
        profileImage.addEventListener('mouseleave', () => { profileImage.style.transform = ''; });
    }

    document.body.classList.add('loaded');
    updatePageProgress();
    if (navBar) navBar.classList.toggle('nav-scrolled', window.scrollY > 20);

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof AOS !== 'undefined' && finePointer && !reducedMotion && window.innerWidth > 768) {
        AOS.init({ once: true, offset: 50, disable: 'mobile' });
    }
    if (typeof Lenis !== 'undefined' && finePointer && !reducedMotion) {
        const lenis = new Lenis({ duration: 0.7, smoothWheel: true, smoothTouch: false });
        window.lenis = lenis;
        (function raf(time) {
            if (!document.hidden) lenis.raf(time);
            requestAnimationFrame(raf);
        })(performance.now());
    }

    // Land on the section named in the URL (shared links), else Home.
    const initialId = window.location.hash.slice(1);
    if (initialId && initialId !== 'home' && document.getElementById(initialId)) {
        window.setTimeout(() => scrollToSection(initialId, false), 60);
    } else {
        updateScrollSpy();
    }
});
