import re

import pdfplumber


SKILL_PATTERNS = {
    # Languages
    "python": [r"\bpython\b"],
    "java": [r"\bjava\b"],
    "c++": [r"\bc\+\+\b"],
    "c#": [r"\bc#\b"],
    "golang": [r"\bgo\b", r"\bgolang\b"],
    "rust": [r"\brust\b"],
    "kotlin": [r"\bkotlin\b"],
    "scala": [r"\bscala\b"],
    "ruby": [r"\bruby\b"],
    "php": [r"\bphp\b"],
    "swift": [r"\bswift\b"],
    "typescript": [r"\btypescript\b", r"\bts\b"],
    "javascript": [r"\bjavascript\b", r"\bjs\b", r"\becmascript\b"],
    # Databases
    "sql": [r"\bsql\b", r"\bmysql\b", r"\bpostgres(?:ql)?\b"],
    "mongodb": [r"\bmongodb\b"],
    "postgresql": [r"\bpostgres(?:ql)?\b"],
    "mysql": [r"\bmysql\b"],
    "sqlite": [r"\bsqlite\b"],
    "cassandra": [r"\bcassandra\b"],
    "redis": [r"\bredis\b"],
    "elasticsearch": [r"\belasticsearch\b"],
    # Frontend
    "react": [r"\breact(?:\.js)?\b", r"\breact\.?native\b"],
    "vue": [r"\bvue(?:\.js)?\b"],
    "angular": [r"\bangular(?:\.js)?\b"],
    "html": [r"\bhtml5?\b"],
    "css": [r"\bcss3?\b"],
    "tailwind": [r"\btailwind\b"],
    "bootstrap": [r"\bbootstrap\b"],
    "material ui": [r"\bmaterial\s+ui\b"],
    "webpack": [r"\bwebpack\b"],
    "next.js": [r"\bnext(?:\.js)?\b"],
    "nuxt": [r"\bnuxt\b"],
    # Backend & Frameworks
    "node.js": [r"\bnode(?:\.js)?\b", r"\bexpress(?:\.js)?\b"],
    "express": [r"\bexpress(?:\.js)?\b"],
    "django": [r"\bdjango\b"],
    "flask": [r"\bflask\b"],
    "fastapi": [r"\bfastapi\b"],
    "spring": [r"\bspring\b", r"\bspring boot\b"],
    "spring boot": [r"\bspring\s+boot\b"],
    "asp.net": [r"\bass?p\.net\b"],
    "laravel": [r"\blaravel\b"],
    "django rest": [r"\bdjango\s+rest\b", r"\bdrf\b"],
    # AI/ML
    "machine learning": [r"\bmachine learning\b", r"\bml\b"],
    "data science": [r"\bdata science\b", r"\bdata analytics?\b"],
    "deep learning": [r"\bdeep learning\b"],
    "nlp": [r"\bnlp\b", r"\bnatural language process\b"],
    "computer vision": [r"\bcomputer vision\b", r"\bcv\b"],
    "tensorflow": [r"\btensorflow\b"],
    "pytorch": [r"\bpytorch\b"],
    "keras": [r"\bkeras\b"],
    "scikit-learn": [r"\bscikit.?learn\b"],
    "pandas": [r"\bpandas\b"],
    "numpy": [r"\bnumpy\b"],
    "opencv": [r"\bopencv\b"],
    # Data & Big Data
    "dsa": [r"\bdsa\b", r"\bdata structures?(?: and algorithms?)?\b"],
    "spark": [r"\bapache\s+spark\b", r"\bspark\b"],
    "hadoop": [r"\bhadoop\b"],
    "hive": [r"\bhive\b"],
    "kafka": [r"\bkafka\b"],
    "airflow": [r"\bairflow\b"],
    # Cloud & DevOps
    "aws": [r"\baws\b", r"\bamazon\s+web\s+services\b"],
    "gcp": [r"\bgcp\b", r"\bgoogle\s+cloud\b"],
    "azure": [r"\bazure\b", r"\bmicrosoft\s+azure\b"],
    "docker": [r"\bdocker\b"],
    "kubernetes": [r"\bkubernetes\b", r"\bk8s\b"],
    "jenkins": [r"\bjenkins\b"],
    "gitlab": [r"\bgitlab\b"],
    "github": [r"\bgithub\b"],
    "terraform": [r"\bterraform\b"],
    "ansible": [r"\bansible\b"],
    "ci/cd": [r"\bci\s*/?\s*cd\b"],
    # Version Control
    "git": [r"\bgit\b"],
    "svn": [r"\bsvn\b"],
    # Testing
    "junit": [r"\bjunit\b"],
    "mocha": [r"\bmocha\b"],
    "jest": [r"\bjest\b"],
    "pytest": [r"\bpytest\b"],
    "selenium": [r"\bselenium\b"],
    # Other Important
    "linux": [r"\blinux\b"],
    "unix": [r"\bunix\b"],
    "rest api": [r"\brest(?:ful)?\s+api\b"],
    "graphql": [r"\bgraphql\b"],
    "solidity": [r"\bsolidity\b"],
    "blockchain": [r"\bblockchain\b"],
    "aws lambda": [r"\blambda\b"],
}

