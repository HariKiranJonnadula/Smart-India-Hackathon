from flask import Flask, request, jsonify
from flask_cors import CORS
import json
from scheduler import TimetableScheduler, Course, Faculty, Room, Student

app = Flask(__name__)
CORS(app)

scheduler = TimetableScheduler()

@app.route('/api/schedule/generate', methods=['POST'])
def generate_schedule():
    try:
        data = request.json
        
        # Convert data to dataclass objects
        courses = [Course(
            id=course['_id'],
            code=course['courseCode'],
            title=course['title'],
            credits=course['credits'],
            elective=course.get('elective', False),
            mandatory=course.get('mandatory', True),
            department=course.get('department', 'General'),
            prerequisites=course.get('prerequisites', []),
            max_students=course.get('maxStudents', 50),
            min_students=course.get('minStudents', 5),
            duration=course.get('duration', 1),
            lab_required=course.get('labRequired', False),
            room_type=course.get('roomType', 'lecture')
        ) for course in data['courses']]
        
        faculty = [Faculty(
            id=fac['_id'],
            name=fac['name'],
            department=fac.get('department', 'General'),
            subjects=fac.get('subjects', []),
            availability=fac.get('availability', []),
            max_hours_per_week=fac.get('maxHoursPerWeek', 20),
            preferred_time_slots=fac.get('preferredTimeSlots', [])
        ) for fac in data['faculty']]
        
        rooms = [Room(
            id=room['_id'],
            number=room['roomNumber'],
            capacity=room['capacity'],
            type=room['type'],
            equipment=room.get('equipment', []),
            department=room.get('department', 'General')
        ) for room in data['rooms']]
        
        students = [Student(
            id=student['_id'],
            name=student['name'],
            department=student.get('department', 'General'),
            selected_courses=student.get('selectedCourses', []),
            credit_limit=student.get('creditLimit', 24),
            multidisciplinary=student.get('multidisciplinary', False),
            elective_credits_required=student.get('electiveCreditsRequired', 6)
        ) for student in data['students']]
        
        # Generate timetable using genetic algorithm
        algorithm = data.get('algorithm', 'genetic')  # 'genetic' or 'constraint'
        
        if algorithm == 'constraint':
            result = scheduler.generate_with_constraint_solver(courses, faculty, rooms, students)
        else:
            result = scheduler.generate_timetable(courses, faculty, rooms, students)
        
        return jsonify({
            'success': True,
            'data': result,
            'message': 'Timetable generated successfully'
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'message': 'Failed to generate timetable'
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'service': 'AI Timetable Scheduler'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
