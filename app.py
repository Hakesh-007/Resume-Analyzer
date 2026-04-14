from flask import Flask, render_template, request, jsonify
import PyPDF2
import re

app = Flask(__name__)

# Extract text safely
def extract_text(file):
    try:
        pdf = PyPDF2.PdfReader(file)
        text = ""
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text
        return text.lower().strip()
    except:
        return ""

# Clean text
def clean_text(text):
    text = re.sub(r'[^a-zA-Z0-9\s]', '', text)
    return text

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/analyze', methods=['POST'])
def analyze():
    try:
        if 'resume' not in request.files:
            return jsonify({"error": "Resume file missing"}), 400

        file = request.files['resume']
        job_desc = request.form.get('job_desc')

        if not file or file.filename == '':
            return jsonify({"error": "Upload resume"}), 400

        if not job_desc:
            return jsonify({"error": "Enter job description"}), 400

        resume_text = extract_text(file)

        if not resume_text:
            return jsonify({"error": "Unable to read resume"}), 400

        resume_text = clean_text(resume_text)
        job_desc = clean_text(job_desc.lower())

        # 🔹 Skill Database
        skills_db = [
            "python", "java", "sql", "machine learning", "deep learning",
            "data analysis", "html", "css", "javascript", "react",
            "node", "flask", "django", "excel", "power bi"
        ]

        matched = []
        missing = []

        for skill in skills_db:
            if skill in job_desc:
                if skill in resume_text:
                    matched.append(skill)
                else:
                    missing.append(skill)

        # 🔹 Section detection
        sections = {
            "projects": "project" in resume_text,
            "experience": "experience" in resume_text or "internship" in resume_text,
            "education": "education" in resume_text,
            "skills": "skills" in resume_text
        }

        # 🔹 Scoring
        skill_score = len(matched) / (len(matched) + len(missing) + 1)
        section_score = sum(sections.values()) / len(sections)
        length_score = min(len(resume_text.split()) / 300, 1)

        final_score = (skill_score * 0.5 + section_score * 0.3 + length_score * 0.2) * 100

        # 🔹 Suggestions
        suggestions = []

        if missing:
            suggestions.append(f"Add missing skills like {', '.join(missing[:3])}")

        if not sections["projects"]:
            suggestions.append("Add a PROJECTS section with real work")

        if not sections["experience"]:
            suggestions.append("Include internship or experience")

        if len(resume_text.split()) < 150:
            suggestions.append("Resume is too short, add more content")

        if "developed" not in resume_text:
            suggestions.append("Use action words like 'developed', 'built'")

        # 🔹 Market Insights (STRONG LOGIC)
        if final_score >= 70:
            experience_level = "Strong"
        elif final_score >= 50:
            experience_level = "Moderate"
        else:
            experience_level = "Low"

        if len(matched) > len(missing):
            industry_fit = "High"
        elif len(matched) == len(missing):
            industry_fit = "Medium"
        else:
            industry_fit = "Low"

        if len(matched) >= 5:
            keyword_status = "Optimized"
        elif len(matched) >= 2:
            keyword_status = "Average"
        else:
            keyword_status = "Poor"

        return jsonify({
            "score": round(final_score, 2),
            "matched_skills": matched,
            "missing_skills": missing,
            "suggestions": suggestions,
            "insights": {
                "experience": experience_level,
                "industry": industry_fit,
                "keywords": keyword_status
            }
        })

    except Exception as e:
        print("ERROR:", e)
        return jsonify({"error": "Server error"}), 500

if __name__ == '__main__':
    app.run(debug=True)