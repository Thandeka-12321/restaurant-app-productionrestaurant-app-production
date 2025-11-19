# Deploy Your App to Expo Hosting

**Goal**: Publish your app to Expo so anyone can access it with a link + QR code on their phone.

## Prerequisites
- ✅ Expo Go app installed on your phone
- ✅ Expo account (sign up at https://expo.dev if you don't have one)

## Steps

### 1. Create `app.json` (if not already created)

Your `app.json` should look like this:

```json
{
  "expo": {
    "name": "Restaurant App",
    "slug": "restaurant-app-prod",
    "version": "1.0.0",
    "assetBundlePatterns": ["**/*"],
    "platforms": ["android", "ios", "web"],
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      }
    }
  }
}
```

### 2. Install Expo CLI Globally

```powershell
npm install -g expo-cli
```

If you get disk space error, skip to **Option 3 (Web-based)** instead.

### 3. Login to Expo

```powershell
expo login
```

You'll be prompted to enter:
- Email: your@email.com
- Password: your-expo-password

### 4. Publish Your App

From your `mobile-app` folder:

```powershell
cd c:\projects\restaurant-app-production\mobile-app
expo publish
```

This will:
- Upload your app to Expo servers
- Give you a URL like: `https://expo.dev/@yourname/restaurant-app`
- Generate a QR code

### 5. Access on Your Phone

**Option A: Via URL**
- Open the URL from Step 4 on your phone browser
- Tap "Open in Expo"
- App loads in Expo Go

**Option B: Via QR Code**
- Open Expo Go on phone
- Tap camera icon
- Scan the QR code from terminal output
- App loads instantly

---

## Alternative: Deploy via EAS (Easier)

If `expo publish` fails, try **EAS Build**:

```powershell
npm install -g eas-cli
cd c:\projects\restaurant-app-production\mobile-app
eas build --platform android --local
```

This creates an installable `.apk` file for Android.

---

## Troubleshooting

**"npm install -g expo-cli" - ENOSPC error?**
- You're out of disk space again
- Try: `npm cache clean --force` then delete more files from Downloads
- Or use Option 3 below

**"expo publish" - command not found?**
- Try: `npx expo-cli publish` instead

**No QR code appearing?**
- Check internet connection
- Try: `expo publish --release-channel production`

---

## Option 3: Web-Based Deployment (No Install Needed!)

If you keep hitting disk space issues:

1. Use **Vercel** or **Netlify** to host the web version
2. Go to https://vercel.com (sign up free)
3. Connect your GitHub repo
4. Deploy automatically
5. Share the URL with anyone

---

## What Happens After Deploy?

✅ Your app is live on Expo servers
✅ Anyone with the URL can access it
✅ Scan QR code with Expo Go = instant app
✅ Changes auto-update when you republish
✅ No App Store submission needed

---

## Next Steps After Deploy

1. **Test on phone**: Verify all features work
2. **Connect to backend**: Update `FRONTEND_URL` in backend `.env`
3. **Test real API calls**: Login, orders, password reset, etc.
4. **Build APK for permanent install**: `eas build --platform android`
5. **Submit to Google Play Store** (optional)

---

## Commands Summary

```powershell
# Global install (one-time)
npm install -g expo-cli

# Login
expo login

# Deploy
cd c:\projects\restaurant-app-production\mobile-app
expo publish

# Get status
expo publish:status
```

After deployment, you'll get a URL like:
```
https://expo.dev/@yourusername/restaurant-app
```

Share this link or the QR code with anyone to test your app!
