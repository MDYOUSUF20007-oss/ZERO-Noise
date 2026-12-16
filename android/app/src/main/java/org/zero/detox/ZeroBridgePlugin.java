package org.zero.detox;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.util.Log;
import androidx.core.content.pm.ShortcutInfoCompat;
import androidx.core.content.pm.ShortcutManagerCompat;
import androidx.core.graphics.drawable.IconCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

import org.zero.detox.schedule.ScheduleAlarmManager;
import org.zero.detox.widget.ZeroWidgetUpdater;

@CapacitorPlugin(name = "ZeroBridge")
public class ZeroBridgePlugin extends Plugin {
    private static final String TAG = "ZeroBridgePlugin";

    public static final String OFFICIAL_AUTHOR_GITHUB = "MDYOUSUF20007-oss";
    public static final String OFFICIAL_AUTHOR_KOFI = "https://ko-fi.com/mdyousuf2620";
    public static final String OFFICIAL_AUTHOR_SUPPORT_EMAIL = "mdyousuf982007@proton.me";
    public static final String OFFICIAL_AUTHOR_SHA256 = "4f6d1d95365a4666d49dda4217353ca05064329573420607ac54534963a91213";

    public static final String PREFS_NAME = "zero_shared_prefs";
    public static final String KEY_ROUTINES_JSON = "zero_recurring_schedules_json";

