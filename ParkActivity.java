package in.estmobility.park.parkingonly;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.widget.FrameLayout;
import android.view.View;
import android.view.WindowInsets;
import android.graphics.Color;
import java.io.*;
public final class ParkActivity extends Activity {
    private WebView scene;
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(244,246,237));
        getWindow().setStatusBarColor(Color.rgb(244,246,237));
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        if(android.os.Build.VERSION.SDK_INT>=35)root.setOnApplyWindowInsetsListener((v,i)->{
            android.graphics.Insets bars=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
            v.setPadding(bars.left,bars.top,bars.right,bars.bottom);
            return i;
        });
        scene=new WebView(this);
        root.addView(scene);
        setContentView(root);
        WebSettings settings=scene.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setBlockNetworkLoads(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(false);
        scene.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest request){return true;}
        });
        scene.loadUrl("file:///android_asset/index.html");
    }
    @Override protected void onPause(){scene.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();scene.onResume();}
    @Override protected void onDestroy(){scene.destroy();super.onDestroy();}
}


