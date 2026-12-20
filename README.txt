# Sentiment Analysis for Customer Feedback

A web app that classifies customer feedback as **Positive**, **Negative** or **Neutral**, either one review at a time or in bulk from a CSV file, with a dashboard that summarizes the results.

**Live demo:** https://sentiment-analysis-ai-s3s3.onrender.com
*(Hosted on a free plan, so the first load after inactivity can take up to a minute.)*

## Features
- Single review analysis with a sentiment label and confidence score
- Bulk CSV upload, results table and CSV download
- Dashboard with summary cards, sentiment chart, word cloud and a list of negative reviews that need attention
- "How it works" page explaining the pipeline

## Tech stack
- **Front end:** HTML, CSS, JavaScript, Chart.js
- **Back end:** Python, Flask
- **Model:** TF-IDF (unigrams and bigrams) with Logistic Regression (scikit-learn)

## How it works
1. Text is cleaned (lowercased, @mentions, links and symbols removed).
2. TF-IDF converts the text to numbers.
3. A Logistic Regression classifier predicts the sentiment and its probability.
4. Flask exposes this as a `/predict` API, which the web pages call.

## Dataset
- `customer_feedback.csv`: 500 rows, but only 56 unique comments (templated).
- `Tweets.csv`: Twitter US Airline Sentiment (Kaggle), about 14,000 real tweets.

Both were combined for training. Accuracy on unseen tweets is about **80%**.

## Run locally
```
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
cd backend
python app.py
```
Then open http://127.0.0.1:5000

## Project structure
```
index.html, analyze.html, dashboard.html, about.html
css/  js/      front end
model/         training notebook and datasets
backend/       Flask app and trained model (sentiment_model.pkl)
requirements.txt
```

## Limitations
- Sarcasm and mixed sentences (e.g. "I expected great, but it was a letdown") are often misclassified.
- The training data is mostly airline-related, so accuracy may be lower for other domains.
- Dashboard results are stored in the visitor's own browser, not on the server.

## Author
M. Seenivasan, B.Sc. Data Science