SECTION_HEADERS = [
    "education",
    "skills",
    "technical skills",
    "experience",
    "work experience",
    "internship",
    "internships",
    "projects",
    "academic projects",
    "personal projects",
    "certifications",
    "certificates",
    "achievements",
    "awards",
    "summary",
    "languages",
    "publications",
    "open source",
    "contributions",
    "portfolio",
]

CERTIFICATION_PATTERNS = {
    "aws": [r"\baws certified\b", r"\bamazon web services\b"],
    "azure": [r"\bazure certified\b", r"\baz-\d{3}\b"],
    "gcp": [r"\bgoogle cloud certified\b"],
    "kubernetes": [r"\bcka\b", r"\bckad\b"],
    "docker": [r"\bdcd\b"],
    "jenkins": [r"\bjenkins certified\b"],
    "salesforce": [r"\bsalesforce certified\b"],
    "oracle": [r"\boracle certified\b", r"\boci\b"],
    "comptia": [r"\bcomptiA\b", r"\bsecurity\+\b"],
    "ccna": [r"\bccna\b"],
    "cissp": [r"\bcissp\b"],
    "hadoop": [r"\bhadoop certified\b"],
    "spark": [r"\bspark certified\b"],
    "tensorflow": [r"\btensorflow certified\b"],
    "scrum": [r"\bscrum\s+master\b", r"\bcsm\b"],
    "sap": [r"\bsap certified\b"],
}

STREAM_PATTERNS = {
    # Technology Streams
    "IT": [r"\binformation technology\b", r"\bb\.?tech\.? it\b"],
    "AIML": [
        r"\bartificial intelligence(?: and| &) machine learning\b",
        r"\bai(?: and| &) ml\b",
        r"\baiml\b",
    ],
    "AIDS": [
        r"\bartificial intelligence(?: and| &) data science\b",
        r"\bai(?: and| &) ds\b",
        r"\baids\b",
    ],
    "Computer": [
        r"\bcomputer science\b",
        r"\bcomputer engineering\b",
        r"\bcse\b",
    ],
    "ECS": [
        r"\belectronics and computer science\b",
        r"\becs\b",
    ],
    # Core Engineering
    "Electronics": [
        r"\belectronics\b",
        r"\bextc\b",
        r"\belectronics and communication\b",
    ],
    "Mechanical": [r"\bmechanical\b"],
    "Mechatronics": [r"\bmechatronics\b"],
    "Civil": [r"\bcivil\b"],
    "Electrical": [r"\belectrical\b"],
    "Aeronautical": [r"\baeronautical\b"],
    # Specialized Tech
    "Cybersecurity": [r"\bcybersecurity\b", r"\bsecurity\b"],
    "Blockchain": [r"\bblockchain\b"],
    # Non-Tech
    "Business": [r"\bbba\b", r"\bbusiness\s+administration\b"],
    "Management": [r"\bmanagement\b"],
}


