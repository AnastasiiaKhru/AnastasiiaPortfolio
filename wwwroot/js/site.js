document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.classList.add('js-enhanced');

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDemoPage = /Demo|PlayZone|GymCrm|Liquor|Cake|ArtStudio|Snake|Maze|WP/i.test(window.location.pathname);

    const escapeHtml = (value) => value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const revealAfterTypewriter = (el) => {
        // Portrait signature: only unlock the role under the photo.
        if (el.classList.contains('hero-portrait-signature')) {
            const caption = el.closest('.hero-portrait-caption');
            caption?.querySelectorAll('[data-motion-after-signature]').forEach((node) => {
                node.classList.add('motion-after-signature');
            });
            return;
        }

        const scope = el.closest('.hero-section, .page-header') || document;
        scope.querySelectorAll('[data-motion-after-typewriter]').forEach((node, index) => {
            node.classList.add('motion-after-typewriter');
            node.style.setProperty('--motion-delay', `${index * 110 + 90}ms`);
        });

        const floatTarget = document.querySelector('[data-motion-float]');
        if (floatTarget) {
            floatTarget.classList.add('motion-float-in');
        }
    };

    const revealStaggeredMotion = (scope = document) => {
        scope.querySelectorAll('[data-motion-after-typewriter]').forEach((node, index) => {
            node.classList.add('motion-after-typewriter');
            node.style.setProperty('--motion-delay', `${index * 110 + 90}ms`);
        });

        const floatTarget = scope.querySelector('[data-motion-float]');
        if (floatTarget) {
            floatTarget.classList.add('motion-float-in');
        }
    };

    const initRotatingWords = () => {
        document.querySelectorAll('[data-rotate-words]').forEach((container) => {
            const words = (container.getAttribute('data-rotate-words') || '')
                .split('|')
                .map((word) => word.trim())
                .filter(Boolean);

            if (!words.length) return;

            const headline = container.closest('.hero-headline');
            const wordSample = container.querySelector('.hero-rotate__word') || headline;
            const measure = document.createElement('span');
            measure.setAttribute('aria-hidden', 'true');
            measure.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;pointer-events:none;';
            if (wordSample) {
                const styles = window.getComputedStyle(wordSample);
                measure.style.font = styles.font;
                measure.style.letterSpacing = styles.letterSpacing;
                measure.style.fontWeight = styles.fontWeight;
            }
            document.body.appendChild(measure);

            const setRotateWidth = () => {
                container.style.fontSize = '';
                container.style.width = 'auto';
                const sample = headline || wordSample;
                if (sample) {
                    const styles = window.getComputedStyle(sample);
                    measure.style.font = styles.font;
                    measure.style.letterSpacing = styles.letterSpacing;
                    measure.style.fontWeight = styles.fontWeight;
                }

                let maxWidth = 0;
                words.forEach((word) => {
                    measure.textContent = word;
                    maxWidth = Math.max(maxWidth, measure.offsetWidth);
                });

                const needed = Math.ceil(maxWidth * 1.03) + 10;
                const available = headline ? headline.clientWidth : needed;
                if (available > 32 && needed > available) {
                    const fit = (available - 8) / needed;
                    container.style.fontSize = `${Math.max(fit, 0.68)}em`;
                    container.style.width = `${available}px`;
                    return;
                }

                container.style.width = `${needed}px`;
            };

            setRotateWidth();
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(setRotateWidth);
            }

            let index = 0;
            const firstWord = container.querySelector('.hero-rotate__word');
            if (firstWord) {
                firstWord.textContent = words[0];
            }

            if (prefersReduced || words.length <= 1) return;

            window.addEventListener('resize', setRotateWidth, { passive: true });

            window.setInterval(() => {
                const current = container.querySelector('.hero-rotate__word.is-active');
                if (!current) return;

                current.classList.remove('is-active');
                current.classList.add('is-exiting');

                window.setTimeout(() => {
                    index = (index + 1) % words.length;
                    current.remove();

                    const next = document.createElement('span');
                    next.className = 'hero-rotate__word is-active';
                    next.textContent = words[index];
                    container.appendChild(next);
                }, 520);
            }, 3600);
        });
    };

    const initHomeHeroMotion = () => {
        if (!document.body.classList.contains('page-home')) return;

        window.setTimeout(() => {
            const hero = document.querySelector('.hero-section');
            if (hero) revealStaggeredMotion(hero);
        }, prefersReduced ? 0 : 480);
    };

    const initPreviewReveal = () => {
        const previews = document.querySelectorAll('.project-card__preview');
        if (!previews.length) return;

        const revealPreview = (preview) => {
            preview.classList.add('is-revealed');
        };

        previews.forEach((preview, index) => {
            preview.classList.add('preview-reveal');
            preview.style.setProperty('--preview-reveal-delay', `${Math.min(index % 8, 7) * 70}ms`);
        });

        if (prefersReduced) {
            previews.forEach(revealPreview);
            return;
        }

        const isInViewport = (el) => {
            const rect = el.getBoundingClientRect();
            return rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
        };

        const previewObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                revealPreview(entry.target);
                previewObserver.unobserve(entry.target);
            });
        }, { threshold: 0.05, rootMargin: '0px 0px 8% 0px' });

        previews.forEach((preview) => {
            if (isInViewport(preview)) {
                revealPreview(preview);
            } else {
                previewObserver.observe(preview);
            }
        });
    };

    const initSignatureTypewriter = () => {
        document.querySelectorAll('[data-signature-typewriter]').forEach((el) => {
            const first = (el.getAttribute('data-signature-first') || '').trim();
            const last = (el.getAttribute('data-signature-last') || '').trim();
            const speed = parseInt(el.getAttribute('data-typewriter-speed') || '54', 10);
            const delay = parseInt(el.getAttribute('data-typewriter-delay') || '220', 10);

            if (!first && !last) return;

            el.classList.add('is-signature-typing');
            el.setAttribute('aria-label', `${first} ${last}`.trim());

            if (prefersReduced) {
                el.innerHTML = `
                    <span class="signature-type-line">${escapeHtml(first)}</span>
                    <span class="signature-type-line">${escapeHtml(last)}</span>
                `;
                el.classList.add('typewriter-complete');
                revealAfterTypewriter(el);
                return;
            }

            // Only the first-name line exists until it finishes — then last name is added.
            el.innerHTML = `
                <span class="signature-type-line" data-signature-line="first">
                    <span class="signature-type-output"></span><span class="typewriter-cursor" aria-hidden="true"></span>
                </span>
            `;

            const firstLine = el.querySelector('[data-signature-line="first"]');
            const firstOut = firstLine.querySelector('.signature-type-output');
            let cursor = firstLine.querySelector('.typewriter-cursor');

            const typeWord = (word, output, onDone) => {
                let i = 0;
                output.textContent = '';
                const step = () => {
                    if (i >= word.length) {
                        onDone();
                        return;
                    }
                    output.textContent += word.charAt(i);
                    i += 1;
                    window.setTimeout(step, speed + 18 + Math.random() * 28);
                };
                step();
            };

            window.setTimeout(() => {
                typeWord(first, firstOut, () => {
                    if (cursor) cursor.remove();

                    const lastLine = document.createElement('span');
                    lastLine.className = 'signature-type-line';
                    lastLine.setAttribute('data-signature-line', 'last');
                    lastLine.innerHTML = '<span class="signature-type-output"></span><span class="typewriter-cursor" aria-hidden="true"></span>';
                    el.appendChild(lastLine);

                    const lastOut = lastLine.querySelector('.signature-type-output');
                    cursor = lastLine.querySelector('.typewriter-cursor');

                    window.setTimeout(() => {
                        typeWord(last, lastOut, () => {
                            cursor?.classList.add('is-done');
                            el.classList.add('typewriter-complete');
                            window.setTimeout(() => cursor?.remove(), 1200);
                            revealAfterTypewriter(el);
                        });
                    }, 180);
                });
            }, delay);
        });
    };

    const initTypewriters = () => {
        const formatTypewriterHtml = (value) => escapeHtml(value).replace(/\n/g, '<br>');

        document.querySelectorAll('[data-typewriter]').forEach((el, index) => {
            const rawText = (el.getAttribute('data-typewriter-text') || el.textContent || '').trim();
            const text = rawText.replace(/\\n/g, '\n').replace(/\|/g, '\n');
            const speed = parseInt(el.getAttribute('data-typewriter-speed') || '52', 10);
            const delay = parseInt(el.getAttribute('data-typewriter-delay') || String(220 + index * 60), 10);

            if (!text) return;

            el.textContent = '';

            if (prefersReduced) {
                el.innerHTML = formatTypewriterHtml(text);
                el.classList.add('typewriter-complete');
                revealAfterTypewriter(el);
                return;
            }

            el.classList.add('typewriter-host');
            el.setAttribute('aria-label', text.replace(/\n+/g, ' '));
            el.innerHTML = `
                <span class="typewriter-measure" aria-hidden="true">${formatTypewriterHtml(text)}</span>
                <span class="typewriter-line">
                    <span class="typewriter-output"></span><span class="typewriter-cursor" aria-hidden="true"></span>
                </span>
            `;

            const output = el.querySelector('.typewriter-output');
            const cursor = el.querySelector('.typewriter-cursor');
            let charIndex = 0;

            const typeNext = () => {
                if (charIndex < text.length) {
                    output.innerHTML = formatTypewriterHtml(text.slice(0, charIndex + 1));
                    charIndex += 1;
                    const currentChar = text.charAt(charIndex - 1);
                    const pause = currentChar === '\n' ? speed * 3.2
                        : currentChar === '.' || currentChar === '—' ? speed * 2.8
                        : currentChar === ',' || currentChar === ' ' ? speed * 1.35
                        : speed;
                    window.setTimeout(typeNext, pause + Math.random() * 16);
                    return;
                }

                cursor.classList.add('is-done');
                el.classList.add('typewriter-complete');
                window.setTimeout(() => cursor.remove(), 1200);
                revealAfterTypewriter(el);
            };

            window.setTimeout(() => requestAnimationFrame(typeNext), delay);
        });

        document.querySelectorAll('[data-motion-before-typewriter]').forEach((el) => {
            if (prefersReduced) {
                el.classList.add('motion-before-typewriter');
                return;
            }
            window.setTimeout(() => el.classList.add('motion-before-typewriter'), 80);
        });
    };

    const initMagneticButtons = () => {
        if (prefersReduced) return;

        const magneticSelector = '.hero-btn-group .btn, .hero-section .social-link, .page-header .btn, .filter-btn, .btn-primary, .home-stats__filter-btn, .home-stats__skills-link, .skills-jump-nav__btn, .quick-action, .social-btn';
        document.querySelectorAll(magneticSelector).forEach((btn) => {
            btn.addEventListener('mousemove', (event) => {
                const rect = btn.getBoundingClientRect();
                const x = event.clientX - rect.left - rect.width / 2;
                const y = event.clientY - rect.top - rect.height / 2;
                btn.style.setProperty('--magnetic-x', `${x * 0.16}px`);
                btn.style.setProperty('--magnetic-y', `${y * 0.2}px`);
                btn.classList.add('is-magnetic');
            });

            btn.addEventListener('mouseleave', () => {
                btn.classList.remove('is-magnetic');
                btn.style.removeProperty('--magnetic-x');
                btn.style.removeProperty('--magnetic-y');
            });
        });
    };

    const initScrollTextFade = () => {
        if (prefersReduced) return;

        document.querySelectorAll('.page-header__lead:not([data-motion-after-typewriter])').forEach((lead) => {
            const header = lead.closest('.page-header');
            if (!header) return;

            window.addEventListener('scroll', () => {
                const rect = header.getBoundingClientRect();
                const progress = Math.min(1, Math.max(0, (120 - rect.top) / 180));
                lead.style.opacity = String(1 - progress * 0.35);
                lead.style.transform = `translateY(${progress * 10}px)`;
            }, { passive: true });
        });
    };

    const initStoryScroll = () => {
        const steps = document.querySelectorAll('.story-step[data-story-step]');
        const panels = document.querySelectorAll('.story-scroll__panel[data-story-panel]');
        if (!steps.length || !panels.length) return;

        const activate = (id) => {
            steps.forEach((step) => step.classList.toggle('is-active', step.dataset.storyStep === id));
            panels.forEach((panel) => panel.classList.toggle('is-active', panel.dataset.storyPanel === id));
        };

        if (prefersReduced) {
            activate(steps[0].dataset.storyStep);
            return;
        }

        const storyObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                activate(entry.target.dataset.storyStep);
            });
        }, { threshold: 0.55, rootMargin: '-18% 0px -32% 0px' });

        steps.forEach((step) => {
            storyObserver.observe(step);
            const activateFromInteraction = () => activate(step.dataset.storyStep);
            step.addEventListener('click', activateFromInteraction);
            step.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    activateFromInteraction();
                }
            });
        });
    };

    const initProjectFilters = () => {
        const filterBtns = document.querySelectorAll('.projects-filter .filter-btn');
        const cards = document.querySelectorAll('.project-card-modern[data-category]');
        if (!filterBtns.length || !cards.length) return;

        const applyFilter = (category, updateUrl = true) => {
            let visible = 0;
            const groups = {
                design: ['design', 'content'],
                content: ['design', 'content']
            };
            const accepted = groups[category] || [category];
            cards.forEach((card) => {
                const categories = (card.dataset.category || '').split(' ').filter(Boolean);
                const match = category === 'all' || categories.some((item) => accepted.includes(item));
                card.classList.toggle('filtered-out', !match);
                card.style.animationDelay = match ? `${visible++ * 0.06}s` : '0s';
            });

            filterBtns.forEach((btn) => {
                const isActive = btn.dataset.filter === category;
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            if (!updateUrl) return;
            const url = new URL(window.location.href);
            if (category === 'all') {
                url.searchParams.delete('filter');
            } else {
                url.searchParams.set('filter', category);
            }
            window.history.replaceState({}, '', url);

            const header = document.querySelector('.page-projects .page-header');
            const filter = document.querySelector('.projects-filter');
            const anchor = header || filter;
            if (!anchor) return;
            const top = anchor.getBoundingClientRect().bottom + window.scrollY;
            window.scrollTo({
                top: Math.max(0, top),
                behavior: prefersReduced ? 'auto' : 'smooth'
            });
        };

        filterBtns.forEach((btn) => {
            btn.addEventListener('click', () => applyFilter(btn.dataset.filter || 'all'));
        });

        const initial = new URLSearchParams(window.location.search).get('filter') || 'all';
        applyFilter(initial, false);

        const returnToProject = () => {
            const hash = decodeURIComponent(window.location.hash || '').replace(/^#/, '');
            if (!hash.startsWith('demo-')) return;
            const demo = hash.slice(5);
            if (!demo) return;
            const link = document.querySelector('a[href*="/DemoFrame/' + CSS.escape(demo) + '"]');
            const card = link && link.closest('.project-card-modern');
            if (!card) return;
            const nav = document.querySelector('.navbar');
            const filter = document.querySelector('.projects-filter');
            const offset = (nav ? nav.getBoundingClientRect().height : 72) + (filter ? filter.getBoundingClientRect().height : 0) + 16;
            const top = card.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo(0, Math.max(0, top));
        };
        returnToProject();
        window.addEventListener('load', returnToProject);
        window.addEventListener('hashchange', returnToProject);

        const scrollHint = document.querySelector('.projects-scroll-hint');
        if (scrollHint) {
            const hero = document.querySelector('.page-projects .ghero');
            const hideHint = () => {
                const mark = hero ? hero.offsetHeight * 0.72 : 120;
                scrollHint.classList.toggle('hidden', window.scrollY > mark);
            };
            hideHint();
            window.addEventListener('scroll', hideHint, { passive: true });
        }
    };

    const initResumeStickyBar = () => {
        const bar = document.getElementById('resumeStickyBar');
        const sentinel = document.querySelector('.page-resume .ghero') || document.querySelector('.resume-page');
        if (!bar || !sentinel) return;

        const toggleBar = () => {
            const pastIntro = window.scrollY > sentinel.offsetHeight + sentinel.offsetTop - 40;
            const nearEnd = window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 320;
            bar.classList.toggle('is-visible', pastIntro && nearEnd);
        };

        toggleBar();
        window.addEventListener('scroll', toggleBar, { passive: true });
    };

    const initHomeStatsMotion = () => {
        const section = document.querySelector('.home-stats--motion');
        if (!section) return;

        const chipContainers = section.querySelectorAll('[data-home-stats-chips]');
        chipContainers.forEach((container) => {
            container.querySelectorAll('span').forEach((chip, index) => {
                chip.classList.add('home-stats__chip');
                chip.setAttribute('role', 'button');
                chip.setAttribute('tabindex', '0');
                chip.style.setProperty('--chip-delay', `${Math.min(index * 28, 520)}ms`);
            });
        });

        const activateChips = (container) => {
            if (!container || container.classList.contains('home-stats__chips--ready')) return;
            container.classList.add('home-stats__chips--ready');
        };

        const chipObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                activateChips(entry.target);
                chipObserver.unobserve(entry.target);
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });

        chipContainers.forEach((container) => {
            if (container.getBoundingClientRect().top < window.innerHeight * 0.92) {
                activateChips(container);
            } else {
                chipObserver.observe(container);
            }
        });

        const toggleChip = (chip) => {
            chip.classList.toggle('is-selected');
            chip.setAttribute('aria-pressed', chip.classList.contains('is-selected') ? 'true' : 'false');
        };

        section.querySelectorAll('.home-stats__chip').forEach((chip) => {
            chip.addEventListener('click', () => toggleChip(chip));
            chip.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    toggleChip(chip);
                }
            });
        });

        const statCards = section.querySelectorAll('.home-stat-card[data-stat-card]');

        statCards.forEach((card) => {
            card.setAttribute('role', 'button');
            card.setAttribute('aria-pressed', 'false');

            card.addEventListener('click', () => {
                const wasActive = card.classList.contains('is-active');
                statCards.forEach((item) => {
                    item.classList.remove('is-active');
                    item.style.transform = '';
                    item.setAttribute('aria-pressed', 'false');
                });
                if (!wasActive) {
                    card.classList.add('is-active');
                    card.setAttribute('aria-pressed', 'true');
                }
            });

            card.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    card.click();
                }
            });

            if (prefersReduced) return;

            card.addEventListener('mousemove', (event) => {
                const rect = card.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - 0.5;
                const y = (event.clientY - rect.top) / rect.height - 0.5;
                card.classList.add('is-tilting');
                card.style.transform = `perspective(900px) rotateX(${y * -6}deg) rotateY(${x * 7}deg) translateY(-6px) scale(1.02)`;
            });

            card.addEventListener('mouseleave', () => {
                card.classList.remove('is-tilting');
                if (!card.classList.contains('is-active')) {
                    card.style.transform = '';
                }
            });
        });

        const filterBtns = section.querySelectorAll('.home-stats__filter-btn[data-knowhow-filter]');
        const knowhowGroups = section.querySelectorAll('.home-stats__knowhow-group[data-knowhow-group]');

        const applyKnowhowFilter = (filter) => {
            filterBtns.forEach((btn) => {
                const isActive = btn.dataset.knowhowFilter === filter;
                btn.classList.toggle('is-active', isActive);
                btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            knowhowGroups.forEach((group) => {
                const id = group.dataset.knowhowGroup;
                const match = filter === 'all' || id === filter;
                group.hidden = !match;
                group.classList.toggle('is-focused', filter !== 'all' && match);
                group.classList.remove('is-dimmed');
            });
        };

        filterBtns.forEach((btn) => {
            btn.addEventListener('click', () => applyKnowhowFilter(btn.dataset.knowhowFilter || 'all'));
        });

        if (!prefersReduced) {
            filterBtns.forEach((btn) => {
                btn.addEventListener('mousemove', (event) => {
                    const rect = btn.getBoundingClientRect();
                    const x = event.clientX - rect.left - rect.width / 2;
                    const y = event.clientY - rect.top - rect.height / 2;
                    btn.style.transform = `translate3d(${x * 0.12}px, ${y * 0.16}px, 0)`;
                });
                btn.addEventListener('mouseleave', () => {
                    btn.style.transform = '';
                });
            });
        }
    };

    const initSkillsPageMotion = () => {
        const page = document.querySelector('.page-inner--skills');
        if (!page) return;

        const searchInput = document.getElementById('skillsSearch');
        const searchMeta = document.getElementById('skillsSearchMeta');
        const allTags = Array.from(page.querySelectorAll('.skill-tag'));
        const allTools = Array.from(page.querySelectorAll('.tool-card'));
        const allCategories = Array.from(page.querySelectorAll('.skill-category'));
        const allSections = Array.from(page.querySelectorAll('.skill-section'));

        const toggleSkillTag = (tag) => {
            tag.classList.toggle('is-selected');
            tag.setAttribute('aria-pressed', tag.classList.contains('is-selected') ? 'true' : 'false');
        };

        page.querySelectorAll('.skill-tag').forEach((tag) => {
            tag.setAttribute('role', 'button');
            tag.setAttribute('tabindex', '0');
            tag.setAttribute('aria-pressed', 'false');
            tag.addEventListener('click', () => toggleSkillTag(tag));
            tag.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    toggleSkillTag(tag);
                }
            });
        });

        const pillarTargets = {
            fullstack: 'skills-dev',
            shopify: 'skills-dev',
            wordpress: 'skills-dev',
            design: 'skills-product-design'
        };

        page.querySelectorAll('.skills-pillar[data-pillar]').forEach((pillar) => {
            pillar.setAttribute('role', 'button');
            pillar.setAttribute('tabindex', '0');
            const go = () => {
                const targetId = pillarTargets[pillar.dataset.pillar || ''] || 'skills-dev';
                const target = document.getElementById(targetId);
                page.querySelectorAll('.skills-pillar').forEach((p) => p.classList.remove('is-active'));
                pillar.classList.add('is-active');
                if (!target) return;
                const navbar = document.querySelector('.navbar');
                const offset = navbar ? navbar.offsetHeight + 16 : 88;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
            };
            pillar.addEventListener('click', go);
            pillar.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    go();
                }
            });
        });

        const allSoft = Array.from(page.querySelectorAll('.soft-skill'));
        const allLearning = Array.from(page.querySelectorAll('.learning-tag'));

        const filterSkills = (query) => {
            const term = query.trim().toLowerCase();
            let visible = 0;

            const apply = (el) => {
                const text = el.textContent.trim().toLowerCase();
                const match = !term || text.includes(term);
                el.classList.toggle('is-hidden', !match);
                el.classList.toggle('is-match', Boolean(term && match));
                if (match) visible += 1;
            };

            allTags.forEach(apply);
            allTools.forEach(apply);
            allSoft.forEach(apply);
            allLearning.forEach(apply);

            allCategories.forEach((category) => {
                const visibleInCategory = Array.from(category.querySelectorAll('.skill-tag, .tool-card')).some((el) => !el.classList.contains('is-hidden'));
                category.classList.toggle('is-empty', Boolean(term) && !visibleInCategory);
            });

            allSections.forEach((section) => {
                const hasVisible = Array.from(section.querySelectorAll('.skill-tag, .tool-card, .soft-skill, .learning-tag')).some((el) => !el.classList.contains('is-hidden'));
                section.classList.toggle('is-empty', Boolean(term) && !hasVisible);
            });

            const learning = page.querySelector('.learning-section');
            if (learning) {
                const hasVisible = Array.from(learning.querySelectorAll('.learning-tag')).some((el) => !el.classList.contains('is-hidden'));
                learning.classList.toggle('is-empty', Boolean(term) && !hasVisible);
            }

            if (searchMeta) {
                searchMeta.textContent = term ? `${visible} matches` : '';
            }
        };

        if (searchInput) {
            searchInput.addEventListener('input', () => filterSkills(searchInput.value));
        }

        const jumpBtns = page.querySelectorAll('.skills-jump-nav__btn[data-skills-jump]');
        const jumpSections = page.querySelectorAll('.skill-section[id], .learning-section[id]');

        const setActiveJump = (id) => {
            jumpBtns.forEach((btn) => {
                btn.classList.toggle('is-active', btn.dataset.skillsJump === id);
            });
        };

        jumpBtns.forEach((btn) => {
            btn.addEventListener('click', (event) => {
                const target = document.getElementById(btn.dataset.skillsJump || '');
                if (!target) return;
                event.preventDefault();
                const navbar = document.querySelector('.navbar');
                const offset = navbar ? navbar.offsetHeight + 16 : 88;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
                setActiveJump(btn.dataset.skillsJump);
            });
        });

        if (jumpSections.length) {
            const jumpObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    setActiveJump(entry.target.id);
                });
            }, { threshold: 0.35, rootMargin: '-20% 0px -55% 0px' });

            jumpSections.forEach((section) => jumpObserver.observe(section));
        }

        if (prefersReduced) return;

        page.querySelectorAll('.skills-pillar').forEach((pillar) => {
            pillar.addEventListener('mousemove', (event) => {
                const rect = pillar.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - 0.5;
                const y = (event.clientY - rect.top) / rect.height - 0.5;
                pillar.style.transform = `perspective(900px) rotateX(${y * -5}deg) rotateY(${x * 6}deg) translateY(-5px)`;
            });
            pillar.addEventListener('mouseleave', () => {
                if (!pillar.classList.contains('is-active')) {
                    pillar.style.transform = '';
                }
            });
        });
    };

    const initHireReadyMotion = () => {
        if (prefersReduced) return;

        // Soft parallax on featured home case media
        const caseMedia = document.querySelector('.home-case__media img');
        if (caseMedia) {
            window.addEventListener('scroll', () => {
                const rect = caseMedia.getBoundingClientRect();
                if (rect.bottom < 0 || rect.top > window.innerHeight) return;
                const progress = (window.innerHeight / 2 - (rect.top + rect.height / 2)) / window.innerHeight;
                caseMedia.style.transform = `scale(1.04) translate3d(0, ${progress * 18}px, 0)`;
            }, { passive: true });
        }

        // Stagger page-header children when typewriter absent
        document.querySelectorAll('.page-header').forEach((header) => {
            if (header.querySelector('[data-typewriter]')) return;
            header.querySelectorAll('.page-header__label, .page-header__title, .page-header__lead').forEach((node, i) => {
                node.style.opacity = '0';
                node.style.transform = 'translateY(16px)';
                window.setTimeout(() => {
                    node.style.transition = 'opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1), transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)';
                    node.style.opacity = '1';
                    node.style.transform = 'none';
                }, 90 + i * 110);
            });
        });
    };

    const initChipType = () => {
        const labels = document.querySelectorAll('[data-chip-type]');
        if (!labels.length || prefersReduced) return;

        labels.forEach((label, index) => {
            const word = (label.getAttribute('data-chip-type') || '').trim();
            const typed = label.querySelector('.hero-chip__typed');
            if (!word || !typed) return;

            const caret = document.createElement('span');
            caret.className = 'hero-chip__caret';
            caret.setAttribute('aria-hidden', 'true');
            typed.textContent = '';
            typed.appendChild(caret);

            window.setTimeout(() => {
                let count = 0;
                const step = () => {
                    count += 1;
                    typed.textContent = word.slice(0, count);
                    if (count < word.length) {
                        window.setTimeout(step, 68);
                        return;
                    }
                    window.setTimeout(() => caret.classList.add('is-done'), 650);
                };
                step();
            }, 900 + index * 320);
        });
    };

    initSignatureTypewriter();
    initTypewriters();
    initRotatingWords();
    initChipType();
    initHomeHeroMotion();
    initHireReadyMotion();
    initMagneticButtons();
    initScrollTextFade();
    initPreviewReveal();
    initStoryScroll();
    initProjectFilters();
    initResumeStickyBar();
    initHomeStatsMotion();
    initSkillsPageMotion();

    // Scroll progress bar
    const scrollProgress = document.createElement('div');
    scrollProgress.className = 'scroll-progress';
    document.body.appendChild(scrollProgress);

    const updateScrollProgress = () => {
        const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrolled = windowHeight > 0 ? (window.scrollY / windowHeight) : 0;
        scrollProgress.style.transform = `scaleX(${Math.max(0, Math.min(1, scrolled))})`;
    };
    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });

    // Loading pulse
    const loading = document.createElement('div');
    loading.className = 'loading';
    loading.innerHTML = '<div class="loading-spinner"></div>';
    document.body.appendChild(loading);
    setTimeout(() => loading.classList.add('hide'), 350);

    // Floating background orbs (Shopify-style ambient motion)
    if (!prefersReduced && !isDemoPage) {
        document.body.classList.add('motion-enabled');
        const motionBg = document.createElement('div');
        motionBg.className = 'motion-bg';
        motionBg.setAttribute('aria-hidden', 'true');
        motionBg.innerHTML = `
            <span class="motion-orb motion-orb--amber"></span>
            <span class="motion-orb motion-orb--violet"></span>
            <span class="motion-orb motion-orb--mint"></span>
        `;
        document.body.prepend(motionBg);
    }

    // Smooth hash navigation with navbar offset
    const navbarHeight = () => {
        const navbar = document.querySelector('.navbar');
        return navbar ? navbar.offsetHeight : 78;
    };

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            const top = target.getBoundingClientRect().top + window.scrollY - navbarHeight() - 12;
            window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
        });
    });

    // Navbar scroll direction / polish
    const navbar = document.querySelector('.navbar');
    let lastScroll = 0;
    if (navbar) {
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            if (currentScroll <= 0) {
                navbar.classList.remove('scroll-up');
                return;
            }
            if (currentScroll > lastScroll && !navbar.classList.contains('scroll-down')) {
                navbar.classList.remove('scroll-up');
                navbar.classList.add('scroll-down');
            } else if (currentScroll < lastScroll && navbar.classList.contains('scroll-down')) {
                navbar.classList.remove('scroll-down');
                navbar.classList.add('scroll-up');
            }
            lastScroll = currentScroll;
        }, { passive: true });
    }

    // Subtle parallax on inner page headers
    const parallaxHeader = document.querySelector('.page-header .container');
    if (!prefersReduced && parallaxHeader) {
        window.addEventListener('scroll', () => {
            const offset = Math.min(window.scrollY * 0.05, 36);
            parallaxHeader.style.transform = `translate3d(0, ${offset}px, 0)`;
        }, { passive: true });
    }

    if (!prefersReduced) {
        const revealSelector = [
            '.project-card-modern',
            '.skill-section',
            '.skills-highlight-card',
            '.skills-jump-nav',
            '.skills-toolbar',
            '.skills-pillars',
            '.skills-core',
            '.skill-category',
            '.skill-section__header',
            '.tool-card',
            '.soft-skill',
            '.stat-card',
            '.home-stat-card',
            '.home-stats__header',
            '.home-stats__knowhow',
            '.home-stats__delivered',
            '.home-stats__knowhow-group',
            '.home-case',
            '.story-step',
            '.contact-info-card',
            '.contact-highlight',
            '.timeline-item',
            '.card',
            '.experience-stat',
            '.experience-stats',
            '.skills-stats',
            '.footer-brand',
            '.footer-links',
            '.footer-socials'
        ].join(', ');

        const revealTargets = document.querySelectorAll(revealSelector);
        revealTargets.forEach((el, i) => {
            el.classList.add('reveal-ready');
            el.style.setProperty('--reveal-delay', `${Math.min((i % 12) * 45, 360)}ms`);
        });

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });

        revealTargets.forEach((el) => observer.observe(el));

        // Count-up stats (Skills / Experience)
        const countObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const text = el.textContent.trim();
                const match = text.match(/^(\d+)(\+?)$/);
                if (!match) {
                    countObserver.unobserve(el);
                    return;
                }

                const target = parseInt(match[1], 10);
                const suffix = match[2] || '';
                const duration = 1400;
                const start = performance.now();
                el.classList.add('is-counting');

                const step = (now) => {
                    const progress = Math.min(1, (now - start) / duration);
                    const eased = 1 - Math.pow(1 - progress, 4);
                    el.textContent = `${Math.round(target * eased)}${suffix}`;
                    if (progress < 1) {
                        requestAnimationFrame(step);
                    }
                };

                requestAnimationFrame(step);
                countObserver.unobserve(el);
            });
        }, { threshold: 0.5 });

        document.querySelectorAll('.stat-number').forEach((el) => countObserver.observe(el));

        // 3D tilt on project cards (Shopify-style hover depth)
        document.querySelectorAll('.project-card-modern').forEach((card) => {
            card.addEventListener('mousemove', (event) => {
                const rect = card.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - 0.5;
                const y = (event.clientY - rect.top) / rect.height - 0.5;
                card.classList.add('is-tilting');
                card.style.transform = `perspective(900px) rotateX(${y * -5}deg) rotateY(${x * 6}deg) translateY(-8px) scale(1.02)`;
            });

            card.addEventListener('mouseleave', () => {
                card.classList.remove('is-tilting');
                card.style.transform = '';
            });
        });
    }
});
