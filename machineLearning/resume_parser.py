import os
import re

import pdfplumber
from docx import Document


SUPPORTED_RESUME_EXTENSIONS = {".pdf", ".docx"}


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
    cleaned = text.replace("\r", "\n")
    cleaned = re.sub(r"[ \t]+", " ", cleaned)
    cleaned = re.sub(r"\n{2,}", "\n\n", cleaned)
    return cleaned.strip()


def _safe_seek(file):
    try:
        file.seek(0)
    except Exception:
        pass


def extract_text_from_pdf(file):
    _safe_seek(file)
    pages = []
    with pdfplumber.open(file) as pdf:
        for page in pdf.pages:
            pages.append(page.extract_text() or "")
    return normalize_text("\n".join(pages))


def extract_text_from_docx(file):
    _safe_seek(file)
    document = Document(file)
    lines = [
        paragraph.text
        for paragraph in document.paragraphs
        if paragraph.text and paragraph.text.strip()
    ]
    return normalize_text("\n".join(lines))


def extract_resume_text(file, filename=None):
    extension = os.path.splitext(filename or "")[1].lower()

    if extension == ".doc":
        raise ValueError("DOC format is not supported. Please upload PDF or DOCX.")

    if extension and extension not in SUPPORTED_RESUME_EXTENSIONS:
        raise ValueError("Unsupported resume format. Please upload PDF or DOCX.")

    if extension == ".pdf":
        extractors = [extract_text_from_pdf]
    elif extension == ".docx":
        extractors = [extract_text_from_docx]
    else:
        # Auto-detect when extension is missing.
        extractors = [extract_text_from_pdf, extract_text_from_docx]

    errors = []
    for extractor in extractors:
        try:
            text = extractor(file)
            if len(text) >= 40:
                return text
        except Exception as exc:
            errors.append(str(exc))
        finally:
            _safe_seek(file)

    error_msg = "; ".join(errors) if errors else "No readable text found in resume"
    raise ValueError(f"Failed to parse resume: {error_msg}")


def extract_section(text, headers):
    section_pattern = "|".join(re.escape(header) for header in headers)
    all_headers_pattern = "|".join(re.escape(header) for header in SECTION_HEADERS)
    match = re.search(
        rf"(?:^|\n)\s*(?:{section_pattern})\s*:?\s*\n+(.*?)(?=\n\s*(?:{all_headers_pattern})\s*:?\s*\n|$)",
        text,
        re.DOTALL | re.IGNORECASE,
    )
    return match.group(1).strip() if match else ""


def extract_skills(text):
    skills = []
    for skill, patterns in SKILL_PATTERNS.items():
        if any(re.search(pattern, text, re.IGNORECASE) for pattern in patterns):
            skills.append(skill)
    return skills


def _dedupe_preserve_order(items):
    seen = set()
    result = []
    for item in items:
        if not item or item in seen:
            continue
        seen.add(item)
        result.append(item)
    return result


def extract_project_list(text, limit=4):
    project_section = extract_section(text, ["projects", "academic projects", "personal projects"])
    if not project_section:
        return []

    lines = [line.strip(" -|:\t") for line in project_section.splitlines() if line.strip()]
    project_lines = []

    for line in lines:
        normalized_line = re.sub(r"\s+", " ", line).strip()
        lower_line = normalized_line.lower()

        if len(normalized_line) < 8:
            continue
        if any(token in lower_line for token in ["technologies", "github", "demo", "http", "www."]):
            continue
        if re.search(r"\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b", lower_line):
            continue
        project_lines.append(normalized_line)

    return _dedupe_preserve_order(project_lines)[:limit]


def extract_projects(text):
    return len(extract_project_list(text))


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
        if re.search(r"\b(internship|intern|trainee|apprentice)\b", line, re.IGNORECASE)
    ]

    if internship_lines:
        return min(len(dict.fromkeys(internship_lines)), 2)

    keyword_matches = re.findall(r"\b(internship|intern|training)\b", text, re.IGNORECASE)
    return min(len(keyword_matches), 2)


