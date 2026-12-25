let answer: Promise<boolean> | undefined;

/** Resolves when the first view has loaded and the browser has a quiet moment. */
export function settled() {
  return new Promise<void>((resolve) => {
    // Safari has no idle callback.
    const rest = () =>
      'requestIdleCallback' in window ? requestIdleCallback(() => resolve(), { timeout: 1500 }) : setTimeout(resolve, 200);
    if (document.readyState === 'complete') rest();
    else window.addEventListener('load', rest, { once: true });
  });
}

/**
 * Waits for the page to settle, then tells whether live drawings may run. The illustrations stay
 * without WebGL 2, without a graphics card, and for visitors saving data.
 */
export function canRender3d() {
  answer ??= settled().then(() => {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (connection?.saveData) return false;
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  });
  return answer;
}
