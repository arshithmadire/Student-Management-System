/**
 * Student Management System — Interactive Dashboard Client
 * Communicates with the Flask JSON API backed by students.csv.
 */

const state = {
    students: [],
    stats: {
        total_students: 0,
        class_average: 0,
        class_topper: null,
        pass_count: 0,
        fail_count: 0,
    },
    searchQuery: "",
    resultFilter: "ALL",
    editingRoll: null,
    pendingDeleteRoll: null,
    activeDetailRoll: null,
};

// Cached DOM references
const dom = {
    statTotalStudents: document.getElementById("statTotalStudents"),
    statPassBreakdown: document.getElementById("statPassBreakdown"),
    statClassAverage: document.getElementById("statClassAverage"),
    statAverageBar: document.getElementById("statAverageBar"),
    statTopperName: document.getElementById("statTopperName"),
    statTopperMeta: document.getElementById("statTopperMeta"),
    tableCountBadge: document.getElementById("tableCountBadge"),

    rollLookupForm: document.getElementById("rollLookupForm"),
    rollLookupInput: document.getElementById("rollLookupInput"),
    tableSearchInput: document.getElementById("tableSearchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    filterPills: document.querySelectorAll(".filter-pill"),

    studentsTable: document.getElementById("studentsTable"),
    studentsTableBody: document.getElementById("studentsTableBody"),
    emptyState: document.getElementById("emptyState"),
    emptyStateTitle: document.getElementById("emptyStateTitle"),
    emptyStateSubtitle: document.getElementById("emptyStateSubtitle"),

    openAddModalBtn: document.getElementById("openAddModalBtn"),
    studentFormModal: document.getElementById("studentFormModal"),
    studentForm: document.getElementById("studentForm"),
    formModalTitle: document.getElementById("formModalTitle"),
    formModalSubtitle: document.getElementById("formModalSubtitle"),
    formErrorBanner: document.getElementById("formErrorBanner"),
    studentNameInput: document.getElementById("studentNameInput"),
    studentRollInput: document.getElementById("studentRollInput"),
    markInputs: [
        document.getElementById("subject1Input"),
        document.getElementById("subject2Input"),
        document.getElementById("subject3Input"),
        document.getElementById("subject4Input"),
        document.getElementById("subject5Input"),
    ],
    saveStudentBtn: document.getElementById("saveStudentBtn"),
    previewTotal: document.getElementById("previewTotal"),
    previewAverage: document.getElementById("previewAverage"),
    previewPercentage: document.getElementById("previewPercentage"),
    previewGrade: document.getElementById("previewGrade"),
    previewResult: document.getElementById("previewResult"),

    studentDetailModal: document.getElementById("studentDetailModal"),
    detailAvatar: document.getElementById("detailAvatar"),
    detailStudentName: document.getElementById("detailStudentName"),
    detailStudentRoll: document.getElementById("detailStudentRoll"),
    detailGradeBadge: document.getElementById("detailGradeBadge"),
    detailResultBadge: document.getElementById("detailResultBadge"),
    detailTotal: document.getElementById("detailTotal"),
    detailAverage: document.getElementById("detailAverage"),
    detailPercentage: document.getElementById("detailPercentage"),
    detailGrade: document.getElementById("detailGrade"),
    detailResult: document.getElementById("detailResult"),
    detailSubjectsList: document.getElementById("detailSubjectsList"),
    detailEditBtn: document.getElementById("detailEditBtn"),
    detailDeleteBtn: document.getElementById("detailDeleteBtn"),

    deleteConfirmModal: document.getElementById("deleteConfirmModal"),
    deleteStudentName: document.getElementById("deleteStudentName"),
    deleteStudentRoll: document.getElementById("deleteStudentRoll"),
    confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),

    cursorSpotlight: document.getElementById("cursorSpotlight"),
    toastContainer: document.getElementById("toastContainer"),
};

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */

function roundTwo(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}

function calculatePreviewMetrics(marks) {
    const total = roundTwo(marks.reduce((acc, mark) => acc + mark, 0));
    const average = roundTwo(total / marks.length);
    const percentage = roundTwo((total / (marks.length * 100)) * 100);

    let grade = "F";
    if (average >= 90) {
        grade = "A";
    } else if (average >= 80) {
        grade = "B";
    } else if (average >= 70) {
        grade = "C";
    } else if (average >= 60) {
        grade = "D";
    }

    const result = marks.every((mark) => mark >= 35) ? "PASS" : "FAIL";
    return { total, average, percentage, grade, result };
}

