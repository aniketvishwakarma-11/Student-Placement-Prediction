"""
Advanced Model Comparison & Analysis Tool
==========================================
Extended utilities for detailed model analysis, comparison matrices, and insights.
"""

import pandas as pd
import numpy as np
import joblib
import os
from sklearn.metrics import (
    accuracy_score, f1_score, precision_score, recall_score, 
    roc_auc_score, confusion_matrix, roc_curve, auc, 
    precision_recall_curve, Matthews_corrcoef
)
import warnings
warnings.filterwarnings('ignore')

class ModelComparator:
    """Advanced model comparison and analysis"""
    
    def __init__(self, results_dir="comparison_results"):
        self.results_dir = results_dir
        os.makedirs(results_dir, exist_ok=True)
        self.results = []
    
    def add_evaluation(self, model_name, dataset_name, y_true, y_pred, 
                      y_pred_proba=None, model_params=None):
        """
        Add model evaluation results
        
        Parameters:
        -----------
        model_name : str
            Name of the model
        dataset_name : str
            Name of the dataset used
        y_true : array-like
            True labels
        y_pred : array-like
            Predicted labels
        y_pred_proba : array-like, optional
            Predicted probabilities
        model_params : dict, optional
            Model parameters/hyperparameters
        """
        
        # Calculate metrics
        metrics = self._calculate_metrics(y_true, y_pred, y_pred_proba)
        metrics.update({
            'Model': model_name,
            'Dataset': dataset_name,
            'Samples': len(y_true),
        })
        
        if model_params:
            metrics['Parameters'] = str(model_params)
        
        self.results.append(metrics)
        return metrics
    
    def _calculate_metrics(self, y_true, y_pred, y_pred_proba=None):
        """Calculate comprehensive metrics"""
        
        metrics = {}
        
        # Basic metrics
        metrics['Accuracy'] = round(accuracy_score(y_true, y_pred), 4)
        metrics['F1_Score'] = round(f1_score(y_true, y_pred, zero_division=0), 4)
        metrics['Precision'] = round(precision_score(y_true, y_pred, zero_division=0), 4)
        metrics['Recall'] = round(recall_score(y_true, y_pred, zero_division=0), 4)
        
        # Advanced metrics
        try:
            metrics['MCC'] = round(Matthews_corrcoef(y_true, y_pred), 4)
        except:
            metrics['MCC'] = 0
        
        # ROC-AUC
        if y_pred_proba is not None:
            try:
                metrics['ROC_AUC'] = round(roc_auc_score(y_true, y_pred_proba), 4)
            except:
                metrics['ROC_AUC'] = 0
        else:
            metrics['ROC_AUC'] = 0
        
        # Confusion matrix derived metrics
        if len(np.unique(y_true)) > 1:
            try:
                tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()
                metrics['TN'] = tn
                metrics['FP'] = fp
                metrics['FN'] = fn
                metrics['TP'] = tp
                metrics['Specificity'] = round(tn / (tn + fp), 4) if (tn + fp) > 0 else 0
                metrics['Sensitivity'] = round(tp / (tp + fn), 4) if (tp + fn) > 0 else 0
                metrics['FPR'] = round(fp / (fp + tn), 4) if (fp + tn) > 0 else 0
            except:
                pass
        
        return metrics
    
    def get_comparison_table(self):
        """Get comparison table as DataFrame"""
        return pd.DataFrame(self.results)
    
    def get_rank_by_metric(self, metric='F1_Score', ascending=False):
        """Rank models by specific metric"""
        df = self.get_comparison_table()
        if metric in df.columns:
            return df[['Model', metric]].sort_values(metric, ascending=ascending)
        return None
    
    def get_best_model_per_metric(self):
        """Get best model for each metric"""
        df = self.get_comparison_table()
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        
        results = {}
        for col in numeric_cols:
            if col > 0:  # Skip non-metric columns
                best_idx = df[col].idxmax()
                results[col] = {
                    'Model': df.loc[best_idx, 'Model'],
                    'Value': df.loc[best_idx, col]
                }
        
        return results
    
    def generate_summary_report(self):
        """Generate comprehensive summary report"""
        df = self.get_comparison_table()
        
        report = [
            "\n" + "="*100,
            "MODEL COMPARISON & ANALYSIS SUMMARY",
            "="*100,
            f"\nTotal Models Evaluated: {len(df)}",
            f"Evaluation Date: {pd.Timestamp.now().strftime('%Y-%m-%d %H:%M:%S')}",
            "\n" + "-"*100,
            "AVERAGE METRICS ACROSS ALL MODELS",
            "-"*100,
        ]
        
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        for col in numeric_cols:
            if col.lower() not in ['samples', 'tp', 'tn', 'fp', 'fn']:
                mean_val = df[col].mean()
                std_val = df[col].std()
                report.append(f"{col:20} -> Mean: {mean_val:.4f} (Std: {std_val:.4f})")
        
        # Best models
        report.append("\n" + "-"*100)
        report.append("BEST PERFORMING MODELS")
        report.append("-"*100)
        
        best_models = self.get_best_model_per_metric()
        for metric, info in best_models.items():
            report.append(f"{metric:20} -> {info['Model']:30} ({info['Value']:.4f})")
        
        # Ranking
        report.append("\n" + "-"*100)
        report.append("MODEL RANKING (by F1 Score)")
        report.append("-"*100)
        ranking = self.get_rank_by_metric('F1_Score', ascending=False)
        if ranking is not None:
            for idx, (i, row) in enumerate(ranking.iterrows(), 1):
                report.append(f"#{idx} {row['Model']:30} -> {row['F1_Score']:.4f}")
        
        return "\n".join(report)
    
    def export_to_excel(self, filename='model_comparison_complete.xlsx'):
        """Export all results to Excel with multiple sheets"""
        try:
            df = self.get_comparison_table()
            
            filepath = os.path.join(self.results_dir, filename)
            
            with pd.ExcelWriter(filepath, engine='openpyxl') as writer:
                # Main results
                df.to_excel(writer, sheet_name='All Metrics', index=False)
                
                # Rankings
                if 'F1_Score' in df.columns:
                    ranking = self.get_rank_by_metric('F1_Score')
                    ranking.to_excel(writer, sheet_name='F1 Ranking', index=False)
                
                # Summary statistics
                numeric_df = df.select_dtypes(include=[np.number])
                numeric_df.describe().to_excel(writer, sheet_name='Statistics')
                
            return filepath
        except ImportError:
            print("openpyxl not installed. Use: pip install openpyxl")
            return None
    
    def create_comparison_matrix(self, metrics=None):
        """Create a comparison matrix for specific metrics"""
        df = self.get_comparison_table()
        
        if metrics is None:
            metrics = ['Accuracy', 'F1_Score', 'Precision', 'Recall', 'ROC_AUC']
        
        available_metrics = [m for m in metrics if m in df.columns]
        
        if not available_metrics:
            return pd.DataFrame()
        
        matrix = df[['Model'] + available_metrics].set_index('Model')
        return matrix


