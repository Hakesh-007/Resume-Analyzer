document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();

    const logo = document.getElementById('logo');
    const navDashboard = document.getElementById('nav-dashboard');
    const navAnalysis = document.getElementById('nav-analysis');
    const inputView = document.getElementById('input-view');
    const resultsView = document.getElementById('results-view');
    const analyzeBtn = document.querySelector('#analyze-btn');
    const backBtn = document.getElementById('back-btn');
    const uploadZone = document.getElementById('upload-zone');
    const fileInput = document.getElementById('file-input');
    const settingsBtn = document.getElementById('settings-btn');
    const settingsPopup = document.getElementById('settings-popup');
    const darkToggle = document.getElementById('dark-toggle');

    // Toggle popup
    settingsBtn.addEventListener('click', () => {
        settingsPopup.classList.toggle('hidden');
    });

    // Dark mode toggle
    darkToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark');

        if (document.body.classList.contains('dark')) {
            darkToggle.textContent = "ON";
        } else {
            darkToggle.textContent = "OFF";
        }
    });
    const scoreFill = document.getElementById('score-fill');
    const scoreText = document.getElementById('score-text');
    const matchedSkillsContainer = document.getElementById('matched-skills');
    const missingSkillsContainer = document.getElementById('missing-skills');
    const suggestionsList = document.getElementById('suggestions-list');

    function showView(view) {
        inputView.classList.remove('active');
        resultsView.classList.remove('active');

        if (view === 'input') {
            inputView.classList.add('active');
        } else {
            resultsView.classList.add('active');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // 🔥 ANALYZE BUTTON (REAL API)
    analyzeBtn.addEventListener('click', async () => {
    const file = fileInput.files[0];
    const jobDesc = document.getElementById('job-description').value;

    if (!file) {
        alert("Upload resume");
        return;
    }

    if (!jobDesc) {
        alert("Enter job description");
        return;
    }

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('job_desc', jobDesc);

    try {
        const res = await fetch('/analyze', {
            method: 'POST',
            body: formData
        });

        const data = await res.json();   // ✅ direct JSON

        if (data.error) {
            alert(data.error);
            return;
        }

        console.log("DATA:", data);  // debug

        updateUI(data);
        showView('results');   // 🔥 important

    } catch (err) {
        console.error("ERROR:", err);
        alert("Something went wrong");
    }
});

    function updateUI(data) {
        
        // Update Market Insights
        const exp = document.getElementById('exp-level');
        const ind = document.getElementById('industry-fit');
        const key = document.getElementById('keyword-status');

        if (exp && ind && key && data.insights) {
            exp.textContent = data.insights.experience;
            ind.textContent = data.insights.industry;
            key.textContent = data.insights.keywords;
        }
        const score = data.score;
        scoreText.textContent = `${score}%`;

        const circumference = 2 * Math.PI * 88;
        const offset = circumference - (score / 100) * circumference;

        scoreFill.style.strokeDashoffset = circumference;
        setTimeout(() => {
            scoreFill.style.strokeDashoffset = offset;
        }, 100);

        matchedSkillsContainer.innerHTML = '';
        data.matched_skills.forEach(skill => {
            const tag = document.createElement('span');
            tag.className = 'tag tag-success';
            tag.textContent = skill;
            matchedSkillsContainer.appendChild(tag);
        });

        missingSkillsContainer.innerHTML = '';

        if (data.missing_skills.length === 0) {
            missingSkillsContainer.innerHTML = "<p>Your resume already matches well. Try adding advanced tools or certifications.</p>";
        } else {
            data.missing_skills.forEach(skill => {
                const tag = document.createElement('span');
                tag.className = 'tag tag-error';
                tag.textContent = skill;
            missingSkillsContainer.appendChild(tag);
        });
}

        suggestionsList.innerHTML = '';
        data.suggestions.forEach(text => {
            const li = document.createElement('li');
            li.className = 'suggestion-item';
            li.innerHTML = `
                <div class="suggestion-bullet">
                    <i data-lucide="lightbulb"></i>
                </div>
                <div class="suggestion-content">
                    <p>${text}</p>
                </div>
            `;
            suggestionsList.appendChild(li);
        });

        lucide.createIcons();
    }

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
navDashboard.classList.add('active');
    
    navDashboard.addEventListener('click', (e) => {
        e.preventDefault();
        showView('input'); // upload page
    });

    backBtn.addEventListener('click', () => showView('input'));
    logo.addEventListener('click', () => showView('input'));
    navAnalysis.addEventListener('click', (e) => {
        e.preventDefault();
        showView('input');
    });

    uploadZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            uploadZone.querySelector('.upload-text').textContent =
                `Selected: ${e.target.files[0].name}`;
        }
    });
});