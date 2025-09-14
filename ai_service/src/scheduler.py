import random
import numpy as np
from typing import List, Dict, Any, Tuple
from dataclasses import dataclass
from ortools.sat.python import cp_model
import json

@dataclass
class Course:
    id: str
    code: str
    title: str
    credits: int
    elective: bool
    mandatory: bool
    department: str
    prerequisites: List[str]
    max_students: int
    min_students: int
    duration: int  # in hours per week
    lab_required: bool
    room_type: str  # 'lecture', 'lab', 'seminar'

@dataclass
class Faculty:
    id: str
    name: str
    department: str
    subjects: List[str]
    availability: List[Dict[str, Any]]
    max_hours_per_week: int
    preferred_time_slots: List[str]

@dataclass
class Room:
    id: str
    number: str
    capacity: int
    type: str
    equipment: List[str]
    department: str

@dataclass
class Student:
    id: str
    name: str
    department: str
    selected_courses: List[str]
    credit_limit: int
    multidisciplinary: bool
    elective_credits_required: int

class TimetableScheduler:
    def __init__(self):
        self.days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        self.time_slots = [
            '08:00-09:00', '09:00-10:00', '10:00-11:00', '11:00-12:00',
            '12:00-13:00', '13:00-14:00', '14:00-15:00', '15:00-16:00',
            '16:00-17:00', '17:00-18:00'
        ]
        self.population_size = 100
        self.generations = 200
        self.mutation_rate = 0.1
        self.crossover_rate = 0.8
        self.elite_size = 10

    def generate_timetable(self, courses: List[Course], faculty: List[Faculty], 
                          rooms: List[Room], students: List[Student]) -> Dict[str, Any]:
        """
        Main method to generate timetable using Genetic Algorithm
        """
        print("Starting timetable generation with Genetic Algorithm...")
        
        # Initialize population
        population = self._initialize_population(courses, faculty, rooms, students)
        
        best_solution = None
        best_fitness = float('inf')
        
        for generation in range(self.generations):
            # Evaluate fitness
            fitness_scores = [self._evaluate_fitness(individual, courses, faculty, rooms, students) 
                            for individual in population]
            
            # Track best solution
            min_fitness = min(fitness_scores)
            if min_fitness < best_fitness:
                best_fitness = min_fitness
                best_solution = population[fitness_scores.index(min_fitness)]
            
            if generation % 20 == 0:
                print(f"Generation {generation}: Best fitness = {best_fitness}")
            
            # Create new population
            new_population = []
            
            # Elitism - keep best solutions
            elite_indices = np.argsort(fitness_scores)[:self.elite_size]
            for idx in elite_indices:
                new_population.append(population[idx])
            
            # Generate offspring
            while len(new_population) < self.population_size:
                parent1 = self._tournament_selection(population, fitness_scores)
                parent2 = self._tournament_selection(population, fitness_scores)
                
                if random.random() < self.crossover_rate:
                    child1, child2 = self._crossover(parent1, parent2)
                else:
                    child1, child2 = parent1.copy(), parent2.copy()
                
                if random.random() < self.mutation_rate:
                    child1 = self._mutate(child1, courses, faculty, rooms)
                if random.random() < self.mutation_rate:
                    child2 = self._mutate(child2, courses, faculty, rooms)
                
                new_population.extend([child1, child2])
            
            population = new_population[:self.population_size]
        
        print(f"Final best fitness: {best_fitness}")
        return self._format_solution(best_solution, courses, faculty, rooms, students)

    def _initialize_population(self, courses: List[Course], faculty: List[Faculty], 
                             rooms: List[Room], students: List[Student]) -> List[List[Dict]]:
        """Initialize random population of timetable solutions"""
        population = []
        
        for _ in range(self.population_size):
            individual = []
            
            for course in courses:
                # Random assignment
                day = random.choice(self.days)
                time_slot = random.choice(self.time_slots)
                
                # Find suitable faculty
                suitable_faculty = [f for f in faculty if course.code in f.subjects]
                if not suitable_faculty:
                    suitable_faculty = faculty  # fallback
                assigned_faculty = random.choice(suitable_faculty)
                
                # Find suitable room
                suitable_rooms = [r for r in rooms if r.type == course.room_type and r.capacity >= course.min_students]
                if not suitable_rooms:
                    suitable_rooms = [r for r in rooms if r.capacity >= course.min_students]
                assigned_room = random.choice(suitable_rooms)
                
                individual.append({
                    'course_id': course.id,
                    'day': day,
                    'time_slot': time_slot,
                    'faculty_id': assigned_faculty.id,
                    'room_id': assigned_room.id
                })
            
            population.append(individual)
        
        return population

    def _evaluate_fitness(self, individual: List[Dict], courses: List[Course], 
                         faculty: List[Faculty], rooms: List[Room], students: List[Student]) -> float:
        """Evaluate fitness of a timetable solution"""
        fitness = 0.0
        
        # Hard constraints (penalty for violations)
        fitness += self._check_hard_constraints(individual, courses, faculty, rooms, students)
        
        # Soft constraints (preference violations)
        fitness += self._check_soft_constraints(individual, courses, faculty, rooms, students)
        
        return fitness

    def _check_hard_constraints(self, individual: List[Dict], courses: List[Course], 
                               faculty: List[Faculty], rooms: List[Room], students: List[Student]) -> float:
        """Check hard constraints that must be satisfied"""
        penalty = 0.0
        
        # 1. No double booking of faculty
        faculty_schedule = {}
        for assignment in individual:
            key = (assignment['faculty_id'], assignment['day'], assignment['time_slot'])
            if key in faculty_schedule:
                penalty += 1000  # High penalty for faculty double booking
            faculty_schedule[key] = assignment
        
        # 2. No double booking of rooms
        room_schedule = {}
        for assignment in individual:
            key = (assignment['room_id'], assignment['day'], assignment['time_slot'])
            if key in room_schedule:
                penalty += 1000  # High penalty for room double booking
            room_schedule[key] = assignment
        
        # 3. Room capacity constraints
        for assignment in individual:
            course = next(c for c in courses if c.id == assignment['course_id'])
            room = next(r for r in rooms if r.id == assignment['room_id'])
            if room.capacity < course.max_students:
                penalty += 500  # Penalty for room capacity violation
        
        # 4. Faculty availability constraints
        for assignment in individual:
            faculty_member = next(f for f in faculty if f.id == assignment['faculty_id'])
            day = assignment['day']
            time_slot = assignment['time_slot']
            
            # Check if faculty is available
            available = False
            for avail in faculty_member.availability:
                if avail['day'] == day and time_slot in avail['timeSlots']:
                    available = True
                    break
            
            if not available:
                penalty += 800  # High penalty for faculty unavailability
        
        return penalty

    def _check_soft_constraints(self, individual: List[Dict], courses: List[Course], 
                               faculty: List[Faculty], rooms: List[Room], students: List[Student]) -> float:
        """Check soft constraints for optimization"""
        penalty = 0.0
        
        # 1. Faculty workload balance
        faculty_hours = {}
        for assignment in individual:
            faculty_id = assignment['faculty_id']
            faculty_hours[faculty_id] = faculty_hours.get(faculty_id, 0) + 1
        
        for faculty_id, hours in faculty_hours.items():
            faculty_member = next(f for f in faculty if f.id == faculty_id)
            if hours > faculty_member.max_hours_per_week:
                penalty += (hours - faculty_member.max_hours_per_week) * 10
        
        # 2. Room utilization
        room_usage = {}
        for assignment in individual:
            room_id = assignment['room_id']
            room_usage[room_id] = room_usage.get(room_id, 0) + 1
        
        total_slots = len(self.days) * len(self.time_slots)
        for room_id, usage in room_usage.items():
            utilization = usage / total_slots
            if utilization < 0.3:  # Low utilization
                penalty += 20
            elif utilization > 0.8:  # Overutilization
                penalty += 30
        
        # 3. Prefer morning slots for core courses
        for assignment in individual:
            course = next(c for c in courses if c.id == assignment['course_id'])
            time_slot = assignment['time_slot']
            if not course.elective and time_slot not in ['08:00-09:00', '09:00-10:00', '10:00-11:00']:
                penalty += 5
        
        return penalty

    def _tournament_selection(self, population: List[List[Dict]], fitness_scores: List[float], 
                            tournament_size: int = 3) -> List[Dict]:
        """Tournament selection for parent selection"""
        tournament_indices = random.sample(range(len(population)), tournament_size)
        tournament_fitness = [fitness_scores[i] for i in tournament_indices]
        winner_index = tournament_indices[np.argmin(tournament_fitness)]
        return population[winner_index]

    def _crossover(self, parent1: List[Dict], parent2: List[Dict]) -> Tuple[List[Dict], List[Dict]]:
        """Single-point crossover"""
        crossover_point = random.randint(1, len(parent1) - 1)
        child1 = parent1[:crossover_point] + parent2[crossover_point:]
        child2 = parent2[:crossover_point] + parent1[crossover_point:]
        return child1, child2

    def _mutate(self, individual: List[Dict], courses: List[Course], 
                faculty: List[Faculty], rooms: List[Room]) -> List[Dict]:
        """Mutation operator"""
        mutated = individual.copy()
        
        # Randomly select an assignment to mutate
        mutation_index = random.randint(0, len(mutated) - 1)
        assignment = mutated[mutation_index]
        
        # Mutate day, time, faculty, or room
        mutation_type = random.choice(['day', 'time', 'faculty', 'room'])
        
        if mutation_type == 'day':
            assignment['day'] = random.choice(self.days)
        elif mutation_type == 'time':
            assignment['time_slot'] = random.choice(self.time_slots)
        elif mutation_type == 'faculty':
            course = next(c for c in courses if c.id == assignment['course_id'])
            suitable_faculty = [f for f in faculty if course.code in f.subjects]
            if suitable_faculty:
                assignment['faculty_id'] = random.choice(suitable_faculty).id
        elif mutation_type == 'room':
            course = next(c for c in courses if c.id == assignment['course_id'])
            suitable_rooms = [r for r in rooms if r.type == course.room_type and r.capacity >= course.min_students]
            if suitable_rooms:
                assignment['room_id'] = random.choice(suitable_rooms).id
        
        return mutated

    def _format_solution(self, solution: List[Dict], courses: List[Course], 
                        faculty: List[Faculty], rooms: List[Room], students: List[Student]) -> Dict[str, Any]:
        """Format the final solution for API response"""
        formatted_solution = {
            'timetable': [],
            'statistics': {
                'total_assignments': len(solution),
                'faculty_utilization': {},
                'room_utilization': {},
                'constraint_violations': 0
            }
        }
        
        # Format timetable entries
        for assignment in solution:
            course = next(c for c in courses if c.id == assignment['course_id'])
            faculty_member = next(f for f in faculty if f.id == assignment['faculty_id'])
            room = next(r for r in rooms if r.id == assignment['room_id'])
            
            formatted_solution['timetable'].append({
                'course': {
                    'id': course.id,
                    'code': course.code,
                    'title': course.title,
                    'credits': course.credits,
                    'department': course.department
                },
                'faculty': {
                    'id': faculty_member.id,
                    'name': faculty_member.name,
                    'department': faculty_member.department
                },
                'room': {
                    'id': room.id,
                    'number': room.number,
                    'capacity': room.capacity,
                    'type': room.type
                },
                'schedule': {
                    'day': assignment['day'],
                    'time_slot': assignment['time_slot']
                }
            })
        
        # Calculate statistics
        faculty_hours = {}
        room_hours = {}
        
        for assignment in solution:
            faculty_id = assignment['faculty_id']
            room_id = assignment['room_id']
            
            faculty_hours[faculty_id] = faculty_hours.get(faculty_id, 0) + 1
            room_hours[room_id] = room_hours.get(room_id, 0) + 1
        
        for faculty_id, hours in faculty_hours.items():
            faculty_member = next(f for f in faculty if f.id == faculty_id)
            formatted_solution['statistics']['faculty_utilization'][faculty_member.name] = {
                'hours': hours,
                'max_hours': faculty_member.max_hours_per_week,
                'utilization_percent': (hours / faculty_member.max_hours_per_week) * 100
            }
        
        for room_id, hours in room_hours.items():
            room = next(r for r in rooms if r.id == room_id)
            total_slots = len(self.days) * len(self.time_slots)
            formatted_solution['statistics']['room_utilization'][room.number] = {
                'hours': hours,
                'total_slots': total_slots,
                'utilization_percent': (hours / total_slots) * 100
            }
        
        return formatted_solution