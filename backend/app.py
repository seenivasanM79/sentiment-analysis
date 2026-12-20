from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import re

def clean(t):
    t = re.sub(r"@\w+|http\S+", "", str(t).lower().replace("&amp;", "and"))
    t = re.sub(r"[^a-z' ]", " ", t)
    return re.sub(r"\s+", " ", t).strip()

app = Flask(__name__, static_folder="..", static_url_path="")
CORS(app)                                   # lets the HTML pages call this API
model = joblib.load("sentiment_model.pkl")

@app.route("/")
def home():
    return app.send_static_file("index.html")

@app.route("/predict", methods=["POST"])
def predict():
    texts = request.get_json().get("texts", [])
    probs = model.predict_proba([clean(t) for t in texts])
    results = []
    for p in probs:
        i = p.argmax()
        results.append({
            "label": model.classes_[i].capitalize(),   # Positive / Negative / Neutral
            "conf": round(float(p[i]) * 100)
        })
    return jsonify(results)

if __name__ == "__main__":
    app.run(port=5000, debug=True)