def normalize_text(text):
    lowered = text.lower().replace("\r", "\n")
    lowered = re.sub(r"[ \t]+", " ", lowered)
    lowered = re.sub(r"\n{2,}", "\n\n", lowered)
    return lowered.strip()


def extract_text_from_pdf(file):
    pages = []
    with pdfplumber.open(file) as pdf:
        for page in pdf.pages:
            pages.append(page.extract_text() or "")
    return normalize_text("\n".join(pages))


def extract_section(text, headers):
    section_pattern = "|".join(re.escape(header) for header in headers)
    all_headers_pattern = "|".join(re.escape(header) for header in SECTION_HEADERS)
    match = re.search(
        rf"(?:^|\n)\s*(?:{section_pattern})\s*\n+(.*?)(?=\n\s*(?:{all_headers_pattern})\s*\n|$)",
        text,
        re.DOTALL,
    )
    return match.group(1).strip() if match else ""


def extract_skills(text):
    skills = []
    for skill, patterns in SKILL_PATTERNS.items():
        if any(re.search(pattern, text) for pattern in patterns):
            skills.append(skill)
    return skills


def extract_projects(text):
    project_section = extract_section(text, ["projects", "academic projects", "personal projects"])
    if not project_section:
        return 0

    lines = [line.strip(" -|:\t") for line in project_section.splitlines() if line.strip()]
    project_lines = []

    for line in lines:
        if len(line) < 8:
            continue
        if any(token in line for token in ["technologies", "github", "demo", "http", "www."]):
            continue
        if re.search(r"\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b", line):
            continue
        project_lines.append(line)

    unique_projects = list(dict.fromkeys(project_lines))
    return min(len(unique_projects), 4)


def extract_internships(text):
    internship_section = extract_section(
        text,
        ["experience", "work experience", "internship", "internships"],
    )

    search_space = internship_section or text
    lines = [line.strip(" -|:\t") for line in search_space.splitlines() if line.strip()]
    internship_lines = [
        line
        for line in lines
        if re.search(r"\b(internship|intern|trainee|apprentice)\b", line)
    ]

    if internship_lines:
        return min(len(dict.fromkeys(internship_lines)), 2)

    keyword_matches = re.findall(r"\b(internship|intern|training)\b", text)
    return min(len(keyword_matches), 2)


def _extract_percentage_block(text, labels):
    label_pattern = "|".join(labels)
    match = re.search(
        rf"(?:{label_pattern}).{{0,80}}?(\d{{2,3}}(?:\.\d+)?)\s*%",
        text,
        re.DOTALL,
    )
    return float(match.group(1)) if match else None


def validate_percentage(value):
    """Validate percentage is within 0-100 range."""
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return value if 0 <= value <= 100 else None
    return None


def validate_cgpa_value(value):
    """Validate CGPA is within 0-10 range."""
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return value if 0 <= value <= 10 else None
    return None


def extract_academics(text):
    flat_text = text.replace("\n", " ")

    ssc = _extract_percentage_block(
        flat_text,
        [
            r"\bssc\b",
            r"\b10th\b",
            r"\bsecondary school\b",
            r"\bsecondary school certificate\b",
            r"\bmatriculation\b",
        ],
    )
    hsc = _extract_percentage_block(
        flat_text,
        [
            r"\bhsc\b",
            r"\b12th\b",
            r"\bhigher secondary\b",
            r"\bsenior secondary\b",
            r"\bintermediate\b",
        ],
    )

    return ssc, hsc


def extract_cgpa(text):
    match = re.search(
        r"\b(?:cgpa|gpa)\b\s*[:\-]?\s*([0-9](?:\.\d+)?)\s*(?:/ ?10)?",
        text,
    )
    if not match:
        return None

    cgpa = float(match.group(1))
    return validate_cgpa_value(cgpa)


def extract_certifications(text):
    """Extract certifications from resume text."""
    certifications = []
    for cert, patterns in CERTIFICATION_PATTERNS.items():
        if any(re.search(pattern, text, re.IGNORECASE) for pattern in patterns):
            certifications.append(cert)
    return certifications


