/* =========================================================
   Virasat Solutions: site interactions
   ========================================================= */

/**
 * ENQUIRY FORM
 * ------------
 * The form has two buttons:
 *   - "Send on WhatsApp" opens WhatsApp with the enquiry typed out, addressed to `whatsapp`.
 *   - "Send Enquiry" posts the enquiry to `enquiryEndpoint`, a Cloudflare Worker
 *     (source in /worker) that checks Cloudflare Turnstile and emails it to `email`.
 *     If that is unavailable, the visitor is offered Gmail (desktop), their email
 *     app (phones) or WhatsApp instead.
 */
const SITE = {
  email: "virasatsolutions.india@gmail.com",
  whatsapp: "919811752604",
  enquiryEndpoint: "https://forms.virasatsolutions.in",
};

document.documentElement.classList.add("js");

// Turnstile calls this (data-error-callback) if the security check cannot run,
// e.g. blocked by the network or an unlisted hostname. Returning true stops it throwing.
window.vsTurnstileError = () => { window.vsTurnstileFailed = true; return true; };

/* ---------- Active navigation ---------- */
(() => {
  const page = location.pathname.split("/").pop() || "index.html";
  const productPages = ["archival-boxes.html", "folders-enclosures.html", "photo-storage.html", "materials.html", "standard-dimensions.html"];
  document.querySelectorAll(".site-nav a, .subnav a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === page || (href === "index.html" && page === "")) a.setAttribute("aria-current", "page");
    if (href === "products.html" && productPages.includes(page)) a.setAttribute("aria-current", "page");
    if (href === "knowledge-centre.html" && page.startsWith("knowledge-")) a.setAttribute("aria-current", "page");
  });
})();

/* ---------- Header shadow ---------- */
const header = document.querySelector(".site-header");
const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Mobile navigation ---------- */
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");
if (toggle && nav) {
  const setNav = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("open", open);
  };
  toggle.addEventListener("click", () => setNav(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });
  // On small screens each dropdown opens and closes with its own arrow button.
  nav.querySelectorAll(".sub-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.parentElement.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });
}

