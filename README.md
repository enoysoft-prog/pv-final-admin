# PromptVault Admin Panel — Final Setup Guide

**Version:** 3.1 — All bugs fixed  
**By:** ENOY SOFT · enoysoft@gmail.com

---

## ⚡ Quick Start (3 steps)

### Step 1 — Publish Firestore Rules (CRITICAL — do this first)

If you see **"Missing or insufficient permissions"** this is the cause.

1. Firebase Console → **Firestore Database** → **Rules** tab
2. Replace ALL existing content with the `firestore.rules` file (included in zip)
3. Click **Publish**

### Step 2 — Add GitHub Pages domain to Firebase Auth

1. Firebase Console → **Authentication** → **Settings** → **Authorized domains**
2. Click **Add domain** → enter: `YOUR_USERNAME.github.io`
3. Click **Add**

### Step 3 — Create Cloudinary Upload Preset

1. cloudinary.com → Settings ⚙️ → Upload tab → Upload Presets → **Add preset**
2. Set **Preset name:** `pv_upload` | **Signing Mode:** `Unsigned`
3. Save

---

## 🐛 All Bugs Fixed in This Version

| Bug | Root Cause | Fix Applied |
|-----|-----------|-------------|
| "Checking session" loader never stops | Firebase auth sometimes delayed; no timeout | Added 8s safety timeout + smooth fade |
| Dashboard shows no data | Each Firestore query was unprotected; one failure crashed all | Each query wrapped independently; partial data still shows |
| "Missing or insufficient permissions" | Firestore rules not published | Fixed — publish `firestore.rules` file |
| Categories not showing after add | Subcategory `orderBy` query requires composite Firestore index | Removed `orderBy` from Firestore; sort client-side instead |
| AI Tools not dynamic in prompt form | Tool datalist was hardcoded HTML | Now loads from Firestore `tools` collection at modal open |
| Prompt **edit** not working | `buildCategorySelects()` was async but `openModal()` ran before it | Fixed: `await buildCategorySelects()` THEN `openModal()` |
| Subcategory not showing in prompt form | Hidden element never populated correctly | Complete rewrite: cascading category→subcategory selects |
| Prompt category saved but old format | Was saving category name, losing Firestore ID | Now saves `categoryId`, `categoryName`, `category` (slug), `subcategoryId`, `subcategoryName` |

---

## 📋 Correct Workflow (do in this order)

```
1. Add AI Tools       → tools.html      (Midjourney, DALL·E 3, Claude, etc.)
2. Add Categories     → categories.html (Image, Video, Writing, Marketing, Code)
3. Add Subcategories  → categories.html → click "N subs" button
4. Add Prompts        → prompts.html    (category dropdown = your Firestore data)
5. Set App Config     → config.html     (AdMob IDs, feature flags, text)
```

---

## 📁 File Structure

```
pv-admin/
├── index.html          ← Login (Email + Password, validated)
├── dashboard.html      ← Stats overview (7 cards, safe queries)
├── prompts.html        ← Full CRUD, dynamic categories + subcategories
├── categories.html     ← Category CRUD + subcategory manager
├── tools.html          ← AI Tools CRUD
├── config.html         ← App settings, AdMob IDs, feature flags
├── 404.html            ← GitHub Pages redirect
├── firestore.rules     ← PASTE THIS into Firebase Console → Rules
│
├── js/
│   ├── firebase.js     ← Firebase credentials (already configured)
│   ├── guard.js        ← Auth guard + 8s timeout
│   ├── ui.js           ← Toast, modal, confirm dialog
│   ├── cloudinary.js   ← Image upload (cloud: do6mkxzxl)
│   ├── sidebar.js      ← Nav + mobile hamburger drawer
│   ├── categories.js   ← Categories + subcategories CRUD
│   ├── prompts.js      ← Prompts CRUD with dynamic dropdowns
│   ├── tools.js        ← AI Tools CRUD
│   ├── config.js       ← App config read/write
│   └── dashboard.js    ← Stats with safe parallel queries
│
└── css/
    └── style.css       ← Responsive styles
```

---

## 🔧 What to Change

### 1. Firebase config (already set — no change needed)
Your real Firebase credentials are in `js/firebase.js`:
```javascript
apiKey: "AIzaSyBJr1bOkBo2Lvc5TWfVmYvmZLyZ8MxW69I",
projectId: "prompt-vault-f41e0",
// etc.
```

