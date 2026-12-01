:root {
  --bg: #090909;
  --panel: #111111;
  --panel-2: #161616;
  --red: #ff3333;
  --red-dim: rgba(255, 51, 51, 0.16);
  --border: #2a1212;
  --text: #ff3333;
  --muted: #b82828;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: "Courier New", Courier, monospace;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Верхняя панель */
header {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 18px;
  background: var(--panel);
  border-bottom: 1px solid var(--border);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-link {
  color: var(--text);
  text-decoration: none;
}

button,
input,
textarea {
  font-family: inherit;
  color: var(--text);
  background: var(--panel-2);
  border: 1px solid var(--border);
  border-radius: 4px;
}

button {
  padding: 8px 12px;
  cursor: pointer;
  transition: 0.15s ease;
}

button:hover:not(:disabled) {
  background: var(--red-dim);
  border-color: var(--red);
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.avatar-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 4px 4px;
  background: var(--panel-2);
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  object-fit: cover;
  border: 1px solid var(--red);
  background: #1c0909;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  flex-shrink: 0;
}

.avatar-sm {
  width: 24px;
  height: 24px;
  font-size: 11px;
}

.avatar-lg {
  width: 76px;
  height: 76px;
  font-size: 26px;
  border-width: 2px;
}

/* Левое выдвижное меню */
.drawer-backdrop {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 30;
}

.drawer-backdrop.open {
  display: block;
}

aside.drawer {
  position: fixed;
  top: 0;
  left: -270px;
  width: 260px;
  height: 100%;
  background: var(--panel);
  border-right: 1px solid var(--red);
  padding: 18px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: left 0.22s ease;
}

aside.drawer.open {
  left: 0;
}

.nav-btn {
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  font-size: 15px;
}

.nav-btn.active {
  background: var(--red-dim);
  border-color: var(--red);
}

/* Основной контейнер */
main {
  flex: 1;
  width: 100%;
  max-width: 820px;
  margin: 24px auto;
  padding: 0 16px 60px;
}

.section {
  display: none;
}

.section.active {
  display: block;
}

/* ===== FAME LIST (ПЕРЕЛИВАЮЩИЕСЯ КАРТОЧКИ С ВЫБОРОМ ЦВЕТА) ===== */
@keyframes fameBorderGlow {
  0% {
    box-shadow: 0 0 12px color-mix(in srgb, var(--fame-accent, #ff3333) 14%, transparent),
      inset 0 0 18px color-mix(in srgb, var(--fame-accent, #ff3333) 5%, transparent);
  }
  50% {
    box-shadow: 0 0 26px color-mix(in srgb, var(--fame-accent, #ff3333) 38%, transparent),
      inset 0 0 28px color-mix(in srgb, var(--fame-accent, #ff3333) 14%, transparent);
  }
  100% {
    box-shadow: 0 0 12px color-mix(in srgb, var(--fame-accent, #ff3333) 14%, transparent),
      inset 0 0 18px color-mix(in srgb, var(--fame-accent, #ff3333) 5%, transparent);
  }
}

@keyframes fameShineSweep {
  0% {
    transform: translateX(-150%) skewX(-22deg);
  }
  55%,
  100% {
    transform: translateX(270%) skewX(-22deg);
  }
}

.fame-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.fame-card {
  --fame-accent: #ff3333;
  position: relative;
  overflow: hidden;
  background: linear-gradient(
    145deg,
    color-mix(in srgb, var(--fame-accent) 13%, #0e0b0b) 0%,
    #0e0c0c 50%,
    color-mix(in srgb, var(--fame-accent) 18%, #0e0b0b) 100%
  );
  border: 1px solid color-mix(in srgb, var(--fame-accent) 65%, #1a1010);
  border-radius: 8px;
  padding: 22px 18px 18px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  transition: transform 0.18s ease, border-color 0.18s ease;
  animation: fameBorderGlow 3.6s ease-in-out infinite;
}

.fame-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 48%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--fame-accent) 18%, transparent),
    color-mix(in srgb, var(--fame-accent) 30%, rgba(255, 255, 255, 0.12)),
    transparent
  );
  pointer-events: none;
  animation: fameShineSweep 4.4s ease-in-out infinite;
}

.fame-card:nth-child(2n)::before {
  animation-delay: 1.4s;
}

.fame-card:nth-child(3n)::before {
  animation-delay: 2.7s;
}

.fame-card:hover {
  transform: translateY(-3px);
  border-color: var(--fame-accent);
}

.fame-edit-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 3;
  padding: 4px 8px;
  font-size: 12px;
  background: rgba(12, 10, 10, 0.85);
  border: 1px solid var(--fame-accent);
  color: var(--fame-accent);
}

.fame-avatar-wrap {
  position: relative;
  margin-bottom: 14px;
}

.fame-avatar {
  width: 104px;
  height: 104px;
  border-radius: 8px;
  object-fit: cover;
  border: 2px solid var(--fame-accent);
  background: #140c0c;
  color: var(--fame-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 34px;
  font-weight: bold;
  box-shadow: 0 0 18px color-mix(in srgb, var(--fame-accent) 40%, transparent);
}

.fame-badge {
  display: inline-block;
  font-size: 10px;
  font-weight: bold;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  padding: 3px 9px;
  border-radius: 3px;
  color: var(--fame-accent);
  background: color-mix(in srgb, var(--fame-accent) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--fame-accent) 55%, transparent);
  margin-bottom: 10px;
}

.fame-nick {
  margin: 0 0 8px;
  font-size: 21px;
  font-weight: bold;
  letter-spacing: 1px;
  color: var(--fame-accent);
  text-shadow: 0 0 10px color-mix(in srgb, var(--fame-accent) 45%, transparent);
  word-break: break-word;
}

.fame-short-desc {
  margin: 0 0 14px;
  font-size: 13px;
  line-height: 1.45;
  color: color-mix(in srgb, var(--fame-accent) 65%, #d6d6d6);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.fame-more-hint {
  margin-top: auto;
  font-size: 11px;
  letter-spacing: 1px;
  color: color-mix(in srgb, var(--fame-accent) 70%, #888888);
  border-top: 1px solid color-mix(in srgb, var(--fame-accent) 28%, #1e1414);
  padding-top: 10px;
  width: 100%;
}

.fame-swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.fame-swatch-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  font-size: 12px;
  border: 1px solid var(--border);
  background: var(--panel-2);
}

.fame-swatch-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.fame-modal-box {
  --fame-accent: #ff3333;
  max-width: 640px;
  border-color: var(--fame-accent);
  box-shadow: 0 0 32px color-mix(in srgb, var(--fame-accent) 32%, transparent);
}

.fame-modal-hero {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid color-mix(in srgb, var(--fame-accent) 35%, #221414);
}

.fame-modal-avatar {
  width: 92px;
  height: 92px;
  border-radius: 8px;
  object-fit: cover;
  border: 2px solid var(--fame-accent);
  background: #140c0c;
  color: var(--fame-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: bold;
  flex-shrink: 0;
}

.fame-modal-fulltext {
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.6;
  font-size: 14px;
  color: color-mix(in srgb, var(--fame-accent) 75%, #e5e5e5);
  margin: 0;
}

/* Удобный редактор пасты */
#sec-add .card {
  padding: 20px;
}

#pasteContent {
  min-height: 320px;
  height: 360px;
  max-height: 75vh;
  line-height: 1.45;
  white-space: pre;
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: #9e2222 #1a1212;
}

#pasteContent::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

#pasteContent::-webkit-scrollbar-track {
  background: #1a1212;
}

#pasteContent::-webkit-scrollbar-thumb {
  background: #8f1d1d;
  border-radius: 3px;
}

#pasteContent::-webkit-scrollbar-thumb:hover {
  background: var(--red);
}

/* Красный ASCII-троллфейс без окна/рамки */
.ascii-troll {
  color: var(--red);
  font-family: "Courier New", Courier, monospace;
  font-size: 6px;
  line-height: 6px;
  text-align: center;
  overflow-x: auto;
  margin: 0 0 8px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 0;
  text-shadow: 0 0 6px rgba(255, 51, 51, 0.35);
}

.hero-title {
  width: 100%;
  margin: 0 auto 10px;
  text-align: center;
  font-size: 26px;
  font-weight: bold;
  letter-spacing: 6px;
  color: var(--red);
  text-shadow: 0 0 10px rgba(255, 51, 51, 0.45);
}

.warning-badge {
  display: block;
  width: fit-content;
  margin: 0 auto 10px;
  padding: 5px 14px;
  font-size: 11px;
  font-weight: bold;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--red);
  background: rgba(255, 51, 51, 0.06);
  border: 1px solid #8f1d1d;
  border-radius: 3px;
}

.official-channel {
  display: block;
  width: 100%;
  text-align: center;
  margin: 0 auto 20px;
  font-size: 13px;
  color: #8a8a8a;
  text-decoration: none;
  transition: color 0.15s ease;
}

.official-channel:hover {
  color: #b5b5b5;
  text-decoration: underline;
}

/* Поиск и счётчик */
.search-box {
  width: 100%;
  padding: 11px 14px;
  font-size: 15px;
  outline: none;
}

.search-box:focus,
input:focus,
textarea:focus {
  border-color: var(--red);
}

.counter {
  margin: 10px 0 20px;
  font-size: 13px;
  color: var(--muted);
}

/* Карточки */
.card {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 14px;
}

.paste-card {
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.paste-card:hover {
  border-color: var(--red);
  background: #141414;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.card-author {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  flex-wrap: wrap;
}

.user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--text);
  text-decoration: none;
  font-weight: bold;
  cursor: pointer;
}

.user-trigger:hover {
  text-decoration: underline;
}

.card-title {
  margin: 4px 0 0;
  font-size: 18px;
  word-break: break-word;
}

.card-img {
  width: 100%;
  max-height: 520px;
  object-fit: contain;
  border-radius: 4px;
  border: 1px solid var(--border);
  display: block;
  margin: 14px 0;
}

.card-text {
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.5;
  margin: 14px 0 16px;
  font-size: 14px;
}

.single-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

/* Лайки, дизлайки и просмотры */
.reactions-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.profile-reactions-bar {
  margin-top: 14px;
}

.reaction-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.reaction-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.reaction-btn.active {
  background: var(--red-dim);
  border-color: var(--red);
  font-weight: bold;
}

.views-stat {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.icon-svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  display: inline-block;
}

/* Страница профиля пользователя */
.profile-card {
  padding: 0;
  overflow: hidden;
}

.profile-banner {
  height: 170px;
  width: 100%;
  background-color: #160909;
  background-size: cover;
  background-position: center;
  border-bottom: 1px solid var(--border);
}

.profile-body {
  padding: 18px;
}

.profile-header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: -54px;
  margin-bottom: 14px;
}

.profile-identity {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  flex-wrap: wrap;
}

.profile-nick {
  margin: 0 0 4px;
  font-size: 22px;
}

.profile-id {
  font-size: 12px;
  color: var(--muted);
}

/* Превью и пресеты баннера */
.banner-preview-box {
  width: 100%;
  height: 110px;
  border-radius: 4px;
  border: 1px solid var(--red);
  background-color: #140808;
  background-size: cover;
  background-position: center;
}

.banner-presets {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.preset-btn {
  padding: 8px;
  font-size: 12px;
  text-align: left;
  border: 1px solid var(--border);
}

.preset-btn.selected {
  border-color: var(--red);
  background: var(--red-dim);
}

/* Комментарии */
.comments-box {
  border-top: 1px solid var(--border);
  padding-top: 12px;
  margin-top: 14px;
}

.comments-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 32px;
  margin-bottom: 10px;
}

.comments-header .comments-title {
  text-align: center;
}

.comments-header #toggleCommentsBtn {
  position: absolute;
  right: 0;
}

.comment {
  padding: 8px 10px;
  background: var(--panel-2);
  border: 1px solid var(--border);
  border-radius: 4px;
  margin-bottom: 8px;
  font-size: 13px;
}

.comment-head {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 4px;
  flex-wrap: wrap;
}

.comment-form {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.comment-form input {
  flex: 1;
  padding: 8px 10px;
}

/* Формы и модальные окна */
.field {
  margin-bottom: 12px;
}

.field label {
  display: block;
  font-size: 13px;
  margin-bottom: 5px;
}

.field input,
.field textarea {
  width: 100%;
  padding: 9px 11px;
}

textarea {
  min-height: 110px;
  resize: vertical;
}

.modal-backdrop {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.78);
  z-index: 50;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.modal-backdrop.open {
  display: flex;
}

.modal {
  width: 100%;
  max-width: 420px;
  max-height: 90vh;
  overflow-y: auto;
  background: var(--panel);
  border: 1px solid var(--red);
  border-radius: 6px;
  padding: 20px;
}

.modal-wide {
  max-width: 480px;
}

.row-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.hint {
  font-size: 12px;
  color: var(--muted);
}

/* Подвал */
.site-footer {
  width: 100%;
  max-width: 1120px;
  margin: 120px auto 0;
  padding: 28px 20px 24px;
  border-top: 1px solid #2b1010;
  text-align: center;
}

.footer-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(180px, 1fr));
  gap: 28px;
  max-width: 780px;
  margin: 0 auto 28px;
  align-items: start;
}

.footer-col {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.footer-title {
  font-size: 13px;
  font-weight: bold;
  letter-spacing: 1px;
  color: var(--red);
  margin-bottom: 8px;
}

.footer-text {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: #9c9c9c;
}

.footer-email {
  color: #2c88d9;
  text-decoration: none;
}

.footer-email:hover {
  text-decoration: underline;
}

.scroll-top-btn {
  margin-top: 10px;
  padding: 6px 12px;
  font-size: 11px;
  letter-spacing: 1px;
  color: var(--red);
  background: #120c0c;
  border: 1px solid #381515;
  border-radius: 3px;
}

.scroll-top-btn:hover {
  background: var(--red-dim);
  border-color: var(--red);
}

.footer-bottom {
  font-size: 11px;
  color: #777777;
}

/* ===== TELEGRAM-STYLE GLOBAL CHAT ===== */
.tg-chat-shell {
  display: flex;
  flex-direction: column;
  height: 76vh;
  min-height: 520px;
  max-height: 820px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 6px;
  overflow: hidden;
  position: relative;
}

.tg-chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  background: var(--panel);
  border-bottom: 1px solid var(--border);
}

.tg-chat-title {
  font-weight: bold;
  color: var(--red);
  font-size: 15px;
  letter-spacing: 1px;
}

.tg-chat-sub {
  font-size: 12px;
  color: var(--muted);
  margin-top: 2px;
}

.tg-chat-search {
  max-width: 200px;
  padding: 6px 10px;
  font-size: 12px;
  background: var(--panel-2);
  border: 1px solid var(--border);
  border-radius: 4px;
  color: var(--text);
}

.tg-pinned-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 14px;
  background: var(--panel-2);
  border-bottom: 1px solid var(--border);
  font-size: 12px;
}

.tg-pinned-line {
  width: 2px;
  height: 28px;
  background: var(--red);
  flex-shrink: 0;
}

.tg-pinned-content {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.tg-pinned-label {
  color: var(--red);
  font-weight: bold;
  font-size: 11px;
}

.tg-pinned-text {
  color: var(--text);
}

.tg-chat-body-wrap {
  position: relative;
  flex: 1;
  overflow: hidden;
  background: var(--bg);
}

.tg-chat-messages {
  height: 100%;
  overflow-y: auto;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  scrollbar-width: thin;
  scrollbar-color: #9e2222 #1a1212;
}

.tg-chat-messages::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.tg-chat-messages::-webkit-scrollbar-track {
  background: #1a1212;
  border-left: 1px solid #3b1818;
}

.tg-chat-messages::-webkit-scrollbar-thumb {
  background: #8f1d1d;
  border-radius: 3px;
  border: 1px solid var(--border);
}

.tg-chat-messages::-webkit-scrollbar-thumb:hover {
  background: var(--red);
}

.tg-msg-row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  max-width: 82%;
}

.tg-msg-row.own {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.tg-msg-avatar {
  flex-shrink: 0;
}

.tg-bubble {
  background: var(--panel-2);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 8px 11px;
  min-width: 120px;
  max-width: 100%;
  position: relative;
}

.tg-msg-row.own .tg-bubble {
  background: #1a0c0c;
  border-color: var(--red);
}

.tg-bubble.mentioned {
  border-color: var(--red);
  background: var(--red-dim);
}

.tg-bubble-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 4px;
}

.tg-author-name {
  font-weight: bold;
  font-size: 13px;
  color: var(--red);
  cursor: pointer;
}

.tg-author-name:hover {
  text-decoration: underline;
}

.tg-msg-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.tg-msg-actions button {
  padding: 2px 6px;
  font-size: 11px;
  background: var(--panel);
  border: 1px solid var(--border);
  color: var(--text);
}

.tg-quote-box {
  border-left: 2px solid var(--red);
  background: var(--red-dim);
  padding: 4px 8px;
  border-radius: 3px;
  margin-bottom: 6px;
  font-size: 12px;
  cursor: pointer;
}

.tg-quote-nick {
  color: var(--red);
  font-weight: bold;
}

.tg-quote-text {
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 320px;
}

.tg-msg-media {
  display: block;
  max-width: 100%;
  max-height: 300px;
  border-radius: 4px;
  margin: 4px 0 6px;
  border: 1px solid var(--border);
  cursor: zoom-in;
}

.tg-msg-text {
  color: var(--text);
  font-size: 14px;
  line-height: 1.42;
  white-space: pre-wrap;
  word-break: break-word;
}

.tg-mention-tag {
  color: var(--red);
  background: var(--red-dim);
  padding: 0 4px;
  border-radius: 3px;
  cursor: pointer;
  font-weight: bold;
}

.tg-mention-tag:hover {
  text-decoration: underline;
}

.tg-msg-meta {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--muted);
  margin-top: 4px;
}

.tg-floating-btns {
  position: absolute;
  right: 14px;
  bottom: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 5;
}

.tg-float-btn {
  min-width: 36px;
  height: 36px;
  border-radius: 18px;
  padding: 0 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: var(--panel);
  border: 1px solid var(--red);
  color: var(--text);
  font-weight: bold;
}

.tg-mention-popup {
  background: var(--panel);
  border-top: 1px solid var(--border);
  max-height: 150px;
  overflow-y: auto;
  padding: 4px;
}

.tg-mention-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}

.tg-mention-item:hover {
  background: var(--red-dim);
}

.tg-reply-bar,
.tg-media-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 14px;
  background: var(--panel-2);
  border-top: 1px solid var(--border);
  font-size: 12px;
}

.tg-reply-bar-info {
  border-left: 2px solid var(--red);
  padding-left: 8px;
  overflow: hidden;
}

.tg-reply-bar-title {
  display: block;
  color: var(--red);
  font-weight: bold;
}

.tg-reply-bar-text {
  display: block;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tg-media-preview img {
  height: 44px;
  width: 44px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid var(--border);
}

.tg-media-preview-meta {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tg-input-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  background: var(--panel);
  border-top: 1px solid var(--border);
}

.tg-input-bar input[type="text"] {
  flex: 1;
  background: var(--panel-2);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 8px 12px;
  color: var(--text);
}

.tg-icon-btn {
  background: var(--panel-2);
  border: 1px solid var(--border);
  padding: 6px 9px;
  font-size: 15px;
  line-height: 1;
}

.tg-send-btn {
  padding: 8px 14px;
  background: var(--red-dim);
  border-color: var(--red);
  color: var(--text);
  font-weight: bold;
}

@media (max-width: 680px) {
  .footer-grid,
  .banner-presets,
  .fame-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .tg-msg-row {
    max-width: 94%;
  }

  #pasteContent {
    min-height: 220px;
    height: 240px;
  }
}