def _extract_percentage_block(text, labels):
    label_pattern = "|".join(labels)
    match = re.search(
        rf"(?:{label_pattern}).{{0,80}}?(\d{{2,3}}(?:\.\d+)?)\s*%",
        text,
        re.DOTALL | re.IGNORECASE,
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
        re.IGNORECASE,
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
        return {
            "count": 0,
            "companies": [],
            "total_months_experience": 0,
            "has_internship": False,
            "has_fulltime": False,
        }

    lines = [line.strip(" -|:") for line in experience_section.splitlines() if line.strip()]
    
    # Extract company-like names from title lines.
    company_pattern = r"\b([A-Z][A-Za-z&.-]+(?:\s+[A-Z][A-Za-z&.-]+){0,3})\b"
    companies = _dedupe_preserve_order(re.findall(company_pattern, experience_section))
    
    # Extract duration mentions
    duration_pattern = r"(\d+)\s*(years?|months?|yrs?|mos?)"
    durations = re.findall(duration_pattern, experience_section, re.IGNORECASE)
    total_months_experience = 0
    for value, unit in durations:
        value_int = int(value)
        if unit.lower().startswith("y"):
            total_months_experience += value_int * 12
        else:
            total_months_experience += value_int
    
    experience_details = {
        "count": len([l for l in lines if len(l) > 10]),
        "companies": companies[:5],
        "total_months_experience": total_months_experience,
        "has_internship": bool(re.search(r"\b(internship|intern)\b", experience_section, re.IGNORECASE)),
        "has_fulltime": bool(re.search(r"\b(full.?time|fulltime|permanent)\b", experience_section, re.IGNORECASE)),
    }
    return experience_details


def extract_contact_info(text):
    """Extract contact information from resume."""
    contact = {}
    
    # Email extraction
    email_match = re.search(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b", text)
    if email_match:
        contact["email"] = email_match.group(0)
    
    # Phone extraction with support for international and local formats.
    phone_candidates = re.findall(
        r"(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{2,4}\)?[-.\s]?)?\d{3,5}[-.\s]?\d{4}",
        text,
    )
    for candidate in phone_candidates:
        digits = re.sub(r"\D", "", candidate)
        if 10 <= len(digits) <= 13:
            contact["phone"] = candidate.strip()
            break
    
    # LinkedIn URL
    linkedin_match = re.search(
        r"(?:https?://)?(?:www\.)?linkedin\.com/in/[A-Za-z0-9-_/]+",
        text,
        re.IGNORECASE,
    )
    if linkedin_match:
        contact["linkedin"] = linkedin_match.group(0)
    
    # GitHub URL
    github_match = re.search(
        r"(?:https?://)?(?:www\.)?github\.com/[A-Za-z0-9-_/]+",
        text,
        re.IGNORECASE,
    )
    if github_match:
        contact["github"] = github_match.group(0)
    
    return contact


def extract_candidate_name(text):
    """Best-effort extraction from top resume lines."""
    first_lines = [line.strip(" -|:\t") for line in text.splitlines()[:12] if line.strip()]

    for line in first_lines:
        lower_line = line.lower()

        if "@" in line or "linkedin" in lower_line or "github" in lower_line or "http" in lower_line:
            continue
        if re.search(r"\d{2,}", line):
            continue
        if lower_line in SECTION_HEADERS:
            continue

        words = [word for word in re.split(r"\s+", line) if word]
        if 2 <= len(words) <= 5 and all(re.match(r"^[A-Za-z][A-Za-z'.-]*$", word) for word in words):
            return " ".join(words)

    return None


def extract_education(text, limit=5):
    """Extract key education lines for AI analysis context."""
    education_section = extract_section(text, ["education"])
    if not education_section:
        return []

    lines = [line.strip(" -|:\t") for line in education_section.splitlines() if line.strip()]
    education_lines = []
    for line in lines:
        normalized_line = re.sub(r"\s+", " ", line).strip()
        if len(normalized_line) < 6:
            continue
        if re.search(
            r"\b(b\.?tech|b\.?e|m\.?tech|m\.?e|bachelor|master|diploma|ssc|hsc|10th|12th|cgpa|gpa|%)\b",
            normalized_line,
            re.IGNORECASE,
        ):
            education_lines.append(normalized_line)

    return _dedupe_preserve_order(education_lines)[:limit]


def extract_stream(text):
    for stream, patterns in STREAM_PATTERNS.items():
        if any(re.search(pattern, text, re.IGNORECASE) for pattern in patterns):
            return stream
    return None


def parse_resume(file, filename=None):
    text = extract_resume_text(file, filename=filename)
    if len(text) < 40:
        raise ValueError("Resume text is too short to parse reliably")

    ssc, hsc = extract_academics(text)
    cgpa = extract_cgpa(text)
    contact_info = extract_contact_info(text)
    project_list = extract_project_list(text)
    education = extract_education(text)
    
    # Validate extracted data
    ssc = validate_percentage(ssc)
    hsc = validate_percentage(hsc)
    cgpa = validate_cgpa_value(cgpa)

    parsed_data = {
        "skills": extract_skills(text),
        "projects": len(project_list),
        "projects_list": project_list,
        "internships": extract_internships(text),
        "ssc_percentage": ssc,
        "hsc_percentage": hsc,
        "cgpa": cgpa,
        "stream": extract_stream(text),
        "certifications": extract_certifications(text),
        "achievements": extract_achievements(text),
        "languages": extract_languages(text),
        "experience_details": extract_experience_details(text),
        "contact_info": contact_info,
        "name": extract_candidate_name(text),
        "email": contact_info.get("email"),
        "phone": contact_info.get("phone"),
        "education": education,
        "raw_text": text,
    }
    
    return parsed_data
