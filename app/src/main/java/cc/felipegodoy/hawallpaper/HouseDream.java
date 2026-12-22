package cc.felipegodoy.hawallpaper;

import android.content.SharedPreferences;
import android.service.dreams.DreamService;
import android.view.KeyEvent;

public class HouseDream extends DreamService {
    private static final int MENU_MS = 60 * 1000;
    private final Runnable closeMenu = () -> showMenu(false);
    private HouseView house;
    private boolean menu;

    @Override
    public void onAttachedToWindow() {
        super.onAttachedToWindow();
        setInteractive(false);
        setFullscreen(true);
        house = new HouseView(this, prefs().getString("config", null), this::finish);
        setContentView(house);
    }

    private SharedPreferences prefs() {
        return getSharedPreferences("ha", MODE_PRIVATE);
    }

    private void showMenu(boolean open) {
        menu = open;
        house.menu(open);
        keepMenu();
    }

    /** El menú no se mueve: en un salvapantallas no puede quedar abierto. */
    private void keepMenu() {
        house.removeCallbacks(closeMenu);
        if (menu) house.postDelayed(closeMenu, MENU_MS);
    }

    /** OK abre los ajustes; con el menú cerrado, cualquier otra tecla sale como siempre. */
    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        boolean down = event.getAction() == KeyEvent.ACTION_DOWN;
        if (house == null) return super.dispatchKeyEvent(event);
        if (!menu) {
            // Soltar o mantener una tecla no despierta: puede ser la que cerró el menú.
            if (!down || event.getRepeatCount() > 0) return true;
            if (!HouseView.isOk(event) || !prefs().contains("token")) return super.dispatchKeyEvent(event);
            showMenu(true);
            return true;
        }
        String key = HouseView.menuKey(event);
        if (key == null && event.getKeyCode() != KeyEvent.KEYCODE_BACK) return super.dispatchKeyEvent(event);
        if (!down) return true;
        if (key == null) {
            showMenu(false);
        } else if (!HouseView.isOk(event) || event.getRepeatCount() == 0) {
            keepMenu();
            house.key(key, config -> prefs().edit().putString("config", config).apply());
        }
        return true;
    }

    @Override
    public void onDetachedFromWindow() {
        house.removeCallbacks(closeMenu);
        house.close();
        house = null;
        super.onDetachedFromWindow();
    }
}
