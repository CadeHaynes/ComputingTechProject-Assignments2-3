#imports
from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
from pathlib import Path

from DataWebAnalysis import scan_email 

import json

app = FastAPI()

app.add_middleware(
    CORSMiddleware, 
    allow_origins = ["http://localhost:3000", "http://localhost:3001"],
    allow_credentials = True,
    allow_methods = ["*"],
    allow_headers = ["*"],
)

REPORTS_DIR = Path("reports")
REPORTS_DIR.mkdir(exist_ok = True)

class EmailRequest(BaseModel):
    email: str

def save(prediction: dict):
    date_str = datetime.today().strftime("%Y-%m-%d")
    report_file = REPORTS_DIR / f"{date_str}.json"

    if report_file.exists():
        data = json.loads(report_file.read_text())
    else:
        data = []
    
    data.append(prediction)
    report_file.write_text(json.dumps(data, indent = 2))

    return f"{date_str}-{len(data)}"

@app.post("/api/scan-email")
async def scan(request: EmailRequest):
    result = scan_email(request.email)

    record = {
        "email": request.email,
        "label": result["label"],
        "score": result["score"],
        "timestamp": datetime.now().isoformat()
    }
    
    save(record)

    return result

@app.get("/api/reports")
async def list_reports():
    reports = []

    for f in REPORTS_DIR.glob("*.json"):
        data = json.loads(f.read_text())
        date_str = f.stem
        reports.append({"date": date_str, "count": len(data)})
    reports.sort(key=lambda x: x["date"], reverse=True)

    return reports

@app.get("/api/reports/{report_date}")
async def get_report(report_date: str):
    report_file = REPORTS_DIR / f"{report_date}.json"
    data = json.loads(report_file.read_text())
    return {"report_date": report_date, "predictions": data}

@app.get("/api/analytics")
async def get_analytics():
    """
    Fetch aggregated analytics data across all reports.
    Used for data visualizations in the dashboard.
    """
    all_predictions = []
    spam_count = 0
    ham_count = 0
    confidence_scores = []

    # Aggregate data from all report files
    for report_file in REPORTS_DIR.glob("*.json"):
        data = json.loads(report_file.read_text())
        for prediction in data:
            all_predictions.append({
                "email": prediction.get("email", ""),
                "label": prediction.get("label", 0),
                "score": prediction.get("score", 0.5),
                "timestamp": prediction.get("timestamp", ""),
                "date": prediction.get("timestamp", "").split("T")[0] if prediction.get("timestamp") else ""
            })

            if prediction.get("label") == 1:
                spam_count += 1
            else:
                ham_count += 1

            confidence_scores.append({
                "score": prediction.get("score", 0.5),
                "label": prediction.get("label", 0)
            })

    # Calculate average score
    avg_score = sum([cs["score"] for cs in confidence_scores]) / len(confidence_scores) if confidence_scores else 0

    # Group by date for time series
    time_series_data = {}
    for pred in all_predictions:
        date = pred.get("date", "")
        if date:
            if date not in time_series_data:
                time_series_data[date] = {"spam": 0, "ham": 0, "total": 0}

            if pred.get("label") == 1:
                time_series_data[date]["spam"] += 1
            else:
                time_series_data[date]["ham"] += 1
            time_series_data[date]["total"] += 1

    return {
        "total_predictions": len(all_predictions),
        "spam_count": spam_count,
        "ham_count": ham_count,
        "spam_percentage": (spam_count / (spam_count + ham_count) * 100) if (spam_count + ham_count) > 0 else 0,
        "average_confidence": round(avg_score, 4),
        "predictions": all_predictions,
        "time_series": time_series_data,
        "confidence_distribution": confidence_scores
    }
