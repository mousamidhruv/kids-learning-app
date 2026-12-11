package com.kidslearning.app

import android.annotation.SuppressLint
import android.os.Bundle
import android.view.Menu
import android.view.MenuItem
import android.view.View
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

/**
 * Kids Learning App — native Android wrapper.
 *
 * Opens the hosted Kids Learning App (English ABCD + Bengali letters for the
 * 5-year-old, first words for the 2.5-year-old) in a fullscreen WebView.
 * Set the app link in android/gradle.properties as `appUrl=...` before
 * building; without it the app shows a setup page instead of the lessons.
 * The parent menu offers screen pinning so children stay inside the app.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        webView = WebView(this)
        setContentView(webView)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            cacheMode = WebSettings.LOAD_DEFAULT
        }
        webView.webViewClient = WebViewClient()
        webView.webChromeClient = WebChromeClient()

        val appUrl = BuildConfig.APP_URL.trim()
        if (appUrl.isEmpty()) {
            webView.loadDataWithBaseURL(
                null,
                SETUP_HTML,
                "text/html",
                "UTF-8",
                null
            )
        } else {
            webView.loadUrl(appUrl)
        }
    }

    override fun onResume() {
        super.onResume()
        // Immersive fullscreen: hide status and navigation bars.
        window.decorView.systemUiVisibility = (
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                or View.SYSTEM_UI_FLAG_FULLSCREEN
                or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            )
    }

    override fun onCreateOptionsMenu(menu: Menu): Boolean {
        menuInflater.inflate(R.menu.main_menu, menu)
        return true
    }

    override fun onOptionsItemSelected(item: MenuItem): Boolean {
        return when (item.itemId) {
            R.id.action_pin -> {
                try {
                    startLockTask()
                    Toast.makeText(this, "Screen pinned — বাচ্চা অ্যাপ থেকে বের হতে পারবে না", Toast.LENGTH_LONG).show()
                } catch (e: Exception) {
                    Toast.makeText(this, "Pin করতে পারলাম না — ফোনের Settings > Security > Screen pinning চালু করুন", Toast.LENGTH_LONG).show()
                }
                true
            }
            R.id.action_unpin -> {
                try {
                    stopLockTask()
                    Toast.makeText(this, "Pin ছাড়ানো হয়েছে", Toast.LENGTH_SHORT).show()
                } catch (e: Exception) {
                    Toast.makeText(this, "Pin ছাড়ানো যায়নি", Toast.LENGTH_SHORT).show()
                }
                true
            }
            else -> super.onOptionsItemSelected(item)
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        // Go back inside the learning app instead of leaving it.
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }

    companion object {
        private const val SETUP_HTML = """
            <html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
            <style>body{font-family:sans-serif;padding:24px;line-height:1.6}</style></head>
            <body><h1>Kids Learning App</h1>
            <p>শেখার অ্যাপের লিংক এখনো বসানো হয়নি।</p>
            <p>Please set the learning-app link in <b>android/gradle.properties</b> as
            <b>appUrl=https://...</b> and rebuild the app. See README.md in this repo.</p>
            </body></html>
        """
    }
}
