/* ==========================================
   LingoWave Application Logic
   Handles: API calls, Web Speech, localStorage,
            UI interactions, & Toast notifications
   ========================================== */

// --- Global Constants & State ---
const LANGUAGES = [
 
  { code: 'af', name: 'Afrikaans', flag: '🇿🇦' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'bn', name: 'Bengali', flag: '🇧🇩' },
  { code: 'bg', name: 'Bulgarian', flag: '🇧🇬' },
  { code: 'ca', name: 'Catalan', flag: '🇪🇸' },
  { code: 'zh-CN', name: 'Chinese (Simplified)', flag: '🇨🇳' },
  { code: 'zh-TW', name: 'Chinese (Traditional)', flag: '🇹🇼' },
  { code: 'hr', name: 'Croatian', flag: '🇭🇷' },
  { code: 'cs', name: 'Czech', flag: '🇨🇿' },
  { code: 'da', name: 'Danish', flag: '🇩🇰' },
  { code: 'nl', name: 'Dutch', flag: '🇳🇱' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'en-GB', name: 'English (UK)', flag: '🇬🇧' },
  { code: 'en-US', name: 'English (US)', flag: '🇺🇸' },
  { code: 'et', name: 'Estonian', flag: '🇪🇪' },
  { code: 'fi', name: 'Finnish', flag: '🇫🇮' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'el', name: 'Greek', flag: '🇬🇷' },
  { code: 'gu', name: 'Gujarati', flag: '🇮🇳' },
  { code: 'he', name: 'Hebrew', flag: '🇮🇱' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'hu', name: 'Hungarian', flag: '🇭🇺' },
  { code: 'id', name: 'Indonesian', flag: '🇮🇩' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'kn', name: 'Kannada', flag: '🇮🇳' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'lv', name: 'Latvian', flag: '🇱🇻' },
  { code: 'lt', name: 'Lithuanian', flag: '🇱🇹' },
  { code: 'ml', name: 'Malayalam', flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi', flag: '🇮🇳' },
  { code: 'ne', name: 'Nepali', flag: '🇳🇵' },
  { code: 'no', name: 'Norwegian', flag: '🇳🇴' },
  { code: 'fa', name: 'Persian', flag: '🇮🇷' },
  { code: 'pl', name: 'Polish', flag: '🇵🇱' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)', flag: '🇧🇷' },
  { code: 'pa', name: 'Punjabi', flag: '🇮🇳' },
  { code: 'ro', name: 'Romanian', flag: '🇷🇴' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'sr', name: 'Serbian', flag: '🇷🇸' },
  { code: 'si', name: 'Sinhala', flag: '🇱🇰' },
  { code: 'sk', name: 'Slovak', flag: '🇸🇰' },
  { code: 'sl', name: 'Slovenian', flag: '🇸🇮' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'sv', name: 'Swedish', flag: '🇸🇪' },
  { code: 'sw', name: 'Swahili', flag: '🇰🇪' },
  { code: 'ta', name: 'Tamil', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', flag: '🇮🇳' },
  { code: 'th', name: 'Thai', flag: '🇹🇭' },
  { code: 'tr', name: 'Turkish', flag: '🇹🇷' },
  { code: 'uk', name: 'Ukrainian', flag: '🇺🇦' },
  { code: 'ur', name: 'Urdu', flag: '🇵🇰' },
  { code: 'vi', name: 'Vietnamese', flag: '🇻🇳' },
  { code: 'cy', name: 'Welsh', flag: '🏴' }
];

let appState = {
  srcLang: 'autodetect',
  tgtLang: 'en',
  detectedLangCode: '',
  translationDebounceTimer: null,
  isRecording: false,
  recognition: null,
  activeSpeechUtterance: null,
  history: JSON.parse(localStorage.getItem('lingowave_history')) || [],
  favorites: JSON.parse(localStorage.getItem('lingowave_favorites')) || []
};

// --- DOM Elements ---
const srcLangBtn = document.getElementById('src-lang-btn');
const srcLangDropdown = document.getElementById('src-lang-dropdown');
const srcLangList = document.getElementById('src-lang-list');

const tgtLangBtn = document.getElementById('tgt-lang-btn');
const tgtLangDropdown = document.getElementById('tgt-lang-dropdown');
const tgtLangList = document.getElementById('tgt-lang-list');

const swapLangsBtn = document.getElementById('swap-langs-btn');
const sourceText = document.getElementById('source-text');
const clearTextBtn = document.getElementById('clear-text-btn');
const charCounter = document.getElementById('char-counter');

const targetText = document.getElementById('target-text');
const targetTextPlaceholder = document.getElementById('target-text-placeholder');
const translationLoader = document.getElementById('translation-loader');
const detectedLangBadge = document.getElementById('detected-lang-badge');

const voiceInputBtn = document.getElementById('voice-input-btn');
const ttsSourceBtn = document.getElementById('tts-source-btn');
const ttsTargetBtn = document.getElementById('tts-target-btn');
const copyTargetBtn = document.getElementById('copy-target-btn');
const saveTranslationBtn = document.getElementById('save-translation-btn');
const translateTriggerBtn = document.getElementById('translate-trigger-btn');

// Sidebar
const historySidebar = document.getElementById('history-sidebar');
const toggleHistoryBtn = document.getElementById('toggle-history-btn');
const closeSidebarBtn = document.getElementById('close-sidebar-btn');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const tabHistory = document.getElementById('tab-history');
const tabFavorites = document.getElementById('tab-favorites');
const historyPanel = document.getElementById('history-panel');
const favoritesPanel = document.getElementById('favorites-panel');
const historyList = document.getElementById('history-list');
const favoritesList = document.getElementById('favorites-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');
const clearFavoritesBtn = document.getElementById('clear-favorites-btn');

const toastContainer = document.getElementById('toast-container');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  populateLanguages();
  setupEventListeners();
  updateUIFromState();
  initSpeechRecognition();
  renderHistory();
  renderFavorites();
});

