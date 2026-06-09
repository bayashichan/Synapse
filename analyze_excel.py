import pandas as pd
import sys

file_path = r"C:\Users\shoubara1\Downloads\国傷病名検索シート(1．4).xlsm.xlsx"
try:
    xl = pd.ExcelFile(file_path)
    print(f"Sheet names: {xl.sheet_names}\n")
    for sheet in xl.sheet_names:
        print(f"--- Sheet: {sheet} ---")
        df = pd.read_excel(file_path, sheet_name=sheet, nrows=5)
        print("Columns:", df.columns.tolist())
        print("Sample data:")
        print(df.to_string(index=False))
        print("\n")
except Exception as e:
    print(f"Error: {e}")
