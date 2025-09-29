# imports here
import pandas as pd
from DataProcessingScript import DATA_PROCESSED_DIR, OUT_DIR, dump, make_pipeline, add_meta

# load processed data
train = pd.read_csv(DATA_PROCESSED_DIR / "train.csv")
valid = pd.read_csv(DATA_PROCESSED_DIR / "valid.csv")
test = pd.read_csv(DATA_PROCESSED_DIR / "test.csv")

# labels
x_train, y_train = train, train["label"]
x_valid, y_valid = valid, valid["label"]
x_test, y_test = test, test["label"] 

# training
#model = make_pipeline( CountVectorizer(), MultinomialNB() )
model = make_pipeline()
model.fit(x_train, y_train)

# testing emails (checking if prediction is accurate)
test_emails = ["Congratulations! You've won a free iPhone, click here to claim!", "Hi John, just checking in about the meeting tomorrow."]
test_dataframe = pd.DataFrame({"text": test_emails})
test_dataframe = add_meta(test_dataframe)

# predictions
pred = model.predict(test_dataframe)
prob = model.predict_proba(test_dataframe)
print("\nPredicted label (Note: 0 is ham, 1 is spam): \n", pred)
print("""Predicted probabilities (Note: Left is ham chance, right is spam chance): \n""", prob)