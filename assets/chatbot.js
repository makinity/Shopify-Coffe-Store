/**
 * chatbot.js — Maki Coffee Co.
 * Floating chatbot widget logic.
 *
 * GEMINI INTEGRATION:
 * Search "GEMINI_API_SLOT" to find where to plug in your API call.
 * The function signature is already set up — just replace the
 * placeholder response with your actual fetch() to Gemini.
 *
 * RECOMMENDED APPROACH for production:
 * Don't call Gemini directly from the browser (exposes your API key).
 * Instead, create a Shopify proxy endpoint or a serverless function
 * (e.g. Vercel Edge Function, Cloudflare Worker) that holds the key
 * and forwards requests to Gemini.
 */

(function () {
  'use strict';

  /* ── DOM refs ── */
  var chatbot      = document.getElementById('chatbot');
  var trigger      = document.getElementById('chatbot-trigger');
  var window_      = document.getElementById('chatbot-window');
  var closeBtn     = document.getElementById('chatbot-close');
  var form         = document.getElementById('chatbot-form');
  var input        = document.getElementById('chatbot-input');
  var messages     = document.getElementById('chatbot-messages');
  var badge        = document.getElementById('chatbot-badge');

  if (!chatbot || !trigger || !window_) return;

  /* ── State ── */
  var isOpen       = false;
  var isTyping     = false;
  var messageCount = 0;

  /* Store name pulled from the page title for context */
  var storeName    = document.title.split('–')[0].trim() || 'Maki Coffee Co.';

  /* System prompt — sent to Gemini with every conversation
   * GEMINI_API_SLOT: update this to match your store's personality */
  var SYSTEM_PROMPT = [
    'You are a friendly and knowledgeable coffee assistant for ' + storeName + ', a specialty coffee brand.',
    'You help customers with: product recommendations (roast level, grind size, brewing method),',
    'order questions, coffee education (origins, flavor profiles, brewing guides), and general store info.',
    'Keep responses concise, warm, and conversational. Use coffee-related emoji occasionally.',
    'If you don\'t know something specific about the store, say so and offer to help in another way.',
    'Always stay on-topic — coffee, the store, and customer service only.'
  ].join(' ');

  /* Conversation history sent to Gemini for context */
  var conversationHistory = [];


  /* ================================================================
   * OPEN / CLOSE
   * ================================================================ */

  function openChat() {
    isOpen = true;
    chatbot.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    window_.setAttribute('aria-hidden', 'false');
    input.focus();
    hideBadge();
    scrollToBottom();
  }

  function closeChat() {
    isOpen = false;
    chatbot.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    window_.setAttribute('aria-hidden', 'true');
  }

  trigger.addEventListener('click', function () {
    isOpen ? closeChat() : openChat();
  });

  closeBtn.addEventListener('click', closeChat);

  /* Close on Escape key */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) closeChat();
  });


  /* ================================================================
   * MESSAGES
   * ================================================================ */

  function getTime() {
    var now = new Date();
    var h   = now.getHours();
    var m   = now.getMinutes().toString().padStart(2, '0');
    var ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + m + ' ' + ampm;
  }

  function addMessage(text, role) {
    var row    = document.createElement('div');
    row.className = 'chatbot__message chatbot__message--' + role;

    var bubble = document.createElement('div');
    bubble.className = 'chatbot__bubble';
    bubble.textContent = text;

    var time   = document.createElement('time');
    time.className = 'chatbot__time';
    time.textContent = getTime();

    row.appendChild(bubble);
    row.appendChild(time);
    messages.appendChild(row);

    scrollToBottom();
    messageCount++;
    return row;
  }

  function showTypingIndicator() {
    var row    = document.createElement('div');
    row.className = 'chatbot__message chatbot__message--bot chatbot__typing';
    row.id = 'chatbot-typing';

    var bubble = document.createElement('div');
    bubble.className = 'chatbot__bubble';
    bubble.innerHTML = [
      '<span class="chatbot__dot"></span>',
      '<span class="chatbot__dot"></span>',
      '<span class="chatbot__dot"></span>'
    ].join('');

    row.appendChild(bubble);
    messages.appendChild(row);
    scrollToBottom();
    return row;
  }

  function removeTypingIndicator() {
    var el = document.getElementById('chatbot-typing');
    if (el) el.remove();
  }

  function scrollToBottom() {
    setTimeout(function () {
      messages.scrollTop = messages.scrollHeight;
    }, 50);
  }

  function showBadge(count) {
    if (isOpen) return;
    badge.textContent = count || '1';
    badge.removeAttribute('hidden');
  }

  function hideBadge() {
    badge.setAttribute('hidden', '');
  }


  /* ================================================================
   * SEND MESSAGE
   * ================================================================ */

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var text = input.value.trim();
    if (!text || isTyping) return;

    input.value = '';
    input.disabled = true;
    isTyping = true;

    /* Add user message to UI */
    addMessage(text, 'user');

    /* Add to conversation history */
    conversationHistory.push({ role: 'user', content: text });

    /* Show typing indicator */
    var typingEl = showTypingIndicator();

    /* ── GEMINI_API_SLOT ────────────────────────────────────────────
     * Replace getBotResponse() below with your actual Gemini API call.
     * The function receives the user's message and conversation history.
     * It should return a Promise that resolves to a string (the reply).
     *
     * Example integration (once you have a proxy endpoint):
     *
     * function getBotResponse(userMessage, history) {
     *   return fetch('/apps/proxy/gemini', {
     *     method: 'POST',
     *     headers: { 'Content-Type': 'application/json' },
     *     body: JSON.stringify({
     *       system: SYSTEM_PROMPT,
     *       history: history,
     *       message: userMessage
     *     })
     *   })
     *   .then(function(r) { return r.json(); })
     *   .then(function(data) { return data.reply; });
     * }
     * ─────────────────────────────────────────────────────────────── */

    getBotResponse(text, conversationHistory)
      .then(function (reply) {
        removeTypingIndicator();
        addMessage(reply, 'bot');
        conversationHistory.push({ role: 'assistant', content: reply });

        if (!isOpen) showBadge(1);
      })
      .catch(function (err) {
        removeTypingIndicator();
        addMessage('Sorry, I\'m having trouble connecting right now. Please try again! ☕', 'bot');
        console.warn('[Chatbot] Error:', err);
      })
      .finally(function () {
        isTyping = false;
        input.disabled = false;
        input.focus();
      });
  });


  /* ================================================================
   * Bot Response — calls the existing MakiSync /api/chat endpoint
   * hosted on Vercel at maki-sync.vercel.app
   *
   * API contract (matches ChatWidget.tsx in MakiSync):
   *   POST /api/chat
   *   Body: { messages: [{ role: 'user'|'bot', text: string }] }
   *   Response: { reply: string }
   * ================================================================ */

  var API_URL = 'https://maki-sync.vercel.app/api/chat';

  function getBotResponse(message, history) {
    /* Build message array in the format the MakiSync API expects */
    var apiMessages = history.map(function (m) {
      return { role: m.role, text: m.content };
    });

    return fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: apiMessages })
    })
      .then(function (r) {
        if (!r.ok) throw new Error('API responded with ' + r.status);
        return r.json();
      })
      .then(function (data) {
        return data.reply || 'Sorry, I couldn\'t process that. ☕';
      });
  }


  /* ================================================================
   * INIT — Show badge after 3s delay to attract attention on first load
   * ================================================================ */

  setTimeout(function () {
    if (!isOpen) showBadge(1);
  }, 3000);

})();
