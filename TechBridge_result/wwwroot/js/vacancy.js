        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get("id");

        async function load() {
    const res = await fetch("/api/vacancy/" + id);
    const data = await res.json();

    document.getElementById("title").innerText = data.title;

    const skillsHtml = (data.skills || [])
        .map(s => `<span class="skill">${s.skill.name} (lvl ${s.level})</span>`)
        .join("");

    document.getElementById("content").innerHTML = `
        <div class="section"><b>Компания:</b> ${data.company}</div>
        <div class="section"><b>Город:</b> ${data.city}</div>
        <div class="section"><b>Описание:</b><br>${data.description}</div>

        <div class="section">
            <b>Навыки:</b>
            <div class="skills">${skillsHtml || "Нет"}</div>
        </div>
    `;
}

async function apply() {
    const msg = document.getElementById("msg");

    msg.innerHTML = "";

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
        msg.innerHTML = "<div class='error'>Нужно войти</div>";
        return;
    }

    try {
        const res = await fetch(`/api/application`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                vacancyId: id,
                candidateId: user.id
            })
        });

        if (res.ok) {
            msg.innerHTML = "<div class='success'>Отклик отправлен</div>";
        } else {
            msg.innerHTML = "<div class='error'>Ошибка</div>";
        }

    } catch {
        msg.innerHTML = "<div class='error'>Ошибка сети</div>";
    }
}

        load();