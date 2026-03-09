'use strict';

const assert = require('assert');

// Since this is a browser widget, we test the module exports and basic structure.
// Full DOM testing would need jsdom or a browser.

const exported = require('../index');

// Check exports
assert.ok(exported.ChatbotUI, 'Should export ChatbotUI');
assert.strictEqual(typeof exported.ChatbotUI, 'function', 'ChatbotUI should be a constructor');

// Check prototype methods exist
assert.strictEqual(typeof exported.ChatbotUI.prototype.addMessage, 'function');
assert.strictEqual(typeof exported.ChatbotUI.prototype.showTyping, 'function');
assert.strictEqual(typeof exported.ChatbotUI.prototype.hideTyping, 'function');
assert.strictEqual(typeof exported.ChatbotUI.prototype.clear, 'function');

// Constructor should throw without container
assert.throws(() => {
  // Mock minimal DOM
  global.document = {
    getElementById: () => null,
    querySelector: () => null,
    createElement: (tag) => ({
      id: '',
      textContent: '',
      className: '',
      style: {},
      appendChild: () => {},
    }),
    head: { appendChild: () => {} },
  };
  new exported.ChatbotUI({});
}, /container is required/);

// Should throw without onSend
assert.throws(() => {
  new exported.ChatbotUI({ container: {} });
}, /onSend callback is required/);

// Clean up
delete global.document;

console.log('✅ All handonweb-chatbot-ui tests passed');