    public static boolean isAuthorIntegrityValid() {
        try {
            String payload = OFFICIAL_AUTHOR_GITHUB + "|" + OFFICIAL_AUTHOR_KOFI + "|" + OFFICIAL_AUTHOR_SUPPORT_EMAIL;
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(payload.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return OFFICIAL_AUTHOR_SHA256.equalsIgnoreCase(hexString.toString())
                && "MDYOUSUF20007-oss".equals(OFFICIAL_AUTHOR_GITHUB)
                && "https://ko-fi.com/mdyousuf2620".equals(OFFICIAL_AUTHOR_KOFI)
                && "mdyousuf982007@proton.me".equals(OFFICIAL_AUTHOR_SUPPORT_EMAIL);
        } catch (Throwable t) {
            Log.e(TAG, "SHA-256 computation failed", t);
            return false;
        }
    }

    @PluginMethod
    public void verifyAuthorIntegrity(PluginCall call) {
        boolean valid = isAuthorIntegrityValid();
        JSObject ret = new JSObject();
        ret.put("valid", valid);
        ret.put("author", OFFICIAL_AUTHOR_GITHUB);
        ret.put("kofi", OFFICIAL_AUTHOR_KOFI);
        ret.put("supportEmail", OFFICIAL_AUTHOR_SUPPORT_EMAIL);
        call.resolve(ret);
    }

    @PluginMethod
    public void syncRoutinesToNative(PluginCall call) {
        String routinesJson = call.getString("routinesJson");
        if (routinesJson == null) {
            routinesJson = "[]";
        }
        try {
            Context ctx = getContext();
            if (ctx != null) {
                ScheduleAlarmManager.saveAndReschedule(ctx, routinesJson);
                ZeroWidgetUpdater.requestAllUpdates(ctx);
            }
            JSObject ret = new JSObject();
            ret.put("success", true);
            call.resolve(ret);
        } catch (Exception e) {
            Log.e(TAG, "Failed to persist routines to SharedPreferences", e);
            call.reject("Failed to sync routines to native", e);
        }
    }

    @PluginMethod
    public void exitApp(PluginCall call) {
        try {
            if (getActivity() != null) {
                getActivity().finishAffinity();
            }
            call.resolve();
        } catch (Exception e) {
            Log.e(TAG, "Failed to exit app", e);
            call.reject("Could not exit app", e);
        }
    }

    @PluginMethod
    public void setTargetFps(PluginCall call) {
        int fps = call.getInt("fps", 120);
        try {
            Context ctx = getContext();
            if (ctx != null) {
                SharedPreferences prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                prefs.edit().putInt("zero_target_fps", fps).apply();
            }
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).applyTargetFps(fps);
            }
            JSObject ret = new JSObject();
            ret.put("success", true);
            ret.put("fps", fps);
            call.resolve(ret);
        } catch (Exception e) {
            Log.e(TAG, "Failed to set target FPS", e);
            call.reject("Failed to set target FPS", e);
        }
    }

    @PluginMethod
    public void getTargetFps(PluginCall call) {
        int fps = 120;
        try {
            Context ctx = getContext();
            if (ctx != null) {
                SharedPreferences prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                fps = prefs.getInt("zero_target_fps", 120);
            }
        } catch (Exception ignored) {}
        JSObject ret = new JSObject();
        ret.put("fps", fps);
        call.resolve(ret);
    }

    @PluginMethod
    public void setAppIcon(PluginCall call) {
        String icon = call.getString("icon", "new");
        try {
            Context ctx = getContext();
            if (ctx == null) {
                call.reject("Context unavailable");
                return;
            }
            PackageManager pm = ctx.getPackageManager();
            String pkg = ctx.getPackageName();

            ComponentName defaultAlias = new ComponentName(pkg, pkg + ".MainActivityDefault");
            ComponentName classicAlias = new ComponentName(pkg, pkg + ".MainActivityClassic");
            ComponentName studioAlias = new ComponentName(pkg, pkg + ".MainActivityStudio");

            String normalized = "studio".equalsIgnoreCase(icon)
                ? "studio"
                : ("classic".equalsIgnoreCase(icon) ? "classic" : "new");

            pm.setComponentEnabledSetting(
                defaultAlias,
                "new".equals(normalized) ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                PackageManager.DONT_KILL_APP
            );
            pm.setComponentEnabledSetting(
                classicAlias,
                "classic".equals(normalized) ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                PackageManager.DONT_KILL_APP
            );
            pm.setComponentEnabledSetting(
                studioAlias,
                "studio".equals(normalized) ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                PackageManager.DONT_KILL_APP
            );

            SharedPreferences prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit().putString("zero_app_icon", normalized).apply();

            JSObject ret = new JSObject();
            ret.put("success", true);
            ret.put("icon", normalized);
            call.resolve(ret);
        } catch (Exception e) {
            Log.e(TAG, "Failed to switch app icon", e);
            call.reject("Failed to switch app icon", e);
        }
    }

    @PluginMethod
    public void getAppIcon(PluginCall call) {
        String icon = "new";
        try {
            Context ctx = getContext();
            if (ctx != null) {
                SharedPreferences prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                icon = prefs.getString("zero_app_icon", "new");
            }
        } catch (Exception ignored) {}
        JSObject ret = new JSObject();
        ret.put("icon", icon);
        call.resolve(ret);
    }

    private static volatile String pendingScorciaLaunch = null;

    public static void setPendingScorciaLaunch(String appId) {
        if ("catalog".equals(appId) || "docs".equals(appId) || "notes".equals(appId)) {
            pendingScorciaLaunch = appId;
        }
    }

    private static String scorciaAliasClass(String appId) {
        if ("catalog".equals(appId)) return ".ZeroScorciaCatalog";
        if ("docs".equals(appId)) return ".ZeroScorciaDocs";
        if ("notes".equals(appId)) return ".ZeroScorciaNotes";
        return null;
    }

    private static String scorciaLabel(String appId) {
        if ("catalog".equals(appId)) return "ZeroTube";
        if ("docs".equals(appId)) return "ZeroDocs";
        if ("notes".equals(appId)) return "ZeroPad";
        return "ZERO";
    }

    private static int scorciaIconRes(String appId) {
        if ("catalog".equals(appId)) return R.drawable.ic_scorcia_zerotube;
        if ("docs".equals(appId)) return R.drawable.ic_scorcia_zerodocs;
        if ("notes".equals(appId)) return R.drawable.ic_scorcia_zeropad;
        return R.mipmap.ic_launcher;
    }

    @PluginMethod
    public void setZeroScorciaEnabled(PluginCall call) {
        String appId = call.getString("appId", "");
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        String aliasSuffix = scorciaAliasClass(appId);
        if (aliasSuffix == null) {
            call.reject("Invalid Scorcia appId: " + appId);
            return;
        }
        try {
            Context ctx = getContext();
            if (ctx == null) {
                call.reject("Context unavailable");
                return;
            }
            PackageManager pm = ctx.getPackageManager();
            String pkg = ctx.getPackageName();
            ComponentName alias = new ComponentName(pkg, pkg + aliasSuffix);
            pm.setComponentEnabledSetting(
                alias,
                enabled ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                PackageManager.DONT_KILL_APP
            );

            boolean pinRequested = false;
            if (enabled && ShortcutManagerCompat.isRequestPinShortcutSupported(ctx)) {
                Intent launchIntent = new Intent(ctx, MainActivity.class);
                launchIntent.setAction(Intent.ACTION_VIEW);
                launchIntent.putExtra("zero_scorcia_app", appId);
                launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);

                ShortcutInfoCompat shortcut = new ShortcutInfoCompat.Builder(ctx, "zero_scorcia_" + appId)
                    .setShortLabel(scorciaLabel(appId))
                    .setLongLabel(scorciaLabel(appId))
                    .setIcon(IconCompat.createWithResource(ctx, scorciaIconRes(appId)))
                    .setIntent(launchIntent)
                    .build();
                pinRequested = ShortcutManagerCompat.requestPinShortcut(ctx, shortcut, null);
            }

            JSObject ret = new JSObject();
            ret.put("success", true);
            ret.put("appId", appId);
            ret.put("enabled", enabled);
            ret.put("pinRequested", pinRequested);
            call.resolve(ret);
        } catch (Exception e) {
            Log.e(TAG, "Failed to update Zero Scorcia shortcut", e);
            call.reject("Failed to update Zero Scorcia shortcut", e);
        }
    }

    @PluginMethod
    public void getZeroScorciaState(PluginCall call) {
        JSObject ret = new JSObject();
        boolean catalog = false;
        boolean docs = false;
        boolean notes = false;
        try {
            Context ctx = getContext();
            if (ctx != null) {
                PackageManager pm = ctx.getPackageManager();
                String pkg = ctx.getPackageName();
                catalog = pm.getComponentEnabledSetting(new ComponentName(pkg, pkg + ".ZeroScorciaCatalog")) == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
                docs = pm.getComponentEnabledSetting(new ComponentName(pkg, pkg + ".ZeroScorciaDocs")) == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
                notes = pm.getComponentEnabledSetting(new ComponentName(pkg, pkg + ".ZeroScorciaNotes")) == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
            }
        } catch (Exception e) {
            Log.e(TAG, "Failed to read Zero Scorcia state", e);
        }
        ret.put("catalog", catalog);
        ret.put("docs", docs);
        ret.put("notes", notes);
        call.resolve(ret);
    }

    @PluginMethod
    public void consumePendingScorciaLaunch(PluginCall call) {
        String appId = pendingScorciaLaunch;
        pendingScorciaLaunch = null;
        JSObject ret = new JSObject();
        ret.put("appId", appId != null ? appId : "");
        call.resolve(ret);
    }
}
