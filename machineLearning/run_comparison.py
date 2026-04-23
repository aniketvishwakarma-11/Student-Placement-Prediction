"""
Quick Start Guide - Model Comparison
====================================

This script demonstrates how to use the model comparison tools
to evaluate and compare all trained models.
"""

import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from compare_models import run_comparison, generate_report, export_results, create_visualizations

def main():
    """Main execution"""
    
    print("\n" + "="*80)
    print("SMART STUDENT PREDICTOR - MODEL COMPARISON TOOL")
    print("="*80 + "\n")
    
    print("Step 1: Running model evaluation...")
    print("-" * 80)
    results_df, cv_results_df = run_comparison()
    
    print("\nStep 2: Generating detailed report...")
    print("-" * 80)
    generate_report(results_df, cv_results_df)
    
    print("\nStep 3: Exporting results...")
    print("-" * 80)
    export_results(results_df, cv_results_df)
    
    print("\nStep 4: Creating visualizations...")
    print("-" * 80)
    create_visualizations(results_df)
    
    print("\n" + "="*80)
    print("MODEL COMPARISON COMPLETE!")
    print("="*80)
    print("\nResults saved in 'comparison_results/' directory")
    print("  - model_comparison_results.csv")
    print("  - cross_validation_results.csv")
    print("  - model_comparison_report.xlsx")
    print("  - model_comparison_plot.png")
    print("  - roc_auc_comparison.png")

if __name__ == "__main__":
    main()
