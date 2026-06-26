import { useSyncExternalStore } from 'react'
import audioManager from '../audioManager'

/**
 * useMusicPlayer — React hook bridge to the global audio manager.
 *
 * Uses useSyncExternalStore for tear-free concurrent mode reads.
 * This hook never creates Audio instances — it only reads/controls
 * the singleton from audioManager.js.
 *
 * @returns {{ isPlaying: boolean, toggle: Function, pause: Function, tryPlay: Function }}
 */
export function useMusicPlayer() {
  const isPlaying = useSyncExternalStore(
    audioManager.subscribe,
    audioManager.getSnapshot,
    audioManager.getSnapshot // SSR fallback (always false since Audio doesn't exist server-side)
  )

  return {
    isPlaying,
    toggle: audioManager.toggle,
    pause: audioManager.pause,
    tryPlay: audioManager.tryPlay,
  }
}
