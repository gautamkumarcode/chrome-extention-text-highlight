const apiKeyInput = document.getElementById("apiKey");
const saveBtn = document.getElementById("saveBtn");
const statusDiv = document.getElementById("status");

chrome.storage.sync.get({ openaiApiKey: "" }, (data) => {
  if (data.openaiApiKey) {
    apiKeyInput.value = data.openaiApiKey;
  }
});

saveBtn.addEventListener("click", () => {
  const apiKey = apiKeyInput.value.trim();
  if (!apiKey.startsWith("sk-")) {
    statusDiv.textContent = "❌ Invalid API Key format.";
    statusDiv.style.color = "red";
    return;
  }

  chrome.storage.sync.set({ openaiApiKey: apiKey }, () => {
    statusDiv.textContent = "✅ API Key saved successfully!";
    statusDiv.style.color = "green";
  });
});