# ============================================================================
# Extended Comparison Functions
# ============================================================================

def create_detailed_comparison_report(results_df):
    """Create a detailed HTML-style report"""
    
    report_lines = []
    
    # Header
    report_lines.append("\n" + "="*100)
    report_lines.append("DETAILED MODEL COMPARISON REPORT")
    report_lines.append("="*100)
    
    # Overall Statistics
    report_lines.append("\n📊 OVERALL STATISTICS")
    report_lines.append("-"*100)
    
    for col in results_df.select_dtypes(include=[np.number]).columns:
        if col not in ['Samples', 'TP', 'TN', 'FP', 'FN']:
            report_lines.append(
                f"  {col:20} | Min: {results_df[col].min():.4f} | "
                f"Max: {results_df[col].max():.4f} | "
                f"Mean: {results_df[col].mean():.4f} | "
                f"Std: {results_df[col].std():.4f}"
            )
    
    # Row-by-row detailed metrics
    report_lines.append("\n" + "="*100)
    report_lines.append("DETAILED METRICS BY MODEL")
    report_lines.append("="*100)
    
    for idx, row in results_df.iterrows():
        report_lines.append(f"\n► Model {idx + 1}: {row['Model']}")
        report_lines.append("-"*100)
        
        for col in results_df.columns:
            if col != 'Model':
                value = row[col]
                if isinstance(value, (int, float)):
                    report_lines.append(f"    {col:20} : {value:.4f}")
                else:
                    report_lines.append(f"    {col:20} : {value}")
    
    return "\n".join(report_lines)


