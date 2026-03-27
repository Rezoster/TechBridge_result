if (!localStorage.getItem("user")) {
    window.location.href = "/login.html";
}

        const categoryColors = {
            0: "#e74c3c", // красный
            1: "#e67e22", // ораньжевый
            2: "#f1c40f", // жёлтый
            3: "#2ecc71", // зелённый
            4: "#1abc9c", // бирюзовый
            5: "#3498db", // синий
            6: "#9b59b6", // purple
            7: "#34495e", // тёмно-синий
            8: "#ff69b4", // розовый
            9: "#8e5c42", // коричневый
            10: "#7f8c8d", // серый
            11: "#000000" // чёрный
        };

        let currentVacancies = [];
        let allSkills = [];
        let selectedSkills = {};
        let currentUser = null;
        currentUser = JSON.parse(localStorage.getItem("user"));

        console.log("CURRENT USER:", currentUser);

        let mySkills = [];
        const Roles = {
            Candidate: 0,
            Recruiter: 1,
            Admin: 2
        };

        async function loadStats() {
            const res = await fetch('/api/home/stats');
            const data = await res.json();

            document.getElementById('usersCount').innerText = data.usersCount;
            document.getElementById('companiesCount').innerText = data.companiesCount;
            document.getElementById('vacanciesCount').innerText = data.vacanciesCount;

            renderCompanies('smallCompanies', data.smallCompanies);
            renderCompanies('mediumCompanies', data.mediumCompanies);
            renderCompanies('largeCompanies', data.largeCompanies);
        }

        function renderCompanies(elementId, companies) {
            const ul = document.getElementById(elementId);
            ul.innerHTML = '';

            companies.forEach(c => {
                const li = document.createElement('li');

                li.innerHTML = `
            <a href="index.html?company=${encodeURIComponent(c.name)}">
                ${c.name} (${c.vacancyCount} вакансий)
            </a>
        `;

                ul.appendChild(li);
            });
        }

        loadStats();

        async function loadSkills() {
            const res = await fetch("/api/skill");
            allSkills = await res.json();
        }

        loadSkills();

        let legendVisible = false;

        function toggleLegend() {
            const btn = document.querySelector("button[onclick='toggleLegend()']");

            if (legendVisible) {
                map.removeControl(legendControl);
                btn.innerText = "🗂 Показать легенду";
            } else {
                legendControl.addTo(map);
                btn.innerText = "❌ Скрыть легенду";
            }

            legendVisible = !legendVisible;
        }

        document.getElementById("skillSearch").addEventListener("input", function () {
            const value = this.value.toLowerCase();

            const results = allSkills.filter(s =>
                s.name.toLowerCase().includes(value)
            );

            renderSkillResults(results);
        });

        function applySort() {
            const sortBy = document.getElementById("sortBy").value;
            const sortOrder = document.getElementById("sortOrder").value;

            let data = [...currentVacancies]; // копия

            if (!sortBy) {
                renderVacancies(data);
                return;
            }

            data.sort((a, b) => {

                if (sortBy === "date") {
                    const d1 = new Date(a.createdAt);
                    const d2 = new Date(b.createdAt);
                    return sortOrder === "desc" ? d2 - d1 : d1 - d2;
                }

                if (sortBy === "salary") {
                    const s1 = a.salaryTo ?? a.salaryFrom ?? 0;
                    const s2 = b.salaryTo ?? b.salaryFrom ?? 0;
                    return sortOrder === "desc" ? s2 - s1 : s1 - s2;
                }

                if (sortBy === "match") {
                    const m1 = calculateMatch(a);
                    const m2 = calculateMatch(b);
                    return sortOrder === "desc" ? m2 - m1 : m1 - m2;
                }

                return 0;
            });

            renderVacancies(data);
        }

        function renderSkillResults(skills) {
            const container = document.getElementById("skillResults");
            container.innerHTML = "";

            skills.forEach(s => {
                const div = document.createElement("div");
                div.innerText = s.name;
                div.className = "skill-option";

                div.onclick = () => toggleSkill(s.id);

                container.appendChild(div);
            });
        }

        function toggleSkill(skillId) {
            if (!selectedSkills[skillId]) {
                selectedSkills[skillId] = "include"; // +
            } else if (selectedSkills[skillId] === "include") {
                selectedSkills[skillId] = "exclude"; // -
            } else {
                delete selectedSkills[skillId]; // убрать
            }

            renderSelectedSkills();
        }

        function renderSelectedSkills() {
            const container = document.getElementById("selectedSkills");
            container.innerHTML = "";

            Object.keys(selectedSkills).forEach(id => {
                const skill = allSkills.find(s => s.id == id);
                const type = selectedSkills[id];

                const span = document.createElement("span");

                span.className = "skill " + type;
                span.innerText = (type === "include" ? "+ " : "- ") + skill.name;

                span.onclick = () => toggleSkill(id);

                container.appendChild(span);
            });
        }

        function getChecked(className) {
            return Array.from(document.querySelectorAll("." + className + ":checked"))
                .map(x => parseInt(x.value));
        }

        async function applyFilter() {

            const includeSkillIds = [];
            const excludeSkillIds = [];


            Object.keys(selectedSkills).forEach(id => {
                if (selectedSkills[id] === "include")
                    includeSkillIds.push(parseInt(id));
                else
                    excludeSkillIds.push(parseInt(id));
            });

            const filter = {
                includeSkillIds: includeSkillIds,
                excludeSkillIds: excludeSkillIds,

                includeWorkFormats: getChecked("wf-include"),
                excludeWorkFormats: [],

                includeEmploymentTypes: getChecked("emp-include"),
                excludeEmploymentTypes: [],

                minSalary: parseInt(document.getElementById("minSalary").value) || null,
                maxSalary: parseInt(document.getElementById("maxSalary").value) || null,

                categoryId: null
            };

            console.log("FILTER:", filter);

            const res = await fetch("/api/vacancy/filter", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(filter)
            });

            const text = await res.text();
            console.log("SERVER:", text);

            const data = JSON.parse(text);

            currentVacancies = data;
            renderVacancies(data);

            closeFilter();
        }

        function openFilter() {
            document.getElementById("filterModal").style.display = "block";
        }