function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;

    const dot = document.createElement("span");
    dot.className = "toast-dot";
    dot.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.textContent = message;

    toast.append(dot, text);
    dom.toastContainer.appendChild(toast);

    window.setTimeout(() => {
        toast.remove();
    }, 3600);
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
        ...options,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
    }
    return data;
}

function createElement(tag, className, textContent) {
    const element = document.createElement(tag);
    if (className) {
        element.className = className;
    }
    if (textContent !== undefined) {
        element.textContent = textContent;
    }
    return element;
}

/* --------------------------------------------------------------------------
   Rendering: Dashboard Stats & Table
   -------------------------------------------------------------------------- */

function renderStats() {
    const { total_students, class_average, class_topper, pass_count, fail_count } = state.stats;

    dom.statTotalStudents.textContent = String(total_students);
    dom.statPassBreakdown.textContent = `${pass_count} Passed · ${fail_count} Failed`;

    dom.statClassAverage.textContent = `${class_average}%`;
    const clampedAvg = Math.min(100, Math.max(0, Number(class_average) || 0));
    dom.statAverageBar.style.width = `${clampedAvg}%`;

    dom.statTopperMeta.innerHTML = "";
    if (class_topper) {
        dom.statTopperName.textContent = class_topper.name;

        const rollChip = createElement("span", "roll-chip", class_topper.roll);
        const scoreText = createElement("span", "", `${class_topper.percentage}%`);
        const gradeBadge = createElement(
            "span",
            `grade-badge grade-${class_topper.grade}`,
            `Grade ${class_topper.grade}`
        );
        dom.statTopperMeta.append(rollChip, scoreText, gradeBadge);
    } else {
        dom.statTopperName.textContent = "No records yet";
        dom.statTopperMeta.textContent = "Add a student to compute class topper";
    }
}

function getFilteredStudents() {
    const query = state.searchQuery.trim().toLowerCase();

    return state.students.filter((student) => {
        const matchesResult =
            state.resultFilter === "ALL" || student.result === state.resultFilter;

        const matchesQuery =
            !query ||
            student.roll.toLowerCase().includes(query) ||
            student.name.toLowerCase().includes(query);

        return matchesResult && matchesQuery;
    });
}

function renderTable() {
    const filtered = getFilteredStudents();
    const totalCount = state.students.length;

    dom.tableCountBadge.textContent =
        filtered.length === totalCount
            ? `${totalCount} ${totalCount === 1 ? "record" : "records"}`
            : `${filtered.length} of ${totalCount} records`;

    dom.studentsTableBody.innerHTML = "";

    if (filtered.length === 0) {
        dom.studentsTable.classList.add("hidden");
        dom.emptyState.classList.remove("hidden");

        if (totalCount === 0) {
            dom.emptyStateTitle.textContent = "No student records yet";
            dom.emptyStateSubtitle.textContent =
                'Click "Add Student" above to register your first student record.';
        } else {
            dom.emptyStateTitle.textContent = "No matching students found";
            dom.emptyStateSubtitle.textContent =
                "Try a different roll number, student name, or result filter.";
        }
        return;
    }

    dom.studentsTable.classList.remove("hidden");
    dom.emptyState.classList.add("hidden");

    const fragment = document.createDocumentFragment();

    filtered.forEach((student) => {
        const row = document.createElement("tr");

        // Roll Number
        const rollCell = document.createElement("td");
        rollCell.dataset.label = "Roll No.";
        rollCell.appendChild(createElement("span", "roll-chip", student.roll));

        // Name
        const nameCell = createElement("td", "student-name-cell", student.name);
        nameCell.dataset.label = "Student Name";

        // Subject Marks preview chips
        const marksCell = document.createElement("td");
        marksCell.dataset.label = "Marks (S1–S5)";
        const marksList = createElement("div", "marks-pills");
        student.marks.forEach((mark) => {
            const chipClass = mark < 35 ? "mark-chip mark-fail" : "mark-chip";
            marksList.appendChild(createElement("span", chipClass, String(mark)));
        });
        marksCell.appendChild(marksList);

        // Total, Average, Percentage
        const totalCell = createElement("td", "", `${student.total} / 500`);
        totalCell.dataset.label = "Total";

        const avgCell = createElement("td", "", String(student.average));
        avgCell.dataset.label = "Average";

        const pctCell = createElement("td", "", `${student.percentage}%`);
        pctCell.dataset.label = "Percentage";

        // Grade
        const gradeCell = document.createElement("td");
        gradeCell.dataset.label = "Grade";
        gradeCell.appendChild(
            createElement("span", `grade-badge grade-${student.grade}`, student.grade)
        );

        // Result
        const resultCell = document.createElement("td");
        resultCell.dataset.label = "Result";
        resultCell.appendChild(
            createElement("span", `result-badge result-${student.result}`, student.result)
        );

        // Actions
        const actionsCell = document.createElement("td");
        actionsCell.className = "actions-col";
        actionsCell.dataset.label = "Actions";

        const actionsWrap = createElement("div", "row-actions");

        const viewBtn = createElement("button", "action-btn action-view", "View");
        viewBtn.type = "button";
        viewBtn.addEventListener("click", () => openDetailModal(student));

        const editBtn = createElement("button", "action-btn action-edit", "Edit");
        editBtn.type = "button";
        editBtn.addEventListener("click", () => openEditModal(student));

        const deleteBtn = createElement("button", "action-btn action-delete", "Delete");
        deleteBtn.type = "button";
        deleteBtn.addEventListener("click", () => openDeleteModal(student));

        actionsWrap.append(viewBtn, editBtn, deleteBtn);
        actionsCell.appendChild(actionsWrap);

        row.append(
            rollCell,
            nameCell,
            marksCell,
            totalCell,
            avgCell,
            pctCell,
            gradeCell,
            resultCell,
            actionsCell
        );
        fragment.appendChild(row);
    });

    dom.studentsTableBody.appendChild(fragment);
}

