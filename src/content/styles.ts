export const qriwStyles = `
:host {
  all: initial;
  position: fixed;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
  z-index: 2147483647;
  color-scheme: light dark;
}

.qriw-root {
  --qriw-surface: #ffffff;
  --qriw-text: #111827;
  --qriw-muted: #6b7280;
  --qriw-border: #e5e7eb;
  --qriw-hover: #f3f4f6;
  --qriw-accent: #0f766e;
  --qriw-accent-strong: #115e59;
  --qriw-accent-text: #ffffff;
  --qriw-error: #b91c1c;
  --qriw-focus: #0f766e;

  all: initial;
  position: fixed;
  inset: 0;
  display: block;
  overflow: visible;
  pointer-events: none;
  direction: ltr;
  text-align: start;
  color-scheme: light dark;
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
  font-size: 14px;
  line-height: 1.45;
  color: var(--qriw-text);
}

.qriw-root *,
.qriw-root *::before,
.qriw-root *::after {
  box-sizing: border-box;
}

.qriw-root [hidden] {
  display: none !important;
}

.qriw-icon {
  position: fixed;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: #0f766e;
  color: #ffffff;
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.28),
    0 0 0 1px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  pointer-events: auto;
  appearance: none;
  -webkit-appearance: none;
  transition:
    background-color 120ms ease,
    transform 120ms ease;
}

.qriw-icon:hover {
  background: #115e59;
  transform: scale(1.06);
}

.qriw-icon:active {
  transform: scale(0.96);
}

.qriw-icon:focus-visible {
  outline: 2px solid var(--qriw-focus);
  outline-offset: 2px;
}

.qriw-icon svg {
  display: block;
  width: 19px;
  height: 19px;
  pointer-events: none;
}

.qriw-notice {
  position: fixed;
  max-width: min(280px, calc(100vw - 16px));
  margin: 0;
  padding: 8px 10px;
  border: 1px solid var(--qriw-border);
  border-radius: 8px;
  background: var(--qriw-surface);
  color: var(--qriw-error);
  box-shadow:
    0 12px 32px rgba(0, 0, 0, 0.18),
    0 2px 8px rgba(0, 0, 0, 0.08);
  font-size: 12px;
  line-height: 1.4;
  overflow-wrap: anywhere;
  pointer-events: none;
  animation: qriw-notice-in 120ms ease-out;
}

@keyframes qriw-notice-in {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.qriw-bubble {
  position: fixed;
  display: flex;
  flex-direction: column;
  width: 360px;
  max-width: calc(100vw - 16px);
  max-height: 70vh;
  overflow: hidden;
  border: 1px solid var(--qriw-border);
  border-radius: 12px;
  background: var(--qriw-surface);
  color: var(--qriw-text);
  box-shadow:
    0 12px 32px rgba(0, 0, 0, 0.18),
    0 2px 8px rgba(0, 0, 0, 0.08);
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
  font-size: 14px;
  line-height: 1.45;
  pointer-events: auto;
  animation: qriw-bubble-in 120ms ease-out;
}

@keyframes qriw-bubble-in {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.qriw-bubble-header {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--qriw-border);
}

.qriw-bubble-title {
  margin: 0;
  color: var(--qriw-muted);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.qriw-close {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--qriw-muted);
  font: inherit;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.qriw-close:hover {
  background: var(--qriw-hover);
  color: var(--qriw-text);
}

.qriw-close:focus-visible {
  outline: 2px solid var(--qriw-focus);
  outline-offset: 2px;
}

.qriw-bubble-body {
  flex: 1 1 auto;
  min-height: 0;
  padding: 12px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.qriw-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.qriw-section-label {
  margin: 0;
  color: var(--qriw-muted);
  font-size: 12px;
  font-weight: 600;
}

.qriw-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 2px;
  margin-left: auto;
}

.qriw-action {
  margin: 0;
  padding: 3px 6px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--qriw-muted);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.qriw-action:hover {
  background: var(--qriw-hover);
  color: var(--qriw-text);
}

.qriw-action:focus-visible {
  outline: 2px solid var(--qriw-focus);
  outline-offset: 2px;
}

.qriw-copy-status {
  color: var(--qriw-accent);
  font-size: 12px;
  font-weight: 600;
}

.qriw-copy-status:empty {
  display: none;
}

.qriw-copy-status[data-state='error'] {
  color: var(--qriw-error);
  font-weight: 400;
}

.qriw-source {
  margin: 0;
  color: var(--qriw-text);
  font-size: 14px;
  line-height: 1.45;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.qriw-source-collapsed {
  max-height: calc(4 * 1.45em);
  overflow: hidden;
}

.qriw-show-more {
  margin: 4px 0 0;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--qriw-accent);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.qriw-show-more:hover {
  text-decoration: underline;
}

.qriw-show-more:focus-visible {
  outline: 2px solid var(--qriw-focus);
  outline-offset: 2px;
}

.qriw-romanization {
  margin: 4px 0 0;
  color: var(--qriw-muted);
  font-size: 12px;
  font-style: italic;
  line-height: 1.45;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.qriw-result {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--qriw-border);
}

.qriw-status {
  margin: 0;
  color: var(--qriw-muted);
  font-size: 12px;
}

.qriw-language-row {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  margin: 0 0 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--qriw-border);
}

.qriw-language-control {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.qriw-language-label {
  color: var(--qriw-muted);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.qriw-language-button {
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 5px 8px;
  overflow: hidden;
  border: 1px solid var(--qriw-border);
  border-radius: 8px;
  background: transparent;
  color: var(--qriw-text);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  text-align: start;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.qriw-language-button:hover {
  background: var(--qriw-hover);
}

.qriw-language-button[aria-expanded='true'] {
  border-color: var(--qriw-accent);
  color: var(--qriw-accent);
}

.qriw-language-button:focus-visible {
  outline: 2px solid var(--qriw-focus);
  outline-offset: 2px;
}

.qriw-swap {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--qriw-muted);
  font: inherit;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.qriw-swap:hover:not(:disabled) {
  background: var(--qriw-hover);
  color: var(--qriw-text);
}

.qriw-swap:focus-visible {
  outline: 2px solid var(--qriw-focus);
  outline-offset: 2px;
}

.qriw-swap:disabled {
  opacity: 0.4;
  cursor: default;
}

.qriw-language-picker {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: -2px 0 12px;
  padding: 8px;
  border: 1px solid var(--qriw-border);
  border-radius: 10px;
  background: var(--qriw-hover);
}

.qriw-picker-search {
  width: 100%;
  margin: 0;
  padding: 6px 8px;
  border: 1px solid var(--qriw-border);
  border-radius: 8px;
  background: var(--qriw-surface);
  color: var(--qriw-text);
  font: inherit;
  font-size: 12px;
}

.qriw-picker-search::placeholder {
  color: var(--qriw-muted);
}

.qriw-picker-search:focus-visible {
  outline: 2px solid var(--qriw-focus);
  outline-offset: 1px;
}

.qriw-picker-list {
  display: flex;
  flex-direction: column;
  gap: 1px;
  max-height: 180px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.qriw-picker-option {
  display: flex;
  align-items: baseline;
  width: 100%;
  margin: 0;
  padding: 6px 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--qriw-text);
  font: inherit;
  font-size: 12px;
  text-align: start;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.qriw-picker-option:hover {
  background: var(--qriw-surface);
}

.qriw-picker-option[aria-selected='true'] {
  color: var(--qriw-accent);
  font-weight: 600;
}

.qriw-picker-option:focus-visible {
  outline: 2px solid var(--qriw-focus);
  outline-offset: -2px;
}

.qriw-picker-names {
  display: flex;
  flex: 1 1 auto;
  flex-wrap: wrap;
  gap: 2px 8px;
  align-items: baseline;
  min-width: 0;
}

.qriw-picker-english {
  overflow-wrap: anywhere;
}

.qriw-picker-native {
  color: var(--qriw-muted);
  font-size: 11px;
  overflow-wrap: anywhere;
}

.qriw-picker-option[aria-selected='true'] .qriw-picker-native {
  color: var(--qriw-accent);
}

.qriw-picker-empty {
  margin: 0;
  padding: 6px 8px;
  color: var(--qriw-muted);
  font-size: 12px;
}

.qriw-translation {
  margin: 0;
  color: var(--qriw-text);
  font-size: 15px;
  line-height: 1.5;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.qriw-error {
  margin: 0;
  color: var(--qriw-error);
  font-size: 13px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.qriw-retry {
  align-self: flex-start;
  margin: 0;
  padding: 6px 12px;
  border: 0;
  border-radius: 8px;
  background: var(--qriw-accent);
  color: var(--qriw-accent-text);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.qriw-retry:hover {
  background: var(--qriw-accent-strong);
}

.qriw-retry:focus-visible {
  outline: 2px solid var(--qriw-focus);
  outline-offset: 2px;
}

.qriw-dictionary {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--qriw-border);
}

.qriw-dictionary-title {
  margin: 0;
  color: var(--qriw-muted);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.qriw-dictionary-entry {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.qriw-part-of-speech {
  margin: 0;
  color: var(--qriw-muted);
  font-size: 12px;
  font-style: italic;
}

.qriw-terms {
  margin: 0;
  color: var(--qriw-text);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.qriw-definitions {
  margin: 0;
  padding-inline-start: 18px;
  color: var(--qriw-text);
  font-size: 13px;
  line-height: 1.45;
}

.qriw-definitions li + li {
  margin-top: 2px;
}

.qriw-bubble-footer {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-top: 1px solid var(--qriw-border);
}

.qriw-never-show {
  margin: 0;
  padding: 3px 6px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--qriw-muted);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.qriw-never-show:hover {
  background: var(--qriw-hover);
  color: var(--qriw-error);
}

.qriw-never-show:focus-visible {
  outline: 2px solid var(--qriw-focus);
  outline-offset: 2px;
}

.qriw-translate-link {
  color: var(--qriw-accent);
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
}

.qriw-translate-link:hover {
  text-decoration: underline;
}

.qriw-translate-link:focus-visible {
  outline: 2px solid var(--qriw-focus);
  outline-offset: 2px;
  border-radius: 4px;
}

@media (prefers-color-scheme: dark) {
  .qriw-root {
    --qriw-surface: #111827;
    --qriw-text: #f9fafb;
    --qriw-muted: #9ca3af;
    --qriw-border: #374151;
    --qriw-hover: #1f2937;
    --qriw-accent: #2dd4bf;
    --qriw-accent-strong: #5eead4;
    --qriw-accent-text: #042f2e;
    --qriw-error: #fca5a5;
    --qriw-focus: #2dd4bf;
  }
}

@media (prefers-reduced-motion: reduce) {
  .qriw-bubble {
    animation: none;
  }

  .qriw-notice {
    animation: none;
  }

  .qriw-icon {
    transition: none;
  }

  .qriw-icon:hover,
  .qriw-icon:active {
    transform: none;
  }
}
`;