/* ---------- Reveal on scroll ---------- */
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
      el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 5) * 70}ms`;
      el.classList.add("visible");
      io.unobserve(el);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("visible"));
}

/* ---------- Section sub-navigation highlight (product & knowledge pages) ---------- */
const spyLinks = [...document.querySelectorAll(".subnav a[href^='#']")];
if (spyLinks.length) {
  const targets = spyLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const spy = () => {
    let current = targets[0]?.id;
    targets.forEach((t) => { if (t.getBoundingClientRect().top < 200) current = t.id; });
    spyLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
  };
  window.addEventListener("scroll", spy, { passive: true });
  spy();
}

/* ---------- Product image thumbnails ---------- */
document.querySelectorAll(".product .thumbs").forEach((strip) => {
  const main = strip.parentElement.querySelector(".main-img");
  strip.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      main.src = btn.dataset.full;
      main.alt = btn.querySelector("img").alt;
      main.closest("button").dataset.full = btn.dataset.full;
      strip.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    });
  });
});

/* ---------- Lightbox ---------- */
const lightbox = document.getElementById("lightbox");
if (lightbox && typeof lightbox.showModal === "function") {
  const lbImg = lightbox.querySelector("img");
  const lbCap = lightbox.querySelector("p");
  document.querySelectorAll("[data-lightbox]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const img = btn.querySelector("img");
      lbImg.src = btn.dataset.full || img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = btn.dataset.caption || img.alt;
      lightbox.showModal();
    });
  });
  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });
}

/* ---------- Enquire about a specific product ---------- */
document.querySelectorAll("[data-product]").forEach((a) => {
  a.addEventListener("click", () => {
    try { sessionStorage.setItem("vs-product", a.dataset.product); } catch (_) { /* storage unavailable */ }
  });
});

/* ---------- Footer year ---------- */
document.querySelectorAll(".year").forEach((el) => { el.textContent = new Date().getFullYear(); });

/* ---------- Enquiry form ---------- */
const form = document.getElementById("enquiry-form");
if (form) {
  const statusBox = form.querySelector(".form-status");
  const emailBtn = form.querySelector("button[value='email']");

  // Prefill from "Enquire" buttons on product pages (?product=... or stored value)
  const params = new URLSearchParams(location.search);
  let preset = params.get("product");
  if (!preset) { try { preset = sessionStorage.getItem("vs-product"); sessionStorage.removeItem("vs-product"); } catch (_) { preset = null; } }
  if (preset && form.elements.message && !form.elements.message.value) {
    form.elements.message.value = `I would like a quotation for: ${preset}\n\nQuantity / sizes required: `;
  }

  const validators = {
    name: (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
    phone: (v) => {
      const d = v.replace(/\D/g, "");
      return d.length >= 10 && d.length <= 13 ? "" : "Please enter a valid contact number.";
    },
    email: (v) => (!v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please check the email address."),
    message: (v) => (v.trim().length >= 10 ? "" : "Please describe your query (at least 10 characters)."),
  };

  const validateField = (input) => {
    const msg = validators[input.name](input.value);
    const field = input.closest(".field");
    field.classList.toggle("invalid", Boolean(msg));
    field.querySelector(".error").textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  };

  Object.keys(validators).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => { if (input.closest(".field").classList.contains("invalid")) validateField(input); });
  });

  const showStatus = (type, html) => { statusBox.className = `form-status ${type}`; statusBox.innerHTML = html; };
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusBox.textContent = "";
    statusBox.className = "form-status";
    if (form.elements.botcheck && form.elements.botcheck.checked) return;

    const ok = Object.keys(validators).map((n) => validateField(form.elements[n]));
    if (ok.includes(false)) { form.querySelector(".invalid input, .invalid textarea").focus(); return; }

    const via = (e.submitter && e.submitter.value) || "whatsapp";
    const fd = new FormData(form);
    const d = {
      name: fd.get("name").trim(),
      organisation: (fd.get("organisation") || "").trim(),
      phone: fd.get("phone").trim(),
      email: (fd.get("email") || "").trim(),
      interest: fd.get("interest") || "",
      message: fd.get("message").trim(),
    };
    const first = esc(d.name.split(" ")[0]);
    const subject = `Website enquiry: ${d.name}${d.organisation ? ` (${d.organisation})` : ""}`;
    const details = [
      `Name: ${d.name}`,
      d.organisation && `Organisation: ${d.organisation}`,
      `Contact no.: ${d.phone}`,
      d.email && `Email: ${d.email}`,
      d.interest && `Enquiry about: ${d.interest}`,
    ].filter(Boolean);
    const lines = [...details, "", d.message];

    if (via === "whatsapp") {
      const text = ["Hello Virasat Solutions, I have an enquiry from your website.", "", ...lines].join("\n");
      const url = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
      // No "noopener" feature here: with it, window.open always returns null,
      // which would make the fallback navigate this page as well.
      const win = window.open(url, "_blank");
      if (win) win.opener = null;
      else window.location.href = url;
      showStatus("success", `Thank you, ${first}. WhatsApp should now open with your enquiry typed out: just press <strong>Send</strong>. If it did not open, <a href="${url}" target="_blank" rel="noopener">tap here</a>.`);
      return;
    }

    // Fallback routes when direct sending is not possible.
    const su = encodeURIComponent(subject);
    const body = encodeURIComponent(lines.join("\n"));
    const mailto = `mailto:${SITE.email}?subject=${su}&body=${body}`;
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE.email)}&su=${su}&body=${body}`;
    const fallbackLinks = `<a href="${gmail}" target="_blank" rel="noopener">send it with Gmail</a>, <a href="${mailto}">use your email app</a>, or press <strong>Send on WhatsApp</strong>`;

    const openEmailApp = () => {
      // Phones and tablets have a mail app set up, so use it. Desktops often
      // do not, so open a Gmail compose window in a new tab instead.
      const isPhone = window.matchMedia("(pointer: coarse)").matches ||
        /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent);
      if (isPhone) {
        window.location.href = mailto;
        showStatus("success", `Thank you, ${first}. Your email app should now open with your enquiry ready to send. If nothing opened, email us at <a href="mailto:${SITE.email}">${SITE.email}</a> or use <strong>Send on WhatsApp</strong> instead.`);
        return;
      }
      const win = window.open(gmail, "_blank");
      if (win) win.opener = null;
      else window.location.href = gmail;
      showStatus("success", `Thank you, ${first}. Gmail should now open in a new tab with your enquiry ready to send. Not using Gmail? <a href="${mailto}">Open in your email app</a>, email us at <a href="mailto:${SITE.email}">${SITE.email}</a>, or use <strong>Send on WhatsApp</strong>.`);
    };

    const token = String(fd.get("cf-turnstile-response") || "");
    // Security check unavailable (script blocked, errored, or still no answer after
    // 20 seconds): use Gmail or the email app instead so the visitor is never stuck.
    const checkUnavailable = !window.turnstile || window.vsTurnstileFailed || performance.now() > 20000;
    if (!SITE.enquiryEndpoint || (!token && checkUnavailable)) { openEmailApp(); return; }
    if (!token) {
      showStatus("error-msg", "Please wait a moment for the security check to finish, then press <strong>Send Enquiry</strong> again.");
      return;
    }

    emailBtn.classList.add("is-loading");
    emailBtn.disabled = true;
    try {
      const res = await fetch(SITE.enquiryEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...d, turnstile: token }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);
      form.reset();
      showStatus("success", `<strong>Thank you, ${first}.</strong> Your enquiry has been sent to Virasat Solutions. We will get back to you by phone or email.`);
    } catch (err) {
      console.error("Enquiry form error:", err);
      showStatus("error-msg", `Sorry, your enquiry could not be sent just now. Please ${fallbackLinks}.`);
    } finally {
      emailBtn.classList.remove("is-loading");
      emailBtn.disabled = false;
      if (window.turnstile) window.turnstile.reset();
    }
  });
}