def export_comparison_to_csv(comparator, filename='full_model_comparison.csv'):
    """Export comparison data to CSV"""
    df = comparator.get_comparison_table()
    filepath = os.path.join(comparator.results_dir, filename)
    df.to_csv(filepath, index=False)
    print(f"✓ Comparison exported to: {filepath}")
    return filepath


# ============================================================================
# Visualization Utilities
# ============================================================================

def create_comparison_charts(results_df, output_dir='comparison_results'):
    """Create various comparison charts"""
    
    try:
        import matplotlib.pyplot as plt
        import seaborn as sns
        from matplotlib.gridspec import GridSpec
        
        os.makedirs(output_dir, exist_ok=True)
        
        # Set style
        sns.set_style("whitegrid")
        
        # Create comprehensive comparison figure
        fig = plt.figure(figsize=(16, 12))
        gs = GridSpec(3, 2, figure=fig, hspace=0.3, wspace=0.3)
        
        fig.suptitle('Model Performance Comparison Dashboard', 
                     fontsize=18, fontweight='bold', y=0.995)
        
        metrics_to_plot = [
            ('Accuracy', 0, 0),
            ('F1_Score', 0, 1),
            ('Precision', 1, 0),
            ('Recall', 1, 1),
            ('ROC_AUC', 2, 0),
            ('Specificity', 2, 1)
        ]
        
        colors_palette = sns.color_palette("husl", len(results_df))
        
        for metric, row, col in metrics_to_plot:
            ax = fig.add_subplot(gs[row, col])
            
            if metric in results_df.columns:
                data = results_df[['Model', metric]].sort_values(metric, ascending=False)
                
                bars = ax.barh(range(len(data)), data[metric].values, 
                               color=colors_palette[:len(data)])
                ax.set_yticks(range(len(data)))
                ax.set_yticklabels(data['Model'].values)
                ax.set_xlabel(metric, fontweight='bold')
                ax.set_title(f'{metric} Comparison', fontweight='bold', fontsize=12)
                ax.set_xlim(0, 1)
                ax.grid(axis='x', alpha=0.3)
                
                # Add value labels
                for i, (bar, value) in enumerate(zip(bars, data[metric].values)):
                    ax.text(value - 0.05, i, f'{value:.3f}', 
                           ha='right', va='center', color='white', fontweight='bold')
        
        plt.savefig(os.path.join(output_dir, 'model_comparison_dashboard.png'),
                   dpi=300, bbox_inches='tight')
        print(f"✓ Dashboard saved")
        
        # Correlation heatmap
        fig, ax = plt.subplots(figsize=(10, 8))
        numeric_data = results_df.select_dtypes(include=[np.number])
        
        if len(numeric_data.columns) > 1:
            sns.heatmap(numeric_data.corr(), annot=True, fmt='.3f', 
                       cmap='coolwarm', center=0, cbar_kws={'label': 'Correlation'},
                       ax=ax, square=True)
            ax.set_title('Metrics Correlation Matrix', fontweight='bold', fontsize=14)
            plt.tight_layout()
            plt.savefig(os.path.join(output_dir, 'metrics_correlation.png'),
                       dpi=300, bbox_inches='tight')
            print(f"✓ Correlation matrix saved")
        
        plt.close('all')
        
    except ImportError as e:
        print(f"Visualization skipped - missing library: {e}")


# ============================================================================
# Example Usage
# ============================================================================

if __name__ == "__main__":
    
    # Example: Using the ModelComparator
    print("Model Comparison Tool Loaded Successfully!")
    print("\nUsage Example:")
    print("""
    from compare_models_advanced import ModelComparator
    
    # Create comparator
    comparator = ModelComparator()
    
    # Add evaluation results
    comparator.add_evaluation(
        model_name='XGBoost (Mock)',
        dataset_name='Mock Data',
        y_true=y_test,
        y_pred=predictions,
        y_pred_proba=probabilities
    )
    
    # Get comparison table
    df = comparator.get_comparison_table()
    print(df)
    
    # Print summary
    print(comparator.generate_summary_report())
    
    # Export results
    comparator.export_to_excel()
    """)
