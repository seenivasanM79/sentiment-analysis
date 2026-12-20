// ---------- Mock engine (fallback only, used if the backend is off) ----------
const POS = ["good","great","excellent","amazing","love","fast","perfect","happy","best","awesome","nice","fantastic","recommend","satisfied"];
const NEG = ["bad","poor","worst","late","damaged","broken","terrible","hate","slow","waste","disappointed","awful","refund","rude"];

function analyze(text) {
  const words = text.toLowerCase().match(/[a-z']+/g) || [];
  let score = 0;
  words.forEach((w, i) => {
    const flip = ["not", "never", "no"].includes(words[i - 1]) ? -1 : 1;
    if (POS.includes(w)) score += flip;
    if (NEG.includes(w)) score -= flip;
  });
  const conf = Math.min(98, 60 + Math.abs(score) * 12);
  if (score > 0) return { label: "Positive", emoji: "😊", cls: "pos", conf };
  if (score < 0) return { label: "Negative", emoji: "😠", cls: "neg", conf };
  return { label: "Neutral", emoji: "😐", cls: "neu", conf: 55 };
}

// ---------- Real model via Flask API ----------
const API = "/predict";
const META = {
  Positive: { emoji: "😊", cls: "pos" },
  Negative: { emoji: "😠", cls: "neg" },
  Neutral:  { emoji: "😐", cls: "neu" }
};

async function predict(texts) {
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texts })
    });
    const data = await res.json();
    return data.map(d => ({ ...d, ...META[d.label] }));
  } catch (e) {
    console.warn("Backend not reachable, using mock engine.", e);
    return texts.map(analyze);
  }
}

const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- Single review ----------
if ($("analyzeBtn")) {
  $("analyzeBtn").onclick = async () => {
    const text = $("reviewInput").value.trim();
    if (!text) return alert("Please enter a review first.");
    try {
      const [r] = await predict([text]);
      $("resultCard").className = "result " + r.cls;
      $("resEmoji").textContent = r.emoji;
      $("resLabel").textContent = r.label;
      $("resConf").textContent = r.conf + "%";
      $("resBar").style.width = "0";
      setTimeout(() => $("resBar").style.width = r.conf + "%", 50);
    } catch (e) {
      alert("Error: " + e.message);
    }
  };
}

// ---------- Bulk upload ----------
let rows = [], results = [];

function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  const split = l => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || [])
    .map(c => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"').trim());
  const head = split(lines[0]).map(h => h.toLowerCase());
  let idx = head.findIndex(h => ["review", "text", "feedback", "comment", "comment_text"].includes(h));
  const hasHeader = idx !== -1;
  if (!hasHeader) idx = 0;
  return lines.slice(hasHeader ? 1 : 0).map(l => split(l)[idx]).filter(Boolean);
}

function renderResults() {
  $("resultTable").innerHTML = "<tr><th>#</th><th>Review</th><th>Sentiment</th><th>Confidence</th></tr>" +
    results.map((r, i) =>
      `<tr><td>${i + 1}</td><td>${esc(r.review)}</td><td><span class="tag ${r.label}">${r.label}</span></td><td>${r.conf}%</td></tr>`
    ).join("");
  $("bulkResults").classList.remove("hidden");
}

if ($("fileInput")) {
  $("fileInput").onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    $("fileName").textContent = file.name;
    const reader = new FileReader();
    reader.onload = () => {
      rows = parseCSV(reader.result);
      $("rowCount").textContent = `(${rows.length} reviews)`;
      $("previewTable").innerHTML = "<tr><th>#</th><th>Review</th></tr>" +
        rows.slice(0, 5).map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r)}</td></tr>`).join("");
      $("previewBox").classList.remove("hidden");
      $("bulkResults").classList.add("hidden");
    };
    reader.readAsText(file);
  };

  $("bulkBtn").onclick = async () => {
    try {
      const preds = await predict(rows);
      results = rows.map((r, i) => ({ review: r, ...preds[i] }));
      renderResults();
      if (typeof Store !== "undefined") Store.save(results);
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  $("downloadBtn").onclick = () => {
    const csv = "review,sentiment,confidence\n" +
      results.map(r => `"${r.review.replace(/"/g, '""')}",${r.label},${r.conf}`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "sentiment_results.csv";
    a.click();
  };

  // Restore the previous analysis when coming back to this page
  if (typeof Store !== "undefined") {
    const saved = Store.load();
    if (saved && saved.length) {
      results = saved;
      renderResults();
      $("fileName").textContent = `Previous analysis restored (${saved.length} reviews)`;
    }
  }
}