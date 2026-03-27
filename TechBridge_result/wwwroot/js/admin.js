        async function load() {
            const res = await fetch("/api/admin/recruiters");
            const data = await res.json();

            let html = "";

            data.forEach(u => {
                html += `
                <div>
                    ${u.fullName} (${u.company})
                    <button onclick="approve(${u.id})">Подтвердить</button>
                </div>
            `;
            });

            document.getElementById("list").innerHTML = html;
        }

        async function approve(id) {
            await fetch("/api/admin/approve/" + id, {
                method: "POST"
            });

            load();
        }

        load();
