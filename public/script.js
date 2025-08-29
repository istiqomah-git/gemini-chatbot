const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// This array will store the entire conversation history.
const conversationHistory = [];

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) {
    return;
  }

  // Add user's message to the UI and conversation history
  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', content: userMessage });
  input.value = '';

  // Create a temporary "thinking" message element for the bot
  const thinkingMessageElement = document.createElement('div');
  thinkingMessageElement.classList.add('message', 'bot');
  thinkingMessageElement.textContent = 'Gemini is thinking...';
  chatBox.appendChild(thinkingMessageElement);
  chatBox.scrollTop = chatBox.scrollHeight;

  try {
    // Send the entire conversation history to the backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages: conversationHistory }),
    });

    if (!response.ok) {
      // Handle HTTP errors like 404 or 500
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();

    if (data.result) {
      // Update the "thinking" message with the actual response
      thinkingMessageElement.textContent = data.result;
      // Add the AI's response to our history
      conversationHistory.push({ role: 'model', content: data.result });
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Failed to get response:', error);
    thinkingMessageElement.textContent = `Failed to get response from server. ${error.message}`;
  } finally {
    // Scroll to the bottom of the chat box
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});

/**
 * Appends a new message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message content.
 */
function appendMessage(sender, text) {
  const msgDiv = document.createElement('div');
  msgDiv.classList.add('message', sender);
  msgDiv.textContent = text;
  chatBox.appendChild(msgDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
}
