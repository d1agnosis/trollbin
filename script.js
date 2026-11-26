const DB_KEY = "trollbin_demo_v1";
const VIEWED_PASTES_KEY = "trollbin_viewed_pastes_v1";
const VIEWED_PROFILES_KEY = "trollbin_viewed_profiles_v1";

const ICON_LIKE_SVG = `
  <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M7 10v12"></path>
    <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"></path>
  </svg>
`;

const ICON_DISLIKE_SVG = `
  <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M17 14V2"></path>
    <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"></path>
  </svg>
`;

const ICON_EYE_SVG = `
  <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
`;

const BANNER_PRESETS = [
  {
    id: "crimson_grid",
    label: "Crimson Grid",
    css: "linear-gradient(135deg, #2b0606 0%, #0d0909 55%, #420909 100%)"
  },
  {
    id: "blood_noir",
    label: "Blood Noir",
    css: "radial-gradient(circle at 20% 20%, rgba(255,51,51,0.28), transparent 55%), linear-gradient(180deg, #160707 0%, #090909 100%)"
  },
  {
    id: "archive_stripes",
    label: "Archive Stripes",
    css: "repeating-linear-gradient(45deg, #140707 0px, #140707 10px, #0b0909 10px, #0b0909 20px)"
  },
  {
    id: "dark_ember",
    label: "Dark Ember",
    css: "linear-gradient(90deg, #090909 0%, #3a0b0b 50%, #090909 100%)"
  }
];

const defaultData = {
  users: [],
  currentUserId: null,
  pastes: []
};

function normalizePaste(p) {
  return {
    ...p,
    views: typeof p.views === "number" && p.views >= 0 ? p.views : 0,
    comments: Array.isArray(p.comments) ? p.comments : []
  };
}

function normalizeUser(u) {
  return {
    ...u,
    avatar: u.avatar || "",
    banner: u.banner || BANNER_PRESETS[0].css,
    views: typeof u.views === "number" && u.views >= 0 ? u.views : 0,
    likes: Array.isArray(u.likes) ? u.likes : [],
    dislikes: Array.isArray(u.dislikes) ? u.dislikes : []
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return structuredClone(defaultData);
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users.map(normalizeUser) : [],
      currentUserId: parsed.currentUserId || null,
      pastes: Array.isArray(parsed.pastes) ? parsed.pastes.map(normalizePaste) : []
    };
  } catch {
    return structuredClone(defaultData);
  }
}

let db = loadDb();
let commentsCollapsed = false;
let draftBannerValue = BANNER_PRESETS[0].css;

const urlParams = new URLSearchParams(window.location.search);
let openedPasteId = urlParams.get("paste");
let openedUserId = urlParams.get("user");

