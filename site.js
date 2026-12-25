const $ = selector => document.querySelector(selector);
const clientMenu = $("#clientMenu");
document.addEventListener("click", event => {
  if (!clientMenu.contains(event.target) || event.target.closest("a")) clientMenu.open = false;
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && clientMenu.open) {
    clientMenu.open = false;
    clientMenu.querySelector("summary").focus();
  }
});

const home = $("#home");
const reader = $("#reader");
const dialog = $("dialog");
const hero = $("#hero");
const backdrop = $("#hero video");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const articles = Array.from(document.querySelectorAll("article"));
const filters = Array.from(document.querySelectorAll(".filters button"));
const search = $("input");
const number = value => String(value).padStart(2, "0");
const features = [
  ["回信", "把一篇微小说改成六个镜头，剪出 24 秒有声短片。", "reply", "novel", "reply6"],
  ["一景两镜", "在第二秒切入近景，让钟声跨过剪切点。", "twoShots", "cut", "closeup"],
  ["竖屏取景", "把横版短片装进手机屏幕，为光束保留空间。", "portrait", "vertical", "portrait"],
  ["灯塔来信", "从空白画布出发，亲手完成一支有声短片。", "final", "start", "final"]
];
let slide = 0;
let current = -1;
let paused = reduced.matches;
let category = 0;
let lastRead;
try { lastRead = localStorage.getItem("wangcaiLesson") } catch {}

function reveal(element, x = 0, y = 24) {
  if (reduced.matches) return;
  element.animate([
    { opacity: 0, transform: 'translate(' + x + 'px,' + y + 'px)' },
    { opacity: 1, transform: 'translate(0,0)' }
  ], { duration: 530, easing: 'cubic-bezier(.2,.75,.25,1)' });
}

function syncMotion() {
  const playing = !paused && !home.hidden && !dialog.open && hero.getBoundingClientRect().bottom > 0;
  hero.classList.toggle("moving", playing);
  if (playing && slide !== 0) {
    backdrop.play().catch(error => {
      if (error.name === "NotAllowedError") {
        paused = true;
        syncMotion();
      }
    });
  } else backdrop.pause();
  $("#freeze").textContent = paused ? "▷" : "Ⅱ";
  $("#freeze").setAttribute("aria-label", paused ? "播放背景动画" : "暂停背景动画");
}

function feature(index) {
  slide = (index + features.length) % features.length;
  const [title, description, file, lesson, poster] = features[slide];
  hero.dataset.slide = slide;
  $("#feature h1").textContent = title;
  $("#feature p").textContent = description;
  $("#begin").hash = lesson;
  $("#slideNo").textContent = number(slide + 1);
  hero.style.setProperty("--step", (slide + 1) / features.length);
  $(".scene img").hidden = slide !== 0;
  backdrop.hidden = slide === 0;
  if (slide !== 0) {
    backdrop.poster = "images/" + poster + ".jpg";
    backdrop.muted = true;
    backdrop.src = "practice/" + file + ".mp4";
  }
  Array.from($("#dots").children).forEach((dot, i) => dot.setAttribute("aria-pressed", i === slide));
  reveal($("#feature"), 28, 0);
  reveal($(".scene"), 0, 0);
  if (!reduced.matches) {
    $("#feature h1").animate([
      { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0)" }
    ], { duration: 780, easing: "ease-out" });
  }
  syncMotion();
}
features.forEach(([title], index) => {
  const dot = document.createElement("button");
  dot.setAttribute("aria-label", title);
  const thumbnail = new Image();
  thumbnail.alt = "";
  thumbnail.src = index === 0 ? "images/shore.webp" : "images/" + features[index][4] + ".jpg";
  dot.append(thumbnail);
  dot.onclick = () => feature(index);
  $("#dots").append(dot);
});
const embers = $(".embers");
for (let i = 0; i < 38; i++) {
  const spark = document.createElement("i");
  spark.style.left = Math.random() * 100 + "%";
  spark.style.top = Math.random() * 100 + "%";
  spark.style.animationDelay = -Math.random() * 12 + "s";
  spark.style.animationDuration = 5 + Math.random() * 8 + "s";
  embers.append(spark);
}
$("#prev").onclick = () => feature(slide - 1);
$("#next").onclick = () => feature(slide + 1);
$("#freeze").onclick = () => {
  paused = !paused;
  syncMotion();
};
reduced.onchange = () => {
  paused = reduced.matches;
  syncMotion();
  position();
};
new IntersectionObserver(syncMotion).observe(hero);

