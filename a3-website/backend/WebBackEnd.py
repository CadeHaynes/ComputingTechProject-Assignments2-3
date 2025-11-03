#imports
from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

from DataWebAnalysis import scan_email 

app = FastAPI()

app.add_middleware(
    CORSMiddleware, 
    allow_origins = ["http://localhost:3000"],
    allow_credentials = True,
    allow_methods = ["*"],
    allow_headers = ["*"],
)

class EmailRequest(BaseModel):
    email: str

@app.post("/api/scan-email")
async def scan(request: EmailRequest):
    result = scan_email(request.email)
    return result

if __name__ == "__main__":
    app.run(port=5000)