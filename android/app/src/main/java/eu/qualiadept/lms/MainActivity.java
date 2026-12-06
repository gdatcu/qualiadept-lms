package eu.qualiadept.lms;

import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.getWebView().setWebViewClient(new BridgeWebViewClient(this.bridge) {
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
    }
}
