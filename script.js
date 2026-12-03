const SUPABASE_URL = "https://hezvlveiotaxxljedkgn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_-Ozh_iqj07nBAoBYJoaeuA_PoRevKB4";
const SESSION_USER_KEY = "trollface_session_user_v1";
const VIEWED_PASTES_KEY = "trollface_viewed_pastes_v1";
const VIEWED_PROFILES_KEY = "trollface_viewed_profiles_v1";
const READ_MENTIONS_KEY = "trollface_read_mentions_v1";
const VIEW_COOLDOWN_MS = 24 * 60 * 60 * 1000;

const DISPLAY_TIME_ZONE = "Europe/Amsterdam";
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
    avatar: "remake_ruler__head__by_mrzenithlord_dfujayp-fullview.png",
    shortDesc: "Создатель архива TROLLFACE и главный архитектор движухи.",
    fullDesc:
      "d1agnoz — основатель проекта TROLLFACE.\n\nИзвестен в узких кругах Telegram и Discord как создатель минималистичных архивов и один из ключевых персонажей комьюнити.\n\nСтатус: Активен.",
    accentColor: "#ff3333"
  }
];

const supabaseClient =
  window.supabase && typeof window.supabase.createClient === "function"
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const ICON_LIKE_SVG = `
  <svg class="icon-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M7 10v12"></path>
    <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"></path>
  </svg>
`;

