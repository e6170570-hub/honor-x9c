const STORAGE_KEY = "ella-embroidery-progress-v1";
const steps = [...document.querySelectorAll("[data-step]")];
const progressLabel = document.querySelector("#progress-label");
const progressTrack = document.querySelector("#progress-track");
const progressFill = document.querySelector("#progress-fill");
const finishNote = document.querySelector("#finish-note");
const saveStatus = document.querySelector("#save-status");
const uploadInput = document.querySelector("#pattern-upload");
const patternStage = document.querySelector("#pattern-stage");
const samplePattern = document.querySelector("#sample-pattern");
const listenButton = document.querySelector("#listen-button");
const installButton = document.querySelector("#install-button");

function readProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function updateProgress() {
  const completed = steps.filter((step) => step.checked).length;
  progressLabel.textContent = `${completed} از ${steps.length} مرحله`;
  progressTrack.setAttribute("aria-valuenow", String(completed));
  progressFill.style.width = `${(completed / steps.length) * 100}%`;
  finishNote.hidden = completed !== steps.length;
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(steps.map((step) => step.checked)));
    saveStatus.textContent = "پیشرفتت روی این دستگاه ذخیره شد ✓";
  } catch {
    saveStatus.textContent = "ذخیره‌سازی در این مرورگر در دسترس نیست.";
  }
  updateProgress();
}

readProgress().forEach((completed, index) => {
  if (steps[index]) steps[index].checked = Boolean(completed);
});
steps.forEach((step) => step.addEventListener("change", saveProgress));
updateProgress();

let imageUrl;
uploadInput.addEventListener("change", () => {
  const file = uploadInput.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    saveStatus.textContent = "لطفاً یک فایل تصویری انتخاب کن.";
    uploadInput.value = "";
    return;
  }
  if (imageUrl) URL.revokeObjectURL(imageUrl);
  imageUrl = URL.createObjectURL(file);
  const image = document.createElement("img");
  image.className = "uploaded-image";
  image.alt = `پیش‌نمایش طرح ${file.name}`;
  image.src = imageUrl;
  samplePattern.hidden = true;
  patternStage.querySelector(".uploaded-image")?.remove();
  patternStage.append(image);
  patternStage.classList.add("has-upload");
  document.querySelector("#pattern-title").textContent = file.name;
  saveStatus.textContent = "طرحت فقط برای پیش‌نمایش باز شد؛ چیزی بارگذاری نمی‌شود.";
});

listenButton.addEventListener("click", () => {
  if (!("speechSynthesis" in window)) {
    saveStatus.textContent = "پخش صوتی در این مرورگر پشتیبانی نمی‌شود.";
    return;
  }
  if (speechSynthesis.speaking) {
    speechSynthesis.cancel();
    listenButton.textContent = "▶ گوش‌کردن به راهنما";
    return;
  }
  const guide = "سلام عزیزم! اول طرح را با مداد محوشونده روی پارچه منتقل کن. بعد برگ‌ها را با دو لا نخ سبز و ساتن‌دوزی پر کن. ساقه را ساقه‌دوزی کن و در آخر گلبرگ‌ها و گره‌های فرانسوی مرکز گل را بدوز. عجله نکن؛ حتی گره‌های لجباز هم بالاخره رام می‌شوند!";
  const speech = new SpeechSynthesisUtterance(guide);
  speech.lang = "fa-IR";
  speech.onend = () => { listenButton.textContent = "▶ گوش‌کردن به راهنما"; };
  speech.onerror = () => { listenButton.textContent = "▶ گوش‌کردن به راهنما"; };
  listenButton.textContent = "■ توقف راهنما";
  speechSynthesis.speak(speech);
});

document.querySelector("#print-button").addEventListener("click", () => window.print());

let installPrompt;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});
installButton.addEventListener("click", async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = undefined;
  installButton.hidden = true;
});
window.addEventListener("appinstalled", () => {
  installButton.hidden = true;
  saveStatus.textContent = "اِلا به گوشی‌ات اضافه شد؛ خوش اومدی! 🌷";
});

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      saveStatus.textContent = "ذخیره آفلاین فعال نشد؛ اتصال اینترنت را بررسی کن.";
    });
  });
}
