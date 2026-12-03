"""CSV storage and academic calculation helpers for the web application.

This module shares the root ``students.csv`` file and preserves the exact
data schema, validation rules, grading scale, and pass/fail criteria used by
``marks_manager.py``.
"""

import csv
import math
import os

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSV_FILE_PATH = os.path.join(PROJECT_ROOT, "students.csv")

FIELDNAMES = [
    "name",
    "roll",
    "subject1",
    "subject2",
    "subject3",
    "subject4",
    "subject5",
]

SUBJECT_COUNT = 5
PASS_MARK = 35.0


def calculate_result(marks):
    """Calculate total, average, percentage, grade, and PASS/FAIL result."""
    total = sum(marks)
    average = total / len(marks)
    percentage = total / (len(marks) * 100) * 100

    if average >= 90:
        grade = "A"
    elif average >= 80:
        grade = "B"
    elif average >= 70:
        grade = "C"
    elif average >= 60:
        grade = "D"
    else:
        grade = "F"

    result = "PASS" if all(mark >= PASS_MARK for mark in marks) else "FAIL"

    return (
        round(total, 2),
        round(average, 2),
        round(percentage, 2),
        grade,
        result,
    )


def _build_student_record(name, roll, marks):
    """Build a complete student dictionary with computed academic metrics."""
    total, average, percentage, grade, result = calculate_result(marks)
    return {
        "name": name,
        "roll": roll,
        "marks": [round(mark, 2) for mark in marks],
        "total": total,
        "average": average,
        "percentage": percentage,
        "grade": grade,
        "result": result,
    }


def load_students():
    """Load all student records from ``students.csv``."""
    if not os.path.exists(CSV_FILE_PATH):
        return []

    students = []
    with open(CSV_FILE_PATH, "r", newline="", encoding="utf-8") as file:
        reader = csv.DictReader(file)
        for row in reader:
            if not row or not row.get("roll"):
                continue

            marks = [float(row[f"subject{i}"]) for i in range(1, SUBJECT_COUNT + 1)]
            students.append(
                _build_student_record(
                    name=row["name"].strip(),
                    roll=row["roll"].strip(),
                    marks=marks,
                )
            )

    return students


def save_students(students):
    """Persist all student records to ``students.csv``."""
    with open(CSV_FILE_PATH, "w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=FIELDNAMES)
        writer.writeheader()

        for student in students:
            row = {
                "name": student["name"],
                "roll": student["roll"],
            }
            for index, mark in enumerate(student["marks"], start=1):
                row[f"subject{index}"] = mark
            writer.writerow(row)


def validate_student_input(data, require_roll=True):
    """Validate incoming student payload and return ``(cleaned, error)``."""
    if not isinstance(data, dict):
        return None, "Invalid request payload."

    name = str(data.get("name", "")).strip()
    roll = str(data.get("roll", "")).strip()

    if not name:
        return None, "Student name cannot be empty."

    if require_roll and not roll:
        return None, "Roll number cannot be empty."

    raw_marks = data.get("marks")
    if not isinstance(raw_marks, list) or len(raw_marks) != SUBJECT_COUNT:
        return None, f"Please provide marks for all {SUBJECT_COUNT} subjects."

    marks = []
    for index, value in enumerate(raw_marks, start=1):
        try:
            mark = float(value)
        except (TypeError, ValueError):
            return None, f"Invalid input for Subject {index}. Please enter a number."

        if not math.isfinite(mark) or mark < 0 or mark > 100:
            return None, f"Marks for Subject {index} must be between 0 and 100."

        marks.append(mark)

    return {"name": name, "roll": roll, "marks": marks}, None


def get_student_by_roll(roll):
    """Return a single student matching ``roll`` (exact match), or ``None``."""
    target_roll = roll.strip()
    for student in load_students():
        if student["roll"] == target_roll:
            return student
    return None


def add_student(name, roll, marks):
    """Add a new student and persist to CSV. Returns ``(student, error, status)``."""
    students = load_students()
    if any(student["roll"] == roll for student in students):
        return None, f"Roll number '{roll}' already exists.", 409

    new_student = _build_student_record(name=name, roll=roll, marks=marks)
    students.append(new_student)
    save_students(students)
    return new_student, None, 201


def update_student(roll, name, marks):
    """Update an existing student's name and marks. Returns ``(student, error, status)``."""
    target_roll = roll.strip()
    students = load_students()

    for index, student in enumerate(students):
        if student["roll"] == target_roll:
            updated_student = _build_student_record(
                name=name,
                roll=target_roll,
                marks=marks,
            )
            students[index] = updated_student
            save_students(students)
            return updated_student, None, 200

    return None, f"Student with roll number '{target_roll}' not found.", 404


def delete_student(roll):
    """Delete a student by roll number. Returns ``(deleted, error, status)``."""
    target_roll = roll.strip()
    students = load_students()

    for index, student in enumerate(students):
        if student["roll"] == target_roll:
            removed = students.pop(index)
            save_students(students)
            return removed, None, 200

    return None, f"Student with roll number '{target_roll}' not found.", 404


def get_dashboard_stats(students=None):
    """Compute total students, class average, class topper, and pass/fail counts."""
    if students is None:
        students = load_students()

    total_students = len(students)
    if total_students == 0:
        return {
            "total_students": 0,
            "class_average": 0.0,
            "class_topper": None,
            "pass_count": 0,
            "fail_count": 0,
        }

    class_average = round(
        sum(student["percentage"] for student in students) / total_students,
        2,
    )
    class_topper = max(students, key=lambda student: student["percentage"])
    pass_count = sum(1 for student in students if student["result"] == "PASS")
    fail_count = total_students - pass_count

    return {
        "total_students": total_students,
        "class_average": class_average,
        "class_topper": class_topper,
        "pass_count": pass_count,
        "fail_count": fail_count,
    }
