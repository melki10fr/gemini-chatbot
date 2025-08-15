const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
 
// To provide conversation context to the backend, we'll store the message history.
const conversationHistory = [];
 
/**
 * Appends a new message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message text.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box to show the latest message.
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to UI and history
  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', content: userMessage });
  input.value = '';

  // Show a temporary "Thinking..." message and get a reference to it
  const thinkingMsgElement = appendMessage('bot', 'Thinking...');

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // Send the whole conversation history for context
      body: JSON.stringify({ messages: conversationHistory }),
    });

    if (!res.ok) {
      // Try to get the error message from the backend, otherwise use status text
      const errorData = await res.json().catch(() => null);
      throw new Error(errorData?.error || `Server error: ${res.statusText}`);
    }

    const data = await res.json();
    const botResponse = data.response;

    if (botResponse) {
      // Update the "thinking" message with the actual response
      thinkingMsgElement.textContent = botResponse;
      // Add the bot's response to our history for future context
      conversationHistory.push({ role: 'model', content: botResponse });
    } else {
      thinkingMsgElement.textContent = 'Sorry, no response received.';
    }

  } catch (error) {
    console.error('Failed to get response:', error);
    thinkingMsgElement.textContent = 'Failed to get response from server.';
  }
});

