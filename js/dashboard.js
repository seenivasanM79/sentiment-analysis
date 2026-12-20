// Load results saved by the Analyze page, or fall back to demo data
let data = (typeof Store !== "undefined") ? Store.load() : null;
const isDemo = !data || !data.length;

if (isDemo) {
  data = [
    { review: "Amazing product, fast delivery", label: "Positive", conf: 96 },
    { review: "Great quality, I love it", label: "Positive", conf: 90 },
    { review: "Worst service ever, very rude staff", label: "Negative", conf: 98 },
    { review: "Delivery was late and package damaged", label: "Negative", conf: 92 },
    { review: "Not good, waste of money", label: "Negative", conf: 84 },
    { review: "Excellent support and nice packaging", label: "Positive", conf: 90 },
    { review: "It is okay", label: "Neutral", conf: 55 },
    { review: "Product works as described", label: "Neutral", conf: 55 }
  ];
}
document.getElementById("dataNote").textContent = isDemo
  ? "Showing demo data. Analyze a CSV file on the Analyze page to see your own results."
  : "Showing results from your latest bulk analysis.";

// ---------- Summary cards ----------
const total = data.length;
const count = l => data.filter(d => d.label === l).length;
const pct = n => Math.round((n / total) * 100) + "%";
document.getElementById("sTotal").textContent = total;
document.getElementById("sPos").textContent = pct(count("Positive"));
document.getElementById("sNeg").textContent = pct(count("Negative"));
document.getElementById("sNeu").textContent = pct(count("Neutral"));

// ---------- Doughnut chart ----------
if (typeof Chart !== "undefined") {
  new Chart(document.getElementById("pieChart"), {
    type: "doughnut",
    data: {
      labels: ["Positive", "Negative", "Neutral"],
      datasets: [{
        data: [count("Positive"), count("Negative"), count("Neutral")],
        backgroundColor: ["#34d399", "#f87171", "#fbbf24"],
        borderWidth: 4, borderColor: "#11141b", hoverOffset: 8
      }]
    },
    options: {
      cutout: "68%",
      plugins: { legend: { position: "bottom", labels: { color: "#8b93a7", usePointStyle: true, padding: 18 } } }
    }
  });
}

// ---------- Word cloud ----------
const STOP = new Set("the a an and or but is are was were it its this that to of in on for with at very so i my me we you they be as by have has had not no from".split(" "));
const freq = {};
data.forEach(d => (d.review.toLowerCase().match(/[a-z']+/g) || []).forEach(w => {
  if (w.length > 2 && !STOP.has(w)) freq[w] = (freq[w] || 0) + 1;
}));
const topWords = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 25);
const maxFreq = topWords.length ? topWords[0][1] : 1;
const colors = ["#2dd4bf", "#e8eaf0", "#7c9cff", "#8b93a7"];
document.getElementById("cloud").innerHTML = topWords.map(([w, c], i) =>
  `<span style="font-size:${14 + (c / maxFreq) * 26}px;color:${colors[i % colors.length]}">${w}</span>`
).join("");

// ---------- Needs attention ----------
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const neg = data.filter(d => d.label === "Negative").sort((a, b) => b.conf - a.conf).slice(0, 5);
document.getElementById("alerts").innerHTML = neg.length
  ? neg.map(d => `<li><span>${esc(d.review)}</span><small>${d.conf}%</small></li>`).join("")
  : "<li style='background:rgba(52,211,153,.1);border-color:#34d399'>No negative reviews 🎉</li>";