function saveDb() {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function getCurrentUser() {
  return db.users.find((u) => u.id === db.currentUserId) || null;
}

function getUserById(userId, fallbackNick = "Unknown", fallbackAvatar = "") {
  const found = db.users.find((u) => u.id === userId);
  if (found) return found;
  return {
    id: userId || "unknown",
    nick: fallbackNick || "Unknown",
    avatar: fallbackAvatar || "",
    banner: BANNER_PRESETS[0].css,
    views: 0,
    likes: [],
    dislikes: []
  };
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isSafeUrl(url) {
  if (!url) return false;
  return url.startsWith("https://") || url.startsWith("http://") || url.startsWith("data:image/");
}

function formatDate(isoStr) {
  if (!isoStr) return "дата не указана";
  const date = new Date(isoStr);
  if (Number.isNaN(date.getTime())) return "дата не указана";
  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function avatarHtml(src, nick, extraClass = "") {
  const safeNick = escapeHtml(nick || "?");
  if (src && isSafeUrl(src)) {
    return `<img src="${escapeHtml(src)}" alt="${safeNick}" class="avatar ${extraClass}" />`;
  }
  const letter = safeNick[0].toUpperCase();
  return `<span class="avatar ${extraClass}">${letter}</span>`;
}

function bannerStyleAttr(bannerValue) {
  const val = bannerValue || BANNER_PRESETS[0].css;
  if (isSafeUrl(val)) {
    return `style="background-image: url('${escapeHtml(val)}');"`;
  }
  return `style="background: ${escapeHtml(val)};"`;
}

function applyBannerStyleToElement(el, bannerValue) {
  if (!el) return;
  const val = bannerValue || BANNER_PRESETS[0].css;
  if (isSafeUrl(val)) {
    el.style.background = "";
    el.style.backgroundImage = `url("${val.replaceAll('"', "%22")}")`;
    el.style.backgroundSize = "cover";
    el.style.backgroundPosition = "center";
  } else {
    el.style.backgroundImage = "";
    el.style.background = val;
  }
}

function userLinkHtml(userId, nick, avatarSrc, avatarClass = "avatar-sm") {
  const safeId = escapeHtml(userId || "");
  const safeNick = escapeHtml(nick || "Unknown");
  return `
    <a href="index.html?user=${encodeURIComponent(userId || "")}" class="user-trigger" data-user-id="${safeId}">
      ${avatarHtml(avatarSrc, nick, avatarClass)}
      <span>${safeNick}</span>
    </a>
  `;
}

function openUserProfile(userId) {
  if (!userId) return;
  openedPasteId = null;
  openedUserId = userId;
  const nextUrl = `index.html?user=${encodeURIComponent(userId)}`;
  window.history.pushState({ userId }, "", nextUrl);
  document.querySelectorAll(".section").forEach((s) => s.classList.remove("active"));
  document.getElementById("sec-home").classList.add("active");
  renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openPasteInNewTab(pasteId) {
  if (!pasteId) return;
  const pasteUrl = `index.html?paste=${encodeURIComponent(pasteId)}`;
  const win = window.open(pasteUrl, "_blank", "noopener");
  if (!win) {
    window.location.href = pasteUrl;
  }
}

// Левое меню
const drawer = document.getElementById("drawer");
const backdrop = document.getElementById("drawerBackdrop");

document.getElementById("openDrawerBtn").addEventListener("click", () => {
  drawer.classList.add("open");
  backdrop.classList.add("open");
});

function closeDrawer() {
  drawer.classList.remove("open");
  backdrop.classList.remove("open");
}

document.getElementById("closeDrawerBtn").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (openedPasteId || openedUserId) {
      window.location.href = "index.html";
      return;
    }
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const target = btn.dataset.section;
    document.querySelectorAll(".section").forEach((s) => s.classList.remove("active"));
    document.getElementById("sec-" + target).classList.add("active");
    closeDrawer();
  });
});

// Авторизация и профиль
const authModal = document.getElementById("authModal");
const profileModal = document.getElementById("profileModal");
let isRegisterMode = false;

function openAuthModal(register = false) {
  isRegisterMode = register;
  document.getElementById("authModalTitle").textContent = isRegisterMode ? "Регистрация" : "Вход";
  document.getElementById("authSubmitBtn").textContent = isRegisterMode ? "Создать аккаунт" : "Войти";
  document.getElementById("nickField").style.display = isRegisterMode ? "block" : "none";
  document.getElementById("toggleAuthMode").textContent = isRegisterMode
    ? "Уже есть аккаунт? Войти"
    : "Нет аккаунта? Регистрация";
  authModal.classList.add("open");
}

document.getElementById("closeAuthModal").addEventListener("click", () => authModal.classList.remove("open"));
document.getElementById("toggleAuthMode").addEventListener("click", () => openAuthModal(!isRegisterMode));

document.getElementById("authForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("authEmail").value.trim().toLowerCase();
  const password = document.getElementById("authPassword").value;
  const nick = document.getElementById("authNick").value.trim() || email.split("@")[0];

  if (password.length < 8) {
    alert("Пароль должен быть не менее 8 символов.");
    return;
  }

  if (isRegisterMode) {
    if (db.users.some((u) => u.email === email)) {
      alert("Такой email уже зарегистрирован.");
      return;
    }
    const newUser = {
      id: "u_" + Date.now(),
      email,
      password,
      nick,
      avatar: "",
      banner: BANNER_PRESETS[0].css,
      views: 0,
      likes: [],
      dislikes: []
    };
    db.users.push(newUser);
    db.currentUserId = newUser.id;
    saveDb();
    e.target.reset();
    authModal.classList.remove("open");
    renderAll();
  } else {
    const user = db.users.find((u) => u.email === email && u.password === password);
    if (!user) {
      alert("Неверный email или пароль.");
      return;
    }
    db.currentUserId = user.id;
    saveDb();
    e.target.reset();
    authModal.classList.remove("open");
    renderAll();
  }
});

