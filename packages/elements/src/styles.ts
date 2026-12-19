export const styles = `
:host {
  display: block;
  width: fit-content;
  max-width: 100%;
  color: var(--oc-foreground, #0f172a);
  font-family: Inter, 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei',
    system-ui, -apple-system, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

:host([hidden]) {
  display: none;
}

:host-context(.dark),
:host([theme='dark']) {
  --oc-background: #0b1120;
  --oc-foreground: #e2e8f0;
  --oc-card: #111827;
  --oc-card-foreground: #e2e8f0;
  --oc-muted: #1f2937;
  --oc-muted-foreground: #94a3b8;
  --oc-border: #1f2937;
  --oc-input: #1f2937;
  --oc-primary: #38bdf8;
  --oc-primary-foreground: #0b1120;
  --oc-ring: #38bdf8;
  --oc-destructive: #f87171;
}

* {
  box-sizing: border-box;
}

button {
  font: inherit;
}

.oc-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(2, 6, 23, 0.45);
}

.oc-overlay[popover] {
  width: 100vw;
  height: 100vh;
  max-width: none;
  max-height: none;
  margin: 0;
  border: 0;
  overflow: auto;
}

.oc-overlay[hidden] {
  display: none;
}

.oc-overlay.is-inline {
  position: static;
  display: block;
  padding: 0;
  background: transparent;
}

.oc-card {
  width: fit-content;
  max-width: calc(100vw - 1.5rem);
  border-radius: calc(var(--oc-radius, 0.5rem) + 8px);
  background: var(--oc-card, #ffffff);
  color: var(--oc-card-foreground, #0f172a);
}

.oc-card.is-popup {
  padding: 20px;
  border: 1px solid var(--oc-border, #e2e8f0);
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.04),
    0 24px 70px -24px rgba(15, 23, 42, 0.45);
}

.oc-card.is-inline {
  padding: 0;
  background: transparent;
  box-shadow: none;
}

.oc-card[data-status='fail'] {
  animation: oc-shake 420ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}

.oc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.oc-header-actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
}

.oc-header[hidden],
.oc-close[hidden] {
  display: none;
}

.oc-title {
  min-width: 0;
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.5;
}

.oc-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--oc-muted-foreground, #64748b);
  cursor: pointer;
  flex: none;
}

.oc-close:hover {
  background: var(--oc-muted, #f1f5f9);
  color: var(--oc-foreground, #0f172a);
}

.oc-frame {
  overflow: hidden;
  border: 1px solid var(--oc-border, #e2e8f0);
  border-radius: calc(var(--oc-radius, 0.5rem) + 2px);
  background: var(--oc-muted, #f1f5f9);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
}

.oc-board {
  position: relative;
  overflow: hidden;
}

.oc-board-content {
  position: absolute;
  inset: 0;
}

.oc-status {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  text-align: center;
  background: linear-gradient(
    135deg,
    rgba(37, 99, 235, 0.1),
    var(--oc-background, #ffffff),
    rgba(37, 99, 235, 0.05)
  );
}

.oc-status[hidden] {
  display: none;
}

.oc-status-icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
}

.oc-spinner {
  width: 64px;
  height: 64px;
  border: 2px solid rgba(37, 99, 235, 0.2);
  border-top-color: var(--oc-primary, #2563eb);
  border-radius: 50%;
  animation: oc-spin 1s linear infinite;
}

.oc-icon-circle {
  position: absolute;
  inset: 0;
  border: 1px solid rgba(37, 99, 235, 0.2);
  border-radius: 50%;
}

.oc-status-icon.is-success .oc-icon-circle {
  border-color: rgba(5, 150, 105, 0.4);
  background: rgba(5, 150, 105, 0.1);
}

.oc-status-icon.is-error .oc-icon-circle {
  border-color: rgba(220, 38, 38, 0.4);
  background: rgba(220, 38, 38, 0.1);
}

.oc-status-icon svg {
  position: relative;
  z-index: 1;
}

.oc-status-icon.is-success svg {
  color: #059669;
}

.oc-status-icon.is-error svg {
  color: var(--oc-destructive, #dc2626);
}

.oc-status-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.oc-status-detail {
  margin: 0;
  max-width: 280px;
  color: var(--oc-muted-foreground, #64748b);
  font-size: 11px;
  line-height: 1.5;
}

.oc-retry[hidden] {
  display: none;
}

.oc-retry {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--oc-input, #e2e8f0);
  border-radius: 8px;
  background: var(--oc-background, #ffffff);
  color: var(--oc-foreground, #0f172a);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}

.oc-retry:hover {
  background: var(--oc-muted, #f1f5f9);
}

.oc-refresh {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--oc-muted-foreground, #64748b);
  cursor: pointer;
  transition:
    background-color 150ms ease,
    color 150ms ease;
}

.oc-refresh:hover {
  background: var(--oc-muted, #f1f5f9);
  color: var(--oc-foreground, #0f172a);
}

.oc-refresh[hidden] {
  display: none;
}

.oc-tip {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 16px;
  background: #0284c7;
  color: #ffffff;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.01em;
  text-align: center;
}

.oc-tip[data-status='success'] {
  background: #059669;
}

.oc-tip[data-status='fail'] {
  background: var(--oc-destructive, #dc2626);
}

.oc-tip[hidden] {
  display: none;
}

/* ---------- slide ---------- */

.oc-slide {
  display: flex;
  flex-direction: column;
}

.oc-slide-board {
  position: relative;
  overflow: hidden;
  background: var(--oc-muted, #f1f5f9);
}

.oc-slide-blur {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(18px) saturate(1.2);
  opacity: 0.45;
  transform: scale(1.1);
  pointer-events: none;
}

.oc-slide-content {
  position: absolute;
}

.oc-slide-bg {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: fill;
}

.oc-slide-piece {
  position: absolute;
  z-index: 10;
  pointer-events: none;
}

.oc-slide-piece img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: fill;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.28)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.6));
}

.oc-slide-bar {
  position: relative;
  overflow: hidden;
  border-top: 1px solid var(--oc-border, #e2e8f0);
  background: var(--oc-muted, #f1f5f9);
  box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.06);
  user-select: none;
  touch-action: none;
}

.oc-slide-fill {
  position: absolute;
  inset: 0 auto 0 0;
  background: linear-gradient(90deg, rgba(37, 99, 235, 0.22), rgba(37, 99, 235, 0.05));
  transition: width 75ms ease;
}

.oc-slide-hint {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 40px;
  color: var(--oc-muted-foreground, #64748b);
  font-size: 12.5px;
  font-weight: 500;
  letter-spacing: 0.01em;
  text-align: center;
}

.oc-slide.is-dragging .oc-slide-hint {
  opacity: 0;
}

.oc-slide-handle {
  position: absolute;
  top: 5px;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  height: calc(100% - 10px);
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(180deg, #5b9bff, #2563eb);
  color: #ffffff;
  box-shadow:
    0 10px 22px -6px rgba(37, 99, 235, 0.65),
    inset 0 1px 0 rgba(255, 255, 255, 0.35);
  cursor: grab;
  touch-action: none;
  transition:
    background 150ms ease,
    box-shadow 150ms ease,
    color 150ms ease;
}

.oc-slide-handle:active {
  cursor: grabbing;
}

.oc-slide[data-status='success'] .oc-slide-handle {
  background: #059669;
  color: #ffffff;
  box-shadow: 0 10px 22px -6px rgba(16, 185, 129, 0.55);
}

.oc-slide[data-status='fail'] .oc-slide-handle {
  background: var(--oc-card, #ffffff);
  color: var(--oc-destructive, #dc2626);
  box-shadow: inset 0 0 0 1px rgba(220, 38, 38, 0.4);
}

.oc-slide[data-status='success'] .oc-slide-fill {
  background: linear-gradient(90deg, rgba(16, 185, 129, 0.28), rgba(16, 185, 129, 0.08));
}

/* ---------- words / icon / sentence ---------- */

.oc-words {
  display: flex;
  flex-direction: column;
}

.oc-words-board {
  position: relative;
  overflow: hidden;
  background: var(--oc-muted, #f1f5f9);
  cursor: crosshair;
}

.oc-words-blur {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(18px) saturate(1.2);
  opacity: 0.45;
  transform: scale(1.1);
  pointer-events: none;
}

.oc-words-image {
  position: absolute;
  display: block;
  object-fit: fill;
}

.oc-marker {
  position: absolute;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: 1px solid rgba(255, 255, 255, 0.75);
  border-radius: 50%;
  background: linear-gradient(180deg, #5b9bff, #2563eb);
  color: var(--oc-primary-foreground, #ffffff);
  font-size: 11px;
  font-weight: 600;
  box-shadow: 0 6px 14px rgba(37, 99, 235, 0.45);
  transform: translate(-50%, -50%);
  animation: oc-marker-in 180ms cubic-bezier(0.22, 0.61, 0.36, 1) both;
  pointer-events: none;
}

@keyframes oc-marker-in {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.5);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

.oc-words[data-status='success'] .oc-marker {
  border-color: rgba(255, 255, 255, 0.65);
  background: #059669;
  box-shadow: 0 6px 14px rgba(16, 185, 129, 0.45);
}

.oc-words[data-status='fail'] .oc-marker {
  border-color: rgba(255, 255, 255, 0.65);
  background: var(--oc-destructive, #dc2626);
  box-shadow: 0 6px 14px rgba(220, 38, 38, 0.45);
}

.oc-words-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
  border-top: 1px solid var(--oc-border, #e2e8f0);
  background: var(--oc-card, #ffffff);
}

.oc-words-reset {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--oc-muted-foreground, #64748b);
  cursor: pointer;
  transition:
    background-color 150ms ease,
    color 150ms ease,
    opacity 150ms ease;
}

.oc-words-reset:hover:not(:disabled) {
  background: var(--oc-muted, #f1f5f9);
  color: var(--oc-foreground, #0f172a);
}

.oc-words-reset:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.oc-words-row {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
}

.oc-word-chip {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 26px;
  padding: 0 6px;
  border-radius: 7px;
  font-size: 15px;
  font-weight: 700;
  line-height: 1;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 14%, transparent);
}

.oc-word-chip-icon {
  width: 22px;
  height: 24px;
  padding: 0;
  border-radius: 0;
  background: transparent !important;
  box-shadow: none;
}

.oc-word-chip-icon-mark {
  display: block;
  width: 20px;
  height: 20px;
  background-color: currentColor;
  -webkit-mask: var(--oc-chip-icon) center / contain no-repeat;
  mask: var(--oc-chip-icon) center / contain no-repeat;
}

.oc-words-confirm {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 8px;
  background: linear-gradient(180deg, #4f8dfb, #2563eb);
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  box-shadow:
    0 8px 18px -6px rgba(37, 99, 235, 0.65),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
  cursor: pointer;
  transition:
    filter 150ms ease,
    background 150ms ease,
    box-shadow 150ms ease,
    color 150ms ease;
}

.oc-words-confirm:hover:not(:disabled) {
  filter: brightness(1.05);
}

.oc-words-confirm:disabled {
  background: var(--oc-muted, #f1f5f9);
  color: var(--oc-muted-foreground, #94a3b8);
  box-shadow: none;
  cursor: not-allowed;
}

/* ---------- rotate ---------- */

.oc-rotate {
  display: flex;
  flex-direction: column;
}

.oc-rotate-board {
  position: relative;
  overflow: hidden;
  background: var(--oc-muted, #f1f5f9);
  touch-action: none;
  cursor: grab;
}

.oc-rotate-board:active {
  cursor: grabbing;
}

.oc-rotate-blur {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(18px) saturate(1.2);
  opacity: 0.4;
  transform: scale(1.1);
  pointer-events: none;
}

.oc-rotate-circle {
  position: absolute;
  overflow: hidden;
  border-radius: 50%;
  background: var(--oc-muted, #f1f5f9);
  box-shadow:
    0 10px 30px rgba(2, 6, 23, 0.2),
    0 0 0 2px rgba(255, 255, 255, 0.7);
}

.oc-rotate-image {
  position: absolute;
  left: 50%;
  top: 50%;
  max-width: none;
  object-fit: cover;
}

.oc-rotate-marker {
  position: absolute;
  left: 50%;
  color: #ffffff;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.4));
  pointer-events: none;
  transform: translate(-50%, -50%);
}

.oc-rotate-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  border-top: 1px solid var(--oc-border, #e2e8f0);
  background: var(--oc-card, #ffffff);
}

.oc-rotate-hint {
  margin: 0;
  color: var(--oc-muted-foreground, #64748b);
  font-size: 12px;
  text-align: center;
}

.oc-rotate[data-status='success'] .oc-rotate-circle {
  box-shadow:
    0 10px 30px rgba(2, 6, 23, 0.2),
    0 0 0 3px #059669;
}

.oc-rotate[data-status='fail'] .oc-rotate-circle {
  box-shadow:
    0 10px 30px rgba(2, 6, 23, 0.2),
    0 0 0 3px var(--oc-destructive, #dc2626);
}

/* ---------- concat ---------- */

.oc-concat {
  display: flex;
  flex-direction: column;
}

.oc-concat-board {
  position: relative;
  overflow: hidden;
  background: var(--oc-muted, #f1f5f9);
}

.oc-concat-blur {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(18px) saturate(1.2);
  opacity: 0.45;
  transform: scale(1.1);
  pointer-events: none;
}

.oc-concat-content {
  position: absolute;
}

.oc-concat-left,
.oc-concat-right {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.oc-concat-left img,
.oc-concat-right img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: fill;
}

.oc-concat-right img {
  will-change: transform;
}

.oc-concat-bar {
  position: relative;
  overflow: hidden;
  border-top: 1px solid var(--oc-border, #e2e8f0);
  background: var(--oc-card, #ffffff);
  user-select: none;
  touch-action: none;
}

.oc-concat-fill {
  position: absolute;
  inset: 0 auto 0 0;
  background: rgba(37, 99, 235, 0.15);
  transition: width 75ms ease;
}

.oc-concat-hint {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 40px;
  color: var(--oc-muted-foreground, #64748b);
  font-size: 12px;
  text-align: center;
}

.oc-concat.is-dragging .oc-concat-hint {
  opacity: 0;
}

.oc-concat-handle {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid var(--oc-border, #e2e8f0);
  background: var(--oc-card, #ffffff);
  color: var(--oc-muted-foreground, #64748b);
  cursor: grab;
  touch-action: none;
}

.oc-concat-handle:active {
  cursor: grabbing;
}

.oc-concat[data-status='success'] .oc-concat-handle {
  border-color: #059669;
  background: #059669;
  color: #ffffff;
}

.oc-concat[data-status='fail'] .oc-concat-handle {
  border-color: var(--oc-destructive, #dc2626);
  color: var(--oc-destructive, #dc2626);
}

/* ---------- pow ---------- */

.oc-pow {
  display: flex;
  flex-direction: column;
}

.oc-pow-board {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(
    135deg,
    rgba(37, 99, 235, 0.12),
    var(--oc-background, #ffffff),
    rgba(37, 99, 235, 0.06)
  );
}

.oc-pow-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 24px;
  text-align: center;
}

.oc-pow-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.oc-pow-detail {
  margin: 0;
  color: var(--oc-muted-foreground, #64748b);
  font-size: 11px;
}

.oc-pow-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  border-top: 1px solid var(--oc-border, #e2e8f0);
  background: var(--oc-card, #ffffff);
}

.oc-pow-bar span {
  color: var(--oc-muted-foreground, #64748b);
  font-size: 12px;
  text-align: center;
}

.oc-pow[data-status='success'] .oc-spinner {
  display: none;
}

.oc-pow[data-status='fail'] .oc-spinner {
  display: none;
}

.oc-pow-done,
.oc-pow-failed {
  display: none;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
}

.oc-pow-done {
  border: 1px solid rgba(5, 150, 105, 0.4);
  background: rgba(5, 150, 105, 0.1);
  color: #059669;
}

.oc-pow-failed {
  border: 1px solid rgba(220, 38, 38, 0.35);
  background: rgba(220, 38, 38, 0.08);
  color: var(--oc-destructive, #dc2626);
}

.oc-pow[data-status='success'] .oc-pow-done {
  display: flex;
}

.oc-pow[data-status='fail'] .oc-pow-failed {
  display: flex;
}

@keyframes oc-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes oc-shake {
  10%,
  90% {
    transform: translateX(-3px);
  }
  20%,
  80% {
    transform: translateX(4px);
  }
  30%,
  50%,
  70% {
    transform: translateX(-6px);
  }
  40%,
  60% {
    transform: translateX(6px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .oc-spinner {
    animation: none;
  }

  .oc-card[data-status='fail'] {
    animation: none;
  }
}
`

