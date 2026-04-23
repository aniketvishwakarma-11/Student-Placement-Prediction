"""
Model Comparison & Evaluation Script
=====================================
This script evaluates all trained models and generates a comparison table
showing Accuracy, F1 Score, Precision, Recall, and ROC-AUC for each model.
"""

import pandas as pd
import numpy as np
import joblib
import os
from sklearn.metrics import (
    accuracy_score, 
    f1_score, 
    precision_score, 
    recall_score, 
    roc_auc_score,
    confusion_matrix,
    classification_report
)
from sklearn.model_selection import cross_val_score, StratifiedKFold
import warnings
warnings.filterwarnings('ignore')

# ============================================================================
# Configuration
# ============================================================================

MODELS_DIR = "models"
DATA_DIR = "data"
RESULTS_DIR = "comparison_results"

# Create results directory if it doesn't exist
if not os.path.exists(RESULTS_DIR):
    os.makedirs(RESULTS_DIR)

# ============================================================================
# Model Information
# ============================================================================

MODELS_CONFIG = {
    "mock_model_xgb": {
        "path": f"{MODELS_DIR}/mock_model_xgb.pkl",
        "dataset": f"{DATA_DIR}/CollegeMockData.csv",
        "type": "Mock (XGBoost)",
        "description": "XGBoost model trained on Mock test scores"
    },
    "academic_xgb": {
        "path": f"{MODELS_DIR}/academic_xgb.pkl",
        "dataset": f"{DATA_DIR}/StudentPlacementKaggleDataset.csv",
        "type": "Academic (XGBoost)",
        "description": "XGBoost model trained on Academic dataset"
    },
}

# ============================================================================
# Data Preparation
# ============================================================================

def prepare_mock_data():
    """Prepare Mock test data"""
    df = pd.read_csv(f"{DATA_DIR}/CollegeMockData.csv")
    
    # Remove duplicates
    df = df.drop_duplicates(subset=["College ID"])
    
    # Drop unnecessary columns
    df = df.drop(columns=["Sr No", "College ID", "Name", "Branch"], errors='ignore')
    
    # Handle missing values
    df["Aptitude Marks"] = df["Aptitude Marks"].fillna(df["Aptitude Marks"].median())
    df["Machine Test Marks"] = df["Machine Test Marks"].fillna(df["Machine Test Marks"].median())
    df["Interview Marks"] = df["Interview Marks"].fillna(df["Interview Marks"].median())
    
    # Create target
    threshold = np.percentile(df["Total Marks"], 70)
    y = (df["Total Marks"] >= threshold).astype(int)
    
    # Select features
    X = df[["Aptitude Marks", "Machine Test Marks", "Interview Marks"]]
    
    return X, y, "Mock Data"

def prepare_academic_data():
    """Prepare Academic (Kaggle) data"""
    df = pd.read_csv(f"{DATA_DIR}/StudentPlacementKaggleDataset.csv")
    
    # Drop unnamed columns
    df = df.loc[:, ~df.columns.str.contains('^Unnamed')]
    
    X = df.drop("PlacedOrNot", axis=1)
    y = df["PlacedOrNot"]
    
    return X, y, "Academic Data"

# ============================================================================
# Model Evaluation
# ============================================================================

def evaluate_model(model, X, y, model_name, dataset_name):
    """
    Evaluate a single model and return metrics
    """
    try:
        # Make predictions
        y_pred = model.predict(X)
        y_pred_proba = model.predict_proba(X)[:, 1] if hasattr(model, 'predict_proba') else None
        
        # Calculate metrics
        metrics = {
            "Model": model_name,
            "Dataset": dataset_name,
            "Accuracy": round(accuracy_score(y, y_pred), 4),
            "F1 Score": round(f1_score(y, y_pred, zero_division=0), 4),
            "Precision": round(precision_score(y, y_pred, zero_division=0), 4),
            "Recall": round(recall_score(y, y_pred, zero_division=0), 4),
            "ROC-AUC": round(roc_auc_score(y, y_pred_proba) if y_pred_proba is not None else 0, 4),
        }
        
        # Get confusion matrix details
        tn, fp, fn, tp = confusion_matrix(y, y_pred).ravel() if len(np.unique(y)) > 1 else (0, 0, 0, 0)
        metrics["Specificity"] = round(tn / (tn + fp), 4) if (tn + fp) > 0 else 0
        metrics["Sensitivity"] = round(tp / (tp + fn), 4) if (tp + fn) > 0 else 0
        
        metrics["Status"] = "✓ Success"
        metrics["Error"] = ""
        
        return metrics
    
    except Exception as e:
        return {
            "Model": model_name,
            "Dataset": dataset_name,
            "Accuracy": 0,
            "F1 Score": 0,
            "Precision": 0,
            "Recall": 0,
            "ROC-AUC": 0,
            "Specificity": 0,
            "Sensitivity": 0,
            "Status": "✗ Failed",
            "Error": str(e)
        }

