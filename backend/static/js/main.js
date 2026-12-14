document.addEventListener("DOMContentLoaded", () => {
    loadServices().catch(error => console.error("Error global en servicios:", error));
    loadProjects().catch(error => console.error("Error global en proyectos:", error));
    loadContactServices().catch(error => console.error("Error global en servicios del formulario:", error));

    const contactForm = document.getElementById("contact-form");
    if (contactForm) {
        contactForm.addEventListener("submit", submitContactForm);
    }
});

// =========================
// SERVICIOS (LISTA)
// =========================
async function loadServices() {
    const container = document.getElementById("services-container");
    if (!container) return;

    try {
        const response = await fetch("/api/services/");

        if (!response.ok) {
            container.innerHTML = "<p>Por el momento no fue posible cargar los servicios.</p>";
            return;
        }

        const result = await response.json();
        const services = Array.isArray(result) ? result : result.results;

        if (!Array.isArray(services) || services.length === 0) {
            container.innerHTML = "<p>Próximamente presentaremos nuestros servicios.</p>";
            return;
        }

        container.innerHTML = services.map(service => `
            <article class="service-card">
                <h3>${escapeHTML(service.name)}</h3>
                <p>${escapeHTML(service.short_description || service.description || "")}</p>
            </article>
        `).join("");

    } catch (error) {
        console.error("Error al cargar servicios:", error);
        container.innerHTML = "<p>Por el momento no fue posible cargar los servicios.</p>";
    }
}

// =========================
// PROYECTOS (LISTA)
// =========================

async function loadProjects() {
    const container = document.getElementById("projects-container");
    if (!container) return;

    try {
        const response = await fetch("/api/projects/");

        if (!response.ok) {
    container.innerHTML = "<p>No fue posible cargar los proyectos.</p>";
    return;

        }

        const result = await response.json();
        const projects = Array.isArray(result) ? result : result.results;

        if (!Array.isArray(projects) || projects.length === 0) {
            container.innerHTML = "<p>Aún no hay proyectos publicados.</p>";
            return;
        }

        container.innerHTML = projects.map(project => {
            const image = project.main_image
                ? `<img src="${escapeHTML(project.main_image)}"
                    alt="${escapeHTML(project.title)}" loading="lazy">`
                : "";

            return `
                <article class="project-card">
                    ${image}
                    <div class="project-card-content">
                        <h3>${escapeHTML(project.title)}</h3>
                        <p>${escapeHTML(project.short_description || "")}</p>
                        <a class="btn btn-secondary"
                           href="/proyectos/${encodeURIComponent(project.slug)}/">
                            Ver proyecto
                        </a>
                    </div>
                </article>
            `;
        }).join("");

    } catch (error) {
        console.error("Error al cargar proyectos:", error);
        container.innerHTML =
            "<p>Por el momento no fue posible cargar los proyectos.</p>";
    }
}

// =========================
// SERVICIOS (PARA SELECT DE CONTACTO)
// =========================
async function loadContactServices() {
    const select = document.getElementById("contact-service");
    if (!select) return;

    try {
        const response = await fetch("/api/services/");
        if (!response.ok) {
            console.error("No se pudieron cargar los servicios para el formulario.");
            return;
        }

        const data = await response.json();
        const services = Array.isArray(data) ? data : data.results || [];

        services.forEach(service => {
            const option = document.createElement("option");
            option.value = service.id;
            option.textContent = service.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error("Error al cargar servicios del formulario:", error);
    }
}

// =========================
// ENVÍO DE FORMULARIO DE CONTACTO
// =========================
async function submitContactForm(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const feedback = document.getElementById("contact-feedback");
    const button = form.querySelector('button[type="submit"]');

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    if (!data.service) {
        delete data.service;
    } else {
        data.service = Number(data.service);
    }

    const csrfToken = form.querySelector('[name="csrfmiddlewaretoken"]')?.value;

    button.disabled = true;
    button.textContent = "Enviando...";
    feedback.textContent = "";

    try {
        const response = await fetch("/api/contact/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": csrfToken || ""
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            const errors = Object.entries(result)
                .map(([field, messages]) =>
                    `${field}: ${Array.isArray(messages) ? messages.join(", ") : messages}`
                )
                .join(" | ");

            feedback.textContent = errors || "No se pudo enviar el mensaje.";
            return;
        }

        feedback.textContent = "¡Mensaje enviado correctamente! Nos pondremos en contacto contigo.";
        form.reset();
    } catch (error) {
        feedback.textContent = "Ocurrió un error de red. Inténtalo nuevamente.";
        console.error("Error al enviar el contacto:", error);
    } finally {
        button.disabled = false;
        button.textContent = "Enviar mensaje";
    }
}

// =========================
// SEGURIDAD: TEXTO HTML
// =========================
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}