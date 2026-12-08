const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =====================================================================
   DÉCOR : une forêt géante peinte en 4 plans.
   Pour utiliser ta propre illustration à la place, supprime cette partie
   et mets une image de fond sur #decor dans style.css.
   ===================================================================== */
let seed = 7;
const rnd = (min = 0, max = 1) => {
    seed = (seed * 16807) % 2147483647;
    return min + (seed / 2147483647) * (max - min);
};
const W = 1920, H = 1080;

function layer() {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    $("#decor").append(canvas);
    return canvas.getContext("2d");
}

function glow(c, x, y, radius, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// Amas de petites feuilles
function foliage(c, x, y, rx, ry, count, colors, size) {
    for (let i = 0; i < count; i++) {
        const a = rnd(0, 6.283), r = Math.sqrt(rnd());
        const dy = Math.sin(a) * r;
        c.fillStyle = colors[Math.min(colors.length - 1, Math.floor((dy + 1) / 2 * colors.length + rnd(-0.6, 0.6) + 0.1)) | 0] || colors[0];
        c.beginPath();
        c.ellipse(x + Math.cos(a) * r * rx, y + dy * ry, rnd(size * 0.6, size * 1.4), rnd(size * 0.25, size * 0.5), rnd(-1.2, 1.2), 0, 6.283);
        c.fill();
    }
}

// Branche, tronc ou racine : courbe qui s'affine, avec écorce et mousse
function limb(c, p, w0, w1, color, bark, moss) {
    const at = (t, i) => {
        const u = 1 - t;
        return u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i];
    };
    const steps = 160;
    c.fillStyle = color;
    for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        c.beginPath();
        c.arc(at(t, 0), at(t, 1), (w0 + (w1 - w0) * t) / 2 * (1 + Math.sin(t * 37) * 0.04), 0, 6.283);
        c.fill();
    }
    if (bark) {
        c.lineCap = "round";
        for (let n = 0; n < 260; n++) {
            const t = rnd(0, 0.95), off = rnd(-0.45, 0.45), w = w0 + (w1 - w0) * t;
            c.strokeStyle = off < -0.12 ? bark[0] : bark[1];
            c.lineWidth = rnd(1, 4);
            c.beginPath();
            for (let k = 0; k < 6; k++) {
                const tt = Math.min(1, t + k * 0.012);
                c.lineTo(at(tt, 0) + off * w + rnd(-3, 3), at(tt, 1) + off * w * 0.25);
            }
            c.stroke();
        }
    }
    if (moss) {
        for (let n = 0; n < 45; n++) {
            const t = rnd(), w = w0 + (w1 - w0) * t;
            foliage(c, at(t, 0) + rnd(-0.25, 0.25) * w, at(t, 1) - w * 0.38, w * 0.22 + 8, w * 0.1 + 5, 45, moss, 5);
        }
    }
}

function vine(c, x, y, length, color) {
    const bend = rnd(-90, 90);
    c.strokeStyle = color;
    c.lineWidth = rnd(2, 5);
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + bend, y + length * 0.6, x + bend * 0.3, y + length);
    c.stroke();
    c.fillStyle = color;
    for (let t = 0.05; t < 1; t += 0.035) {
        const px = x + 2 * (1 - t) * t * bend + t * t * bend * 0.3;
        const py = y + 2 * (1 - t) * t * length * 0.6 + t * t * length;
        c.beginPath();
        c.ellipse(px + rnd(-9, 9), py, rnd(5, 12), rnd(2, 5), rnd(-1, 1), 0, 6.283);
        c.fill();
    }
}

function frond(c, x, y, angle, length, color) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = c.strokeStyle = color;
    const bendAt = (t) => t * t * length * 0.35;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(length * 0.5, 0, length, bendAt(1));
    c.stroke();
    for (let t = 0.08; t < 1; t += 0.045) {
        const size = length * 0.2 * (1 - t) + 8;
        for (const side of [-1, 1]) {
            c.beginPath();
            c.ellipse(t * length + size * 0.35, bendAt(t) + side * size * 0.55, size * 0.7, size * 0.17, side * 0.95, 0, 6.283);
            c.fill();
        }
    }
    c.restore();
}