# ============================================================================
# Cross-Validation Evaluation
# ============================================================================

def evaluate_cross_validation(model, X, y, model_name, n_splits=5):
    """
    Perform cross-validation evaluation
    """
    try:
        skf = StratifiedKFold(n_splits=n_splits, shuffle=True, random_state=42)
        
        cv_results = {
            "Model": model_name,
            "CV_Accuracy_Mean": 0,
            "CV_Accuracy_Std": 0,
            "CV_F1_Mean": 0,
            "CV_F1_Std": 0,
        }
        
        # Cross-validation scores
        accuracy_scores = cross_val_score(model, X, y, cv=skf, scoring='accuracy')
        f1_scores = cross_val_score(model, X, y, cv=skf, scoring='f1', zero_division=0)
        
        cv_results["CV_Accuracy_Mean"] = round(accuracy_scores.mean(), 4)
        cv_results["CV_Accuracy_Std"] = round(accuracy_scores.std(), 4)
        cv_results["CV_F1_Mean"] = round(f1_scores.mean(), 4)
        cv_results["CV_F1_Std"] = round(f1_scores.std(), 4)
        cv_results["Status"] = "✓ Success"
        
        return cv_results
    
    except Exception as e:
        return {
            "Model": model_name,
            "CV_Accuracy_Mean": 0,
            "CV_Accuracy_Std": 0,
            "CV_F1_Mean": 0,
            "CV_F1_Std": 0,
            "Status": f"Failed: {str(e)}"
        }

# ============================================================================
# Main Comparison
# ============================================================================

def run_comparison():
    """
    Run comparison for all models
    """
    print("\n" + "="*80)
    print("MODEL COMPARISON & EVALUATION")
    print("="*80 + "\n")
    
    results = []
    cv_results = []
    
    # Prepare data
    data_map = {
        "mock_model_xgb": prepare_mock_data,
        "academic_xgb": prepare_academic_data,
    }
    
    # Evaluate each model
    for model_key, config in MODELS_CONFIG.items():
        model_path = config["path"]
        model_type = config["type"]
        
        print(f"Processing: {model_type}")
        print(f"  Path: {model_path}")
        
        # Check if model file exists
        if not os.path.exists(model_path):
            print(f"  ✗ Model file not found!\n")
            results.append({
                "Model": model_type,
                "Status": "✗ File Not Found",
                "Error": f"Model not found at {model_path}"
            })
            continue
        
        try:
            # Load model
            model = joblib.load(model_path)
            
            # Prepare data
            if model_key in data_map:
                X, y, dataset_name = data_map[model_key]()
            else:
                print(f"  ✗ Data preparation function not found!\n")
                continue
            
            # Evaluate on full dataset
            metrics = evaluate_model(model, X, y, model_type, dataset_name)
            results.append(metrics)
            
            # Cross-validation evaluation
            cv_eval = evaluate_cross_validation(model, X, y, model_type)
            cv_results.append(cv_eval)
            
            print(f"  ✓ Evaluation complete")
            print(f"    Accuracy: {metrics['Accuracy']}")
            print(f"    F1 Score: {metrics['F1 Score']}")
            print(f"    ROC-AUC: {metrics['ROC-AUC']}\n")
        
        except Exception as e:
            print(f"  ✗ Error: {str(e)}\n")
            results.append({
                "Model": model_type,
                "Status": "✗ Error",
                "Error": str(e)
            })
    
    # Create comparison DataFrames
    results_df = pd.DataFrame(results)
    cv_results_df = pd.DataFrame(cv_results)
    
    return results_df, cv_results_df

# ============================================================================
# Report Generation
# ============================================================================

def generate_report(results_df, cv_results_df):
    """
    Generate comprehensive report
    """
    print("\n" + "="*80)
    print("DETAILED EVALUATION RESULTS")
    print("="*80 + "\n")
    
    # Main metrics table
    print("1. MODEL PERFORMANCE METRICS")
    print("-" * 80)
    metrics_cols = [
        "Model", "Dataset", "Accuracy", "F1 Score", 
        "Precision", "Recall", "ROC-AUC", "Specificity", "Sensitivity"
    ]
    print(results_df[metrics_cols].to_string(index=False))
    
    # Cross-validation results
    print("\n\n2. CROSS-VALIDATION RESULTS (5-Fold)")
    print("-" * 80)
    print(cv_results_df.to_string(index=False))
    
    # Summary statistics
    print("\n\n3. SUMMARY STATISTICS")
    print("-" * 80)
    numeric_cols = ["Accuracy", "F1 Score", "Precision", "Recall", "ROC-AUC"]
    print("\nBest Performing Models:")
    for col in numeric_cols:
        if col in results_df.columns:
            best_idx = results_df[col].idxmax()
            best_model = results_df.loc[best_idx, "Model"]
            best_value = results_df.loc[best_idx, col]
            print(f"  {col:15} -> {best_model:25} ({best_value})")
    
    print("\nAverage Performance:")
    for col in numeric_cols:
        if col in results_df.columns:
            avg_value = results_df[col].mean()
            print(f"  {col:15} -> {avg_value:.4f}")

