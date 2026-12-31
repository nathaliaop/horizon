package app.horizonclimb

import android.app.Activity
import android.os.Bundle
import android.text.util.Linkify
import android.widget.TextView

/** Health Connect opens this when someone asks why the data is read. Google Play wants the policy here to be the one of its own page. */
class WhyActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(page(this, TextView(this).apply {
            autoLinkMask = Linkify.WEB_URLS
            textSize = 18f
            setTextColor(getColor(R.color.ink)); setLinkTextColor(getColor(R.color.violet))
            text = getString(R.string.why_health, "${BuildConfig.SERVER}/privacy.html")
        }))
    }
}