const ICON_DISLIKE_SVG = `
  <svg class="icon-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform: scale(1, -1); transform-origin: center;">
    <path d="M7 10v12"></path>
    <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"></path>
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

let state = {
  users: [],
  currentUserId: loadSessionUserId(),
  pastes: [],
  messages: [],
  famePersons: [...DEFAULT_FAME_PERSONS],
  loaded: false
};

let commentsCollapsed = false;
let profileCommentsCollapsed = false;
let draftBannerValue = BANNER_PRESETS[0].css;
let draftFameAvatarUrl = "";
let realtimeChannel = null;
let chatPollTimer = null;

let chatReplyTarget = null;
let chatDraftMediaUrl = "";
let openColorPickerPasteId = null;

const inflightMessageIds = new Set();
const recentlyDeletedIds = new Set();
const pendingViewLocks = new Set();

const urlParams = new URLSearchParams(window.location.search);
let openedPasteId = urlParams.get("paste");
let openedUserId = urlParams.get("user");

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

function getReadMentionIds() {
  try {
    const raw = localStorage.getItem(READ_MENTIONS_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function markMentionAsRead(msgId) {
  if (!msgId) return;
  const readSet = getReadMentionIds();
  if (readSet.has(msgId)) return;
  readSet.add(msgId);
  try {
    localStorage.setItem(READ_MENTIONS_KEY, JSON.stringify([...readSet]));
  } catch {
    // Игнорируем ошибки хранилища
  }
}

function isOwnerUser() {
  const user = getCurrentUser();
  if (!user) return false;
  return (user.nick || "").trim().toLowerCase() === OWNER_NICK.toLowerCase();
}

function validateNick(nick) {
  const trimmed = (nick || "").trim();
  if (trimmed.length < 4) {
    return "Никнейм должен содержать минимум 4 символа.";
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(trimmed)) {
    return "Никнейм можно писать только на английском (латинские буквы a-z, цифры, _, ., -).";
  }
  if (trimmed.toLowerCase() === "anonymous") {
    return "Этот никнейм зарезервирован.";
  }
  return null;
}

async function isNickTaken(nick, excludeUserId = null) {
  const normalized = nick.trim().toLowerCase();
  if (!normalized) return true;

  if (
    state.users.some(
      (u) => u.id !== excludeUserId && (u.nick || "").trim().toLowerCase() === normalized
    )
  ) {
    return true;
  }

  let query = supabaseClient.from("profiles").select("id").ilike("nick", nick.trim());
  if (excludeUserId) {
    query = query.neq("id", excludeUserId);
  }

  const { data, error } = await query.limit(1);
  if (error) {
    throw error;
  }
  return Array.isArray(data) && data.length > 0;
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
  const isPinned = Boolean(row.is_pinned);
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
    isPinned,
    pinOrder: isPinned && typeof row.pin_order === "number" ? row.pin_order : 0,
    accentColor: row.accent_color ? sanitizeHexColor(row.accent_color) : "",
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
    profileComments: Array.isArray(row.profile_comments)
      ? row.profile_comments
      : Array.isArray(row.comments)
        ? row.comments
        : []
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
  return [...list].sort((a, b) => {
    const diff = new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
    if (diff !== 0) return diff;
    return String(a.id || "").localeCompare(String(b.id || ""));
  });
}

function mergeMessagesSafely(serverRows) {
  const map = new Map();

  for (const m of state.messages) {
    if (recentlyDeletedIds.has(m.id)) continue;
    if (inflightMessageIds.has(m.id)) {
      map.set(m.id, m);
    }
  }

  for (const row of serverRows) {
    const normalized = normalizeMessageRow(row);
    if (recentlyDeletedIds.has(normalized.id)) continue;
    const prev = state.messages.find((item) => item.id === normalized.id);
    const keepLocalTime =
      prev &&
      Math.abs(new Date(prev.createdAt || 0).getTime() - new Date(normalized.createdAt || 0).getTime()) < 15000;
    map.set(normalized.id, {
      ...normalized,
      createdAt: keepLocalTime ? prev.createdAt : normalized.createdAt,
      _confirmed: true
    });
  }

  return sortMessagesByTime([...map.values()]).slice(-150);
}

function upsertSingleMessage(rowOrMsg, { fromServer = false } = {}) {
  const incoming = rowOrMsg.created_at !== undefined ? normalizeMessageRow(rowOrMsg) : rowOrMsg;
  if (!incoming || !incoming.id || recentlyDeletedIds.has(incoming.id)) return false;

  const existing = state.messages.find((m) => m.id === incoming.id);
  if (existing && existing._confirmed && !fromServer) {
    return false;
  }

  const keepLocalTime =
    existing &&
    fromServer &&
    Math.abs(new Date(existing.createdAt || 0).getTime() - new Date(incoming.createdAt || 0).getTime()) < 15000;

  const nextMap = new Map(state.messages.map((m) => [m.id, m]));
  nextMap.set(incoming.id, {
    ...incoming,
    createdAt: keepLocalTime ? existing.createdAt : incoming.createdAt,
    _confirmed: fromServer || existing?._confirmed || false
  });
  state.messages = sortMessagesByTime([...nextMap.values()]).slice(-150);
  return true;
}

function isChatSectionActive() {
  const chatSection = document.getElementById("sec-chat");
  return Boolean(chatSection && chatSection.classList.contains("active"));
}

function isChatNearBottom() {
  const box = document.getElementById("chatMessages");
  if (!box) return true;
  return box.scrollHeight - box.scrollTop - box.clientHeight < 140;
}

function isMobileViewport() {
  return window.innerWidth <= 768 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

function syncFooterVisibility() {
  const pageFooter = document.querySelector("footer, .footer");
  if (!pageFooter) return;

  if (isChatSectionActive() || isMobileViewport()) {
    pageFooter.style.setProperty("display", "none", "important");
  } else {
    pageFooter.style.removeProperty("display");
  }
}

async function fetchMessagesOnly() {
  if (!supabaseClient) return;
  const { data, error } = await supabaseClient
    .from("messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(150);

  if (error || !Array.isArray(data)) return;

  const prevSig = state.messages.map((m) => `${m.id}:${m.text}`).join("|");
  const nextMerged = mergeMessagesSafely(data);
  const nextSig = nextMerged.map((m) => `${m.id}:${m.text}`).join("|");

  state.messages = nextMerged;
  if (prevSig !== nextSig && isChatSectionActive()) {
    renderChat(isChatNearBottom());
  }
}

async function refreshFromSupabase() {
  if (!supabaseClient) {
    state.loaded = true;
    return;
  }

  const [usersRes, pastesRes, messagesRes, fameRes] = await Promise.all([
    supabaseClient.from("profiles").select("*"),
    supabaseClient.from("pastes").select("*").order("created_at", { ascending: false }),
    supabaseClient
      .from("messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(150),
    supabaseClient.from("fame_persons").select("*").order("created_at", { ascending: true })
  ]);

  if (!usersRes.error && Array.isArray(usersRes.data)) {
    state.users = usersRes.data.map(normalizeUserRow);
  }

  if (!pastesRes.error && Array.isArray(pastesRes.data)) {
    state.pastes = pastesRes.data.map(normalizePasteRow);
  }

  if (!messagesRes.error && Array.isArray(messagesRes.data)) {
    state.messages = mergeMessagesSafely(messagesRes.data);
  }

  if (!fameRes.error && Array.isArray(fameRes.data)) {
    state.famePersons =
      fameRes.data.length > 0 ? fameRes.data.map(normalizeFameRow) : [...DEFAULT_FAME_PERSONS];
  }

  if (!usersRes.error && Array.isArray(usersRes.data) && state.currentUserId) {
    const exists = state.users.some((u) => u.id === state.currentUserId);
    if (!exists) {
      state.currentUserId = null;
      saveSessionUserId(null);
    }
  }

  state.loaded = true;
}

function subscribeRealtime() {
  if (!supabaseClient || realtimeChannel) return;

  realtimeChannel = supabaseClient
    .channel("trollface-live-sync")
    .on("postgres_changes", { event: "*", schema: "public", table: "pastes" }, async () => {
      await refreshFromSupabase();
      if (!openedPasteId) {
        await renderAll();
      }
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, async () => {
      await refreshFromSupabase();
      if (!openedUserId) {
        await renderAll();
      }
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, async (payload) => {
      const wasNearBottom = isChatNearBottom();

      if (payload.eventType === "INSERT" && payload.new) {
        inflightMessageIds.delete(payload.new.id);
        const changed = upsertSingleMessage(payload.new, { fromServer: true });
        if (changed && isChatSectionActive()) {
          const user = getCurrentUser();
          const isMine = Boolean(user && payload.new.user_id === user.id);
          renderChat(wasNearBottom || isMine);
        }
      } else if (payload.eventType === "DELETE" && payload.old) {
        recentlyDeletedIds.add(payload.old.id);
        state.messages = state.messages.filter((m) => m.id !== payload.old.id);
        if (isChatSectionActive()) {
          renderChat(false);
        }
      } else if (payload.eventType === "UPDATE" && payload.new) {
        upsertSingleMessage(payload.new, { fromServer: true });
        if (isChatSectionActive()) {
          renderChat(false);
        }
      } else {
        await fetchMessagesOnly();
      }
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "fame_persons" }, async () => {
      await refreshFromSupabase();
      renderFameList();
    })
    .subscribe();

  if (!chatPollTimer) {
    chatPollTimer = setInterval(() => {
      if (document.visibilityState === "visible" && isChatSectionActive()) {
        fetchMessagesOnly();
      }
    }, 5000);
  }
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

function linkifyText(rawText) {
  const escaped = escapeHtml(rawText);
  return escaped.replace(
    /(https?:\/\/[^\s<>"']+)/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer" class="paste-link" style="color: #ff4d4d; text-decoration: underline; word-break: break-all;">$1</a>'
  );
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
    minute: "2-digit",
    timeZone: DISPLAY_TIME_ZONE
  });
}

function formatTimeOnly(isoStr) {
  if (!isoStr) return "";
  const date = new Date(isoStr);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: DISPLAY_TIME_ZONE
  });
}

function avatarHtml(src, nick, extraClass = "") {
  const safeNick = escapeHtml(nick || "?");
  if (src && isSafeUrl(src)) {
    return `<img src="${escapeHtml(src)}" alt="${safeNick}" loading="lazy" class="avatar ${extraClass}" />`;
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

async function openUserProfile(userId) {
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
  await renderAll();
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

// ===== FAME LIST =====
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
          ? `<img src="${escapeHtml(person.avatar)}" alt="${safeNick}" loading="lazy" class="fame-avatar" />`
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
    <p class="fame-modal-fulltext">${linkifyText(person.fullDesc || person.shortDesc)}</p>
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
    draftFameAvatarUrl = await compressImageToDataUrl(file, 260, 0.78);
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
    alert("Ошибка сохранения карточки: " + error.message);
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
  btn.addEventListener("click", async () => {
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
      await fetchMessagesOnly();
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

// Авторизация и профиль (только по нику и паролю)
const authModal = document.getElementById("authModal");
const profileModal = document.getElementById("profileModal");
let isRegisterMode = false;

function openAuthModal(register = false) {
  isRegisterMode = register;
  document.getElementById("authModalTitle").textContent = isRegisterMode ? "Регистрация" : "Вход";
  document.getElementById("authSubmitBtn").textContent = isRegisterMode ? "Создать аккаунт" : "Войти";
  const nickField = document.getElementById("nickField");
  if (nickField) nickField.style.display = "block";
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

  const submitBtn = document.getElementById("authSubmitBtn");
  const nick = document.getElementById("authNick").value.trim();
  const password = document.getElementById("authPassword").value;

  if (!nick) {
    alert("Введи никнейм.");
    return;
  }

  if (password.length < 8) {
    alert("Пароль должен быть не менее 8 символов.");
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = isRegisterMode ? "Создание..." : "Вход...";
  }

  try {
    if (isRegisterMode) {
      const nickError = validateNick(nick);
      if (nickError) {
        alert(nickError);
        return;
      }

      if (await isNickTaken(nick)) {
        alert("Этот никнейм уже занят. Выбери другой.");
        return;
      }

      const newRow = {
        id: "u_" + Date.now(),
        email: "",
        password,
        nick,
        avatar: "",
        banner: BANNER_PRESETS[0].css,
        views: 0,
        likes: [],
        dislikes: [],
        profile_comments: []
      };

      const { error: insertErr } = await supabaseClient.from("profiles").insert(newRow);
      if (insertErr) {
        alert("Ошибка регистрации: " + insertErr.message);
        return;
      }

      state.users.push(normalizeUserRow(newRow));
      state.currentUserId = newRow.id;
      saveSessionUserId(newRow.id);
      e.target.reset();
      authModal.classList.remove("open");
      await renderAll();
    } else {
      const nickLower = nick.toLowerCase();
      let matchedUser = state.users.find(
        (u) => (u.nick || "").trim().toLowerCase() === nickLower && u.password === password
      );

      if (!matchedUser) {
        const { data: userRow, error: loginErr } = await supabaseClient
          .from("profiles")
          .select("*")
          .ilike("nick", nick)
          .eq("password", password)
          .maybeSingle();

        if (loginErr) {
          alert("Ошибка входа: " + loginErr.message);
          return;
        }
        if (!userRow) {
          alert("Неверный никнейм или пароль.");
          return;
        }
        matchedUser = normalizeUserRow(userRow);
        const idx = state.users.findIndex((u) => u.id === matchedUser.id);
        if (idx >= 0) state.users[idx] = matchedUser;
        else state.users.push(matchedUser);
      }

      state.currentUserId = matchedUser.id;
      saveSessionUserId(matchedUser.id);
      e.target.reset();
      authModal.classList.remove("open");
      await renderAll();
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = isRegisterMode ? "Создать аккаунт" : "Войти";
    }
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

function compressImageToDataUrl(file, maxWidth = 800, quality = 0.75) {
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
    draftBannerValue = await compressImageToDataUrl(file, 900, 0.76);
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

  const nextNick = newNick || user.nick;

  const nickError = validateNick(nextNick);
  if (nickError) {
    alert(nickError);
    return;
  }

  if (nextNick.toLowerCase() !== (user.nick || "").trim().toLowerCase()) {
    try {
      if (await isNickTaken(nextNick, user.id)) {
        alert("Этот никнейм уже занят другим пользователем.");
        return;
      }
    } catch (checkNickErr) {
      alert("Ошибка проверки никнейма: " + checkNickErr.message);
      return;
    }
  }

  if (newPass && newPass.length < 8) {
    alert("Новый пароль должен содержать минимум 8 символов.");
    return;
  }

  if (bannerUrlInput && !isSafeUrl(bannerUrlInput)) {
    alert("Ссылка на баннер должна начинаться с http:// или https://");
    return;
  }

  const nextPass = newPass || user.password;
  const nextAvatar = avatarFile ? await compressImageToDataUrl(avatarFile, 160, 0.78) : user.avatar;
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

  await Promise.all([
    supabaseClient
      .from("pastes")
      .update({ author_nick: nextNick, author_avatar: nextAvatar })
      .eq("user_id", user.id),
    supabaseClient
      .from("messages")
      .update({ author_nick: nextNick, author_avatar: nextAvatar })
      .eq("user_id", user.id)
  ]);

  profileModal.classList.remove("open");
  await refreshFromSupabase();
  await renderAll();
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  state.currentUserId = null;
  saveSessionUserId(null);
  profileModal.classList.remove("open");
  await renderAll();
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
    title,
    img,
    content,
    views: 0,
    is_pinned: false,
    pin_order: 0,
    accent_color: "",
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
  await renderAll();
});

async function deletePasteById(pasteId, redirectHome = false) {
  if (!supabaseClient || !pasteId) return;
  const user = getCurrentUser();
  if (!user) {
    openAuthModal(false);
    return;
  }

  const paste = state.pastes.find((p) => p.id === pasteId);
  const isOwner = isOwnerUser();
  if (!paste || (paste.userId !== user.id && !isOwner)) {
    alert("Удалять пасту может только её автор или владелец.");
    return;
  }

  const deleteQuery = isOwner
    ? supabaseClient.from("pastes").delete().eq("id", pasteId)
    : supabaseClient.from("pastes").delete().eq("id", pasteId).eq("user_id", user.id);

  const { error } = await deleteQuery;
  if (error) {
    alert("Ошибка удаления пасты: " + error.message);
    return;
  }

  if (redirectHome) {
    window.location.href = "index.html";
    return;
  }

  state.pastes = state.pastes.filter((p) => p.id !== pasteId);
  await renderAll();
}

// ===== УЧЁТ ПРОСМОТРОВ С КУЛДАУНОМ 24 ЧАСА =====
function getViewerIdentityKey() {
  const user = getCurrentUser();
  if (user?.id) return `user_${user.id}`;
  return "guest";
}

function readViewTimestampsMap(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed;
    }
    return {};
  } catch {
    return {};
  }
}

function writeViewTimestampsMap(storageKey, map) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    // Игнорируем ошибки хранилища
  }
}

function getViewCooldownState(storageKey, viewerKey, targetId, now = Date.now()) {
  if (!targetId) return { allowed: false, entryKey: "", now };
  const map = readViewTimestampsMap(storageKey);
  const entryKey = `${viewerKey}::${targetId}`;
  const lastViewedAt = Number(map[entryKey] || 0);

  if (lastViewedAt > 0 && now - lastViewedAt < VIEW_COOLDOWN_MS) {
    return { allowed: false, entryKey, now };
  }

  return { allowed: true, entryKey, now };
}

function commitViewCooldownTimestamp(storageKey, entryKey, timestamp) {
  const map = readViewTimestampsMap(storageKey);
  map[entryKey] = timestamp;
  writeViewTimestampsMap(storageKey, map);
}

async function registerPasteView(pasteId) {
  if (!supabaseClient || !pasteId) return;
  const paste = state.pastes.find((p) => p.id === pasteId);
  if (!paste) return;

  const viewerKey = getViewerIdentityKey();
  const check = getViewCooldownState(VIEWED_PASTES_KEY, viewerKey, pasteId);
  if (!check.allowed) return;

  const lockKey = `paste:${check.entryKey}`;
  if (pendingViewLocks.has(lockKey)) return;
  pendingViewLocks.add(lockKey);

  try {
    const nextViews = (typeof paste.views === "number" ? paste.views : 0) + 1;
    const { error } = await supabaseClient.from("pastes").update({ views: nextViews }).eq("id", pasteId);
    if (!error) {
      paste.views = nextViews;
      commitViewCooldownTimestamp(VIEWED_PASTES_KEY, check.entryKey, check.now);
    }
  } finally {
    pendingViewLocks.delete(lockKey);
  }
}

async function registerProfileView(userId) {
  if (!supabaseClient || !userId) return;
  const targetUser = state.users.find((u) => u.id === userId);
  if (!targetUser) return;

  const currentUser = getCurrentUser();
  if (currentUser && String(currentUser.id) === String(userId)) {
    return;
  }

  const viewerKey = getViewerIdentityKey();
  const check = getViewCooldownState(VIEWED_PROFILES_KEY, viewerKey, userId);
  if (!check.allowed) return;

  const lockKey = `profile:${check.entryKey}`;
  if (pendingViewLocks.has(lockKey)) return;
  pendingViewLocks.add(lockKey);

  try {
    const nextViews = (typeof targetUser.views === "number" ? targetUser.views : 0) + 1;
    const { error } = await supabaseClient.from("profiles").update({ views: nextViews }).eq("id", userId);
    if (!error) {
      targetUser.views = nextViews;
      commitViewCooldownTimestamp(VIEWED_PROFILES_KEY, check.entryKey, check.now);
    }
  } finally {
    pendingViewLocks.delete(lockKey);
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

  const filtered = state.users.filter(
    (u) =>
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

document.getElementById("usersContainer")?.addEventListener("click", async (e) => {
  const trigger = e.target.closest("[data-open-user]");
  if (trigger) {
    await openUserProfile(trigger.dataset.openUser);
  }
});

// ===== ГЛОБАЛЬНЫЙ ЧАТ (TELEGRAM STYLE) =====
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
    const readIds = getReadMentionIds();
    const unreadMentions = user
      ? state.messages.filter((m) => isMessageForCurrentUser(m, user) && !readIds.has(m.id))
      : [];

    if (unreadMentions.length > 0) {
      mentionBtn.style.display = "flex";
      mentionBtn.innerHTML = `<span>@</span><span>${unreadMentions.length}</span>`;
      mentionBtn.title = `Непрочитанных упоминаний: ${unreadMentions.length}`;
    } else {
      mentionBtn.style.display = "none";
      mentionBtn.innerHTML = "@";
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

  const user = getCurrentUser();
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

  const prevScrollTop = box.scrollTop;
  const prevScrollHeight = box.scrollHeight;
  const hadMessages = Boolean(box.querySelector(".tg-msg-row"));

  const filterQuery = (document.getElementById("chatSearchInput")?.value || "").trim().toLowerCase();
  const sortedMessages = sortMessagesByTime(state.messages);
  const visibleMessages = filterQuery
    ? sortedMessages.filter(
        (m) =>
          m.text.toLowerCase().includes(filterQuery) ||
          m.authorNick.toLowerCase().includes(filterQuery)
      )
    : sortedMessages;

  if (visibleMessages.length === 0) {
    box.innerHTML = `<div class="hint" style="text-align:center; padding: 20px;">Сообщений пока нет. Напиши первым!</div>`;
    updateChatFloatingButtons();
    return;
  }

  const readIds = getReadMentionIds();

  box.innerHTML = visibleMessages
    .map((m) => {
      const author = getUserById(m.userId, m.authorNick, m.authorAvatar);
      const isOwn = Boolean(user && user.id === m.userId);
      const canDelete = isOwn;
      const isMentioned = isMessageForCurrentUser(m, user) && !readIds.has(m.id);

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
          ? `<img src="${escapeHtml(m.mediaUrl)}" alt="Медиа" loading="lazy" class="tg-msg-media" />`
          : "";

      return `
        <div class="tg-msg-row ${isOwn ? "own" : ""}" id="chat-msg-${escapeHtml(m.id)}" data-msg-id="${escapeHtml(m.id)}">
          <a href="index.html?user=${encodeURIComponent(author.id)}" class="tg-msg-avatar user-trigger" data-user-id="${escapeHtml(author.id)}">
            ${avatarHtml(author.avatar, author.nick, "avatar-sm")}
          </a>
          <div class="tg-bubble ${isMentioned ? "mentioned" : ""}">
            <div class="tg-bubble-top">
              <span class="tg-author-name" data-mention-insert="${escapeHtml(author.nick)}">${escapeHtml(author.nick)}</span>
              <div class="tg-msg-actions">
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
  } else if (hadMessages) {
    const heightDelta = prevScrollHeight - box.scrollHeight;
    box.scrollTop = Math.max(0, prevScrollTop - heightDelta);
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
    const compressed = await compressImageToDataUrl(file, 720, 0.74);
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

  const nowIso = new Date().toISOString();
  const payload = {
    id: "m_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    user_id: user.id,
    author_nick: user.nick,
    author_avatar: user.avatar,
    text,
    media_url: chatDraftMediaUrl || "",
    reply_to: chatReplyTarget
  };

  inflightMessageIds.add(payload.id);
  recentlyDeletedIds.delete(payload.id);

  upsertSingleMessage({ ...payload, created_at: nowIso }, { fromServer: false });

  input.value = "";
  const popup = document.getElementById("mentionPopup");
  if (popup) popup.style.display = "none";
  clearChatReply();
  clearChatDraftMedia();
  renderChat(true);

  const { data: insertedRow, error } = await supabaseClient
    .from("messages")
    .insert(payload)
    .select("*")
    .single();

  inflightMessageIds.delete(payload.id);

  if (error) {
    state.messages = state.messages.filter((m) => m.id !== payload.id);
    renderChat(false);
    alert("Ошибка отправки сообщения: " + error.message);
    return;
  }

  if (insertedRow) {
    upsertSingleMessage(insertedRow, { fromServer: true });
    const currentItem = state.messages.find((m) => m.id === insertedRow.id);
    if (currentItem) currentItem._confirmed = true;
  }
});

