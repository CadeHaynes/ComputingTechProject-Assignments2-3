import zipfile, re, io, json
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer #
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import FunctionTransformer, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix

#Had issues with joblib so if anyone else does too then it this should fallback to pickle.
try:
    import joblib
    dump, load = joblib.dump, joblib.load
except Exception:
    import pickle
    def dump(obj, path):
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        with open(path, "wb") as f:
            pickle.dump(obj, f)
    def load(path):
        with open(path, "rb") as f:
            return pickle.load(f)

##Paths/directories 
OUT_DIR = Path("artifacts")                 # OUTPUT FOLDER
OUT_DIR.mkdir(parents=True, exist_ok=True)  # create folder if missing

DATA_PROCESSED_DIR = Path("data_processed")
DATA_PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

# where to read the datasets zip
ZIP_PATH = Path("Datasets.zip")   
#throws exception if not found
assert ZIP_PATH.exists(), f"Zip not found at: {ZIP_PATH.resolve()}"
#Schema file with rules for datasets
SCHEMA_MAP_PATH = Path("schema_map.json")

#Toggle true/false for quick model basleine data check.
##RUN_BASELINE = True


        

def load_csv_from_zip(zf: zipfile.ZipFile, name: str, **kwargs) -> pd.DataFrame:

    with zf.open(name) as f:
        try:
            return pd.read_csv(f, **kwargs)
        except UnicodeDecodeError:
            f.seek(0)
            return pd.read_csv(f, encoding="latin-1", **kwargs)


#Extra columns with meta data to extrapolate from
def add_meta(df):
    txt = df["text"].fillna("") #empty spaces
    df["n_caps"] = txt.str.count(r"[A-Z]") #Capital letters
    df["n_exclaim"] = txt.str.count(r"!") #exclaim special character
    df["n_digits"] = txt.str.count(r"\d") #numbers
    df["n_urls"] = txt.str.count(r"(http|www)") #links
    df["text_len"] = txt.str.len() #number of characters in message
    df["token_len"] = txt.str.split().str.len() #rough number of words based on whitespaces
    return df


#Consolidate datasets into a single dataset
def build_unified_text_table(zf: zipfile.ZipFile) -> pd.DataFrame:
    
    # load the schema map
    if not SCHEMA_MAP_PATH.exists():
        raise FileNotFoundError(f"schema_map.json not found at {SCHEMA_MAP_PATH.resolve()}")
    with open(SCHEMA_MAP_PATH, "r", encoding="utf-8") as f:
        schema_map = json.load(f)

    #will collect each mapped dataset then consolidate
    frames: list[pd.DataFrame] = []

    #Data santisation that checks columns -> cleans text -> removes duplicates -> then consolidate.
    def normalise_and_append(df_in: pd.DataFrame, src_name: str) -> None:
        if "text" not in df_in.columns or "label" not in df_in.columns:
            print(f"[WARN] Skipping {src_name}: missing 'text' or 'label'")
            return
        #Keeps only the necessary columns that we need for a consolidated dataset.
        df2 = df_in[["text", "label"]].copy()
        #tracks where each row came from 
        df2["source"] = Path(src_name).name
        #removes whitespaces and trims ends
        df2["text"] = (
            df2["text"].astype(str)
            .str.replace(r"\s+", " ", regex=True)
            .str.strip()
        )
        #drops super-short rows and exact duplicate messages
        df2 = df2[df2["text"].str.len() > 2].drop_duplicates(subset=["text"])
        #stashes it for later consolidation
        frames.append(df2)

    # loops through files listed in schema_map.json 
    for base, rule in schema_map.items():
        # allow excluding specific files
        if rule.get("exclude", False):
            print(f"[SKIP] {base}: excluded by schema_map.json")
            continue

        # find the exact entry name inside the zip 
        name = next((n for n in zf.namelist() if n.endswith(base)), None)
        if not name:
            print(f"[WARN] {base} not found in zip, skipping.")
            continue

        # read the CSV
        try:
            df = load_csv_from_zip(zf, name)
        except Exception as e:
            print(f"[WARN] Could not read {name}: {e}")
            continue

        # drop duplicate-named columns if any
        if df.columns.duplicated().any():
            df = df.loc[:, ~df.columns.duplicated()].copy()

        # mapping rules (From schema file)
        text_from   = rule.get("text_from")
        label_from  = rule.get("label_from")
        drops       = rule.get("drop", [])
        numeric_lbl = rule.get("numeric_label", False)
        label_rules = rule.get("label_rules", {"spam": 1, "ham": 0})

        # drop unwanted columns 
        drop_these = [c for c in drops if c in df.columns]
        if drop_these:
            df = df.drop(columns=drop_these)

        # validate source columns exist (Saftey check)
        if text_from and text_from not in df.columns:
            print(f"[WARN] {base}: '{text_from}' not in columns, skipping.")
            continue
        if label_from and label_from not in df.columns:
            print(f"[WARN] {base}: '{label_from}' not in columns, skipping.")
            continue

        # Ibuild a fresh 2-col frame to avoid duplicate 'label' columns
        mapped = pd.DataFrame({
            "text":  df[text_from]  if text_from  else df["text"],
            "label": df[label_from] if label_from else df["label"]
        })

        # convert labels to binary (0/1 | ham/spam)
        if numeric_lbl:
            mapped["label"] = pd.to_numeric(mapped["label"], errors="coerce").astype("Int64")
        else:
            def map_label(v):
                s = str(v).strip().lower()
                if s in label_rules:
                    return label_rules[s]
                if s in {"1", "0"}:
                    return int(s)
                return None
            mapped["label"] = mapped["label"].map(map_label).astype("Int64")
    #Drop rows where text/labels could not be converted (saftey check)
        mapped = mapped.dropna(subset=["text", "label"])
        mapped["label"] = mapped["label"].astype(int)

        #normalises text, removes duplicates and collects it
        normalise_and_append(mapped, base)
        print(f"[OK] {base}: {mapped.shape[0]} rows after mapping")

    # verify output is not null
    if not frames:
        raise ValueError("No usable CSVs were loaded/mapped. Check schema_map.json and the zip contents.")

    #consolidates each dataframes into a single table
    unified = pd.concat(frames, ignore_index=True)
    #adds the metadata columns
    unified = add_meta(unified)

    #Log check
    print(f"[INFO] Unified dataset shape: {unified.shape}")

    #returns final consolidated table.
    return unified



