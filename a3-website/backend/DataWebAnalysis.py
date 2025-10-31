#imports
import joblib
import pandas as pd

from DataProcessingScript import add_meta, OUT_DIR
from scipy.special import expit

#load pretrained model from model.pkl
MODEL_PATH = OUT_DIR / "model.pkl"
model = joblib.load(MODEL_PATH)

def scan_email(email: str):
    df = pd.DataFrame({"text": [email]})
    df = add_meta(df)

    prediction = model.predict(df)

    if hasattr(model, "predict_proba"):
        spam_score = model.predict_proba(df)[:, 1][0]
    else:
        spam_score = expit(prediction[0])

    return {
        "label": int(prediction[0]),
        "score": float(spam_score)
    }

#test if called through main (test if the code works properly)
if __name__ == "__main__":
    sample_email = "You've won $1,000,000! Click here to claim now."
    result = scan_email(sample_email)
    print("Prediction: ", result)