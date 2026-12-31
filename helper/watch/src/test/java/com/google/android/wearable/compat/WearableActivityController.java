package com.google.android.wearable.compat;

import android.app.Activity;
import android.os.Bundle;
import java.io.FileDescriptor;
import java.io.PrintWriter;

/** Every real watch has this built in, for the dimmed screen. In a test without a watch it does nothing. */
public class WearableActivityController {
    public WearableActivityController(String tag, Activity activity, AmbientCallback callback) { }
    public void onCreate() { }
    public void onResume() { }
    public void onPause() { }
    public void onStop() { }
    public void onDestroy() { }
    public void setAmbientEnabled() { }
    public void setAmbientOffloadEnabled(boolean on) { }
    public void setAutoResumeEnabled(boolean on) { }
    public boolean isAmbient() { return false; }
    public void dump(String prefix, FileDescriptor to, PrintWriter writer, String[] args) { }

    public static class AmbientCallback {
        public void onEnterAmbient(Bundle details) { }
        public void onUpdateAmbient() { }
        public void onExitAmbient() { }
        public void onInvalidateAmbientOffload() { }
    }
}
