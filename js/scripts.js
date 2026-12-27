// STARBAY // Tech Discovery Platform Interactive Scripts

window.addEventListener('DOMContentLoaded', () => {
    // 1. Top Scroll Progress Bar & Active Nav Pill
    const progressBar = document.getElementById('scrollProgress');
    const navPills = Array.from(document.querySelectorAll('.header-nav .nav-pill'));
    const sections = ['discover', 'projects', 'experience', 'achievements', 'gallery', 'connect']
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    const updateScrollState = () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        if (progressBar) {
            progressBar.style.width = `${Math.min(100, Math.max(0, percent))}%`;
        }

        // Highlight active nav item based on scroll position
        let currentId = 'discover';
        for (const sec of sections) {
            if (sec.hidden) continue;
            const rect = sec.getBoundingClientRect();
            if (rect.top <= 160) {
                currentId = sec.id;
            }
        }
        navPills.forEach((pill) => {
            const hrefId = pill.getAttribute('href')?.replace('#', '');
            pill.classList.toggle('active', hrefId === currentId);
        });
    };

    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();

    // 2. Mobile Navigation Drawer
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const headerNav = document.getElementById('headerNav');
    if (mobileMenuBtn && headerNav) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = headerNav.classList.toggle('open');
            mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
        });
        navPills.forEach((pill) => {
            pill.addEventListener('click', () => {
                headerNav.classList.remove('open');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // 3. Mouse-Follow Spotlight Glow on Cards
    const spotlightCards = document.querySelectorAll('.spotlight-card');
    spotlightCards.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
    });

    // 4. Scroll-Reveal Animation (IntersectionObserver)
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
        );
        revealEls.forEach((el) => observer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    // 5. Category Filtering & Real-Time Platform Search
    const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
    const searchInput = document.getElementById('platformSearch');
    const topicTags = Array.from(document.querySelectorAll('.topic-tag'));
    const feedItems = Array.from(document.querySelectorAll('.feed-item'));
    const categorySections = Array.from(document.querySelectorAll('.platform-section[data-category]'));
    const feedStatus = document.getElementById('feedStatus');
    const emptyState = document.getElementById('emptyState');
    const resetFilterBtn = document.getElementById('resetFilterBtn');

    let activeCategory = 'all';
    let searchQuery = '';

    const applyFilters = () => {
        const q = searchQuery.trim().toLowerCase();
        let totalVisible = 0;

        feedItems.forEach((item) => {
            const itemCat = item.dataset.category || '';
            const keywords = (item.dataset.keywords || '') + ' ' + (item.textContent || '');
            const matchesCat = activeCategory === 'all' || itemCat === activeCategory;
            const matchesSearch = !q || keywords.toLowerCase().includes(q);
            const shouldShow = matchesCat && matchesSearch;
            item.hidden = !shouldShow;
            if (shouldShow) {
                totalVisible += 1;
                item.classList.add('is-visible');
            }
        });

        categorySections.forEach((sec) => {
            const visibleInSec = sec.querySelectorAll('.feed-item:not([hidden])').length;
            sec.hidden = visibleInSec === 0;
        });

        if (emptyState) {
            emptyState.hidden = totalVisible > 0;
        }

        if (feedStatus) {
            if (!q && activeCategory === 'all') {
                feedStatus.textContent = `顯示全部 ${totalVisible} 項內容`;
            } else if (q) {
                feedStatus.textContent = `搜尋「${searchQuery.trim()}」找到 ${totalVisible} 項結果`;
            } else {
                const activeTabLabel = filterTabs.find((t) => t.dataset.filter === activeCategory)?.textContent.trim() || '';
                feedStatus.textContent = `${activeTabLabel} · 共 ${totalVisible} 項`;
            }
        }
    };

    filterTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            activeCategory = tab.dataset.filter || 'all';
            filterTabs.forEach((t) => {
                const selected = t === tab;
                t.classList.toggle('active', selected);
                t.setAttribute('aria-selected', String(selected));
            });
            applyFilters();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            applyFilters();
        });

        // Press "/" anywhere to focus search
        document.addEventListener('keydown', (e) => {
            if (e.key === '/' && document.activeElement !== searchInput && !e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                searchInput.focus();
            }
        });
    }

    topicTags.forEach((tag) => {
        tag.addEventListener('click', () => {
            const term = tag.dataset.search || '';
            if (searchInput) {
                searchInput.value = term;
                searchQuery = term;
            }
            activeCategory = 'all';
            filterTabs.forEach((t) => {
                const isAll = t.dataset.filter === 'all';
                t.classList.toggle('active', isAll);
                t.setAttribute('aria-selected', String(isAll));
            });
            applyFilters();
            document.getElementById('feedBar')?.scrollIntoView({ behavior: 'smooth' });
        });
    });

    if (resetFilterBtn) {
        resetFilterBtn.addEventListener('click', () => {
            activeCategory = 'all';
            searchQuery = '';
            if (searchInput) searchInput.value = '';
            filterTabs.forEach((t) => {
                const isAll = t.dataset.filter === 'all';
                t.classList.toggle('active', isAll);
                t.setAttribute('aria-selected', String(isAll));
            });
            applyFilters();
        });
    }

    applyFilters();

    // 6. Fullscreen Photo Lightbox
    const triggers = Array.from(document.querySelectorAll('.lightbox-trigger'));
    const modal = document.getElementById('lightboxModal');
    const modalImg = document.getElementById('lightboxImg');
    const modalCaption = document.getElementById('lightboxCaption');
    const modalCounter = document.getElementById('lightboxCounter');
    const closeBtn = document.getElementById('lightboxClose');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');

    if (modal && triggers.length > 0) {
        let currentIndex = 0;

        const showImage = (index) => {
            currentIndex = (index + triggers.length) % triggers.length;
            const trigger = triggers[currentIndex];
            modalImg.src = trigger.getAttribute('href');
            modalImg.alt = trigger.dataset.caption || '';
            modalCaption.textContent = trigger.dataset.caption || '';
            if (modalCounter) {
                modalCounter.textContent = `${currentIndex + 1} / ${triggers.length}`;
            }
        };

        const openLightbox = (index) => {
            showImage(index);
            modal.hidden = false;
            document.body.style.overflow = 'hidden';
        };

        const closeLightbox = () => {
            modal.hidden = true;
            document.body.style.overflow = '';
        };

        triggers.forEach((trigger, idx) => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                openLightbox(idx);
            });
        });

        closeBtn.addEventListener('click', closeLightbox);
        prevBtn.addEventListener('click', () => showImage(currentIndex - 1));
        nextBtn.addEventListener('click', () => showImage(currentIndex + 1));

        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeLightbox();
        });

        document.addEventListener('keydown', (e) => {
            if (modal.hidden) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
            if (e.key === 'ArrowRight') showImage(currentIndex + 1);
        });
    }
});