// --- UI Construction ---
function populateLanguages() {
  // Populate source languages (includes Detect Language)
  srcLangList.innerHTML = '';
  LANGUAGES.forEach(lang => {
    const li = document.createElement('li');
    li.className = `lang-item ${appState.srcLang === lang.code ? 'selected' : ''}`;
    li.dataset.code = lang.code;
    li.innerHTML = `<span class="flag">${lang.flag}</span><span class="name">${lang.name}</span>`;
    li.addEventListener('click', () => selectLanguage('src', lang.code));
    srcLangList.appendChild(li);
  });

  // Populate target languages (excludes Detect Language)
  tgtLangList.innerHTML = '';
  LANGUAGES.filter(lang => lang.code !== 'autodetect').forEach(lang => {
    const li = document.createElement('li');
    li.className = `lang-item ${appState.tgtLang === lang.code ? 'selected' : ''}`;
    li.dataset.code = lang.code;
    li.innerHTML = `<span class="flag">${lang.flag}</span><span class="name">${lang.name}</span>`;
    li.addEventListener('click', () => selectLanguage('tgt', lang.code));
    tgtLangList.appendChild(li);
  });
}

function updateUIFromState() {
  // Update Source Lang Button
  const srcLang = LANGUAGES.find(l => l.code === appState.srcLang);
  srcLangBtn.querySelector('.selected-lang-flag').innerHTML = srcLang.flag;
  srcLangBtn.querySelector('.selected-lang-name').textContent = srcLang.name;

  // Update Target Lang Button
  const tgtLang = LANGUAGES.find(l => l.code === appState.tgtLang);
  tgtLangBtn.querySelector('.selected-lang-flag').textContent = tgtLang.flag;
  tgtLangBtn.querySelector('.selected-lang-name').textContent = tgtLang.name;

  // Check if Swap button should be disabled (cannot swap if source is autodetect)
  if (appState.srcLang === 'autodetect') {
    swapLangsBtn.style.opacity = '0.3';
    swapLangsBtn.style.pointerEvents = 'none';
  } else {
    swapLangsBtn.style.opacity = '1';
    swapLangsBtn.style.pointerEvents = 'auto';
  }
}

