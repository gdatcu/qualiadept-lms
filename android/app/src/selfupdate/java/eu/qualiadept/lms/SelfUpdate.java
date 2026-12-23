package eu.qualiadept.lms;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * In-app APK updater for the builds published on qualiadept.eu (debug and release build types).
 * Exposes window.QualiAdeptUpdater, used by AndroidAutoUpdateBanner.vue.
 * The Google Play build ("play" build type) compiles src/play/java/.../SelfUpdate.java instead.
 */
final class SelfUpdate {
    private static final String ALLOWED_APK_PREFIX = "https://qualiadept.eu/downloads/app/";

    private SelfUpdate() {
    }

    static void attach(Activity activity, WebView webView) {
        webView.addJavascriptInterface(new AppUpdaterBridge(activity, webView), "QualiAdeptUpdater");
    }

    private static final class AppUpdaterBridge {
        private final Activity activity;
        private final WebView webView;
        private volatile boolean isDownloadingUpdate = false;

        AppUpdaterBridge(Activity activity, WebView webView) {
            this.activity = activity;
            this.webView = webView;
        }

        @JavascriptInterface
        public long getInstalledBuildNumber() {
            try {
                PackageInfo info = activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    return info.getLongVersionCode();
                }
                return info.versionCode;
            } catch (Exception e) {
                return 0L;
            }
        }

        @JavascriptInterface
        public void downloadAndInstallApk(String apkUrl) {
            if (isDownloadingUpdate) return;
            if (apkUrl == null || !apkUrl.startsWith(ALLOWED_APK_PREFIX) || !apkUrl.endsWith(".apk")) {
                emitUpdateEvent("error", 0);
                return;
            }

            isDownloadingUpdate = true;
            emitUpdateEvent("downloading", 0);

            new Thread(() -> {
                HttpURLConnection conn = null;
                try {
                    File outFile = new File(activity.getCacheDir(), "qualiadept-lms-update.apk");
                    if (outFile.exists()) {
                        //noinspection ResultOfMethodCallIgnored
                        outFile.delete();
                    }

                    URL url = new URL(apkUrl);
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(60000);
                    conn.setInstanceFollowRedirects(true);
                    conn.connect();

                    if (conn.getResponseCode() != HttpURLConnection.HTTP_OK) {
                        throw new Exception("HTTP " + conn.getResponseCode());
                    }

                    long totalBytes = conn.getContentLengthLong();
                    long downloaded = 0;
                    int lastPercent = -1;

                    try (InputStream in = conn.getInputStream();
                         FileOutputStream out = new FileOutputStream(outFile)) {
                        byte[] buf = new byte[16384];
                        int len;
                        while ((len = in.read(buf)) != -1) {
                            out.write(buf, 0, len);
                            downloaded += len;
                            if (totalBytes > 0) {
                                int pct = (int) Math.min(100, (downloaded * 100) / totalBytes);
                                if (pct != lastPercent) {
                                    lastPercent = pct;
                                    emitUpdateEvent("downloading", pct);
                                }
                            }
                        }
                    }

                    emitUpdateEvent("installing", 100);

                    Uri contentUri = FileProvider.getUriForFile(
                            activity,
                            activity.getPackageName() + ".fileprovider",
                            outFile
                    );
                    Intent installIntent = new Intent(Intent.ACTION_VIEW);
                    installIntent.setDataAndType(contentUri, "application/vnd.android.package-archive");
                    installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);

                    activity.runOnUiThread(() -> activity.startActivity(installIntent));
                } catch (Exception e) {
                    emitUpdateEvent("error", 0);
                } finally {
                    if (conn != null) conn.disconnect();
                    isDownloadingUpdate = false;
                }
            }).start();
        }

        private void emitUpdateEvent(String status, int progress) {
            final String js = "window.dispatchEvent(new CustomEvent('qualiadept-apk-update',{detail:{status:'"
                    + status + "',progress:" + progress + "}}));";
            activity.runOnUiThread(() -> webView.evaluateJavascript(js, null));
        }
    }
}
