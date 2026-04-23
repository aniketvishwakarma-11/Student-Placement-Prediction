"""
Simple Model Evaluation Script
================================
Evaluates all trained models and generates a comparison table with:
Model Name, Accuracy, F1 Score

Usage: python evaluate_models.py
"""

import os
import pandas as pd
import numpy as np
import joblib
from sklearn.metrics import accuracy_score, f1_score

# ============================================================================
# CONFIGURATION
# ============================================================================

MODELS_DIR = "models"
DATA_DIR = "data"

# ============================================================================
# DATA LOADING
# ============================================================================

def load_mock_data():
    """Load and prepare Mock test data"""
    df = pd.read_csv(f"{DATA_DIR}/CollegeMockData.csv")
    df = df.drop_duplicates(subset=["College ID"])
    df = df.drop(columns=["Sr No", "College ID", "Name", "Branch"], errors='ignore')
    
    df["Aptitude Marks"] = df["Aptitude Marks"].fillna(df["Aptitude Marks"].median())
    df["Machine Test Marks"] = df["Machine Test Marks"].fillna(df["Machine Test Marks"].median())
    df["Interview Marks"] = df["Interview Marks"].fillna(df["Interview Marks"].median())
    
    threshold = np.percentile(df["Total Marks"], 70)
    y = (df["Total Marks"] >= threshold).astype(int)
    X = df[["Aptitude Marks", "Machine Test Marks", "Interview Marks"]]
    return X, y

def load_academic_data():
    """Load and prepare Academic dataset"""
    df = pd.read_csv(f"{DATA_DIR}/StudentPlacementKaggleDataset.csv")
    df = df.loc[:, ~df.columns.str.contains('^Unnamed')]
    X = df.drop("PlacedOrNot", axis=1)
    y = df["PlacedOrNot"]
    return X, y

# ============================================================================
# MODELS TO EVALUATE
# ============================================================================

MODELS = [
    ("Mock XGBoost", f"{MODELS_DIR}/mock_model_xgb.pkl", load_mock_data),
    ("Academic XGBoost", f"{MODELS_DIR}/academic_xgb.pkl", load_academic_data),
    ("Mock Model", f"{MODELS_DIR}/mock_model.pkl", load_mock_data),
    ("Academic Model", f"{MODELS_DIR}/academic_model.pkl", load_academic_data),
]

# ============================================================================
# EVALUATION
# ============================================================================

def evaluate_models():
    """Evaluate all models and return results"""
    results = []
    
    for model_name, model_path, data_loader in MODELS:
        if not os.path.exists(model_path):
            continue
        
        try:
            model = joblib.load(model_path)
            X, y = data_loader()
            y_pred = model.predict(X)
            
            accuracy = accuracy_score(y, y_pred)
            f1 = f1_score(y, y_pred)
            
            results.append({
                "Model": model_name,
                "Accuracy": round(accuracy, 4),
                "F1 Score": round(f1, 4)
            })
            print(f"✓ {model_name}")
        except Exception as e:
            print(f"✗ {model_name}: {str(e)[:50]}")
    
    return pd.DataFrame(results)

# ============================================================================
# MAIN
# ============================================================================

if __name__ == "__main__":
    print("\n" + "="*60)
    print("MODEL EVALUATION - ACCURACY & F1 SCORE COMPARISON")
    print("="*60 + "\n")
    
    results_df = evaluate_models()
    
    print("\n" + "="*60)
    print("RESULTS")
    print("="*60 + "\n")
    print(results_df.to_string(index=False))
    print("\n" + "="*60)
    
    if len(results_df) > 0:
        print(f"\nBest Accuracy:  {results_df['Accuracy'].max():.4f} ({results_df.loc[results_df['Accuracy'].idxmax(), 'Model']})")
        print(f"Best F1 Score:  {results_df['F1 Score'].max():.4f} ({results_df.loc[results_df['F1 Score'].idxmax(), 'Model']})")
    
    print("\n" + "="*60 + "\n")
