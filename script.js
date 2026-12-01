const SUPABASE_URL = "https://hezvlveiotaxxljedkgn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_-Ozh_iqj07nBAoBYJoaeuA_PoRevKB4";
const SESSION_USER_KEY = "trollbin_session_user_v1";
const VIEWED_PASTES_KEY = "trollbin_viewed_pastes_v1";
const VIEWED_PROFILES_KEY = "trollbin_viewed_profiles_v1";
const PROFILE_COOLDOWN_KEY = "trollbin_profile_cooldown_v1";
const PINNED_CHAT_STORAGE_KEY = "trollbin_pinned_chat_v1";
const COOLDOWN_24H_MS = 24 * 60 * 60 * 1000;

// Ник или ID владельца, которому доступно добавление и редактирование Fame List и закрепление в чате
const OWNER_NICK = "d1agnoz";

const FAME_COLOR_PRESETS = [
  { label: "Blood Red", hex: "#ff3333" },
  { label: "Royal Gold", hex: "#ffbe2e" },
  { label: "Cyber Violet", hex: "#b84dff" },
  { label: "Electric Cyan", hex: "#2ee6ff" },
  { label: "Toxic Emerald", hex: "#2eff8b" },
  { label: "Ghost White", hex: "#f0f0f0" }
];

const DEFAULT_FAME_PERSONS = [
  {
    id: "fame_d1agnoz",
    nick: "d1agnoz",
    badge: "FOUNDER // LEGEND",
    avatar: "trollface-circle.png",
    shortDesc: "Создатель архива TROLLBIN и главный архитектор движухи.",
    fullDesc:
      "d1agnoz — основатель проекта TROLLBIN.\n\nИзвестен в узких кругах Telegram и Discord как создатель минималистичных архивов и один из ключевых персонажей комьюнити.\n\nСтатус: Активен.",
    accentColor: "#ff3333"
  }
];

const supabaseClient =
  window.supabase && typeof window.supabase.createClient === "function"
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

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