function updateBannerPreview() {
  const preview = document.getElementById("bannerPreviewBox");
  applyBannerStyleToElement(preview, draftBannerValue);
}

function renderBannerPresets(currentBanner) {
  const container = document.getElementById("bannerPresets");
  if (!container) return;

  container.innerHTML = BANNER_PRESETS.map((preset) => {
    const isSelected = currentBanner === preset.css;
    return `
      <button type="button" class="preset-btn ${isSelected ? "selected" : ""}" data-banner-css="${escapeHtml(preset.css)}" style="background: ${escapeHtml(preset.css)};">
        ${escapeHtml(preset.label)}
      </button>
    `;
  }).join("");

  container.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      draftBannerValue = btn.dataset.bannerCss;
      document.getElementById("profileBannerUrl").value = "";
      document.getElementById("profileBannerFile").value = "";
      renderBannerPresets(draftBannerValue);
      updateBannerPreview();
    });
  });
}

function openProfileSettingsModal(user) {
  if (!user) return;
  draftBannerValue = user.banner || BANNER_PRESETS[0].css;
  document.getElementById("profileNick").value = user.nick;
  document.getElementById("profileNewPass").value = "";
  document.getElementById("profileAvatarFile").value = "";
  document.getElementById("profileBannerFile").value = "";
  document.getElementById("profileBannerUrl").value =
    user.banner && user.banner.startsWith("http") ? user.banner : "";
  renderBannerPresets(draftBannerValue);
  updateBannerPreview();
  profileModal.classList.add("open");
}

document.getElementById("closeProfileModal").addEventListener("click", () => profileModal.classList.remove("open"));

function compressImageToDataUrl(file, maxWidth = 1100, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

document.getElementById("profileBannerFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    draftBannerValue = await compressImageToDataUrl(file, 1100, 0.82);
    document.getElementById("profileBannerUrl").value = "";
    renderBannerPresets(draftBannerValue);
    updateBannerPreview();
  } catch {
    alert("Не удалось загрузить файл баннера.");
  }
});

document.getElementById("profileBannerUrl").addEventListener("input", (e) => {
  const val = e.target.value.trim();
  if (!val) {
    draftBannerValue = BANNER_PRESETS[0].css;
  } else if (isSafeUrl(val)) {
    draftBannerValue = val;
  }
  renderBannerPresets(draftBannerValue);
  updateBannerPreview();
});

document.getElementById("resetBannerBtn").addEventListener("click", () => {
  draftBannerValue = BANNER_PRESETS[0].css;
  document.getElementById("profileBannerUrl").value = "";
  document.getElementById("profileBannerFile").value = "";
  renderBannerPresets(draftBannerValue);
  updateBannerPreview();
});

document.getElementById("profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user) return;

  const newNick = document.getElementById("profileNick").value.trim();
  const newPass = document.getElementById("profileNewPass").value;
  const bannerUrlInput = document.getElementById("profileBannerUrl").value.trim();
  const avatarFile = document.getElementById("profileAvatarFile").files[0];

  if (newPass && newPass.length < 8) {
    alert("Новый пароль должен содержать минимум 8 символов.");
    return;
  }

  if (bannerUrlInput && !isSafeUrl(bannerUrlInput)) {
    alert("Ссылка на баннер должна начинаться с http:// или https://");
    return;
  }

  if (newNick) user.nick = newNick;
  if (newPass) user.password = newPass;

  if (avatarFile) {
    user.avatar = await compressImageToDataUrl(avatarFile, 300, 0.85);
  }

  if (bannerUrlInput) {
    user.banner = bannerUrlInput;
  } else {
    user.banner = draftBannerValue;
  }

  db.pastes.forEach((p) => {
    if (p.userId === user.id) {
      p.authorNick = user.nick;
      p.authorAvatar = user.avatar;
    }
    if (Array.isArray(p.comments)) {
      p.comments.forEach((c) => {
        if (c.userId === user.id) {
          c.authorNick = user.nick;
          c.authorAvatar = user.avatar;
        }
      });
    }
  });

  saveDb();
  profileModal.classList.remove("open");
  renderAll();
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  db.currentUserId = null;
  saveDb();
  profileModal.classList.remove("open");
  renderAll();
});

