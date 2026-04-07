# Listo - Complete Setup Guide

## Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [Firebase Setup](#firebase-setup)
- [App Icon Setup](#app-icon-setup)
- [Running the App](#running-the-app)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

- **Node.js** >= 18
- **npm** or **yarn**
- **React Native CLI**
- **Android Studio** (for Android development)
- **Xcode** (for iOS development, macOS only)
- **CocoaPods** (for iOS, macOS only)

### Accounts Needed

- **Google/Gmail account** (for Firebase)
- **Apple Developer account** (for iOS push notifications)

---

## Installation

### 1. Install Dependencies

```bash
npm install
```

This will install all required packages including:

- React Navigation
- AsyncStorage
- Firebase
- Push Notifications
- And more...

### 2. iOS Setup (macOS only)

```bash
cd ios
export LANG=en_US.UTF-8
pod install
cd ..
```

**If you encounter errors:**

```bash
cd ios
pod deintegrate
pod install
cd ..
```

---

## Environment Configuration

### Create Environment Files

Create these 3 files in the **project root** (they are gitignored):

#### `.env` (Development)

```env
# API Configuration
API_URL=https://api-dev.example.com
API_TIMEOUT=30000

# App Configuration
APP_ENV=development
APP_NAME=Listo

# Feature Flags
ENABLE_LOGGING=true
ENABLE_ANALYTICS=false

# Optional: Add as needed
# AUTH_CLIENT_ID=
# AUTH_CLIENT_SECRET=
# GOOGLE_MAPS_API_KEY=
# STRIPE_PUBLIC_KEY=
```

#### `.env.staging` (Staging)

```env
# API Configuration
API_URL=https://api-staging.example.com
API_TIMEOUT=30000

# App Configuration
APP_ENV=staging
APP_NAME=Listo-Staging

# Feature Flags
ENABLE_LOGGING=true
ENABLE_ANALYTICS=true
```

#### `.env.production` (Production)

```env
# API Configuration
API_URL=https://api.example.com
API_TIMEOUT=30000

# App Configuration
APP_ENV=production
APP_NAME=Listo

# Feature Flags
ENABLE_LOGGING=false
ENABLE_ANALYTICS=true
```

### Environment Variables Explained

- **API_URL**: Your backend API endpoint
- **API_TIMEOUT**: Request timeout in milliseconds
- **APP_ENV**: Current environment (development/staging/production)
- **APP_NAME**: App name (can differ per environment)
- **ENABLE_LOGGING**: Console logging (true for dev/staging)
- **ENABLE_ANALYTICS**: Analytics tracking (true for staging/production)

---

## Firebase Setup

### Part 1: Create Firebase Project

#### 1. Go to Firebase Console

- Visit [https://console.firebase.google.com/](https://console.firebase.google.com/)
- Sign in with your Google account

#### 2. Create New Project

- Click "Add project" or "Create a project"
- Enter project name: `Listo` (or your preferred name)
- Click "Continue"
- (Optional) Enable Google Analytics
- Click "Create project"
- Wait for project creation (~30 seconds)
- Click "Continue" when done

### Part 2: Android Configuration

#### 1. Add Android App to Firebase

- In Firebase Console, click the Android icon (robot)
- Enter Android package name: **`com.listo`**
  - ⚠️ **CRITICAL**: Must match exactly!
- (Optional) Enter app nickname: `Listo Android`
- (Optional) Enter SHA-1 certificate
- Click "Register app"

#### 2. Download Config File

- Click "Download google-services.json"
- Save the file to your computer

#### 3. Replace Config File

- Navigate to: `android/app/`
- **Replace** the existing `google-services.json` with your downloaded file
- Verify file location: `android/app/google-services.json`

#### 4. Verify Configuration

- Open `google-services.json`
- Verify `package_name` is `com.listo`
- Verify `project_id` matches your Firebase project

#### 5. Enable Cloud Messaging

- In Firebase Console, go to "Project Settings" (gear icon)
- Go to "Cloud Messaging" tab
- Note down the "Server key" (for testing notifications)

### Part 3: iOS Configuration

#### 1. Add iOS App to Firebase

- In Firebase Console, click the iOS icon (Apple logo)
- Enter iOS bundle ID: **`org.reactjs.native.example.Listo`**
  - ⚠️ **CRITICAL**: Must match exactly!
- (Optional) Enter app nickname: `Listo iOS`
- (Optional) Enter App Store ID
- Click "Register app"

#### 2. Download Config File

- Click "Download GoogleService-Info.plist"
- Save the file to your computer

#### 3. Add to Xcode Project

- Open Xcode: `open ios/Listo.xcworkspace`
- In Xcode, right-click on `Listo` folder (blue icon)
- Select "Add Files to Listo..."
- Navigate to your downloaded `GoogleService-Info.plist`
- **IMPORTANT**: Check "Copy items if needed"
- Click "Add"
- Verify file appears in Xcode project navigator

#### 4. Verify Configuration

- In Xcode, click on `GoogleService-Info.plist`
- Verify `BUNDLE_ID` is `org.reactjs.native.example.Listo`
- Verify `PROJECT_ID` matches your Firebase project

#### 5. Enable Push Notifications in Xcode

- In Xcode, select your project (top of navigator)
- Select "Listo" target
- Go to "Signing & Capabilities" tab
- Click "+ Capability"
- Add "Push Notifications"
- Click "+ Capability" again
- Add "Background Modes"
- Check these boxes:
  - ☑️ Remote notifications
  - ☑️ Background fetch

#### 6. Generate APNs Certificate

**Option A: Using Xcode (Easier)**

- In Xcode, ensure you're signed in with Apple Developer account
- Xcode will automatically generate certificates

**Option B: Manual (Advanced)**

- Go to [Apple Developer Portal](https://developer.apple.com/)
- Navigate to Certificates, Identifiers & Profiles
- Create APNs Authentication Key or Certificate
- Download the key/certificate

#### 7. Upload APNs to Firebase

- In Firebase Console, go to "Project Settings"
- Go to "Cloud Messaging" tab
- Scroll to "Apple app configuration"
- Click "Upload" under APNs Authentication Key or APNs Certificates
- Upload your key/certificate
- Enter Key ID and Team ID (if using key)

### Part 4: Rebuild Apps

After adding Firebase config files, you **must rebuild**:

```bash
# Android
cd android
./gradlew clean
cd ..
npm run android

# iOS
cd ios
rm -rf build
cd ..
npm run ios
```

---

## App Icon Setup

### Quick Method (Recommended)

#### 1. Create Your Icon

- Design a **1024x1024 PNG** image
- Ensure it has no transparency (for Android)
- Save as `app-icon.png`

#### 2. Use CLI Tool

```bash
# Install tool globally
npm install -g @bam.tech/react-native-make

# Generate icons for both platforms
npx react-native set-icon --path ./app-icon.png

# Or for specific platform
npx react-native set-icon --path ./app-icon.png --platform android
npx react-native set-icon --path ./app-icon.png --platform ios
```

#### 3. Rebuild

```bash
# Android
cd android && ./gradlew clean && cd ..
npm run android

# iOS
cd ios && rm -rf build && cd ..
npm run ios
```

### Manual Method

#### Android

**Required Sizes:**

- `mipmap-mdpi`: 48x48
- `mipmap-hdpi`: 72x72
- `mipmap-xhdpi`: 96x96
- `mipmap-xxhdpi`: 144x144
- `mipmap-xxxhdpi`: 192x192

**File Locations:**

```
android/app/src/main/res/
├── mipmap-mdpi/
│   ├── ic_launcher.png
│   └── ic_launcher_round.png
├── mipmap-hdpi/
│   ├── ic_launcher.png
│   └── ic_launcher_round.png
├── mipmap-xhdpi/
│   ├── ic_launcher.png
│   └── ic_launcher_round.png
├── mipmap-xxhdpi/
│   ├── ic_launcher.png
│   └── ic_launcher_round.png
└── mipmap-xxxhdpi/
    ├── ic_launcher.png
    └── ic_launcher_round.png
```

**Using Online Tool:**

1. Go to [Android Asset Studio](https://romannurik.github.io/AndroidAssetStudio/icons-launcher.html)
2. Upload your 1024x1024 icon
3. Configure settings (name: `ic_launcher`)
4. Download and extract to `android/app/src/main/res/`

#### iOS

**Required Sizes:**

- 20x20 (@1x, @2x, @3x)
- 29x29 (@1x, @2x, @3x)
- 40x40 (@1x, @2x, @3x)
- 60x60 (@2x, @3x)
- 76x76 (@1x, @2x)
- 83.5x83.5 (@2x)
- 1024x1024 (@1x) - App Store

**Using Xcode:**

1. Open `ios/Listo.xcworkspace` in Xcode
2. Navigate to `Listo/Images.xcassets/AppIcon.appiconset`
3. Drag and drop icon files into appropriate slots
4. Xcode will show which sizes are required

**Using Online Tool:**

1. Go to [makeappicon.com](https://makeappicon.com/)
2. Upload your 1024x1024 icon
3. Download the iOS package
4. Replace entire `AppIcon.appiconset` folder

### Icon Design Guidelines

- **Size**: Start with 1024x1024 px
- **Format**: PNG with transparent background (iOS) or solid background (Android)
- **Content**: Keep important elements in the center
- **Simplicity**: Icons should be recognizable at small sizes
- **Avoid Text**: Use symbols/logos instead

---

## Running the App

### Android

```bash
# Development
npm run android

# Staging environment
npm run android:staging

# Production environment
npm run android:prod
```

### iOS

```bash
# Development
npm run ios

# Staging environment
npm run ios:staging

# Production environment
npm run ios:prod
```

### Start Metro Bundler Separately

```bash
# Start Metro
npm start

# Or with cache reset
npm start -- --reset-cache

# Then in another terminal
npm run android
# or
npm run ios
```

---

## Testing

### Test Without Firebase

You can test most features before Firebase setup:

#### Login

```
Email: test@example.com (or any valid email)
Password: password123 (or any 6+ characters)
```

#### Test Scenarios

- ✅ Login with valid/invalid credentials
- ✅ Navigate through all 5 tabs
- ✅ View Home dashboard
- ✅ Try Search functionality
- ✅ Check Notifications list
- ✅ View Profile
- ✅ Explore Settings
- ✅ Test Logout from Profile tab
- ✅ Verify token persistence (close and reopen app)

### Test With Firebase

After Firebase setup, test push notifications:

#### Get FCM Token

1. Run the app
2. Check console logs
3. Look for: `🔑 FCM Token: ...`
4. Copy the token

#### Send Test Notification from Firebase Console

1. In Firebase Console, go to "Cloud Messaging"
2. Click "Send your first message"
3. Enter notification title: "Test"
4. Enter notification text: "Testing notifications"
5. Click "Next"
6. Select your app
7. Click "Next"
8. Click "Review"
9. Click "Publish"

#### Send Test Notification with cURL

```bash
curl -X POST https://fcm.googleapis.com/fcm/send \
  -H "Authorization: key=YOUR_SERVER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "YOUR_FCM_TOKEN",
    "notification": {
      "title": "Test Notification",
      "body": "This is a test"
    },
    "data": {
      "screen": "Profile"
    }
  }'
```

#### Test Notification States

**Foreground (App Open)**

- Open the app
- Send notification
- Should see local notification appear

**Background (App Minimized)**

- Minimize the app (don't close)
- Send notification
- Should see system notification
- Tap notification → App should open

**Killed (App Closed)**

- Force close the app
- Send notification
- Should see system notification
- Tap notification → App should open with notification data

#### Test Screen Redirection

Send notifications with custom payloads to test navigation:

```json
{
  "notification": {
    "title": "Go to Profile",
    "body": "Tap to view your profile"
  },
  "data": {
    "screen": "Profile"
  }
}
```

**Available screens:**

- `Home`
- `Search`
- `Notifications`
- `Profile`
- `Settings`

---

## Troubleshooting

### Common Issues

#### Metro Bundler Issues

**Problem**: Metro bundler cache issues

**Solution**:

```bash
npm start -- --reset-cache
```

#### Android Build Fails

**Problem**: Build errors or gradle issues

**Solution**:

```bash
cd android
./gradlew clean
cd ..
npm run android
```

**If still failing**:

```bash
cd android
./gradlew clean
./gradlew cleanBuildCache
cd ..
rm -rf node_modules
npm install
npm run android
```

#### iOS Build Fails

**Problem**: Build errors or pod issues

**Solution**:

```bash
cd ios
pod deintegrate
pod install
cd ..
npm run ios
```

**If still failing**:

```bash
cd ios
rm -rf build
rm -rf Pods
rm Podfile.lock
pod install
cd ..
npm run ios
```

#### Environment Variables Not Loading

**Problem**: Config values not appearing

**Solution**:

1. Ensure `.env` files exist in project root (not in subdirectories)
2. Restart Metro bundler completely
3. Rebuild the app (not just refresh)
4. Verify file names are exact: `.env`, `.env.staging`, `.env.production`

#### Firebase Not Working

**Problem**: Firebase initialization errors

**Solution**:

1. Verify `google-services.json` (Android) is in `android/app/`
2. Verify `GoogleService-Info.plist` (iOS) is added to Xcode project
3. Check package name/bundle ID matches Firebase project exactly
4. Rebuild the app after adding Firebase files
5. Check Firebase Console for any configuration issues

#### Notifications Not Showing

**Problem**: Push notifications not appearing

**Solution**:

**Android:**

1. Verify permissions are granted in device settings
2. Check notification channel is created
3. Check FCM token is generated (console logs)
4. Verify Firebase config is correct
5. Test on physical device (emulators can be unreliable)

**iOS:**

1. Verify Push Notifications capability is added in Xcode
2. Verify Background Modes is enabled with Remote notifications checked
3. Verify APNs certificate is uploaded to Firebase
4. Check device notification settings
5. Test on physical device (simulators don't support push notifications)

#### APNs Certificate Issues (iOS)

**Problem**: iOS notifications not working

**Solution**:

1. Verify certificate is not expired
2. Verify certificate matches bundle ID
3. Re-upload to Firebase if needed
4. Check Apple Developer Portal for certificate status
5. Ensure you're using the correct certificate type (development vs production)

#### FCM Token Not Generated

**Problem**: No FCM token in console logs

**Solution**:

1. Check Firebase is initialized (look for initialization logs)
2. Check permissions are granted
3. Check internet connection
4. Verify Firebase config files are correct
5. Check for any Firebase errors in console
6. Rebuild the app

#### Navigation Issues

**Problem**: Navigation not working or crashing

**Solution**:

1. Ensure all `@react-navigation` packages are installed
2. Run `pod install` for iOS
3. Clear Metro cache: `npm start -- --reset-cache`
4. Rebuild the app
5. Check for navigation errors in console

#### CocoaPods UTF-8 Error (iOS)

**Problem**: `Unicode Normalization not appropriate for ASCII-8BIT`

**Solution**:

```bash
cd ios
export LANG=en_US.UTF-8
pod install
cd ..
```

Or add to your shell profile (`~/.zshrc` or `~/.bash_profile`):

```bash
export LANG=en_US.UTF-8
```

### Platform-Specific Issues

#### Android

**Gradle Build Timeout:**

```bash
# Increase timeout in android/gradle.properties
org.gradle.daemon=true
org.gradle.jvmargs=-Xmx4096m -XX:MaxPermSize=512m -XX:+HeapDumpOnOutOfMemoryError -Dfile.encoding=UTF-8
```

**Multiple DEX Files:**

```bash
# Already configured in build.gradle
multiDexEnabled true
```

#### iOS

**Signing Issues:**

1. Open Xcode
2. Select project
3. Go to "Signing & Capabilities"
4. Select your team
5. Let Xcode manage signing automatically

**Simulator Not Found:**

```bash
# List available simulators
xcrun simctl list devices

# Run on specific simulator
npx react-native run-ios --simulator="iPhone 15"
```

### Getting Help

If issues persist:

1. Check console logs for specific errors
2. Search for the error message online
3. Check React Native documentation
4. Check Firebase documentation
5. Check package-specific GitHub issues
6. Clean everything and start fresh:

```bash
# Clean everything
rm -rf node_modules
rm -rf ios/Pods
rm -rf ios/build
rm -rf android/build
rm -rf android/app/build
npm install
cd ios && pod install && cd ..
```

---

## Next Steps

### After Setup

1. ✅ Test login and navigation
2. ✅ Test push notifications
3. ✅ Customize app icon
4. ✅ Update API endpoints in `.env` files
5. ✅ Customize screens and styling
6. ✅ Add your branding
7. ✅ Integrate real API endpoints
8. ✅ Test on physical devices
9. ✅ Prepare for deployment

### Deployment

**Android:**

```bash
cd android
./gradlew assembleRelease
```

**iOS:**

1. Open Xcode
2. Select "Any iOS Device" or your device
3. Product → Archive
4. Follow App Store submission process

---

## Useful Commands

```bash
# Development
npm start                # Start Metro bundler
npm run android          # Run Android
npm run ios              # Run iOS

# Environment-specific
npm run android:staging  # Android with staging env
npm run android:prod     # Android with production env
npm run ios:staging      # iOS with staging env
npm run ios:prod         # iOS with production env

# Utilities
npm run pods             # Install iOS pods
npm test                 # Run tests
npm run lint             # Run linter

# Clean
npm start -- --reset-cache
cd android && ./gradlew clean && cd ..
cd ios && rm -rf build && cd ..
```

---

## Resources

- [React Native Documentation](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Firebase Console](https://console.firebase.google.com/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [React Native Firebase](https://rnfirebase.io/)
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/)
- [Apple Developer Portal](https://developer.apple.com/)
- [Android Developer Portal](https://developer.android.com/)

---

**Setup Complete! 🎉**

Your app is ready for development and testing. For project details, see [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md).