function paint() {
    // Plan 1 : ciel, lumière et forêt lointaine dans la brume
    let c = layer();
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#35594c");
    sky.addColorStop(0.5, "#6f9678");
    sky.addColorStop(1, "#1c3329");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    glow(c, 1150, 230, 700, "#fff0b8dd");
    for (let i = 0; i < 16; i++) {
        const x = rnd(0, W), w = rnd(18, 70);
        limb(c, [[x, H], [x + rnd(-120, 120), 700], [x + rnd(-120, 120), 350], [x + rnd(-150, 150), -80]], w, w * 0.5, "#4a7060b0");
    }
    for (let i = 0; i < 20; i++) foliage(c, rnd(0, W), rnd(-40, 330), rnd(90, 210), rnd(40, 100), 220, ["#668b6a99", "#44695499"], 15);
    for (let i = 0; i < 14; i++) foliage(c, rnd(0, W), rnd(800, 1000), rnd(120, 240), rnd(50, 110), 260, ["#54795ccc", "#2f5240cc"], 15);
    glow(c, 900, 760, 800, "#b5d6b077");

    // Plan 2 : l'arbre ancien, ses branches et la grande racine-pont
    c = layer();
    const bark = ["#7d704877", "#17140c99"], moss = ["#a3b950", "#6c8c37", "#3d5a28"];
    limb(c, [[1560, 1180], [1370, 820], [1790, 460], [1420, -120]], 330, 170, "#3b3523", bark);
    limb(c, [[1700, 1150], [1860, 700], [1420, 480], [1650, -100]], 160, 90, "#302c1d", bark);
    limb(c, [[1560, 420], [1250, 330], [1050, 90], [640, 110]], 95, 22, "#332e1e", bark, moss);
    limb(c, [[-120, 640], [420, 520], [900, 1010], [1660, 860]], 150, 105, "#40391f", bark, moss);
    limb(c, [[1500, 900], [1250, 880], [1200, 1030], [980, 1130]], 100, 30, "#35301d", bark, moss);
    limb(c, [[130, 1150], [330, 760], [-60, 420], [150, -80]], 190, 110, "#2e2b1c", bark, moss);
    for (let i = 0; i < 26; i++) vine(c, rnd(120, 1700), rnd(-20, 190), rnd(180, 520), "#35512acc");
    for (let i = 0; i < 16; i++) foliage(c, rnd(500, 1900), rnd(-30, 150), rnd(100, 190), rnd(45, 85), 420, ["#93ad4c", "#597b36", "#2c4a2a"], 12);
    for (let i = 0; i < 9; i++) foliage(c, rnd(1250, 1850), rnd(900, 1040), rnd(90, 170), rnd(50, 90), 330, ["#7f9c45", "#48662f", "#223a22"], 13);

    // Plan 3 : fougères du sol
    c = layer();
    for (let i = 0; i < 34; i++) {
        const x = i < 17 ? rnd(-60, 620) : rnd(1250, 1980);
        frond(c, x, rnd(1040, 1130), rnd(-2.6, -0.55), rnd(160, 330), ["#223f25", "#355a2c", "#4d7433"][i % 3]);
    }
    for (let i = 0; i < 12; i++) foliage(c, rnd(0, W), rnd(1060, 1120), 190, 80, 300, ["#2b4a29", "#12251a"], 17);

    // Plan 4 : premier plan sombre qui encadre l'écran
    c = layer();
    for (const [x, y] of [[40, 40], [260, -30], [1880, 20], [1700, -50]]) foliage(c, x, y, 250, 130, 520, ["#15291b", "#07130d"], 24);
    for (let i = 0; i < 7; i++) vine(c, i < 4 ? rnd(0, 330) : rnd(1620, 1920), -20, rnd(300, 640), "#091710");
    for (let i = 0; i < 14; i++) frond(c, i < 7 ? rnd(-40, 150) : rnd(1770, 1960), rnd(960, 1130), i < 7 ? rnd(-1.6, -0.3) : rnd(-2.8, -1.5), rnd(260, 440), "#08150e");
}
paint();