/* --------------------------------------------------------------------------
   Data Loading & Roll Number Lookup
   -------------------------------------------------------------------------- */

async function loadDashboardData() {
    try {
        const data = await apiRequest("/api/students");
        state.students = data.students || [];
        state.stats = data.stats || state.stats;
        renderStats();
        renderTable();
    } catch (error) {
        showToast(error.message, "error");
    }
}

async function handleRollLookup(event) {
    event.preventDefault();
    const rawRoll = dom.rollLookupInput.value.trim();

    if (!rawRoll) {
        showToast("Please enter a roll number to search.", "error");
        dom.rollLookupInput.focus();
        return;
    }

    // Match case-insensitively against loaded roll numbers so exact API path succeeds cleanly
    const cachedMatch = state.students.find(
        (student) => student.roll.toLowerCase() === rawRoll.toLowerCase()
    );
    const targetRoll = cachedMatch ? cachedMatch.roll : rawRoll;

    try {
        const data = await apiRequest(`/api/students/${encodeURIComponent(targetRoll)}`);
        openDetailModal(data.student);
    } catch (error) {
        showToast(error.message, "error");
    }
}

/* --------------------------------------------------------------------------
   Add / Edit Student Modal
   -------------------------------------------------------------------------- */

function clearFormError() {
    dom.formErrorBanner.textContent = "";
    dom.formErrorBanner.classList.add("hidden");
}

function showFormError(message) {
    dom.formErrorBanner.textContent = message;
    dom.formErrorBanner.classList.remove("hidden");
}

function updateLivePreview() {
    const parsedMarks = dom.markInputs.map((input) => {
        const raw = input.value.trim();
        if (raw === "") {
            return null;
        }
        const num = Number(raw);
        return Number.isFinite(num) && num >= 0 && num <= 100 ? num : null;
    });

    if (parsedMarks.some((value) => value === null)) {
        dom.previewTotal.textContent = "—";
        dom.previewAverage.textContent = "—";
        dom.previewPercentage.textContent = "—";
        dom.previewGrade.textContent = "—";
        dom.previewResult.textContent = "—";
        return;
    }

    const metrics = calculatePreviewMetrics(parsedMarks);
    dom.previewTotal.textContent = `${metrics.total} / 500`;
    dom.previewAverage.textContent = String(metrics.average);
    dom.previewPercentage.textContent = `${metrics.percentage}%`;
    dom.previewGrade.textContent = metrics.grade;
    dom.previewResult.textContent = metrics.result;
}

function openAddModal() {
    state.editingRoll = null;
    clearFormError();
    dom.studentForm.reset();

    dom.formModalTitle.textContent = "Add New Student";
    dom.formModalSubtitle.textContent =
        "Enter student details and marks across 5 subjects (0–100).";
    dom.studentRollInput.readOnly = false;
    dom.saveStudentBtn.textContent = "Save Student";

    updateLivePreview();
    dom.studentFormModal.showModal();
    dom.studentNameInput.focus();
}

