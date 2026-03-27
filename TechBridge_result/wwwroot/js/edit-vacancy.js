
		let currentUser = JSON.parse(localStorage.getItem("user"));

if (!currentUser) {
    window.location.href = "/login.html";
}
		console.log(currentUser)
        const params = new URLSearchParams(window.location.search);
        const vacancyId = params.get("id");

        let selectedSkills = [];

        async function loadVacancy() {
            const res = await fetch(`/api/vacancy/${vacancyId}`);
            const v = await res.json();
            document.getElementById("address").value = v.address ?? "";
            document.getElementById("hoursPerDay").value = v.hoursPerDay ?? "";
            document.getElementById("startTime").value = v.startTime ?? "";
            document.getElementById("currency").value = v.currency ?? 0;
            document.getElementById("workFormat").value = v.workFormat ?? 0;
            document.getElementById("employmentType").value = v.employmentType ?? 0;
            document.getElementById("title").value = v.title;
            document.getElementById("description").value = v.description;
            document.getElementById("salaryFrom").value = v.salaryFrom;
            document.getElementById("salaryTo").value = v.salaryTo;
            document.getElementById("city").value = v.city;

            // навыки
            selectedSkills = (v.skills ?? []).map(s => ({
                skillId: s.skillId,
                name: s.skill.name,
                level: s.level,
                yearsOfExperience: s.yearsOfExperience,
                isRequired: s.isRequired
            }));

            renderSkills();
        }


        async function addSkill() {
            const name = document.getElementById("skillInput").value;

            if (!name) {
                alert("Введите навык");
                return;
            }

            const res = await fetch("/api/skill", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    Name: name,
                    Category: Number(document.getElementById("skillCategory").value)
                })
            });

            const skill = await res.json();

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
            const categories = [
                "IT", "Engineering", "Construction", "Finance", "Law",
                "Marketing", "Sales", "Recruiting", "Education",
                "Medicine", "Logistics", "Service"
            ];
            selectedSkills.forEach((s, index) => {
                const li = document.createElement("li");
                li.innerHTML = `

            ${s.name} (${categories[s.category]})
            (lvl ${s.level}, ${s.yearsOfExperience} лет)
            ${s.isRequired ? "обязательный" : ""}
            <button onclick="removeSkill(${index})">❌</button>
`;
                list.appendChild(li);
            });
        }

        function removeSkill(index) {
            selectedSkills.splice(index, 1);
            renderSkills();
        }

        let allSkills = [];
        async function getCoordinates(address) {
            const res = await fetch(
                "https://nominatim.openstreetmap.org/search?format=json&q="
                + encodeURIComponent(address)
            );

            const data = await res.json();

            if (data.length === 0) {
                alert("Адрес не найден");
                return null;
            }

            return {
                lat: parseFloat(data[0].lat),
                lon: parseFloat(data[0].lon)
            };
        }

        async function loadSkills() {
            const res = await fetch("/api/skill");
            const data = await res.json();

            allSkills = data;
        }

        loadSkills();


        function searchSkills() {
            const query = document.getElementById("skillInput").value.toLowerCase();
            const suggestions = document.getElementById("suggestions");

            suggestions.innerHTML = "";

            if (!query || query.length < 2) return;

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

        async function updateVacancy() {
            const userId = currentUser.id;

            const data = {
                id: vacancyId,
                title: document.getElementById("title").value,
                description: document.getElementById("description").value,
                city: document.getElementById("city").value,

                salaryFrom: Number(document.getElementById("salaryFrom").value),
                salaryTo: Number(document.getElementById("salaryTo").value),
                currency: Number(document.getElementById("currency").value),
                workFormat: Number(document.getElementById("workFormat").value),
                address: document.getElementById("address").value,

                employmentType: Number(document.getElementById("employmentType").value),
                hoursPerDay: document.getElementById("hoursPerDay").value
                    ? Number(document.getElementById("hoursPerDay").value)
                    : null,

                startTime: document.getElementById("startTime").value || null,

                skills: selectedSkills.map(s => ({
    skillId: s.skillId,
    level: s.level,
    yearsOfExperience: s.yearsOfExperience,
    isRequired: s.isRequired
}))
            };
            console.log(data);
            const res = await fetch(`/api/vacancy/${vacancyId}?userId=${userId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            if (!res.ok) {
                alert("Ошибка");
                return;
            }

            alert("Обновлено");
        }

        loadVacancy();
