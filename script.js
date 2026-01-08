function send() {
    let link = document.getElementById("link").value;
    let question = document.getElementById("question").value;
    let chatDiv = document.getElementById("chat");
    let sendBtn = document.querySelector(".send-btn");

    // Validation
    if (!link.trim() || !question.trim()) {
        alert("Please enter both product link and question");
        return;
    }

    // Clear empty state
    let emptyState = chatDiv.querySelector(".empty-state");
    if (emptyState) {
        emptyState.remove();
    }

    // Add user message
    chatDiv.innerHTML +=
        `<div class="message user-message">
            <div class="message-header">
                <div class="avatar">You</div>
                <span class="message-sender">You</span>
            </div>
            <div class="message-content">${escapeHtml(question)}</div>
        </div>`;

    // Show loading indicator
    let loadingDiv = document.createElement("div");
    loadingDiv.className = "message bot-message";
    loadingDiv.innerHTML = `
        <div class="message-header">
            <div class="avatar">AI</div>
            <span class="message-sender">Assistant</span>
        </div>
        <div class="loading active">
            <div class="loading-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>`;
    chatDiv.appendChild(loadingDiv);

    // Disable button during request
    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";

    // Scroll to bottom
    chatDiv.scrollTop = chatDiv.scrollHeight;

    // Send request
    fetch("/chat", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ link: link, question: question })
    })
    .then(res => res.json())
    .then(data => {
        // Remove loading indicator
        loadingDiv.remove();

        // Add bot response
        chatDiv.innerHTML +=
            `<div class="message bot-message">
                <div class="message-header">
                    <div class="avatar">AI</div>
                    <span class="message-sender">Assistant</span>
                </div>
                <div class="message-content">${escapeHtml(data.answer)}</div>
            </div>`;

        // Clear question input
        document.getElementById("question").value = "";

        // Scroll to bottom
        chatDiv.scrollTop = chatDiv.scrollHeight;
    })
    .catch(error => {
        // Remove loading indicator
        loadingDiv.remove();

        // Show error message
        chatDiv.innerHTML +=
            `<div class="message bot-message">
                <div class="message-header">
                    <div class="avatar">AI</div>
                    <span class="message-sender">Assistant</span>
                </div>
                <div class="message-content" style="color: #dc3545;">
                    ❌ Sorry, there was an error processing your request. Please try again.
                </div>
            </div>`;

        chatDiv.scrollTop = chatDiv.scrollHeight;
    })
    .finally(() => {
        // Re-enable button
        sendBtn.disabled = false;
        sendBtn.textContent = "Send Message";
    });
}

// Helper function to escape HTML and prevent XSS
function escapeHtml(text) {
    let div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Allow sending with Enter key
document.getElementById("question").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        send();
    }
});

document.getElementById("link").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        document.getElementById("question").focus();
    }
});
