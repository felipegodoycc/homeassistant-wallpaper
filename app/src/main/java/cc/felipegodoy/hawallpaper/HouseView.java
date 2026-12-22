package cc.felipegodoy.hawallpaper;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.view.KeyEvent;
import android.view.ViewGroup;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.util.function.Consumer;

/** La casa en pantalla, para el salvapantallas y la vista previa. */
final class HouseView extends WebView {
    private String config;
    private boolean ready, menu;

    /** config es JSON, o null para usar la propuesta automática. */
    HouseView(Context context, String config, Runnable onCrash) {
        super(context);
        this.config = config;
        setBackgroundColor(Color.BLACK);
        setHorizontalScrollBarEnabled(false);
        setVerticalScrollBarEnabled(false);
        getSettings().setJavaScriptEnabled(true);
        setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String page) {
                SharedPreferences prefs = context.getSharedPreferences("ha", Context.MODE_PRIVATE);
                String url = prefs.getString("url", null);
                String token = prefs.getString("token", null);
                ready = true;
                evaluateJavascript(url != null && token != null
                        ? "conectar(" + JSONObject.quote(url) + "," + JSONObject.quote(token) + "," + quoted() + ")"
                        : "sinConfigurar()", null);
                if (menu) menu(true);
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                onCrash.run();
                return true;
            }
        });
        loadUrl("file:///android_asset/index.html");
    }

    void show(String newConfig) {
        config = newConfig;
        if (ready) evaluateJavascript("mostrar(" + quoted() + ")", null);
    }

    static boolean isOk(KeyEvent event) {
        return event.getKeyCode() == KeyEvent.KEYCODE_DPAD_CENTER || event.getKeyCode() == KeyEvent.KEYCODE_ENTER;
    }

    /** El nombre que usa el menú para la tecla, o null si no es suya. */
    static String menuKey(KeyEvent event) {
        switch (event.getKeyCode()) {
            case KeyEvent.KEYCODE_DPAD_UP: return "up";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "down";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "left";
            case KeyEvent.KEYCODE_DPAD_RIGHT:
            case KeyEvent.KEYCODE_DPAD_CENTER:
            case KeyEvent.KEYCODE_ENTER: return "right";
            default: return null;
        }
    }

    void menu(boolean open) {
        menu = open;
        if (ready) evaluateJavascript("menu(" + open + ")", null);
    }

    /** changed recibe la configuración nueva solo si la tecla cambió algo. */
    void key(String name, Consumer<String> changed) {
        if (ready) evaluateJavascript("tecla('" + name + "')", value -> {
            if (value != null && value.startsWith("{")) {
                config = value;
                changed.accept(value);
            }
        });
    }

    private String quoted() {
        return config == null ? "null" : JSONObject.quote(config);
    }

    void close() {
        ViewGroup parent = (ViewGroup) getParent();
        if (parent != null) parent.removeView(this);
        destroy();
    }
}
