package eu.qualiadept.lms;

import android.app.Activity;
import android.webkit.WebView;

/**
 * Google Play build: no in-app updater. Apps on Google Play may only be updated through
 * Google Play (Device and Network Abuse policy), so window.QualiAdeptUpdater is not exposed
 * and AndroidAutoUpdateBanner.vue stays hidden.
 */
final class SelfUpdate {
    private SelfUpdate() {
    }

    static void attach(Activity activity, WebView webView) {
        // Intentionally empty: updates come from Google Play.
    }
}
