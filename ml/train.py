# import pandas as pd
# from sklearn.model_selection import train_test_split
# from sklearn.linear_model import LogisticRegression
# from sklearn.pipeline import Pipeline
# from sklearn.metrics import accuracy_score
# import joblib

# from preprocess import get_preprocessor

# # Load dataset
# df = pd.read_csv("data/collegePlace_extended_2000.csv")

# X = df.drop("PlacedOrNot", axis=1)
# y = df["PlacedOrNot"]

# # Split data
# X_train, X_test, y_train, y_test = train_test_split(
#     X, y, test_size=0.2, random_state=42
# )

# # Pipeline = preprocessing + model
# model = Pipeline(
#     steps=[
#         ("preprocessor", get_preprocessor()),
#         ("classifier", LogisticRegression(max_iter=1000))
#     ]
# )

# # Train
# model.fit(X_train, y_train)

# # Evaluate
# y_pred = model.predict(X_test)
# accuracy = accuracy_score(y_test, y_pred)
# print("Model Accuracy:", accuracy)

# # Save model
# joblib.dump(model, "models/placement_model.pkl")
# print("Model saved successfully")





### oggggggggggggggggggg

# ###########################################################################
# #Checking 
# import pandas as pd
# from sklearn.model_selection import train_test_split
# from sklearn.linear_model import LogisticRegression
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
#     random_state=42
# )

# # -------------------------
# # 4. Create Pipeline
# # -------------------------
# model = Pipeline(
#     steps=[
#         ("preprocessor", get_preprocessor()),
#         ("classifier", LogisticRegression(max_iter=1000))
#     ]
# )

# #   # below code makes the model  focus more on placed students more
# # model = Pipeline(
# #     steps=[
# #         ("preprocessor", get_preprocessor()),
# #         ("classifier", LogisticRegression(max_iter=1000,class_weight="balanced"))
# #     ]
# # )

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


# print(" [[TN  FP] TN-> truely negative (correctly predicted not placed)  FP-> false postive(Prediceted placed actually not placed)")
# print("  [FN  TP]] FN-> false negative (predicted not placed actually placed)  TP-> truely postive(correctly predicted placed) ")

# print("\nConfusion Matrix:")
# cm = confusion_matrix(y_test, y_pred)
# print(cm)

# # -------------------------
# # 7. Feature Importance
# # -------------------------
# preprocessor = model.named_steps["preprocessor"]
# classifier = model.named_steps["classifier"]

# feature_names = preprocessor.get_feature_names_out()
# coefficients = classifier.coef_[0]

# feature_importance = pd.DataFrame({
#     "Feature": feature_names,
#     "Importance": coefficients
# }).sort_values(by="Importance", ascending=False)

# print("\nTop 10 Important Features:")
# print(feature_importance.head(10))





import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    roc_auc_score,
    roc_curve,
    precision_recall_curve
)
import joblib
import matplotlib.pyplot as plt
import seaborn as sns

from preprocess import get_preprocessor

# -------------------------
# 1. Load Dataset
# -------------------------
df = pd.read_csv("data/collegePlace_extended_2000.csv")

# -------------------------
# 2. FEATURE ENGINEERING
# -------------------------
def create_enhanced_features(df):
    """Add derived features to improve predictions"""
    df = df.copy()
    
    # Academic trend (improvement from SSC to HSC)
    df['Academic_Improvement'] = df['HSC_Percentage'] - df['SSC_Percentage']
    
    # Overall academic score (weighted average)
    df['Overall_Academic'] = (
        0.2 * df['SSC_Percentage'] + 
        0.3 * df['HSC_Percentage'] + 
        0.5 * df['CGPA'] * 10  # CGPA is 0-10, scale to 0-100
    )
    
    # Technical skill score (average of aptitude, machine test, interview)
    df['Technical_Skill'] = (
        df['AptitudeScore'] + 
        df['MachineTestScore'] + 
        df['MockInterviewScore']
    ) / 3
    
    # Readiness index (combines attendance, CGPA, skills)
    df['Readiness_Index'] = (
        df['Attendance'] * df['CGPA'] * df['Technical_Skill']
    ) / 100
    
    # Risk factor (backlogs impact)
    df['Risk_Factor'] = df['HistoryOfBacklogs'] * (100 - df['Attendance'])
    
    # Interaction features
    df['CGPA_x_Internships'] = df['CGPA'] * df['Internships']
    df['Attendance_x_Aptitude'] = df['Attendance'] * df['AptitudeScore'] / 100
    df['Interview_x_Academic'] = df['MockInterviewScore'] * df['Overall_Academic'] / 100
    
    return df

# Apply feature engineering
df_enhanced = create_enhanced_features(df)

# -------------------------
# 3. Split Input & Output
# -------------------------
X = df_enhanced.drop("PlacedOrNot", axis=1)
y = df_enhanced["PlacedOrNot"]

# -------------------------
# 4. Train-Test Split
# -------------------------
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# -------------------------
# 5. Create Enhanced Pipeline
# -------------------------
model = Pipeline(
    steps=[
        ("preprocessor", get_preprocessor()),
        ("classifier", LogisticRegression(
            max_iter=2000,
            C=0.1,  # Regularization (prevents overfitting)
            class_weight="balanced",  # Handle class imbalance
            solver='liblinear',
            random_state=42
        ))
    ]
)

