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
  var mq = window.matchMedia("(min-width: 64rem)");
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

  // FormSubmit: AJAX for an inline thanks; if a photo is attached, submit normally
  // (the AJAX endpoint can't carry files) and FormSubmit redirects to thank-you.html.
  document.querySelectorAll("form.js-fs-form").forEach(function (form) {
    var ok = form.querySelector(".form-status--ok");
    var err = form.querySelector(".form-status--error");
    form.addEventListener("submit", function (e) {
      var file = form.querySelector('input[type="file"]');
      if (file && file.files && file.files.length) return; // native multipart POST
      if (!window.fetch) return;
      e.preventDefault();
      if (form.querySelector('[name="_honey"]').value) return;
      var data = {};
      new FormData(form).forEach(function (v, k) { if (typeof v === "string" && k !== "_honey") data[k] = v; });
      form.classList.add("is-sending");
      if (err) err.hidden = true;
      fetch(form.getAttribute("data-ajax"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          // FormSubmit returns success as the string "true"/"false"
          if (String(res.success) !== "true") throw new Error(res.message || "Not sent");
          form.classList.add("is-sent");
          if (ok) { ok.hidden = false; ok.scrollIntoView({ behavior: "smooth", block: "center" }); }
        })
        .catch(function () { if (err) err.hidden = false; })
        .then(function () { form.classList.remove("is-sending"); });
    });
  });
})();
