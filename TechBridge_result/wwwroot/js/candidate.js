
        let currentUser = JSON.parse(localStorage.getItem("user"));
        let userId = currentUser.id;

        let allSkills = [];
        let mySkills = [];

        const categories = [
            "IT", "Engineering", "Construction", "Finance", "Law",
            "Marketing", "Sales", "Recruiting", "Education",
            "Medicine", "Logistics", "Service"
        ];

        async function init() {
            await loadAllSkills();
            await loadProfile();
            await loadFavorites();
            await loadPhone();
            await loadApplications();
            await loadFavoriteEvents();
        }

        applyPhoneMask(document.getElementById("phone"));

        if (!userId) {
            window.location.href = "/login.html";
        } else {
            init();
        }

        async function loadFavoriteEvents() {
            const res = await fetch(`/api/favoriteevent/${currentUser.id}`);

            if (!res.ok) return;

            const data = await res.json();

            const container = document.getElementById("favEvents");
            container.innerHTML = "";

            data.forEach(e => {
                const div = document.createElement("div");

                div.innerHTML = `
                            <b>${e.title}</b><br>
                            <b>${e.description}</b><br>
                            ${new Date(e.startAt).toLocaleString()}
                            <hr>
                        `;

                container.appendChild(div);
            });
        }

        async function savePhone() {
            const phone = document.getElementById("phone").value;

            const res = await fetch(`/api/profile/phone?userId=${currentUser.id}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(phone)
            });

            if (res.ok) {
                alert("Сохранено");
            }
        }

        async function loadPhone() {
            const res = await fetch(`/api/profile/${currentUser.id}`);

            if (!res.ok) return;

            const user = await res.json();

            document.getElementById("phone").value = user.phone ?? "";
        }

        async function loadFavorites() {
            const res = await fetch(`/api/favorite/${currentUser.id}`);

            if (!res.ok) return;

            const data = await res.json();

            const container = document.getElementById("favorites");
            container.innerHTML = "";

            data.forEach(v => {
                const div = document.createElement("div");

                div.classList.add("card");

                div.innerHTML = `
    <b>${v.title}</b>
    <div>${v.city}</div>
    <div>${v.salaryFrom} - ${v.salaryTo}</div>
                                    ${v.salaryFrom} - ${v.salaryTo}<br>
                                    <a href="vacancy.html?id=${v.id}">Открыть</a>
                                    <button onclick="removeFavorite(${v.id})">❌</button>
                                    <hr>
                                `;

                container.appendChild(div);
            });
        }

        async function removeFavorite(vacancyId) {
            const res = await fetch(`/api/favorite?userId=${currentUser.id}&vacancyId=${vacancyId}`, {
                method: "DELETE"
            });

            if (res.ok) {
                loadFavorites();
            }
        }

        async function loadAllSkills() {
            const res = await fetch("/api/skill");
            allSkills = await res.json();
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

        async function loadProfile() {
            const res = await fetch(`/api/profile/${userId}`);
            const user = await res.json();

            console.log("USER:", user);

            document.getElementById("about").value = user.about ?? "";

            mySkills = (user.skills ?? []).map(s => ({
                skillId: s.skillId,
                name: s.name,
                level: s.level,
                isLearning: s.isLearning ?? false
            }));

            renderSkills({ skills: mySkills });
        }

        async function saveAbout() {
            const about = document.getElementById("about").value;

            await fetch(`/api/profile/about?userId=${userId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(about)
            });

            alert("Сохранено");
        }

        async function saveSkills() {
            const res = await fetch(`/api/profile/skills?userId=${userId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(mySkills.map(s => ({
                    skillId: s.skillId,
                    level: s.level,
                    isLearning: s.isLearning
                })))
            });

            if (res.ok) {
                alert("Навыки сохранены");
            } else {
                const text = await res.text();
                alert("Ошибка: " + text);
            }
        }

        async function addSkill() {
            const input = document.getElementById("skillInput").value.toLowerCase();

            if (!input) {
                alert("Введите навык");
                return;
            }

            const found = allSkills.find(s =>
                s.name.toLowerCase() === input
            );

            if (!found) {
                alert("Такого навыка не существует");
                return;
            }

            const exists = mySkills.some(s => s.skillId === (found.id ?? found.Id));
            if (exists) {
                alert("Навык уже добавлен");
                return;
            }

            mySkills.push({
                skillId: found.id ?? found.Id,
                name: found.name ?? found.Name,
                level: Number(document.getElementById("skillLevel").value),
                isLearning: !!document.getElementById("isLearning").checked
            });

            renderSkills({ skills: mySkills });
        }

        function applyPhoneMask(input) {
            input.addEventListener("input", () => {
                let x = input.value.replace(/\D/g, "").slice(0, 12);

                let formatted = "+";

                if (x.length > 0) formatted += x.substring(0, 3);
                if (x.length >= 4) formatted += "-" + x.substring(3, 5);
                if (x.length >= 6) formatted += "-" + x.substring(5, 8);
                if (x.length >= 9) formatted += "-" + x.substring(8, 10);
                if (x.length >= 11) formatted += "-" + x.substring(10, 12);

                input.value = formatted;
            });
        }

        function renderSkills(data) {
            const list = document.getElementById("skillsList");
            list.innerHTML = "";

            const skills = data.skills || [];

            skills.forEach((s, index) => {
                const li = document.createElement("li");

                li.innerHTML = `
                        ${s.name} (lvl ${s.level})
                        <button onclick="removeSkill(${index})">❌</button>
                        ${s.isLearning ? " 📘 изучает" : ""}
                    `;

                list.appendChild(li);
            });
        }

        function removeSkill(index) {
            mySkills.splice(index, 1);
            renderSkills({ skills: mySkills });
        }

        async function loadMyApplications() {
            const res = await fetch(`/api/application/user-full/${currentUser.id}`);
            const data = await res.json();

            console.log("MY APPS:", data);
        }

        loadApplications();

        async function loadApplications() {
            const userId = currentUser.id;

            const res = await fetch(`/api/application/user-full/${userId}`);
            const apps = await res.json();

            const container = document.getElementById("applications");
            container.innerHTML = "";

            apps.forEach(a => {
                const v = a.vacancy;

                const div = document.createElement("div");

                let chatButton = "";

                if (a.status == 2 || a.status == 3) {
                    chatButton = `<button onclick="openChat(${a.id}, ${v.recruiterId})">💬 Чат</button>`;
                }

                div.innerHTML = `
                                <b>${v.title}</b> (${v.city})<br>
                                ${v.salaryFrom} - ${v.salaryTo}<br>

                                ${v.recruiterPhone
                        ? `<b>Телефон рекрутера:</b>
                            <a href="tel:${v.recruiterPhone}">${v.recruiterPhone}</a><br>`
                        : `<i>Телефон скрыт</i><br>`}

                             ${chatButton}

                                <a href="vacancy.html?id=${v.id}">Открыть</a>
                                <hr>
                            `;

                container.appendChild(div);
            });
        }

        function openVacancy(id) {
            window.location.href = "/vacancy.html?id=" + id;
        }

        let currentApplicationId = null;
        let otherUserId = null;

        function openChat(applicationId, recruiterId) {
            currentApplicationId = applicationId;
            otherUserId = recruiterId;

            document.getElementById("chatBlock").style.display = "block";

            loadMessages();
        }

        async function loadMessages() {
            if (!currentApplicationId) return;

            try {
                const res = await fetch(`/api/message/${currentApplicationId}`);

                if (!res.ok) {
                    console.error("Ошибка API:", await res.text());
                    return;
                }

                const data = await res.json();

                const chat = document.getElementById("chat");
                chat.innerHTML = "";

                data.forEach(m => {
                    const div = document.createElement("div");

div.classList.add("message");

if (m.senderId === userId) {
    div.classList.add("my");
    div.innerText = m.text;
} else {
    div.classList.add("other");
    div.innerText = m.text;
}

chat.appendChild(div);
                });
            } catch (e) {
                console.error("Ошибка загрузки сообщений", e);
            }
			chat.scrollTop = chat.scrollHeight;
        }

        async function sendMessage() {
            const text = document.getElementById("messageInput").value;

            if (!text) return;

            try {
                const res = await fetch('/api/message', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        applicationId: currentApplicationId,
                        senderId: userId,
                        receiverId: otherUserId,
                        text
                    })
                });

                if (!res.ok) {
                    console.error("Ошибка отправки:", await res.text());
                    return;
                }

                document.getElementById("messageInput").value = "";

                loadMessages();
            } catch (e) {
                console.error("Ошибка отправки", e);
            }
        }

        // автообновление
        setInterval(loadMessages, 2000);
		
    