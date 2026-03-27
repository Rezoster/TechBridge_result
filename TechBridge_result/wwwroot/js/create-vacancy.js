let allSkills = [];

async function loadSkills() {
    const res = await fetch("/api/skill");
    allSkills = await res.json();
}

loadSkills();
		
        let selectedSkills = [];
        async function addSkill() {
			const msg = document.getElementById("msg");
			msg.innerHTML = "";
            const name = document.getElementById("skillInput").value;

if (!name) {
    msg.innerHTML = "<div class='error'>Введите навык</div>";
    return;
}

            const existing = allSkills.find(s => s.name.toLowerCase() === name.toLowerCase());

let skill;

if (existing) {
    skill = existing;
} else {
    const res = await fetch("/api/skill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            Name: name,
            Category: Number(document.getElementById("skillCategory").value)
        })
    });

    skill = await res.json();
}

            selectedSkills.push({
                skillId: skill.id ?? skill.Id,
                name: skill.name ?? skill.Name,
                category: skill.category ?? skill.Category,
                level: Number(document.getElementById("skillLevel").value),
                yearsOfExperience: Number(document.getElementById("skillYears").value),
                isRequired: document.getElementById("isRequired").checked
            });

            renderSkills();
        }

        function renderSkills() {
    const list = document.getElementById("skillsList");
    list.innerHTML = "";

    selectedSkills.forEach((s, index) => {
        const div = document.createElement("div");
        div.className = "skill-tag";

        div.innerHTML = `
            ${s.name} (lvl ${s.level})
            <button onclick="removeSkill(${index})">×</button>
        `;

        list.appendChild(div);
    });
}

        function removeSkill(index) {
            selectedSkills.splice(index, 1);
            renderSkills();
        }

        async function getCoordinates(address) {
            const res = await fetch(
                "https://nominatim.openstreetmap.org/search?format=json&q="
                + encodeURIComponent(address)
            );

            const data = await res.json();

            if (data.length === 0) {
                const msg = document.getElementById("msg");
				msg.innerHTML = "<div class='error'>Адрес не найден</div>";
                return null;
            }

            return {
                lat: parseFloat(data[0].lat),
                lon: parseFloat(data[0].lon)
            };
        }


        function searchSkills() {
    const query = document.getElementById("skillInput").value.toLowerCase();
    const suggestions = document.getElementById("suggestions");

    suggestions.innerHTML = "";

    if (!query) return;

    const filtered = allSkills
        .filter(s => s.name.toLowerCase().includes(query))
        .slice(0, 5);

    filtered.forEach(s => {
        const div = document.createElement("div");
        div.textContent = s.name;

        div.onclick = () => {
            document.getElementById("skillInput").value = s.name;
            suggestions.innerHTML = "";
        };

        suggestions.appendChild(div);
    });
}

        async function createVacancy() {
    const btn = document.getElementById("createBtn");
    const msg = document.getElementById("msg");

    msg.innerHTML = "";

    const title = document.getElementById("title").value.trim();

    if (!title) {
        msg.innerHTML = "<div class='error'>Введите название</div>";
        return;
    }

    btn.disabled = true;
    btn.innerText = "Создание...";

    const coords = await getCoordinates(document.getElementById("city").value);
    if (!coords) {
        btn.disabled = false;
        return;
    }

    const currentUser = JSON.parse(localStorage.getItem("user"));

    try {
        const res = await fetch(
            `/api/Vacancy?userId=${currentUser.id}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: title,
                    description: "Описание",
                    city: document.getElementById("city").value,
                    latitude: coords.lat,
                    longitude: coords.lon,
                    salaryFrom: Number(document.getElementById("salaryFrom").value) || null,
                    salaryTo: Number(document.getElementById("salaryTo").value) || null,
                    workFormat: Number(document.getElementById("workFormat").value),
                    employmentType: Number(document.getElementById("employmentType").value),
                    skills: selectedSkills.map(s => ({
                        skillId: s.skillId,
                        level: s.level,
                        yearsOfExperience: s.yearsOfExperience,
                        isRequired: s.isRequired
                    }))
                })
            }
        );

        if (res.ok) {
            msg.innerHTML = "<div class='success'>Создано</div>";
            setTimeout(() => location.href = "/index.html", 800);
        } else {
            msg.innerHTML = `<div class='error'>${await res.text()}</div>`;
        }

    } catch {
        msg.innerHTML = "<div class='error'>Ошибка сети</div>";
    }

    btn.disabled = false;
    btn.innerText = "Создать вакансию";
}
