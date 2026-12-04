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
  all: initial;
  position: fixed;
  inset: 0;
  display: block;
  overflow: visible;
  pointer-events: none;
  direction: ltr;
  text-align: left;
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
  font-size: 14px;
  line-height: 1.45;
  color: #111827;
}

.qriw-root *,
.qriw-root *::before,
.qriw-root *::after {
  box-sizing: border-box;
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
  outline: 2px solid #0f766e;
  outline-offset: 2px;
}

.qriw-icon svg {
  display: block;
  width: 19px;
  height: 19px;
  pointer-events: none;
}

.qriw-bubble {
  position: fixed;
  display: flex;
  flex-direction: column;
  width: 360px;
  max-width: calc(100vw - 16px);
  max-height: 70vh;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #ffffff;
  color: #111827;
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
  border-bottom: 1px solid #e5e7eb;
}

.qriw-bubble-title {
  margin: 0;
  color: #6b7280;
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
  color: #6b7280;
  font: inherit;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.qriw-close:hover {
  background: #f3f4f6;
  color: #111827;
}

.qriw-close:focus-visible {
  outline: 2px solid #0f766e;
  outline-offset: 2px;
}

.qriw-bubble-body {
  flex: 1 1 auto;
  min-height: 0;
  padding: 12px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.qriw-source-label {
  margin: 0 0 6px;
  color: #6b7280;
  font-size: 12px;
}

.qriw-source {
  margin: 0;
  color: #111827;
  font-size: 14px;
  line-height: 1.45;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.qriw-result {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
}

.qriw-status,
.qriw-detected {
  margin: 0;
  color: #6b7280;
  font-size: 12px;
}

.qriw-translation {
  margin: 0;
  color: #111827;
  font-size: 15px;
  line-height: 1.5;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.qriw-error {
  margin: 0;
  color: #b91c1c;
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
  background: #0f766e;
  color: #ffffff;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.qriw-retry:hover {
  background: #115e59;
}

.qriw-retry:focus-visible {
  outline: 2px solid #0f766e;
  outline-offset: 2px;
}

@media (prefers-color-scheme: dark) {
  .qriw-root {
    color: #f9fafb;
  }

  .qriw-bubble {
    border-color: #374151;
    background: #111827;
    color: #f9fafb;
  }

  .qriw-bubble-header {
    border-bottom-color: #374151;
  }

  .qriw-bubble-title,
  .qriw-source-label {
    color: #9ca3af;
  }

  .qriw-close {
    color: #9ca3af;
  }

  .qriw-close:hover {
    background: #1f2937;
    color: #f9fafb;
  }

  .qriw-close:focus-visible {
    outline-color: #2dd4bf;
  }

  .qriw-source {
    color: #f9fafb;
  }

  .qriw-result {
    border-top-color: #374151;
  }

  .qriw-status,
  .qriw-detected {
    color: #9ca3af;
  }

  .qriw-translation {
    color: #f9fafb;
  }

  .qriw-error {
    color: #fca5a5;
  }

  .qriw-retry {
    background: #2dd4bf;
    color: #042f2e;
  }

  .qriw-retry:hover {
    background: #5eead4;
  }

  .qriw-retry:focus-visible {
    outline-color: #2dd4bf;
  }

  .qriw-icon:focus-visible {
    outline-color: #2dd4bf;
  }
}

@media (prefers-reduced-motion: reduce) {
  .qriw-bubble {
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
