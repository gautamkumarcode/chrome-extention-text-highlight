const highlightsList = document.getElementById("highlightsList");
const summarizeBtn = document.getElementById("summarizeBtn");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const importFile = document.getElementById("importFile");
const summaryBox = document.getElementById("summaryBox");
const filterInput = document.getElementById("filterInput");
const sortSelect = document.getElementById("sortSelect");

let allHighlights = [];
let currentFilter = "";
let currentSort = "newest";

function renderHighlights(highlights) {
	highlightsList.innerHTML = "";
	if (highlights.length === 0) {
		highlightsList.innerHTML = "<p>No highlights saved.</p>";
		return;
	}

	highlights.forEach((h) => {
		const item = document.createElement("div");
		item.className = "highlight-item";
		item.style.border = "1px solid #ddd";
		item.style.padding = "6px";
		item.style.marginBottom = "8px";
		item.style.borderRadius = "4px";

		item.innerHTML = `
      <p>"${h.text}"</p>
      <small>${h.domain} • ${new Date(
			h.timestamp
		).toLocaleString()}</small><br />
      <button class="deleteBtn" data-id="${h.id}">Delete</button>
      <button class="summarizeOneBtn" data-id="${h.id}"> Summarize</button>
      <div class="summary" id="summary-${
				h.id
			}" style="margin-top:4px; font-size:13px; color:#333; white-space:pre-wrap;"></div>
    `;

		highlightsList.appendChild(item);
	});

	document.querySelectorAll(".deleteBtn").forEach((btn) => {
		btn.addEventListener("click", () => {
			const id = btn.getAttribute("data-id");
			chrome.runtime.sendMessage({ action: "deleteHighlight", id }, () => {
				loadHighlights();
			});
		});
	});

	document.querySelectorAll(".summarizeOneBtn").forEach((btn) => {
		btn.addEventListener("click", () => {
			const id = btn.getAttribute("data-id");
			const highlight = highlights.find((h) => h.id === id);
			const box = document.getElementById(`summary-${id}`);
			box.textContent = "⏳ Summarizing...";

			chrome.runtime.sendMessage(
				{ action: "summarizeHighlights", texts: [highlight.text] },
				(res) => {
					if (res.success) {
						box.textContent = res.summary;
					} else {
						box.textContent = `Error: ${res.error}`;
					}
				}
			);
		});
	});
}

function loadHighlights() {
	chrome.runtime.sendMessage({ action: "getHighlights" }, (response) => {
		allHighlights = response.highlights || [];
		renderHighlights(getFilteredSortedHighlights());
	});
}

summarizeBtn.addEventListener("click", () => {
	chrome.runtime.sendMessage({ action: "getHighlights" }, (response) => {
		const highlights = response.highlights || [];
		if (highlights.length === 0) {
			summaryBox.textContent = "No highlights to summarize.";
			return;
		}

		const texts = highlights.map((h) => h.text);
		summaryBox.textContent = " Summarizing all...";

		chrome.runtime.sendMessage(
			{ action: "summarizeHighlights", texts },
			(res) => {
				if (res.success) {
					summaryBox.textContent = res.summary;
				} else {
					summaryBox.textContent = `Error: ${res.error}`;
				}
			}
		);
	});
});

exportBtn.addEventListener("click", () => {
	chrome.runtime.sendMessage({ action: "getHighlights" }, (response) => {
		const highlights = response.highlights || [];
		if (highlights.length === 0) {
			alert("No highlights to export.");
			return;
		}

		const blob = new Blob([JSON.stringify(highlights, null, 2)], {
			type: "application/json",
		});
		const url = URL.createObjectURL(blob);

		const a = document.createElement("a");
		a.href = url;
		a.download = `highlights-${new Date().toISOString().slice(0, 10)}.json`;
		a.click();

		URL.revokeObjectURL(url);
	});
});

importBtn.addEventListener("click", () => {
	importFile.click();
});

importFile.addEventListener("change", (event) => {
	const file = event.target.files[0];
	if (!file) return;

	const reader = new FileReader();
	reader.onload = (e) => {
		try {
			const imported = JSON.parse(e.target.result);
			if (!Array.isArray(imported)) {
				alert("Invalid file format. Must be an array of highlights.");
				return;
			}

			chrome.runtime.sendMessage(
				{ action: "importHighlights", highlights: imported },
				(res) => {
					if (res.success) {
						alert(`✅ Imported ${imported.length} highlights.`);
						loadHighlights();
					} else {
						alert(`❌ Import failed: ${res.error}`);
					}
				}
			);
		} catch (err) {
			alert("Error parsing JSON: " + err.message);
		}
	};
	reader.readAsText(file);
});

document.addEventListener("DOMContentLoaded", loadHighlights);

function getFilteredSortedHighlights() {
	let filtered = allHighlights;
	if (currentFilter) {
		filtered = filtered.filter(
			(h) =>
				h.text.toLowerCase().includes(currentFilter) ||
				h.domain.toLowerCase().includes(currentFilter)
		);
	}
	if (currentSort === "newest") {
		filtered = filtered.slice().sort((a, b) => b.timestamp - a.timestamp);
	} else if (currentSort === "oldest") {
		filtered = filtered.slice().sort((a, b) => a.timestamp - b.timestamp);
	}
	return filtered;
}

if (filterInput) {
	filterInput.addEventListener("input", (e) => {
		currentFilter = e.target.value.toLowerCase();
		renderHighlights(getFilteredSortedHighlights());
	});
}

if (sortSelect) {
	sortSelect.addEventListener("change", (e) => {
		currentSort = e.target.value;
		renderHighlights(getFilteredSortedHighlights());
	});
}
