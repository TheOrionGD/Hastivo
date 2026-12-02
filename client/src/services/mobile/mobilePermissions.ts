import { Capacitor } from "@capacitor/core";
import { Camera, CameraPermissionType } from "@capacitor/camera";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SplashScreen } from "@capacitor/splash-screen";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Network } from "@capacitor/network";
import { Device } from "@capacitor/device";
import { App } from "@capacitor/app";

/**
 * Hastivo Mobile Native Bridge & Automatic Permission Lifecycle Service
 * Handles seamless camera, microphone, network, and audio permissions on Android / iOS
 */

class MobilePermissionsService {
  private isNative = Capacitor.isNativePlatform();

  /**
   * Initializes mobile environment, theme bar styling, and automatically requests necessary permissions
   */
  async initMobileApp(): Promise<void> {
    if (!this.isNative) {
      // Running in browser/PWA mode: auto-request web media permissions when interacting
      return;
    }

    try {
      // 1. Hide splash screen smoothly
      await SplashScreen.hide();

      // 2. Style status bar to match Hastivo dark theme
      await StatusBar.setStyle({ style: Style.Dark });
      await StatusBar.setBackgroundColor({ color: "#17191E" });
      await StatusBar.setOverlaysWebView({ overlay: false });

      // 3. Monitor network state changes
      Network.addListener("networkStatusChange", (status) => {
        if (!status.connected) {
          console.warn("[Hastivo Mobile] Device is currently offline.");
        }
      });

      // 4. Request critical hardware permissions upfront (Camera for Sign-to-Text Studio)
      await this.requestCameraPermission();

      // 5. Handle hardware back button navigation
      App.addListener("backButton", ({ canGoBack }) => {
        if (canGoBack) {
          window.history.back();
        } else {
          App.exitApp();
        }
      });

      console.log("[Hastivo Mobile] Native hardware and permissions initialized successfully.");
    } catch (err) {
      console.warn("[Hastivo Mobile] Mobile initialization warning:", err);
    }
  }

  /**
   * Automatically inspects and requests Camera permissions for real-time sign detection
   */
  async requestCameraPermission(): Promise<boolean> {
    if (!this.isNative) {
      // Web browser navigator.mediaDevices API check
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          stream.getTracks().forEach((track) => track.stop());
          return true;
        }
      } catch (e) {
        console.warn("[Hastivo Web] Camera permission rejected or unavailable:", e);
      }
      return false;
    }

    try {
      const status = await Camera.checkPermissions();
      if (status.camera === "granted") {
        return true;
      }
      const request = await Camera.requestPermissions({ permissions: ["camera"] });
      return request.camera === "granted";
    } catch (err) {
      console.error("[Hastivo Mobile] Failed to request camera permission:", err);
      return false;
    }
  }

  /**
   * Automatically requests microphone permissions for Speech-to-Sign studio
   */
  async requestMicrophonePermission(): Promise<boolean> {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
        return true;
      }
    } catch (err) {
      console.warn("[Hastivo Audio] Microphone access not granted:", err);
    }
    return false;
  }

  /**
   * Haptic feedback helper for mobile touch interactions
   */
  async triggerHapticFeedback(style: ImpactStyle = ImpactStyle.Light): Promise<void> {
    if (this.isNative) {
      try {
        await Haptics.impact({ style });
      } catch {
        // Fallback or ignore
      }
    }
  }

  /**
   * Get device telemetry metadata
   */
  async getDeviceInfo() {
    if (!this.isNative) {
      return { platform: "web", isNative: false };
    }
    const info = await Device.getInfo();
    return { ...info, isNative: true };
  }
}

export const mobilePermissions = new MobilePermissionsService();