// Добавление пасты
document.getElementById("addPastForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user) {
    openAuthModal(true);
    return;
  }
  const title = document.getElementById("pasteTitle").value.trim();
  const img = document.getElementById("pasteImg").value.trim();
  const content = document.getElementById("pasteContent").value.trim();

  if (img && !isSafeUrl(img)) {
    alert("Ссылка на фото должна начинаться с http:// или https://");
    return;
  }

  db.pastes.unshift({
    id: "p_" + Date.now(),
    userId: user.id,
    authorNick: user.nick,
    authorAvatar: user.avatar,
    createdAt: new Date().toISOString(),
    title,
    img,
    content,
    views: 0,
    comments: []
  });
  saveDb();
  e.target.reset();
  document.querySelector('.nav-btn[data-section="home"]').click();
  renderAll();
});

function registerPasteView(pasteId) {
  try {
    const raw = sessionStorage.getItem(VIEWED_PASTES_KEY);
    const viewed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(viewed) || viewed.includes(pasteId)) return;
    const paste = db.pastes.find((p) => p.id === pasteId);
    if (!paste) return;
    paste.views = (typeof paste.views === "number" ? paste.views : 0) + 1;
    viewed.push(pasteId);
    sessionStorage.setItem(VIEWED_PASTES_KEY, JSON.stringify(viewed));
    saveDb();
  } catch {
    // Игнорируем ошибки хранилища сессии
  }
}

function registerProfileView(userId) {
  try {
    const raw = sessionStorage.getItem(VIEWED_PROFILES_KEY);
    const viewed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(viewed) || viewed.includes(userId)) return;
    const targetUser = db.users.find((u) => u.id === userId);
    if (!targetUser) return;
    targetUser.views = (typeof targetUser.views === "number" ? targetUser.views : 0) + 1;
    viewed.push(userId);
    sessionStorage.setItem(VIEWED_PROFILES_KEY, JSON.stringify(viewed));
    saveDb();
  } catch {
    // Игнорируем ошибки хранилища сессии
  }
}

// Рендер шапки
function renderHeader() {
  const user = getCurrentUser();
  const container = document.getElementById("authHeader");
  const notice = document.getElementById("addPastNotice");

  if (!user) {
    container.innerHTML = `<button id="headerAuthBtn" type="button">Войти / Регистрация</button>`;
    document.getElementById("headerAuthBtn").addEventListener("click", () => openAuthModal(false));
    notice.textContent = "Чтобы опубликовать пасту, нужно войти или зарегистрироваться.";
  } else {
    container.innerHTML = `
      <button id="openProfileBtn" class="avatar-btn" type="button">
        ${avatarHtml(user.avatar, user.nick)}
        <span>${escapeHtml(user.nick)}</span>
      </button>`;
    document.getElementById("openProfileBtn").addEventListener("click", () => openUserProfile(user.id));
    notice.textContent = `Публикация от имени: ${user.nick}`;
  }
}

// Рендер списка паст
function renderPastes() {
  db = loadDb();
  document.getElementById("homeHeroBlock").style.display = "block";
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const user = getCurrentUser();

  const filtered = db.pastes.filter((p) =>
    p.title.toLowerCase().includes(query) ||
    p.content.toLowerCase().includes(query) ||
    p.authorNick.toLowerCase().includes(query)
  );

  document.getElementById("pasteCounter").textContent = `Паст: ${filtered.length} (всего: ${db.pastes.length})`;

  const list = document.getElementById("pastesContainer");
  list.innerHTML = filtered.map((p) => {
    const canDelete = Boolean(user && user.id === p.userId);
    const authorProfile = getUserById(p.userId, p.authorNick, p.authorAvatar);

    return `
      <article class="card paste-card" data-paste-id="${escapeHtml(p.id)}">
        <div class="card-top">
          <div class="card-author">
            ${userLinkHtml(authorProfile.id, authorProfile.nick, authorProfile.avatar, "avatar-sm")}
            <span class="hint">• ${escapeHtml(formatDate(p.createdAt))}</span>
          </div>
          ${canDelete ? `<button type="button" class="delete-paste-btn">Удалить</button>` : ""}
        </div>
        <h3 class="card-title">${escapeHtml(p.title)}</h3>
      </article>
    `;
  }).join("") || `<div class="card hint">Паст пока нет.</div>`;
}

