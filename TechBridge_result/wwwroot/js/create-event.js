
        const editId = localStorage.getItem("editEventId");
        const currentUser = JSON.parse(localStorage.getItem("user"));

        async function loadEventForEdit() {
            if (!editId) return;

            const res = await fetch("/api/event");

            if (!res.ok) return;

            const data = await res.json();

            const e = data.find(x => x.id == editId);

            if (!e) return;

            document.getElementById("title").value = e.title ?? "";
            document.getElementById("desc").value = e.description ?? "";
            document.getElementById("location").value = e.location ?? "";
            document.getElementById("link").value = e.link ?? "";
            document.getElementById("start").value = e.startAt?.slice(0, 16) ?? "";
            document.getElementById("hours").value = e.durationHours ?? 0;
            document.getElementById("minutes").value = e.durationMinutes ?? 0;
        }

        loadEventForEdit();

        async function createEventHandler() {
    const btn = document.getElementById("submitBtn");
    const msg = document.getElementById("msg");

    msg.innerHTML = "";

    const title = document.getElementById("title").value.trim();

    if (!title) {
        msg.innerHTML = "<div class='error'>Введите название</div>";
        return;
    }

    btn.disabled = true;
    btn.innerText = "Сохранение...";

    const dto = {
        title: title,
        description: document.getElementById("desc").value,
        location: document.getElementById("location").value,
        link: document.getElementById("link").value,
        startAt: document.getElementById("start").value,
        durationHours: Number(document.getElementById("hours").value),
        durationMinutes: Number(document.getElementById("minutes").value),
        userId: currentUser.id
    };

    const url = editId
        ? `/api/event?id=${editId}`
        : "/api/event";

    const method = editId ? "PUT" : "POST";

    try {
        const res = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dto)
        });

        if (res.ok) {
            msg.innerHTML = "<div class='success'>Сохранено</div>";

            setTimeout(() => {
                window.location.href = "index.html";
            }, 800);
        } else {
            msg.innerHTML = `<div class='error'>${await res.text()}</div>`;
        }
    } catch {
        msg.innerHTML = "<div class='error'>Ошибка сети</div>";
    }

    btn.disabled = false;
    btn.innerText = "Создать";
}
