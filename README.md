# LingoWave - Premium Text Translation Web App

LingoWave is a beautiful, client-side text translation web application built using **HTML5, Vanilla CSS3, and JavaScript**. It features a modern dark-themed glassmorphism design with fluid gradient accents and offers rich utility tools for daily translations.

## Features

- 🌐 **30+ Global Languages**: Translate text to and from over 30 languages.
- 🔍 **Auto Language Detection**: Unsure of the input language? Let LingoWave detect it for you.
- 🎙️ **Speech-to-Text (Voice Typing)**: Speak into your microphone to type (uses Web Speech Recognition).
- 🔊 **Text-to-Speech (Pronunciation)**: Listen to the correct pronunciation of the original text and the translated text.
- 📋 **One-Click Copy**: Fast clipboard copying with instant animated toast alerts.
- ⭐ **Bookmarks & History**: Save your favorite translations and view your translation history in the slide-out history panel. All data is saved locally using the browser's `localStorage`.
- ⚡ **Auto-Debounced Translation**: Translates dynamically as you type (no need to click the button constantly).
- 📱 **Mobile-First Responsive Design**: Works seamlessly on desktops, tablets, and mobile devices.

## Running the Application

Since LingoWave is built entirely on the front-end, you don't need any complex setup or compile steps!

### Option 1: Direct Open (Easiest)
1. Double-click the `index.html` file in your file explorer.
2. It will open in your default browser and run immediately.

### Option 2: Local HTTP Server (Recommended for Voice Features)
Some browser speech recognition features (like Microphone access) require a secure context or a local server. You can spin up a quick server in the workspace directory:

- **Using Python**:
  ```bash
  python -m http.server 8000
  ```
  Then visit `http://localhost:8000` in your web browser.

- **Using Node.js**:
  ```bash
  npx http-server -p 8000
  ```
  Then visit `http://localhost:8000` in your web browser.

## Technologies Used

- **HTML5**: Semantic document layout.
- **CSS3 (Vanilla)**: Theme variables, Glassmorphism, animations, grid-system, custom scrollbars, and responsiveness.
- **JavaScript (ES6+)**: Custom interface controller, debounce utilities, browser Storage API, and Web Speech APIs.
- **MyMemory Translation API**: A free, public translation API.
- **FontAwesome & Google Fonts (Outfit, Inter)**: Icons and premium typography.