const ICON_COMMENT_SVG = `
  <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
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

function loadLocalPinnedMessage() {
  try {
    const raw = localStorage.getItem(PINNED_CHAT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function saveLocalPinnedMessage(pinned) {
  try {
    if (pinned) {
      localStorage.setItem(PINNED_CHAT_STORAGE_KEY, JSON.stringify(pinned));
    } else {
      localStorage.removeItem(PINNED_CHAT_STORAGE_KEY);
    }
  } catch {
    // Игнорируем ошибки хранилища
  }
}

let state = {
  users: [],
  currentUserId: loadSessionUserId(),
  pastes: [],
  messages: [],
  pinnedMessage: loadLocalPinnedMessage(),
  famePersons: [...DEFAULT_FAME_PERSONS],
  loaded: false
};

let commentsCollapsed = false;
let profileCommentsCollapsed = false;
let draftBannerValue = BANNER_PRESETS[0].css;
let draftFameAvatarUrl = "";
let realtimeChannel = null;
let lastWindowWidth = window.innerWidth;
let commentInteractionUntil = 0;

let chatReplyTarget = null;
let chatDraftMediaUrl = "";
let mentionJumpIndex = -1;

const urlParams = new URLSearchParams(window.location.search);
let openedPasteId = urlParams.get("paste");
let openedUserId = urlParams.get("user");

function touchCommentInteraction(ms = 6000) {
  commentInteractionUntil = Date.now() + ms;
}

function isCommentBusy() {
  if (Date.now() < commentInteractionUntil) return true;
  const activeEl = document.activeElement;
  if (!activeEl) return false;
  return Boolean(
    activeEl.id === "profileCommentInput" ||
      activeEl.closest("#profileCommentForm") ||
      activeEl.closest("#singleCommentForm") ||
      activeEl.closest(".profile-comments-sidebar")
  );
}

function loadSessionUserId() {
  try {
    return localStorage.getItem(SESSION_USER_KEY) || null;
  } catch {
    return null;
  }
}

function saveSessionUserId(userId) {
  try {
    if (userId) {
      localStorage.setItem(SESSION_USER_KEY, userId);
    } else {
      localStorage.removeItem(SESSION_USER_KEY);
    }
  } catch {
    // Игнорируем ошибки хранилища
  }
}

function loadCooldownMap() {
  try {
    const raw = localStorage.getItem(PROFILE_COOLDOWN_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveCooldownMap(map) {
  try {
    localStorage.setItem(PROFILE_COOLDOWN_KEY, JSON.stringify(map));
  } catch {
    // Игнорируем ошибки хранилища
  }
}

function getActorKey() {
  const user = getCurrentUser();
  return user ? `user_${user.id}` : "guest";
}

function getCooldownRemainingMs(actionType, targetId) {
  const map = loadCooldownMap();
  const key = `${getActorKey()}__${actionType}__${targetId}`;
  const lastTs = Number(map[key] || 0);
  if (!lastTs) return 0;
  const diff = Date.now() - lastTs;
  return diff >= COOLDOWN_24H_MS ? 0 : COOLDOWN_24H_MS - diff;
}

function markCooldownNow(actionType, targetId) {
  const map = loadCooldownMap();
  const key = `${getActorKey()}__${actionType}__${targetId}`;
  map[key] = Date.now();
  saveCooldownMap(map);
}

function formatCooldownDuration(ms) {
  const totalMinutes = Math.max(1, Math.ceil(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) {
    return `${hours} ч ${minutes} мин`;
  }
  return `${minutes} мин`;
}

function isOwnerUser() {
  const user = getCurrentUser();
  if (!user) return false;
  return (user.nick || "").trim().toLowerCase() === OWNER_NICK.toLowerCase();
}

function sanitizeHexColor(color) {
  if (typeof color === "string" && /^#[0-9a-fA-F]{6}$/.test(color.trim())) {
    return color.trim();
  }
  return "#ff3333";
}

function isAnonymousPaste(paste) {
  return Boolean(paste && (paste.isAnonymous || paste.authorNick === "Anonymous"));
}

function isAnonymousComment(comment) {
  return Boolean(comment && (comment.isAnonymous || comment.authorNick === "Anonymous"));
}

function anonymousAuthorHtml(avatarClass = "avatar-sm") {
  return `
    <span style="display: inline-flex; align-items: center; gap: 7px; font-weight: bold;">
      ${avatarHtml("", "?", avatarClass)}
      <span style="color: #8a8a8a;">Anonymous</span>
    </span>
  `;
}

function normalizePasteRow(row) {
  const isAnon = Boolean(row.is_anonymous) || row.author_nick === "Anonymous";
  return {
    id: row.id,
    userId: row.user_id,
    isAnonymous: isAnon,
    authorNick: isAnon ? "Anonymous" : row.author_nick || "Unknown",
    authorAvatar: isAnon ? "" : row.author_avatar || "",
    createdAt: row.created_at || new Date().toISOString(),
    title: row.title || "",
    img: row.img || "",
    content: row.content || "",
    views: typeof row.views === "number" && row.views >= 0 ? row.views : 0,
    comments: Array.isArray(row.comments) ? row.comments : []
  };
}

function normalizeUserRow(row) {
  return {
    id: row.id,
    email: row.email || "",
    password: row.password || "",
    nick: row.nick || "Unknown",
    avatar: row.avatar || "",
    banner: row.banner || BANNER_PRESETS[0].css,
    views: typeof row.views === "number" && row.views >= 0 ? row.views : 0,
    likes: Array.isArray(row.likes) ? row.likes : [],
    dislikes: Array.isArray(row.dislikes) ? row.dislikes : [],
    profileComments: Array.isArray(row.profile_comments) ? row.profile_comments : []
  };
}

function normalizeMessageRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    authorNick: row.author_nick || "Unknown",
    authorAvatar: row.author_avatar || "",
    text: row.text || "",
    mediaUrl: row.media_url || "",
    replyTo: row.reply_to && typeof row.reply_to === "object" ? row.reply_to : null,
    createdAt: row.created_at || new Date().toISOString()
  };
}

function normalizeFameRow(row) {
  return {
    id: row.id,
    nick: row.nick || "Unknown",
    badge: row.badge || "",
    avatar: row.avatar || "",
    shortDesc: row.short_desc || "",
    fullDesc: row.full_desc || "",
    accentColor: sanitizeHexColor(row.accent_color)
  };
}

function sortMessagesByTime(list) {
  return [...list];
}

function isMobileViewport() {
  return window.innerWidth <= 768 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

function syncFooterVisibility() {
  const pageFooter = document.querySelector("footer, .footer");
  if (!pageFooter) return;

  const chatSection = document.getElementById("sec-chat");
  const isChatActive = Boolean(chatSection && chatSection.classList.contains("active"));

  if (isChatActive || isMobileViewport()) {
    pageFooter.style.setProperty("display", "none", "important");
  } else {
    pageFooter.style.removeProperty("display");
  }
}

async function refreshFromSupabase() {
  if (!supabaseClient) {
    state.loaded = true;
    return;
  }

  const [usersRes, pastesRes, messagesRes, fameRes, chatMetaRes] = await Promise.all([
    supabaseClient.from("profiles").select("*"),
    supabaseClient.from("pastes").select("*").order("created_at", { ascending: false }),
    supabaseClient.from("messages").select("*").limit(200),
    supabaseClient.from("fame_persons").select("*").order("created_at", { ascending: true }),
    supabaseClient.from("chat_meta").select("pinned_message").eq("id", "main").maybeSingle()
  ]);

  if (usersRes.error) {
    console.error("Ошибка загрузки профилей:", usersRes.error);
  } else if (Array.isArray(usersRes.data)) {
    state.users = usersRes.data.map(normalizeUserRow);
  }

  if (pastesRes.error) {
    console.error("Ошибка загрузки паст:", pastesRes.error);
  } else if (Array.isArray(pastesRes.data)) {
    state.pastes = pastesRes.data.map(normalizePasteRow);
  }

  if (messagesRes.error) {
    console.warn("Ошибка загрузки чата:", messagesRes.error);
  } else if (Array.isArray(messagesRes.data)) {
    state.messages = sortMessagesByTime(messagesRes.data.map(normalizeMessageRow));
  }

  if (chatMetaRes && !chatMetaRes.error) {
    const serverPinned =
      chatMetaRes.data && chatMetaRes.data.pinned_message && typeof chatMetaRes.data.pinned_message === "object"
        ? chatMetaRes.data.pinned_message
        : null;
    state.pinnedMessage = serverPinned;
    saveLocalPinnedMessage(serverPinned);
  }

  if (!fameRes.error && Array.isArray(fameRes.data)) {
    state.famePersons =
      fameRes.data.length > 0 ? fameRes.data.map(normalizeFameRow) : [...DEFAULT_FAME_PERSONS];
  }

  if (state.currentUserId && !state.users.some((u) => u.id === state.currentUserId)) {
    state.currentUserId = null;
    saveSessionUserId(null);
  }

  state.loaded = true;
}

function subscribeRealtime() {
  if (!supabaseClient || realtimeChannel) return;

  realtimeChannel = supabaseClient
    .channel("trollbin-live-sync")
    .on("postgres_changes", { event: "*", schema: "public", table: "pastes" }, async () => {
      await refreshFromSupabase();
      if (!isCommentBusy()) {
        renderAll();
      }
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, async () => {
      await refreshFromSupabase();
      if (!isCommentBusy()) {
        renderAll();
      }
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, async () => {
      await refreshFromSupabase();
      if (!isCommentBusy()) {
        renderChat(true);
      }
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "chat_meta" }, async () => {
      await refreshFromSupabase();
      if (!isCommentBusy()) {
        renderChat(false);
      }
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "fame_persons" }, async () => {
      await refreshFromSupabase();
      if (!isCommentBusy()) {
        renderFameList();
      }
    })
    .subscribe((status) => {
      if (status === "CHANNEL_ERROR") {
        console.warn("Realtime канал недоступен — используется загрузка по запросу.");
      }
    });
}

function getCurrentUser() {
  return state.users.find((u) => u.id === state.currentUserId) || null;
}

function getUserById(userId, fallbackNick = "Unknown", fallbackAvatar = "") {
  const found = state.users.find((u) => u.id === userId);
  if (found) return found;
  return {
    id: userId || "unknown",
    nick: fallbackNick || "Unknown",
    avatar: fallbackAvatar || "",
    banner: BANNER_PRESETS[0].css,
    views: 0,
    likes: [],
    dislikes: [],
    profileComments: []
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
  return (
    url.startsWith("https://") ||
    url.startsWith("http://") ||
    url.startsWith("data:image/") ||
    /^[a-zA-Z0-9_./-]+\.(png|jpe?g|gif|webp|svg)$/i.test(url)
  );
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

function formatTimeOnly(isoStr) {
  if (!isoStr) return "";
  const date = new Date(isoStr);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("ru-RU", {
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
  try {
    window.history.pushState({ userId }, "", nextUrl);
  } catch {
    // На file:// pushState может быть ограничен
  }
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

// ===== FAME LIST (ТОЛЬКО ВЛАДЕЛЕЦ ДОБАВЛЯЕТ/КАСТОМИЗИРУЕТ, БЕЗ ПОИСКА) =====
function renderFameColorSwatches(selectedColor) {
  const wrap = document.getElementById("fameColorSwatches");
  if (!wrap) return;
  const normalized = sanitizeHexColor(selectedColor).toLowerCase();

  wrap.innerHTML = FAME_COLOR_PRESETS.map((preset) => {
    const isSelected = preset.hex.toLowerCase() === normalized;
    return `
      <button
        type="button"
        class="fame-swatch-btn"
        data-swatch-hex="${preset.hex}"
        style="border-color: ${isSelected ? preset.hex : "var(--border)"}; color: ${preset.hex};"
      >
        <span class="fame-swatch-dot" style="background: ${preset.hex};"></span>
        <span>${escapeHtml(preset.label)}</span>
      </button>
    `;
  }).join("");

  wrap.querySelectorAll(".fame-swatch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const hex = btn.dataset.swatchHex;
      const colorInput = document.getElementById("fameEditColor");
      const label = document.getElementById("fameColorHexLabel");
      if (colorInput) colorInput.value = hex;
      if (label) label.textContent = hex;
      renderFameColorSwatches(hex);
    });
  });
}

function renderFameList() {
  const container = document.getElementById("fameContainer");
  const addBtn = document.getElementById("openFameAdminBtn");
  if (!container) return;

  const canManage = isOwnerUser();
  if (addBtn) {
    addBtn.style.display = canManage ? "inline-block" : "none";
  }

  if (state.famePersons.length === 0) {
    container.innerHTML = `<div class="card hint" style="grid-column: 1 / -1;">В фейм-листе пока никого нет.</div>`;
    return;
  }

  container.innerHTML = state.famePersons
    .map((person) => {
      const safeNick = escapeHtml(person.nick);
      const accent = sanitizeHexColor(person.accentColor);
      const avatarBlock =
        person.avatar && isSafeUrl(person.avatar)
          ? `<img src="${escapeHtml(person.avatar)}" alt="${safeNick}" class="fame-avatar" />`
          : `<div class="fame-avatar">${safeNick[0].toUpperCase()}</div>`;

      return `
        <article class="fame-card" data-fame-id="${escapeHtml(person.id)}" style="--fame-accent: ${accent};">
          ${canManage ? `<button type="button" class="fame-edit-btn" data-edit-fame-id="${escapeHtml(person.id)}" title="Настроить карточку">✎</button>` : ""}
          ${person.badge ? `<span class="fame-badge">${escapeHtml(person.badge)}</span>` : ""}
          <div class="fame-avatar-wrap">
            ${avatarBlock}
          </div>
          <h3 class="fame-nick">${safeNick}</h3>
          <p class="fame-short-desc">${escapeHtml(person.shortDesc)}</p>
          <div class="fame-more-hint">[ Нажми для полного описания ]</div>
        </article>
      `;
    })
    .join("");
}

function openFameModal(fameId) {
  const person = state.famePersons.find((p) => p.id === fameId);
  const modal = document.getElementById("fameModal");
  const modalBox = document.getElementById("fameModalBox");
  const body = document.getElementById("fameModalBody");
  const badgeEl = document.getElementById("fameModalBadge");
  if (!person || !modal || !body) return;

  const accent = sanitizeHexColor(person.accentColor);
  if (modalBox) {
    modalBox.style.setProperty("--fame-accent", accent);
  }

  if (badgeEl) {
    badgeEl.textContent = person.badge || "FAME DOSSIER";
  }

  const safeNick = escapeHtml(person.nick);
  const avatarBlock =
    person.avatar && isSafeUrl(person.avatar)
      ? `<img src="${escapeHtml(person.avatar)}" alt="${safeNick}" class="fame-modal-avatar" />`
      : `<div class="fame-modal-avatar">${safeNick[0].toUpperCase()}</div>`;

  body.innerHTML = `
    <div class="fame-modal-hero">
      ${avatarBlock}
      <div>
        <h2 class="fame-nick" style="margin-bottom: 6px;">${safeNick}</h2>
        <div class="hint" style="color: color-mix(in srgb, ${accent} 65%, #cccccc);">${escapeHtml(person.shortDesc)}</div>
      </div>
    </div>
    <p class="fame-modal-fulltext">${escapeHtml(person.fullDesc || person.shortDesc)}</p>
  `;

  modal.classList.add("open");
}

function openFameEditorModal(person = null) {
  if (!isOwnerUser()) return;
  const modal = document.getElementById("fameEditorModal");
  const titleEl = document.getElementById("fameEditorTitle");
  const deleteBtn = document.getElementById("deleteFameBtn");
  if (!modal) return;

  draftFameAvatarUrl = person ? person.avatar || "" : "";
  const accent = sanitizeHexColor(person ? person.accentColor : "#ff3333");

  document.getElementById("fameEditId").value = person ? person.id : "";
  document.getElementById("fameEditNick").value = person ? person.nick : "";
  document.getElementById("fameEditBadge").value = person ? person.badge || "" : "FAME // LEGEND";
  document.getElementById("fameEditColor").value = accent;
  document.getElementById("fameColorHexLabel").textContent = accent;
  document.getElementById("fameEditAvatarFile").value = "";
  document.getElementById("fameEditAvatarUrl").value =
    person && person.avatar && !person.avatar.startsWith("data:") ? person.avatar : "";
  document.getElementById("fameEditShort").value = person ? person.shortDesc : "";
  document.getElementById("fameEditFull").value = person ? person.fullDesc : "";

  if (titleEl) {
    titleEl.textContent = person ? `Настройка: ${person.nick}` : "Новая фейм-карточка";
  }
  if (deleteBtn) {
    deleteBtn.style.display = person ? "inline-block" : "none";
  }

  renderFameColorSwatches(accent);
  modal.classList.add("open");
}

document.getElementById("openFameAdminBtn")?.addEventListener("click", () => {
  openFameEditorModal(null);
});

document.getElementById("closeFameEditorModal")?.addEventListener("click", () => {
  document.getElementById("fameEditorModal")?.classList.remove("open");
});

document.getElementById("fameEditColor")?.addEventListener("input", (e) => {
  const hex = sanitizeHexColor(e.target.value);
  const label = document.getElementById("fameColorHexLabel");
  if (label) label.textContent = hex;
  renderFameColorSwatches(hex);
});

document.getElementById("fameEditAvatarFile")?.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    draftFameAvatarUrl = await compressImageToDataUrl(file, 450, 0.85);
    document.getElementById("fameEditAvatarUrl").value = "";
  } catch {
    alert("Не удалось загрузить файл аватарки.");
  }
});

document.getElementById("fameEditAvatarUrl")?.addEventListener("input", (e) => {
  const val = e.target.value.trim();
  if (val) {
    draftFameAvatarUrl = val;
  }
});

document.getElementById("fameEditorForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!isOwnerUser() || !supabaseClient) return;

  const existingId = document.getElementById("fameEditId").value.trim();
  const nick = document.getElementById("fameEditNick").value.trim();
  const badge = document.getElementById("fameEditBadge").value.trim();
  const accentColor = sanitizeHexColor(document.getElementById("fameEditColor").value);
  const urlInput = document.getElementById("fameEditAvatarUrl").value.trim();
  const shortDesc = document.getElementById("fameEditShort").value.trim();
  const fullDesc = document.getElementById("fameEditFull").value.trim();

  const finalAvatar = urlInput ? urlInput : draftFameAvatarUrl;
  if (finalAvatar && !isSafeUrl(finalAvatar)) {
    alert("Некорректная ссылка или файл аватарки.");
    return;
  }

  const rowPayload = {
    id: existingId || "fame_" + Date.now(),
    nick,
    badge,
    avatar: finalAvatar || "",
    short_desc: shortDesc,
    full_desc: fullDesc,
    accent_color: accentColor
  };

  const { error } = await supabaseClient.from("fame_persons").upsert(rowPayload, { onConflict: "id" });
  if (error) {
    alert("Ошибка сохранения карточки (проверь таблицу fame_persons в Supabase): " + error.message);
    return;
  }

  document.getElementById("fameEditorModal")?.classList.remove("open");
  await refreshFromSupabase();
  renderFameList();
});

document.getElementById("deleteFameBtn")?.addEventListener("click", async () => {
  if (!isOwnerUser() || !supabaseClient) return;
  const existingId = document.getElementById("fameEditId").value.trim();
  if (!existingId) return;

  const { error } = await supabaseClient.from("fame_persons").delete().eq("id", existingId);
  if (error) {
    alert("Ошибка удаления карточки: " + error.message);
    return;
  }

  document.getElementById("fameEditorModal")?.classList.remove("open");
  await refreshFromSupabase();
  renderFameList();
});

document.getElementById("fameContainer")?.addEventListener("click", (e) => {
  const editBtn = e.target.closest(".fame-edit-btn[data-edit-fame-id]");
  if (editBtn) {
    e.stopPropagation();
    const person = state.famePersons.find((p) => p.id === editBtn.dataset.editFameId);
    if (person) openFameEditorModal(person);
    return;
  }

  const card = e.target.closest(".fame-card[data-fame-id]");
  if (card) {
    openFameModal(card.dataset.fameId);
  }
});

document.getElementById("closeFameModal")?.addEventListener("click", () => {
  document.getElementById("fameModal")?.classList.remove("open");
});

document.getElementById("fameModal")?.addEventListener("click", (e) => {
  if (e.target.id === "fameModal") {
    e.currentTarget.classList.remove("open");
  }
});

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
    const targetSection = document.getElementById("sec-" + target);
    if (targetSection) {
      targetSection.classList.add("active");
    }
    syncFooterVisibility();
    closeDrawer();
    if (target === "chat") {
      renderChat(true);
    } else if (target === "users") {
      renderUsersSearch();
    } else if (target === "fame") {
      renderFameList();
    }
  });
});

document.getElementById("scrollTopBtn").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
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

document.getElementById("authForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!supabaseClient) return;

  const email = document.getElementById("authEmail").value.trim().toLowerCase();
  const password = document.getElementById("authPassword").value;
  const nick = document.getElementById("authNick").value.trim() || email.split("@")[0];

  if (password.length < 8) {
    alert("Пароль должен быть не менее 8 символов.");
    return;
  }

  if (isRegisterMode) {
    const { data: existing, error: checkErr } = await supabaseClient
      .from("profiles")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (checkErr) {
      alert("Ошибка проверки аккаунта: " + checkErr.message);
      return;
    }
    if (existing) {
      alert("Такой email уже зарегистрирован.");
      return;
    }

    const newRow = {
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

    const { error: insertErr } = await supabaseClient.from("profiles").insert(newRow);
    if (insertErr) {
      alert("Ошибка регистрации: " + insertErr.message);
      return;
    }

    state.currentUserId = newRow.id;
    saveSessionUserId(newRow.id);
    e.target.reset();
    authModal.classList.remove("open");
    await refreshFromSupabase();
    renderAll();
  } else {
    const { data: userRow, error: loginErr } = await supabaseClient
      .from("profiles")
      .select("*")
      .eq("email", email)
      .eq("password", password)
      .maybeSingle();

    if (loginErr) {
      alert("Ошибка входа: " + loginErr.message);
      return;
    }
    if (!userRow) {
      alert("Неверный email или пароль.");
      return;
    }

    state.currentUserId = userRow.id;
    saveSessionUserId(userRow.id);
    e.target.reset();
    authModal.classList.remove("open");
    await refreshFromSupabase();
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
  if (!supabaseClient) return;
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

  const nextNick = newNick || user.nick;
  const nextPass = newPass || user.password;
  const nextAvatar = avatarFile ? await compressImageToDataUrl(avatarFile, 300, 0.85) : user.avatar;
  const nextBanner = bannerUrlInput ? bannerUrlInput : draftBannerValue;

  const { error: updProfileErr } = await supabaseClient
    .from("profiles")
    .update({
      nick: nextNick,
      password: nextPass,
      avatar: nextAvatar,
      banner: nextBanner
    })
    .eq("id", user.id);

  if (updProfileErr) {
    alert("Ошибка сохранения профиля: " + updProfileErr.message);
    return;
  }

  await supabaseClient
    .from("pastes")
    .update({ author_nick: nextNick, author_avatar: nextAvatar })
    .eq("user_id", user.id);

  await supabaseClient
    .from("messages")
    .update({ author_nick: nextNick, author_avatar: nextAvatar })
    .eq("user_id", user.id);

  for (const p of state.pastes) {
    if (Array.isArray(p.comments) && p.comments.some((c) => c.userId === user.id)) {
      const updatedComments = p.comments.map((c) =>
        c.userId === user.id ? { ...c, authorNick: nextNick, authorAvatar: nextAvatar } : c
      );
      await supabaseClient.from("pastes").update({ comments: updatedComments }).eq("id", p.id);
    }
  }

  profileModal.classList.remove("open");
  await refreshFromSupabase();
  renderAll();
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  state.currentUserId = null;
  saveSessionUserId(null);
  profileModal.classList.remove("open");
  renderAll();
});

// Добавление и удаление паст
document.getElementById("addPastForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!supabaseClient) return;
  const user = getCurrentUser();
  if (!user) {
    openAuthModal(true);
    return;
  }

  const title = document.getElementById("pasteTitle").value.trim();
  const img = document.getElementById("pasteImg").value.trim();
  const content = document.getElementById("pasteContent").value.trim();
  const isAnonymous = Boolean(document.getElementById("pasteAnonymous")?.checked);

  if (img && !isSafeUrl(img)) {
    alert("Ссылка на фото должна начинаться с http:// или https://");
    return;
  }

  const newPasteRow = {
    id: "p_" + Date.now(),
    user_id: user.id,
    author_nick: isAnonymous ? "Anonymous" : user.nick,
    author_avatar: isAnonymous ? "" : user.avatar,
    created_at: new Date().toISOString(),
    title,
    img,
    content,
    views: 0,
    comments: []
  };

  let { error } = await supabaseClient
    .from("pastes")
    .insert({ ...newPasteRow, is_anonymous: isAnonymous });

  if (error && /is_anonymous|column/i.test(error.message || "")) {
    const fallback = await supabaseClient.from("pastes").insert(newPasteRow);
    error = fallback.error;
  }

  if (error) {
    alert("Ошибка публикации пасты: " + error.message);
    return;
  }

  e.target.reset();
  document.querySelector('.nav-btn[data-section="home"]').click();
  await refreshFromSupabase();
  renderAll();
});

async function deletePasteById(pasteId, redirectHome = false) {
  if (!supabaseClient || !pasteId) return;
  const user = getCurrentUser();
  if (!user) {
    openAuthModal(false);
    return;
  }

  const paste = state.pastes.find((p) => p.id === pasteId);
  if (!paste || paste.userId !== user.id) {
    alert("Удалять пасту может только её автор.");
    return;
  }

  const { error } = await supabaseClient.from("pastes").delete().eq("id", pasteId).eq("user_id", user.id);
  if (error) {
    alert("Ошибка удаления пасты: " + error.message);
    return;
  }

  if (redirectHome) {
    window.location.href = "index.html";
    return;
  }

  await refreshFromSupabase();
  renderAll();
}

async function registerPasteView(pasteId) {
  if (!supabaseClient || !pasteId) return;
  if (getCooldownRemainingMs("paste_view", pasteId) > 0) return;

  const paste = state.pastes.find((p) => p.id === pasteId);
  if (!paste) return;

  const nextViews = (typeof paste.views === "number" ? paste.views : 0) + 1;
  const { error } = await supabaseClient.from("pastes").update({ views: nextViews }).eq("id", pasteId);
  if (!error) {
    paste.views = nextViews;
    markCooldownNow("paste_view", pasteId);
    try {
      const raw = sessionStorage.getItem(VIEWED_PASTES_KEY);
      const viewed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(viewed) && !viewed.includes(pasteId)) {
        viewed.push(pasteId);
        sessionStorage.setItem(VIEWED_PASTES_KEY, JSON.stringify(viewed));
      }
    } catch {
      // Игнорируем ошибки хранилища сессии
    }
  }
}

async function registerProfileView(userId) {
  if (!supabaseClient || !userId) return;
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === userId) return;

  if (getCooldownRemainingMs("view", userId) > 0) return;

  const targetUser = state.users.find((u) => u.id === userId);
  if (!targetUser) return;

  const nextViews = (typeof targetUser.views === "number" ? targetUser.views : 0) + 1;
  const { error } = await supabaseClient.from("profiles").update({ views: nextViews }).eq("id", userId);
  if (!error) {
    targetUser.views = nextViews;
    markCooldownNow("view", userId);
    try {
      const raw = sessionStorage.getItem(VIEWED_PROFILES_KEY);
      const viewed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(viewed) && !viewed.includes(userId)) {
        viewed.push(userId);
        sessionStorage.setItem(VIEWED_PROFILES_KEY, JSON.stringify(viewed));
      }
    } catch {
      // Игнорируем ошибки хранилища сессии
    }
  }
}

// ===== ПОИСК ЮЗЕРОВ =====
function renderUsersSearch() {
  const container = document.getElementById("usersContainer");
  const counter = document.getElementById("usersCounter");
  const query = (document.getElementById("userSearchInput")?.value || "").trim().toLowerCase();
  if (!container) return;

  if (!state.loaded) {
    if (counter) counter.textContent = "Загрузка юзеров...";
    container.innerHTML = `<div class="card hint">Загрузка списка пользователей...</div>`;
    return;
  }

  const filtered = state.users.filter((u) =>
    (u.nick || "").toLowerCase().includes(query) ||
    (u.id || "").toLowerCase().includes(query)
  );

  if (counter) {
    counter.textContent = `Юзеров: ${filtered.length} (всего: ${state.users.length})`;
  }

  if (filtered.length === 0) {
    container.innerHTML = `<div class="card hint">Юзеры не найдены.</div>`;
    return;
  }

  container.innerHTML = filtered
    .map((u) => {
      const likesCount = Array.isArray(u.likes) ? u.likes.length : 0;
      const dislikesCount = Array.isArray(u.dislikes) ? u.dislikes.length : 0;
      const viewsCount = typeof u.views === "number" ? u.views : 0;

      return `
        <article class="card user-search-card" data-open-user="${escapeHtml(u.id)}" style="cursor: pointer;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
              ${avatarHtml(u.avatar, u.nick, "avatar-sm")}
              <span style="font-weight: 600;">${escapeHtml(u.nick)}</span>
            </div>
            <div class="hint" style="display: flex; align-items: center; gap: 14px; flex-shrink: 0;">
              <span class="views-stat" style="display: inline-flex; align-items: center; gap: 4px;">${ICON_EYE_SVG}<span>${viewsCount}</span></span>
              <span class="views-stat" style="display: inline-flex; align-items: center; gap: 4px;">${ICON_LIKE_SVG}<span>${likesCount}</span></span>
              <span class="views-stat" style="display: inline-flex; align-items: center; gap: 4px;">${ICON_DISLIKE_SVG}<span>${dislikesCount}</span></span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

