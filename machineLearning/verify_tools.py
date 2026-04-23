"""
Verification Script for Model Comparison Tools
===============================================
Run this to verify all tools are set up correctly
"""

import os
import sys

def check_files():
    """Check if all required files exist"""
    print("\n" + "="*80)
    print("CHECKING REQUIRED FILES")
    print("="*80 + "\n")
    
    required_files = {
        "compare_models.py": "Main comparison script",
        "compare_models_advanced.py": "Advanced utilities",
        "run_comparison.py": "Quick-start runner",
        "MODEL_COMPARISON_README.md": "Documentation",
        "MODEL_COMPARISON_TOOLS.py": "Tools summary",
        "data/CollegeMockData.csv": "Mock test data",
        "data/StudentPlacementKaggleDataset.csv": "Academic dataset",
        "models/mock_model_xgb.pkl": "Mock XGBoost model",
        "models/academic_xgb.pkl": "Academic XGBoost model",
    }
    
    all_exist = True
    for file_path, description in required_files.items():
        exists = os.path.exists(file_path)
        status = "✓" if exists else "✗"
        print(f"{status} {file_path:45} ({description})")
        if not exists:
            all_exist = False
    
    return all_exist

def check_dependencies():
    """Check if required packages are installed"""
    print("\n" + "="*80)
    print("CHECKING DEPENDENCIES")
    print("="*80 + "\n")
    
    dependencies = [
        ("pandas", "Data handling"),
        ("numpy", "Numerical computing"),
        ("sklearn", "Machine learning"),
        ("joblib", "Model serialization"),
        ("matplotlib", "Visualization (optional)"),
        ("seaborn", "Statistical visualization (optional)"),
        ("openpyxl", "Excel export (optional)"),
    ]
    
    all_installed = True
    for package, description in dependencies:
        try:
            __import__(package)
            print(f"✓ {package:20} ({description})")
        except ImportError:
            is_optional = "(optional)" in description
            status = "⚠" if is_optional else "✗"
            print(f"{status} {package:20} ({description})")
            if not is_optional:
                all_installed = False
    
    return all_installed

def test_imports():
    """Test if comparison modules can be imported"""
    print("\n" + "="*80)
    print("TESTING MODULE IMPORTS")
    print("="*80 + "\n")
    
    try:
        from compare_models import run_comparison
        print("✓ Successfully imported: run_comparison()")
    except Exception as e:
        print(f"✗ Failed to import run_comparison(): {str(e)}")
        return False
    
    try:
        from compare_models_advanced import ModelComparator
        print("✓ Successfully imported: ModelComparator class")
    except Exception as e:
        print(f"✗ Failed to import ModelComparator: {str(e)}")
        return False
    
    return True

def show_next_steps(all_good):
    """Show next steps based on verification results"""
    print("\n" + "="*80)
    print("NEXT STEPS")
    print("="*80 + "\n")
    
    if all_good:
        print("✓ All systems ready! You can now run:")
        print("\n  python run_comparison.py")
        print("\nOr use the tools programmatically:")
        print("\n  from compare_models import run_comparison")
        print("  results_df, cv_results_df = run_comparison()")
    else:
        print("⚠ Some issues detected. Please:")
        print("\n1. Ensure all data files are present:")
        print("   - data/CollegeMockData.csv")
        print("   - data/StudentPlacementKaggleDataset.csv")
        print("\n2. Ensure all models are trained:")
        print("   - models/mock_model_xgb.pkl")
        print("   - models/academic_xgb.pkl")
        print("\n3. Install missing dependencies:")
        print("   pip install pandas numpy scikit-learn joblib")
        print("   pip install matplotlib seaborn openpyxl  # optional")
    
    print("\n" + "="*80 + "\n")

def main():
    """Run all verification checks"""
    print("\n#" + "#"*78 + "#")
    print("# MODEL COMPARISON TOOLS - VERIFICATION SCRIPT")
    print("#" + "#"*78 + "#")
    
    files_ok = check_files()
    deps_ok = check_dependencies()
    imports_ok = test_imports()
    
    all_good = files_ok and deps_ok and imports_ok
    show_next_steps(all_good)
    
    if all_good:
        print("🎉 VERIFICATION SUCCESSFUL! Everything is ready to use.")
    else:
        print("⚠ VERIFICATION COMPLETED WITH ISSUES")
        print("   Please address the issues above before running comparisons.")
    
    return 0 if all_good else 1

if __name__ == "__main__":
    exit_code = main()
    sys.exit(exit_code)