def extract_achievements(text):
    """Extract achievements and awards from resume."""
    achievement_section = extract_section(text, ["achievements", "awards"])
    if not achievement_section:
        return []

    lines = [line.strip(" -|:") for line in achievement_section.splitlines() if line.strip()]
    achievements = [line for line in lines if len(line) > 10]
    return achievements[:5]  # Limit to top 5


def extract_languages(text):
    """Extract language proficiencies from resume."""
    language_patterns = {
        "english": [r"\benglish\b"],
        "spanish": [r"\bspanish\b"],
        "french": [r"\bfrench\b"],
        "german": [r"\bgerman\b"],
        "chinese": [r"\bchinese\b"],
        "japanese": [r"\bjapanese\b"],
        "hindi": [r"\bhindi\b"],
        "mandarin": [r"\bmandarin\b"],
    }
    languages = []
    for lang, patterns in language_patterns.items():
        if any(re.search(pattern, text, re.IGNORECASE) for pattern in patterns):
            languages.append(lang)
    return languages


def extract_experience_details(text):
    """Extract detailed experience information from text."""
    experience_section = extract_section(text, ["experience", "work experience", "professional experience"])
    if not experience_section:
        return {"count": 0, "details": []}

    lines = [line.strip(" -|:") for line in experience_section.splitlines() if line.strip()]
    
    # Extract company names (often capitalized)
    company_pattern = r"\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b"
    companies = list(set(re.findall(company_pattern, experience_section)))
    
    # Extract duration mentions
    duration_pattern = r"(\d+)\s*(?:years?|months?|yrs?|mos?)"
    durations = re.findall(duration_pattern, experience_section)
    total_experience = sum(int(d) for d in durations) if durations else 0
    
    experience_details = {
        "count": len([l for l in lines if len(l) > 10]),
        "companies": companies[:5],
        "total_months_experience": total_experience * 12,
        "has_internship": bool(re.search(r"\b(internship|intern)\b", experience_section, re.IGNORECASE)),
        "has_fulltime": bool(re.search(r"\b(full.?time|fulltime|permanent)\b", experience_section, re.IGNORECASE)),
    }
    return experience_details


def extract_contact_info(text):
    """Extract contact information from resume."""
    contact = {}
    
    # Email extraction
    email_match = re.search(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b", text)
    if email_match:
        contact["email"] = email_match.group(0)
    
    # Phone extraction (basic patterns)
    phone_match = re.search(r"\b(?:\+\d{1,3}[-.]?)?\(?\d{3}\)?[-.]?\d{3}[-.]?\d{4}\b", text)
    if phone_match:
        contact["phone"] = phone_match.group(0)
    
    # LinkedIn URL
    linkedin_match = re.search(r"linkedin\.com/in/[a-zA-Z0-9-]+", text, re.IGNORECASE)
    if linkedin_match:
        contact["linkedin"] = linkedin_match.group(0)
    
    # GitHub URL
    github_match = re.search(r"github\.com/[a-zA-Z0-9-]+", text, re.IGNORECASE)
    if github_match:
        contact["github"] = github_match.group(0)
    
    return contact


def extract_stream(text):
    for stream, patterns in STREAM_PATTERNS.items():
        if any(re.search(pattern, text) for pattern in patterns):
            return stream
    return None


def parse_resume(file):
    text = extract_text_from_pdf(file)
    ssc, hsc = extract_academics(text)
    cgpa = extract_cgpa(text)
    
    # Validate extracted data
    ssc = validate_percentage(ssc)
    hsc = validate_percentage(hsc)
    cgpa = validate_cgpa_value(cgpa)

    parsed_data = {
        "skills": extract_skills(text),
        "projects": extract_projects(text),
        "internships": extract_internships(text),
        "ssc_percentage": ssc,
        "hsc_percentage": hsc,
        "cgpa": cgpa,
        "stream": extract_stream(text),
        "certifications": extract_certifications(text),
        "achievements": extract_achievements(text),
        "languages": extract_languages(text),
        "experience_details": extract_experience_details(text),
        "contact_info": extract_contact_info(text),
    }
    
    return parsed_data
