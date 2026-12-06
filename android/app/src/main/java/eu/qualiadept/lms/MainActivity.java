package eu.qualiadept.lms;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.content.FileProvider;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

public class MainActivity extends BridgeActivity {
    private static final String ALLOWED_APK_PREFIX = "https://qualiadept.eu/downloads/app/";
    private volatile boolean isDownloadingUpdate = false;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (this.bridge != null && this.bridge.getWebView() != null) {
            WebView webView = this.bridge.getWebView();

            // Enable first- and third-party cookies so Kinde OAuth sessions persist cleanly in WebView
            CookieManager cookieManager = CookieManager.getInstance();
            cookieManager.setAcceptCookie(true);
            cookieManager.setAcceptThirdPartyCookies(webView, true);

            // Expose safe native in-app APK updater bridge
            webView.addJavascriptInterface(new AppUpdaterBridge(webView), "QualiAdeptUpdater");

            webView.setWebViewClient(new BridgeWebViewClient(this.bridge) {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    Uri url = request.getUrl();
                    String currentUrl = view.getUrl();
                    boolean isFromExternalOrigin = currentUrl != null && !currentUrl.startsWith("https://localhost");

                    // Android WebView skips shouldInterceptRequest on cross-origin 302 redirects to
                    // Capacitor's virtual https://localhost origin (e.g. Kinde OAuth callback).
                    // Re-issuing as a top-level loadUrl routes cleanly through WebViewLocalServer.
                    if (url != null
                            && request.isForMainFrame()
                            && "localhost".equalsIgnoreCase(url.getHost())
                            && (request.isRedirect() || isFromExternalOrigin)) {
                        view.loadUrl(url.toString());
                        return true;
                    }

                    return super.shouldOverrideUrlLoading(view, request);
                }
            });
        }

        // Navigate back inside the app instead of immediately exiting on Android Back press
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = bridge != null ? bridge.getWebView() : null;
                if (webView != null && webView.canGoBack()) {
                    String currentUrl = webView.getUrl();
                    boolean isHome = currentUrl != null
                            && (currentUrl.equals("https://localhost/ro/")
                                || currentUrl.equals("https://localhost/en/")
                                || currentUrl.equals("https://localhost/"));
                    if (!isHome) {
                        webView.goBack();
                        return;
                    }
                }
                moveTaskToBack(true);
            }
        });
    }

    private class AppUpdaterBridge {
        private final WebView webView;

        AppUpdaterBridge(WebView webView) {
            this.webView = webView;
        }

        @JavascriptInterface
        public long getInstalledBuildNumber() {
            try {
                PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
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
                    File outFile = new File(getCacheDir(), "qualiadept-lms-update.apk");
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
                            MainActivity.this,
                            getPackageName() + ".fileprovider",
                            outFile
                    );
                    Intent installIntent = new Intent(Intent.ACTION_VIEW);
                    installIntent.setDataAndType(contentUri, "application/vnd.android.package-archive");
                    installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);

                    runOnUiThread(() -> startActivity(installIntent));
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
            runOnUiThread(() -> webView.evaluateJavascript(js, null));
        }
    }
}