/* ---------- Sons (fabriqués par le navigateur, aucun fichier) ---------- */
let audio;
let soundOn = true;
try { soundOn = localStorage.getItem("son") !== "off"; } catch {}

// Une note : fréquence, durée, volume, retard, forme d'onde, fréquence d'arrivée
function note(freq, length, volume, delay = 0, type = "sine", to = freq) {
    const start = audio.currentTime + delay;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    o.frequency.exponentialRampToValueAtTime(to, start + length);
    g.gain.setValueAtTime(volume, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + length);
    o.connect(g).connect(audio.destination);
    o.start(start);
    o.stop(start + length);
}
// Souffle filtré : pour le froissement d'une page
function rustle(length, volume) {
    const buffer = audio.createBuffer(1, audio.sampleRate * length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / data.length);
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), g = audio.createGain();
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = 2500;
    g.gain.value = volume;
    source.connect(filter).connect(g).connect(audio.destination);
    source.start();
}
const sounds = {
    hover: () => note(900, 0.05, 0.025),
    click: () => { note(210, 0.12, 0.18, 0, "triangle", 90); note(1200, 0.05, 0.03); },
    travel: () => { rustle(0.35, 0.12); [392, 523, 659].forEach((f, i) => note(f, 0.35, 0.07, i * 0.07, "triangle")); },
    select: () => { note(523, 0.18, 0.09, 0, "triangle"); note(784, 0.3, 0.08, 0.08, "triangle"); },
    page: () => rustle(0.22, 0.22),
    open: () => note(260, 0.28, 0.1, 0, "triangle", 780),
    close: () => note(600, 0.22, 0.1, 0, "triangle", 200),
};
function play(name) {
    if (!soundOn) return;
    // Les navigateurs n'autorisent le son qu'après un premier clic ou une touche.
    if (!navigator.userActivation?.hasBeenActive && navigator.userActivation) return;
    audio ??= new AudioContext();
    audio.resume();
    sounds[name]();
}
const soundButton = $(".sound");
function showSound() {
    soundButton.setAttribute("aria-pressed", soundOn);
    soundButton.textContent = `Son : ${soundOn ? "on" : "off"}`;
}
showSound();
soundButton.addEventListener("click", () => {
    soundOn = !soundOn;
    try { localStorage.setItem("son", soundOn ? "on" : "off"); } catch {}
    showSound();
    play("select");
});
function soundFor(el) {
    if (el.matches(".sound")) return null;
    if (el.matches(".hud a, .board a")) return "travel";
    if (el.matches(".entry")) return "select";
    if (el.matches(".thumbs button, .turn button")) return "page";
    if (el.matches(".stage, .read")) return "open";
    if (el.matches(".close")) return "close";
    return "click";
}
$$("a, button").forEach((el) => {
    el.addEventListener("pointerenter", () => play("hover"));
    el.addEventListener("click", () => { const name = soundFor(el); if (name) play(name); });
});

/* ---------- Navigation entre les lieux ---------- */
const screens = $$(".screen");
const names = screens.map((screen) => screen.id);
let place = 0;
function go() {
    const hash = location.hash.slice(1);
    place = Math.max(0, names.indexOf(hash));
    screens.forEach((screen, i) => screen.classList.toggle("active", i === place));
    document.body.dataset.screen = names[place];
    $$(".hud nav a").forEach((a, i) => a.setAttribute("aria-current", i === place ? "page" : "false"));
    screens[place].scrollTop = 0;
}
// Évite que le navigateur fasse défiler la page vers l'ancre.
addEventListener("hashchange", () => { go(); scrollTo(0, 0); });
go();

