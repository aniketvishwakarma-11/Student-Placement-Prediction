# machineLearning/my_resume_parser.py

import pdfplumber
import re

# -------------------------
# SKILLS DATABASE
# -------------------------
SKILLS_DB = [
    "python","java","c++","sql","machine learning",
    "data science","react","node.js","mongodb",
    "dsa","html","css","javascript"
]

# -------------------------
# TEXT EXTRACTION
# -------------------------
def extract_text_from_pdf(file):
    text = ""
    with pdfplumber.open(file) as pdf:
        for page in pdf.pages:
            text += page.extract_text() or ""
    return text.lower()


# -------------------------
# SKILLS
# -------------------------
def extract_skills(text):
    return list(set([skill for skill in SKILLS_DB if skill in text]))


# -------------------------
# PROJECTS (FIXED)
# -------------------------
def extract_projects(text):
    match = re.search(r'projects(.*?)(education|skills|experience)', text, re.DOTALL)

    if not match:
        return 0

    section = match.group(1)

    lines = [line.strip() for line in section.split('\n') if line.strip()]

    # Only count lines that look like actual project titles
    project_lines = [
        line for line in lines
        if (
            len(line) > 15 and
            not any(keyword in line for keyword in [
                "technologies", "used", "demo", "github", "http"
            ])
        )
    ]

    return min(len(project_lines), 4)  # realistic cap


# -------------------------
# INTERNSHIPS / EXPERIENCE
# -------------------------
def extract_internships(text):
    matches = re.findall(r'(internship|intern|training)', text)
    return min(len(matches), 2)


# -------------------------
# SSC / HSC EXTRACTION
# -------------------------
def extract_academics(text):

    ssc = None
    hsc = None

    clean_text = text.replace("\n", " ")

    # HSC FIRST (more specific)
    hsc_match = re.search(
        r'(higher secondary.*?)(\d{2,3})%',
        clean_text
    )

    # SSC SECOND (avoid matching HSC)
    ssc_match = re.search(
        r'(secondary\s*\(ssc\).*?)(\d{2,3})%',
        clean_text
    )

    if hsc_match:
        hsc = float(hsc_match.group(2))

    if ssc_match:
        ssc = float(ssc_match.group(2))

    return ssc, hsc


# -------------------------
# CGPA
# -------------------------
def extract_cgpa(text):
    match = re.search(r'cgpa[:\s]*([0-9]\.?[0-9]*)', text)
    if match:
        return float(match.group(1))
    return None


# -------------------------
# STREAM DETECTION
# -------------------------
def extract_stream(text):
    if "information technology" in text:
        return "IT"
    elif "computer science" in text:
        return "Computer"
    elif "electronics" in text:
        return "Electronics"
    elif "mechanical" in text:
        return "Mechanical"
    elif "civil" in text:
        return "Civil"
    return None


# -------------------------
# MAIN PARSER FUNCTION
# -------------------------
def parse_resume(file):
    text = extract_text_from_pdf(file)

    ssc, hsc = extract_academics(text)

    return {
        "skills": extract_skills(text),
        "projects": extract_projects(text),
        "internships": extract_internships(text),
        "ssc_percentage": ssc,
        "hsc_percentage": hsc,
        "cgpa": extract_cgpa(text),
        "stream": extract_stream(text)
    }