document.getElementById("userSearchInput")?.addEventListener("input", renderUsersSearch);

document.getElementById("usersContainer")?.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-open-user]");
  if (trigger) {
    openUserProfile(trigger.dataset.openUser);
  }
});

// ===== ГЛОБАЛЬНЫЙ ЧАТ (TELEGRAM STYLE + ЗАКРЕП СОЗДАТЕЛЕМ) =====
async function persistPinnedMessage(pinnedObj) {
  state.pinnedMessage = pinnedObj || null;
  saveLocalPinnedMessage(state.pinnedMessage);

  if (supabaseClient) {
    const { error } = await supabaseClient
      .from("chat_meta")
      .upsert(
        {
          id: "main",
          pinned_message: state.pinnedMessage,
          updated_at: new Date().toISOString()
        },
        { onConflict: "id" }
      );
    if (error) {
      console.warn("Не удалось сохранить закреп в chat_meta:", error.message);
    }
  }
}

async function setPinnedChatMessage(msg) {
  if (!isOwnerUser() || !msg) return;
  const payload = {
    id: msg.id,
    userId: msg.userId,
    authorNick: msg.authorNick,
    text: msg.text || (msg.mediaUrl ? "Фото / Медиа" : "Сообщение")
  };
  await persistPinnedMessage(payload);
  renderChat(false);
}

