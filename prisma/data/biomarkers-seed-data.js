const commonBiomarkers = [
  // ==================== HEMATOLOGY / COMPLETE BLOOD COUNT (CBC) ====================
  {
    canonical_name: "Hemoglobin",
    short_code: "HGB",
    aliases: ["hgb", "hb", "haemoglobin", "hemoglobin level"],
    category: "Hematology",
    unit: "g/dL",
    reference_range_min: 12.0,
    reference_range_max: 17.5,
    description: "Protein in red blood cells that carries oxygen"
  },
  {
    canonical_name: "Hematocrit",
    short_code: "HCT",
    aliases: ["hct", "packed cell volume", "pcv", "haematocrit"],
    category: "Hematology",
    unit: "%",
    reference_range_min: 36,
    reference_range_max: 50,
    description: "Percentage of blood volume occupied by red blood cells"
  },
  {
    canonical_name: "Red Blood Cell Count",
    short_code: "RBC",
    aliases: ["rbc", "erythrocyte count", "red cell count", "rbc count"],
    category: "Hematology",
    unit: "million/µL",
    reference_range_min: 4.0,
    reference_range_max: 5.5,
    description: "Number of red blood cells per volume of blood"
  },
  {
    canonical_name: "White Blood Cell Count",
    short_code: "WBC",
    aliases: ["wbc", "leucocyte count", "leukocyte count", "total leucocytes count", "total leukocytes count", "white cell count", "wbc count", "tlc"],
    category: "Hematology",
    unit: "×10³/µL",
    reference_range_min: 4.0,
    reference_range_max: 11.0,
    description: "Number of white blood cells per volume of blood"
  },
  {
    canonical_name: "Platelet Count",
    short_code: "PLT",
    aliases: ["plt", "platelets", "thrombocyte count", "platelet count"],
    category: "Hematology",
    unit: "×10³/µL",
    reference_range_min: 150,
    reference_range_max: 400,
    description: "Number of platelets per volume of blood"
  },
  {
    canonical_name: "Mean Corpuscular Volume",
    short_code: "MCV",
    aliases: ["mcv", "mean cell volume"],
    category: "Hematology",
    unit: "fL",
    reference_range_min: 80,
    reference_range_max: 100,
    description: "Average size of red blood cells"
  },
  {
    canonical_name: "Mean Corpuscular Hemoglobin",
    short_code: "MCH",
    aliases: ["mch", "mean cell hemoglobin"],
    category: "Hematology",
    unit: "pg",
    reference_range_min: 27,
    reference_range_max: 33,
    description: "Average amount of hemoglobin per red blood cell"
  },
  {
    canonical_name: "Mean Corpuscular Hemoglobin Concentration",
    short_code: "MCHC",
    aliases: ["mchc", "mean cell hemoglobin concentration"],
    category: "Hematology",
    unit: "g/dL",
    reference_range_min: 32,
    reference_range_max: 36,
    description: "Average concentration of hemoglobin in red blood cells"
  },
  {
    canonical_name: "Red Cell Distribution Width",
    short_code: "RDW",
    aliases: ["rdw", "rdw-cv", "rdw-sd", "red cell distribution width cv"],
    category: "Hematology",
    unit: "%",
    reference_range_min: 11.5,
    reference_range_max: 14.5,
    description: "Variation in red blood cell size"
  },
  {
    canonical_name: "Erythrocyte Sedimentation Rate",
    short_code: "ESR",
    aliases: ["esr", "sed rate", "sedimentation rate", "erythrocyte sedimentation rate (esr)"],
    category: "Hematology",
    unit: "mm/hr",
    reference_range_min: 0,
    reference_range_max: 20,
    description: "Rate at which red blood cells settle in a tube"
  },
  {
    canonical_name: "Reticulocyte Count",
    short_code: "RETIC",
    aliases: ["retic", "reticulocytes", "retic count", "reticulocyte percentage"],
    category: "Hematology",
    unit: "%",
    reference_range_min: 0.5,
    reference_range_max: 2.5,
    description: "Immature red blood cells"
  },

  // ==================== WHITE BLOOD CELL DIFFERENTIAL ====================
  {
    canonical_name: "Neutrophils",
    short_code: "NEUT",
    aliases: ["neut", "neutrophil count", "neutrophils absolute", "absolute neutrophil count", "anc", "segmented neutrophils", "segs"],
    category: "WBC Differential",
    unit: "%",
    reference_range_min: 40,
    reference_range_max: 70,
    description: "Type of white blood cell that fights bacterial infections"
  },
  {
    canonical_name: "Lymphocytes",
    short_code: "LYMPH",
    aliases: ["lymph", "lymphocyte count", "lymphocytes absolute", "absolute lymphocyte count"],
    category: "WBC Differential",
    unit: "%",
    reference_range_min: 20,
    reference_range_max: 40,
    description: "Type of white blood cell involved in immune response"
  },
  {
    canonical_name: "Monocytes",
    short_code: "MONO",
    aliases: ["mono", "monocyte count", "monocytes absolute", "absolute monocyte count"],
    category: "WBC Differential",
    unit: "%",
    reference_range_min: 2,
    reference_range_max: 8,
    description: "Type of white blood cell that helps fight infection"
  },
  {
    canonical_name: "Eosinophils",
    short_code: "EOS",
    aliases: ["eos", "eosinophil count", "eosinophils absolute", "absolute eosinophil count", "aec"],
    category: "WBC Differential",
    unit: "%",
    reference_range_min: 1,
    reference_range_max: 4,
    description: "Type of white blood cell involved in allergic reactions"
  },
  {
    canonical_name: "Basophils",
    short_code: "BASO",
    aliases: ["baso", "basophil count", "basophils absolute", "absolute basophil count"],
    category: "WBC Differential",
    unit: "%",
    reference_range_min: 0,
    reference_range_max: 1,
    description: "Type of white blood cell involved in inflammatory reactions"
  },

  // ==================== LIPID PANEL ====================
  {
    canonical_name: "Total Cholesterol",
    short_code: "TC",
    aliases: ["tc", "cholesterol", "total chol", "chol", "cholesterol total", "serum cholesterol"],
    category: "Lipids",
    unit: "mg/dL",
    reference_range_min: 0,
    reference_range_max: 200,
    description: "Total amount of cholesterol in the blood"
  },
  {
    canonical_name: "Low-Density Lipoprotein Cholesterol",
    short_code: "LDL",
    aliases: ["ldl", "ldl-c", "ldl cholesterol", "bad cholesterol", "ldl-cholesterol", "low density lipoprotein"],
    category: "Lipids",
    unit: "mg/dL",
    reference_range_min: 0,
    reference_range_max: 100,
    description: "Bad cholesterol that can build up in arteries"
  },
  {
    canonical_name: "High-Density Lipoprotein Cholesterol",
    short_code: "HDL",
    aliases: ["hdl", "hdl-c", "hdl cholesterol", "good cholesterol", "hdl-cholesterol", "high density lipoprotein"],
    category: "Lipids",
    unit: "mg/dL",
    reference_range_min: 40,
    reference_range_max: 100,
    description: "Good cholesterol that helps remove other forms of cholesterol"
  },
  {
    canonical_name: "Triglycerides",
    short_code: "TG",
    aliases: ["tg", "trigs", "triglyceride", "serum triglycerides"],
    category: "Lipids",
    unit: "mg/dL",
    reference_range_min: 0,
    reference_range_max: 150,
    description: "Type of fat found in the blood"
  },
  {
    canonical_name: "Very Low-Density Lipoprotein Cholesterol",
    short_code: "VLDL",
    aliases: ["vldl", "vldl-c", "vldl cholesterol", "very low density lipoprotein"],
    category: "Lipids",
    unit: "mg/dL",
    reference_range_min: 5,
    reference_range_max: 40,
    description: "Type of lipoprotein that carries triglycerides"
  },
  {
    canonical_name: "Non-HDL Cholesterol",
    short_code: "NON-HDL",
    aliases: ["non-hdl", "non hdl cholesterol", "non-hdl-c"],
    category: "Lipids",
    unit: "mg/dL",
    reference_range_min: 0,
    reference_range_max: 130,
    description: "Total cholesterol minus HDL cholesterol"
  },
  {
    canonical_name: "TC/HDL Ratio",
    short_code: "TC/HDL",
    aliases: ["cholesterol ratio", "tc hdl ratio", "cholesterol hdl ratio", "total cholesterol/hdl ratio"],
    category: "Lipids",
    unit: "ratio",
    reference_range_min: 0,
    reference_range_max: 5,
    description: "Ratio of total cholesterol to HDL cholesterol"
  },
  {
    canonical_name: "LDL/HDL Ratio",
    short_code: "LDL/HDL",
    aliases: ["ldl hdl ratio"],
    category: "Lipids",
    unit: "ratio",
    reference_range_min: 0,
    reference_range_max: 3.5,
    description: "Ratio of LDL to HDL cholesterol"
  },
  {
    canonical_name: "Apolipoprotein A1",
    short_code: "APO-A1",
    aliases: ["apo a1", "apoa1", "apolipoprotein a-1", "apo a-1"],
    category: "Lipids",
    unit: "mg/dL",
    reference_range_min: 120,
    reference_range_max: 180,
    description: "Main protein component of HDL cholesterol"
  },
  {
    canonical_name: "Apolipoprotein B",
    short_code: "APO-B",
    aliases: ["apo b", "apob", "apolipoprotein b-100", "apo b-100"],
    category: "Lipids",
    unit: "mg/dL",
    reference_range_min: 0,
    reference_range_max: 100,
    description: "Main protein component of LDL cholesterol"
  },
  {
    canonical_name: "Lipoprotein(a)",
    short_code: "LP(A)",
    aliases: ["lp(a)", "lpa", "lipoprotein a", "lp a"],
    category: "Lipids",
    unit: "nmol/L",
    reference_range_min: 0,
    reference_range_max: 75,
    description: "Type of LDL cholesterol linked to cardiovascular risk"
  },

  // ==================== METABOLIC / DIABETES ====================
  {
    canonical_name: "Fasting Blood Glucose",
    short_code: "FBG",
    aliases: ["fbg", "fasting glucose", "fbs", "fasting blood sugar", "glucose fasting", "fasting plasma glucose", "fpg", "blood sugar fasting"],
    category: "Metabolic",
    unit: "mg/dL",
    reference_range_min: 70,
    reference_range_max: 100,
    description: "Blood sugar level after fasting"
  },
  {
    canonical_name: "Random Blood Glucose",
    short_code: "RBG",
    aliases: ["rbg", "random glucose", "rbs", "random blood sugar", "glucose random", "blood sugar random"],
    category: "Metabolic",
    unit: "mg/dL",
    reference_range_min: 70,
    reference_range_max: 140,
    description: "Blood sugar level at any time of day"
  },
  {
    canonical_name: "Hemoglobin A1c",
    short_code: "HBA1C",
    aliases: ["hba1c", "a1c", "glycated hemoglobin", "glycosylated hemoglobin", "hb a1c", "hemoglobin a1c", "glycohemoglobin"],
    category: "Metabolic",
    unit: "%",
    reference_range_min: 4.0,
    reference_range_max: 5.6,
    description: "Average blood sugar over past 2-3 months"
  },
  {
    canonical_name: "Fasting Insulin",
    short_code: "INS",
    aliases: ["insulin", "fasting insulin", "serum insulin", "insulin fasting"],
    category: "Metabolic",
    unit: "µIU/mL",
    reference_range_min: 2.6,
    reference_range_max: 24.9,
    description: "Hormone that regulates blood sugar"
  },
  {
    canonical_name: "HOMA-IR",
    short_code: "HOMA-IR",
    aliases: ["homa ir", "homa", "homeostatic model assessment", "insulin resistance index"],
    category: "Metabolic",
    unit: "index",
    reference_range_min: 0,
    reference_range_max: 2.5,
    description: "Measure of insulin resistance"
  },
  {
    canonical_name: "C-Peptide",
    short_code: "C-PEP",
    aliases: ["c peptide", "c-peptide", "cpeptide", "connecting peptide"],
    category: "Metabolic",
    unit: "ng/mL",
    reference_range_min: 0.8,
    reference_range_max: 3.1,
    description: "Marker of insulin production"
  },

  // ==================== LIVER FUNCTION ====================
  {
    canonical_name: "Alanine Aminotransferase",
    short_code: "ALT",
    aliases: ["alt", "sgpt", "alanine transaminase", "serum glutamic pyruvic transaminase", "alt/sgpt"],
    category: "Liver",
    unit: "U/L",
    reference_range_min: 7,
    reference_range_max: 56,
    description: "Enzyme found primarily in the liver"
  },
  {
    canonical_name: "Aspartate Aminotransferase",
    short_code: "AST",
    aliases: ["ast", "sgot", "aspartate transaminase", "serum glutamic oxaloacetic transaminase", "ast/sgot"],
    category: "Liver",
    unit: "U/L",
    reference_range_min: 10,
    reference_range_max: 40,
    description: "Enzyme found in liver and other tissues"
  },
  {
    canonical_name: "Alkaline Phosphatase",
    short_code: "ALP",
    aliases: ["alp", "alk phos", "alkaline phosphatase", "alkp"],
    category: "Liver",
    unit: "U/L",
    reference_range_min: 44,
    reference_range_max: 147,
    description: "Enzyme found in liver, bones, and other tissues"
  },
  {
    canonical_name: "Gamma-Glutamyl Transferase",
    short_code: "GGT",
    aliases: ["ggt", "gamma gt", "ggtp", "gamma-glutamyl transpeptidase"],
    category: "Liver",
    unit: "U/L",
    reference_range_min: 9,
    reference_range_max: 48,
    description: "Enzyme found primarily in the liver"
  },
  {
    canonical_name: "Total Bilirubin",
    short_code: "TBIL",
    aliases: ["tbil", "bilirubin total", "total bili", "bilirubin", "serum bilirubin"],
    category: "Liver",
    unit: "mg/dL",
    reference_range_min: 0.1,
    reference_range_max: 1.2,
    description: "Waste product from red blood cell breakdown"
  },
  {
    canonical_name: "Direct Bilirubin",
    short_code: "DBIL",
    aliases: ["dbil", "bilirubin direct", "direct bili", "conjugated bilirubin"],
    category: "Liver",
    unit: "mg/dL",
    reference_range_min: 0,
    reference_range_max: 0.3,
    description: "Bilirubin processed by the liver"
  },
  {
    canonical_name: "Indirect Bilirubin",
    short_code: "IBIL",
    aliases: ["ibil", "bilirubin indirect", "indirect bili", "unconjugated bilirubin"],
    category: "Liver",
    unit: "mg/dL",
    reference_range_min: 0.1,
    reference_range_max: 0.8,
    description: "Bilirubin not yet processed by the liver"
  },
  {
    canonical_name: "Total Protein",
    short_code: "TP",
    aliases: ["tp", "total protein", "serum protein", "protein total"],
    category: "Liver",
    unit: "g/dL",
    reference_range_min: 6.0,
    reference_range_max: 8.3,
    description: "Total amount of protein in the blood"
  },
  {
    canonical_name: "Albumin",
    short_code: "ALB",
    aliases: ["alb", "albumin", "serum albumin"],
    category: "Liver",
    unit: "g/dL",
    reference_range_min: 3.4,
    reference_range_max: 5.4,
    description: "Main protein made by the liver"
  },
  {
    canonical_name: "Globulin",
    short_code: "GLOB",
    aliases: ["glob", "globulin", "serum globulin", "total globulin"],
    category: "Liver",
    unit: "g/dL",
    reference_range_min: 2.0,
    reference_range_max: 3.5,
    description: "Group of proteins in the blood"
  },
  {
    canonical_name: "Albumin/Globulin Ratio",
    short_code: "A/G",
    aliases: ["a/g ratio", "ag ratio", "albumin globulin ratio"],
    category: "Liver",
    unit: "ratio",
    reference_range_min: 1.0,
    reference_range_max: 2.5,
    description: "Ratio of albumin to globulin"
  },

  // ==================== KIDNEY FUNCTION ====================
  {
    canonical_name: "Blood Urea Nitrogen",
    short_code: "BUN",
    aliases: ["bun", "urea nitrogen", "urea", "blood urea", "serum urea"],
    category: "Kidney",
    unit: "mg/dL",
    reference_range_min: 7,
    reference_range_max: 20,
    description: "Waste product filtered by the kidneys"
  },
  {
    canonical_name: "Creatinine",
    short_code: "CREAT",
    aliases: ["creat", "creatinine", "serum creatinine", "cr"],
    category: "Kidney",
    unit: "mg/dL",
    reference_range_min: 0.6,
    reference_range_max: 1.2,
    description: "Waste product from muscle metabolism"
  },
  {
    canonical_name: "Estimated Glomerular Filtration Rate",
    short_code: "EGFR",
    aliases: ["egfr", "gfr", "glomerular filtration rate", "estimated gfr"],
    category: "Kidney",
    unit: "mL/min/1.73m²",
    reference_range_min: 90,
    reference_range_max: 120,
    description: "Measure of kidney function"
  },
  {
    canonical_name: "BUN/Creatinine Ratio",
    short_code: "BUN/CR",
    aliases: ["bun creatinine ratio", "bun/creat ratio", "bun cr ratio"],
    category: "Kidney",
    unit: "ratio",
    reference_range_min: 10,
    reference_range_max: 20,
    description: "Ratio used to evaluate kidney function"
  },
  {
    canonical_name: "Uric Acid",
    short_code: "UA",
    aliases: ["ua", "uric acid", "serum uric acid", "urate"],
    category: "Kidney",
    unit: "mg/dL",
    reference_range_min: 2.4,
    reference_range_max: 7.0,
    description: "Waste product from purine metabolism"
  },
  {
    canonical_name: "Cystatin C",
    short_code: "CYSC",
    aliases: ["cystatin c", "cys c", "cysc"],
    category: "Kidney",
    unit: "mg/L",
    reference_range_min: 0.53,
    reference_range_max: 0.95,
    description: "Protein used to estimate kidney function"
  },
  {
    canonical_name: "Microalbumin",
    short_code: "MALB",
    aliases: ["microalbumin", "urine microalbumin", "malb", "microalbumin urine"],
    category: "Kidney",
    unit: "mg/L",
    reference_range_min: 0,
    reference_range_max: 30,
    description: "Small amount of albumin in urine"
  },
  {
    canonical_name: "Albumin/Creatinine Ratio",
    short_code: "ACR",
    aliases: ["acr", "urine acr", "albumin creatinine ratio", "uacr"],
    category: "Kidney",
    unit: "mg/g",
    reference_range_min: 0,
    reference_range_max: 30,
    description: "Ratio used to detect early kidney damage"
  },

  // ==================== ELECTROLYTES ====================
  {
    canonical_name: "Sodium",
    short_code: "NA",
    aliases: ["na", "sodium", "serum sodium", "na+"],
    category: "Electrolytes",
    unit: "mEq/L",
    reference_range_min: 136,
    reference_range_max: 145,
    description: "Electrolyte that regulates fluid balance"
  },
  {
    canonical_name: "Potassium",
    short_code: "K",
    aliases: ["k", "potassium", "serum potassium", "k+"],
    category: "Electrolytes",
    unit: "mEq/L",
    reference_range_min: 3.5,
    reference_range_max: 5.0,
    description: "Electrolyte important for heart and muscle function"
  },
  {
    canonical_name: "Chloride",
    short_code: "CL",
    aliases: ["cl", "chloride", "serum chloride", "cl-"],
    category: "Electrolytes",
    unit: "mEq/L",
    reference_range_min: 98,
    reference_range_max: 106,
    description: "Electrolyte that helps maintain fluid balance"
  },
  {
    canonical_name: "Carbon Dioxide",
    short_code: "CO2",
    aliases: ["co2", "bicarbonate", "hco3", "total co2", "tco2", "serum bicarbonate"],
    category: "Electrolytes",
    unit: "mEq/L",
    reference_range_min: 23,
    reference_range_max: 29,
    description: "Measure of blood acid-base balance"
  },
  {
    canonical_name: "Anion Gap",
    short_code: "AG",
    aliases: ["anion gap", "ag"],
    category: "Electrolytes",
    unit: "mEq/L",
    reference_range_min: 8,
    reference_range_max: 12,
    description: "Difference between positive and negative ions"
  },
  {
    canonical_name: "Calcium",
    short_code: "CA",
    aliases: ["ca", "calcium", "serum calcium", "total calcium", "ca++"],
    category: "Electrolytes",
    unit: "mg/dL",
    reference_range_min: 8.5,
    reference_range_max: 10.5,
    description: "Mineral important for bones and muscle function"
  },
  {
    canonical_name: "Ionized Calcium",
    short_code: "ICA",
    aliases: ["ica", "ionized calcium", "free calcium", "ca ionized"],
    category: "Electrolytes",
    unit: "mg/dL",
    reference_range_min: 4.5,
    reference_range_max: 5.6,
    description: "Free calcium available for body functions"
  },
  {
    canonical_name: "Magnesium",
    short_code: "MG",
    aliases: ["mg", "magnesium", "serum magnesium", "mg++"],
    category: "Electrolytes",
    unit: "mg/dL",
    reference_range_min: 1.7,
    reference_range_max: 2.2,
    description: "Mineral important for muscle and nerve function"
  },
  {
    canonical_name: "Phosphorus",
    short_code: "PHOS",
    aliases: ["phos", "phosphorus", "phosphate", "serum phosphorus", "inorganic phosphorus"],
    category: "Electrolytes",
    unit: "mg/dL",
    reference_range_min: 2.5,
    reference_range_max: 4.5,
    description: "Mineral important for bones and energy"
  },

  // ==================== THYROID ====================
  {
    canonical_name: "Thyroid Stimulating Hormone",
    short_code: "TSH",
    aliases: ["tsh", "thyroid stimulating hormone", "thyrotropin", "tsh ultrasensitive", "tsh 3rd generation"],
    category: "Thyroid",
    unit: "mIU/L",
    reference_range_min: 0.4,
    reference_range_max: 4.0,
    description: "Hormone that regulates thyroid function"
  },
  {
    canonical_name: "Free Thyroxine",
    short_code: "FT4",
    aliases: ["ft4", "free t4", "thyroxine free", "free thyroxine"],
    category: "Thyroid",
    unit: "ng/dL",
    reference_range_min: 0.8,
    reference_range_max: 1.8,
    description: "Active form of thyroid hormone T4"
  },
  {
    canonical_name: "Total Thyroxine",
    short_code: "T4",
    aliases: ["t4", "thyroxine", "total t4", "serum t4"],
    category: "Thyroid",
    unit: "µg/dL",
    reference_range_min: 4.5,
    reference_range_max: 12.0,
    description: "Total thyroid hormone T4"
  },
  {
    canonical_name: "Free Triiodothyronine",
    short_code: "FT3",
    aliases: ["ft3", "free t3", "triiodothyronine free", "free triiodothyronine"],
    category: "Thyroid",
    unit: "pg/mL",
    reference_range_min: 2.3,
    reference_range_max: 4.2,
    description: "Active form of thyroid hormone T3"
  },
  {
    canonical_name: "Total Triiodothyronine",
    short_code: "T3",
    aliases: ["t3", "triiodothyronine", "total t3", "serum t3"],
    category: "Thyroid",
    unit: "ng/dL",
    reference_range_min: 80,
    reference_range_max: 200,
    description: "Total thyroid hormone T3"
  },
  {
    canonical_name: "Reverse T3",
    short_code: "RT3",
    aliases: ["rt3", "reverse t3", "reverse triiodothyronine"],
    category: "Thyroid",
    unit: "ng/dL",
    reference_range_min: 10,
    reference_range_max: 24,
    description: "Inactive form of T3"
  },
  {
    canonical_name: "Thyroid Peroxidase Antibody",
    short_code: "TPO-AB",
    aliases: ["tpo", "tpo antibody", "anti-tpo", "tpo ab", "thyroid peroxidase antibodies", "tpoab"],
    category: "Thyroid",
    unit: "IU/mL",
    reference_range_min: 0,
    reference_range_max: 35,
    description: "Antibody that may indicate autoimmune thyroid disease"
  },
  {
    canonical_name: "Thyroglobulin Antibody",
    short_code: "TG-AB",
    aliases: ["tg ab", "thyroglobulin antibody", "anti-thyroglobulin", "tgab", "atg"],
    category: "Thyroid",
    unit: "IU/mL",
    reference_range_min: 0,
    reference_range_max: 40,
    description: "Antibody against thyroglobulin protein"
  },

  // ==================== VITAMINS & MINERALS ====================
  {
    canonical_name: "Vitamin D, 25-Hydroxy",
    short_code: "VIT-D",
    aliases: ["vitamin d", "vit d", "25-oh vitamin d", "25-hydroxy vitamin d", "25 oh d", "calcidiol", "vitamin d 25 hydroxy", "25(oh)d"],
    category: "Vitamins",
    unit: "ng/mL",
    reference_range_min: 30,
    reference_range_max: 100,
    description: "Storage form of vitamin D"
  },
  {
    canonical_name: "Vitamin B12",
    short_code: "B12",
    aliases: ["b12", "vitamin b12", "cobalamin", "vit b12", "cyanocobalamin"],
    category: "Vitamins",
    unit: "pg/mL",
    reference_range_min: 200,
    reference_range_max: 900,
    description: "Vitamin important for nerve function and red blood cells"
  },
  {
    canonical_name: "Folate",
    short_code: "FOLATE",
    aliases: ["folate", "folic acid", "vitamin b9", "serum folate"],
    category: "Vitamins",
    unit: "ng/mL",
    reference_range_min: 3.0,
    reference_range_max: 20.0,
    description: "B vitamin important for cell growth"
  },
  {
    canonical_name: "Vitamin A",
    short_code: "VIT-A",
    aliases: ["vitamin a", "vit a", "retinol"],
    category: "Vitamins",
    unit: "µg/dL",
    reference_range_min: 30,
    reference_range_max: 80,
    description: "Vitamin important for vision and immune function"
  },
  {
    canonical_name: "Vitamin E",
    short_code: "VIT-E",
    aliases: ["vitamin e", "vit e", "alpha tocopherol", "tocopherol"],
    category: "Vitamins",
    unit: "mg/L",
    reference_range_min: 5.5,
    reference_range_max: 17.0,
    description: "Antioxidant vitamin"
  },
  {
    canonical_name: "Vitamin K",
    short_code: "VIT-K",
    aliases: ["vitamin k", "vit k", "phylloquinone"],
    category: "Vitamins",
    unit: "ng/mL",
    reference_range_min: 0.1,
    reference_range_max: 2.2,
    description: "Vitamin important for blood clotting"
  },
  {
    canonical_name: "Iron",
    short_code: "FE",
    aliases: ["fe", "iron", "serum iron"],
    category: "Minerals",
    unit: "µg/dL",
    reference_range_min: 60,
    reference_range_max: 170,
    description: "Mineral essential for oxygen transport"
  },
  {
    canonical_name: "Ferritin",
    short_code: "FERR",
    aliases: ["ferritin", "ferr", "serum ferritin"],
    category: "Minerals",
    unit: "ng/mL",
    reference_range_min: 12,
    reference_range_max: 300,
    description: "Protein that stores iron"
  },
  {
    canonical_name: "Total Iron Binding Capacity",
    short_code: "TIBC",
    aliases: ["tibc", "total iron binding capacity", "iron binding capacity"],
    category: "Minerals",
    unit: "µg/dL",
    reference_range_min: 250,
    reference_range_max: 400,
    description: "Measure of blood's ability to transport iron"
  },
  {
    canonical_name: "Transferrin Saturation",
    short_code: "TSAT",
    aliases: ["tsat", "transferrin saturation", "iron saturation", "transferrin sat"],
    category: "Minerals",
    unit: "%",
    reference_range_min: 20,
    reference_range_max: 50,
    description: "Percentage of transferrin carrying iron"
  },
  {
    canonical_name: "Zinc",
    short_code: "ZN",
    aliases: ["zn", "zinc", "serum zinc"],
    category: "Minerals",
    unit: "µg/dL",
    reference_range_min: 60,
    reference_range_max: 120,
    description: "Mineral important for immune function"
  },
  {
    canonical_name: "Copper",
    short_code: "CU",
    aliases: ["cu", "copper", "serum copper"],
    category: "Minerals",
    unit: "µg/dL",
    reference_range_min: 70,
    reference_range_max: 140,
    description: "Mineral important for various body functions"
  },
  {
    canonical_name: "Selenium",
    short_code: "SE",
    aliases: ["se", "selenium", "serum selenium"],
    category: "Minerals",
    unit: "µg/L",
    reference_range_min: 70,
    reference_range_max: 150,
    description: "Mineral with antioxidant properties"
  },

  // ==================== INFLAMMATION MARKERS ====================
  {
    canonical_name: "C-Reactive Protein",
    short_code: "CRP",
    aliases: ["crp", "c-reactive protein", "c reactive protein"],
    category: "Inflammation",
    unit: "mg/L",
    reference_range_min: 0,
    reference_range_max: 10,
    description: "Marker of inflammation in the body"
  },
  {
    canonical_name: "High-Sensitivity C-Reactive Protein",
    short_code: "HS-CRP",
    aliases: ["hs-crp", "hscrp", "high sensitivity crp", "cardiac crp", "hs crp"],
    category: "Inflammation",
    unit: "mg/L",
    reference_range_min: 0,
    reference_range_max: 3.0,
    description: "Sensitive marker of inflammation and cardiovascular risk"
  },
  {
    canonical_name: "Homocysteine",
    short_code: "HCY",
    aliases: ["hcy", "homocysteine", "serum homocysteine"],
    category: "Inflammation",
    unit: "µmol/L",
    reference_range_min: 5,
    reference_range_max: 15,
    description: "Amino acid linked to cardiovascular risk"
  },
  {
    canonical_name: "Fibrinogen",
    short_code: "FIB",
    aliases: ["fibrinogen", "fib", "factor i"],
    category: "Inflammation",
    unit: "mg/dL",
    reference_range_min: 200,
    reference_range_max: 400,
    description: "Protein involved in blood clotting"
  },
  {
    canonical_name: "Interleukin-6",
    short_code: "IL-6",
    aliases: ["il-6", "il6", "interleukin 6"],
    category: "Inflammation",
    unit: "pg/mL",
    reference_range_min: 0,
    reference_range_max: 7,
    description: "Inflammatory cytokine"
  },
  {
    canonical_name: "Tumor Necrosis Factor Alpha",
    short_code: "TNF-A",
    aliases: ["tnf-alpha", "tnf alpha", "tnf-a", "tnfa"],
    category: "Inflammation",
    unit: "pg/mL",
    reference_range_min: 0,
    reference_range_max: 8.1,
    description: "Inflammatory cytokine"
  },

  // ==================== HORMONES - MALE ====================
  {
    canonical_name: "Total Testosterone",
    short_code: "TT",
    aliases: ["testosterone", "total testosterone", "serum testosterone", "testosterone total"],
    category: "Hormones",
    unit: "ng/dL",
    reference_range_min: 300,
    reference_range_max: 1000,
    description: "Primary male sex hormone"
  },
  {
    canonical_name: "Free Testosterone",
    short_code: "FT",
    aliases: ["free testosterone", "testosterone free", "ft"],
    category: "Hormones",
    unit: "pg/mL",
    reference_range_min: 5,
    reference_range_max: 25,
    description: "Testosterone not bound to proteins"
  },
  {
    canonical_name: "Sex Hormone Binding Globulin",
    short_code: "SHBG",
    aliases: ["shbg", "sex hormone binding globulin"],
    category: "Hormones",
    unit: "nmol/L",
    reference_range_min: 10,
    reference_range_max: 57,
    description: "Protein that binds sex hormones"
  },
  {
    canonical_name: "Dihydrotestosterone",
    short_code: "DHT",
    aliases: ["dht", "dihydrotestosterone"],
    category: "Hormones",
    unit: "ng/dL",
    reference_range_min: 30,
    reference_range_max: 85,
    description: "Potent form of testosterone"
  },
  {
    canonical_name: "Estradiol",
    short_code: "E2",
    aliases: ["e2", "estradiol", "oestradiol", "estrogen"],
    category: "Hormones",
    unit: "pg/mL",
    reference_range_min: 10,
    reference_range_max: 40,
    description: "Primary female sex hormone (also present in males)"
  },
  {
    canonical_name: "Prolactin",
    short_code: "PRL",
    aliases: ["prl", "prolactin", "serum prolactin"],
    category: "Hormones",
    unit: "ng/mL",
    reference_range_min: 2,
    reference_range_max: 18,
    description: "Hormone involved in lactation"
  },
  {
    canonical_name: "Luteinizing Hormone",
    short_code: "LH",
    aliases: ["lh", "luteinizing hormone", "lutropin"],
    category: "Hormones",
    unit: "mIU/mL",
    reference_range_min: 1.5,
    reference_range_max: 9.3,
    description: "Hormone that stimulates sex hormone production"
  },
  {
    canonical_name: "Follicle Stimulating Hormone",
    short_code: "FSH",
    aliases: ["fsh", "follicle stimulating hormone", "follitropin"],
    category: "Hormones",
    unit: "mIU/mL",
    reference_range_min: 1.5,
    reference_range_max: 12.4,
    description: "Hormone involved in reproduction"
  },
  {
    canonical_name: "Dehydroepiandrosterone Sulfate",
    short_code: "DHEA-S",
    aliases: ["dhea-s", "dheas", "dhea sulfate", "dehydroepiandrosterone sulfate"],
    category: "Hormones",
    unit: "µg/dL",
    reference_range_min: 80,
    reference_range_max: 560,
    description: "Hormone precursor produced by adrenal glands"
  },
  {
    canonical_name: "Pregnenolone",
    short_code: "PREG",
    aliases: ["pregnenolone", "preg"],
    category: "Hormones",
    unit: "ng/dL",
    reference_range_min: 10,
    reference_range_max: 200,
    description: "Precursor to many hormones"
  },
  {
    canonical_name: "Progesterone",
    short_code: "PROG",
    aliases: ["progesterone", "prog", "p4"],
    category: "Hormones",
    unit: "ng/mL",
    reference_range_min: 0.2,
    reference_range_max: 1.4,
    description: "Hormone involved in reproduction"
  },

  // ==================== ADRENAL / STRESS HORMONES ====================
  {
    canonical_name: "Cortisol",
    short_code: "CORT",
    aliases: ["cortisol", "cort", "serum cortisol", "cortisol am", "morning cortisol"],
    category: "Adrenal",
    unit: "µg/dL",
    reference_range_min: 6,
    reference_range_max: 23,
    description: "Stress hormone produced by adrenal glands"
  },
  {
    canonical_name: "ACTH",
    short_code: "ACTH",
    aliases: ["acth", "adrenocorticotropic hormone", "corticotropin"],
    category: "Adrenal",
    unit: "pg/mL",
    reference_range_min: 7.2,
    reference_range_max: 63,
    description: "Hormone that stimulates cortisol production"
  },
  {
    canonical_name: "Aldosterone",
    short_code: "ALDO",
    aliases: ["aldosterone", "aldo", "serum aldosterone"],
    category: "Adrenal",
    unit: "ng/dL",
    reference_range_min: 3,
    reference_range_max: 16,
    description: "Hormone that regulates sodium and potassium"
  },
  {
    canonical_name: "Renin",
    short_code: "RENIN",
    aliases: ["renin", "plasma renin activity", "pra"],
    category: "Adrenal",
    unit: "ng/mL/hr",
    reference_range_min: 0.5,
    reference_range_max: 4.0,
    description: "Enzyme involved in blood pressure regulation"
  },

  // ==================== CARDIAC MARKERS ====================
  {
    canonical_name: "Troponin I",
    short_code: "TNNI",
    aliases: ["troponin i", "tnni", "cardiac troponin i", "ctni"],
    category: "Cardiac",
    unit: "ng/mL",
    reference_range_min: 0,
    reference_range_max: 0.04,
    description: "Marker of heart muscle damage"
  },
  {
    canonical_name: "Troponin T",
    short_code: "TNNT",
    aliases: ["troponin t", "tnnt", "cardiac troponin t", "ctnt"],
    category: "Cardiac",
    unit: "ng/mL",
    reference_range_min: 0,
    reference_range_max: 0.01,
    description: "Marker of heart muscle damage"
  },
  {
    canonical_name: "B-Type Natriuretic Peptide",
    short_code: "BNP",
    aliases: ["bnp", "b-type natriuretic peptide", "brain natriuretic peptide"],
    category: "Cardiac",
    unit: "pg/mL",
    reference_range_min: 0,
    reference_range_max: 100,
    description: "Marker of heart failure"
  },
  {
    canonical_name: "NT-proBNP",
    short_code: "NT-PROBNP",
    aliases: ["nt-probnp", "ntprobnp", "n-terminal pro-bnp"],
    category: "Cardiac",
    unit: "pg/mL",
    reference_range_min: 0,
    reference_range_max: 125,
    description: "Marker of heart failure"
  },
  {
    canonical_name: "Creatine Kinase",
    short_code: "CK",
    aliases: ["ck", "creatine kinase", "cpk", "creatine phosphokinase"],
    category: "Cardiac",
    unit: "U/L",
    reference_range_min: 30,
    reference_range_max: 200,
    description: "Enzyme found in heart and muscle tissue"
  },
  {
    canonical_name: "Creatine Kinase-MB",
    short_code: "CK-MB",
    aliases: ["ck-mb", "ckmb", "creatine kinase mb"],
    category: "Cardiac",
    unit: "ng/mL",
    reference_range_min: 0,
    reference_range_max: 5,
    description: "Heart-specific form of creatine kinase"
  },
  {
    canonical_name: "Lactate Dehydrogenase",
    short_code: "LDH",
    aliases: ["ldh", "lactate dehydrogenase", "lactic dehydrogenase"],
    category: "Cardiac",
    unit: "U/L",
    reference_range_min: 120,
    reference_range_max: 246,
    description: "Enzyme found in many tissues"
  },

  // ==================== COAGULATION ====================
  {
    canonical_name: "Prothrombin Time",
    short_code: "PT",
    aliases: ["pt", "prothrombin time", "pro time"],
    category: "Coagulation",
    unit: "seconds",
    reference_range_min: 11,
    reference_range_max: 13.5,
    description: "Measure of blood clotting time"
  },
  {
    canonical_name: "International Normalized Ratio",
    short_code: "INR",
    aliases: ["inr", "international normalized ratio", "pt/inr"],
    category: "Coagulation",
    unit: "ratio",
    reference_range_min: 0.8,
    reference_range_max: 1.2,
    description: "Standardized measure of clotting time"
  },
  {
    canonical_name: "Partial Thromboplastin Time",
    short_code: "PTT",
    aliases: ["ptt", "aptt", "activated partial thromboplastin time", "partial thromboplastin time"],
    category: "Coagulation",
    unit: "seconds",
    reference_range_min: 25,
    reference_range_max: 35,
    description: "Measure of clotting pathway"
  },
  {
    canonical_name: "D-Dimer",
    short_code: "D-DIMER",
    aliases: ["d-dimer", "ddimer", "d dimer"],
    category: "Coagulation",
    unit: "µg/mL",
    reference_range_min: 0,
    reference_range_max: 0.5,
    description: "Marker of blood clot breakdown"
  },

  // ==================== TUMOR MARKERS ====================
  {
    canonical_name: "Prostate Specific Antigen",
    short_code: "PSA",
    aliases: ["psa", "prostate specific antigen", "total psa"],
    category: "Tumor Markers",
    unit: "ng/mL",
    reference_range_min: 0,
    reference_range_max: 4.0,
    description: "Marker for prostate health"
  },
  {
    canonical_name: "Free PSA",
    short_code: "FPSA",
    aliases: ["free psa", "fpsa", "psa free"],
    category: "Tumor Markers",
    unit: "ng/mL",
    reference_range_min: 0,
    reference_range_max: 2.0,
    description: "Unbound form of PSA"
  },
  {
    canonical_name: "Carcinoembryonic Antigen",
    short_code: "CEA",
    aliases: ["cea", "carcinoembryonic antigen"],
    category: "Tumor Markers",
    unit: "ng/mL",
    reference_range_min: 0,
    reference_range_max: 5.0,
    description: "Marker for certain cancers"
  },
  {
    canonical_name: "Alpha-Fetoprotein",
    short_code: "AFP",
    aliases: ["afp", "alpha-fetoprotein", "alpha fetoprotein"],
    category: "Tumor Markers",
    unit: "ng/mL",
    reference_range_min: 0,
    reference_range_max: 10,
    description: "Marker for liver cancer and certain conditions"
  },
  {
    canonical_name: "CA-125",
    short_code: "CA125",
    aliases: ["ca-125", "ca125", "cancer antigen 125"],
    category: "Tumor Markers",
    unit: "U/mL",
    reference_range_min: 0,
    reference_range_max: 35,
    description: "Marker for ovarian cancer"
  },
  {
    canonical_name: "CA 19-9",
    short_code: "CA19-9",
    aliases: ["ca 19-9", "ca19-9", "ca199", "cancer antigen 19-9"],
    category: "Tumor Markers",
    unit: "U/mL",
    reference_range_min: 0,
    reference_range_max: 37,
    description: "Marker for pancreatic cancer"
  },

  // ==================== AUTOIMMUNE ====================
  {
    canonical_name: "Antinuclear Antibody",
    short_code: "ANA",
    aliases: ["ana", "antinuclear antibody", "antinuclear antibodies"],
    category: "Autoimmune",
    unit: "titer",
    reference_range_min: null,
    reference_range_max: null,
    description: "Screening test for autoimmune diseases"
  },
  {
    canonical_name: "Rheumatoid Factor",
    short_code: "RF",
    aliases: ["rf", "rheumatoid factor", "ra factor"],
    category: "Autoimmune",
    unit: "IU/mL",
    reference_range_min: 0,
    reference_range_max: 14,
    description: "Marker for rheumatoid arthritis"
  },
  {
    canonical_name: "Anti-CCP Antibody",
    short_code: "ANTI-CCP",
    aliases: ["anti-ccp", "ccp antibody", "cyclic citrullinated peptide antibody", "acpa"],
    category: "Autoimmune",
    unit: "U/mL",
    reference_range_min: 0,
    reference_range_max: 20,
    description: "Specific marker for rheumatoid arthritis"
  },

  // ==================== URINALYSIS ====================
  {
    canonical_name: "Urine pH",
    short_code: "U-PH",
    aliases: ["urine ph", "ph urine", "urinary ph"],
    category: "Urinalysis",
    unit: "pH",
    reference_range_min: 4.5,
    reference_range_max: 8.0,
    description: "Acidity of urine"
  },
  {
    canonical_name: "Urine Specific Gravity",
    short_code: "U-SG",
    aliases: ["urine specific gravity", "specific gravity", "sp gr", "urine sg"],
    category: "Urinalysis",
    unit: "ratio",
    reference_range_min: 1.005,
    reference_range_max: 1.030,
    description: "Concentration of urine"
  },
  {
    canonical_name: "Urine Protein",
    short_code: "U-PROT",
    aliases: ["urine protein", "protein urine", "proteinuria"],
    category: "Urinalysis",
    unit: "mg/dL",
    reference_range_min: 0,
    reference_range_max: 15,
    description: "Protein in urine"
  },
  {
    canonical_name: "Urine Glucose",
    short_code: "U-GLU",
    aliases: ["urine glucose", "glucose urine", "glycosuria"],
    category: "Urinalysis",
    unit: "mg/dL",
    reference_range_min: 0,
    reference_range_max: 0,
    description: "Glucose in urine"
  },

  // ==================== GROWTH FACTORS ====================
  {
    canonical_name: "Insulin-like Growth Factor 1",
    short_code: "IGF-1",
    aliases: ["igf-1", "igf1", "insulin-like growth factor 1", "somatomedin c"],
    category: "Growth Factors",
    unit: "ng/mL",
    reference_range_min: 100,
    reference_range_max: 300,
    description: "Growth factor regulated by growth hormone"
  },
  {
    canonical_name: "Growth Hormone",
    short_code: "GH",
    aliases: ["gh", "growth hormone", "hgh", "human growth hormone", "somatotropin"],
    category: "Growth Factors",
    unit: "ng/mL",
    reference_range_min: 0,
    reference_range_max: 5,
    description: "Hormone that stimulates growth"
  },

  // ==================== PANCREATIC ====================
  {
    canonical_name: "Amylase",
    short_code: "AMY",
    aliases: ["amylase", "amy", "serum amylase"],
    category: "Pancreatic",
    unit: "U/L",
    reference_range_min: 28,
    reference_range_max: 100,
    description: "Enzyme produced by pancreas"
  },
  {
    canonical_name: "Lipase",
    short_code: "LIP",
    aliases: ["lipase", "lip", "serum lipase"],
    category: "Pancreatic",
    unit: "U/L",
    reference_range_min: 0,
    reference_range_max: 160,
    description: "Enzyme produced by pancreas"
  },

  // ==================== OTHERS ====================
  {
    canonical_name: "Mean Platelet Volume",
    short_code: "MPV",
    aliases: ["mpv", "mean platelet volume"],
    category: "Hematology",
    unit: "fL",
    reference_range_min: 7.5,
    reference_range_max: 11.5,
    description: "Average size of platelets"
  },
  {
    canonical_name: "Omega-3 Index",
    short_code: "O3I",
    aliases: ["omega-3 index", "omega 3 index", "o3 index"],
    category: "Fatty Acids",
    unit: "%",
    reference_range_min: 8,
    reference_range_max: 12,
    description: "Measure of omega-3 fatty acids in red blood cells"
  },
  {
    canonical_name: "Omega-6/Omega-3 Ratio",
    short_code: "O6/O3",
    aliases: ["omega 6 omega 3 ratio", "omega-6/omega-3 ratio", "o6 o3 ratio"],
    category: "Fatty Acids",
    unit: "ratio",
    reference_range_min: 1,
    reference_range_max: 4,
    description: "Ratio of omega-6 to omega-3 fatty acids"
  },
  {
    canonical_name: "Parathyroid Hormone",
    short_code: "PTH",
    aliases: ["pth", "parathyroid hormone", "parathormone", "intact pth"],
    category: "Hormones",
    unit: "pg/mL",
    reference_range_min: 15,
    reference_range_max: 65,
    description: "Hormone that regulates calcium levels"
  },
  {
    canonical_name: "Glycomark",
    short_code: "1,5-AG",
    aliases: ["glycomark", "1,5-anhydroglucitol", "1,5-ag", "1 5 ag"],
    category: "Metabolic",
    unit: "µg/mL",
    reference_range_min: 10,
    reference_range_max: 32,
    description: "Marker of short-term glycemic control"
  },
  {
    canonical_name: "Fructosamine",
    short_code: "FRUC",
    aliases: ["fructosamine", "glycated albumin", "glycated serum protein"],
    category: "Metabolic",
    unit: "µmol/L",
    reference_range_min: 200,
    reference_range_max: 285,
    description: "Marker of 2-3 week blood sugar average"
  }
];

// Export for use in your application
module.exports = { commonBiomarkers };

// Also export as ES module if needed
// export { commonBiomarkers };
