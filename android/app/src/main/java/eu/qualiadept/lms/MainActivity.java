package eu.qualiadept.lms;

import android.net.Uri;
import android.os.Bundle;
import android.webkit.CookieManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (this.bridge != null && this.bridge.getWebView() != null) {
            WebView webView = this.bridge.getWebView();

            // Enable first- and third-party cookies so Kinde OAuth sessions persist cleanly in WebView
            CookieManager cookieManager = CookieManager.getInstance();
            cookieManager.setAcceptCookie(true);
            cookieManager.setAcceptThirdPartyCookies(webView, true);

            // In-app APK updater (window.QualiAdeptUpdater): only in the qualiadept.eu build.
            // The Google Play build uses the empty SelfUpdate in src/play/java.
            SelfUpdate.attach(this, webView);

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
}
