
        const Roles = {
            Candidate: 0,
            Recruiter: 1,
            Admin: 2
        };

        document.getElementById("role").addEventListener("change", function () {
            const role = this.value;

            const registerBtn = document.getElementById("registerBtn");

            if (Number(role) === Roles.Admin) {
                registerBtn.disabled = true;
                registerBtn.innerText = "Регистрация запрещена";
            } else {
                registerBtn.disabled = false;
                registerBtn.innerText = "Регистрация";
            }

            // показываем поле компании только для рекрутёра
            if (Number(role) === Roles.Recruiter) {
                document.getElementById("company").style.display = "block";
            } else {
                document.getElementById("company").style.display = "none";
            }
        });


        async function login() {
    const btn = document.getElementById("loginBtn");
    const msg = document.getElementById("msg");

    msg.innerHTML = "";

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
        msg.innerHTML = "<div class='error'>Введите email и пароль</div>";
        return;
    }

    btn.disabled = true;
    btn.innerText = "Вход...";

    try {
        const selectedRole = document.getElementById("role").value;

        const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: email,
                password: password,
                role: Number(selectedRole)
            })
        });

        const text = await res.text();

        if (res.ok) {
            const user = JSON.parse(text);

            localStorage.setItem("user", JSON.stringify(user));

            msg.innerHTML = "<div class='success'>Успешный вход</div>";

            setTimeout(() => {
                if (user.role === 2) {
                    window.location.href = "/admin.html";
                } else {
                    window.location.href = "/index.html";
                }
            }, 500);

        } else {
            msg.innerHTML = `<div class='error'>${text}</div>`;
        }

    } catch {
        msg.innerHTML = "<div class='error'>Ошибка сети</div>";
    }

    btn.disabled = false;
    btn.innerText = "Войти";
}


        async function register() {
    const btn = document.getElementById("registerBtn");
    const msg = document.getElementById("msg");

    msg.innerHTML = "";

    const role = document.getElementById("role").value;

    if (Number(role) === Roles.Admin) {
        msg.innerHTML = "<div class='error'>Нельзя зарегистрировать администратора</div>";
        return;
    }

    btn.disabled = true;
    btn.innerText = "Регистрация...";

    try {
        const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: document.getElementById("email").value,
                password: document.getElementById("password").value,
                role: Number(role),
                fullName: document.getElementById("fullName").value,
                company: document.getElementById("company").value
            })
        });

        const text = await res.text();

        if (res.ok) {
            msg.innerHTML = "<div class='success'>Зарегистрирован</div>";
        } else {
            msg.innerHTML = `<div class='error'>${text}</div>`;
        }

    } catch {
        msg.innerHTML = "<div class='error'>Ошибка сети</div>";
    }

    btn.disabled = false;
    btn.innerText = "Регистрация";
}

document.getElementById("email").focus();	
document.addEventListener("keydown", e => {
    if (e.key === "Enter") login();
});
		