export const triggerStyles = `
:host {
  display: block;
  width: 100%;
  max-width: 288px;
  color: var(--oc-foreground, #0f172a);
  font-family: Inter, 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei',
    system-ui, -apple-system, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

:host([hidden]) {
  display: none;
}

:host-context(.dark),
:host([theme='dark']) {
  --oc-background: #0b1120;
  --oc-foreground: #e2e8f0;
  --oc-card: #111827;
  --oc-card-foreground: #e2e8f0;
  --oc-border: #1f2937;
  --oc-muted: #1f2937;
  --oc-muted-foreground: #94a3b8;
  --oc-primary: #38bdf8;
  --oc-primary-foreground: #0b1120;
  --oc-ring: #38bdf8;
  --oc-destructive: #f87171;
}

* {
  box-sizing: border-box;
}

.oc-trigger-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 48px;
  padding: 0 16px;
  border: 1px solid var(--oc-border, #e2e8f0);
  border-radius: var(--oc-radius, 0.5rem);
  background: var(--oc-card, #ffffff);
  color: var(--oc-foreground, #0f172a);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition:
    border-color 160ms ease,
    color 160ms ease,
    background-color 160ms ease;
}

.oc-trigger-btn:hover {
  border-color: var(--oc-primary, #2563eb);
}

.oc-trigger-btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--oc-ring, #2563eb);
}

.oc-trigger-btn:disabled {
  cursor: wait;
}

.oc-trigger-btn[data-phase='success'] {
  border-color: rgba(5, 150, 105, 0.6);
  color: #047857;
}

:host-context(.dark) .oc-trigger-btn[data-phase='success'] {
  color: #6ee7b7;
}

.oc-trigger-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
}

:host([variant='checkbox']) {
  max-width: 300px;
}

:host([variant='checkbox']) .oc-trigger-btn {
  justify-content: flex-start;
  height: 65px;
  padding: 0 16px;
  gap: 12px;
  border-radius: 4px;
  text-align: left;
}

:host([variant='checkbox']) .oc-trigger-icon {
  width: 24px;
  height: 24px;
  border: 2px solid var(--oc-border, #e2e8f0);
  border-radius: 4px;
  background: var(--oc-background, #ffffff);
}

:host([variant='checkbox']) .oc-trigger-btn[data-phase='idle'] .oc-trigger-icon svg {
  opacity: 0;
}

:host([variant='checkbox']) .oc-trigger-btn[data-phase='success'] .oc-trigger-icon {
  border-color: rgba(5, 150, 105, 0.6);
  background: rgba(5, 150, 105, 0.1);
}

:host([variant='checkbox']) .oc-trigger-btn[data-phase='success'] .oc-trigger-icon svg {
  color: #059669;
}

.oc-trigger-label {
  min-width: 0;
  overflow: hidden;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:host([variant='checkbox']) .oc-trigger-label {
  text-align: left;
}

.oc-trigger-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid var(--oc-primary, #2563eb);
  border-right-color: transparent;
  border-radius: 50%;
  animation: oc-trigger-spin 1s linear infinite;
  flex: none;
}

@keyframes oc-trigger-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .oc-trigger-spinner {
    animation: none;
  }
}

.oc-card button:focus-visible,
.oc-trigger-btn:focus-visible {
  outline: 2px solid var(--oc-ring, #2563eb);
  outline-offset: 2px;
}
`
