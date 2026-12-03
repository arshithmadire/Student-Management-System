# Student Management System

A menu-driven Student Management System developed using Python to manage student records, calculate academic performance, and store student information using CSV file handling.

## Features

- **Add Student:** Register students with their name, roll number, and subject marks.
- **View All Students:** Display all registered student records.
- **Search Student:** Find a student using their roll number.
- **Class Topper:** Identify the student with the highest total marks.
- **Class Average:** Calculate the overall class average.
- **Update Student:** Modify student details and subject marks.
- **Delete Student:** Remove student records with confirmation.
- **Input Validation:** Prevent invalid marks and non-numeric inputs.
- **Duplicate Prevention:** Ensure each student has a unique roll number.
- **CSV Persistence:** Automatically save and load student records.

## Technologies Used

- Python 3
- CSV Module
- File Handling
- Functions
- Exception Handling

## Project Structure

```text
Student-Management-System/
├── marks_manager.py
├── students.csv
└── README.md
```

## How to Run

```bash
python marks_manager.py
```

No external Python packages are required.

## Grading System

| Average Marks | Grade |
|---|---|
| 90–100 | A |
| 80–89 | B |
| 70–79 | C |
| 60–69 | D |
| Below 60 | F |

**Result Criteria:** A student passes only when every subject mark is at least 35.

## Learning Outcomes

- Developing menu-driven Python applications.
- Implementing CRUD operations.
- Working with CSV files.
- Handling invalid inputs and exceptions.
- Designing reusable functions.

## Future Improvements

- Web-based interface using Flask.
- Database integration using SQLite or MySQL.
- Student report card generation.
- Graphical performance analytics.

## Author

**Arshith Madire**

- GitHub: [@arshithmadire](https://github.com/arshithmadire)
- LinkedIn: [Arshith Sai Madire](https://www.linkedin.com/in/arshith-sai-madire-b324ab327/)

---

*Built to practice Python programming, file handling, and student record management.*