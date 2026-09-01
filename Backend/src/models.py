from dataclasses import dataclass, field, asdict
from typing import List, Optional, Dict, Any

@dataclass
class Session:
    day: str
    course: str
    session_type: str  # "Lecture", "Lab", "1-Hour Lecture"
    instructor: str
    department: str
    room: str
    capacity: Optional[int]
    start_time: str
    end_time: str
    slots: List[int]
    is_lab: bool
    is_one_hr: bool
    raw_text: str = ""
    batch: str = ""
    section: str = ""

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Session":
        return cls(
            day=data.get("day", ""),
            course=data.get("course", ""),
            session_type=data.get("session_type", "Lecture"),
            instructor=data.get("instructor", "TBA"),
            department=data.get("department", "CS"),
            room=data.get("room", "TBA"),
            capacity=data.get("capacity"),
            start_time=data.get("start_time", ""),
            end_time=data.get("end_time", ""),
            slots=data.get("slots", [1]),
            is_lab=data.get("is_lab", False),
            is_one_hr=data.get("is_one_hr", False),
            raw_text=data.get("raw_text", ""),
            batch=data.get("batch", ""),
            section=data.get("section", "")
        )


@dataclass
class Timetable:
    title: str = "COMSATS University Islamabad, Sahiwal"
    semester: str = "SU26"
    generation_date: str = ""
    sessions: List[Session] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "title": self.title,
            "semester": self.semester,
            "generation_date": self.generation_date,
            "total_sessions": len(self.sessions),
            "sessions": [s.to_dict() for s in self.sessions]
        }

    def filter_by_department(self, dept: str) -> "Timetable":
        dept_clean = dept.strip().upper()
        filtered = [
            s for s in self.sessions
            if dept_clean in s.department.upper() or dept_clean in s.instructor.upper() or (dept_clean == "CS" and s.department in ["CS", "SE", "IT"])
        ]
        return Timetable(
            title=f"{self.title} - Dept: {dept}",
            semester=self.semester,
            generation_date=self.generation_date,
            sessions=filtered
        )

    def filter_by_section(self, section: str) -> "Timetable":
        sec_clean = section.strip().lower()
        filtered = [
            s for s in self.sessions
            if sec_clean in s.section.lower() or sec_clean in s.course.lower()
        ]
        return Timetable(
            title=f"{self.title} - Section: {section}",
            semester=self.semester,
            generation_date=self.generation_date,
            sessions=filtered
        )

    def filter_by_batch(self, batch: str) -> "Timetable":
        batch_clean = batch.strip().lower()
        filtered = [
            s for s in self.sessions
            if batch_clean in s.batch.lower() or batch_clean in s.course.lower()
        ]
        return Timetable(
            title=f"{self.title} - Batch: {batch}",
            semester=self.semester,
            generation_date=self.generation_date,
            sessions=filtered
        )