async function unpinChatMessage() {
  if (!isOwnerUser()) return;
  await persistPinnedMessage(null);
  renderChat(false);
}

function ensurePinnedBannerElement() {
  const box = document.getElementById("chatMessages");
  if (!box || !box.parentElement) return null;

  let banner = document.getElementById("chatPinnedBanner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "chatPinnedBanner";
    banner.style.cssText =
      "display: none; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 12px; margin-bottom: 8px; border-left: 3px solid #ff3333; background: rgba(255, 51, 51, 0.08); border-radius: 6px; cursor: pointer;";
    box.parentElement.insertBefore(banner, box);
  }
  return banner;
}

function renderPinnedBanner() {
  const banner = ensurePinnedBannerElement();
  if (!banner) return;

  const pinned = state.pinnedMessage;
  if (!pinned) {
    banner.style.display = "none";
    banner.innerHTML = "";
    return;
  }

  const canManagePin = isOwnerUser();
  banner.style.display = "flex";
  banner.dataset.scrollPinnedId = pinned.id || "";
  banner.innerHTML = `
    <div style="min-width: 0; flex: 1;">
      <div style="font-size: 12px; font-weight: 700; color: #ff5555;">📌 Закреплено • ${escapeHtml(pinned.authorNick || "Сообщение")}</div>
      <div style="font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(pinned.text || "Сообщение")}</div>
    </div>
    ${canManagePin ? `<button type="button" id="unpinChatMessageBtn" title="Убрать закреп" style="flex-shrink: 0; padding: 4px 8px; font-size: 12px;">Убрать</button>` : ""}
  `;
}

