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



# # Example usage# High-demand skills weighted higher for ATS relevance
# HIGH_DEMAND_SKILLS = {
#     # Top-tier: Cloud, AI/ML, DevOps
#     "aws": 3, "gcp": 3, "azure": 3, "kubernetes": 3, "docker": 3,
#     "tensorflow": 3, "pytorch": 3, "machine learning": 3, "deep learning": 3,
#     "jenkins": 2, "ci/cd": 2, "terraform": 2,
#     # Mid-tier: Backend, Data
#     "python": 2.5, "java": 2.5, "golang": 2.5, "scala": 2,
#     "sql": 2, "mongodb": 2, "spark": 2, "hadoop": 2,
#     "flask": 2, "django": 2, "spring boot": 2, "fastapi": 2,
#     # Standard skills
#     "javascript": 1.5, "typescript": 1.5, "react": 1.5, "node.js": 1.5,
#     "html": 1, "css": 1, "git": 1,
# }

# # High-demand certifications weighted higher
# HIGH_DEMAND_CERTS = {
#     "aws": 4, "azure": 4, "gcp": 3, "kubernetes": 4, "scrum": 2,
# }


# def calculate_ats(data):
#     """
#     Enhanced ATS scoring that aligns with real ATS systems.
#     Scale: 0-100
#     """
#     score = 0
#     max_score = 0
    
#     # ==================== SKILLS SECTION ====================
#     # Max: 25 points
#     skills = data.get("skills", [])
#     if skills:
#         skill_score = 0
#         for skill in skills:
#             # Award points based on demand level
#             skill_score += HIGH_DEMAND_SKILLS.get(skill.lower(), 1)
        
#         # Normalize: more skills > better, but with diminishing returns
#         # 1-5 skills: high value, 6-10: medium, 10+: capped
#         skill_score = min(skill_score, 25)
#     else:
#         skill_score = 0
    
#     score += skill_score
    
#     # ==================== EXPERIENCE SECTION ====================
#     # Max: 30 points
#     experience_details = data.get("experience_details", {})
#     experience_score = 0
    
#     if experience_details:
#         # Full-time experience: max 20 points
#         if experience_details.get("has_fulltime"):
#             total_months = experience_details.get("total_months_experience", 0)
#             # 0-6 months: 5pts, 6-12: 10pts, 12-24: 15pts, 24+: 20pts
#             if total_months >= 24:
#                 experience_score += 20
#             elif total_months >= 12:
#                 experience_score += 15
#             elif total_months >= 6:
#                 experience_score += 10
#             else:
#                 experience_score += 5
        
#         # Internship experience: max 10 points
#         if experience_details.get("has_internship"):
#             internship_count = data.get("internships", 0)
#             experience_score += min(internship_count * 5, 10)
        
#         # Company diversity bonus: max 5 points
#         companies_count = len(experience_details.get("companies", []))
#         experience_score += min(companies_count, 5)
    
#     experience_score = min(experience_score, 30)
#     score += experience_score
    
#     # ==================== PROJECTS SECTION ====================
#     # Max: 15 points
#     projects = data.get("projects", 0)
#     project_score = min(projects * 3, 15)
#     score += project_score
    
#     # ==================== EDUCATION SECTION ====================
#     # Max: 20 points
#     education_score = 0
    
#     # CGPA scoring: actual value matters (scale-based)
#     cgpa = data.get("cgpa")
#     if cgpa:
#         if cgpa >= 8.5:
#             education_score += 10
#         elif cgpa >= 8.0:
#             education_score += 9
#         elif cgpa >= 7.5:
#             education_score += 8
#         elif cgpa >= 7.0:
#             education_score += 7
#         elif cgpa >= 6.5:
#             education_score += 5
#         else:
#             education_score += 2
    
#     # HSC/SSC scoring: actual percentage matters
#     hsc = data.get("hsc_percentage")
#     if hsc:
#         if hsc >= 90:
#             education_score += 5
#         elif hsc >= 85:
#             education_score += 4
#         elif hsc >= 80:
#             education_score += 3
#         elif hsc >= 75:
#             education_score += 2
#         elif hsc >= 70:
#             education_score += 1
    
#     ssc = data.get("ssc_percentage")
#     if ssc:
#         if ssc >= 90:
#             education_score += 5
#         elif ssc >= 85:
#             education_score += 4
#         elif ssc >= 80:
#             education_score += 3
#         elif ssc >= 75:
#             education_score += 2
#         elif ssc >= 70:
#             education_score += 1
    
#     education_score = min(education_score, 20)
#     score += education_score
    
#     # ==================== CERTIFICATIONS SECTION ====================
#     # Max: 10 points
#     certifications = data.get("certifications", [])
#     cert_score = 0
#     for cert in certifications:
#         cert_score += HIGH_DEMAND_CERTS.get(cert.lower(), 2)
#     cert_score = min(cert_score, 10)
#     score += cert_score
    
#     # ==================== ONLINE PRESENCE & COMPLETENESS ====================
#     # Max: 5 points (Bonus)
#     completeness_score = 0
#     contact_info = data.get("contact_info", {})
    
#     if contact_info.get("email"):
#         completeness_score += 1
#     if contact_info.get("phone"):
#         completeness_score += 1
#     if contact_info.get("linkedin"):
#         completeness_score += 1.5
#     if contact_info.get("github"):
#         completeness_score += 1.5
    
#     completeness_score = min(completeness_score, 5)
#     score += completeness_score
    
#     # ==================== LANGUAGES SECTION ====================
#     # Max: 2 points (Bonus)
#     languages = data.get("languages", [])
#     language_bonus = min(len(languages), 2)
#     score += language_bonus
    
#     # ==================== ACHIEVEMENTS & AWARDS ====================
#     # Max: 3 points (Bonus)
#     achievements = data.get("achievements", [])
#     achievement_bonus = min(len(achievements), 3)
#     score += achievement_bonus
    
#     # Cap final score at 100
#     final_score = min(score, 100)
    
#     return final_score