function renderVacancies(data) {
    const list = document.getElementById("list");
    list.innerHTML = "";

    const currencyMap = {
        0: "BYN",
        1: "$",
        2: "₽"
    };

    data.forEach(v => {

        const currency = currencyMap[v.currency] ?? "";

        let salaryText = "";
        if (!v.salaryFrom && !v.salaryTo)
            salaryText = "Договорная";
        else if (!v.salaryFrom)
            salaryText = "До " + v.salaryTo + " " + currency;
        else if (!v.salaryTo)
            salaryText = "От " + v.salaryFrom + " " + currency;
        else
            salaryText = v.salaryFrom + " - " + v.salaryTo + " " + currency;

        const created = new Date(v.createdAt).toLocaleDateString();

        const div = document.createElement("div");
        div.className = "vacancy-card";

        div.innerHTML = `
            <h3>${v.title}</h3>
            <div class="company">${v.company ?? ""}</div>
            <div class="city">${v.city}</div>

            <div class="salary">${salaryText}</div>

            <div class="meta">
                👁 ${v.applicationsCount ?? 0} откликов · ${created}
            </div>

            ${renderSkillsPreview(v.skills)}

            <div class="actions">
                ${Number(role) === Roles.Candidate ? `
                    <button onclick="apply(${v.id})">Отклик</button>
                    <button onclick="addFavorite(${v.id})">⭐</button>
                ` : ""}
            </div>
        `;

        list.appendChild(div);
    });
}

        function closeFilter() {
            document.getElementById("filterModal").style.display = "none";
        }

        async function loadEvents() {
            const res = await fetch("/api/event");

            if (!res.ok) return;

            const data = await res.json();

            const container = document.getElementById("events");
            container.innerHTML = "";

            data.forEach(e => {
                const div = document.createElement("div");

                div.className = "vacancy-card";

                div.innerHTML = `
                                                                                                    <b>${e.title}</b><br>
                                                                                                    ${e.description}<br>
                                                                                                    ${e.location ?? e.link}<br>
                                                                                                    ${new Date(e.startAt).toLocaleString()}<br>
                                                                                                    Длительность: ${e.durationHours}ч ${e.durationMinutes}м<br>

                                                                                                    <button onclick="addEventFavorite(${e.id})">⭐</button>
                                                                                                    <hr>
                                                                                                `;

                container.appendChild(div);
            });
        }

        async function addEventFavorite(eventId) {
            const res = await fetch("/api/favoriteevent", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userId: currentUser.id,
                    eventId: eventId
                })
            });

            if (res.ok) {
                console.log("Добавлено");
            }
        }

        async function toggleNotifications() {
            const box = document.getElementById("notifBox");
            if (!box) return;

            if (box.style.display === "none") {
                box.style.display = "block";
                await loadNotifications();
            } else {
                box.style.display = "none";
            }
        }

        async function loadNotifications() {
            const res = await fetch(`/api/application/notifications/${currentUser.id}`);

            if (!res.ok) return;

            const data = await res.json();
            console.log("NOTIFICATIONS:", data);

            const box = document.getElementById("notifBox");
            box.innerHTML = "";

            data.forEach(n => {
                const div = document.createElement("div");
                div.innerText = n.text;
                div.style.borderBottom = "1px solid #eee";
                div.style.padding = "5px";
                div.style.cursor = "pointer";

                div.onclick = () => {
                    if (Number(role) === Roles.Candidate) {
                        window.location.href = "/candidate.html";
                    } else if (Number(role) === Roles.Recruiter) {
                        window.location.href = "/recruiter.html";
                    }
                };

                box.appendChild(div);
            });
        }

        function goToCandidate() {
            window.location.href = "/candidate.html";
        }

        function goToRecruiter() {
            window.location.href = "recruiter.html";
        }

        function goToCreateVacancy() {
            if (Number(role) !== Roles.Recruiter) {
                console.log("Только рекрутер может создавать вакансии");
                return;
            }

            window.location.href = "/create-vacancy.html";
        }
        let role = null;

