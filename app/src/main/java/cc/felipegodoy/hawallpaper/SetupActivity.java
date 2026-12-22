package cc.felipegodoy.hawallpaper;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.ConnectivityManager;
import android.net.LinkAddress;
import android.net.LinkProperties;
import android.net.Network;
import android.os.Bundle;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;

import java.net.Inet4Address;

public class SetupActivity extends Activity {
    private static final int QR_WHITE = 0xfff4f6fa, SOFT = 0xffc9cde0;
    private static final int IDLE_MS = 5 * 60 * 1000;
    private FrameLayout root;
    private HouseView house;
    private TextView badge;
    private final Runnable letSleep = () -> getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    private ImageView qr;
    private TextView address, status, help, adjust;
    private boolean menu;
    private SetupServer server;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout row = new LinearLayout(this);
        row.setGravity(Gravity.CENTER);
        row.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,
                new int[] {0xff0b1030, 0xff141a45, 0xff2a2658}));
        qr = new ImageView(this);
        qr.setBackground(rounded(QR_WHITE, 28));
        qr.setClipToOutline(true);
        row.addView(qr, new LinearLayout.LayoutParams(dp(340), dp(340)));
        LinearLayout column = new LinearLayout(this);
        column.setOrientation(LinearLayout.VERTICAL);
        column.setPadding(dp(48), 0, 0, 0);
        row.addView(column, new LinearLayout.LayoutParams(dp(460), -2));
        status = line(column, 17, 600, 0);
        status.setPadding(dp(16), dp(7), dp(18), dp(7));
        status.setCompoundDrawablePadding(dp(8));
        status.setGravity(Gravity.CENTER_VERTICAL);
        line(column, 44, 600, 16).setText("HA Wallpaper");
        help = line(column, 22, 400, 10);
        help.setTextColor(SOFT);
        adjust = line(column, 18, 600, 20);
        adjust.setText(R.string.adjust);
        adjust.setPadding(dp(20), dp(10), dp(20), dp(10));
        adjust.setFocusable(true);
        adjust.setOnFocusChangeListener((view, focused) -> paintAdjust(focused));
        paintAdjust(false);
        adjust.setOnClickListener(view -> openMenu());
        adjust.setVisibility(View.GONE);
        address = line(column, 15, 700, 22);
        address.setTextColor(SOFT);
        TextView network = line(column, 15, 400, 14);
        network.setTextColor(SOFT);
        network.setText(R.string.same_network);
        root = new FrameLayout(this);
        root.addView(row);
        setContentView(root);
    }

    private void paintAdjust(boolean focused) {
        adjust.setBackground(rounded(focused ? QR_WHITE : 0x33ffffff, 24));
        adjust.setTextColor(focused ? 0xff141a28 : QR_WHITE);
    }

    private void openMenu() {
        if (house != null) return;
        menu = true;
        house = new HouseView(this, getSharedPreferences("ha", MODE_PRIVATE).getString("config", null), this::hidePreview);
        root.addView(house, new FrameLayout.LayoutParams(-1, -1));
        house.menu(true);
        stayAwake();
    }

    private void stayAwake() {
        // Sin esto el salvapantallas cortaría la edición; tras un rato sin cambios vuelve a lo normal.
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        root.removeCallbacks(letSleep);
        root.postDelayed(letSleep, IDLE_MS);
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        String key = null;
        if (menu && house != null) switch (event.getKeyCode()) {
            case KeyEvent.KEYCODE_DPAD_UP: key = "up"; break;
            case KeyEvent.KEYCODE_DPAD_DOWN: key = "down"; break;
            case KeyEvent.KEYCODE_DPAD_LEFT: key = "left"; break;
            case KeyEvent.KEYCODE_DPAD_RIGHT:
            case KeyEvent.KEYCODE_DPAD_CENTER:
            case KeyEvent.KEYCODE_ENTER: key = "right"; break;
        }
        if (key == null) return super.dispatchKeyEvent(event);
        if (event.getAction() == KeyEvent.ACTION_DOWN) {
            stayAwake();
            HouseView source = house;
            boolean ok = event.getKeyCode() == KeyEvent.KEYCODE_DPAD_CENTER || event.getKeyCode() == KeyEvent.KEYCODE_ENTER;
            if (!ok || event.getRepeatCount() == 0) source.key(key, config -> {
                // Si el teléfono tomó el control, manda lo del teléfono.
                if (menu && house == source)
                    getSharedPreferences("ha", MODE_PRIVATE).edit().putString("config", config).apply();
            });
        }
        return true;
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    private GradientDrawable rounded(int color, int radius) {
        GradientDrawable shape = new GradientDrawable();
        shape.setColor(color);
        shape.setCornerRadius(dp(radius));
        return shape;
    }

    private TextView line(LinearLayout column, int size, int weight, int top) {
        TextView text = text(size, weight);
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-2, -2);
        params.topMargin = dp(top);
        column.addView(text, params);
        return text;
    }

    private TextView text(int size, int weight) {
        TextView text = new TextView(this);
        text.setTextSize(size);
        text.setTextColor(QR_WHITE);
        text.setTypeface(new Typeface.Builder(getAssets(), "figtree.ttf")
                .setFontVariationSettings("'wght' " + weight).build());
        return text;
    }

    private void showStatus(String text, int background, int color, int icon) {
        status.setText(text);
        status.setTextColor(color);
        status.setBackground(rounded(background, 24));
        status.setCompoundDrawablesRelativeWithIntrinsicBounds(icon, 0, 0, 0);
    }

    @Override
    protected void onStart() {
        super.onStart();
        SharedPreferences prefs = getSharedPreferences("ha", MODE_PRIVATE);
        boolean saved = prefs.contains("url") && prefs.contains("token");
        showStatus(getString(saved ? R.string.checking : R.string.not_connected), 0x33ffffff, QR_WHITE, 0);
        help.setText(saved ? R.string.scan_configure : R.string.scan_connect);
        ConnectivityManager cm = getSystemService(ConnectivityManager.class);
        Network network = cm.getActiveNetwork();
        LinkProperties links = network == null ? null : cm.getLinkProperties(network);
        if (links != null) {
            for (LinkAddress link : links.getLinkAddresses()) {
                if (link.getAddress() instanceof Inet4Address) {
                    server = new SetupServer(link.getAddress(), prefs, this);
                    server.start();
                    return;
                }
            }
        }
        address.setText(R.string.no_network);
    }

    void ready(SetupServer source, String url) throws Exception {
        BitMatrix matrix = new QRCodeWriter().encode(url, BarcodeFormat.QR_CODE, 768, 768);
        int[] pixels = new int[768 * 768];
        for (int i = 0; i < pixels.length; i++)
            pixels[i] = matrix.get(i % 768, i / 768) ? 0xff0b1030 : QR_WHITE;
        Bitmap bitmap = Bitmap.createBitmap(pixels, 768, 768, Bitmap.Config.ARGB_8888);
        runOnUiThread(() -> {
            if (server != source) return;
            qr.setImageBitmap(bitmap);
            address.setText(url);
        });
    }

    void failed(SetupServer source) {
        runOnUiThread(() -> {
            if (server == source) address.setText(R.string.no_network);
        });
    }

    /** error es null cuando Home Assistant respondió bien. */
    void checked(SetupServer source, String error) {
        runOnUiThread(() -> {
            if (server != source) return;
            if (error == null) {
                showStatus(getString(R.string.connected), 0xff1b7f4b, 0xffffffff, R.drawable.check);
                adjust.setVisibility(View.VISIBLE);
                adjust.requestFocus();
                help.setText(R.string.scan_configure);
            } else {
                showStatus(getString(R.string.no_connection), 0xffff9270, 0xff2a0d04, 0);
                adjust.setVisibility(View.GONE);
                help.setText(error + " " + getString(R.string.scan_fix));
            }
        });
    }

    /** Muestra en la tele lo que se edita en el teléfono, guardado o no. */
    void preview(SetupServer source, String config, boolean saved) {
        runOnUiThread(() -> {
            if (server != source) return;
            if (menu) hidePreview(); // el teléfono toma el control
            if (house == null) {
                house = new HouseView(this, config, this::hidePreview);
                badge = text(13, 600);
                badge.setPadding(dp(14), dp(3), dp(14), dp(3));
                root.addView(house, new FrameLayout.LayoutParams(-1, -1));
                FrameLayout.LayoutParams top = new FrameLayout.LayoutParams(-2, -2, Gravity.TOP | Gravity.CENTER_HORIZONTAL);
                top.topMargin = dp(2);
                root.addView(badge, top);
            } else house.show(config);
            badge.setText(saved ? R.string.saved : R.string.preview);
            badge.setTextColor(saved ? 0xffffffff : 0xff141a28);
            badge.setBackground(rounded(saved ? 0xff1b7f4b : QR_WHITE, 14));
            stayAwake();
        });
    }

    void closePreview(SetupServer source) {
        runOnUiThread(() -> {
            if (server == source) hidePreview();
        });
    }

    private void hidePreview() {
        if (house == null) return;
        menu = false;
        if (badge != null) root.removeView(badge);
        badge = null;
        house.close();
        house = null;
        root.removeCallbacks(letSleep);
        letSleep.run();
    }

    @Override
    public void onBackPressed() {
        if (house != null) hidePreview();
        else super.onBackPressed();
    }

    @Override
    protected void onStop() {
        hidePreview();
        if (server != null) server.close();
        server = null;
        qr.setImageDrawable(null);
        address.setText("");
        super.onStop();
    }
}
