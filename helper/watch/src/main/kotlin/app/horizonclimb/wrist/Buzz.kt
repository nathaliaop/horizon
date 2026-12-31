package app.horizonclimb.wrist

import android.content.Context
import android.os.Build
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager

/** Long buzzes to be told apart on the wrist while running. */
fun buzz(context: Context, times: Int) {
    val pattern = VibrationEffect.createWaveform(LongArray(times * 2) { if (it == 0) 0 else if (it % 2 == 1) 450 else 200 }, -1)
    val motor = if (Build.VERSION.SDK_INT >= 31) context.getSystemService(VibratorManager::class.java).defaultVibrator else @Suppress("DEPRECATION") (context.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator)
    // As an alarm, because anything less is dropped while the screen is off.
    if (Build.VERSION.SDK_INT >= 33) motor.vibrate(pattern, VibrationAttributes.createForUsage(VibrationAttributes.USAGE_ALARM)) else motor.vibrate(pattern)
}
