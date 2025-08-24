chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "saveHighlight") {
    chrome.storage.local.get({ highlights: [] }, (data) => {
      const highlights = data.highlights;
      highlights.push(message.highlight);
      chrome.storage.local.set({ highlights }, () => {
        sendResponse({ success: true });
      });
    });
    return true;
  }

  if (message.action === "getHighlights") {
    chrome.storage.local.get({ highlights: [] }, (data) => {
      sendResponse({ highlights: data.highlights });
    });
    return true;
  }

  if (message.action === "deleteHighlight") {
    chrome.storage.local.get({ highlights: [] }, (data) => {
      const highlights = data.highlights.filter((h) => h.id !== message.id);
      chrome.storage.local.set({ highlights }, () => {
        sendResponse({ success: true });
      });
    });
    return true;
  }

  if (message.action === "importHighlights") {
    chrome.storage.local.get({ highlights: [] }, (data) => {
      const existing = data.highlights;
      const newOnes = message.highlights.filter(
        (h) => !existing.some((e) => e.id === h.id)
      );
      const merged = [...existing, ...newOnes];
      chrome.storage.local.set({ highlights: merged }, () => {
        sendResponse({ success: true, imported: newOnes.length });
      });
    });
    return true;
  }

  if (message.action === "summarizeHighlights") {
    chrome.storage.sync.get({ openaiApiKey: "" }, async ({ openaiApiKey }) => {
      if (!openaiApiKey) {
        sendResponse({ success: false, error: "No API key set in Options." });
        return;
      }

      try {
        const prompt = `Summarize these highlights into key insights:\n\n${message.texts.join("\n- ")}`;
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openaiApiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            max_tokens: 200,
          }),
        });

        const data = await res.json();
        const summary = data.choices?.[0]?.message?.content || "No summary generated.";
        sendResponse({ success: true, summary });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    });
    return true;
  }
});