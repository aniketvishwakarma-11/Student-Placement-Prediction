def calculate_ats(data):
    score = 0

    # Skills (max 30)
    score += min(len(data["skills"]) * 3, 30)

    # Projects (max 20)
    score += min(data["projects"] * 4, 20)

    # Internships (max 20)
    score += min(data["internships"] * 10, 20)

    # Academic
    if data.get("cgpa"):
        score += 10

    if data.get("ssc_percentage"):
        score += 10

    if data.get("hsc_percentage"):
        score += 10

    return min(score, 100)