# Student Management System

![Python](https://img.shields.io/badge/Python-3.x-1D1D1F?style=flat-square&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.0+-6487C5?style=flat-square&logo=flask&logoColor=white)
![Frontend](https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20JS-1D1D1F?style=flat-square)
![Storage](https://img.shields.io/badge/Storage-CSV-6487C5?style=flat-square)

A full-stack **Student Management System** built with **Python Flask**, **HTML**, **CSS**, and **JavaScript**, backed by persistent **CSV** storage. Originally built as a menu-driven Python CLI tool, the project now pairs a responsive, Apple-inspired minimalist glassmorphism web dashboard with the preserved CLI application—both reading from and writing to the same `students.csv` file.

---

## Key Features

- **Full CRUD Management:** Add, view, search, edit, and delete student records with duplicate roll-number prevention and input validation (`0–100`).
- **Five-Subject Marks Management:** Track individual scores across five subjects (`subject1`–`subject5`) with per-subject visual performance breakdowns.
- **Automated Academic Calculations:** Real-time and server-side computation of **total**, **average**, **percentage**, and **grade** (`A`–`F`).
- **PASS / FAIL Evaluation:** Automatically marks a student as `PASS` only when every subject mark is at least `35` (otherwise `FAIL`).
- **Dashboard Statistics:** Displays **Total Students** (with pass/fail counts), **Class Average** (with progress indicator), and **Class Topper** at a glance.
- **Search & Roll Number Lookup:** Filter the student directory by name, roll number, or result status (`All`, `Passed`, `Failed`), or look up an exact roll number directly.
- **Responsive Minimalist Glassmorphism UI:** Apple-inspired light interface featuring floating translucent cards, subtle cursor spotlight lighting on desktop pointers, mobile-adaptive card layouts, and `prefers-reduced-motion` accessibility support.
- **Dual Mode (Web + CLI):** Preserves the original terminal-based application (`marks_manager.py`) alongside the Flask web interface using a shared CSV schema.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Backend** | Python 3, Flask (`web/app.py`), RESTful JSON API |
| **Frontend** | Semantic HTML5, Modern CSS3 (Glassmorphism), Vanilla JavaScript (ES6+) |
| **Data & Persistence** | Python `csv` module, `students.csv` |
| **CLI Companion** | Menu-driven Python 3 CLI (`marks_manager.py`) |

---

## Project Structure

```text
Student-Management-System/
├── marks_manager.py          # Preserved original Python CLI application
├── requirements.txt          # Python dependencies (Flask>=3.0.0)
├── students.csv              # Shared persistent CSV data store
├── README.md                 # Project documentation
└── web/                      # Flask web application
    ├── app.py                # Flask routes and REST API endpoints
    ├── storage.py            # CSV I/O, validation, and academic calculations
    ├── templates/
    │   └── index.html        # Dashboard HTML template and modals
    └── static/
        ├── css/
        │   └── style.css     # Minimalist white glassmorphism styles
        └── js/
            └── app.js        # Client-side state, API calls, and interactions
```

---

## Grading & Result Criteria

| Average Marks | Grade |
|---|---|
| `90 – 100` | `A` |
| `80 – 89.99` | `B` |
| `70 – 79.99` | `C` |
| `60 – 69.99` | `D` |
| `Below 60` | `F` |

> **Pass Rule:** A student achieves `PASS` only when **all 5 subject marks are `>= 35`**.

---

## Installation & Setup (Windows)

1. **Clone the repository** (or download and extract the project folder):

   ```powershell
   git clone https://github.com/arshithmadire/Student-Management-System.git
   cd Student-Management-System
   ```

2. **Create and activate a virtual environment:**

   ```powershell
   python -m venv venv
   venv\Scripts\activate
   ```

3. **Install dependencies:**

   ```powershell
   pip install -r requirements.txt
   ```

---

## How to Run

### Run the Flask Web Application

With the virtual environment activated, start the Flask development server from the project root:

```powershell
python web\app.py
```

Then open your browser and navigate to:

```text
http://127.0.0.1:5000
```

### Run the Original CLI Application

The classic terminal version remains fully intact and requires no external packages:

```powershell
python marks_manager.py
```

Both modes read and update the same `students.csv` file seamlessly.

---

## REST API Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/students` | List all students (supports `?q=` and `?roll=`) and dashboard stats |
| `GET` | `/api/students/<roll>` | Retrieve a single student record by roll number |
| `POST` | `/api/students` | Validate and add a new student record |
| `PUT` | `/api/students/<roll>` | Update an existing student's name and marks |
| `DELETE` | `/api/students/<roll>` | Delete a student record by roll number |

---

## Screenshots

> _Add application screenshots below once captured._

- **[Screenshot Placeholder — Dashboard Overview]:** Summary cards (Total Students, Class Average, Class Topper), search toolbar, and student directory table.
- **[Screenshot Placeholder — Add / Edit Student Modal]:** Form with five-subject input validation and live academic preview.
- **[Screenshot Placeholder — Student Report Card Modal]:** Individual subject-wise breakdown, percentage, grade, and PASS/FAIL status.
- **[Screenshot Placeholder — Mobile Responsive View]:** Stacked mobile card layout.

---

## Future Improvements

- Migrate persistence from CSV to a relational database (SQLite / PostgreSQL) for multi-user concurrency.
- Support configurable subject names and variable subject counts per course or semester.
- Export individual report cards as downloadable PDF documents and bulk CSV/Excel reports.
- Add automated unit and API integration tests (`pytest`) for validation and grading logic.
- Add user authentication and role-based access control for faculty and administrators.

---

## Author

**Arshith Madire**

- GitHub: [@arshithmadire](https://github.com/arshithmadire)
- LinkedIn: [Arshith Sai Madire](https://www.linkedin.com/in/arshith-sai-madire-b324ab327/)
