# import pandas as pd
# from sklearn.model_selection import train_test_split
# from sklearn.ensemble import RandomForestClassifier
# from sklearn.pipeline import Pipeline
# from sklearn.metrics import (
#     accuracy_score,
#     classification_report,
#     confusion_matrix
# )
# import joblib

# from preprocess import get_preprocessor

# # -------------------------
# # 1. Load Dataset
# # -------------------------
# df = pd.read_csv("data/collegePlace_extended_2000.csv")

# # -------------------------
# # 2. Split Input & Output
# # -------------------------
# X = df.drop("PlacedOrNot", axis=1)
# y = df["PlacedOrNot"]

# # -------------------------
# # 3. Train-Test Split
# # -------------------------
# X_train, X_test, y_train, y_test = train_test_split(
#     X,
#     y,
#     test_size=0.2,
#     random_state=42,
#     stratify=y  # IMPORTANT for imbalance
# )

# # -------------------------
# # 4. Create Pipeline (Preprocessing + RF)
# # -------------------------
# model = Pipeline(
#     steps=[
#         ("preprocessor", get_preprocessor()),
#         ("classifier", RandomForestClassifier(
#             n_estimators=200,
#             max_depth=10,
#             class_weight="balanced",
#             random_state=42
#         ))
#     ]
# )

# # -------------------------
# # 5. Train Model
# # -------------------------
# model.fit(X_train, y_train)

# # -------------------------
# # 6. Evaluate Model
# # -------------------------
# y_pred = model.predict(X_test)

# print("\nAccuracy:")
# print(accuracy_score(y_test, y_pred))

# print("\nClassification Report:")
# print(classification_report(y_test, y_pred))

# print("\nConfusion Matrix:")
# print(confusion_matrix(y_test, y_pred))




import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold, GridSearchCV
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, VotingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    roc_auc_score,
    make_scorer
)
import joblib

from preprocess import get_preprocessor

# -------------------------
# 1. Load Dataset
# -------------------------
df = pd.read_csv("data/collegePlace_extended_2000.csv")

# -------------------------
# 2. Feature Engineering (same as enhanced LR)
# -------------------------
def create_enhanced_features(df):
    """Add derived features to improve predictions"""
    df = df.copy()
    df['Academic_Improvement'] = df['HSC_Percentage'] - df['SSC_Percentage']
    df['Overall_Academic'] = (0.2 * df['SSC_Percentage'] + 0.3 * df['HSC_Percentage'] + 0.5 * df['CGPA'] * 10)
    df['Technical_Skill'] = (df['AptitudeScore'] + df['MachineTestScore'] + df['MockInterviewScore']) / 3
    df['Readiness_Index'] = (df['Attendance'] * df['CGPA'] * df['Technical_Skill']) / 100
    df['Risk_Factor'] = df['HistoryOfBacklogs'] * (100 - df['Attendance'])
    df['CGPA_x_Internships'] = df['CGPA'] * df['Internships']
    df['Attendance_x_Aptitude'] = df['Attendance'] * df['AptitudeScore'] / 100
    df['Interview_x_Academic'] = df['MockInterviewScore'] * df['Overall_Academic'] / 100
    return df

df_enhanced = create_enhanced_features(df)

