const API = "http://localhost:8080/api/students";

const form = document.getElementById("studentForm");

async function loadStudents() {
    try {
        const response = await fetch(API);
        if (!response.ok) throw new Error("Unable to load students");

        const students = await response.json();

        document.getElementById("totalStudents").textContent = students.length;

        const courses = new Set(students.map(s => s.course));
        document.getElementById("totalCourses").textContent = courses.size;

        const search = document.getElementById("search").value.toLowerCase();

        const filtered = students.filter(s =>
            s.name.toLowerCase().includes(search) ||
            s.email.toLowerCase().includes(search) ||
            s.course.toLowerCase().includes(search)
        );

        document.getElementById("studentTable").innerHTML =
            filtered.map(s => `
                <tr>
                    <td>${s.id}</td>
                    <td>${escapeHTML(s.name)}</td>
                    <td>${escapeHTML(s.email)}</td>
                    <td>${escapeHTML(s.course)}</td>
                    <td class="actions">
                        <button onclick="editStudent(${s.id})">Edit</button>
                        <button class="delete" onclick="deleteStudent(${s.id})">Delete</button>
                    </td>
                </tr>
            `).join("");

    } catch (error) {
        alert(error.message);
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const id = document.getElementById("studentId").value;

    const student = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        course: document.getElementById("course").value.trim()
    };

    try {
        const response = await fetch(id ? `${API}/${id}` : API, {
            method: id ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(student)
        });

        if (!response.ok) throw new Error("Unable to save student");

        alert(id ? "Student updated!" : "Student added!");
        resetForm();
        loadStudents();

    } catch (error) {
        alert(error.message);
    }
});

async function editStudent(id) {
    const response = await fetch(`${API}/${id}`);

    if (!response.ok) {
        alert("Student not found");
        return;
    }

    const student = await response.json();

    document.getElementById("studentId").value = student.id;
    document.getElementById("name").value = student.name;
    document.getElementById("email").value = student.email;
    document.getElementById("course").value = student.course;
    document.getElementById("formTitle").textContent = "Update Student";

    document.getElementById("add").scrollIntoView({ behavior: "smooth" });
}

async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) return;

    const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        alert("Unable to delete student");
        return;
    }

    alert("Student deleted!");
    loadStudents();
}

function resetForm() {
    form.reset();
    document.getElementById("studentId").value = "";
    document.getElementById("formTitle").textContent = "Add New Student";
}

function showForm() {
    document.getElementById("add").scrollIntoView({ behavior: "smooth" });
}

document.getElementById("search").addEventListener("input", loadStudents);

loadStudents();