# Kids Learning App — বাচ্চাদের শেখার অ্যাপ

## এটা কী? / What is this?

5 বছরের মেয়ের জন্য English ABCD আর বাংলা কখ গঘ, আর আড়াই বছরের ছেলের জন্য
প্রথম শব্দ (মা, বাবা, জল, খাবার) শেখার অ্যাপ।

This repo has two parts:

- `android/` — a native Android app (Kotlin, WebView). It opens the learning
  app in fullscreen, with a parent menu to start/stop screen pinning, so
  children stay inside the app. Build it and you get an installable APK.
- `web/` — the text source of the original Muse web app (React + TypeScript):
  `client/src/App.tsx`, `content.ts`, server actions, database migrations.
  This is the reference source, not a complete standalone web build on its own
  — see “What was NOT pushed” below.

## APK কীভাবে বানাবেন / How to build the APK

### 1. অ্যাপের লিংক বসান (সবচেয়ে জরুরি)

Android অ্যাপটা WebView দিয়ে আসল শেখার অ্যাপটা খোলে। তাই প্রথমে
`android/gradle.properties` ফাইলে এই লাইনটা বসান:

```properties
appUrl=https://<your-hosted-kids-learning-app-link>
```

মানে: Muse-এ যে Kids Learning App-টা আছে, তার লিংকটা এখানে দিতে হবে।
লিংক না বসালে অ্যাপ খুললে একটা সেটআপ পাতা দেখাবে — সেটাই ঠিক আছে,
APK তবু বানানো যাবে, কিন্তু শেখার পাতা খুলবে না।

### 2. GitHub Actions দিয়ে APK বানানো (সহজ উপায়)

এই রিপোতে push করলেই `.github/workflows/android.yml` নিজে থেকে APK বানায়।

1. GitHub-এ এই রিপোর **Actions** ট্যাবে যান।
2. সবুজ টিক (সফল) রানটা খুলুন।
3. নিচে **Artifacts** থেকে `kids-learning-app-debug-apk` ডাউনলোড করুন।
4. ফোন/ট্যাবে APK ফাইলটা খুলে Install করুন।

### 3. নিজের কম্পিউটারে বানানো

```bash
cd android
# gradle.properties-এ appUrl বসিয়ে নিন, তারপর:
gradle :app:assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

## বাচ্চারা যাতে অ্যাপ থেকে বের হতে না পারে / Parental lock

- অ্যাপের উপরের মেনুতে **Screen pin** চাপলে স্ক্রিন পিন হয় — Home / Back
  বোতাম কাজ করবে না।
- পিন ছাড়াতে মেনুতে **Exit pin** চাপুন (বাবা-মা-ই করবেন)।
- ফোনের Settings > Security > Screen pinning-ও চালু রাখতে হবে, না হলে
  Android পিন করতে দেবে না।

## কী পুশ করা হয়নি, আর কেন / What was NOT pushed

GitHub connector শুধু UTF-8 টেক্সট ফাইল নেয় (সব মিলিয়ে সর্বোচ্চ 16 MB,
কোনো binary নয়)। তাই এই 402টা binary ফাইল পুশ করা যায়নি — ওগুলো Muse-এর
ওয়েব অ্যাপেই আছে:

- `web/client/src/assets/audio/` — 322টা MP3, মোট প্রায় 23 MB। বাংলা ও
  ইংরেজি আওয়াজ, Muse-এর কণ্ঠে (Aria), বাচ্চাদের জন্য ধীরে রেকর্ড করা।
- `web/client/src/assets/img/` — 80টা ছবি (ফল, পশু, জিনিসের আসল ছবি)।

পুরো তালিকা: `web/ASSETS-OMITTED.md` — প্রতিটা ফাইলের নাম আর সাইজ দেওয়া আছে।
পুরো অফলাইন ওয়েব অ্যাপ আবার বানাতে চাইলে ওই ফাইলগুলো একই জায়গায়
(`web/client/src/assets/audio/` আর `web/client/src/assets/img/`) ফিরিয়ে
বসাতে হবে।

এছাড়া পুশ করা হয়নি: `node_modules/`, `dist/`, `app.db`, `audits/` —
এগুলো বিল্ডের সময় তৈরি হয়, সোর্স কোড নয়।

## ফাইল তালিকা / What's in the repo

- `README.md` — এই ফাইল
- `android/` — native Android (Kotlin/Gradle) অ্যাপ
- `.github/workflows/android.yml` — APK বানানোর GitHub Actions
- `web/client/src/` — ওয়েব অ্যাপের React সোর্স (টেক্সট ফাইল)
- `web/server/src/` — সার্ভার অ্যাকশন
- `web/drizzle/` — ডেটাবেস migration
- `web/ASSETS-OMITTED.md` — পুশ না করা binary ফাইলের তালিকা
