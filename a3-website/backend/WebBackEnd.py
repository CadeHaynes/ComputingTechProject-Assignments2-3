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