function preview(element) {
  $("dialog div").replaceChildren(element);
  dialog.showModal();
  reveal(dialog);
  syncMotion();
}
$("#watch").onclick = () => {
  const video = document.createElement("video");
  video.src = "practice/" + features[slide][2] + ".mp4";
  video.controls = video.playsInline = true;
  preview(video);
  video.play().catch(() => {});
};
$("dialog button").onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close() };
dialog.onclose = () => {
  $("dialog video")?.pause();
  $("dialog div").replaceChildren();
  syncMotion();
};

const cardObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    reveal(entry.target);
    cardObserver.unobserve(entry.target);
  }
});
const covers = ["welcome", "menu", "flow", "audio", "range", "motion", "object", "monitor", "final", "installed",
  "sequence", "closeup", "sound", "portrait", "coast", "route", "mix", "preview",
  "fourShots", "arrival", "speakers", "lin", "exportFilm", "both",
  "reply1", "reply2", "reply3", "replyBoard", "reply6", "reply4", "reply5", "reply6",
  "mcpSetup", "mcpProject", "mcpCanvas", "reply4"];
const cards = articles.map((article, index) => {
  const label = number(index + 1);
  const title = article.querySelector("h1").textContent;
  const link = document.createElement("a");
  link.href = "#" + article.id;
  link.textContent = label + "　" + title;
  $("#outline").append(link);
  const card = link.cloneNode();
  card.className = "card";
  const cover = covers[index];
  const src = cover === "coast" ? "practice/coast.jpg" : "images/" + cover + (cover === "sound" ? ".png" : ".jpg");
  card.innerHTML = '<div class="thumb"><img alt="" loading="lazy" src="' + src + '"><span>' +
    (article.querySelector('a[href^="videos/"]') ? "▶  视频实录" : "图文实操") + '</span></div><div class="meta">LESSON　' + label + '</div><h3></h3>';
  card.querySelector("h3").textContent = title;
  $("#grid").append(card);
  cardObserver.observe(card);
  return card;
});

function filterCourses() {
  const term = search.value.toLowerCase().trim();
  cards.forEach((card, index) => {
    const scope = [10, 18, 24, 32, articles.length].findIndex(end => index < end) + 1;
    card.hidden = (category !== 0 && category !== scope) || !articles[index].textContent.toLowerCase().includes(term);
  });
  $("#empty").hidden = cards.some(card => !card.hidden);
}
filters.forEach((button, index) => {
  button.onclick = () => {
    category = index;
    filters.forEach(item => item.setAttribute("aria-pressed", item === button));
    filterCourses();
    reveal($("#grid"), 0, 12);
  };
});
search.oninput = filterCourses;

function prepare(article) {
  if (article.dataset.ready) return;
  article.dataset.ready = "true";
  const movie = article.querySelector('a[href$=".mp4"]');
  if (movie && !movie.closest("table")) {
    const player = document.createElement("video");
    player.src = movie.href;
    player.controls = player.playsInline = true;
    player.preload = "metadata";
    player.setAttribute("aria-label", movie.textContent);
    movie.parentElement.before(player);
    movie.download = "";
    movie.textContent = "下载视频 ↓";
  }
  article.querySelectorAll("img").forEach(image => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.onclick = () => {
      const enlarged = new Image();
      enlarged.src = image.src;
      enlarged.alt = image.alt;
      preview(enlarged);
    };
    image.onkeydown = event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        image.click();
      }
    };
  });
  article.querySelectorAll("blockquote").forEach(quote => {
    const copy = document.createElement("button");
    const text = quote.innerText.trim();
    copy.textContent = "复制文字";
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(text);
        copy.textContent = "已复制";
      } catch {
        copy.textContent = "请选中文字复制";
      }
      setTimeout(() => copy.textContent = "复制文字", 2200);
    };
    quote.append(copy);
  });
}

