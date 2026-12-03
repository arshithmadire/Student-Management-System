
import csv
import os

students = []

FILE_NAME = "students.csv"

FIELDNAMES = [
    "name", "roll", "subject1", "subject2",
    "subject3", "subject4", "subject5"
]


# 1. Calculate student results
def calculate_result(marks):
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

    result = "PASS" if all(mark >= 35 for mark in marks) else "FAIL"

    return (
        round(total, 2),
        round(average, 2),
        round(percentage, 2),
        grade,
        result
    )


# 2. Validate marks
def get_valid_marks(subject_number):
    while True:
        try:
            mark = float(input(f"Enter marks in Subject {subject_number}: "))

            if 0 <= mark <= 100:
                return mark

            print("Marks must be between 0 and 100.")

        except ValueError:
            print("Invalid input! Please enter a number.")


# 3. Save student records
def save_students():
    with open(FILE_NAME, "w", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=FIELDNAMES)
        writer.writeheader()

        for student in students:
            row = {
                "name": student["name"],
                "roll": student["roll"]
            }

            for i, mark in enumerate(student["marks"], start=1):
                row[f"subject{i}"] = mark

            writer.writerow(row)


# 4. Load student records
def load_students():
    if not os.path.exists(FILE_NAME):
        return

    with open(FILE_NAME, "r", newline="") as file:
        reader = csv.DictReader(file)

        for row in reader:
            marks = [
                float(row[f"subject{i}"])
                for i in range(1, 6)
            ]

            total, average, percentage, grade, result = calculate_result(marks)

            student = {
                "name": row["name"],
                "roll": row["roll"],
                "marks": marks,
                "total": total,
                "average": average,
                "percentage": percentage,
                "grade": grade,
                "result": result
            }

            students.append(student)

    print(f"{len(students)} student record(s) loaded successfully.")


# 5. Display one student's details
def display_student(student):
    print("\nName:", student["name"])
    print("Roll Number:", student["roll"])
    print("Marks:", student["marks"])
    print("Total:", student["total"])
    print("Average:", student["average"])
    print("Percentage:", student["percentage"], "%")
    print("Grade:", student["grade"])
    print("Result:", student["result"])


# 6. Add student
def add_student():
    print("\n--- ADD STUDENT ---")

    name = input("Enter student name: ").strip()
    roll = input("Enter roll number: ").strip()

    if not name or not roll:
        print("Name and roll number cannot be empty.")
        return

    for student in students:
        if student["roll"] == roll:
            print("This roll number already exists!")
            return

    marks = []

    for i in range(5):
        marks.append(get_valid_marks(i + 1))

    total, average, percentage, grade, result = calculate_result(marks)

    student = {
        "name": name,
        "roll": roll,
        "marks": marks,
        "total": total,
        "average": average,
        "percentage": percentage,
        "grade": grade,
        "result": result
    }

    students.append(student)
    save_students()

    print("\nStudent added and saved successfully!")


# 7. View all students
def view_students():
    print("\n--- ALL STUDENTS ---")

    if not students:
        print("No student records found.")
        return

    for student in students:
        display_student(student)
        print("-" * 35)


# 8. Search student
def search_student():
    roll = input("Enter roll number to search: ").strip()

    for student in students:
        if student["roll"] == roll:
            print("\nStudent found!")
            display_student(student)
            return

    print("Student not found.")


# 9. Display class topper
def display_topper():
    if not students:
        print("No student records found.")
        return

    topper = max(students, key=lambda student: student["percentage"])

    print("\n--- CLASS TOPPER ---")
    display_student(topper)


# 10. Calculate class average
def class_average():
    if not students:
        print("No student records found.")
        return

    average = sum(student["percentage"] for student in students) / len(students)

    print("\n--- CLASS AVERAGE ---")
    print("Number of students:", len(students))
    print("Class average:", round(average, 2), "%")


# 11. Update student
def update_student():
    roll = input("Enter roll number of student to update: ").strip()

    for student in students:
        if student["roll"] == roll:
            print("\nStudent found!")
            display_student(student)

            new_name = input(
                "\nEnter new name (press Enter to keep current): "
            ).strip()

            if new_name:
                student["name"] = new_name

            print("\nEnter updated marks:")

            marks = []

            for i in range(5):
                marks.append(get_valid_marks(i + 1))

            total, average, percentage, grade, result = calculate_result(marks)

            student["marks"] = marks
            student["total"] = total
            student["average"] = average
            student["percentage"] = percentage
            student["grade"] = grade
            student["result"] = result

            save_students()

            print("\nStudent details updated successfully!")
            return

    print("Student not found.")


# 12. Delete student
def delete_student():
    roll = input("Enter roll number of student to delete: ").strip()

    for student in students:
        if student["roll"] == roll:
            print("\nStudent found!")
            print("Name:", student["name"])
            print("Roll Number:", student["roll"])

            confirm = input(
                "Are you sure you want to delete? (yes/no): "
            ).strip().lower()

            if confirm == "yes":
                students.remove(student)
                save_students()
                print("Student deleted successfully!")
            else:
                print("Deletion cancelled.")

            return

    print("Student not found.")


# 13. Main menu
def main():
    load_students()

    while True:
        print("\n===== STUDENT MANAGEMENT SYSTEM =====")
        print("1. Add Student")
        print("2. View All Students")
        print("3. Search Student")
        print("4. Display Class Topper")
        print("5. Class Average")
        print("6. Update Student")
        print("7. Delete Student")
        print("8. Exit")

        choice = input("Enter your choice: ").strip()

        if choice == "1":
            add_student()

        elif choice == "2":
            view_students()

        elif choice == "3":
            search_student()

        elif choice == "4":
            display_topper()

        elif choice == "5":
            class_average()

        elif choice == "6":
            update_student()

        elif choice == "7":
            delete_student()

        elif choice == "8":
            print("Thank you for using Student Management System!")
            break

        else:
            print("Invalid choice. Try again.")


# Run the program
if __name__ == "__main__":
    main()