document.getElementById("chatMessages")?.addEventListener("click", async (e) => {
  const msgRow = e.target.closest(".tg-msg-row[data-msg-id]");
  if (msgRow) {
    markMentionAsRead(msgRow.dataset.msgId);
    updateChatFloatingButtons();
  }

  const userLink = e.target.closest(".user-trigger");
  if (userLink) {
    e.preventDefault();
    await openUserProfile(userLink.dataset.userId);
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
      await openUserProfile(foundUser.id);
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

    recentlyDeletedIds.add(msgId);
    inflightMessageIds.delete(msgId);
    state.messages = state.messages.filter((m) => m.id !== msgId);
    renderChat(false);

    const { error } = await supabaseClient
      .from("messages")
      .delete()
      .eq("id", msgId)
      .eq("user_id", user.id);

    if (error) {
      recentlyDeletedIds.delete(msgId);
      alert("Ошибка удаления сообщения: " + error.message);
      await fetchMessagesOnly();
    }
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
  const readIds = getReadMentionIds();
  const unreadMentions = sortMessagesByTime(state.messages).filter(
    (m) => isMessageForCurrentUser(m, user) && !readIds.has(m.id)
  );
  if (unreadMentions.length === 0) {
    updateChatFloatingButtons();
    return;
  }

  const targetMsg = unreadMentions[0];
  markMentionAsRead(targetMsg.id);

  const targetEl = document.getElementById("chat-msg-" + targetMsg.id);
  if (targetEl) {
    targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
    const bubble = targetEl.querySelector(".tg-bubble");
    if (bubble) bubble.classList.remove("mentioned");
  }

  updateChatFloatingButtons();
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

function matchesPasteSearch(paste, query, contentOnly) {
  if (!query) return true;
  const terms = query.split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;

  if (contentOnly) {
    const contentLower = (paste.content || "").toLowerCase();
    return terms.every((term) => contentLower.includes(term));
  }

  const titleLower = (paste.title || "").toLowerCase();
  return terms.every((term) => titleLower.includes(term));
}

function getSortedPinnedPastes() {
  return state.pastes
    .filter((p) => p.isPinned)
    .sort((a, b) => {
      const orderDiff = (a.pinOrder || 0) - (b.pinOrder || 0);
      if (orderDiff !== 0) return orderDiff;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
}

// ===== РУЧНОЕ ЗАКРЕПЛЕНИЕ, ПОРЯДОК И СМЕНА ЦВЕТА ПАСТ (ТОЛЬКО ДЛЯ ОВНЕРА) =====
async function togglePinPaste(pasteId) {
  if (!supabaseClient || !isOwnerUser()) return;
  const paste = state.pastes.find((p) => p.id === pasteId);
  if (!paste) return;

  const nextPinned = !paste.isPinned;
  let nextOrder = 0;

  if (nextPinned) {
    const pinnedList = getSortedPinnedPastes();
    const maxOrder = pinnedList.reduce((max, item) => Math.max(max, item.pinOrder || 0), 0);
    nextOrder = maxOrder + 1;
  }

  const { error } = await supabaseClient
    .from("pastes")
    .update({ is_pinned: nextPinned, pin_order: nextOrder })
    .eq("id", pasteId);

  if (error) {
    alert("Ошибка закрепления пасты: " + error.message);
    return;
  }

  paste.isPinned = nextPinned;
  paste.pinOrder = nextOrder;
  renderPastes();
}

async function movePinnedPaste(pasteId, direction) {
  console.log("[PIN MOVE] start:", { pasteId, direction, isOwner: isOwnerUser() });
  if (!supabaseClient || !isOwnerUser()) {
    alert("Нет подключения к Supabase или ты не залогинен как d1agnoz.");
    return;
  }

  const pinnedList = getSortedPinnedPastes();
  const idx = pinnedList.findIndex((p) => p.id === pasteId);
  if (idx === -1) {
    alert("Паста не найдена в списке закреплённых.");
    return;
  }

  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= pinnedList.length) return;

  const normalized = pinnedList.map((item, i) => ({
    paste: item,
    order: i + 1
  }));

  const tempOrder = normalized[idx].order;
  normalized[idx].order = normalized[targetIdx].order;
  normalized[targetIdx].order = tempOrder;

  for (const { paste, order } of normalized) {
    const { data, error } = await supabaseClient
      .from("pastes")
      .update({ pin_order: order })
      .eq("id", paste.id)
      .select("id, pin_order");

    console.log("[PIN MOVE] db result:", paste.title, { data, error });

    if (error) {
      alert("Ошибка базы при смене порядка: " + error.message);
      return;
    }
    if (!data || data.length === 0) {
      alert("Supabase заблокировал обновление строки (RLS). Выполни политику UPDATE в SQL Editor.");
      return;
    }
    paste.pinOrder = order;
  }

  renderPastes();
}

async function setPasteAccentColor(pasteId, hexColor) {
  if (!supabaseClient || !isOwnerUser()) return;
  const paste = state.pastes.find((p) => p.id === pasteId);
  if (!paste) return;

  const nextColor = hexColor ? sanitizeHexColor(hexColor) : "";
  const { error } = await supabaseClient
    .from("pastes")
    .update({ accent_color: nextColor })
    .eq("id", pasteId);

  if (error) {
    alert("Ошибка смены цвета пасты: " + error.message);
    return;
  }

  paste.accentColor = nextColor;
  renderPastes();
}

// Рендер списка паст
function renderPastes() {
  document.getElementById("homeHeroBlock").style.display = "block";
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const contentOnly = Boolean(document.getElementById("contentSearchToggle")?.checked);
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.placeholder = contentOnly
      ? "Поиск слов в тексте пасты (например: имя фамилия)..."
      : "Поиск по названию пасты...";
  }

  const user = getCurrentUser();
  const isOwner = isOwnerUser();
  const list = document.getElementById("pastesContainer");

  if (!state.loaded) {
    document.getElementById("pasteCounter").textContent = "Загрузка базы...";
    list.innerHTML = `<div class="card hint">Загрузка паст из базы данных...</div>`;
    return;
  }

  const filtered = state.pastes
    .filter((p) => matchesPasteSearch(p, query, contentOnly))
    .sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (a.isPinned && b.isPinned) {
        const orderDiff = (a.pinOrder || 0) - (b.pinOrder || 0);
        if (orderDiff !== 0) return orderDiff;
      }
      const viewsDiff = (b.views || 0) - (a.views || 0);
      if (viewsDiff !== 0) return viewsDiff;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });

  const pinnedFiltered = filtered.filter((p) => p.isPinned);

  document.getElementById("pasteCounter").textContent = `Паст: ${filtered.length} (всего: ${state.pastes.length})`;

  list.innerHTML = filtered.map((p) => {
    const canDelete = Boolean(user && (user.id === p.userId || isOwner));
    const anon = isAnonymousPaste(p);
    const authorProfile = getUserById(p.userId, p.authorNick, p.authorAvatar);
    const authorBlock = anon
      ? anonymousAuthorHtml("avatar-sm")
      : userLinkHtml(authorProfile.id, authorProfile.nick, authorProfile.avatar, "avatar-sm");
    const commentsCount = Array.isArray(p.comments) ? p.comments.length : 0;

    const hasAccent = Boolean(p.accentColor);
    const accentAttr = hasAccent ? `style="--paste-accent: ${escapeHtml(p.accentColor)};"` : "";
    const pinBadgeHtml = p.isPinned ? `<span class="paste-pin-badge">📌 PINNED</span>` : "";

    let pinOrderButtonsHtml = "";
    if (isOwner && p.isPinned) {
      const pinIdx = pinnedFiltered.findIndex((item) => item.id === p.id);
      const canMoveUp = pinIdx > 0;
      const canMoveDown = pinIdx !== -1 && pinIdx < pinnedFiltered.length - 1;
      pinOrderButtonsHtml = `
        <button type="button" class="move-pin-btn" data-move-pin-id="${escapeHtml(p.id)}" data-pin-dir="up" ${canMoveUp ? "" : "disabled"} title="Выше в закрепах">↑</button>
        <button type="button" class="move-pin-btn" data-move-pin-id="${escapeHtml(p.id)}" data-pin-dir="down" ${canMoveDown ? "" : "disabled"} title="Ниже в закрепах">↓</button>
      `;
    }

    const ownerControlsHtml = isOwner
      ? `
        ${pinOrderButtonsHtml}
        <button type="button" class="pin-paste-btn ${p.isPinned ? "active" : ""}" data-pin-paste-id="${escapeHtml(p.id)}" title="${p.isPinned ? "Открепить" : "Закрепить вверху"}">📌</button>
        <button type="button" class="color-paste-btn" data-color-toggle-id="${escapeHtml(p.id)}" title="Выбрать переливающийся цвет">🎨</button>
      `
      : "";

    const colorPopoverHtml =
      isOwner && openColorPickerPasteId === p.id
        ? `
          <div class="paste-color-popover" data-color-panel="1">
            ${FAME_COLOR_PRESETS.map(
              (preset) => `
                <button
                  type="button"
                  class="paste-color-dot ${p.accentColor.toLowerCase() === preset.hex.toLowerCase() ? "selected" : ""}"
                  data-set-paste-color="${escapeHtml(p.id)}"
                  data-color-hex="${preset.hex}"
                  style="background: ${preset.hex};"
                  title="${escapeHtml(preset.label)}"
                ></button>
              `
            ).join("")}
            <input type="color" class="custom-paste-color-input" data-custom-color-paste-id="${escapeHtml(p.id)}" value="${escapeHtml(p.accentColor || "#ff3333")}" title="Свой цвет" style="width: 28px; height: 22px; padding: 0; cursor: pointer;" />
            <button type="button" data-set-paste-color="${escapeHtml(p.id)}" data-color-hex="" style="padding: 2px 8px; font-size: 11px;">Сброс</button>
          </div>
        `
        : "";

    return `
      <article class="card paste-card ${hasAccent ? "has-accent" : ""}" data-paste-id="${escapeHtml(p.id)}" ${accentAttr}>
        <div class="card-top">
          <div class="card-author">
            ${pinBadgeHtml}
            ${authorBlock}
            <span class="hint">• ${escapeHtml(formatDate(p.createdAt))}</span>
          </div>
          <div class="paste-owner-controls">
            <span class="hint views-stat" style="display: inline-flex; align-items: center; gap: 4px;" title="Комментарии">${ICON_COMMENT_SVG}<span>${commentsCount}</span></span>
            <span class="hint views-stat" style="display: inline-flex; align-items: center; gap: 4px;" title="Просмотры">${ICON_EYE_SVG}<span>${p.views || 0}</span></span>
            ${ownerControlsHtml}
            ${canDelete ? `<button type="button" class="delete-paste-btn" data-delete-paste-id="${escapeHtml(p.id)}">Удалить</button>` : ""}
          </div>
        </div>
        <h3 class="card-title">${escapeHtml(p.title)}</h3>
        ${colorPopoverHtml}
      </article>
    `;
  }).join("") || `<div class="card hint">Паст пока нет.</div>`;
}

// Рендер профиля пользователя (?user=ID)
async function renderUserProfilePage() {
  document.getElementById("homeHeroBlock").style.display = "none";
  const list = document.getElementById("pastesContainer");

  if (!state.loaded) {
    list.innerHTML = `<div class="card hint">Загрузка профиля...</div>`;
    return;
  }

  const currentUser = getCurrentUser();
  const isOwner = isOwnerUser();
  const targetUser = state.users.find((u) => u.id === openedUserId);

  if (!targetUser) {
    document.title = "Профиль не найден // TROLLFACE";
    list.innerHTML = `
      <div class="single-topbar">
        <a href="index.html"><button type="button">← На главную</button></a>
      </div>
      <div class="card hint">Пользователь с таким ID не найден.</div>
    `;
    return;
  }

  await registerProfileView(targetUser.id);
  document.title = `${targetUser.nick} // Профиль TROLLFACE`;
  const userPastes = state.pastes.filter((p) => p.userId === targetUser.id && !isAnonymousPaste(p));
  const profileViews = typeof targetUser.views === "number" ? targetUser.views : 0;
  const profileLikes = Array.isArray(targetUser.likes) ? targetUser.likes.length : 0;
  const profileDislikes = Array.isArray(targetUser.dislikes) ? targetUser.dislikes.length : 0;
  const profileComments = Array.isArray(targetUser.profileComments) ? targetUser.profileComments : [];

  const userLikedProfile = Boolean(currentUser && targetUser.likes.includes(currentUser.id));
  const userDislikedProfile = Boolean(currentUser && targetUser.dislikes.includes(currentUser.id));
  const isOwnProfile = Boolean(currentUser && currentUser.id === targetUser.id);

  const profileCommentsHtml = profileComments.map((c) => {
    const canDeleteComment = Boolean(currentUser && c.userId && currentUser.id === c.userId);
    const anonComment = isAnonymousComment(c);
    const commentAuthor = getUserById(c.userId, c.authorNick, c.authorAvatar);
    const commentAuthorHtml = anonComment
      ? anonymousAuthorHtml("avatar-sm")
      : userLinkHtml(commentAuthor.id, commentAuthor.nick, commentAuthor.avatar, "avatar-sm");

    return `
      <div class="comment" data-comment-id="${escapeHtml(c.id)}">
        <div class="row-between" style="margin-bottom: 4px;">
          <div class="comment-head" style="margin-bottom: 0;">
            ${commentAuthorHtml}
            <span class="hint">• ${escapeHtml(formatDate(c.createdAt))}</span>
          </div>
          ${canDeleteComment ? `<button type="button" class="delete-profile-comment-btn" data-comment-id="${escapeHtml(c.id)}">Удалить</button>` : ""}
        </div>
        <div>${linkifyText(c.text)}</div>
      </div>
    `;
  }).join("");

  const userPastesHtml = userPastes.map((p) => {
    const commentsCount = Array.isArray(p.comments) ? p.comments.length : 0;
    const canDeletePaste = Boolean(currentUser && (currentUser.id === p.userId || isOwner));
    return `
      <article class="card paste-card" data-paste-id="${escapeHtml(p.id)}">
        <div class="card-top">
          <span class="hint">${escapeHtml(formatDate(p.createdAt))}</span>
          <div style="display: flex; align-items: center; gap: 10px;">
            <span class="hint views-stat" style="display: inline-flex; align-items: center; gap: 4px;" title="Комментарии">${ICON_COMMENT_SVG}<span>${commentsCount}</span></span>
            ${canDeletePaste ? `<button type="button" class="delete-paste-btn" data-delete-paste-id="${escapeHtml(p.id)}">Удалить</button>` : ""}
          </div>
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

    <div class="profile-layout">
      <div class="profile-main-col">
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

        <h3>Пасты пользователя (${userPastes.length})</h3>
        ${userPastesHtml}
      </div>

      <article class="card profile-comments-panel">
        <div class="comments-box" style="border-top: none; padding-top: 0; margin-top: 0;">
          <div class="comments-header">
            <span class="hint comments-title">Комментарии профиля (${profileComments.length})</span>
            <button type="button" id="toggleProfileCommentsBtn">${profileCommentsCollapsed ? "Развернуть" : "Свернуть"}</button>
          </div>
          <div id="profileCommentsBody" style="display: ${profileCommentsCollapsed ? "none" : "block"};">
            <div id="profileCommentsList">${profileCommentsHtml}</div>
            <form id="profileCommentForm" class="comment-form" style="flex-direction: column;">
              <div style="display: flex; gap: 8px; width: 100%;">
                <input type="text" required placeholder="${currentUser ? "Написать комментарий в профиле..." : "Войдите, чтобы комментировать"}" ${currentUser ? "" : "disabled"} />
                <button type="submit" ${currentUser ? "" : "disabled"}>Отправить</button>
              </div>
              <label class="anon-toggle-row" style="margin-top: 4px;">
                <input type="checkbox" id="profileCommentAnonymous" class="anon-checkbox" ${currentUser ? "" : "disabled"} />
                <span class="anon-toggle-text hint">Оставить анонимно</span>
              </label>
            </form>
          </div>
        </div>
      </article>
    </div>
  `;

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
      await renderAll();
    }
  });

  document.getElementById("dislikeProfileBtn").addEventListener("click", async () => {
    if (!supabaseClient) return;
    const curUser = getCurrentUser();
    if (!curUser) return openAuthModal(false);
    const freshTarget = state.users.find((u) => u.id === targetUser.id);
    if (!freshTarget) return;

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
      await renderAll();
    }
  });

  document.getElementById("toggleProfileCommentsBtn").addEventListener("click", async () => {
    profileCommentsCollapsed = !profileCommentsCollapsed;
    await renderAll();
  });

  document.getElementById("profileCommentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!supabaseClient) return;
    const curUser = getCurrentUser();
    if (!curUser) return openAuthModal(false);

    const input = e.target.querySelector('input[type="text"]');
    const isAnon = Boolean(document.getElementById("profileCommentAnonymous")?.checked);
    const text = input.value.trim();
    if (!text) return;

    const freshTarget = state.users.find((u) => u.id === targetUser.id);
    if (!freshTarget) return;

    const nextComments = [
      ...(Array.isArray(freshTarget.profileComments) ? freshTarget.profileComments : []),
      {
        id: "pc_" + Date.now(),
        userId: curUser.id,
        isAnonymous: isAnon,
        authorNick: isAnon ? "Anonymous" : curUser.nick,
        authorAvatar: isAnon ? "" : curUser.avatar,
        createdAt: new Date().toISOString(),
        text
      }
    ];

    const { error } = await supabaseClient
      .from("profiles")
      .update({ profile_comments: nextComments })
      .eq("id", freshTarget.id);

    if (error) {
      alert("Ошибка отправки комментария профиля: " + error.message);
      return;
    }

    freshTarget.profileComments = nextComments;
    input.value = "";
    await renderAll();
  });

  list.querySelectorAll(".delete-profile-comment-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!supabaseClient) return;
      const curUser = getCurrentUser();
      if (!curUser) return;

      const commentId = btn.dataset.commentId;
      const freshTarget = state.users.find((u) => u.id === targetUser.id);
      if (!freshTarget) return;

      const nextComments = (freshTarget.profileComments || []).filter(
        (c) => !(c.id === commentId && c.userId === curUser.id)
      );

      const { error } = await supabaseClient
        .from("profiles")
        .update({ profile_comments: nextComments })
        .eq("id", freshTarget.id);

      if (error) {
        alert("Ошибка удаления комментария профиля: " + error.message);
        return;
      }

      freshTarget.profileComments = nextComments;
      await renderAll();
    });
  });
}

