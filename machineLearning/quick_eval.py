import os
import pandas as pd
import numpy as np
import joblib
from sklearn.metrics import accuracy_score, f1_score

print('===================================================')
print('MODEL EVALUATION - ACCURACY & F1 SCORE COMPARISON')
print('===================================================')
print()

# Load Mock data
mock_df = pd.read_csv('data/CollegeMockData.csv')
mock_df = mock_df.drop_duplicates(subset=['College ID'])
mock_df = mock_df.drop(columns=['Sr No', 'College ID', 'Name', 'Branch'], errors='ignore')
mock_df['Aptitude Marks'] = mock_df['Aptitude Marks'].fillna(mock_df['Aptitude Marks'].median())
mock_df['Machine Test Marks'] = mock_df['Machine Test Marks'].fillna(mock_df['Machine Test Marks'].median())
mock_df['Interview Marks'] = mock_df['Interview Marks'].fillna(mock_df['Interview Marks'].median())
threshold = np.percentile(mock_df['Total Marks'], 70)
mock_y = (mock_df['Total Marks'] >= threshold).astype(int)
mock_X = mock_df[['Aptitude Marks', 'Machine Test Marks', 'Interview Marks']]

# Load Academic data
academic_df = pd.read_csv('data/StudentPlacementKaggleDataset.csv')
academic_df = academic_df.loc[:, ~academic_df.columns.str.contains('^Unnamed')]
academic_X = academic_df.drop('PlacedOrNot', axis=1)
academic_y = academic_df['PlacedOrNot']

# Evaluate models
results = []
models = [
    ('Mock XGBoost', 'models/mock_model_xgb.pkl', mock_X, mock_y),
    ('Academic XGBoost', 'models/academic_xgb.pkl', academic_X, academic_y),
    ('Mock Model', 'models/mock_model.pkl', mock_X, mock_y),
    ('Academic Model', 'models/academic_model.pkl', academic_X, academic_y),
    ('Meta Model', 'models/meta_model.pkl', mock_X, mock_y),
]

for name, path, X, y in models:
    if os.path.exists(path):
        try:
            model = joblib.load(path)
            y_pred = model.predict(X)
            acc = accuracy_score(y, y_pred)
            f1 = f1_score(y, y_pred)
            results.append({'Model': name, 'Accuracy': round(acc, 4), 'F1 Score': round(f1, 4)})
            print(f'✓ {name}: OK')
        except Exception as e:
            print(f'✗ {name}: {str(e)}')
    else:
        print(f'⚠ {name}: Not found')

# Display table
df = pd.DataFrame(results)
print()
print('===================================================')
print('RESULTS')
print('===================================================')
print()
print(df.to_string(index=False))
print()
print('===================================================')