// Рендер профиля пользователя (?user=ID)
function renderUserProfilePage() {
  db = loadDb();
  document.getElementById("homeHeroBlock").style.display = "none";
  const list = document.getElementById("pastesContainer");
  const currentUser = getCurrentUser();
  const existingUser = db.users.find((u) => u.id === openedUserId);

  if (!existingUser) {
    document.title = "Профиль не найден // TROLLBIN";
    list.innerHTML = `
      <div class="single-topbar">
        <a href="index.html"><button type="button">← На главную</button></a>
      </div>
      <div class="card hint">Пользователь с таким ID не найден.</div>
    `;
    return;
  }

  registerProfileView(existingUser.id);
  db = loadDb();
  const targetUser = db.users.find((u) => u.id === openedUserId) || existingUser;

  document.title = `${targetUser.nick} // Профиль TROLLBIN`;
  const userPastes = db.pastes.filter((p) => p.userId === targetUser.id);
  const profileViews = typeof targetUser.views === "number" ? targetUser.views : 0;
  const profileLikes = Array.isArray(targetUser.likes) ? targetUser.likes.length : 0;
  const profileDislikes = Array.isArray(targetUser.dislikes) ? targetUser.dislikes.length : 0;

  const userLikedProfile = Boolean(currentUser && targetUser.likes.includes(currentUser.id));
  const userDislikedProfile = Boolean(currentUser && targetUser.dislikes.includes(currentUser.id));
  const isOwnProfile = Boolean(currentUser && currentUser.id === targetUser.id);

  const userPastesHtml = userPastes.map((p) => {
    return `
      <article class="card paste-card" data-paste-id="${escapeHtml(p.id)}">
        <div class="card-top">
          <span class="hint">${escapeHtml(formatDate(p.createdAt))}</span>
        </div>
        <h3 class="card-title">${escapeHtml(p.title)}</h3>
      </article>
    `;
  }).join("") || `<div class="card hint">Пользователь ещё не опубликовал ни одной пасты.</div>`;

  list.innerHTML = `
    <div class="single-topbar">
      <a href="index.html"><button type="button">← На главную</button></a>
      ${isOwnProfile ? `<button type="button" id="editOwnProfileBtn">Настройки профиля</button>` : ""}
    </div>

    <article class="card profile-card">
      <div class="profile-banner" ${bannerStyleAttr(targetUser.banner)}></div>
      <div class="profile-body">
        <div class="profile-header-row">
          <div class="profile-identity">
            ${avatarHtml(targetUser.avatar, targetUser.nick, "avatar-lg")}
            <div>
              <h2 class="profile-nick">${escapeHtml(targetUser.nick)}</h2>
              <div class="profile-id">ID аккаунта: ${escapeHtml(targetUser.id)}</div>
            </div>
          </div>
        </div>

        <div class="reactions-bar profile-reactions-bar">
          <div class="reaction-group">
            <button type="button" id="likeProfileBtn" class="reaction-btn ${userLikedProfile ? "active" : ""}">${ICON_LIKE_SVG}<span>${profileLikes}</span></button>
            <button type="button" id="dislikeProfileBtn" class="reaction-btn ${userDislikedProfile ? "active" : ""}">${ICON_DISLIKE_SVG}<span>${profileDislikes}</span></button>
          </div>
          <span class="hint views-stat">${ICON_EYE_SVG}<span>Просмотров: ${profileViews}</span></span>
        </div>
      </div>
    </article>

    <h3 style="margin: 20px 0 12px;">Пасты пользователя (${userPastes.length})</h3>
    ${userPastesHtml}
  `;

  const editBtn = document.getElementById("editOwnProfileBtn");
  if (editBtn) {
    editBtn.addEventListener("click", () => openProfileSettingsModal(targetUser));
  }

  document.getElementById("likeProfileBtn").addEventListener("click", () => {
    const curUser = getCurrentUser();
    if (!curUser) return openAuthModal(false);
    const freshTarget = db.users.find((u) => u.id === targetUser.id);
    if (!freshTarget) return;
    const hadLike = freshTarget.likes.includes(curUser.id);
    freshTarget.likes = freshTarget.likes.filter((id) => id !== curUser.id);
    freshTarget.dislikes = freshTarget.dislikes.filter((id) => id !== curUser.id);
    if (!hadLike) freshTarget.likes.push(curUser.id);
    saveDb();
    renderAll();
  });

  document.getElementById("dislikeProfileBtn").addEventListener("click", () => {
    const curUser = getCurrentUser();
    if (!curUser) return openAuthModal(false);
    const freshTarget = db.users.find((u) => u.id === targetUser.id);
    if (!freshTarget) return;
    const hadDislike = freshTarget.dislikes.includes(curUser.id);
    freshTarget.likes = freshTarget.likes.filter((id) => id !== curUser.id);
    freshTarget.dislikes = freshTarget.dislikes.filter((id) => id !== curUser.id);
    if (!hadDislike) freshTarget.dislikes.push(curUser.id);
    saveDb();
    renderAll();
  });
}

