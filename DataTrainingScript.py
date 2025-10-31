# imports here
import joblib
import pandas as pd
from scipy.special import expit
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score, mean_squared_error, accuracy_score, precision_score, recall_score, f1_score
from DataProcessingScript import DATA_PROCESSED_DIR, OUT_DIR, dump, make_pipeline, add_meta

# ask user if they want classification or regression, 
while True:
    choice = input("\nChoose model type (c = classification, r = regression): ").strip().lower()
    if (choice in ["c", "r"]):
        break
    print("Invalid input.")

regression = (choice == "r")

# load processed data
train = pd.read_csv(DATA_PROCESSED_DIR / "train.csv")
valid = pd.read_csv(DATA_PROCESSED_DIR / "valid.csv")
test = pd.read_csv(DATA_PROCESSED_DIR / "test.csv")

# labels
x_train, y_train = train, train["label"]
x_valid, y_valid = valid, valid["label"]
x_test, y_test = test, test["label"] 

# makes a regression pipeline using the original, but swaps the logisticregression with linearregression
def make_regression_pipeline():
    pipe = make_pipeline()
    pipe.steps[-1] = ("reg", LinearRegression())
    return pipe

# training
if (regression):
    model = make_regression_pipeline()
else:
    model = make_pipeline()
model.fit(x_train, y_train)
joblib.dump(model, OUT_DIR / "model.pkl")

# predictions
pred = model.predict(x_test)

if (regression):
    # use sigmoid mapping to clamp between 0 and 1
    spam_score = expit(pred)

    r2 = r2_score(y_test, spam_score)
    mse = mean_squared_error(y_test, spam_score)
    print("Regression results:")
    print(f"R2: {r2:.4f}")
    print(f"Mean Squared Error: {mse:.4f}")
elif (regression == False):
    accuracy = accuracy_score(y_test, pred)
    precision = precision_score(y_test, pred)
    recall = recall_score(y_test, pred)
    f1 = f1_score(y_test, pred)
    print("Classification results:")
    print(f"Accuracy: {accuracy:.4f}")
    print(f"Precision: {precision:.4f}")
    print(f"Recall: {recall:.4f}")
    print(f"F1: {f1:.4f}")

# save predictions as a file
file_name = ""
if regression:
    df_results = pd.DataFrame({
        "email": x_test["text"],
        "true_label": y_test,
        "spam_score": spam_score,
        "pred_label": (spam_score >= 0.5).astype(int)
    })
    file_name = "regression_predictions.csv"
else:
    df_results = pd.DataFrame({
        "email": x_test["text"],
        "true_label": y_test,
        "pred_label": pred
    })
    file_name = "classification_predictions.csv"

# Save to artifacts for visualization
df_results.to_csv(OUT_DIR / file_name, index=False)