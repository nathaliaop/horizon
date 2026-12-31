package app.horizonclimb

import android.net.Uri
import android.os.Bundle
import com.google.androidbrowserhelper.trusted.LauncherActivity

/**
 * The icon. It shows the website through the browser of the phone, without an address bar, so the login, the days and the
 * photos are the same ones the browser already has. The website learns from the address which version of this app it is in.
 */
class OpenActivity : LauncherActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (savedInstanceState == null) Regular.now(this)
    }

    public override fun getLaunchingUrl(): Uri =
        if (intent.data == null) Uri.parse("${BuildConfig.SERVER}/#phone=${BuildConfig.PHONE}") else super.getLaunchingUrl()
}