// Рендер развёрнутой пасты в новой вкладке (?paste=ID)
function renderSinglePastePage() {
  db = loadDb();
  document.getElementById("homeHeroBlock").style.display = "none";
  const list = document.getElementById("pastesContainer");
  const paste = db.pastes.find((p) => p.id === openedPasteId);
  const user = getCurrentUser();

  if (!paste) {
    document.title = "Паста не найдена // TROLLBIN";
    list.innerHTML = `
      <div class="single-topbar">
        <button type="button" id="closeMissingTabBtn">Закрыть вкладку</button>
      </div>
      <div class="card hint">Эта паста была удалена или не существует.</div>
    `;
    document.getElementById("closeMissingTabBtn").addEventListener("click", () => {
      window.close();
      window.location.href = "index.html";
    });
    return;
  }

  registerPasteView(paste.id);
  db = loadDb();
  const freshPaste = db.pastes.find((p) => p.id === openedPasteId) || paste;
  const authorProfile = getUserById(freshPaste.userId, freshPaste.authorNick, freshPaste.authorAvatar);

  document.title = `${freshPaste.title} // TROLLBIN`;
  const canDeletePaste = Boolean(user && user.id === freshPaste.userId);

  const commentsHtml = (freshPaste.comments || []).map((c) => {
    const canDeleteComment = Boolean(user && c.userId && user.id === c.userId);
    const commentAuthor = getUserById(c.userId, c.authorNick, c.authorAvatar);
    return `
      <div class="comment" data-comment-id="${escapeHtml(c.id)}">
        <div class="row-between" style="margin-bottom: 4px;">
          <div class="comment-head" style="margin-bottom: 0;">
            ${userLinkHtml(commentAuthor.id, commentAuthor.nick, commentAuthor.avatar, "avatar-sm")}
            <span class="hint">• ${escapeHtml(formatDate(c.createdAt))}</span>
          </div>
          ${canDeleteComment ? `<button type="button" class="delete-comment-btn">Удалить</button>` : ""}
        </div>
        <div>${escapeHtml(c.text)}</div>
      </div>
    `;
  }).join("");

  list.innerHTML = `
    <div class="single-topbar">
      <button type="button" id="closeTabBtn">← Закрыть вкладку</button>
    </div>

    <article class="card" data-paste-id="${escapeHtml(freshPaste.id)}">
      <div class="card-top">
        <div class="card-author">
          ${userLinkHtml(authorProfile.id, authorProfile.nick, authorProfile.avatar, "avatar-sm")}
          <span class="hint">• ${escapeHtml(formatDate(freshPaste.createdAt))}</span>
        </div>
        ${canDeletePaste ? `<button type="button" id="deleteSinglePasteBtn">Удалить</button>` : ""}
      </div>

      <h2 class="card-title">${escapeHtml(freshPaste.title)}</h2>
      ${freshPaste.img && isSafeUrl(freshPaste.img) ? `<img src="${escapeHtml(freshPaste.img)}" alt="${escapeHtml(freshPaste.title)}" class="card-img" />` : ""}
      <p class="card-text">${escapeHtml(freshPaste.content)}</p>

      <div class="reactions-bar">
        <span class="hint views-stat">${ICON_EYE_SVG}<span>Просмотров: ${freshPaste.views}</span></span>
      </div>

      <div class="comments-box">
        <div class="comments-header">
          <span class="hint comments-title">Комментарии (${(freshPaste.comments || []).length})</span>
          <button type="button" id="toggleCommentsBtn">${commentsCollapsed ? "Развернуть" : "Свернуть"}</button>
        </div>
        <div id="commentsBody" style="display: ${commentsCollapsed ? "none" : "block"};">
          <div id="commentsList">${commentsHtml}</div>
          <form id="singleCommentForm" class="comment-form">
            <input type="text" required placeholder="${user ? "Написать комментарий..." : "Войдите, чтобы комментировать"}" ${user ? "" : "disabled"} />
            <button type="submit" ${user ? "" : "disabled"}>Отправить</button>
          </form>
        </div>
      </div>
    </article>
  `;

  document.getElementById("closeTabBtn").addEventListener("click", () => {
    window.close();
    window.location.href = "index.html";
  });

  document.getElementById("toggleCommentsBtn").addEventListener("click", () => {
    commentsCollapsed = !commentsCollapsed;
    renderSinglePastePage();
  });

  const delPasteBtn = document.getElementById("deleteSinglePasteBtn");
  if (delPasteBtn) {
    delPasteBtn.addEventListener("click", () => {
      if (!confirm("Удалить эту пасту?")) return;
      db.pastes = db.pastes.filter((p) => p.id !== freshPaste.id);
      saveDb();
      window.close();
      window.location.href = "index.html";
    });
  }

  document.getElementById("commentsList").addEventListener("click", (e) => {
    const userTrigger = e.target.closest(".user-trigger");
    if (userTrigger) {
      e.preventDefault();
      openUserProfile(userTrigger.dataset.userId);
      return;
    }

    const delCommentBtn = e.target.closest(".delete-comment-btn");
    if (!delCommentBtn) return;

    const commentEl = delCommentBtn.closest("[data-comment-id]");
    if (!commentEl) return;
    const commentId = commentEl.dataset.commentId;

    const currentUser = getCurrentUser();
    const targetComment = (freshPaste.comments || []).find((c) => c.id === commentId);
    if (!currentUser || !targetComment || targetComment.userId !== currentUser.id) {
      alert("Удалять можно только свои комментарии.");
      return;
    }
    if (!confirm("Удалить этот комментарий?")) return;

    freshPaste.comments = (freshPaste.comments || []).filter((c) => c.id !== commentId);
    saveDb();
    renderSinglePastePage();
  });

  document.getElementById("singleCommentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const currentUser = getCurrentUser();
    if (!currentUser) {
      openAuthModal(false);
      return;
    }
    const input = e.target.querySelector("input");
    const text = input.value.trim();
    if (!text) return;

    if (!Array.isArray(freshPaste.comments)) freshPaste.comments = [];
    freshPaste.comments.push({
      id: "c_" + Date.now(),
      userId: currentUser.id,
      authorNick: currentUser.nick,
      authorAvatar: currentUser.avatar,
      createdAt: new Date().toISOString(),
      text
    });
    commentsCollapsed = false;
    saveDb();
    renderSinglePastePage();
  });
}