function openEditModal(student) {
    state.editingRoll = student.roll;
    clearFormError();

    dom.formModalTitle.textContent = "Edit Student Record";
    dom.formModalSubtitle.textContent =
        "Update student name or marks. Roll number serves as the unique identifier.";
    dom.studentNameInput.value = student.name;
    dom.studentRollInput.value = student.roll;
    dom.studentRollInput.readOnly = true;
    dom.saveStudentBtn.textContent = "Update Student";

    student.marks.forEach((mark, index) => {
        dom.markInputs[index].value = String(mark);
    });

    updateLivePreview();
    dom.studentFormModal.showModal();
    dom.studentNameInput.focus();
}

async function handleStudentFormSubmit(event) {
    event.preventDefault();
    clearFormError();

    const name = dom.studentNameInput.value.trim();
    const roll = dom.studentRollInput.value.trim();

    if (!name) {
        showFormError("Student name cannot be empty.");
        dom.studentNameInput.focus();
        return;
    }

    if (!state.editingRoll && !roll) {
        showFormError("Roll number cannot be empty.");
        dom.studentRollInput.focus();
        return;
    }

    const marks = [];
    for (let i = 0; i < dom.markInputs.length; i += 1) {
        const rawValue = dom.markInputs[i].value.trim();
        const mark = Number(rawValue);
        if (rawValue === "" || !Number.isFinite(mark) || mark < 0 || mark > 100) {
            showFormError(`Subject ${i + 1} marks must be a number between 0 and 100.`);
            dom.markInputs[i].focus();
            return;
        }
        marks.push(mark);
    }

    dom.saveStudentBtn.disabled = true;

    try {
        const isEdit = Boolean(state.editingRoll);
        const endpoint = isEdit
            ? `/api/students/${encodeURIComponent(state.editingRoll)}`
            : "/api/students";
        const method = isEdit ? "PUT" : "POST";

        const data = await apiRequest(endpoint, {
            method,
            body: JSON.stringify({ name, roll, marks }),
        });

        dom.studentFormModal.close();
        await loadDashboardData();
        showToast(data.message || "Student record saved successfully.", "success");
    } catch (error) {
        showFormError(error.message);
    } finally {
        dom.saveStudentBtn.disabled = false;
    }
}

/* --------------------------------------------------------------------------
   Individual Student Details Modal
   -------------------------------------------------------------------------- */

function openDetailModal(student) {
    state.activeDetailRoll = student.roll;

    dom.detailAvatar.textContent = student.name.charAt(0).toUpperCase() || "S";
    dom.detailStudentName.textContent = student.name;
    dom.detailStudentRoll.textContent = student.roll;

    dom.detailGradeBadge.className = `grade-badge grade-${student.grade}`;
    dom.detailGradeBadge.textContent = `Grade ${student.grade}`;

    dom.detailResultBadge.className = `result-badge result-${student.result}`;
    dom.detailResultBadge.textContent = student.result;

    dom.detailTotal.textContent = `${student.total} / 500`;
    dom.detailAverage.textContent = String(student.average);
    dom.detailPercentage.textContent = `${student.percentage}%`;
    dom.detailGrade.textContent = student.grade;
    dom.detailResult.textContent = student.result;

    dom.detailSubjectsList.innerHTML = "";
    student.marks.forEach((mark, index) => {
        const row = createElement("div", "subject-row");

        const top = createElement("div", "subject-row-top");
        const label = createElement("span", "", `Subject ${index + 1}`);
        const statusText = mark < 35 ? `${mark} / 100 (Below 35)` : `${mark} / 100`;
        const value = createElement("strong", "", statusText);
        top.append(label, value);

        const bar = createElement("div", "subject-bar");
        const fill = createElement(
            "div",
            mark < 35 ? "subject-bar-fill fail" : "subject-bar-fill"
        );
        fill.style.width = `${Math.min(100, Math.max(0, mark))}%`;
        bar.appendChild(fill);

        row.append(top, bar);
        dom.detailSubjectsList.appendChild(row);
    });

    dom.studentDetailModal.showModal();
}

/* --------------------------------------------------------------------------
   Delete Confirmation Modal
   -------------------------------------------------------------------------- */

function openDeleteModal(student) {
    state.pendingDeleteRoll = student.roll;
    dom.deleteStudentName.textContent = student.name;
    dom.deleteStudentRoll.textContent = student.roll;
    dom.deleteConfirmModal.showModal();
}