#CLASS BALANCE CHART TEST
def plot_class_balance(df: pd.DataFrame):
    counts = df["label"].value_counts().sort_index()
    ax = counts.rename({0: "Ham", 1: "Spam"}).plot(kind="bar", rot=0, title="Class distribution (Ham vs Spam)")
    for i, v in enumerate(counts.tolist()):
        ax.text(i, v, str(v), ha="center", va="bottom")
    plt.tight_layout()
    plt.savefig(OUT_DIR / "class_balance.png", dpi=150)
    plt.close()

#Removes the lambda from the pipeline to help with pkl file generation (Assignment 3)
def meta_columns(X):
    meta_cols = ["n_caps","n_exclaim","n_digits","n_urls","text_len","token_len"]
    return X[meta_cols]

#Recreatable pipeline for reproducibility 
def make_pipeline():
    #Defines the text feature extractor
    #Max features is cap vocabulary size, ngram_range use unigrams & bigrams (e.g., “free”, “free money”),min_df to ignore terms seen only once
    text_vec = ("tfidf", TfidfVectorizer(max_features=30000, ngram_range=(1,2), min_df=2))
    #Our list of meta data columns defined earlier
    meta_cols = ["n_caps","n_exclaim","n_digits","n_urls","text_len","token_len"]

    #Defining the column transformer to create one big sparce feature matrix
    ct = ColumnTransformer(
        transformers=[
            ("text", text_vec[1], "text"),
            #building a smaller inner pipeline based on the meta deta columns
            ("meta", Pipeline([
                 ("sel", FunctionTransformer(meta_columns, validate=False)),
                 ("sc", StandardScaler(with_mean=False))
            ]), meta_cols)
            #Ignores other columns not used
        ], remainder="drop"
    )
    #Defines the classifier 
    #max_iter allows more iterations to converge, class_weight auto upweight the spam minority class to prevent bias
    clf = LogisticRegression(max_iter=200, class_weight="balanced", solver="liblinear")
    #Prerp runs the column transformer (CT) while clf runs the logistic regression
    pipe = Pipeline([("prep", ct), ("clf", clf)])
    return pipe

#MAIN script logic
#access datasets and combines them
zf = zipfile.ZipFile(ZIP_PATH)
df = build_unified_text_table(zf)
df.to_csv(OUT_DIR/"unified_dataset.csv", index=False)

#generates barchart showingg spam vs ham counts
plot_class_balance(df)


# splits dataset into train (70%) and a temporary set temp (30%)
X_train, X_temp, y_train, y_temp = train_test_split(df, df["label"], test_size=0.30, 
stratify=df["label"], #ensures spam/ham ratio remains intact across splits
random_state=42) #makes the split reproducable
#Splits temp (30%) into validation (15%) and test (15%). Validation for comapring/finetuning models and test to report final metrics
X_valid, X_test, y_valid, y_test = train_test_split(X_temp, y_temp, test_size=0.50,stratify=y_temp, random_state=42)

#Export splits into CVS
from pathlib import Path
Path("data_processed").mkdir(parents=True, exist_ok=True)
X_train.to_csv("data_processed/train.csv", index=False)
X_valid.to_csv("data_processed/valid.csv", index=False)
X_test.to_csv("data_processed/test.csv", index=False)

#TEST CASE
print("[INFO] Saved splits:",
      (DATA_PROCESSED_DIR / "train.csv").as_posix(),
      (DATA_PROCESSED_DIR / "valid.csv").as_posix(),
      (DATA_PROCESSED_DIR / "test.csv").as_posix())