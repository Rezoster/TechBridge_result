        let currentUser = JSON.parse(localStorage.getItem("user"));

        if (!currentUser) {
            window.location.href = "/login.html";
        }

        const userId = currentUser.id;

        async function loadMyEvents() {
            const res = await fetch("/api/event");

            if (!res.ok) return;

            const data = await res.json();

            const container = document.getElementById("myEvents");
            container.innerHTML = "";

            data
                .filter(e => e.userId === currentUser.id) 
                .forEach(e => {
                    const div = document.createElement("div");

                    div.innerHTML = `
                                                    <b>${e.title}</b><br>
                                                    ${e.description}<br>

                                                    <button onclick="editEvent(${e.id})">✏️</button>
                                                    <button onclick="deleteEvent(${e.id})">❌</button>
                                                    <hr>
                                                `;

                    container.appendChild(div);
                });
        }

        loadMyEvents();

        async function loadCandidates(vacancyId) {
            const res = await fetch(`/api/application/vacancy/${vacancyId}/candidates`);
            const data = await res.json();

            renderCandidates(data);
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

        applyPhoneMask(document.getElementById("phone"));

        function renderCandidates(data) {
            const container = document.getElementById("candidates");
            container.innerHTML = "";

            data.forEach(c => {

                const skills = c.skills
                    .map(s => `<span class="skill">${s.name} (${s.level})</span>`)
                    .join(" ");

                const div = document.createElement("div");

                div.innerHTML = `
                                        <b>${c.email}</b><br>
                                        <b>Статус:</b> ${c.status}<br>

                                        <b>О себе:</b><br>
                                        ${c.about ?? "—"}<br>

                                        <b>Телефон:</b><br>
                                        ${c.phone ?? "Скрыт"}<br>

                                        <b>Навыки:</b><br>
                                        ${skills || "Нет"}<br>

                                        <hr>
                                    `;

                container.appendChild(div);
            });
        }

        async function loadApplications() {
            const userId = currentUser.id;

            const res = await fetch(`/api/application/recruiter/${userId}`);
            const data = await res.json();

            console.log("APPLICATIONS:", data);

            const container = document.getElementById("applications");
            container.innerHTML = "";

            data.forEach(a => {
                const div = document.createElement("div");

                let chatButton = "";

                if (a.status == 2 || a.status == 3) {
                    chatButton = `<button onclick="openChat(${a.id}, ${a.candidateId})">💬 Чат</button>`;
                }

                div.classList.add("card");

                div.innerHTML = `
    <b>${a.candidateName}</b>
    <div>${a.vacancyTitle}</div>
    <div>Статус: ${a.status}</div>

                        ${a.candidatePhone
                        ? `<b>Телефон:</b>
                            <a href="tel:${a.candidatePhone}">${a.candidatePhone}</a><br>`
                    : `<i>Телефон скрыт</i><br>`}

                        ${chatButton}

                        <button onclick="setStatus(${a.id}, 1)">Отказать</button>
                        <button onclick="setStatus(${a.id}, 2)">Собеседование</button>
                        <button onclick="setStatus(${a.id}, 3)">Принять</button>
                        <hr>
                    `;

                container.appendChild(div);
            });
        }

        async function setStatus(applicationId, status) {
            const res = await fetch('/api/application/update-status', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    applicationId: applicationId,
                    status: status
                })
            });

            if (res.ok) {
                loadApplications();
            }
        }

        async function loadProfile() {
            const res = await fetch(`/api/profile/${userId}`);
            const user = await res.json();
            console.log(user.companyEntity);

            console.log("COMPANY:", user.companyEntity);

            console.log(user);

            document.getElementById("companyBlock").innerHTML = `
                                                                        <h3>Компания</h3>

                                                                        <input id="name"
                                                                            value="${user.companyEntity?.name ?? ""}"
                                                                            placeholder="Название">

                                                                        <select id="size">
                                                                            <option value="0">Малая</option>
                                                                            <option value="1">Средняя</option>
                                                                            <option value="2">Крупная</option>
                                                                        </select><br>

                                                                        <input id="founded" type="number"  placeholder="Год основания"><br>
                                                                        <input id="location" placeholder="Где находится"><br>

                                                                        <textarea id="desc" placeholder="Описание (200)"></textarea><br>

                                                                        <button onclick="saveCompany()">Сохранить</button>
`;
            const company = user.companyEntity;

            if (!company) return;
            document.getElementById("phone").value = user.phone ?? "";
            document.getElementById("name").value = company.name ?? "";
            document.getElementById("size").value = company.size ?? 0;
            document.getElementById("founded").value = company.founded ?? "";
            document.getElementById("location").value = company.location ?? "";
            document.getElementById("desc").value = company.description ?? "";
        }

        async function savePhone() {
            const phone = document.getElementById("phone").value;

            const res = await fetch(`/api/profile/phone?userId=${currentUser.id}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(phone)
            });

            if (res.ok) {
                alert("Телефон сохранён");
            }
        }

        async function saveCompany() {
            const data = {
                name: document.getElementById("name").value,
                size: Number(document.getElementById("size").value),
                founded: Number(document.getElementById("founded").value) || 0,
                location: document.getElementById("location").value,
                description: document.getElementById("desc").value
            };

            console.log("DATA:", data);

            const res = await fetch(`/api/profile/company?userId=${currentUser.id}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            if (!res.ok) {
                const text = await res.text();
                alert("Ошибка: " + text);
                return;
            }

            alert("Компания сохранена");
            loadProfile();
        }

        async function deleteEvent(id) {
            const res = await fetch(`/api/event/${id}?userId=${currentUser.id}`, {
                method: "DELETE"
            });

            if (res.ok) {
                loadMyEvents();
            }
        }

        function editEvent(id) {
            localStorage.setItem("editEventId", id);
            window.location.href = "create-event.html";
        }

        async function loadVacancies() {
            const res = await fetch(`/api/profile/my-vacancies/${userId}`);
            const data = await res.json();

            const list = document.getElementById("vacancies");
            list.innerHTML = "";

            data.forEach(v => {
                const li = document.createElement("li");

                li.innerHTML = `
                        <b>${v.title}</b> (${v.city})<br>
                        ${v.salaryFrom} - ${v.salaryTo}
                        <br>
                        <a href="edit-vacancy.html?id=${v.id}">Редактировать</a>

                        <button onclick="loadCandidates(${v.id})">Кандидаты</button>
                    `;

                list.appendChild(li);
            });
        }

        let currentApplicationId = null;
        let otherUserId = null;

        function openChat(applicationId, candidateId) {
    currentApplicationId = applicationId;
    otherUserId = candidateId;

    lastMessageId = null;

    const chat = document.getElementById("chat");
    chat.innerHTML = "";

    document.getElementById("chatBlock").style.display = "block";

    loadMessages();
}

        let lastMessageId = null;
let isLoading = false;

async function loadMessages() {
    if (!currentApplicationId || isLoading) return;

    isLoading = true;

    const res = await fetch(`/api/message/${currentApplicationId}`);
    const data = await res.json();

    const chat = document.getElementById("chat");

    data.forEach(m => {
        if (m.id === lastMessageId) return;

        const div = document.createElement("div");
        div.classList.add("message");

        if (m.senderId === userId) {
            div.classList.add("my");
        } else {
            div.classList.add("other");
        }

        div.innerText = m.text;

        chat.appendChild(div);

        lastMessageId = m.id;
    });

    chat.scrollTop = chat.scrollHeight;

    isLoading = false;
}

        async function sendMessage() {
    const input = document.getElementById("messageInput");
    const text = input.value.trim();

    if (!text) return;

    input.value = "";

    await fetch('/api/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            applicationId: currentApplicationId,
            senderId: userId,
            receiverId: otherUserId,
            text
        })
    });

    loadMessages();
}

        setInterval(() => {
    if (currentApplicationId) {
        loadMessages();
    }
}, 2000);

        loadProfile();
        loadVacancies();
        loadApplications();