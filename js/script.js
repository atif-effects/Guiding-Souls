/* ==========================================================================
   GUIDING SOUL'S — INTERACTIVE 60FPS ENGINE (Dark Mode, Scrollspy, Quiz, PWA)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  /* ---------- 1. DARK / LIGHT MODE TOGGLE ---------- */
  var themeToggleBtn = document.getElementById("themeToggleBtn");
  var themeIcon = document.getElementById("themeIcon");

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("gs-theme", theme);
    if (themeIcon) {
      themeIcon.className =
        theme === "dark" ? "bi bi-sun-fill text-warning" : "bi bi-moon-stars-fill";
    }
  }

  var savedTheme =
    localStorage.getItem("gs-theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  /* ---------- 2. PRELOADER ---------- */
  var preloader = document.getElementById("preloader");
  if (preloader) {
    window.addEventListener("load", function () {
      setTimeout(function () {
        preloader.classList.add("hide");
      }, 280);
    });
    setTimeout(function () {
      preloader.classList.add("hide");
    }, 1500);
  }

  /* ---------- 3. SCROLL PROGRESS RING & NAVBAR ---------- */
  var scrollTopBtn = document.getElementById("scrollTop");
  var progressCircle = scrollTopBtn ? scrollTopBtn.querySelector(".progress") : null;
  var radius = 22;
  var circumference = 2 * Math.PI * radius;

  if (progressCircle) {
    progressCircle.style.strokeDasharray = circumference;
    progressCircle.style.strokeDashoffset = circumference;
  }

  var nav = document.getElementById("mainNav");
  var ticking = false;

  function onScrollFrame() {
    var scrollTop = window.scrollY;
    if (nav) {
      if (scrollTop > 30) nav.classList.add("scrolled");
      else nav.classList.remove("scrolled");
    }
    if (scrollTopBtn && progressCircle) {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? scrollTop / docHeight : 0;
      progressCircle.style.strokeDashoffset = circumference - pct * circumference;
      if (scrollTop > 280) scrollTopBtn.classList.add("show");
      else scrollTopBtn.classList.remove("show");
    }
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        requestAnimationFrame(onScrollFrame);
        ticking = true;
      }
    },
    { passive: true }
  );
  onScrollFrame();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* Collapse mobile menu on link click */
  document.querySelectorAll("#navMenu .nav-link").forEach(function (link) {
    link.addEventListener("click", function () {
      var collapseEl = document.getElementById("navMenu");
      if (collapseEl && window.bootstrap) {
        var bsCollapse = bootstrap.Collapse.getInstance(collapseEl);
        if (bsCollapse) bsCollapse.hide();
      }
    });
  });

  /* ---------- 4. ANIMATED COUNTERS ---------- */
  var counters = document.querySelectorAll(".counter");
  var counted = new WeakSet();
  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-target"), 10);
    var duration = 1400;
    var startTime = null;
    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window && counters.length) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !counted.has(entry.target)) {
            counted.add(entry.target);
            animateCounter(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    counters.forEach(function (c) {
      counterObserver.observe(c);
    });
  }

  /* ---------- 5. TOC SCROLLSPY ---------- */
  var tocLinks = document.querySelectorAll("#policyToc a");
  if (tocLinks.length) {
    var sections = Array.from(tocLinks)
      .map(function (link) {
        return document.getElementById(link.getAttribute("href").substring(1));
      })
      .filter(Boolean);

    function updateTocActive() {
      var scrollPos = window.scrollY + 135;
      var current = sections[0];
      sections.forEach(function (sec) {
        if (sec.offsetTop <= scrollPos) current = sec;
      });
      if (!current) return;
      tocLinks.forEach(function (link) {
        link.classList.toggle("active", link.getAttribute("href") === "#" + current.id);
      });
    }

    window.addEventListener("scroll", updateTocActive, { passive: true });
    updateTocActive();

    tocLinks.forEach(function (link) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        var target = document.getElementById(link.getAttribute("href").substring(1));
        if (target) {
          window.scrollTo({ top: target.offsetTop - 88, behavior: "smooth" });
        }
      });
    });
  }

  /* ---------- 6. LIVE TOPIC & FORMULA SEARCH ---------- */
  var searchInput = document.getElementById("noteSearch");
  var clearBtn = document.getElementById("noteClear");
  var noteCards = document.querySelectorAll(".note-section-card");
  var emptyMsg = document.getElementById("searchEmpty");

  if (searchInput && noteCards.length) {
    function filterNotes() {
      var term = searchInput.value.trim().toLowerCase();
      if (clearBtn) clearBtn.classList.toggle("show", term.length > 0);
      var anyVisible = false;

      noteCards.forEach(function (card) {
        if (card.id === "searchEmpty") return;
        var text = (card.textContent + " " + (card.dataset.keywords || "")).toLowerCase();
        var visible = term === "" || text.indexOf(term) !== -1;
        card.style.display = visible ? "" : "none";
        if (visible) anyVisible = true;
      });

      if (emptyMsg) emptyMsg.style.display = anyVisible ? "none" : "block";
    }

    searchInput.addEventListener("input", filterNotes);
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        searchInput.value = "";
        filterNotes();
        searchInput.focus();
      });
    }
  }

  /* ---------- 7. INTERACTIVE SELF-TEST QUIZ ---------- */
  var quizContainer = document.getElementById("quizContainer");
  var quizScoreBadge = document.getElementById("quizScoreBadge");

  var chemistryQuiz = [
    {
      q: "1. Which isotope of Hydrogen contains 1 proton, 1 electron, and 1 neutron?",
      options: ["Protium (¹H)", "Deuterium (²H)", "Tritium (³H)", "Hydronium (H₃O⁺)"],
      answer: 1
    },
    {
      q: "2. What is the maximum number of electrons that can occupy the M-shell (n = 3)?",
      options: ["2", "8", "18", "32"],
      answer: 2
    },
    {
      q: "3. In the reaction BF₃ + :NH₃ → [F₃B ← NH₃], which species acts as a Lewis Acid?",
      options: ["NH₃ (electron donor)", "BF₃ (electron pair acceptor)", "Both BF₃ and NH₃", "Neither"],
      answer: 1
    },
    {
      q: "4. Which bond is formed by sideways (lateral) overlapping of parallel p-orbitals and restricts rotation?",
      options: ["Sigma (σ) Bond", "Pi (π) Bond", "Ionic Bond", "Metallic Bond"],
      answer: 1
    },
    {
      q: "5. What is the common name of Calcium sulfate hemihydrate (CaSO₄ · ½H₂O)?",
      options: ["Gypsum", "Washing Soda", "Plaster of Paris", "Slaked Lime"],
      answer: 2
    },
    {
      q: "6. A reaction in which a single compound breaks down into two or more simpler substances is called:",
      options: ["Combination Reaction", "Decomposition Reaction", "Neutralization Reaction", "Double Displacement"],
      answer: 1
    }
  ];

  if (quizContainer) {
    var quizType = quizContainer.dataset.subject || "chemistry";
    var questions =
      quizType === "physics"
        ? [
            {
              q: "1. If two non-zero vectors A and B are perpendicular (θ = 90°), their Scalar (Dot) Product is:",
              options: ["AB", "Zero (0)", "−AB", "A / B"],
              answer: 1
            },
            {
              q: "2. At what launch angle does a projectile achieve its maximum horizontal range?",
              options: ["30°", "45°", "60°", "90°"],
              answer: 1
            },
            {
              q: "3. Which physical quantity is the direct measure of a body's inertia?",
              options: ["Velocity", "Force", "Mass", "Momentum"],
              answer: 2
            },
            {
              q: "4. What is the work done by a centripetal force on a body moving along a circular path?",
              options: ["mv² / r", "Zero (0)", "2πrF", "mrω²"],
              answer: 1
            }
          ]
        : chemistryQuiz;

    var score = 0;
    if (quizScoreBadge) quizScoreBadge.textContent = "Score: 0 / " + questions.length;

    quizContainer.innerHTML = questions
      .map(function (item, qIdx) {
        return (
          '<div class="mb-4 pb-3 border-bottom" data-q="' + qIdx + '">' +
          '<p class="fw-bold mb-2">' + item.q + "</p>" +
          '<div class="row g-2">' +
          item.options
            .map(function (opt, oIdx) {
              return (
                '<div class="col-12 col-md-6">' +
                '<button type="button" class="quiz-option" data-qidx="' +
                qIdx +
                '" data-oidx="' +
                oIdx +
                '">' +
                opt +
                "</button></div>"
              );
            })
            .join("") +
          "</div></div>"
        );
      })
      .join("");

    quizContainer.querySelectorAll(".quiz-option").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qIdx = Number(this.dataset.qidx);
        var oIdx = Number(this.dataset.oidx);
        var parent = this.closest("[data-q]");
        if (parent.dataset.locked === "true") return;

        parent.dataset.locked = "true";
        var correctIdx = questions[qIdx].answer;

        if (oIdx === correctIdx) {
          this.classList.add("correct");
          score++;
        } else {
          this.classList.add("wrong");
          var rightBtn = parent.querySelector('[data-oidx="' + correctIdx + '"]');
          if (rightBtn) rightBtn.classList.add("correct");
        }

        if (quizScoreBadge) {
          quizScoreBadge.textContent = "Score: " + score + " / " + questions.length;
        }
      });
    });
  }

  /* ---------- 8. PWA INSTALL MODAL ---------- */
  var deferredPrompt = null;
  var sideGetAppBtn = document.getElementById("sideGetAppBtn");
  var appModalEl = document.getElementById("appModal");
  var appModal = appModalEl && window.bootstrap ? new bootstrap.Modal(appModalEl) : null;
  var installNowBtn = document.getElementById("triggerInstallBtn");

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
  });

  if (sideGetAppBtn && appModal) {
    sideGetAppBtn.addEventListener("click", function () {
      appModal.show();
    });
  }

  if (installNowBtn) {
    installNowBtn.addEventListener("click", async function () {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
      }
      if (appModal) appModal.hide();
    });
  }

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
});