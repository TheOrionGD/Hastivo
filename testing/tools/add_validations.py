import openpyxl
from openpyxl.worksheet.datavalidation import DataValidation

wb = openpyxl.load_workbook("Hastivo_Agile_Tracker.xlsx")

# 1. Sheet 16: Status dropdown validation
ws16 = wb["Test Execution Logs"]
dv_status = DataValidation(type="list", formula1='"PASSED,FAILED,BLOCKED,PENDING"')
ws16.add_data_validation(dv_status)
dv_status.add("I8:I50")

# 2. Sheet 17: Severity dropdown validation
ws17 = wb["Risk Assessment Register"]
dv_sev = DataValidation(type="list", formula1='"CRITICAL,HIGH,MEDIUM,LOW"')
ws17.add_data_validation(dv_sev)
dv_sev.add("I5:I50")

# 3. Sheet 20: Compliance dropdown validation
ws20 = wb["Release Readiness Checklist"]
dv_gate = DataValidation(type="list", formula1='"SATISFIED,UNSATISFIED,PENDING"')
ws20.add_data_validation(dv_gate)
dv_gate.add("G5:G50")

wb.save("Hastivo_Agile_Tracker.xlsx")
print("Data validation rules successfully added to Sheets 16, 17, and 20!")
