// ==========================================
// دالة جلب المكونات (Fetch Components)
// ==========================================
async function loadComponents() {
    const components = [
        { id: 'navbar-placeholder', url: 'components/navbar.html' }, 
        { id: 'hero-placeholder', url: 'components/hero.html' },
        { id: 'about-placeholder', url: 'components/about.html' },
        { id: 'step-placeholder', url: 'components/step.html' },
        { id: 'stats-placeholder', url: 'components/stats.html' },
        { id: 'team-placeholder', url: 'components/team.html' },
        { id: 'contact-placeholder', url: 'components/contact.html' },
        { id: 'foote-placeholder', url: 'components/foote.html' }
    ];

    // جلب كل المكونات بالتوازي لسرعة الأداء
    const promises = components.map(async (comp) => {
        try {
            const response = await fetch(comp.url);
            if (!response.ok) throw new Error(`Failed to load ${comp.url}`);
            const html = await response.text();
            const element = document.getElementById(comp.id);
            if (element) element.innerHTML = html;
        } catch (error) {
            console.error("خطأ في تحميل المكون:", error);
        }
    });

    // الانتظار حتى يتم تحميل جميع الأقسام بالكامل في الصفحة
    await Promise.all(promises);

    // الآن بعد أن أصبحت كل العناصر موجودة في الـ DOM، نشغل السكريبتات
    initTemplateScripts();
    initHeroSlider();
    initStatsObserver();
    initAOS();
}

// ✨ السحر هنا: إجبار المتصفح على تشغيل الـ Fetch فوراً أول ما يفتح الموقع
document.addEventListener('DOMContentLoaded', loadComponents);


// ==========================================
// 1. الأكواد الأساسية للقالب (Alpha Theme - المعدلة)
// ==========================================
function initTemplateScripts() {
    var $window = $(window),
        $body = $('body'),
        $header = $('#header'),
        $banner = $('#banner');

    // Breakpoints.
    if (typeof breakpoints === 'function') {
        breakpoints({
            wide:      [ '1281px',  '1680px' ],
            normal:    [ '981px',   '1280px' ],
            narrow:    [ '737px',   '980px'  ],
            narrower:  [ '737px',   '840px'  ],
            mobile:    [ '481px',   '736px'  ],
            mobilep:   [ null,      '480px'  ]
        });
    }

    // Play initial animations on page load.
    window.setTimeout(function() {
        $body.removeClass('is-preload');
    }, 100);

    // Dropdowns.
    if ($.fn.dropotron) {
        $('#nav > ul').dropotron({
            alignment: 'right'
        });
    }

    // NavPanel Button & Panel.
    if ($('#navButton').length === 0) { // منع تكرار الزر عند إعادة التحميل
        $('<div id="navButton"><a href="#navPanel" class="toggle"></a></div>').appendTo($body);
    }

    if ($.fn.panel && $('#navPanel').length === 0) {
        $('<div id="navPanel"><nav>' + $('#nav').navList() + '</nav></div>')
            .appendTo($body)
            .panel({
                delay: 500,
                hideOnClick: true,
                hideOnSwipe: true,
                resetScroll: true,
                resetForms: true,
                side: 'left',
                target: $body,
                visibleClass: 'navPanel-visible'
            });
    }

    // 🛠️ تنظيف وتعديل مراقب السكرول ليتوافق مع الـ Scrolled الجديد ويمنع اختفاء الـ Navbar
    if (typeof browser !== 'undefined' && !browser.mobile && $header.length > 0 && $banner.length > 0) {
        if ($.fn.scrollex) {
            $banner.scrollex({
                bottom:     $header.outerHeight(),
                terminate:  function() { 
                    $header.removeClass('alt scrolled'); 
                },
                enter:      function() { 
                    $header.addClass('alt'); 
                    $header.removeClass('scrolled');
                },
                leave:      function() { 
                    $header.removeClass('alt');
                    $header.addClass('scrolled'); // قلب اللون للكحلي فوراً عند مغادرة الهيرو
                }
            });
        }
    }

    // دالة الأمان الاحتياطية للسكرول (تأكيد الحماية)
    (function() {
        var headerEl = document.getElementById('header');
        if (!headerEl) return;
        var threshold = 50; 
        function onScroll() {
            if (window.scrollY > threshold) {
                headerEl.classList.add('scrolled');
                headerEl.classList.remove('alt');
            } else {
                headerEl.classList.remove('scrolled');
                headerEl.classList.add('alt');
            }
        }
        window.addEventListener('scroll', onScroll);
        onScroll(); // تشغيل فوري لتحديد الحالة الابتدائية
    })();
}

// ==========================================
// 2. سكريبت الهيرو والكتابة التلقائية (Swiper + Typewriter)
// ==========================================
function initHeroSlider() {
    const slideTexts = [
        "بوابتك نحو مستقبل مهني واعد",
        "تعلم من أفضل الخبراء في المجال"
    ];

    const swiperElement = document.querySelector('.mySwiper');
    if (!swiperElement) return;

    let typingTimer;

    function typeWriter(activeSlide, text, speed) {
        let element = activeSlide.querySelector('.typewriter-text');
        if (!element) return;

        clearTimeout(typingTimer);
        element.innerHTML = ""; 
        
        let i = 0;
        function type() {
            if (i < text.length) {
                element.innerHTML += text.charAt(i);
                i++;
                typingTimer = setTimeout(type, speed);
            }
        }
        type();
    }

    var swiper = new Swiper(".mySwiper", {
        loop: true,
        effect: "fade",
        autoplay: { delay: 5000, disableOnInteraction: false },
        pagination: { el: ".swiper-pagination", clickable: true },
        navigation: { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" },
        on: {
            init: function () {
                setTimeout(() => {
                    let activeSlide = this.slides[this.activeIndex];
                    if(activeSlide) typeWriter(activeSlide, slideTexts[0], 100);
                }, 200);
            },
            slideChangeTransitionStart: function () {
                this.slides.forEach(slide => {
                    let txt = slide.querySelector('.typewriter-text');
                    if (txt) txt.innerHTML = "";
                });
            },
            slideChange: function () {
                let realIndex = this.realIndex;
                let activeSlide = this.slides[this.activeIndex];
                
                if (slideTexts[realIndex] && activeSlide) {
                    typeWriter(activeSlide, slideTexts[realIndex], 100);
                }
            }
        }
    });
}
    
// ==========================================
// 3. سكريبت العداد والإحصائيات (Stats Counter)
// ==========================================
function initStatsObserver() {
    const targetSection = document.querySelector('#stats-section');
    if (!targetSection) return;

    const animateNumbers = () => {
        const counters = document.querySelectorAll('.stat-number');
        const speed = 5000;

        counters.forEach(counter => {
            const target = +counter.getAttribute('data-target');
            const startTime = performance.now();

            const updateCount = (currentTime) => {
                const elapsedTime = currentTime - startTime;
                const progress = Math.min(elapsedTime / speed, 1);
                const easeOut = (t) => t * (2 - t);
                
                const currentValue = Math.floor(easeOut(progress) * target);
                counter.innerText = currentValue;

                if (progress < 1) {
                    requestAnimationFrame(updateCount);
                } else {
                    counter.innerText = target;
                }
            };
            requestAnimationFrame(updateCount);
        });
    };

    const observerOptions = { threshold: 0.6 };
    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateNumbers();
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    statsObserver.observe(targetSection);
}

// ==========================================
// 4. تهيئة مكتبة AOS للحركات
// ==========================================
function initAOS() {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 1000,
            easing: 'ease-in-out',
            once: true,
            mirror: false
        });
    }
}