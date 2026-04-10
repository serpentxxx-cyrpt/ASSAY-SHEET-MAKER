import random

def main():
    # Internal ID
    job_id = "job_01"
    
    # Ask for the final name
    final_name = input("Enter the final name for the sheet: ").strip()

    print(f"\nProcessing {job_id} as: {final_name}")

    # Initial inputs
    cg1 = float(input("Enter CG1: "))
    cg2 = float(input("Enter CG2: "))
    cg3 = float(input("Enter CG3: "))
    cg4 = float(input("Enter CG4: "))

    # Verification for first 4
    while True:
        print(f"\n--- Review Initial Data ({job_id}) ---")
        print(f"Final Name: {final_name}")
        print(f"1. CG1: {cg1}")
        print(f"2. CG2: {cg2}")
        print(f"3. CG3: {cg3}")
        print(f"4. CG4: {cg4}")

        confirm = input("\nAre these first 4 correct? (y/n): ").strip().lower()
        if confirm == 'y': break
        choice = input("Which value is wrong? (Select 1-4): ").strip()
        if choice == '1': cg1 = float(input("Enter new CG1: "))
        elif choice == '2': cg2 = float(input("Enter new CG2: "))
        elif choice == '3': cg3 = float(input("Enter new CG3: "))
        elif choice == '4': cg4 = float(input("Enter new CG4: "))
        else: print("Invalid selection.")

    # Calculate DELTA
    delta = (cg1 + cg2) - (cg3 + cg4)
    print(f"\nCalculated DELTA: {delta}")

    # Collect 24 more CG values
    additional_cgs = []
    print(f"\n--- Collecting 24 additional CG values (CG5-CG28) ---")
    for i in range(5, 29):
        val = float(input(f"Enter CG{i}: "))
        additional_cgs.append(val)

    # Verification for additional 24
    while True:
        print(f"\n--- Review Additional CG Values ---")
        for i, val in enumerate(additional_cgs, start=5):
            print(f"CG{i}: {round(val, 2)}", end=" | " if (i - 4) % 4 != 0 else "\n")
        confirm = input("\nAre these 24 values correct? (y/n): ").strip().lower()
        if confirm == 'y': break
        try:
            wrong_cg = int(input("Which CG number is wrong? (5-28): ").strip())
            if 5 <= wrong_cg <= 28:
                additional_cgs[wrong_cg - 5] = float(input(f"Enter new value for CG{wrong_cg}: "))
        except ValueError: print("Invalid input.")

    # Weight of CU Added
    cu_weight_input = float(input("\nEnter WEIGHT OF CU ADDED (MG): "))
    cu_weight_1 = cu_weight_2 = cu_weight_input

    # Weight of Lead Added
    lead_weight_input = float(input("Enter WEIGHT OF LEAD ADDED (GM): "))
    lead_weights = [lead_weight_input] * 28

    # Fitness Report (PPT)
    print(f"\n--- Fitness Report (PPT) ---")
    fr1 = float(input("Enter Fitness Report for FR1: "))
    fitness_reports = [fr1] + [round(random.uniform(750.0, 751.0), 1) for _ in range(27)]

    while True:
        print(f"\n--- Review Fitness Reports (FR1-FR28) ---")
        for i, val in enumerate(fitness_reports, start=1):
            print(f"FR{i}: {val}", end=" | " if i % 4 != 0 else "\n")
        
        confirm = input("\nAre these reports correct? (y/n): ").strip().lower()
        if confirm == 'y': break
        try:
            wrong_fr = int(input("Which FR number to change? (1-28): ").strip())
            if 1 <= wrong_fr <= 28:
                fitness_reports[wrong_fr-1] = float(input(f"Enter new value for FR{wrong_fr}: "))
        except ValueError: print("Invalid input.")

    # Summary of Inputs
    all_cgs = [cg1, cg2, cg3, cg4] + additional_cgs # CG1 to CG28
    
    # Calculation: WEIGHT OF CORNET (M2) MG
    cornet_m2_weights = {}
    if delta > 1:
        print(f"\n--- Calculating WEIGHT OF CORNET (M2) MG (Delta > 1) ---")
        for i in range(3, 27):
            cg_val = all_cgs[i-1]
            fr_val = fitness_reports[i-1]
            m2_val = (cg_val - delta) * fr_val
            cornet_m2_weights[f"M2_{i}"] = m2_val
            print(f"Index {i}: ({cg_val} - {delta}) * {fr_val} = {round(m2_val, 4)}")
    elif delta < 1:
        print(f"\n--- Calculating WEIGHT OF CORNET (M2) MG (Delta < 1) ---")
        for i in range(3, 27): # From 3 to 26
            cg_val = all_cgs[i-1]
            base_fr = fitness_reports[i-1]
            
            # Alternative increase: Add 0.1 for even indices during calculation
            calc_fr = base_fr + 0.1 if i % 2 == 0 else base_fr
            
            m2_val = (cg_val + delta) * calc_fr
            cornet_m2_weights[f"M2_{i}"] = m2_val
            
            pattern_note = "(+0.1 Applied)" if calc_fr != base_fr else "(Base Value)"
            print(f"Index {i}: ({cg_val} + {delta}) * {calc_fr} = {round(m2_val, 4)} {pattern_note}")
    else:
        print(f"\nDelta is exactly 1. Calculation logic not specified for this case.")

    print(f"\nSummary for {final_name} ({job_id}):")
    print(f"Initial CGs: {cg1}, {cg2}, {cg3}, {cg4} | Delta: {delta}")
    print(f"CU Weight: {cu_weight_1} | Lead Weight: {lead_weight_input}")
    print(f"Total entries processed: 28")

if __name__ == "__main__":
    main()
