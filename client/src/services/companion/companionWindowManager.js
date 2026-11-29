/**
 * Companion Window Manager
 *
 * Manages the lifecycle of the detachable, always-on-top Document Picture-in-Picture
 * (DPiP) window for Hastivo Spatial Floating Companion HUD.
 *
 * Supports:
 * - W3C Document Picture-in-Picture API (`window.documentPictureInPicture`)
 * - Fallback to standalone popup (`window.open`)
 * - Bidirectional synchronization across windows via BroadcastChannel
 * - Stylesheet and font copying into child window DOM
 */

class CompanionWindowManager {
  constructor() {
    this.pipWindow = null;
    this.channel =
      typeof window !== "undefined" && "BroadcastChannel" in window
        ? new BroadcastChannel("hastivo_companion")
        : null;
    this.listeners = new Set();

    if (this.channel) {
      this.channel.onmessage = (event) => {
        this.notifyListeners(event.data);
      };
    }
  }

  /**
   * Checks whether the current browser supports Document Picture-in-Picture.
   */
  isSupported() {
    return typeof window !== "undefined" && "documentPictureInPicture" in window;
  }

  /**
   * Returns whether a companion window is currently open.
   */
  isOpen() {
    return !!this.pipWindow && !this.pipWindow.closed;
  }

  /**
   * Subscribe to companion events (e.g. speech recognized, gloss emitted, mode toggle)
   */
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notifyListeners(data) {
    this.listeners.forEach((fn) => {
      try {
        fn(data);
      } catch {}
    });
  }

  /**
   * Broadcast message to companion window or parent tab
   */
  broadcast(type, payload = {}) {
    if (this.channel) {
      this.channel.postMessage({ type, payload, timestamp: Date.now() });
    }
  }

  /**
   * Copies all styles and links from the parent document into the child window.
   */
  copyStyles(targetDoc) {
    const head = targetDoc.head;
    document.querySelectorAll("style, link[rel='stylesheet']").forEach((el) => {
      head.appendChild(el.cloneNode(true));
    });

    // Ensure theme and typography classes exist on body
    targetDoc.body.className =
      document.body.className +
      " bg-background text-foreground overflow-hidden selection:bg-coral selection:text-charcoal";
  }

  /**
   * Requests and opens the Document PiP window or popup window.
   */
  async requestCompanionWindow({ width = 640, height = 440 } = {}) {
    if (this.isOpen()) {
      this.pipWindow.focus();
      return this.pipWindow;
    }

    if (this.isSupported()) {
      try {
        this.pipWindow = await window.documentPictureInPicture.requestWindow({
          width,
          height,
        });

        this.copyStyles(this.pipWindow.document);

        this.pipWindow.addEventListener("pagehide", () => {
          this.pipWindow = null;
          this.broadcast("COMPANION_CLOSED");
        });

        this.broadcast("COMPANION_OPENED");
        return this.pipWindow;
      } catch (err) {
        console.warn("[COMPANION-DPIP] Fallback to window.open:", err.message);
      }
    }

    // Fallback to standard popup window
    const left = window.screen.availWidth - width - 40;
    const top = 60;
    this.pipWindow = window.open(
      "/hastivo/companion?mode=standalone",
      "HastivoCompanionHUD",
      `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=no,status=no`,
    );

    if (this.pipWindow) {
      this.pipWindow.focus();
      this.broadcast("COMPANION_OPENED");
    }

    return this.pipWindow;
  }

  /**
   * Closes the active companion window.
   */
  close() {
    if (this.isOpen()) {
      this.pipWindow.close();
      this.pipWindow = null;
      this.broadcast("COMPANION_CLOSED");
    }
  }
}

export const companionManager = new CompanionWindowManager();