// Рендер развёрнутой пасты в новой вкладке (?paste=ID)
async function renderSinglePastePage() {
  document.getElementById("homeHeroBlock").style.display = "none";
  const list = document.getElementById("pastesContainer");

  if (!state.loaded) {
    list.innerHTML = `<div class="card hint">Загрузка пасты...</div>`;
    return;
  }

  const paste = state.pastes.find((p) => p.id === openedPasteId);
  const user = getCurrentUser();
  const isOwner = isOwnerUser();

  if (!paste) {
    document.title = "Паста не найдена // TROLLFACE";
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

  await registerPasteView(paste.id);
  const anon = isAnonymousPaste(paste);
  const authorProfile = getUserById(paste.userId, paste.authorNick, paste.authorAvatar);
  const authorBlock = anon
    ? anonymousAuthorHtml("avatar-sm")
    : userLinkHtml(authorProfile.id, authorProfile.nick, authorProfile.avatar, "avatar-sm");
  document.title = `${paste.title} // TROLLFACE`;
  const canDeletePaste = Boolean(user && (user.id === paste.userId || isOwner));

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
        <div>${linkifyText(c.text)}</div>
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
      <p class="card-text">${linkifyText(paste.content)}</p>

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

  document.getElementById("toggleCommentsBtn").addEventListener("click", async () => {
    commentsCollapsed = !commentsCollapsed;
    await renderAll();
  });

  document.getElementById("singleCommentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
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

    freshPaste.comments = nextComments;
    input.value = "";
    await renderAll();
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

      freshPaste.comments = nextComments;
      await renderAll();
    });
  });
}