# -------------------------
# 6. Train Model
# -------------------------
print("Training Enhanced Logistic Regression Model...")
model.fit(X_train, y_train)

# -------------------------
# 7. Cross-Validation (5-Fold)
# -------------------------
print("\n" + "="*60)
print("CROSS-VALIDATION RESULTS (5-Fold)")
print("="*60)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
cv_scores = cross_val_score(model, X_train, y_train, cv=cv, scoring='accuracy')
print(f"CV Accuracy Scores: {cv_scores}")
print(f"Mean CV Accuracy: {cv_scores.mean():.4f} (+/- {cv_scores.std() * 2:.4f})")

# -------------------------
# 8. Evaluate on Test Set
# -------------------------
y_pred = model.predict(X_test)
y_pred_proba = model.predict_proba(X_test)[:, 1]

print("\n" + "="*60)
print("TEST SET PERFORMANCE")
print("="*60)
print(f"\nTest Accuracy: {accuracy_score(y_test, y_pred):.4f}")
print(f"ROC-AUC Score: {roc_auc_score(y_test, y_pred_proba):.4f}")

print("\nClassification Report:")
print(classification_report(y_test, y_pred, target_names=['Not Placed', 'Placed']))

print("\nConfusion Matrix:")
print(" [[TN  FP] - TN: Correctly predicted NOT placed | FP: Wrongly predicted PLACED")
print("  [FN  TP]] - FN: Wrongly predicted NOT placed  | TP: Correctly predicted PLACED")
cm = confusion_matrix(y_test, y_pred)
print(cm)

# Calculate additional metrics
tn, fp, fn, tp = cm.ravel()
specificity = tn / (tn + fp)
sensitivity = tp / (tp + fn)
print(f"\nSpecificity (True Negative Rate): {specificity:.4f}")
print(f"Sensitivity (True Positive Rate): {sensitivity:.4f}")

# -------------------------
# 9. Feature Importance Analysis
# -------------------------
print("\n" + "="*60)
print("FEATURE IMPORTANCE")
print("="*60)

preprocessor = model.named_steps["preprocessor"]
classifier = model.named_steps["classifier"]

feature_names = preprocessor.get_feature_names_out()
coefficients = classifier.coef_[0]

feature_importance = pd.DataFrame({
    "Feature": feature_names,
    "Coefficient": coefficients,
    "Abs_Coefficient": np.abs(coefficients)
}).sort_values(by="Abs_Coefficient", ascending=False)

print("\nTop 15 Most Important Features:")
print(feature_importance.head(15).to_string(index=False))

# # -------------------------
# # 10. Save Model
# # -------------------------
# joblib.dump(model, "models/placement_model_enhanced.pkl")
# print("\n✅ Enhanced model saved to 'models/placement_model_enhanced.pkl'")

# -------------------------
# 11. Create Visualizations
# -------------------------
print("\nGenerating visualizations...")

# Confusion Matrix Heatmap
plt.figure(figsize=(8, 6))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
            xticklabels=['Not Placed', 'Placed'],
            yticklabels=['Not Placed', 'Placed'])
plt.title('Confusion Matrix - Enhanced Logistic Regression')
plt.ylabel('Actual')
plt.xlabel('Predicted')
plt.tight_layout()
plt.savefig('confusion_matrix.png', dpi=300, bbox_inches='tight')
print("✅ Saved: confusion_matrix.png")

# ROC Curve
plt.figure(figsize=(8, 6))
fpr, tpr, _ = roc_curve(y_test, y_pred_proba)
plt.plot(fpr, tpr, linewidth=2, label=f'ROC curve (AUC = {roc_auc_score(y_test, y_pred_proba):.4f})')
plt.plot([0, 1], [0, 1], 'k--', linewidth=2, label='Random Classifier')
plt.xlim([0.0, 1.0])
plt.ylim([0.0, 1.05])
plt.xlabel('False Positive Rate')
plt.ylabel('True Positive Rate')
plt.title('ROC Curve - Placement Prediction')
plt.legend(loc="lower right")
plt.grid(alpha=0.3)
plt.tight_layout()
plt.savefig('roc_curve.png', dpi=300, bbox_inches='tight')
print("✅ Saved: roc_curve.png")

# Feature Importance Bar Chart
plt.figure(figsize=(10, 8))
top_features = feature_importance.head(15)
plt.barh(top_features['Feature'], top_features['Abs_Coefficient'])
plt.xlabel('Absolute Coefficient Value')
plt.title('Top 15 Feature Importance - Enhanced LR Model')
plt.gca().invert_yaxis()
plt.tight_layout()
plt.savefig('feature_importance.png', dpi=300, bbox_inches='tight')
print("✅ Saved: feature_importance.png")

print("\n" + "="*60)
print("TRAINING COMPLETE!")
print("="*60)
print("\n📊 Model Performance Summary:")
print(f"   - Test Accuracy: {accuracy_score(y_test, y_pred):.2%}")
print(f"   - ROC-AUC Score: {roc_auc_score(y_test, y_pred_proba):.4f}")
print(f"   - Placed Students Recall: {sensitivity:.2%}")
print(f"   - Not Placed Students Recall: {specificity:.2%}")
print("\n✅ Model is ready for deployment!")