/**
 * audioManager.js — Singleton Global Audio Manager
 *
 * Creates exactly ONE Audio instance for the entire application lifetime.
 * Lives outside React's lifecycle to prevent:
 *  - Duplicate audio objects from StrictMode double-mount
 *  - Audio restarting during page transitions
 *  - Memory leaks from orphaned Audio instances
 *
 * Mobile Autoplay Strategy:
 *  1. On first call to tryPlay(), attempt audio.play()
 *  2. If browser rejects (no user gesture), set pendingPlay = true
 *  3. Global interaction listeners (click/touchstart/keydown) will catch
 *     the NEXT user gesture and start playback automatically
 *  4. This means any tap on the LockScreen keypad, unlock button, or
 *     anywhere on the page will seamlessly trigger music — no extra
 *     "Play Music" button required
 */

// ─── Singleton Audio Instance ────────────────────────────────────────────────
const audio = new Audio('/music.mp3')
audio.loop = true
audio.volume = 0.5
audio.preload = 'metadata'

// ─── Internal State ──────────────────────────────────────────────────────────
let pendingPlay = false
let interactionListenersAttached = false
const listeners = new Set()

// ─── Notify React subscribers ────────────────────────────────────────────────
function notifyListeners() {
  listeners.forEach((fn) => {
    try {
      fn()
    } catch {
      // Swallow errors in subscriber callbacks
    }
  })
}

// ─── Track audio events for reactive state ───────────────────────────────────
audio.addEventListener('play', notifyListeners)
audio.addEventListener('pause', notifyListeners)
audio.addEventListener('ended', notifyListeners)

// ─── Global Interaction Handler ──────────────────────────────────────────────
// Catches the first user gesture on mobile browsers when autoplay was blocked.
// Once audio starts, the listeners are removed to avoid unnecessary overhead.
function handleUserInteraction() {
  if (!pendingPlay) return

  audio
    .play()
    .then(() => {
      pendingPlay = false
      removeInteractionListeners()
      notifyListeners()
    })
    .catch(() => {
      // Still blocked — keep listeners for next gesture
    })
}

function attachInteractionListeners() {
  if (interactionListenersAttached) return
  interactionListenersAttached = true

  window.addEventListener('click', handleUserInteraction, { passive: true })
  window.addEventListener('touchstart', handleUserInteraction, { passive: true })
  window.addEventListener('keydown', handleUserInteraction, { passive: true })
}

function removeInteractionListeners() {
  if (!interactionListenersAttached) return
  interactionListenersAttached = false

  window.removeEventListener('click', handleUserInteraction)
  window.removeEventListener('touchstart', handleUserInteraction)
  window.removeEventListener('keydown', handleUserInteraction)
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Attempt to play audio. If the browser blocks it (no user gesture),
 * the pendingPlay flag is set so the next user interaction will trigger
 * playback automatically.
 */
function tryPlay() {
  const promise = audio.play()
  if (promise !== undefined) {
    promise
      .then(() => {
        pendingPlay = false
        removeInteractionListeners()
        notifyListeners()
      })
      .catch(() => {
        // Autoplay blocked — queue for next user gesture
        pendingPlay = true
        attachInteractionListeners()
        notifyListeners()
      })
  }
}

/**
 * Pause audio and clear any pending play request.
 */
function pause() {
  pendingPlay = false
  audio.pause()
  notifyListeners()
}

/**
 * Toggle between play and pause.
 */
function toggle() {
  if (audio.paused) {
    tryPlay()
  } else {
    pause()
  }
}

/**
 * Returns true if audio is currently playing.
 */
function getIsPlaying() {
  return !audio.paused
}

/**
 * Returns a snapshot for useSyncExternalStore.
 */
function getSnapshot() {
  return !audio.paused
}

/**
 * Subscribe to play/pause state changes.
 * Compatible with React's useSyncExternalStore.
 * @param {Function} listener - Callback invoked on state change
 * @returns {Function} Unsubscribe function
 */
function subscribe(listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * Clean up everything. Call only if the entire app is being destroyed.
 */
function destroy() {
  pause()
  removeInteractionListeners()
  listeners.clear()
  audio.removeEventListener('play', notifyListeners)
  audio.removeEventListener('pause', notifyListeners)
  audio.removeEventListener('ended', notifyListeners)
  audio.src = ''
}

const audioManager = {
  tryPlay,
  pause,
  toggle,
  getIsPlaying,
  getSnapshot,
  subscribe,
  destroy,
}

export default audioManager