// --- Event Handlers & Core Features ---
function setupEventListeners() {
  // Dropdown Toggle Handlers
  srcLangBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    srcLangDropdown.classList.toggle('hidden');
    srcLangBtn.parentElement.classList.toggle('open');
    tgtLangDropdown.classList.add('hidden');
    tgtLangBtn.parentElement.classList.remove('open');
  });

  tgtLangBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    tgtLangDropdown.classList.toggle('hidden');
    tgtLangBtn.parentElement.classList.toggle('open');
    srcLangDropdown.classList.add('hidden');
    srcLangBtn.parentElement.classList.remove('open');
  });

  // Close dropdowns on outside click
  document.addEventListener('click', () => {
    srcLangDropdown.classList.add('hidden');
    srcLangBtn.parentElement.classList.remove('open');
    tgtLangDropdown.classList.add('hidden');
    tgtLangBtn.parentElement.classList.remove('open');
  });

  // Search filter inside dropdowns
  document.querySelectorAll('.lang-search-input').forEach(input => {
    input.addEventListener('click', (e) => e.stopPropagation()); // prevent closing dropdown
    input.addEventListener('input', (e) => {
      const value = e.target.value.toLowerCase();
      const items = e.target.parentElement.nextElementSibling.querySelectorAll('.lang-item');
      items.forEach(item => {
        const name = item.querySelector('.name').textContent.toLowerCase();
        if (name.includes(value)) {
          item.style.display = 'flex';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Swap Languages
  swapLangsBtn.addEventListener('click', () => {
    if (appState.srcLang === 'autodetect') return;
    
    // Rotate animation
    swapLangsBtn.style.transform = swapLangsBtn.style.transform === 'rotate(180deg)' ? 'rotate(0deg)' : 'rotate(180deg)';

    const temp = appState.srcLang;
    appState.srcLang = appState.tgtLang;
    appState.tgtLang = temp;

    // Swap texts
    const srcTextVal = sourceText.value;
    const tgtTextVal = targetText.textContent;
    
    if (tgtTextVal && !targetText.classList.contains('hidden')) {
      sourceText.value = tgtTextVal;
      targetText.textContent = srcTextVal;
      updateTextareaUI();
    }

    populateLanguages();
    updateUIFromState();
    
    if (sourceText.value.trim() !== '') {
      performTranslation();
    }
  });

  // Textarea input monitoring
  sourceText.addEventListener('input', () => {
    updateTextareaUI();
    
    // Clear existing debounce timer
    clearTimeout(appState.translationDebounceTimer);

    if (sourceText.value.trim() === '') {
      clearTranslationPanel();
      return;
    }

    // Set new debounce timer (600ms)
    appState.translationDebounceTimer = setTimeout(() => {
      performTranslation();
    }, 600);
  });

  // Clear Source Text
  clearTextBtn.addEventListener('click', () => {
    sourceText.value = '';
    updateTextareaUI();
    clearTranslationPanel();
    sourceText.focus();
  });

  // Copy Translation
  copyTargetBtn.addEventListener('click', () => {
    const textToCopy = targetText.textContent;
    if (!textToCopy) return;

    navigator.clipboard.writeText(textToCopy)
      .then(() => showToast('Copied translation to clipboard!', 'success'))
      .catch(() => showToast('Failed to copy text.', 'error'));
  });

  // Bookmark / Save Translation
  saveTranslationBtn.addEventListener('click', () => {
    const srcVal = sourceText.value.trim();
    const tgtVal = targetText.textContent.trim();
    if (!srcVal || !tgtVal) return;

    const fromLang = appState.srcLang === 'autodetect' && appState.detectedLangCode ? appState.detectedLangCode : appState.srcLang;
    const toLang = appState.tgtLang;

    // Check if already in favorites
    const existsIndex = appState.favorites.findIndex(
      item => item.srcText.toLowerCase() === srcVal.toLowerCase() && item.from === fromLang && item.to === toLang
    );

    if (existsIndex > -1) {
      // Remove it (toggle off)
      appState.favorites.splice(existsIndex, 1);
      saveTranslationBtn.querySelector('i').className = 'fa-regular fa-star';
      showToast('Removed from Bookmarks.', 'info');
    } else {
      // Add to favorites
      const favItem = {
        id: Date.now(),
        srcText: srcVal,
        tgtText: tgtVal,
        from: fromLang,
        to: toLang,
        timestamp: new Date().toISOString()
      };
      appState.favorites.unshift(favItem);
      saveTranslationBtn.querySelector('i').className = 'fa-solid fa-star';
      showToast('Saved to Bookmarks!', 'success');
    }

    localStorage.setItem('lingowave_favorites', JSON.stringify(appState.favorites));
    renderFavorites();
  });

  // Manual Translate Trigger
  translateTriggerBtn.addEventListener('click', () => {
    if (sourceText.value.trim() !== '') {
      performTranslation();
    } else {
      showToast('Please type some text to translate.', 'info');
    }
  });

  // Sidebar controls
  toggleHistoryBtn.addEventListener('click', openSidebar);
  closeSidebarBtn.addEventListener('click', closeSidebar);
  sidebarOverlay.addEventListener('click', closeSidebar);

  // Tabs toggle inside Sidebar
  tabHistory.addEventListener('click', () => {
    tabHistory.classList.add('active');
    tabFavorites.classList.remove('active');
    historyPanel.classList.add('active');
    favoritesPanel.classList.remove('active');
  });

  tabFavorites.addEventListener('click', () => {
    tabFavorites.classList.add('active');
    tabHistory.classList.remove('active');
    favoritesPanel.classList.add('active');
    historyPanel.classList.remove('active');
  });

  // Sidebar Clear Buttons
  clearHistoryBtn.addEventListener('click', () => {
    appState.history = [];
    localStorage.setItem('lingowave_history', JSON.stringify([]));
    renderHistory();
    showToast('Translation history cleared.', 'info');
  });

  clearFavoritesBtn.addEventListener('click', () => {
    appState.favorites = [];
    localStorage.setItem('lingowave_favorites', JSON.stringify([]));
    renderFavorites();
    // Update star button state if current selection matches any
    saveTranslationBtn.querySelector('i').className = 'fa-regular fa-star';
    showToast('Bookmarked items cleared.', 'info');
  });

  // TTS Speech Synthesis Handlers
  ttsSourceBtn.addEventListener('click', () => {
    const text = sourceText.value.trim();
    if (!text) return;
    
    const lang = appState.srcLang === 'autodetect' ? (appState.detectedLangCode || 'en') : appState.srcLang;
    speakText(text, lang, ttsSourceBtn);
  });

  ttsTargetBtn.addEventListener('click', () => {
    const text = targetText.textContent.trim();
    if (!text) return;
    
    speakText(text, appState.tgtLang, ttsTargetBtn);
  });
}

// --- Textarea Layout Helper ---
function updateTextareaUI() {
  const length = sourceText.value.length;
  charCounter.textContent = `${length} / 1000`;
  
  if (length > 0) {
    clearTextBtn.classList.remove('hidden');
  } else {
    clearTextBtn.classList.add('hidden');
  }
}

// --- Language Dropdown Selection Helper ---
function selectLanguage(type, code) {
  if (type === 'src') {
    appState.srcLang = code;
    // reset detected language
    appState.detectedLangCode = '';
    detectedLangBadge.classList.add('hidden');
  } else {
    appState.tgtLang = code;
  }
  
  populateLanguages();
  updateUIFromState();

  // Reset dropdown search filters
  document.querySelectorAll('.lang-search-input').forEach(input => input.value = '');

  if (sourceText.value.trim() !== '') {
    performTranslation();
  }
}

// --- Clear Panels Helper ---
function clearTranslationPanel() {
  targetText.textContent = '';
  targetText.classList.add('hidden');
  targetTextPlaceholder.classList.remove('hidden');
  detectedLangBadge.classList.add('hidden');
  translationLoader.classList.add('hidden');
  
  // Disable actions
  ttsTargetBtn.classList.add('disabled');
  ttsTargetBtn.disabled = true;
  copyTargetBtn.classList.add('disabled');
  copyTargetBtn.disabled = true;
  saveTranslationBtn.classList.add('disabled');
  saveTranslationBtn.disabled = true;
  saveTranslationBtn.querySelector('i').className = 'fa-regular fa-star';
}

// --- Translation API Client ---
async function performTranslation() {
  const queryText = sourceText.value.trim();
  if (!queryText) return;

  // Show loading
  targetTextPlaceholder.classList.add('hidden');
  targetText.classList.add('hidden');
  translationLoader.classList.remove('hidden');

  // Disable actions during loading
  ttsTargetBtn.classList.add('disabled');
  ttsTargetBtn.disabled = true;
  copyTargetBtn.classList.add('disabled');
  copyTargetBtn.disabled = true;
  saveTranslationBtn.classList.add('disabled');
  saveTranslationBtn.disabled = true;

  try {
    const fromLang = appState.srcLang;
    const toLang = appState.tgtLang;
    const langpair = `${fromLang}|${toLang}`;

    // Request MyMemory API
    // MyMemory API limits: 1000 words per day without key.
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(queryText)}&langpair=${langpair}`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error('API server returned error');
    
    const data = await response.json();

    if (data.responseStatus !== 200) {
      throw new Error(data.responseDetails || 'Translation failed');
    }

    const translatedText = data.responseData.translatedText;
    
    // UI update
    translationLoader.classList.add('hidden');
    targetText.textContent = translatedText;
    targetText.classList.remove('hidden');

    // Enable target action buttons
    ttsTargetBtn.classList.remove('disabled');
    ttsTargetBtn.disabled = false;
    copyTargetBtn.classList.remove('disabled');
    copyTargetBtn.disabled = false;
    saveTranslationBtn.classList.remove('disabled');
    saveTranslationBtn.disabled = false;

    // Detect language handling
    if (fromLang === 'autodetect' && data.matches && data.matches.length > 0) {
      // Find the match that has language details
      const primaryMatch = data.matches.find(m => m.source && m.source !== 'all');
      if (primaryMatch) {
        // e.g. "en-US" or "es-ES"
        const sourceLangFull = primaryMatch.source; 
        const matchedCode = sourceLangFull.split('-')[0].toLowerCase();
        
        appState.detectedLangCode = matchedCode;
        const langObj = LANGUAGES.find(l => l.code === matchedCode);
        if (langObj) {
          detectedLangBadge.textContent = `Detected: ${langObj.name}`;
          detectedLangBadge.classList.remove('hidden');
        }
      }
    } else {
      detectedLangBadge.classList.add('hidden');
    }

    // Toggle Bookmark star icon based on database
    const exactFromLang = fromLang === 'autodetect' && appState.detectedLangCode ? appState.detectedLangCode : fromLang;
    const isBookmarked = appState.favorites.some(
      item => item.srcText.toLowerCase() === queryText.toLowerCase() && item.from === exactFromLang && item.to === toLang
    );
    saveTranslationBtn.querySelector('i').className = isBookmarked ? 'fa-solid fa-star' : 'fa-regular fa-star';

    // Store in History
    addToHistory(queryText, translatedText, exactFromLang, toLang);

  } catch (err) {
    console.error('Translation error:', err);
    translationLoader.classList.add('hidden');
    targetTextPlaceholder.textContent = 'Translation failed. Please try again.';
    targetTextPlaceholder.classList.remove('hidden');
    showToast('Translation error. Check your connection.', 'error');
  }
}

// --- History & Favorites DB Manager ---
function addToHistory(srcText, tgtText, from, to) {
  // Avoid duplicating last item
  if (appState.history.length > 0) {
    const lastItem = appState.history[0];
    if (lastItem.srcText.toLowerCase() === srcText.toLowerCase() && lastItem.from === from && lastItem.to === to) {
      return;
    }
  }

  const historyItem = {
    id: Date.now(),
    srcText,
    tgtText,
    from,
    to,
    timestamp: new Date().toISOString()
  };

  appState.history.unshift(historyItem);
  
  // Cap history at 50 items
  if (appState.history.length > 50) {
    appState.history.pop();
  }

  localStorage.setItem('lingowave_history', JSON.stringify(appState.history));
  renderHistory();
}

function renderHistory() {
  if (appState.history.length === 0) {
    historyList.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-folder-open"></i>
        <p>No translation history yet.</p>
      </div>
    `;
    return;
  }

  historyList.innerHTML = '';
  appState.history.forEach(item => {
    const fromLang = LANGUAGES.find(l => l.code === item.from) || { name: item.from, flag: '🌐' };
    const toLang = LANGUAGES.find(l => l.code === item.to) || { name: item.to, flag: '🌐' };

    const isFav = appState.favorites.some(
      f => f.srcText.toLowerCase() === item.srcText.toLowerCase() && f.from === item.from && f.to === item.to
    );

    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
      <div class="history-item-header">
        <span class="history-langs">${fromLang.name} → ${toLang.name}</span>
        <div class="history-actions">
          <button class="history-action-btn toggle-star-btn ${isFav ? 'star-active' : ''}" title="Bookmark">
            <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-star"></i>
          </button>
          <button class="history-action-btn delete-hist-btn" title="Delete">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
      <div class="history-texts">
        <p class="history-src">${escapeHTML(item.srcText)}</p>
        <p class="history-tgt">${escapeHTML(item.tgtText)}</p>
      </div>
    `;

    // Click to restore
    div.querySelector('.history-texts').addEventListener('click', () => {
      restoreTranslation(item.srcText, item.from, item.to);
      closeSidebar();
    });

    // Star Toggle
    div.querySelector('.toggle-star-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavoriteFromHistory(item);
    });

    // Individual Delete
    div.querySelector('.delete-hist-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteHistoryItem(item.id);
    });

    historyList.appendChild(div);
  });
}

function renderFavorites() {
  if (appState.favorites.length === 0) {
    favoritesList.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-star"></i>
        <p>No bookmarked translations yet.</p>
      </div>
    `;
    return;
  }

  favoritesList.innerHTML = '';
  appState.favorites.forEach(item => {
    const fromLang = LANGUAGES.find(l => l.code === item.from) || { name: item.from, flag: '🌐' };
    const toLang = LANGUAGES.find(l => l.code === item.to) || { name: item.to, flag: '🌐' };

    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
      <div class="history-item-header">
        <span class="history-langs">${fromLang.name} → ${toLang.name}</span>
        <div class="history-actions">
          <button class="history-action-btn remove-fav-btn star-active" title="Remove Bookmark">
            <i class="fa-solid fa-star"></i>
          </button>
        </div>
      </div>
      <div class="history-texts">
        <p class="history-src">${escapeHTML(item.srcText)}</p>
        <p class="history-tgt">${escapeHTML(item.tgtText)}</p>
      </div>
    `;

    // Click to restore
    div.querySelector('.history-texts').addEventListener('click', () => {
      restoreTranslation(item.srcText, item.from, item.to);
      closeSidebar();
    });

    // Remove from Favs
    div.querySelector('.remove-fav-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavoriteFromHistory(item);
    });

    favoritesList.appendChild(div);
  });
}

function deleteHistoryItem(id) {
  appState.history = appState.history.filter(item => item.id !== id);
  localStorage.setItem('lingowave_history', JSON.stringify(appState.history));
  renderHistory();
  showToast('Item deleted from history.', 'info');
}

function toggleFavoriteFromHistory(item) {
  const existsIndex = appState.favorites.findIndex(
    f => f.srcText.toLowerCase() === item.srcText.toLowerCase() && f.from === item.from && f.to === item.to
  );

  if (existsIndex > -1) {
    appState.favorites.splice(existsIndex, 1);
    showToast('Removed from Bookmarks.', 'info');
  } else {
    appState.favorites.unshift({
      id: Date.now(),
      srcText: item.srcText,
      tgtText: item.tgtText,
      from: item.from,
      to: item.to,
      timestamp: new Date().toISOString()
    });
    showToast('Saved to Bookmarks!', 'success');
  }

  localStorage.setItem('lingowave_favorites', JSON.stringify(appState.favorites));
  renderFavorites();
  renderHistory();

  // Sync translator page bookmark icon
  const currentSrc = sourceText.value.trim();
  const currentFrom = appState.srcLang === 'autodetect' && appState.detectedLangCode ? appState.detectedLangCode : appState.srcLang;
  if (currentSrc.toLowerCase() === item.srcText.toLowerCase() && currentFrom === item.from && appState.tgtLang === item.to) {
    const isNowFav = appState.favorites.some(
      f => f.srcText.toLowerCase() === item.srcText.toLowerCase() && f.from === item.from && f.to === item.to
    );
    saveTranslationBtn.querySelector('i').className = isNowFav ? 'fa-solid fa-star' : 'fa-regular fa-star';
  }
}

function restoreTranslation(srcText, from, to) {
  sourceText.value = srcText;
  appState.srcLang = LANGUAGES.some(l => l.code === from) ? from : 'autodetect';
  appState.tgtLang = to;

  updateTextareaUI();
  populateLanguages();
  updateUIFromState();
  performTranslation();
}

// --- Voice Recognition Interface (Speech-to-Text) ---
function initSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  
  if (!SpeechRecognition) {
    voiceInputBtn.classList.add('disabled');
    voiceInputBtn.title = 'Speech recognition not supported in this browser.';
    return;
  }

  appState.recognition = new SpeechRecognition();
  appState.recognition.continuous = false;
  appState.recognition.interimResults = false;

  // On speech start
  appState.recognition.onstart = () => {
    appState.isRecording = true;
    voiceInputBtn.classList.add('active');
    showToast('Listening... Speak now.', 'info');
  };

  // On result
  appState.recognition.onresult = (event) => {
    const resultText = event.results[0][0].transcript;
    if (resultText) {
      sourceText.value = (sourceText.value.trim() + ' ' + resultText).trim();
      updateTextareaUI();
      performTranslation();
    }
  };

  // On error
  appState.recognition.onerror = (event) => {
    console.error('Speech recognition error:', event.error);
    stopRecording();
    if (event.error === 'not-allowed') {
      showToast('Microphone access blocked.', 'error');
    } else {
      showToast('Voice typing error.', 'error');
    }
  };

  // On end
  appState.recognition.onend = () => {
    stopRecording();
  };

  // Toggle button click listener
  voiceInputBtn.addEventListener('click', () => {
    if (voiceInputBtn.classList.contains('disabled')) return;

    if (appState.isRecording) {
      appState.recognition.stop();
    } else {
      // Set recognition language
      const lang = appState.srcLang === 'autodetect' ? 'en' : appState.srcLang;
      appState.recognition.lang = getLangSpeechTag(lang);
      appState.recognition.start();
    }
  });
}

function stopRecording() {
  appState.isRecording = false;
  voiceInputBtn.classList.remove('active');
}

// --- Speech Synthesis Helper (Text-to-Speech) ---
function speakText(text, langCode, buttonEl) {
  if (!('speechSynthesis' in window)) {
    showToast('Text-to-speech not supported.', 'error');
    return;
  }

  // If already speaking, cancel it
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    // If clicking same button that was speaking, we toggle it off and return
    if (buttonEl.classList.contains('active')) {
      buttonEl.classList.remove('active');
      return;
    }
    // Remove active styles from other speaking buttons
    document.querySelectorAll('.panel-action-btn').forEach(btn => btn.classList.remove('active'));
  }

  buttonEl.classList.add('active');

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = getLangSpeechTag(langCode);

  // Pick optimal voice for the language code
  const voices = window.speechSynthesis.getVoices();
  const matchLangTag = utterance.lang.toLowerCase();
  
  // Find matching voice
  const voice = voices.find(v => v.lang.toLowerCase() === matchLangTag || v.lang.toLowerCase().startsWith(matchLangTag.split('-')[0]));
  if (voice) utterance.voice = voice;

  utterance.onend = () => {
    buttonEl.classList.remove('active');
  };

  utterance.onerror = (e) => {
    console.error('Speech synthesis error:', e);
    buttonEl.classList.remove('active');
  };

  window.speechSynthesis.speak(utterance);
}

// --- Utilities ---

// Map language codes to BCP 47 language tags for Speech Recognition/Synthesis
function getLangSpeechTag(code) {
  const speechTags = {
    'en': 'en-US',
    'es': 'es-ES',
    'fr': 'fr-FR',
    'de': 'de-DE',
    'it': 'it-IT',
    'pt': 'pt-PT',
    'ru': 'ru-RU',
    'zh': 'zh-CN',
    'ja': 'ja-JP',
    'ko': 'ko-KR',
    'hi': 'hi-IN',
    'ar': 'ar-SA',
    'tr': 'tr-TR',
    'nl': 'nl-NL',
    'pl': 'pl-PL',
    'sv': 'sv-SE',
    'da': 'da-DK',
    'fi': 'fi-FI',
    'no': 'no-NO',
    'el': 'el-GR',
    'he': 'he-IL',
    'id': 'id-ID',
    'ms': 'ms-MY',
    'th': 'th-TH',
    'vi': 'vi-VN',
    'cs': 'cs-CZ',
    'hu': 'hu-HU',
    'ro': 'ro-RO',
    'uk': 'uk-UA',
    'fa': 'fa-IR',
    'ur': 'ur-PK',
    'ta': 'ta-IN',
    'te': 'te-IN',
    'bn': 'bn-BD'
  };
  return speechTags[code] || code;
}

// Show Toast Notification
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = '<i class="fa-solid fa-circle-info"></i>';
  if (type === 'success') icon = '<i class="fa-solid fa-circle-check"></i>';
  else if (type === 'error') icon = '<i class="fa-solid fa-circle-exclamation"></i>';

  toast.innerHTML = `${icon}<span>${message}</span>`;
  
  toastContainer.appendChild(toast);

  // Auto-remove
  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('transitionend', () => {
      toast.remove();
    });
  }, 3000);
}

// Sidebar open/close helpers
function openSidebar() {
  historySidebar.classList.add('open');
  sidebarOverlay.classList.add('open');
}

function closeSidebar() {
  historySidebar.classList.remove('open');
  sidebarOverlay.classList.remove('open');
}

// Escape HTML utility for securing content injection
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