function toggleMap() {
    const mapDiv = document.getElementById("map");

    mapDiv.classList.toggle("fullscreen");

    requestAnimationFrame(() => {
        map.invalidateSize();
    });
}

        function calculateMatch(vacancy) {
            if (!vacancy.skills || vacancy.skills.length === 0)
                return 0;

            const main = vacancy.skills.filter(s => s.isRequired);
            const extra = vacancy.skills.filter(s => !s.isRequired);

            let mainMatch = 0;
            let extraMatch = 0;

            main.forEach(s => {
                const name = s.skill?.name ?? s.skill?.Name;
                if (mySkills.includes(name))
                    mainMatch++;
            });

            extra.forEach(s => {
                const name = s.skill?.name ?? s.skill?.Name;
                if (mySkills.includes(name))
                    extraMatch++;
            });

            // ключевой фикс
            if (extra.length === 0) {
                return Math.round((mainMatch / (main.length || 1)) * 100);
            }

            const percent =
                (mainMatch / (main.length || 1) * 75) +
                (extraMatch / (extra.length || 1) * 25);

            return Math.round(percent);
        }

        async function loadMySkills() {

            if (!currentUser) {
                console.log("Нет пользователя");
                return;
            }

            const res = await fetch(`/api/profile/${currentUser.id}`);

            if (!res.ok) {
                console.log("Ошибка загрузки профиля");
                return;
            }

            const user = await res.json();

            mySkills = (user.skills ?? []).map(s =>
                s.skill?.name ?? s.skill?.Name
            );

            console.log("MY SKILLS:", mySkills);
        }

        async function init() {
			showVacancies();
            await loadMySkills();
            await loadEvents();
            const res = await fetch("/api/auth/user/" + currentUser.id);
            const user = await res.json();

            role = user.role;

            console.log("REAL ROLE:", role);

            if (Number(role) === Roles.Recruiter) {
                const btn = document.getElementById("createVacancy");
                btn.hidden = false;
                document.getElementById("recruiterBtn").style.display = "inline-block";
                document.getElementById("goCreateEvent").style.display = "block";

                if (user.isApproved) {
                    btn.style.display = "block";
                } else {
                    btn.style.display = "block";
                    btn.disabled = true;
                    btn.innerText = "Вы не подтверждены как рекрутер";
                }
            }

            if (Number(role) === Roles.Candidate) {
                const btn = document.getElementById("candidateCabinet");
                btn.hidden = false;
            }

            loadVacancies();
        }

        if (!currentUser) {
            window.location.href = "/login.html";
        } else {
            init();
        }
        let map = L.map('map', {
            maxZoom: 18
        }).setView([52.3676, 4.9041], 5);
        let legendControl = L.control({ position: "bottomleft" });

        legendControl.onAdd = function (map) {
            const div = L.DomUtil.create("div", "info legend");
            div.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";
            const categoryNames = [
                "IT", "Engineering", "Construction", "Finance",
                "Law", "Marketing", "Sales", "Recruiting",
                "Education", "Medicine", "Logistics", "Service"
            ];

            div.style.background = "white";
            div.style.padding = "10px";
            div.style.border = "1px solid #ccc";
            div.style.borderRadius = "8px";

            Object.keys(categoryColors).forEach(id => {
                const color = categoryColors[id];
                const name = categoryNames[id] || "Category " + id;

                const row = document.createElement("div");

                row.innerHTML = `
                                <span style="
                                    display:inline-block;
                                    width:12px;
                                    height:12px;
                                    background:${color};
                                    border-radius:50%;
                                    margin-right:5px;
                                "></span>
                                ${name}
                            `;

                div.appendChild(row);
            });
            L.DomEvent.disableClickPropagation(div);
            return div;
        };
        let markers = [];
        let markerCluster = L.markerClusterGroup();
        map.addLayer(markerCluster);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(map);

        function renderSkillsPreview(skills) {
            if (!skills || skills.length === 0) return "";

            const main = skills.filter(s => s.isRequired).slice(0, 3);
            const extra = skills.filter(s => !s.isRequired).slice(0, 3);

            function render(list, color) {
                return list.map(s => {
                    const name = s.skill?.name ?? s.skill?.Name;
                    const has = mySkills.includes(name);

                    const bg = has ? "#a5d6a7" : "#ef9a9a"; // зелёный / красный

                    return `
                                                                                                                                                <span style="
                                                                                                                                                    background:${bg};
                                                                                                                                                    color:black;
                                                                                                                                                    padding:4px 10px;
                                                                                                                                                    border-radius:15px;
                                                                                                                                                    margin:3px;
                                                                                                                                                    display:inline-block;
                                                                                                                                                ">
                                                                                                                                                    ${name}
                                                                                                                                                </span>
                                                                                                                                            `;
                }).join("");
            }

            let mainHtml = render(main);
            let extraHtml = render(extra);

            if (skills.filter(s => s.isRequired).length > 3)
                mainHtml += "...";

            if (skills.filter(s => !s.isRequired).length > 3)
                extraHtml += "...";

            return `
				<div style="margin-top:8px;">
					<b>Основные навыки</b>
					<div style="
						border:1px solid #ccc;
						border-radius:8px;
						padding:8px;
						margin-top:4px;
					">
						${mainHtml}
					</div>
				</div>

				<div style="margin-top:10px;">
					<b>Дополнительные навыки</b>
					<div style="
						border:1px solid #ccc;
						border-radius:8px;
						padding:8px;
						margin-top:4px;
					">
						${extraHtml}
					</div>
				</div>
			`;
        }

        async function addFavorite(vacancyId) {
            const res = await fetch("/api/favorite", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userId: currentUser.id,
                    vacancyId: vacancyId
                })
            });

            if (res.ok) {
                console.log("Добавлено в избранное");
            } else {
                const text = await res.text();
                console.log(text);
            }
        }

        async function loadVacancies() {
            const res = await fetch("/api/vacancy");
            const data = await res.json();
            currentVacancies = data;
            renderVacancies(currentVacancies);
            const list = document.getElementById("list");

            markerCluster.clearLayers();
            markers = [];

            const currencyMap = {
                0: "BYN",
                1: "$",
                2: "₽"
            };

            data.forEach(v => {

                let salaryText = "";
                const currency = currencyMap[v.currency] ?? "";

                if (!v.salaryFrom && !v.salaryTo)
                    salaryText = "Договорная";
                else if (!v.salaryFrom)
                    salaryText = "До " + v.salaryTo + " " + currency;
                else if (!v.salaryTo)
                    salaryText = "От " + v.salaryFrom + " " + currency;
                else
                    salaryText = v.salaryFrom + " - " + v.salaryTo + " " + currency;

                //  навыки
                let skillsText = "";
                if (v.skills && v.skills.length > 0) {
                    skillsText = "<br>";
                    v.skills.forEach(s => {
                        skillsText += `${s.skill.name} (${s.level}) `;
                    });
                }

                // список
                const li = document.createElement("li");
                const match = calculateMatch(v);

                li.innerHTML = `
                                                                <b>${v.title}</b> - ${v.company} (${v.city})<br>
                                                                Совпадение: <b>${match}%</b><br>
                                                                Зарплата: ${salaryText}<br>
                                                                Откликов: ${v.applicationsCount}<br>
                                                                Создано: ${new Date(v.createdAt).toLocaleString()}<br>
                                                                ${renderSkillsPreview(v.skills)}
                                                                ${Number(role) === Roles.Candidate
                        ? `<br>
                                                                    <button onclick="apply(${v.id})">Откликнуться</button>
                                                                    <button onclick="addFavorite(${v.id})">⭐</button>
                                                                    `
                        : ""}
                                                            `;
                list.appendChild(li);

                let popupContent = `
                                                                <b>${v.title}</b><br>
                                                                ${v.company}<br>
                                                                ${v.city}<br>
                                                                Зарплата: ${salaryText}
                                                                ${skillsText}
                                                            `;

                if (Number(role) === Roles.Candidate) {
                    popupContent += `<br><button onclick="apply(${v.id})">Откликнуться</button>`;
                    popupContent += `<button onclick="addFavorite(${v.id})">В избранное</button>`;
                }

                let lat = v.latitude ?? 52.3676;
                let lng = v.longitude ?? 4.9041;

                const color = categoryColors[v.categoryId] || "#3498db";

                const icon = L.divIcon({
                    className: "",
                    html: `
                                                <div style="
                                                    background:${color};
                                                    width:14px;
                                                    height:14px;
                                                    border-radius:50%;
                                                    border:2px solid black;
                                                "></div>
                                            `,
                    iconSize: [14, 14]
                });

                const marker = L.marker([lat, lng], { icon });

                marker.bindPopup(popupContent);
                markerCluster.addLayer(marker);
                markers.push(marker);
            });
        }

        async function apply(vacancyId) {

            if (!currentUser) {
                console.log("Ты не авторизован");
                return;
            }

            const res = await fetch("/api/application/apply", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userId: currentUser.id,
                    vacancyId: vacancyId
                })
            });

            if (res.ok) {
                console.log("Отклик отправлен!");
            } else {
                const text = await res.text();
                console.log(text);
            }
        }
		
function showVacancies() {
    document.getElementById("list").style.display = "block";
    document.getElementById("events").style.display = "none";

    document.getElementById("vacBtn").style.background = "#007bff";
    document.getElementById("eventBtn").style.background = "";
}

function showEvents() {
    document.getElementById("list").style.display = "none";
    document.getElementById("events").style.display = "block";

    document.getElementById("eventBtn").style.background = "#007bff";
    document.getElementById("vacBtn").style.background = "";
}
		