const hint = $(".hint"), defaultHint = hint.textContent;
$$("[data-hint]").forEach((link) => {
    for (const type of ["pointerenter", "focus"]) link.addEventListener(type, () => (hint.textContent = link.dataset.hint));
    for (const type of ["pointerleave", "blur"]) link.addEventListener(type, () => (hint.textContent = defaultHint));
});

/* ---------- Journal des projets ---------- */
const entries = $$(".entry");
function openProject(id) {
    $$(".sheet").forEach((sheet) => (sheet.hidden = sheet.id !== id));
    entries.forEach((entry) => entry.setAttribute("aria-current", entry.dataset.project === id));
}
entries.forEach((entry) => entry.addEventListener("click", () => openProject(entry.dataset.project)));
openProject("gramophone");

$$(".filters button").forEach((button) => {
    button.addEventListener("click", () => {
        const wanted = button.dataset.filter;
        $$(".filters button").forEach((b) => b.setAttribute("aria-pressed", b === button));
        entries.forEach((e) => (e.hidden = wanted !== "all" && !e.dataset.category.split(" ").includes(wanted)));
        const first = entries.find((e) => !e.hidden && !e.disabled);
        if (first) openProject(first.dataset.project);
    });
});

/* ---------- Image en grand et lecteur du document ---------- */
const viewer = $(".viewer");
let pages = 0, page = 1;
function showViewer(src, alt, label = alt) {
    $("img", viewer).src = src;
    $("img", viewer).alt = alt;
    $("p", viewer).textContent = label;
    if (!viewer.open) viewer.showModal();
}
function showPage(number) {
    page = Math.min(pages, Math.max(1, number));
    const src = `documents/god/p-${String(page).padStart(2, "0")}.jpg`;
    showViewer(src, `Game Overview Document, page ${page}`, `Page ${page} / ${pages}`);
    $(".prev", viewer).disabled = page === 1;
    $(".next", viewer).disabled = page === pages;
}
$$(".sheet").forEach((sheet) => {
    const stage = $(".stage img", sheet);
    const thumbs = $$(".thumbs button", sheet);
    thumbs.forEach((thumb, i) => {
        thumb.setAttribute("aria-current", i === 0);
        thumb.addEventListener("click", () => {
            const image = $("img", thumb);
            stage.src = image.getAttribute("src");
            stage.alt = image.alt;
            thumbs.forEach((t) => t.setAttribute("aria-current", t === thumb));
        });
    });
    $(".stage", sheet).addEventListener("click", () => {
        pages = 0;
        $(".prev", viewer).hidden = $(".next", viewer).hidden = true;
        showViewer(stage.getAttribute("src"), stage.alt);
    });
});
$(".read").addEventListener("click", (event) => {
    pages = Number(event.currentTarget.dataset.pages);
    $(".prev", viewer).hidden = $(".next", viewer).hidden = false;
    showPage(1);
});
$(".prev", viewer).addEventListener("click", () => showPage(page - 1));
$(".next", viewer).addEventListener("click", () => showPage(page + 1));
viewer.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (pages && step) { showPage(page + step); play("page"); }
});
$(".close", viewer).addEventListener("click", () => viewer.close());
viewer.addEventListener("cancel", () => play("close"));

/* ---------- Clavier ---------- */
addEventListener("keydown", (event) => {
    if (viewer.open || event.altKey || event.ctrlKey || event.metaKey) return;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (event.key === "Escape") location.hash = "camp";
    else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        location.hash = names[(place + step + names.length) % names.length];
    } else if (step) {
        const items = $$(".board a, .entry:not(:disabled), .action", screens[place]).filter((el) => el.offsetParent);
        if (!items.length) return;
        event.preventDefault();
        const now = items.indexOf(document.activeElement);
        items[now < 0 ? 0 : (now + step + items.length) % items.length].focus();
        play("hover");
    }
});