# ============================================================================
# Export Results
# ============================================================================

def export_results(results_df, cv_results_df):
    """
    Export results to CSV and Excel
    """
    csv_path = f"{RESULTS_DIR}/model_comparison_results.csv"
    cv_csv_path = f"{RESULTS_DIR}/cross_validation_results.csv"
    
    results_df.to_csv(csv_path, index=False)
    cv_results_df.to_csv(cv_csv_path, index=False)
    
    print("\n" + "="*80)
    print("RESULTS EXPORTED")
    print("="*80)
    print(f"✓ Results saved to: {csv_path}")
    print(f"✓ CV Results saved to: {cv_csv_path}")
    
    try:
        excel_path = f"{RESULTS_DIR}/model_comparison_report.xlsx"
        with pd.ExcelWriter(excel_path) as writer:
            results_df.to_excel(writer, sheet_name='Model Metrics', index=False)
            cv_results_df.to_excel(writer, sheet_name='Cross Validation', index=False)
        print(f"✓ Excel report saved to: {excel_path}")
    except:
        print("  (Excel export skipped - openpyxl not installed)")

# ============================================================================
# Visualization
# ============================================================================

def create_visualizations(results_df):
    """
    Create comparison visualizations (optional)
    """
    try:
        import matplotlib.pyplot as plt
        import seaborn as sns
        
        # Set style
        sns.set_style("whitegrid")
        plt.rcParams['figure.figsize'] = (14, 8)
        
        # Create comparison plots
        fig, axes = plt.subplots(2, 2, figsize=(14, 10))
        fig.suptitle('Model Performance Comparison', fontsize=16, fontweight='bold')
        
        metrics = ["Accuracy", "F1 Score", "Precision", "Recall"]
        
        for idx, metric in enumerate(metrics):
            ax = axes[idx // 2, idx % 2]
            if metric in results_df.columns:
                data = results_df[["Model", metric]].sort_values(metric, ascending=True)
                colors = plt.cm.viridis(np.linspace(0, 1, len(data)))
                ax.barh(data["Model"], data[metric], color=colors)
                ax.set_xlabel(metric, fontweight='bold')
                ax.set_title(f'{metric} Comparison', fontweight='bold')
                ax.set_xlim(0, 1)
                
                # Add value labels
                for i, (model, value) in enumerate(zip(data["Model"], data[metric])):
                    ax.text(value + 0.02, i, f'{value:.3f}', va='center')
        
        plt.tight_layout()
        
        # Save plot
        plot_path = f"{RESULTS_DIR}/model_comparison_plot.png"
        plt.savefig(plot_path, dpi=300, bbox_inches='tight')
        print(f"✓ Visualization saved to: {plot_path}")
        
        # ROC-AUC comparison
        fig, ax = plt.subplots(figsize=(10, 6))
        if "ROC-AUC" in results_df.columns:
            data = results_df[["Model", "ROC-AUC"]].sort_values("ROC-AUC", ascending=True)
            colors = plt.cm.plasma(np.linspace(0, 1, len(data)))
            ax.barh(data["Model"], data["ROC-AUC"], color=colors)
            ax.set_xlabel("ROC-AUC Score", fontweight='bold')
            ax.set_title("ROC-AUC Score Comparison", fontweight='bold')
            ax.set_xlim(0, 1)
            
            for i, (model, value) in enumerate(zip(data["Model"], data["ROC-AUC"])):
                ax.text(value + 0.02, i, f'{value:.3f}', va='center')
        
        plt.tight_layout()
        roc_path = f"{RESULTS_DIR}/roc_auc_comparison.png"
        plt.savefig(roc_path, dpi=300, bbox_inches='tight')
        print(f"✓ ROC-AUC plot saved to: {roc_path}")
        
    except ImportError:
        print("  (Visualization skipped - matplotlib/seaborn not installed)")

# ============================================================================
# Main Execution
# ============================================================================

if __name__ == "__main__":
    # Run comparison
    results_df, cv_results_df = run_comparison()
    
    # Generate report
    generate_report(results_df, cv_results_df)
    
    # Export results
    export_results(results_df, cv_results_df)
    
    # Create visualizations
    create_visualizations(results_df)
    
    print("\n" + "="*80)
    print("COMPARISON COMPLETE!")
    print("="*80 + "\n")
