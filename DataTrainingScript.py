# imports here
import pandas as pd
from sklearn.linear_model import LinearRegression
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

# testing emails (checking if prediction is accurate)
test_emails = ["Congratulations! You've won a free iPhone, click here to claim!", "Hi John, just checking in about the meeting tomorrow."]
test_dataframe = pd.DataFrame({"text": test_emails})
test_dataframe = add_meta(test_dataframe)

# predictions
pred = model.predict(test_dataframe)
print("\nPredicted label (Note: 0 is ham, 1 is spam):\n", pred)

if (regression == False):
    prob = model.predict_proba(test_dataframe)
    print("""Predicted probabilities (Note: Left is ham chance, right is spam chance):\n""", prob)