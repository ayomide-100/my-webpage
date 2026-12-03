document.addEventListener('DOMContentLoaded', function () {
    const header = document.getElementById('site-header');
    const navToggle = document.getElementById('nav-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const backToTop = document.getElementById('back-to-top');

    // Sticky frosted-glass header & back-to-top visibility on scroll
    function handleScroll() {
        const y = window.scrollY;
        if (header) {
            header.classList.toggle('scrolled', y > 24);
        }
        if (backToTop) {
            backToTop.classList.toggle('visible', y > 360);
        }
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Mobile drawer toggle
    if (navToggle && mobileNav) {
        function setMenuOpen(isOpen) {
            mobileNav.classList.toggle('open', isOpen);
            navToggle.setAttribute('aria-expanded', String(isOpen));
        }

        navToggle.addEventListener('click', function () {
            setMenuOpen(!mobileNav.classList.contains('open'));
        });

        mobileNav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                setMenuOpen(false);
            });
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && mobileNav.classList.contains('open')) {
                setMenuOpen(false);
                navToggle.focus();
            }
        });
    }

    // Back-to-top button
    if (backToTop) {
        backToTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Scroll-triggered reveal animations
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            function (entries, obs) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
        );

        revealEls.forEach(function (el) {
            observer.observe(el);
        });
    } else {
        revealEls.forEach(function (el) {
            el.classList.add('is-visible');
        });
    }

    // Resume print / save PDF button
    const printBtn = document.getElementById('print-resume-btn');
    if (printBtn) {
        printBtn.addEventListener('click', function () {
            window.print();
        });
    }

    // Project category filtering
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectRows = document.querySelectorAll('.project-row');
    if (filterBtns.length && projectRows.length) {
        filterBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                const filter = btn.getAttribute('data-filter');

                filterBtns.forEach(function (other) {
                    other.classList.toggle('active', other === btn);
                });

                projectRows.forEach(function (row) {
                    const categories = (row.getAttribute('data-category') || '').split(/\s+/);
                    const matches = filter === 'all' || categories.includes(filter);
                    row.classList.toggle('is-hidden', !matches);
                    if (matches) {
                        row.classList.add('is-visible');
                    }
                });
            });
        });
    }

    // One-click copy email
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            const value = btn.getAttribute('data-copy');
            if (!value || !navigator.clipboard) {
                return;
            }
            navigator.clipboard.writeText(value).then(function () {
                const original = btn.textContent;
                btn.textContent = 'Copied!';
                setTimeout(function () {
                    btn.textContent = original;
                }, 1800);
            });
        });
    });

    // Automated contact form submission via FormSubmit AJAX (zero mail-app friction)
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');
    const submitBtn = document.getElementById('contact-submit');
    if (contactForm && formStatus) {
        contactForm.addEventListener('submit', async function (event) {
            event.preventDefault();

            const firstName = (document.getElementById('first-name').value || '').trim();
            const lastName = (document.getElementById('last-name').value || '').trim();
            const email = (document.getElementById('email').value || '').trim();
            const subjectInput = (document.getElementById('subject').value || '').trim();
            const message = (document.getElementById('message').value || '').trim();
            const honey = (document.getElementById('contact-honey') || {}).value || '';

            if (honey) {
                return;
            }

            formStatus.className = 'form-status';

            if (!firstName || !lastName || !email) {
                formStatus.classList.add('is-error');
                formStatus.textContent = 'Please complete your first name, last name, and email address.';
                return;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                formStatus.classList.add('is-error');
                formStatus.textContent = 'Please enter a valid email address.';
                return;
            }

            const subject = subjectInput || ('Portfolio Inquiry from ' + firstName + ' ' + lastName);
            const originalLabel = submitBtn ? submitBtn.textContent : 'Submit';

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Sending...';
            }
            formStatus.textContent = 'Sending your message...';

            try {
                const response = await fetch('https://formsubmit.co/ajax/aadegoke100@gmail.com', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        name: firstName + ' ' + lastName,
                        email: email,
                        _replyto: email,
                        _subject: subject,
                        message: message || 'Hello Ayomide, I would like to connect.',
                        _template: 'table',
                        _captcha: 'false'
                    })
                });

                const result = await response.json().catch(function () { return {}; });
                if (!response.ok || result.success === false || result.success === 'false') {
                    throw new Error(result.message || 'Submission failed');
                }

                contactForm.reset();
                formStatus.classList.add('is-success');
                formStatus.textContent = 'Message sent! Thank you for reaching out — I will reply soon.';
            } catch (err) {
                formStatus.classList.add('is-error');
                formStatus.textContent = 'Could not send automatically right now. Please email aadegoke100@gmail.com directly.';
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalLabel;
                }
            }
        });
    }
});
