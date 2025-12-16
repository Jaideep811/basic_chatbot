class Chatbot {
    constructor() {
        this.chatContainer = document.getElementById('chatContainer');
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.themeToggle = document.getElementById('themeToggle');
        this.clearChat = document.getElementById('clearChat');

        this.isDark = false;
        this.typingIndicatorEl = null;   // <--- store typing element
        this.init();
    }

    init() {
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.clearChat.addEventListener('click', () => this.clearChatHistory());

        // default theme
        document.body.className = 'light';

        // Focus input on load
        this.messageInput.focus();
    }

    // --- NEW: create typing animation bubble ---
    showTypingIndicator() {
        // avoid duplicates
        if (this.typingIndicatorEl) return;

        const wrapper = document.createElement('div');
        wrapper.className = 'message bot-message typing-indicator';

        // three bouncing dots
        wrapper.innerHTML = `
            <span class="dot"></span>
            <span class="dot"></span>
            <span class="dot"></span>
        `;

        this.chatContainer.appendChild(wrapper);
        this.typingIndicatorEl = wrapper;
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        if (this.typingIndicatorEl) {
            this.chatContainer.removeChild(this.typingIndicatorEl);
            this.typingIndicatorEl = null;
        }
    }

    async sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message) return;

        // Add user message
        this.addMessage(message, 'user');
        this.messageInput.value = '';
        this.sendBtn.disabled = true;
        this.sendBtn.textContent = '⏳';

        // show typing indicator while waiting for backend
        this.showTypingIndicator();

        try {
            const response = await fetch('http://localhost:5000/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });

            const data = await response.json();

            // remove typing indicator before showing real reply
            this.hideTypingIndicator();

            if (data.success) {
                this.addMessage(data.response, 'bot');
            } else {
                this.addMessage('Error: ' + data.error, 'bot');
            }
        } catch (error) {
            this.hideTypingIndicator();
            this.addMessage('Connection error. Make sure backend is running on port 5000.', 'bot');
        } finally {
            this.sendBtn.disabled = false;
            this.sendBtn.textContent = 'Send';
            this.messageInput.focus();
        }
    }

    addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        messageDiv.textContent = text;
        this.chatContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    scrollToBottom() {
        this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
    }

    toggleTheme() {
        this.isDark = !this.isDark;
        document.body.className = this.isDark ? 'dark' : 'light';
        this.themeToggle.textContent = this.isDark ? '☀️' : '🌙';
    }

    clearChatHistory() {
        this.chatContainer.innerHTML = '';
        this.typingIndicatorEl = null;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Chatbot();
});
