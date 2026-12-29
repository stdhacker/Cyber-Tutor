package com.nitesh.stdhacker;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import androidx.activity.EdgeToEdge;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        Window window = getWindow();
        View decorView = window.getDecorView();
        decorView.setBackgroundColor(Color.parseColor("#0D1117"));

        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, decorView);
        if (controller != null) {
            // Keep status bar & navigation bar icons crisp light on dark #0D1117 obsidian background
            controller.setAppearanceLightStatusBars(false);
            controller.setAppearanceLightNavigationBars(false);
        }

        // Pad the root content view strictly inside system bars + display cutout + keyboard IME
        // so fixed-position drawers/modals (Study Notes, Mobile Sidebar, AI Tutor) never overlap
        // the clock, Dynamic Island, camera cutout, or bottom gesture bar.
        View rootContent = findViewById(android.R.id.content);
        if (rootContent != null) {
            rootContent.setBackgroundColor(Color.parseColor("#0D1117"));
            ViewCompat.setOnApplyWindowInsetsListener(rootContent, (view, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars()
                        | WindowInsetsCompat.Type.displayCutout()
                        | WindowInsetsCompat.Type.ime()
                );
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsetsCompat.CONSUMED;
            });
        }
    }
}