### 2. Cloudinary (one change needed if preset name differs)
Open `js/cloudinary.js` line 3:
```javascript
const PRESET = "pv_upload";   // ← Change if you named it differently
```
Your cloud name `do6mkxzxl` is already set.

### 3. Real AdMob IDs (when going to production)
Go to **Config** page in admin panel → AdMob section → enter your real IDs.  
Also update `app/src/main/res/values/admob_ids.xml` in Android project.

---

## 🗄️ Firestore Data Structure

```
/prompts/{docId}
  title:         string
  categoryId:    string    ← Firestore doc ID of category
  categoryName:  string    ← "Image"
  category:      string    ← "image" (slug, for backward compat)
  subcategoryId: string    ← Firestore doc ID of subcategory
  subcategoryName: string  ← "Couple"
  tool:          string    ← "Midjourney"
  description:   string
  fullText:      string
  tags:          string[]
  imageUrl:      string    ← Cloudinary URL
  isPremium:     boolean
  isHot:         boolean
  dateAdded:     string    ← "2024-01-15"
  createdAt:     timestamp
  updatedAt:     timestamp

/categories/{docId}
  name:          string    ← "Image"
  slug:          string    ← "image"
  emoji:         string    ← "🎨"
  order:         number
  gradientStart: string    ← "#3730A3"
  gradientEnd:   string    ← "#7C3AED"
  imageUrl:      string    ← optional Cloudinary URL
  createdAt:     timestamp
  updatedAt:     timestamp

/subcategories/{docId}
  name:          string    ← "Couple"
  slug:          string    ← "couple"
  categoryId:    string    ← parent category Firestore doc ID
  categoryName:  string    ← "Image"
  order:         number
  createdAt:     timestamp
  updatedAt:     timestamp

/tools/{docId}
  name:          string    ← "Midjourney"
  description:   string
  website:       string
  badgeColor:    string    ← "#6366f1"
  isActive:      boolean
  createdAt:     timestamp
  updatedAt:     timestamp

/config/app
  appName, appTagline, appVersion, builtBy, contactEmail
  homeHeading, homeTrendingLabel, homeFreshLabel
  searchPlaceholder, unlockMessage
  privacyPolicyUrl, termsUrl, playStoreUrl
  admobAppId, admobBannerId, admobInterstitialId,
  admobRewardedId, admobNativeId, admobAppOpenId
  adsEnabled, premiumEnabled, showHotBadge
  showBannerAds, showInterstitialAds, showRewardedAds,
  showNativeAds, showAppOpenAds
  interstitialCooldownMinutes, interstitialEveryNthDetail,
  interstitialEveryNthTab
  aboutText
  updatedAt: timestamp
```

---

## 📱 Deploy to GitHub Pages

```bash
# 1. Create repo on GitHub (private recommended)
# 2. Upload all files from this zip (not the zip itself, just contents)
# 3. Settings → Pages → Deploy from branch: main / root
# 4. Your URL: https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/
# 5. Add that domain to Firebase Auth Authorized Domains
```

---

## ❓ Troubleshooting

| Problem | Solution |
|---------|----------|
| Loader never stops | Check browser console. Usually: Firebase not initialized or auth domain not added |
| "Missing or insufficient permissions" | Publish `firestore.rules` to Firebase Console |
| Category dropdown empty in prompt form | Add categories in Categories page first |
| Tools not in autocomplete | Add tools in AI Tools page first |
| Cloudinary upload fails | Check preset name = `pv_upload` and signing mode = Unsigned |
| Login fails with auth/unauthorized-domain | Add your GitHub Pages domain to Firebase Auth Authorized Domains |
| CORS error locally | Use `python3 -m http.server 8080` — don't open with `file://` |

---

## 📱 Android Integration (next step)

The Android app reads these Firestore fields:
- `categoryId` / `categoryName` / `category` (slug) for filtering
- `subcategoryId` / `subcategoryName` for sub-filtering
- `tool` must match Tool names exactly
- All config flags from `/config/app`

After confirming admin panel works, the Android update will:
1. Read categories + subcategories from Firestore
2. Filter prompts by category → subcategory
3. Read feature flags (ads on/off) from Firestore config

---

*PromptVault Admin v3.1 · Firebase Firestore + Cloudinary · ENOY SOFT*
