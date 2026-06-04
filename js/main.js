document.addEventListener('DOMContentLoaded', () => {

    // Target email address for Contact and Volunteer form submissions
    const CONTACT_EMAIL = "sangeetadhami359@gmail.com";

    /* ==========================================
       0. SAFE STORAGE HELPERS (FOR FILE:// PROTOCOL COMPATIBILITY)
       ========================================== */
    const safeSessionStorage = {
        _fallback: {},
        getItem(key) {
            try {
                return sessionStorage.getItem(key);
            } catch (e) {
                return this._fallback[key] || null;
            }
        },
        setItem(key, value) {
            try {
                sessionStorage.setItem(key, value);
            } catch (e) {
                this._fallback[key] = value;
            }
        }
    };

    const safeLocalStorage = {
        _fallback: {},
        getItem(key) {
            try {
                return localStorage.getItem(key);
            } catch (e) {
                return this._fallback[key] || null;
            }
        },
        setItem(key, value) {
            try {
                localStorage.setItem(key, value);
            } catch (e) {
                this._fallback[key] = value;
            }
        }
    };

    /* ==========================================
       1. SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
       ========================================== */
    function initScrollReveal() {
        const revealElements = document.querySelectorAll('.reveal');

        if ('IntersectionObserver' in window) {
            const revealObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('active');
                        observer.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -40px 0px'
            });

            revealElements.forEach(el => {
                revealObserver.observe(el);
            });
        } else {
            // Fallback for older browsers
            function triggerReveal() {
                const triggerBottom = window.innerHeight * 0.85;
                revealElements.forEach(el => {
                    const elTop = el.getBoundingClientRect().top;
                    if (elTop < triggerBottom) {
                        el.classList.add('active');
                    }
                });
            }
            window.addEventListener('scroll', triggerReveal);
            window.addEventListener('load', triggerReveal);
            triggerReveal();
        }
    }

    /* ==========================================
       2. SPLASH SCREEN CONTROL
       ========================================== */
    const splash = document.getElementById('splash');
    const enterBtn = document.getElementById('enter-btn');
    const body = document.body;

    // Check if the user has already seen the splash screen in this session
    if (splash) {
        if (safeSessionStorage.getItem('seenSplash') === 'true') {
            splash.style.display = 'none';
            body.classList.remove('splash-active');
            // Defer slightly to ensure DOM reflow has completed
            setTimeout(initScrollReveal, 50);
        } else {
            enterBtn.addEventListener('click', () => {
                splash.classList.add('fade-out');
                body.classList.remove('splash-active');
                safeSessionStorage.setItem('seenSplash', 'true');
                
                // Trigger reveal animations slightly after the splash screen fades out
                setTimeout(() => {
                    initScrollReveal();
                }, 400);
            });
        }
    } else {
        // Run reveal immediately if no splash container exists on this page
        setTimeout(initScrollReveal, 50);
    }

    /* ==========================================
       2. RESPONSIVE MENU (HAMBURGER)
       ========================================== */
    const hamburger = document.getElementById('hamburger-menu');
    const navMenu = document.getElementById('nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('mobile-active');
        });

        // Close menu on link click
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('mobile-active');
            });
        });
    }

    /* ==========================================
       3. STICKY HEADER ON SCROLL
       ========================================== */
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    /* ==========================================
       4. THEME TOGGLER (DARK / LIGHT)
       ========================================== */
    const themeToggle = document.getElementById('theme-toggle');
    const currentTheme = safeLocalStorage.getItem('theme') || 'dark';

    // Apply initial theme
    document.documentElement.setAttribute('data-theme', currentTheme);
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const target = current === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', target);
            safeLocalStorage.setItem('theme', target);
        });
    }

    /* ==========================================
       6. STATS / IMPACT COUNTER ANIMATION
       ========================================== */
    const statsSection = document.querySelector('.stats');
    const statNumbers = document.querySelectorAll('.stat-number');
    let countersStarted = false;

    function startCounters() {
        statNumbers.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            let count = 0;
            const duration = 1500; // Total duration in ms
            const stepTime = 15;
            const steps = duration / stepTime;
            const increment = target / steps;

            const updateCount = setInterval(() => {
                count += increment;
                if (count >= target) {
                    clearInterval(updateCount);
                    if (target >= 100000) {
                        counter.innerText = target.toLocaleString('en-IN') + '+';
                    } else if (target === 12) {
                        counter.innerText = target + ' Crore+';
                    } else if (target === 20) {
                        counter.innerText = '1 in 5 (20%)';
                    } else {
                        counter.innerText = target;
                    }
                } else {
                    let dispVal = Math.floor(count);
                    if (target >= 100000) {
                        counter.innerText = dispVal.toLocaleString('en-IN');
                    } else if (target === 12) {
                        counter.innerText = dispVal + ' Crore';
                    } else if (target === 20) {
                        counter.innerText = dispVal + '%';
                    } else {
                        counter.innerText = dispVal;
                    }
                }
            }, stepTime);
        });
    }

    if (statsSection && statNumbers.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !countersStarted) {
                    countersStarted = true;
                    startCounters();
                }
            });
        }, { threshold: 0.3 });

        observer.observe(statsSection);
    }

    /* ==========================================
       7. DONATION CALCULATOR & WIDGET
       ========================================== */
    const tierBtns = document.querySelectorAll('.tier-btn');
    const customAmtInput = document.getElementById('custom-amount');
    const impactDesc = document.getElementById('impact-description');

    // Impact description mapper for predefined values
    function getImpactDescription(amount) {
        if (amount <= 0 || isNaN(amount)) {
            return "Enter an amount to see the direct life-changing impact of your gift.";
        }
        
        if (amount < 300) {
            return `₹${amount} will support our general fund to provide hygiene resources to girls in remote schools.`;
        } else if (amount >= 300 && amount < 500) {
            const girls = Math.floor(amount / 100);
            return `₹${amount} can provide sanitary pad kits for ${girls} girls for a whole month!`;
        } else if (amount >= 500 && amount < 1500) {
            const girls = Math.floor(amount / 100);
            return `₹${amount} will provide sanitary pad kits for ${girls} girls for 1 month, protecting their education.`;
        } else if (amount >= 1500 && amount < 5000) {
            const girls = Math.floor(amount / 100);
            return `₹${amount} keeps ${girls} girls in school, safe, clean and fully dignified.`;
        } else if (amount >= 5000 && amount < 10000) {
            const girls = Math.floor(amount / 200); // larger impact support
            return `₹${amount} provides school fees and dignity kits for ${girls} girls to continue school without fear.`;
        } else {
            return `₹${amount.toLocaleString('en-IN')} funds sanitary kits, health workshops, and educational dignity for an entire classroom!`;
        }
    }

    if (tierBtns.length > 0 && customAmtInput && impactDesc) {
        tierBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                tierBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const amt = btn.getAttribute('data-value');
                customAmtInput.value = amt;
                impactDesc.innerText = getImpactDescription(parseInt(amt, 10));
            });
        });

        customAmtInput.addEventListener('input', (e) => {
            const val = parseInt(e.target.value, 10);
            
            // Remove active state from predefined buttons if input doesn't match
            let matched = false;
            tierBtns.forEach(btn => {
                if (btn.getAttribute('data-value') == e.target.value) {
                    btn.classList.add('active');
                    matched = true;
                } else {
                    btn.classList.remove('active');
                }
            });

            impactDesc.innerText = getImpactDescription(val);
        });

        // Trigger default text on load
        const activeBtn = document.querySelector('.tier-btn.active');
        if (activeBtn) {
            const defaultAmt = activeBtn.getAttribute('data-value');
            customAmtInput.value = defaultAmt;
            impactDesc.innerText = getImpactDescription(parseInt(defaultAmt, 10));
        }
    }

    /* ==========================================
       8. VOLUNTEER MULTI-STEP WIZARD
       ========================================== */
    const wizardStepContents = document.querySelectorAll('.wizard-step-content');
    const stepIndicators = document.querySelectorAll('.step-indicator');
    const btnNext = document.querySelectorAll('.btn-next');
    const btnPrev = document.querySelectorAll('.btn-prev');
    const wizardForm = document.getElementById('volunteer-form');
    const optionsGrid = document.querySelectorAll('.option-select-btn');
    const choiceInput = document.getElementById('contribution-choice');

    let currentStep = 1;

    // Prevent default form submission (e.g., when pressing Enter) to avoid page reload
    if (wizardForm) {
        wizardForm.addEventListener('submit', (e) => {
            e.preventDefault();
        });
    }

    // Option selecting in Step 1
    if (optionsGrid.length > 0 && choiceInput) {
        optionsGrid.forEach(btn => {
            btn.addEventListener('click', () => {
                optionsGrid.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                const selectedVal = btn.getAttribute('data-option');
                choiceInput.value = selectedVal;
                
                // Autoadvance to step 2 after brief delay for better UX
                setTimeout(() => {
                    goToStep(2);
                }, 400);
            });
        });
    }

    function goToStep(stepNum) {
        if (stepNum < 1 || stepNum > 4) return;
        
        // Hide all steps
        wizardStepContents.forEach(step => step.classList.remove('active'));
        // Show current step
        const targetStepEl = document.getElementById(`step-${stepNum}`);
        if (targetStepEl) targetStepEl.classList.add('active');

        // Update indicators
        stepIndicators.forEach(indicator => {
            const indNum = parseInt(indicator.getAttribute('data-step'), 10);
            if (indNum === stepNum) {
                indicator.classList.add('active');
                indicator.classList.remove('completed');
            } else if (indNum < stepNum) {
                indicator.classList.remove('active');
                indicator.classList.add('completed');
            } else {
                indicator.classList.remove('active', 'completed');
            }
        });

        currentStep = stepNum;
    }

    if (btnNext.length > 0) {
        btnNext.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                // Validate inputs for current step
                if (currentStep === 1 && !choiceInput.value) {
                    alert('Please select a way you want to contribute (Money, Skill, or Time) to proceed.');
                    return;
                }
                
                if (currentStep === 2) {
                    const name = document.getElementById('vol-name').value.trim();
                    const email = document.getElementById('vol-email').value.trim();
                    const phone = document.getElementById('vol-phone').value.trim();
                    
                    if (!name || !email || !phone) {
                        alert('Please fill out all personal details (Name, Email, and Phone) to proceed.');
                        return;
                    }
                    
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(email)) {
                        alert('Please enter a valid email address.');
                        return;
                    }

                    const phoneRegex = /^\+?[0-9\s\-()]{10,20}$/;
                    if (!phoneRegex.test(phone)) {
                        alert('Please enter a valid phone number (minimum 10 digits).');
                        return;
                    }
                }

                if (currentStep === 3) {
                    const submitBtn = btnNext[btnNext.length - 1]; // Submit button in step 3
                    const name = document.getElementById('vol-name').value.trim();
                    const email = document.getElementById('vol-email').value.trim();
                    const phone = document.getElementById('vol-phone').value.trim();
                    const message = document.getElementById('vol-message').value.trim();
                    
                    const originalBtnHtml = submitBtn.innerHTML;
                    submitBtn.disabled = true;
                    submitBtn.innerHTML = 'Submitting Application <i class="fas fa-spinner fa-spin" style="margin-left: 8px;"></i>';
                    
                    const payload = {
                        _subject: `Volunteer Application: ${choiceInput.value}`,
                        name: name,
                        email: email,
                        phone: phone,
                        message: message,
                        contribution_type: choiceInput.value
                    };
                    
                    // Real-time API post to FormSubmit.co
                    fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify(payload)
                    })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success === "true" || data.success === true) {
                            goToStep(4);
                        } else {
                            alert('Oops! Something went wrong: ' + (data.message || 'Please try again later.'));
                        }
                    })
                    .catch(error => {
                        console.error('Error submitting form:', error);
                        alert('Network error. Please try again.');
                    })
                    .finally(() => {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = originalBtnHtml;
                    });
                    return;
                }

                goToStep(currentStep + 1);
            });
        });
    }

    if (btnPrev.length > 0) {
        btnPrev.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                goToStep(currentStep - 1);
            });
        });
    }

    // Mock verification certificate system
    const verifyInput = document.getElementById('cert-verify-id');
    const verifyBtn = document.getElementById('cert-verify-btn');
    const verifyResult = document.getElementById('cert-verify-result');

    if (verifyInput && verifyBtn && verifyResult) {
        verifyBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const val = verifyInput.value.trim().toUpperCase();
            verifyResult.style.display = 'block';
            verifyResult.className = 'impact-desc-box'; // reset class

            if (!val) {
                verifyResult.innerHTML = '<span style="color: var(--color-primary);"><i class="fas fa-exclamation-circle"></i> Please enter a certificate ID.</span>';
                return;
            }

            if (val === 'SC-2026-1049' || val === 'SC-VOL-8293' || val === 'SC-DON-5521') {
                verifyResult.style.borderLeftColor = 'green';
                let details = '';
                if (val === 'SC-2026-1049') {
                    details = '<strong>Verified Volunteer Certificate</strong><br>Issued to: Reeta Mishra<br>Role: Founder & President<br>Status: Active';
                } else if (val === 'SC-VOL-8293') {
                    details = '<strong>Verified Volunteer Certificate</strong><br>Issued to: Priyanjali Sharma<br>Hours Contributed: 120 Hours<br>Status: Active';
                } else {
                    details = '<strong>Verified Donation Honor</strong><br>Issued to: Rajesh Kumar<br>Support Class: Dignity Sponsor (₹10,000)<br>Status: Validated';
                }
                verifyResult.innerHTML = `<span style="color: #2e7d32;"><i class="fas fa-check-circle" style="color: #2e7d32; margin-right: 8px;"></i> ${details}</span>`;
            } else {
                verifyResult.style.borderLeftColor = 'var(--color-primary)';
                verifyResult.innerHTML = '<span style="color: var(--color-primary);"><i class="fas fa-times-circle" style="margin-right: 8px;"></i> Certificate ID not found. Try testing with "SC-VOL-8293" or "SC-DON-5521".</span>';
            }
        });
    }

    // Contact form validation with regex & FormSubmit integration
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('contact-name').value.trim();
            const email = document.getElementById('contact-email').value.trim();
            const phone = document.getElementById('contact-phone').value.trim();
            const subject = document.getElementById('contact-subject').value.trim();
            const message = document.getElementById('contact-message').value.trim();
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            
            if (!name || !email || !phone || !subject || !message) {
                alert('Please fill out all required fields.');
                return;
            }
            
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Please enter a valid email address.');
                return;
            }
            
            const phoneRegex = /^\+?[0-9\s\-()]{10,20}$/;
            if (!phoneRegex.test(phone)) {
                alert('Please enter a valid phone number (minimum 10 digits).');
                return;
            }
            
            // Set loading state
            const originalBtnHtml = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Sending Message <i class="fas fa-spinner fa-spin" style="margin-left: 8px;"></i>';
            
            const payload = {
                _subject: `Contact Form: ${subject}`,
                name: name,
                email: email,
                phone: phone,
                message: message
            };
            
            // Real-time API post to FormSubmit.co
            fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(payload)
            })
            .then(response => response.json())
            .then(data => {
                if (data.success === "true" || data.success === true) {
                    alert('Message successfully sent! The President office will contact you within 24-48 hours. Thank you!');
                    contactForm.reset();
                } else {
                    alert('Oops! Something went wrong: ' + (data.message || 'Please try again later.'));
                }
            })
            .catch(error => {
                console.error('Error submitting form:', error);
                alert('Network error. Please try again.');
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
            });
        });
    }
});
