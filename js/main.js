/* Beneficial Backyards — mobile nav + solid header on scroll */
(function () {
  "use strict";
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");

  function onScroll() {
    if (header) header.classList.toggle("is-solid", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (!toggle || !nav) return;
  function setOpen(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    header.classList.toggle("nav-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  toggle.addEventListener("click", function () {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setOpen(false); toggle.focus(); }
  });
  nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
  var mq = window.matchMedia("(min-width: 70rem)");
  var onBp = function (e) { if (e.matches) setOpen(false); };
  if (mq.addEventListener) mq.addEventListener("change", onBp); else if (mq.addListener) mq.addListener(onBp);
})();

/* Sculpture preselect, conditional fields, sticky CTA, FormSubmit AJAX */
(function () {
  "use strict";
  var select = document.getElementById("piece");

  function choosePiece(slug) {
    if (!select || !slug) return;
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].getAttribute("data-piece") === slug) { select.selectedIndex = i; return; }
    }
  }
  if (select) {
    var params = new URLSearchParams(window.location.search);
    choosePiece(params.get("piece"));
    // Same-page gallery buttons: preselect and scroll without reloading
    document.querySelectorAll("a[data-piece]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var target = document.getElementById("enquire");
        if (!target) return;
        e.preventDefault();
        choosePiece(a.getAttribute("data-piece"));
        history.replaceState(null, "", "?piece=" + a.getAttribute("data-piece") + "#enquire");
        target.scrollIntoView({ behavior: "smooth" });
        setTimeout(function () { select.focus({ preventScroll: true }); }, 500);
      });
    });
  }

  // Show/hide blocks like data-show-when="Size=Custom"
  document.querySelectorAll("[data-show-when]").forEach(function (block) {
    var parts = block.getAttribute("data-show-when").split("=");
    var form = block.closest("form");
    function update() {
      var checked = form.querySelector('input[name="' + parts[0] + '"]:checked');
      block.hidden = !(checked && checked.value === parts[1]);
    }
    form.querySelectorAll('input[name="' + parts[0] + '"]').forEach(function (r) { r.addEventListener("change", update); });
    update();
  });

  // Sticky CTA hides while the form is on screen
  var sticky = document.querySelector(".sticky-cta");
  var enquire = document.getElementById("enquire");
  if (sticky && enquire && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      sticky.classList.toggle("is-hidden", entries[0].isIntersecting);
    }, { threshold: 0.05 }).observe(enquire);
  }

  // FormSubmit: AJAX without a photo, then redirect to thank-you.html after success;
  // if a photo is attached, submit normally
  // (the AJAX endpoint can't carry files) and FormSubmit redirects to thank-you.html.
  document.querySelectorAll("form.js-fs-form").forEach(function (form) {
    var err = form.querySelector(".form-status--error");
    var pending = false;
    form.addEventListener("submit", function (e) {
      if (pending) { e.preventDefault(); return; }
      var file = form.querySelector('input[type="file"]');
      if (file && file.files && file.files.length) return; // native multipart POST
      if (!window.fetch) return;
      e.preventDefault();
      if (form.querySelector('[name="_honey"]').value) return;
      var data = {};
      new FormData(form).forEach(function (v, k) { if (typeof v === "string" && k !== "_honey") data[k] = v; });
      pending = true;
      form.classList.add("is-sending");
      if (err) err.hidden = true;
      fetch(form.getAttribute("data-ajax"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (r) {
          if (!r.ok) throw new Error("Not sent");
          return r.json();
        })
        .then(function (res) {
          // FormSubmit returns success as the string "true"/"false"
          if (!res || String(res.success) !== "true") throw new Error((res && res.message) || "Not sent");
          form.classList.add("is-sent");
          var next = form.querySelector('[name="_next"]');
          window.location.assign(next && next.value ? next.value : "https://beneficialbackyards.co.nz/thank-you.html");
        })
        .catch(function () {
          pending = false;
          form.classList.remove("is-sending");
          if (err) err.hidden = false;
        });
    });
    // Allow another enquiry if the visitor returns using the browser's back button.
    window.addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      pending = false;
      form.classList.remove("is-sending", "is-sent");
      if (err) err.hidden = true;
    });
  });
})();

/* Before / after slider: pointer (mouse + touch) and keyboard */
(function () {
  "use strict";
  document.querySelectorAll(".ba").forEach(function (ba) {
    var handle = ba.querySelector(".ba-handle");
    var pos = 50, dragging = false, startX = 0, startY = 0, decided = false;
    function set(p) {
      pos = Math.max(0, Math.min(100, p));
      ba.style.setProperty("--pos", pos + "%");
      handle.setAttribute("aria-valuenow", Math.round(pos));
      handle.setAttribute("aria-valuetext", Math.round(pos) + "% before");
    }
    function fromEvent(e) {
      var r = ba.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    }
    ba.addEventListener("pointerdown", function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true; decided = e.pointerType === "mouse"; startX = e.clientX; startY = e.clientY;
      if (decided) { ba.setPointerCapture(e.pointerId); ba.classList.add("is-dragging"); fromEvent(e); }
    });
    ba.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      if (!decided) {
        // On touch, only take over once the gesture is clearly horizontal (vertical = page scroll)
        var dx = Math.abs(e.clientX - startX), dy = Math.abs(e.clientY - startY);
        if (dx < 6 && dy < 6) return;
        if (dy > dx) { dragging = false; return; }
        decided = true; ba.setPointerCapture(e.pointerId); ba.classList.add("is-dragging");
      }
      fromEvent(e);
    });
    function end(e) {
      if (dragging && !decided && e.type === "pointerup") fromEvent(e); // a tap jumps there
      dragging = false; ba.classList.remove("is-dragging");
    }
    ba.addEventListener("pointerup", end);
    ba.addEventListener("pointercancel", end);
    handle.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 20 : 5;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") set(pos - step);
      else if (e.key === "ArrowRight" || e.key === "ArrowUp") set(pos + step);
      else if (e.key === "Home") set(0);
      else if (e.key === "End") set(100);
      else return;
      e.preventDefault();
    });
    set(50);
  });
})();