async function renderAll() {
  renderHeader();
  if (isChatSectionActive()) {
    renderChat(false);
  }
  renderUsersSearch();
  renderFameList();
  syncFooterVisibility();
  if (openedPasteId) {
    await renderSinglePastePage();
  } else if (openedUserId) {
    await renderUserProfilePage();
  } else {
    document.title = "TROLLFACE";
    renderPastes();
  }
}

document.getElementById("searchInput").addEventListener("input", () => {
  if (!openedPasteId && !openedUserId) {
    renderPastes();
  }
});

document.getElementById("contentSearchToggle")?.addEventListener("change", () => {
  if (!openedPasteId && !openedUserId) {
    renderPastes();
  }
});

document.getElementById("pastesContainer").addEventListener("click", async (e) => {
  const movePinBtn = e.target.closest(".move-pin-btn[data-move-pin-id]");
  if (movePinBtn) {
    e.stopPropagation();
    await movePinnedPaste(movePinBtn.dataset.movePinId, movePinBtn.dataset.pinDir);
    return;
  }

  const pinBtn = e.target.closest(".pin-paste-btn[data-pin-paste-id]");
  if (pinBtn) {
    e.stopPropagation();
    await togglePinPaste(pinBtn.dataset.pinPasteId);
    return;
  }

  const colorToggleBtn = e.target.closest(".color-paste-btn[data-color-toggle-id]");
  if (colorToggleBtn) {
    e.stopPropagation();
    const id = colorToggleBtn.dataset.colorToggleId;
    openColorPickerPasteId = openColorPickerPasteId === id ? null : id;
    renderPastes();
    return;
  }

  const setColorBtn = e.target.closest("[data-set-paste-color]");
  if (setColorBtn) {
    e.stopPropagation();
    await setPasteAccentColor(setColorBtn.dataset.setPasteColor, setColorBtn.dataset.colorHex);
    return;
  }

  if (e.target.closest("[data-color-panel]")) {
    e.stopPropagation();
    return;
  }

  const deleteBtn = e.target.closest(".delete-paste-btn");
  if (deleteBtn) {
    e.stopPropagation();
    await deletePasteById(deleteBtn.dataset.deletePasteId, false);
    return;
  }

  const userLink = e.target.closest(".user-trigger");
  if (userLink) {
    e.preventDefault();
    e.stopPropagation();
    await openUserProfile(userLink.dataset.userId);
    return;
  }

  const pasteCard = e.target.closest(".paste-card[data-paste-id]");
  if (pasteCard) {
    openPasteInNewTab(pasteCard.dataset.pasteId);
  }
});

document.getElementById("pastesContainer").addEventListener("change", async (e) => {
  const colorInput = e.target.closest(".custom-paste-color-input[data-custom-color-paste-id]");
  if (colorInput) {
    e.stopPropagation();
    await setPasteAccentColor(colorInput.dataset.customColorPasteId, colorInput.value);
  }
});

window.addEventListener("resize", syncFooterVisibility);

window.addEventListener("popstate", async () => {
  const params = new URLSearchParams(window.location.search);
  openedPasteId = params.get("paste");
  openedUserId = params.get("user");
  await renderAll();
});

async function initApp() {
  syncFooterVisibility();
  if (!supabaseClient) {
    console.error("Supabase SDK не загрузился.");
    state.loaded = true;
    await renderAll();
    return;
  }

  await refreshFromSupabase();
  await renderAll();
  subscribeRealtime();
}

initApp();
