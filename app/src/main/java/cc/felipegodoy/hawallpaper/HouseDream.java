package cc.felipegodoy.hawallpaper;

import android.service.dreams.DreamService;

public class HouseDream extends DreamService {
    private HouseView house;

    @Override
    public void onAttachedToWindow() {
        super.onAttachedToWindow();
        setInteractive(false);
        setFullscreen(true);
        house = new HouseView(this, getSharedPreferences("ha", MODE_PRIVATE).getString("config", null), this::finish);
        setContentView(house);
    }

    @Override
    public void onDetachedFromWindow() {
        house.close();
        super.onDetachedFromWindow();
    }
}
