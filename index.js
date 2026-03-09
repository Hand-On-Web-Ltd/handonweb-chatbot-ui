'use strict';

/**
 * ChatbotUI — a drop-in chat interface widget for any web page.
 * No framework needed. Generates all HTML and CSS dynamically.
 *
 * @example
 * const chat = new ChatbotUI({
 *   container: document.getElementById('chat'),
 *   onSend: (message) => console.log('User said:', message),
 *   title: 'Support Chat',
 * });
 * chat.addMessage('Hello! How can I help?', 'bot');
 */
class ChatbotUI {
  /**
   * @param {object} options
   * @param {HTMLElement|string} options.container - DOM element or selector string
   * @param {function} options.onSend - Called with the message text when user sends
   * @param {string} [options.title='Chat'] - Header title
   * @param {string} [options.placeholder='Type a message...'] - Input placeholder
   * @param {object} [options.theme] - Colour and font overrides
   * @param {string} [options.theme.primaryColor='#2563eb'] - Primary/accent colour
   * @param {string} [options.theme.backgroundColor='#ffffff'] - Chat background
   * @param {string} [options.theme.fontFamily='system-ui, -apple-system, sans-serif'] - Font
   */
  constructor(options = {}) {
    if (!options.container) {
      throw new Error('container is required');
    }
    if (!options.onSend || typeof options.onSend !== 'function') {
      throw new Error('onSend callback is required');
    }

    this.onSend = options.onSend;
    this.title = options.title || 'Chat';
    this.placeholder = options.placeholder || 'Type a message...';
    this.theme = {
      primaryColor: '#2563eb',
      backgroundColor: '#ffffff',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      ...options.theme,
    };

    // Resolve container
    if (typeof options.container === 'string') {
      this.container = document.querySelector(options.container);
      if (!this.container) throw new Error(`Container not found: ${options.container}`);
    } else {
      this.container = options.container;
    }

    this._injectStyles();
    this._render();
  }

  /**
   * Inject the widget CSS into the page.
   */
  _injectStyles() {
    if (document.getElementById('chatbot-ui-styles')) return;

    const style = document.createElement('style');
    style.id = 'chatbot-ui-styles';
    style.textContent = `
      .chatbot-ui-wrapper {
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 300px;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        overflow: hidden;
        font-family: ${this.theme.fontFamily};
        background: ${this.theme.backgroundColor};
      }
      .chatbot-ui-header {
        background: ${this.theme.primaryColor};
        color: #fff;
        padding: 14px 18px;
        font-size: 16px;
        font-weight: 600;
      }
      .chatbot-ui-messages {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .chatbot-ui-msg {
        max-width: 80%;
        padding: 10px 14px;
        border-radius: 16px;
        font-size: 14px;
        line-height: 1.5;
        word-wrap: break-word;
      }
      .chatbot-ui-msg-bot {
        align-self: flex-start;
        background: #f3f4f6;
        color: #1f2937;
        border-bottom-left-radius: 4px;
      }
      .chatbot-ui-msg-user {
        align-self: flex-end;
        background: ${this.theme.primaryColor};
        color: #fff;
        border-bottom-right-radius: 4px;
      }
      .chatbot-ui-typing {
        align-self: flex-start;
        padding: 10px 14px;
        background: #f3f4f6;
        border-radius: 16px;
        display: none;
      }
      .chatbot-ui-typing span {
        display: inline-block;
        width: 8px;
        height: 8px;
        background: #9ca3af;
        border-radius: 50%;
        margin: 0 2px;
        animation: chatbot-ui-bounce 1.4s infinite ease-in-out both;
      }
      .chatbot-ui-typing span:nth-child(1) { animation-delay: -0.32s; }
      .chatbot-ui-typing span:nth-child(2) { animation-delay: -0.16s; }
      @keyframes chatbot-ui-bounce {
        0%, 80%, 100% { transform: scale(0); }
        40% { transform: scale(1); }
      }
      .chatbot-ui-input-area {
        display: flex;
        padding: 12px;
        border-top: 1px solid #e5e7eb;
        gap: 8px;
      }
      .chatbot-ui-input {
        flex: 1;
        border: 1px solid #d1d5db;
        border-radius: 8px;
        padding: 10px 14px;
        font-size: 14px;
        font-family: inherit;
        outline: none;
        transition: border-color 0.2s;
      }
      .chatbot-ui-input:focus {
        border-color: ${this.theme.primaryColor};
      }
      .chatbot-ui-send {
        background: ${this.theme.primaryColor};
        color: #fff;
        border: none;
        border-radius: 8px;
        padding: 10px 18px;
        font-size: 14px;
        cursor: pointer;
        font-family: inherit;
        transition: opacity 0.2s;
      }
      .chatbot-ui-send:hover { opacity: 0.9; }
      @media (max-width: 480px) {
        .chatbot-ui-msg { max-width: 90%; }
        .chatbot-ui-input-area { padding: 8px; }
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Build the widget DOM.
   */
  _render() {
    this.container.innerHTML = `
      <div class="chatbot-ui-wrapper">
        <div class="chatbot-ui-header">${this._escapeHtml(this.title)}</div>
        <div class="chatbot-ui-messages">
          <div class="chatbot-ui-typing">
            <span></span><span></span><span></span>
          </div>
        </div>
        <div class="chatbot-ui-input-area">
          <input class="chatbot-ui-input" type="text" placeholder="${this._escapeHtml(this.placeholder)}" />
          <button class="chatbot-ui-send">Send</button>
        </div>
      </div>
    `;

    this._messagesEl = this.container.querySelector('.chatbot-ui-messages');
    this._typingEl = this.container.querySelector('.chatbot-ui-typing');
    this._inputEl = this.container.querySelector('.chatbot-ui-input');
    this._sendBtn = this.container.querySelector('.chatbot-ui-send');

    this._sendBtn.addEventListener('click', () => this._handleSend());
    this._inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._handleSend();
    });
  }

  /**
   * Handle the send action.
   */
  _handleSend() {
    const text = this._inputEl.value.trim();
    if (!text) return;
    this._inputEl.value = '';
    this.addMessage(text, 'user');
    this.onSend(text);
  }

  /**
   * Escape HTML to prevent XSS.
   * @param {string} str
   * @returns {string}
   */
  _escapeHtml(str) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(str).replace(/[&<>"']/g, c => map[c]);
  }

  /**
   * Add a message to the chat.
   * @param {string} text - Message content
   * @param {'bot'|'user'} sender - Who sent it
   */
  addMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `chatbot-ui-msg chatbot-ui-msg-${sender}`;
    div.textContent = text;
    this._messagesEl.insertBefore(div, this._typingEl);
    this._messagesEl.scrollTop = this._messagesEl.scrollHeight;
  }

  /**
   * Show the typing indicator.
   */
  showTyping() {
    this._typingEl.style.display = 'block';
    this._messagesEl.scrollTop = this._messagesEl.scrollHeight;
  }

  /**
   * Hide the typing indicator.
   */
  hideTyping() {
    this._typingEl.style.display = 'none';
  }

  /**
   * Clear all messages from the chat.
   */
  clear() {
    const messages = this._messagesEl.querySelectorAll('.chatbot-ui-msg');
    messages.forEach(m => m.remove());
  }
}

// Support both CommonJS and browser global
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ChatbotUI };
} else if (typeof window !== 'undefined') {
  window.ChatbotUI = ChatbotUI;
}