/* ---------- Parallaxe, lucioles et feuilles qui tombent ---------- */
const planes = $$("#decor canvas");
const fx = $("#lucioles"), c = fx.getContext("2d");
const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
let target = null;
const resize = () => { fx.width = innerWidth; fx.height = innerHeight; };
addEventListener("resize", resize);
resize();

addEventListener("pointermove", (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    target = event.target.closest("a, button");
    if (calm) return;
    planes.forEach((plane, i) => {
        plane.style.setProperty("--x", `${(0.5 - mouse.x / innerWidth) * (i + 1) * 13}px`);
        plane.style.setProperty("--y", `${(0.5 - mouse.y / innerHeight) * (i + 1) * 7}px`);
    });
});
addEventListener("focusin", (event) => (target = event.target));

const any = (max) => Math.random() * max;
const flies = Array.from({ length: 38 }, () => ({ x: any(innerWidth), y: any(innerHeight), vx: 0, vy: 0, a: any(6.28), r: 15 + any(70) }));
const leaves = Array.from({ length: 16 }, () => ({ x: any(1), y: any(1), s: 4 + any(7), a: any(6.28) }));

function frame(time) {
    c.clearRect(0, 0, fx.width, fx.height);
    // Dans le journal, rien ne passe devant tes créations.
    const quiet = document.body.dataset.screen === "projets";
    // Rayons de soleil
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < (quiet ? 0 : 4); i++) {
        const x = fx.width * (0.4 + i * 0.12) + Math.sin(time / 3000 + i * 2) * 25;
        const g = c.createLinearGradient(0, 0, 0, fx.height);
        g.addColorStop(0, `rgba(255,236,170,${0.05 + Math.sin(time / 1700 + i) * 0.02})`);
        g.addColorStop(1, "rgba(255,236,170,0)");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + 50 + i * 14, 0);
        c.lineTo(x - 190 + i * 14, fx.height);
        c.lineTo(x - 340, fx.height);
        c.fill();
    }
    c.globalCompositeOperation = "source-over";
    // Feuilles
    c.fillStyle = "#a8bd5c99";
    (quiet ? [] : leaves).forEach((leaf) => {
        leaf.y = (leaf.y + leaf.s / 16000) % 1.05;
        leaf.a += 0.015;
        c.beginPath();
        c.ellipse(leaf.x * fx.width + Math.sin(leaf.a) * 40, leaf.y * fx.height - 20, leaf.s, leaf.s * 0.4, leaf.a, 0, 6.283);
        c.fill();
    });
    // Lucioles : elles entourent l'élément survolé ou sélectionné
    const box = target?.offsetParent ? target.getBoundingClientRect() : null;
    c.fillStyle = "#d3ff84";
    c.shadowColor = "#9dff3c";
    c.shadowBlur = 14;
    flies.forEach((fly, i) => {
        if (quiet && (i > 11 || !box || target.closest(".sheet"))) return;
        fly.a += box ? 0.03 : 0.01;
        const gx = box ? box.left + box.width / 2 + Math.cos(fly.a + i) * (box.width / 2 + 10) : mouse.x + Math.cos(fly.a + i) * fly.r * 2;
        const gy = box ? box.top + box.height / 2 + Math.sin(fly.a + i) * (box.height / 2 + 10) : mouse.y + Math.sin(fly.a * 2 + i) * fly.r;
        fly.vx = (fly.vx + (gx - fly.x) * 0.0022) * 0.91;
        fly.vy = (fly.vy + (gy - fly.y) * 0.0022) * 0.91;
        fly.x += fly.vx;
        fly.y += fly.vy;
        c.beginPath();
        c.arc(fly.x, fly.y, 1.4 + (i % 3) * 0.5, 0, 6.283);
        c.fill();
    });
    c.shadowBlur = 0;
    requestAnimationFrame(frame);
}
if (!calm) requestAnimationFrame(frame);
