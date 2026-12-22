plugins {
    id("com.android.application") version "9.5.3"
}

android {
    namespace = "cc.felipegodoy.hawallpaper"
    compileSdk = 36
    enableKotlin = false

    defaultConfig {
        applicationId = "cc.felipegodoy.hawallpaper"
        minSdk = 30
        targetSdk = 34
        versionCode = 13
        versionName = "0.13"
    }
}

dependencies {
    implementation("com.google.zxing:core:3.5.3")
}