// Клики в контейнере паст/профиля: профиль автора, удаление или открытие пасты
document.getElementById("pastesContainer").addEventListener("click", (e) => {
  const userTrigger = e.target.closest(".user-trigger");
  if (userTrigger) {
    e.preventDefault();
    e.stopPropagation();
    openUserProfile(userTrigger.dataset.userId);
    return;
  }

  const delBtn = e.target.closest(".delete-paste-btn");
  if (delBtn) {
    e.stopPropagation();
    const card = delBtn.closest("[data-paste-id]");
    if (!card) return;
    const pasteId = card.dataset.pasteId;

    const user = getCurrentUser();
    const paste = db.pastes.find((p) => p.id === pasteId);
    if (!user || !paste || paste.userId !== user.id) {
      alert("Удалять можно только свои пасты.");
      return;
    }
    if (!confirm("Удалить эту пасту?")) return;

    db.pastes = db.pastes.filter((p) => p.id !== pasteId);
    saveDb();
    renderAll();
    return;
  }

  const card = e.target.closest(".paste-card[data-paste-id]");
  if (card) {
    openPasteInNewTab(card.dataset.pasteId);
  }
});

document.getElementById("searchInput").addEventListener("input", renderPastes);

const scrollTopBtn = document.getElementById("scrollTopBtn");
if (scrollTopBtn) {
  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

window.addEventListener("popstate", () => {
  const params = new URLSearchParams(window.location.search);
  openedPasteId = params.get("paste");
  openedUserId = params.get("user");
  renderAll();
});

window.addEventListener("storage", (e) => {
  if (e.key === DB_KEY) {
    renderAll();
  }
});

function renderAll() {
  renderHeader();
  if (openedPasteId) {
    renderSinglePastePage();
  } else if (openedUserId) {
    renderUserProfilePage();
  } else {
    renderPastes();
  }
}

renderAll();