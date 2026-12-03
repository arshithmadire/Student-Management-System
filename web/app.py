"""Flask web application for the Student Management System."""

from flask import Flask, jsonify, render_template, request

try:
    from web.storage import (
        add_student,
        delete_student,
        get_dashboard_stats,
        get_student_by_roll,
        load_students,
        update_student,
        validate_student_input,
    )
except ImportError:
    from storage import (
        add_student,
        delete_student,
        get_dashboard_stats,
        get_student_by_roll,
        load_students,
        update_student,
        validate_student_input,
    )

app = Flask(__name__)


@app.route("/")
def index():
    """Render the main Student Management System dashboard."""
    return render_template("index.html")


@app.route("/api/students", methods=["GET"])
def api_list_students():
    """Return all student records (optionally filtered) and dashboard stats."""
    all_students = load_students()
    stats = get_dashboard_stats(all_students)

    query = request.args.get("q", "").strip().lower()
    roll_filter = request.args.get("roll", "").strip().lower()

    filtered = all_students
    if roll_filter:
        filtered = [
            student
            for student in filtered
            if roll_filter in student["roll"].lower()
        ]
    elif query:
        filtered = [
            student
            for student in filtered
            if query in student["roll"].lower() or query in student["name"].lower()
        ]

    return jsonify({"students": filtered, "stats": stats})


@app.route("/api/students/<roll>", methods=["GET"])
def api_get_student(roll):
    """Return a single student record by roll number."""
    student = get_student_by_roll(roll)
    if not student:
        return jsonify({"error": f"Student with roll number '{roll}' not found."}), 404

    return jsonify({"student": student})


@app.route("/api/students", methods=["POST"])
def api_create_student():
    """Validate and add a new student record."""
    data = request.get_json(silent=True)
    cleaned, error = validate_student_input(data, require_roll=True)
    if error:
        return jsonify({"error": error}), 400

    student, error, status = add_student(
        name=cleaned["name"],
        roll=cleaned["roll"],
        marks=cleaned["marks"],
    )
    if error:
        return jsonify({"error": error}), status

    stats = get_dashboard_stats()
    return (
        jsonify(
            {
                "student": student,
                "stats": stats,
                "message": f"Student '{student['name']}' added successfully.",
            }
        ),
        status,
    )


@app.route("/api/students/<roll>", methods=["PUT"])
def api_update_student(roll):
    """Validate and update an existing student's name and marks."""
    data = request.get_json(silent=True)
    cleaned, error = validate_student_input(data, require_roll=False)
    if error:
        return jsonify({"error": error}), 400

    student, error, status = update_student(
        roll=roll,
        name=cleaned["name"],
        marks=cleaned["marks"],
    )
    if error:
        return jsonify({"error": error}), status

    stats = get_dashboard_stats()
    return (
        jsonify(
            {
                "student": student,
                "stats": stats,
                "message": f"Student '{student['name']}' updated successfully.",
            }
        ),
        status,
    )


@app.route("/api/students/<roll>", methods=["DELETE"])
def api_delete_student(roll):
    """Delete a student record by roll number."""
    removed, error, status = delete_student(roll)
    if error:
        return jsonify({"error": error}), status

    stats = get_dashboard_stats()
    return (
        jsonify(
            {
                "deleted": removed,
                "stats": stats,
                "message": f"Student '{removed['name']}' deleted successfully.",
            }
        ),
        status,
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