document.addEventListener("click", async (e) => {
  const unpinBtn = e.target.closest("#unpinChatMessageBtn");
  if (unpinBtn) {
    e.stopPropagation();
    await unpinChatMessage();
    return;
  }

  const banner = e.target.closest("#chatPinnedBanner");
  if (banner) {
    const targetId = banner.dataset.scrollPinnedId;
    if (targetId) {
      const targetEl = document.getElementById("chat-msg-" + targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }
});

function isMessageForCurrentUser(msg, user) {
  if (!user || !msg || msg.userId === user.id) return false;
  const nickLower = (user.nick || "").toLowerCase();
  const hasMention = Boolean(nickLower && msg.text && msg.text.toLowerCase().includes(`@${nickLower}`));
  const isReplyToMe = Boolean(
    msg.replyTo &&
      ((msg.replyTo.userId && msg.replyTo.userId === user.id) ||
        (msg.replyTo.authorNick && msg.replyTo.authorNick.toLowerCase() === nickLower))
  );
  return hasMention || isReplyToMe;
}

function updateChatFloatingButtons() {
  const box = document.getElementById("chatMessages");
  const scrollBtn = document.getElementById("scrollChatBottomBtn");
  const mentionBtn = document.getElementById("jumpMentionBtn");
  if (!box) return;

  if (scrollBtn) {
    const distanceFromBottom = box.scrollHeight - box.scrollTop - box.clientHeight;
    scrollBtn.style.display = distanceFromBottom > 120 ? "flex" : "none";
  }

  if (mentionBtn) {
    const user = getCurrentUser();
    const mentions = user ? state.messages.filter((m) => isMessageForCurrentUser(m, user)) : [];
    if (mentions.length > 0) {
      mentionBtn.style.display = "flex";
      mentionBtn.innerHTML = `<span>@</span><span>${mentions.length}</span>`;
      mentionBtn.title = `Упоминаний и ответов вам: ${mentions.length}`;
    } else {
      mentionBtn.style.display = "none";
      mentionBtn.innerHTML = "@";
      mentionJumpIndex = -1;
    }
  }
}

function formatChatTextWithMentions(rawText) {
  const escaped = escapeHtml(rawText);
  return escaped.replace(/(^|\s)(@[a-zA-Zа-яА-ЯёЁ0-9_.-]+)/g, (_, space, mention) => {
    const cleanNick = mention.slice(1);
    return `${space}<span class="tg-mention-tag" data-mention-nick="${escapeHtml(cleanNick)}">${mention}</span>`;
  });
}

function setChatReply(msg) {
  chatReplyTarget = {
    id: msg.id,
    userId: msg.userId,
    authorNick: msg.authorNick,
    text: msg.text || (msg.mediaUrl ? "Фото / Медиа" : "")
  };
  const bar = document.getElementById("chatReplyBar");
  if (!bar) return;
  document.getElementById("chatReplyNick").textContent = `Ответ для ${chatReplyTarget.authorNick}`;
  document.getElementById("chatReplyText").textContent = chatReplyTarget.text;
  bar.style.display = "flex";
  document.getElementById("chatInput")?.focus();
}

function clearChatReply() {
  chatReplyTarget = null;
  const bar = document.getElementById("chatReplyBar");
  if (bar) bar.style.display = "none";
}

function setChatDraftMedia(url, label = "Прикреплённое изображение") {
  chatDraftMediaUrl = url;
  const wrap = document.getElementById("chatMediaPreview");
  const img = document.getElementById("chatMediaPreviewImg");
  const lbl = document.getElementById("chatMediaLabel");
  if (wrap && img && lbl) {
    img.src = url;
    lbl.textContent = label;
    wrap.style.display = "flex";
  }
}

function clearChatDraftMedia() {
  chatDraftMediaUrl = "";
  const fileInput = document.getElementById("chatMediaFile");
  if (fileInput) fileInput.value = "";
  const wrap = document.getElementById("chatMediaPreview");
  if (wrap) wrap.style.display = "none";
}

function renderChat(scrollToBottom = false) {
  const box = document.getElementById("chatMessages");
  const membersStat = document.getElementById("chatMembersStat");
  const input = document.getElementById("chatInput");
  const sendBtn = document.getElementById("chatSendBtn");
  const attachBtn = document.getElementById("attachMediaBtn");
  const attachUrlBtn = document.getElementById("attachMediaUrlBtn");
  if (!box) return;

  syncFooterVisibility();
  renderPinnedBanner();

  const user = getCurrentUser();
  const canPin = isOwnerUser();
  if (membersStat) {
    membersStat.textContent = `${state.users.length} участников • ${state.messages.length} сообщений`;
  }

  if (input && sendBtn) {
    input.disabled = !user;
    sendBtn.disabled = !user;
    if (attachBtn) attachBtn.disabled = !user;
    if (attachUrlBtn) attachUrlBtn.disabled = !user;
    input.placeholder = user
      ? "Написать сообщение... (@ник чтобы отметить)"
      : "Войдите в аккаунт, чтобы писать в чат";
  }

  if (!state.loaded) {
    box.innerHTML = `<div class="hint" style="text-align:center; padding: 20px;">Загрузка сообщений...</div>`;
    updateChatFloatingButtons();
    return;
  }

  const filterQuery = (document.getElementById("chatSearchInput")?.value || "").trim().toLowerCase();
  const sortedMessages = sortMessagesByTime(state.messages);
  const visibleMessages = filterQuery
    ? sortedMessages.filter(
        (m) =>
          m.text.toLowerCase().includes(query) ||
          m.authorNick.toLowerCase().includes(query)
      )
    : sortedMessages;

  if (visibleMessages.length === 0) {
    box.innerHTML = `<div class="hint" style="text-align:center; padding: 20px;">Сообщений пока нет. Напиши первым!</div>`;
    updateChatFloatingButtons();
    return;
  }

  box.innerHTML = visibleMessages
    .map((m) => {
      const author = getUserById(m.userId, m.authorNick, m.authorAvatar);
      const isOwn = Boolean(user && user.id === m.userId);
      const canDelete = isOwn;
      const isMentioned = isMessageForCurrentUser(m, user);
      const isPinned = Boolean(state.pinnedMessage && state.pinnedMessage.id === m.id);

      const replyHtml = m.replyTo
        ? `
          <div class="tg-quote-box" data-scroll-to-msg="${escapeHtml(m.replyTo.id || "")}">
            <div class="tg-quote-nick">${escapeHtml(m.replyTo.authorNick || "Сообщение")}</div>
            <div class="tg-quote-text">${escapeHtml(m.replyTo.text || "Медиа")}</div>
          </div>
        `
        : "";

      const mediaHtml =
        m.mediaUrl && isSafeUrl(m.mediaUrl)
          ? `<img src="${escapeHtml(m.mediaUrl)}" alt="Медиа" class="tg-msg-media" />`
          : "";

      const pinBtnHtml = canPin
        ? `<button type="button" class="${isPinned ? "unpin-msg-btn" : "pin-msg-btn"}" data-pin-msg="${escapeHtml(m.id)}" title="${isPinned ? "Открепить сообщение" : "Закрепить сообщение"}">${isPinned ? "📌✕" : "📌"}</button>`
        : "";

      return `
        <div class="tg-msg-row ${isOwn ? "own" : ""}" id="chat-msg-${escapeHtml(m.id)}" data-msg-id="${escapeHtml(m.id)}">
          <a href="index.html?user=${encodeURIComponent(author.id)}" class="tg-msg-avatar user-trigger" data-user-id="${escapeHtml(author.id)}">
            ${avatarHtml(author.avatar, author.nick, "avatar-sm")}
          </a>
          <div class="tg-bubble ${isMentioned ? "mentioned" : ""}">
            <div class="tg-bubble-top">
              <span class="tg-author-name" data-mention-insert="${escapeHtml(author.nick)}">${escapeHtml(author.nick)}${isPinned ? " • 📌" : ""}</span>
              <div class="tg-msg-actions">
                ${pinBtnHtml}
                <button type="button" class="reply-msg-btn" data-reply-msg="${escapeHtml(m.id)}" title="Ответить">↩</button>
                ${canDelete ? `<button type="button" class="delete-msg-btn" data-delete-msg="${escapeHtml(m.id)}" title="Удалить">✕</button>` : ""}
              </div>
            </div>
            ${replyHtml}
            ${mediaHtml}
            ${m.text ? `<div class="tg-msg-text">${formatChatTextWithMentions(m.text)}</div>` : ""}
            <div class="tg-msg-meta">
              <span>${escapeHtml(formatTimeOnly(m.createdAt))}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  if (scrollToBottom) {
    box.scrollTop = box.scrollHeight;
  }

  updateChatFloatingButtons();
}

document.getElementById("chatMessages")?.addEventListener("scroll", updateChatFloatingButtons);

document.getElementById("chatInput")?.addEventListener("input", (e) => {
  const popup = document.getElementById("mentionPopup");
  if (!popup) return;

  const val = e.target.value;
  const match = val.match(/(?:^|\s)@([a-zA-Zа-яА-ЯёЁ0-9_.-]*)$/);
  if (!match) {
    popup.style.display = "none";
    return;
  }

  const query = match[1].toLowerCase();
  const matchedUsers = state.users
    .filter((u) => u.nick.toLowerCase().includes(query))
    .slice(0, 6);

  if (matchedUsers.length === 0) {
    popup.style.display = "none";
    return;
  }

  popup.innerHTML = matchedUsers
    .map(
      (u) => `
      <div class="tg-mention-item" data-pick-nick="${escapeHtml(u.nick)}">
        ${avatarHtml(u.avatar, u.nick, "avatar-sm")}
        <span>@${escapeHtml(u.nick)}</span>
      </div>
    `
    )
    .join("");
  popup.style.display = "block";
});

document.getElementById("mentionPopup")?.addEventListener("click", (e) => {
  const item = e.target.closest(".tg-mention-item");
  const input = document.getElementById("chatInput");
  const popup = document.getElementById("mentionPopup");
  if (!item || !input || !popup) return;

  const nick = item.dataset.pickNick;
  input.value = input.value.replace(/(^|\s)@[a-zA-Zа-яА-ЯёЁ0-9_.-]*$/, `$1@${nick} `);
  popup.style.display = "none";
  input.focus();
});

document.getElementById("attachMediaBtn")?.addEventListener("click", () => {
  if (!getCurrentUser()) return openAuthModal(false);
  document.getElementById("chatMediaFile")?.click();
});

document.getElementById("chatMediaFile")?.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const compressed = await compressImageToDataUrl(file, 900, 0.8);
    setChatDraftMedia(compressed, file.name);
  } catch {
    alert("Не удалось обработать изображение.");
  }
});

document.getElementById("attachMediaUrlBtn")?.addEventListener("click", () => {
  if (!getCurrentUser()) return openAuthModal(false);
  const url = prompt("Вставь прямую ссылку на картинку или GIF (https://...):");
  if (!url) return;
  const trimmed = url.trim();
  if (!isSafeUrl(trimmed)) {
    alert("Ссылка должна начинаться с http:// или https://");
    return;
  }
  setChatDraftMedia(trimmed, "Изображение по ссылке");
});

document.getElementById("removeChatMediaBtn")?.addEventListener("click", clearChatDraftMedia);
document.getElementById("cancelReplyBtn")?.addEventListener("click", clearChatReply);

document.getElementById("chatForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!supabaseClient) return;
  const user = getCurrentUser();
  if (!user) {
    openAuthModal(false);
    return;
  }

  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text && !chatDraftMediaUrl) return;

  const payload = {
    id: "m_" + Date.now(),
    user_id: user.id,
    author_nick: user.nick,
    author_avatar: user.avatar,
    text,
    media_url: chatDraftMediaUrl || "",
    reply_to: chatReplyTarget,
    created_at: new Date().toISOString()
  };

  const { error } = await supabaseClient.from("messages").insert(payload);
  if (error) {
    alert("Ошибка отправки сообщения: " + error.message);
    return;
  }

  input.value = "";
  const popup = document.getElementById("mentionPopup");
  if (popup) popup.style.display = "none";
  clearChatReply();
  clearChatDraftMedia();

  await refreshFromSupabase();
  renderChat(true);
});

document.getElementById("chatMessages")?.addEventListener("click", async (e) => {
  const userLink = e.target.closest(".user-trigger");
  if (userLink) {
    e.preventDefault();
    openUserProfile(userLink.dataset.userId);
    return;
  }

  const pinBtn = e.target.closest("[data-pin-msg]");
  if (pinBtn) {
    if (!isOwnerUser()) return;
    const msgId = pinBtn.dataset.pinMsg;
    if (state.pinnedMessage && state.pinnedMessage.id === msgId) {
      await unpinChatMessage();
    } else {
      const msg = state.messages.find((m) => m.id === msgId);
      if (msg) await setPinnedChatMessage(msg);
    }
    return;
  }

  const mentionInsert = e.target.closest("[data-mention-insert]");
  if (mentionInsert) {
    const input = document.getElementById("chatInput");
    if (input && !input.disabled) {
      const nick = mentionInsert.dataset.mentionInsert;
      input.value = `${input.value}${input.value && !input.value.endsWith(" ") ? " " : ""}@${nick} `;
      input.focus();
    }
    return;
  }

  const mentionTag = e.target.closest(".tg-mention-tag");
  if (mentionTag) {
    const nick = mentionTag.dataset.mentionNick.toLowerCase();
    const foundUser = state.users.find((u) => u.nick.toLowerCase() === nick);
    if (foundUser) {
      openUserProfile(foundUser.id);
    }
    return;
  }

  const quoteBox = e.target.closest("[data-scroll-to-msg]");
  if (quoteBox) {
    const targetId = quoteBox.dataset.scrollToMsg;
    const targetEl = document.getElementById("chat-msg-" + targetId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return;
  }

  const replyBtn = e.target.closest(".reply-msg-btn");
  if (replyBtn) {
    if (!getCurrentUser()) return openAuthModal(false);
    const msg = state.messages.find((m) => m.id === replyBtn.dataset.replyMsg);
    if (msg) setChatReply(msg);
    return;
  }

  const delBtn = e.target.closest(".delete-msg-btn");
  if (delBtn && supabaseClient) {
    const user = getCurrentUser();
    if (!user) return;
    const msgId = delBtn.dataset.deleteMsg;
    const { error } = await supabaseClient
      .from("messages")
      .delete()
      .eq("id", msgId)
      .eq("user_id", user.id);

    if (error) {
      alert("Ошибка удаления сообщения: " + error.message);
      return;
    }
    if (state.pinnedMessage && state.pinnedMessage.id === msgId && isOwnerUser()) {
      await unpinChatMessage();
    }
    await refreshFromSupabase();
    renderChat(false);
    return;
  }

  const mediaImg = e.target.closest(".tg-msg-media");
  if (mediaImg) {
    window.open(mediaImg.src, "_blank", "noopener");
  }
});

document.getElementById("chatSearchInput")?.addEventListener("input", () => renderChat(false));

document.getElementById("scrollChatBottomBtn")?.addEventListener("click", () => {
  const box = document.getElementById("chatMessages");
  if (box) box.scrollTop = box.scrollHeight;
});

document.getElementById("jumpMentionBtn")?.addEventListener("click", () => {
  const user = getCurrentUser();
  if (!user) return;
  const mentions = sortMessagesByTime(state.messages).filter((m) => isMessageForCurrentUser(m, user));
  if (mentions.length === 0) return;

  mentionJumpIndex = (mentionJumpIndex + 1) % mentions.length;
  const targetMsg = mentions[mentionJumpIndex];
  const targetEl = document.getElementById("chat-msg-" + targetMsg.id);
  if (targetEl) {
    targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
  }
});

// Рендер шапки
function renderHeader() {
  const user = getCurrentUser();
  const container = document.getElementById("authHeader");
  const notice = document.getElementById("addPastNotice");

  if (!user) {
    container.innerHTML = `<button id="headerAuthBtn" type="button">Войти / Регистрация</button>`;
    document.getElementById("headerAuthBtn").addEventListener("click", () => openAuthModal(false));
    if (notice) notice.textContent = "Чтобы опубликовать пасту, нужно войти или зарегистрироваться.";
  } else {
    container.innerHTML = `
      <button id="openProfileBtn" class="avatar-btn" type="button">
        ${avatarHtml(user.avatar, user.nick)}
        <span>${escapeHtml(user.nick)}</span>
      </button>`;
    document.getElementById("openProfileBtn").addEventListener("click", () => openUserProfile(user.id));
    if (notice) notice.textContent = `Публикация от имени: ${user.nick}`;
  }
}

// Рендер списка паст
function renderPastes() {
  document.getElementById("homeHeroBlock").style.display = "block";
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const user = getCurrentUser();
  const list = document.getElementById("pastesContainer");

  if (!state.loaded) {
    document.getElementById("pasteCounter").textContent = "Загрузка базы...";
    list.innerHTML = `<div class="card hint">Загрузка паст из базы данных...</div>`;
    return;
  }

  const filtered = state.pastes
    .filter((p) => {
      const displayNick = isAnonymousPaste(p) ? "Anonymous" : p.authorNick;
      return (
        p.title.toLowerCase().includes(query) ||
        p.content.toLowerCase().includes(query) ||
        displayNick.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      const viewsDiff = (b.views || 0) - (a.views || 0);
      if (viewsDiff !== 0) return viewsDiff;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });

  document.getElementById("pasteCounter").textContent = `Паст: ${filtered.length} (всего: ${state.pastes.length})`;

  list.innerHTML = filtered.map((p) => {
    const canDelete = Boolean(user && user.id === p.userId);
    const anon = isAnonymousPaste(p);
    const authorProfile = getUserById(p.userId, p.authorNick, p.authorAvatar);
    const authorBlock = anon
      ? anonymousAuthorHtml("avatar-sm")
      : userLinkHtml(authorProfile.id, authorProfile.nick, authorProfile.avatar, "avatar-sm");
    const commentsCount = Array.isArray(p.comments) ? p.comments.length : 0;

    return `
      <article class="card paste-card" data-paste-id="${escapeHtml(p.id)}">
        <div class="card-top">
          <div class="card-author">
            ${authorBlock}
            <span class="hint">• ${escapeHtml(formatDate(p.createdAt))}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 10px;">
            <span class="hint views-stat" style="display: inline-flex; align-items: center; gap: 4px;" title="Комментарии">${ICON_COMMENT_SVG}<span>${commentsCount}</span></span>
            <span class="hint views-stat" style="display: inline-flex; align-items: center; gap: 4px;" title="Просмотры">${ICON_EYE_SVG}<span>${p.views || 0}</span></span>
            ${canDelete ? `<button type="button" class="delete-paste-btn" data-delete-paste-id="${escapeHtml(p.id)}">Удалить</button>` : ""}
          </div>
        </div>
        <h3 class="card-title">${escapeHtml(p.title)}</h3>
      </article>
    `;
  }).join("") || `<div class="card hint">Паст пока нет.</div>`;
}

function buildProfileCommentElement(c, currentUser, isOwnProfile) {
  const isAnon = isAnonymousComment(c);
  const canDeleteProfileComment = Boolean(
    currentUser && ((c.userId && currentUser.id === c.userId) || isOwnProfile)
  );
  const commentAuthor = getUserById(c.userId, c.authorNick, c.authorAvatar);
  const authorDisplay = isAnon
    ? anonymousAuthorHtml("avatar-sm")
    : userLinkHtml(commentAuthor.id, commentAuthor.nick, commentAuthor.avatar, "avatar-sm");

  const wrapper = document.createElement("div");
  wrapper.className = "comment";
  wrapper.dataset.profileCommentId = c.id;
  wrapper.innerHTML = `
    <div class="row-between" style="margin-bottom: 4px;">
      <div class="comment-head" style="margin-bottom: 0;">
        ${authorDisplay}
        <span class="hint">• ${escapeHtml(formatDate(c.createdAt))}</span>
      </div>
      ${canDeleteProfileComment ? `<button type="button" class="delete-profile-comment-btn" data-profile-comment-id="${escapeHtml(c.id)}">Удалить</button>` : ""}
    </div>
    <div>${escapeHtml(c.text)}</div>
  `;
  return wrapper;
}

function attachDeleteProfileCommentListener(btn, targetUser) {
  btn.addEventListener("click", async () => {
    touchCommentInteraction(5000);
    if (!supabaseClient) return;
    const curUser = getCurrentUser();
    if (!curUser) return;

    const commentId = btn.dataset.profileCommentId;
    const freshTarget = state.users.find((u) => u.id === targetUser.id);
    if (!freshTarget) return;

    const ownerOfProfile = curUser.id === freshTarget.id;
    const nextComments = (freshTarget.profileComments || []).filter(
      (c) => !(c.id === commentId && (ownerOfProfile || c.userId === curUser.id))
    );

    freshTarget.profileComments = nextComments;
    const rowEl = btn.closest(`.comment[data-profile-comment-id="${CSS.escape(commentId)}"]`);
    if (rowEl) rowEl.remove();
    const titleEl = document.getElementById("profileCommentsTitle");
    if (titleEl) titleEl.textContent = `Комментарии профиля (${nextComments.length})`;

    const { error } = await supabaseClient
      .from("profiles")
      .update({ profile_comments: nextComments })
      .eq("id", freshTarget.id);

    if (error) {
      alert("Ошибка удаления комментария: " + error.message);
    }
  });
}

// Рендер профиля пользователя (?user=ID)
function renderUserProfilePage() {
  document.getElementById("homeHeroBlock").style.display = "none";
  const list = document.getElementById("pastesContainer");

  if (!state.loaded) {
    list.innerHTML = `<div class="card hint">Загрузка профиля...</div>`;
    return;
  }

  const currentUser = getCurrentUser();
  const targetUser = state.users.find((u) => u.id === openedUserId);

  if (!targetUser) {
    document.title = "Профиль не найден // TROLLBIN";
    list.innerHTML = `
      <div class="single-topbar">
        <a href="index.html"><button type="button">← На главную</button></a>
      </div>
      <div class="card hint">Пользователь с таким ID не найден.</div>
    `;
    return;
  }

  registerProfileView(targetUser.id);
  document.title = `${targetUser.nick} // Профиль TROLLBIN`;
  const userPastes = state.pastes.filter((p) => p.userId === targetUser.id && !isAnonymousPaste(p));
  const profileViews = typeof targetUser.views === "number" ? targetUser.views : 0;
  const profileLikes = Array.isArray(targetUser.likes) ? targetUser.likes.length : 0;
  const profileDislikes = Array.isArray(targetUser.dislikes) ? targetUser.dislikes.length : 0;

  const userLikedProfile = Boolean(currentUser && targetUser.likes.includes(currentUser.id));
  const userDislikedProfile = Boolean(currentUser && targetUser.dislikes.includes(currentUser.id));
  const isOwnProfile = Boolean(currentUser && currentUser.id === targetUser.id);

  const likeCooldownRem = getCooldownRemainingMs("like", targetUser.id);
  const dislikeCooldownRem = getCooldownRemainingMs("dislike", targetUser.id);
  const viewCooldownRem = getCooldownRemainingMs("view", targetUser.id);
  const cooldownHintText =
    likeCooldownRem > 0 || dislikeCooldownRem > 0 || viewCooldownRem > 0
      ? `Кулдаун 24ч: лайк ${likeCooldownRem > 0 ? formatCooldownDuration(likeCooldownRem) : "готов"}, дизлайк ${dislikeCooldownRem > 0 ? formatCooldownDuration(dislikeCooldownRem) : "готов"}, просмотр ${viewCooldownRem > 0 ? formatCooldownDuration(viewCooldownRem) : "готов"}`
      : "Просмотры, лайки и дизлайки добавляются раз в 24 часа";

  const profileComments = Array.isArray(targetUser.profileComments) ? targetUser.profileComments : [];
  const profileCommentsHtml =
    profileComments
      .map((c) => {
        const isAnon = isAnonymousComment(c);
        const canDeleteProfileComment = Boolean(
          currentUser && ((c.userId && currentUser.id === c.userId) || isOwnProfile)
        );
        const commentAuthor = getUserById(c.userId, c.authorNick, c.authorAvatar);
        const authorDisplay = isAnon
          ? anonymousAuthorHtml("avatar-sm")
          : userLinkHtml(commentAuthor.id, commentAuthor.nick, commentAuthor.avatar, "avatar-sm");

        return `
          <div class="comment" data-profile-comment-id="${escapeHtml(c.id)}">
            <div class="row-between" style="margin-bottom: 4px;">
              <div class="comment-head" style="margin-bottom: 0;">
                ${authorDisplay}
                <span class="hint">• ${escapeHtml(formatDate(c.createdAt))}</span>
              </div>
              ${canDeleteProfileComment ? `<button type="button" class="delete-profile-comment-btn" data-profile-comment-id="${escapeHtml(c.id)}">Удалить</button>` : ""}
            </div>
            <div>${escapeHtml(c.text)}</div>
          </div>
        `;
      })
      .join("") || `<div class="hint" id="emptyProfileCommentsHint" style="margin-bottom: 10px;">Комментариев на профиле пока нет.</div>`;

  const userPastesHtml = userPastes.map((p) => {
    const commentsCount = Array.isArray(p.comments) ? p.comments.length : 0;
    return `
      <article class="card paste-card" data-paste-id="${escapeHtml(p.id)}">
        <div class="card-top">
          <span class="hint">${escapeHtml(formatDate(p.createdAt))}</span>
          <span class="hint views-stat" style="display: inline-flex; align-items: center; gap: 4px;" title="Комментарии">${ICON_COMMENT_SVG}<span>${commentsCount}</span></span>
        </div>
        <h3 class="card-title">${escapeHtml(p.title)}</h3>
      </article>
    `;
  }).join("") || `<div class="card hint">Пользователь ещё не опубликовал ни одной пасты.</div>`;

  const isNarrow = window.innerWidth <= 1120;
  const sidebarPosition = isNarrow || isMobileViewport() ? "static" : "sticky";

  list.innerHTML = `
    <div style="${isNarrow ? "" : "width: min(1180px, calc(100vw - 40px)); margin-left: 50%; transform: translateX(-50%);"}">
      <div class="single-topbar">
        <a href="index.html"><button type="button">← На главную</button></a>
        ${isOwnProfile ? `<button type="button" id="editOwnProfileBtn">Настройки профиля</button>` : ""}
      </div>

      <div class="profile-layout-grid" style="display: grid; grid-template-columns: ${isNarrow ? "1fr" : "minmax(0, 1fr) 330px"}; gap: 20px; align-items: start;">
        <div class="profile-main-col" style="min-width: 0;">
          <article class="card profile-card" style="margin-bottom: 0;">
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
              <div class="hint" id="profileCooldownStatus" style="margin-top: 8px;">${escapeHtml(cooldownHintText)}</div>
            </div>
          </article>

          <h3 style="margin: 20px 0 12px;">Пасты пользователя (${userPastes.length})</h3>
          ${userPastesHtml}
        </div>

        <aside class="card profile-comments-sidebar" style="margin: 0; position: ${sidebarPosition}; top: 16px;">
          <div class="comments-header" style="display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px;">
            <span class="hint comments-title" id="profileCommentsTitle" style="margin: 0;">Комментарии профиля (${profileComments.length})</span>
            <button type="button" id="toggleProfileCommentsBtn" style="margin-left: auto; flex-shrink: 0;">${profileCommentsCollapsed ? "Развернуть" : "Свернуть"}</button>
          </div>

          <div id="profileCommentsBody" style="display: ${profileCommentsCollapsed ? "none" : "block"};">
            <div id="profileCommentsList" style="max-height: 380px; overflow-y: auto; margin-bottom: 10px; padding-right: 4px;">
              ${profileCommentsHtml}
            </div>

            <form id="profileCommentForm" class="comment-form" style="flex-direction: column; align-items: stretch; gap: 8px;">
              <input id="profileCommentInput" type="text" maxlength="400" required placeholder="${currentUser ? "Оставить комментарий..." : "Войдите, чтобы писать"}" ${currentUser ? "" : "disabled"} />
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                <label style="display: inline-flex; align-items: center; gap: 6px; cursor: pointer; font-size: 13px;">
                  <input id="profileCommentAnon" type="checkbox" ${currentUser ? "" : "disabled"} />
                  <span>Анонимно</span>
                </label>
                <button type="submit" ${currentUser ? "" : "disabled"}>Отправить</button>
              </div>
            </form>
          </div>
        </aside>
      </div>
    </div>
  `;

  const commentInputEl = document.getElementById("profileCommentInput");
  if (commentInputEl) {
    commentInputEl.addEventListener("focus", () => touchCommentInteraction(8000));
    commentInputEl.addEventListener("input", () => touchCommentInteraction(8000));
  }

  const editBtn = document.getElementById("editOwnProfileBtn");
  if (editBtn) {
    editBtn.addEventListener("click", () => openProfileSettingsModal(targetUser));
  }

  document.getElementById("likeProfileBtn").addEventListener("click", async () => {
    if (!supabaseClient) return;
    const curUser = getCurrentUser();
    if (!curUser) return openAuthModal(false);
    const freshTarget = state.users.find((u) => u.id === targetUser.id);
    if (!freshTarget) return;

    const rem = getCooldownRemainingMs("like", freshTarget.id);
    if (rem > 0) {
      alert(`Повторно поставить лайк этому профилю можно через ${formatCooldownDuration(rem)} (раз в 24 часа).`);
      return;
    }

    const hadLike = freshTarget.likes.includes(curUser.id);
    const nextLikes = freshTarget.likes.filter((id) => id !== curUser.id);
    const nextDislikes = freshTarget.dislikes.filter((id) => id !== curUser.id);
    if (!hadLike) nextLikes.push(curUser.id);

    const { error } = await supabaseClient
      .from("profiles")
      .update({ likes: nextLikes, dislikes: nextDislikes })
      .eq("id", freshTarget.id);

    if (!error) {
      freshTarget.likes = nextLikes;
      freshTarget.dislikes = nextDislikes;
      markCooldownNow("like", freshTarget.id);
      renderAll();
    }
  });

  document.getElementById("dislikeProfileBtn").addEventListener("click", async () => {
    if (!supabaseClient) return;
    const curUser = getCurrentUser();
    if (!curUser) return openAuthModal(false);
    const freshTarget = state.users.find((u) => u.id === targetUser.id);
    if (!freshTarget) return;

    const rem = getCooldownRemainingMs("dislike", freshTarget.id);
    if (rem > 0) {
      alert(`Повторно поставить дизлайк этому профилю можно через ${formatCooldownDuration(rem)} (раз в 24 часа).`);
      return;
    }

    const hadDislike = freshTarget.dislikes.includes(curUser.id);
    const nextLikes = freshTarget.likes.filter((id) => id !== curUser.id);
    const nextDislikes = freshTarget.dislikes.filter((id) => id !== curUser.id);
    if (!hadDislike) nextDislikes.push(curUser.id);

    const { error } = await supabaseClient
      .from("profiles")
      .update({ likes: nextLikes, dislikes: nextDislikes })
      .eq("id", freshTarget.id);

    if (!error) {
      freshTarget.likes = nextLikes;
      freshTarget.dislikes = nextDislikes;
      markCooldownNow("dislike", freshTarget.id);
      renderAll();
    }
  });

  document.getElementById("toggleProfileCommentsBtn")?.addEventListener("click", () => {
    touchCommentInteraction(3000);
    profileCommentsCollapsed = !profileCommentsCollapsed;
    const bodyEl = document.getElementById("profileCommentsBody");
    const btnEl = document.getElementById("toggleProfileCommentsBtn");
    if (bodyEl) bodyEl.style.display = profileCommentsCollapsed ? "none" : "block";
    if (btnEl) btnEl.textContent = profileCommentsCollapsed ? "Развернуть" : "Свернуть";
  });

  document.getElementById("profileCommentForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    touchCommentInteraction(6000);
    if (!supabaseClient) return;
    const curUser = getCurrentUser();
    if (!curUser) return openAuthModal(false);

    const input = document.getElementById("profileCommentInput");
    const anonCheckbox = document.getElementById("profileCommentAnon");
    const text = (input?.value || "").trim();
    if (!text) return;

    const isAnon = Boolean(anonCheckbox?.checked);
    const freshTarget = state.users.find((u) => u.id === targetUser.id);
    if (!freshTarget) return;

    const newComment = {
      id: "pc_" + Date.now(),
      userId: curUser.id,
      isAnonymous: isAnon,
      authorNick: isAnon ? "Anonymous" : curUser.nick,
      authorAvatar: isAnon ? "" : curUser.avatar,
      createdAt: new Date().toISOString(),
      text
    };

    const nextComments = [
      ...(Array.isArray(freshTarget.profileComments) ? freshTarget.profileComments : []),
      newComment
    ];

    freshTarget.profileComments = nextComments;
    if (input) {
      input.value = "";
      input.focus({ preventScroll: true });
    }
    if (anonCheckbox) anonCheckbox.checked = false;

    const commentsListEl = document.getElementById("profileCommentsList");
    const emptyHint = document.getElementById("emptyProfileCommentsHint");
    if (emptyHint) emptyHint.remove();
    if (commentsListEl) {
      const commentEl = buildProfileCommentElement(newComment, curUser, curUser.id === freshTarget.id);
      const delBtn = commentEl.querySelector(".delete-profile-comment-btn");
      if (delBtn) attachDeleteProfileCommentListener(delBtn, freshTarget);
      commentsListEl.appendChild(commentEl);
      commentsListEl.scrollTop = commentsListEl.scrollHeight;
    }
    const titleEl = document.getElementById("profileCommentsTitle");
    if (titleEl) titleEl.textContent = `Комментарии профиля (${nextComments.length})`;

    const { error } = await supabaseClient
      .from("profiles")
      .update({ profile_comments: nextComments })
      .eq("id", freshTarget.id);

    if (error) {
      alert(
        "Ошибка отправки комментария на профиль (проверь наличие колонки profile_comments типа jsonb в таблице profiles): " +
          error.message
      );
    }
  });

  list.querySelectorAll(".delete-profile-comment-btn").forEach((btn) => {
    attachDeleteProfileCommentListener(btn, targetUser);
  });
}

// Рендер развёрнутой пасты в новой вкладке (?paste=ID)
function renderSinglePastePage() {
  document.getElementById("homeHeroBlock").style.display = "none";
  const list = document.getElementById("pastesContainer");

  if (!state.loaded) {
    list.innerHTML = `<div class="card hint">Загрузка пасты...</div>`;
    return;
  }

  const paste = state.pastes.find((p) => p.id === openedPasteId);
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
  const anon = isAnonymousPaste(paste);
  const authorProfile = getUserById(paste.userId, paste.authorNick, paste.authorAvatar);
  const authorBlock = anon
    ? anonymousAuthorHtml("avatar-sm")
    : userLinkHtml(authorProfile.id, authorProfile.nick, authorProfile.avatar, "avatar-sm");
  document.title = `${paste.title} // TROLLBIN`;
  const canDeletePaste = Boolean(user && user.id === paste.userId);

  const commentsHtml = (paste.comments || []).map((c) => {
    const canDeleteComment = Boolean(user && c.userId && user.id === c.userId);
    const commentAuthor = getUserById(c.userId, c.authorNick, c.authorAvatar);
    return `
      <div class="comment" data-comment-id="${escapeHtml(c.id)}">
        <div class="row-between" style="margin-bottom: 4px;">
          <div class="comment-head" style="margin-bottom: 0;">
            ${userLinkHtml(commentAuthor.id, commentAuthor.nick, commentAuthor.avatar, "avatar-sm")}
            <span class="hint">• ${escapeHtml(formatDate(c.createdAt))}</span>
          </div>
          ${canDeleteComment ? `<button type="button" class="delete-comment-btn" data-comment-id="${escapeHtml(c.id)}">Удалить</button>` : ""}
        </div>
        <div>${escapeHtml(c.text)}</div>
      </div>
    `;
  }).join("");

  list.innerHTML = `
    <div class="single-topbar">
      <button type="button" id="closeTabBtn">← Закрыть вкладку</button>
    </div>

    <article class="card" data-paste-id="${escapeHtml(paste.id)}">
      <div class="card-top">
        <div class="card-author">
          ${authorBlock}
          <span class="hint">• ${escapeHtml(formatDate(paste.createdAt))}</span>
        </div>
        ${canDeletePaste ? `<button type="button" id="deleteSinglePasteBtn">Удалить</button>` : ""}
      </div>

      <h2 class="card-title">${escapeHtml(paste.title)}</h2>
      ${paste.img && isSafeUrl(paste.img) ? `<img src="${escapeHtml(paste.img)}" alt="${escapeHtml(paste.title)}" class="card-img" />` : ""}
      <p class="card-text">${escapeHtml(paste.content)}</p>

      <div class="reactions-bar">
        <span class="hint views-stat">${ICON_EYE_SVG}<span>Просмотров: ${paste.views}</span></span>
      </div>

      <div class="comments-box">
        <div class="comments-header">
          <span class="hint comments-title">Комментарии (${(paste.comments || []).length})</span>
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

  const deleteSingleBtn = document.getElementById("deleteSinglePasteBtn");
  if (deleteSingleBtn) {
    deleteSingleBtn.addEventListener("click", () => deletePasteById(paste.id, true));
  }

  document.getElementById("toggleCommentsBtn").addEventListener("click", () => {
    commentsCollapsed = !commentsCollapsed;
    renderAll();
  });

  document.getElementById("singleCommentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    touchCommentInteraction(6000);
    if (!supabaseClient) return;
    const curUser = getCurrentUser();
    if (!curUser) return openAuthModal(false);

    const input = e.target.querySelector("input");
    const text = input.value.trim();
    if (!text) return;

    const freshPaste = state.pastes.find((p) => p.id === paste.id);
    if (!freshPaste) return;

    const nextComments = [
      ...(Array.isArray(freshPaste.comments) ? freshPaste.comments : []),
      {
        id: "c_" + Date.now(),
        userId: curUser.id,
        authorNick: curUser.nick,
        authorAvatar: curUser.avatar,
        createdAt: new Date().toISOString(),
        text
      }
    ];

    const { error } = await supabaseClient
      .from("pastes")
      .update({ comments: nextComments })
      .eq("id", freshPaste.id);

    if (error) {
      alert("Ошибка отправки комментария: " + error.message);
      return;
    }

    input.value = "";
    await refreshFromSupabase();
    renderAll();
  });

  list.querySelectorAll(".delete-comment-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!supabaseClient) return;
      const curUser = getCurrentUser();
      if (!curUser) return;

      const commentId = btn.dataset.commentId;
      const freshPaste = state.pastes.find((p) => p.id === paste.id);
      if (!freshPaste) return;

      const nextComments = (freshPaste.comments || []).filter(
        (c) => !(c.id === commentId && c.userId === curUser.id)
      );

      const { error } = await supabaseClient
        .from("pastes")
        .update({ comments: nextComments })
        .eq("id", freshPaste.id);

      if (error) {
        alert("Ошибка удаления комментария: " + error.message);
        return;
      }

      await refreshFromSupabase();
      renderAll();
    });
  });
}

function renderAll() {
  renderHeader();
  renderChat(false);
  renderUsersSearch();
  renderFameList();
  syncFooterVisibility();
  if (openedPasteId) {
    renderSinglePastePage();
  } else if (openedUserId) {
    renderUserProfilePage();
  } else {
    document.title = "TROLLBIN";
    renderPastes();
  }
}

document.getElementById("searchInput").addEventListener("input", () => {
  if (!openedPasteId && !openedUserId) {
    renderPastes();
  }
});

document.getElementById("pastesContainer").addEventListener("click", (e) => {
  const deleteBtn = e.target.closest(".delete-paste-btn");
  if (deleteBtn) {
    e.stopPropagation();
    deletePasteById(deleteBtn.dataset.deletePasteId, false);
    return;
  }

  const userLink = e.target.closest(".user-trigger");
  if (userLink) {
    e.preventDefault();
    e.stopPropagation();
    openUserProfile(userLink.dataset.userId);
    return;
  }

  const pasteCard = e.target.closest(".paste-card[data-paste-id]");
  if (pasteCard) {
    openPasteInNewTab(pasteCard.dataset.pasteId);
  }
});

window.addEventListener("resize", () => {
  syncFooterVisibility();
  if (isCommentBusy()) {
    return;
  }
  const widthChanged = Math.abs(window.innerWidth - lastWindowWidth) > 20;
  lastWindowWidth = window.innerWidth;
  if (widthChanged && openedUserId && !openedPasteId) {
    renderUserProfilePage();
  }
});

window.addEventListener("popstate", () => {
  const params = new URLSearchParams(window.location.search);
  openedPasteId = params.get("paste");
  openedUserId = params.get("user");
  renderAll();
});

async function initApp() {
  syncFooterVisibility();
  if (!supabaseClient) {
    console.error("Supabase SDK не загрузился.");
    state.loaded = true;
    renderAll();
    return;
  }

  renderAll();
  await refreshFromSupabase();
  renderAll();
  subscribeRealtime();
}

initApp();