function pageLink(index, direction) {
  const link = document.createElement("a");
  const item = articles[index];
  link.href = item ? "#" + item.id : "#courses";
  link.textContent = direction + (item ? item.querySelector("h1").textContent : "课程目录");
  return link;
}

function route() {
  const hash = location.hash.slice(1);
  const previous = current;
  current = articles.findIndex(item => item.id === hash);
  if (dialog.open) dialog.close();
  reader.querySelectorAll("video").forEach(video => video.pause());
  articles.forEach((article, index) => article.hidden = index !== current);
  home.hidden = current >= 0;
  reader.hidden = !home.hidden;
  if (current >= 0) {
    const article = articles[current];
    document.title = article.querySelector("h1").textContent + " · WangCai 创作学院";
    prepare(article);
    $(".info span").textContent = "LESSON　" + number(current + 1) + " / " + articles.length;
    $("#turn").replaceChildren(pageLink(current - 1, "←　"), pageLink(current + 1, "下一页　→　"));
    $("#outline [aria-current]")?.removeAttribute("aria-current");
    const active = $("#outline").children[current];
    active.setAttribute("aria-current", "page");
    $("aside").scrollTop = active.offsetTop - $("aside").clientHeight / 2;
    window.scrollTo({ top: 0, behavior: "instant" });
    reveal($(".page"), current > previous ? 45 : -45, 0);
    lastRead = article.id;
    try { localStorage.setItem("wangcaiLesson", lastRead) } catch {}
  } else {
    document.title = "回信 · WangCai 创作学院";
    const saved = articles.findIndex(item => item.id === lastRead);
    if (saved >= 0) {
      $("#continueReading").hidden = false;
      $("#continueReading").href = "#" + lastRead;
      $("#continueReading").textContent = "继续第 " + number(saved + 1) + " 课 →";
    }
    const target = ["resources", "courses"].includes(hash) ? $("#" + hash) : home;
    target.scrollIntoView({ behavior: previous >= 0 ? "instant" : "auto" });
  }
  position();
  syncMotion();
}

function position() {
  document.body.classList.toggle("solid", current >= 0 || scrollY > 40);
  const range = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  $("#progress").style.transform = "scaleX(" + (current < 0 ? 0 : Math.min(1, scrollY / range)) + ")";
  hero.style.setProperty("--drift", reduced.matches ? "0px" : Math.min(120, scrollY * .16) + "px");
}
function turn(direction) {
  if (current < 0) {
    if (hero.getBoundingClientRect().bottom > innerHeight * .3) feature(slide + direction);
  } else if (articles[current + direction]) location.hash = articles[current + direction].id;
}
const interactive = target => target.closest("input, video:not(#hero video), audio, button, a, summary, [role=button]");
window.addEventListener("keydown", event => {
  if (dialog.open || interactive(event.target) || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === "ArrowLeft") turn(-1);
  if (event.key === "ArrowRight") turn(1);
});
let origin;
window.addEventListener("touchstart", event => {
  origin = !dialog.open && event.touches.length === 1 && !interactive(event.target) ? event.touches[0] : null;
}, { passive: true });
window.addEventListener("touchend", event => {
  if (!origin || origin.clientX < 26 || origin.clientX > innerWidth - 26 || getSelection().toString()) return;
  const point = event.changedTouches[0];
  const distance = point.clientX - origin.clientX;
  if (Math.abs(distance) > 70 && Math.abs(distance) > Math.abs(point.clientY - origin.clientY) * 2) {
    turn(distance < 0 ? 1 : -1);
  }
  origin = null;
}, { passive: true });
window.addEventListener("hashchange", route);
window.addEventListener("scroll", position, { passive: true });
window.addEventListener("resize", position);
route();
feature(0);