# -------------------------
# 3. Split Data
# -------------------------
X = df_enhanced.drop("PlacedOrNot", axis=1)
y = df_enhanced["PlacedOrNot"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# -------------------------
# 4. Individual Models (LESS COMPLEX to prevent overfitting)
# -------------------------

# Logistic Regression (baseline)
lr_model = Pipeline([
    ("preprocessor", get_preprocessor()),
    ("classifier", LogisticRegression(
        max_iter=2000,
        C=0.1,
        class_weight="balanced",
        random_state=42
    ))
])

# Random Forest (SIMPLIFIED - less overfitting)
rf_model = Pipeline([
    ("preprocessor", get_preprocessor()),
    ("classifier", RandomForestClassifier(
        n_estimators=50,        # Reduced from 200
        max_depth=5,            # Reduced from 10
        min_samples_split=20,   # Increased (less overfitting)
        min_samples_leaf=10,    # Increased (less overfitting)
        max_features='sqrt',    # Less features per tree
        class_weight="balanced",
        random_state=42
    ))
])

# Gradient Boosting (SIMPLIFIED)
gb_model = Pipeline([
    ("preprocessor", get_preprocessor()),
    ("classifier", GradientBoostingClassifier(
        n_estimators=50,        # Reduced from 150
        max_depth=3,            # Already good
        learning_rate=0.05,     # Reduced (slower learning = less overfit)
        subsample=0.8,          # Add randomness
        min_samples_split=20,   # Increased
        min_samples_leaf=10,    # Increased
        random_state=42
    ))
])

# -------------------------
# 5. Train Individual Models
# -------------------------
print("="*60)
print("TRAINING INDIVIDUAL MODELS")
print("="*60)

models = {
    "Logistic Regression": lr_model,
    "Random Forest": rf_model,
    "Gradient Boosting": gb_model
}

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
results = {}

for name, model in models.items():
    print(f"\nTraining {name}...")
    model.fit(X_train, y_train)
    
    # Cross-validation
    cv_scores = cross_val_score(model, X_train, y_train, cv=cv, scoring='roc_auc')
    
    # Test performance
    y_pred = model.predict(X_test)
    y_pred_proba = model.predict_proba(X_test)[:, 1]
    
    test_acc = accuracy_score(y_test, y_pred)
    test_auc = roc_auc_score(y_test, y_pred_proba)
    
    results[name] = {
        "cv_auc_mean": cv_scores.mean(),
        "cv_auc_std": cv_scores.std(),
        "test_accuracy": test_acc,
        "test_auc": test_auc
    }
    
    print(f"  CV ROC-AUC: {cv_scores.mean():.4f} (+/- {cv_scores.std()*2:.4f})")
    print(f"  Test Accuracy: {test_acc:.4f}")
    print(f"  Test ROC-AUC: {test_auc:.4f}")

# -------------------------
# 6. Results Comparison
# -------------------------
print("\n" + "="*60)
print("MODEL COMPARISON")
print("="*60)
print(f"{'Model':<25} {'CV AUC':<15} {'Test Acc':<15} {'Test AUC':<15}")
print("-"*60)
for name, metrics in results.items():
    print(f"{name:<25} {metrics['cv_auc_mean']:.4f}±{metrics['cv_auc_std']:.3f}    {metrics['test_accuracy']:.4f}         {metrics['test_auc']:.4f}")

# -------------------------
# 7. Choose Best Model Based on Cross-Validation
# -------------------------
best_model_name = max(results, key=lambda x: results[x]['cv_auc_mean'])
best_model = models[best_model_name]

print("\n" + "="*60)
print(f"BEST MODEL: {best_model_name}")
print("="*60)

# Detailed evaluation of best model
y_pred_best = best_model.predict(X_test)
print("\nClassification Report:")
print(classification_report(y_test, y_pred_best, target_names=['Not Placed', 'Placed']))

print("\nConfusion Matrix:")
cm = confusion_matrix(y_test, y_pred_best)
print(cm)

# # -------------------------
# # 8. Save Best Model
# # -------------------------
# joblib.dump(best_model, "models/placement_model_best.pkl")
# print(f"\n✅ Best model ({best_model_name}) saved to 'models/placement_model_best.pkl'")


# -------------------------
# 9. Optional: Ensemble (Voting Classifier)
# -------------------------
print("\n" + "="*60)
print("ENSEMBLE MODEL (Soft Voting)")
print("="*60)

# Create voting ensemble
voting_model = VotingClassifier(
    estimators=[
        ('lr', lr_model),
        ('rf', rf_model),
        ('gb', gb_model)
    ],
    voting='soft',  # Use probability averaging
    weights=[1, 1, 1]  # Equal weights
)

voting_model.fit(X_train, y_train)
y_pred_ensemble = voting_model.predict(X_test)
y_pred_proba_ensemble = voting_model.predict_proba(X_test)[:, 1]

ensemble_acc = accuracy_score(y_test, y_pred_ensemble)
ensemble_auc = roc_auc_score(y_test, y_pred_proba_ensemble)

print(f"Ensemble Test Accuracy: {ensemble_acc:.4f}")
print(f"Ensemble Test ROC-AUC: {ensemble_auc:.4f}")

print("\nEnsemble Classification Report:")
print(classification_report(y_test, y_pred_ensemble, target_names=['Not Placed', 'Placed']))

# Save ensemble if better
if ensemble_auc > results[best_model_name]['test_auc']:
    joblib.dump(voting_model, "models/placement_model_ensemble.pkl")
    print("\n✅ Ensemble model saved to 'models/placement_model_ensemble.pkl'")
    print("   (Ensemble performed better than individual models)")
else:
    print(f"\n⚠️  Ensemble did not outperform {best_model_name}")
    print(f"   Using {best_model_name} as final model")

print("\n" + "="*60)
print("TRAINING COMPLETE!")
print("="*60)