# handonweb-chatbot-ui

Drop-in chat interface widget for any web page. Vanilla JS — no React, no Vue, no framework needed. Mobile responsive with a typing indicator animation. Zero dependencies.

## Install

```bash
npm install handonweb-chatbot-ui
```

Or include directly in HTML:
```html
<script src="path/to/index.js"></script>
```

## Usage

```html
<div id="chat" style="width: 400px; height: 500px;"></div>

<script>
const chat = new ChatbotUI({
  container: '#chat',
  title: 'Support Chat',
  placeholder: 'Ask us anything...',
  onSend: function(message) {
    chat.showTyping();
    // Call your API here, then:
    setTimeout(() => {
      chat.hideTyping();
      chat.addMessage('Got your message!', 'bot');
    }, 1000);
  },
});

chat.addMessage('Hello! How can I help?', 'bot');
</script>
```

## API

### `new ChatbotUI(options)`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `container` | `Element\|string` | *required* | DOM element or CSS selector |
| `onSend` | `function` | *required* | Called with the message text when user sends |
| `title` | `string` | `'Chat'` | Header title |
| `placeholder` | `string` | `'Type a message...'` | Input placeholder |
| `theme` | `object` | see below | Colour and font overrides |

### Theme Options

| Key | Default |
|-----|---------|
| `primaryColor` | `'#2563eb'` |
| `backgroundColor` | `'#ffffff'` |
| `fontFamily` | `'system-ui, -apple-system, sans-serif'` |

### Methods

#### `chat.addMessage(text, sender)`
Add a message bubble. `sender` is either `'bot'` or `'user'`.

#### `chat.showTyping()`
Show the animated typing indicator (three bouncing dots).

#### `chat.hideTyping()`
Hide the typing indicator.

#### `chat.clear()`
Remove all messages from the chat window.

## Features

- Works with any backend — just wire up the `onSend` callback
- All HTML and CSS is generated dynamically, no extra files needed
- XSS-safe — all user input is escaped
- Mobile responsive
- Typing indicator with bounce animation
- Customisable colours and fonts

## About Hand On Web
We build AI chatbots, voice agents, and automation tools for businesses.
- 🌐 [handonweb.com](https://www.handonweb.com)
- 📧 outreach@handonweb.com
- 📍 Chester, UK

## Licence
MIT
