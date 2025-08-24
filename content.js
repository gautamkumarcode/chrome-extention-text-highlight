document.addEventListener("mouseup", (event) => {
	const selection = window.getSelection();
	const text = selection.toString().trim();

	if (text.length > 0) {
		const popup = document.createElement("div");
		popup.innerText = " Save Highlight?";
		popup.className = "highlight-popup";
		popup.style.top = `${event.pageY + 10}px`;
		popup.style.left = `${event.pageX + 10}px`;

		document.body.appendChild(popup);

		const removePopup = () => popup.remove();

		popup.addEventListener("click", () => {
			const highlight = {
				id: Date.now().toString(),
				text,
				url: window.location.href,
				domain: window.location.hostname,
				timestamp: Date.now(),
			};

			// Try/catch to handle context invalidation
			try {
				chrome.runtime.sendMessage(
					{ action: "saveHighlight", highlight },
					() => {
						popup.innerText = "✅ Saved!";
						setTimeout(removePopup, 1000);
					}
				);
			} catch (e) {
				popup.innerText = "❌ Error: Extension context invalidated";
				setTimeout(removePopup, 1500);
			}
		});

		setTimeout(removePopup, 3000);
	}
});