async function handleConfirmDelete() {
    if (!state.pendingDeleteRoll) {
        return;
    }

    dom.confirmDeleteBtn.disabled = true;
    try {
        const data = await apiRequest(
            `/api/students/${encodeURIComponent(state.pendingDeleteRoll)}`,
            { method: "DELETE" }
        );
        dom.deleteConfirmModal.close();
        state.pendingDeleteRoll = null;
        await loadDashboardData();
        showToast(data.message || "Student deleted successfully.", "success");
    } catch (error) {
        showToast(error.message, "error");
    } finally {
        dom.confirmDeleteBtn.disabled = false;
    }
}

/* --------------------------------------------------------------------------
   Cursor Light Spotlight (Fine Pointer Only, Respects Reduced Motion)
   -------------------------------------------------------------------------- */

function setupCursorSpotlight() {
    const spotlight = dom.cursorSpotlight;
    if (!spotlight || !window.matchMedia) {
        return;
    }

    const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!supportsHover || prefersReducedMotion) {
        return;
    }

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    const animate = () => {
        currentX += (targetX - currentX) * 0.16;
        currentY += (targetY - currentY) * 0.16;

        spotlight.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;

        if (Math.abs(targetX - currentX) > 0.25 || Math.abs(targetY - currentY) > 0.25) {
            rafId = window.requestAnimationFrame(animate);
        } else {
            rafId = null;
        }
    };

    document.addEventListener(
        "pointermove",
        (event) => {
            if (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen") {
                return;
            }
            targetX = event.clientX;
            targetY = event.clientY;

            if (!spotlight.classList.contains("is-visible")) {
                currentX = targetX;
                currentY = targetY;
                spotlight.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
                spotlight.classList.add("is-visible");
            }

            if (!rafId) {
                rafId = window.requestAnimationFrame(animate);
            }

            const panel = event.target.closest(".glass-panel");
            if (panel) {
                const rect = panel.getBoundingClientRect();
                panel.style.setProperty("--mx", `${event.clientX - rect.left}px`);
                panel.style.setProperty("--my", `${event.clientY - rect.top}px`);
            }
        },
        { passive: true }
    );

    document.addEventListener("pointerleave", () => {
        spotlight.classList.remove("is-visible");
    });
}

/* --------------------------------------------------------------------------
   Event Listeners & Initialization
   -------------------------------------------------------------------------- */

function setupDialogControls() {
    document.querySelectorAll("[data-close-dialog]").forEach((button) => {
        button.addEventListener("click", () => {
            const dialogId = button.getAttribute("data-close-dialog");
            const dialog = document.getElementById(dialogId);
            if (dialog && dialog.open) {
                dialog.close();
            }
        });
    });

    [dom.studentFormModal, dom.studentDetailModal, dom.deleteConfirmModal].forEach(
        (dialog) => {
            dialog.addEventListener("click", (event) => {
                if (event.target === dialog) {
                    dialog.close();
                }
            });
        }
    );
}

function init() {
    setupDialogControls();
    setupCursorSpotlight();

    dom.openAddModalBtn.addEventListener("click", openAddModal);
    dom.studentForm.addEventListener("submit", handleStudentFormSubmit);
    dom.markInputs.forEach((input) =>
        input.addEventListener("input", updateLivePreview)
    );

    dom.rollLookupForm.addEventListener("submit", handleRollLookup);

    dom.tableSearchInput.addEventListener("input", () => {
        state.searchQuery = dom.tableSearchInput.value;
        dom.clearSearchBtn.classList.toggle("hidden", state.searchQuery.length === 0);
        renderTable();
    });

    dom.clearSearchBtn.addEventListener("click", () => {
        dom.tableSearchInput.value = "";
        state.searchQuery = "";
        dom.clearSearchBtn.classList.add("hidden");
        renderTable();
        dom.tableSearchInput.focus();
    });

    dom.filterPills.forEach((pill) => {
        pill.addEventListener("click", () => {
            dom.filterPills.forEach((btn) => btn.classList.remove("active"));
            pill.classList.add("active");
            state.resultFilter = pill.dataset.filter || "ALL";
            renderTable();
        });
    });

    dom.detailEditBtn.addEventListener("click", () => {
        const student = state.students.find((s) => s.roll === state.activeDetailRoll);
        dom.studentDetailModal.close();
        if (student) {
            openEditModal(student);
        }
    });

    dom.detailDeleteBtn.addEventListener("click", () => {
        const student = state.students.find((s) => s.roll === state.activeDetailRoll);
        dom.studentDetailModal.close();
        if (student) {
            openDeleteModal(student);
        }
    });

    dom.confirmDeleteBtn.addEventListener("click", handleConfirmDelete);

    loadDashboardData();
}

document.addEventListener("DOMContentLoaded", init);
