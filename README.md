# Family Tasks 👨‍👩‍👧‍👦

A mobile application for managing family tasks collaboratively. Family members can create, assign, and track tasks together with real-time synchronization using Firebase.

## 📱 Overview

**Family Tasks** is a cross-platform React Native application built with Expo that enables families to:

- Manage shared tasks efficiently
- Track task status (pending, in progress, completed)
- Assign tasks to family members
- Share a family workspace
- Support multiple languages (English, Polish, Ukrainian)

## ✨ Features

- **User Authentication**: Secure login and registration with Firebase Auth
- **Family Workspace**: Create and join family groups to share tasks
- **Task Management**: Create, update, and track tasks with status indicators
- **Real-time Updates**: Live synchronization using Firestore listeners
- **Multi-language Support**: Available in English, Polish, and Ukrainian
- **Cross-platform**: Runs on iOS, Android, and Web
- **Responsive Design**: Optimized for mobile and tablet devices
- **Secure Storage**: Uses expo-secure-store for sensitive data

## 🛠️ Tech Stack

### Core Technologies

- **Framework**: React Native with [Expo](https://expo.dev)
- **Navigation**: Expo Router (file-based routing)
- **Backend**: Firebase (Auth & Firestore)
- **Language**: TypeScript

## 📋 Prerequisites

Before you begin, ensure you have:

- Node.js (v16+) and npm installed
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator installed

## 🚀 Getting Started

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd familyTasks

# Install dependencies
npm install
```

### 2. Configure Firebase

The Firebase configuration is already in place at [firebaseConfig.js](firebaseConfig.js). Ensure your Firebase project is set up with:

- Authentication enabled (Email/Password)
- Firestore database created
- Database structure: `users/{uid}` and `families/{familyId}/tasks`

### 3. Start the Development Server

```bash
npm start
# or
npx expo start
```

### 4. Run on Device/Emulator

In the terminal output, you'll see options to:

**Android:**

```bash
Press a to open Android Emulator
```

**iOS:**

```bash
Press i to open iOS Simulator
```

**Web:**

```bash
Press w to open in web browser
```

**Expo Go (Quick Testing):**

```bash
Press j to open Expo Go
```

## 📦 Project Structure

```
familyTasks/
├── app/                           # Main application directory
│   ├── _layout.tsx               # Root layout configuration
│   ├── index.tsx                 # Main home screen with task management
│   ├── components/
│   │   ├── taskCard.tsx          # Task display card component
│   │   └── cardDetails.tsx       # Task details modal
│   ├── screens/
│   │   ├── AuthScreen.tsx        # Login/Register screen
│   │   └── OnboardingScreen.tsx  # Initial setup screen
│   └── i18n/
│       ├── index.ts              # i18n configuration
│       └── locales/
│           ├── en.ts             # English translations
│           ├── pl.ts             # Polish translations
│           └── ukr.ts            # Ukrainian translations
├── assets/                        # Images and icons
├── firebaseConfig.js             # Firebase configuration
├── app.json                      # Expo app configuration
├── package.json                  # Project dependencies
├── tsconfig.json                 # TypeScript configuration
└── eslint.config.js             # ESLint configuration
```

## 🔧 Available Scripts

```bash
# Start development server
npm start

# Start on specific platform
npm run android          # Android Emulator
npm run ios            # iOS Simulator
npm run web            # Web browser

# Code quality
npm run lint           # Run ESLint

# Reset project
npm run reset-project  # Clear and reset app directory
```

## 🏗️ Architecture

### Authentication Flow

1. User launches app → Auth state check
2. If not authenticated → Show AuthScreen (login/register)
3. On successful auth → Fetch user's familyId from Firestore
4. If no family → Show OnboardingScreen for setup
5. Load family tasks in real-time

### Data Structure

```
users/
  {uid}/
    - familyId: string
    - name: string
    - email: string

families/
  {familyId}/
    - name: string
    - createdAt: timestamp
    - tasks/
      {taskId}/
        - title: string
        - assignedTo: string
        - status: pending | inProgress | done
        - createdAt: timestamp
```

## 🌍 Internationalization

The app supports three languages:

- **English** (en) - Default fallback
- **Ukrainian** (ukr) - Default system language
- **Polish** (pl)

Language detection is automatic based on device locale. Add translations in `app/i18n/locales/` files.

## 🔐 Security Considerations

- Firebase credentials are public and intentionally exposed for the project
- In production, consider using environment variables and secure configuration
- User data is protected by Firestore security rules (ensure these are properly configured)
- Sensitive data uses expo-secure-store for local encryption

## 🐛 Troubleshooting

### App won't start

```bash
npm install
npm start -- --clear
```

### Firebase connection issues

- Verify firebaseConfig.js has correct credentials
- Check Firestore rules allow read/write for authenticated users
- Ensure Firebase project is active

### Translation not showing

- Check device locale settings
- Verify locale files exist in `app/i18n/locales/`
- Confirm keys exist in translation files

### Build errors

```bash
npm run lint              # Check for linting errors
npm install              # Reinstall dependencies
npx expo doctor         # Check Expo setup
```

## 📱 Mobile Platform Specific

### Android

- Uses Material Design components
- Edge-to-edge enabled with predictive back gesture disabled
- Adaptive icon with foreground, background, and monochrome variants

### iOS

- Supports both phones and tablets (supportsTablet: true)
- Safe area insets properly handled
- Haptic feedback available

### Web

- Static output enabled
- Responsive design adapts to screen size

## 🚀 Building for Production

```bash
# Build APK for Android
eas build --platform android

# Build IPA for iOS
eas build --platform ios

# Build for web
expo export --platform web
```

(Requires EAS CLI: `npm install -g eas-cli`)

## 📚 Useful Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Expo Router Guide](https://docs.expo.dev/router/introduction/)

## 📝 License

This project is private and not licensed for public use.

## 🤝 Contributing

For contributions and development, ensure:

1. All changes pass linting (`npm run lint`)
2. Code is properly typed with TypeScript
3. Features are tested on both Android and iOS
4. Translations are added for all supported languages

## 📞 Support

For issues and questions, please refer to the project documentation or contact the development team.
