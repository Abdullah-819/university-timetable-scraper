import re
from typing import List, Dict, Any, Optional, Callable
import pdfplumber

from src.models import Session, Timetable

COURSE_METADATA: Dict[str, Dict[str, Any]] = {
    # 1st Year / Batch 2024 / Semester 1 / BCS-1A
    "Programming Fundamentals": {
        "batch": "Batch 2024",
        "semester_level": "1st Year (Sem 1)",
        "section": "BCS-1A",
        "default_dept": "CS"
    },
    "Calculus and Analytic Geometry": {
        "batch": "Batch 2024",
        "semester_level": "1st Year (Sem 1)",
        "section": "BCS-1A",
        "default_dept": "MT"
    },
    "Applied Physics": {
        "batch": "Batch 2024",
        "semester_level": "1st Year (Sem 1)",
        "section": "BCS-1A",
        "default_dept": "EE"
    },

    # 2nd Year / Batch 2023 / Semester 3 / BCS-3A
    "Data Structures": {
        "batch": "Batch 2023",
        "semester_level": "2nd Year (Sem 3)",
        "section": "BCS-3A",
        "default_dept": "CS"
    },
    "Computer Organization and Assembly Language": {
        "batch": "Batch 2023",
        "semester_level": "2nd Year (Sem 3)",
        "section": "BCS-3A",
        "default_dept": "CS"
    },
    "Fundamentals Digital Logic Design": {
        "batch": "Batch 2023",
        "semester_level": "2nd Year (Sem 3)",
        "section": "BCS-3A",
        "default_dept": "EE"
    },
    "Linear Algebra": {
        "batch": "Batch 2023",
        "semester_level": "2nd Year (Sem 3)",
        "section": "BCS-3A",
        "default_dept": "MT"
    },

    # 3rd Year / Batch 2022 / Semester 5 / BCS-5A
    "Mobile Application Development": {
        "batch": "Batch 2022",
        "semester_level": "3rd Year (Sem 5)",
        "section": "BCS-5A",
        "default_dept": "CS"
    },
    "Web Development": {
        "batch": "Batch 2022",
        "semester_level": "3rd Year (Sem 5)",
        "section": "BCS-5A",
        "default_dept": "CS"
    },
    "Multivariable Calculus": {
        "batch": "Batch 2022",
        "semester_level": "3rd Year (Sem 5)",
        "section": "BCS-5A",
        "default_dept": "MT"
    },
    "Human Resource Management": {
        "batch": "Batch 2022",
        "semester_level": "3rd Year (Sem 5)",
        "section": "BCS-5A",
        "default_dept": "HUM"
    },

    # 4th Year / Batch 2021 / Semester 7 / BCS-7A
    "Machine Learning": {
        "batch": "Batch 2021",
        "semester_level": "4th Year (Sem 7)",
        "section": "BCS-7A",
        "default_dept": "CS"
    },
    "Compiler Construction": {
        "batch": "Batch 2021",
        "semester_level": "4th Year (Sem 7)",
        "section": "BCS-7A",
        "default_dept": "CS"
    },
    "Information Security": {
        "batch": "Batch 2021",
        "semester_level": "4th Year (Sem 7)",
        "section": "BCS-7A",
        "default_dept": "CS"
    },
}

class TimetableParser:
    """Parser for university aSc Timetables PDF format."""

    DEFAULT_DAYS = [
        "Monday", "Monday",
        "Tuesday", "Tuesday",
        "Wednesday", "Wednesday",
        "Thursday", "Thursday",
        "Friday", "Friday"
    ]

    DEFAULT_SLOTS = {
        1: {"name": "Slot 1", "start": "08:30", "end": "09:55"},
        2: {"name": "Slot 2", "start": "09:55", "end": "11:20"},
        3: {"name": "Slot 3", "start": "11:20", "end": "12:45"},
        4: {"name": "Slot 4", "start": "13:40", "end": "15:05"},
        5: {"name": "Slot 5", "start": "15:05", "end": "16:30"},
    }

    def __init__(self, pdf_path: str):
        self.pdf_path = pdf_path

    def parse(self, progress_callback: Optional[Callable[[int, int, str, int], None]] = None) -> Timetable:
        timetable = Timetable()
        all_sessions: List[Session] = []

        with pdfplumber.open(self.pdf_path) as pdf:
            total_pages = len(pdf.pages)
            current_day = "Monday"
            
            for page_idx, page in enumerate(pdf.pages):
                page_text = page.extract_text() or ""
                
                # Extract metadata if available on first page
                if page_idx == 0:
                    sem_match = re.search(r'Timetable\s+([A-Za-z0-9]+)\s+([^,\n]+)(?:,([^\n]+))?', page_text)
                    if sem_match:
                        timetable.semester = sem_match.group(1).strip()
                        timetable.title = f"{sem_match.group(2).strip()}" + (f", {sem_match.group(3).strip()}" if sem_match.group(3) else "")
                    
                    gen_match = re.search(r'Timetable generated:(\d{2}/\d{2}/\d{4})', page_text)
                    if gen_match:
                        timetable.generation_date = gen_match.group(1).strip()

                # Determine Day for current page
                day_found = None
                for possible_day in ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]:
                    if possible_day in page_text.split("\n")[:4]:
                        day_found = possible_day
                        break
                
                if day_found:
                    current_day = day_found
                elif page_idx < len(self.DEFAULT_DAYS):
                    current_day = self.DEFAULT_DAYS[page_idx]

                tables = page.extract_tables()
                if tables:
                    table = tables[0]
                    sessions = self._parse_page_table(table, current_day)
                    all_sessions.extend(sessions)

                if progress_callback:
                    progress_callback(page_idx + 1, total_pages, current_day, len(all_sessions))

        # Merge consecutive single-slot sessions into combined sessions
        timetable.sessions = self._merge_consecutive_sessions(all_sessions)
        return timetable

    def _merge_consecutive_sessions(self, sessions: List[Session]) -> List[Session]:
        """
        Merges consecutive sessions for the same course, instructor, and room on the same day
        (e.g. Slot 4 + Slot 5 continuous theory lectures).
        """
        if not sessions:
            return []

        # Sort by day, course, instructor, room, and start slot
        sessions_sorted = sorted(
            sessions,
            key=lambda s: (s.day, s.course, s.instructor, s.room, s.is_lab, s.slots[0] if s.slots else 0)
        )

        merged: List[Session] = []
        for s in sessions_sorted:
            if not merged:
                merged.append(s)
                continue

            last = merged[-1]
            can_merge = (
                last.day == s.day and
                last.course == s.course and
                last.instructor == s.instructor and
                last.room == s.room and
                last.is_lab == s.is_lab and
                last.slots and s.slots and
                last.slots[-1] + 1 == s.slots[0]
            )

            if can_merge:
                last.slots = sorted(list(set(last.slots + s.slots)))
                last.end_time = s.end_time
                if not last.is_lab:
                    last.session_type = "Lecture" if len(last.slots) == 1 else "2-Hour Lecture"
                last.is_one_hr = False
            else:
                merged.append(s)

        day_order = {d: i for i, d in enumerate(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"])}
        merged.sort(key=lambda s: (day_order.get(s.day, 99), s.slots[0] if s.slots else 99, s.start_time, s.course))
        return merged


    def _parse_page_table(self, table: List[List[Optional[str]]], day: str) -> List[Session]:
        sessions: List[Session] = []
        if len(table) < 3:
            return sessions

        # Column mapping:
        # Col 0: Course Name
        # Col 1: Slot 1
        # Col 2: Slot 2
        # Col 3: Slot 3
        # Col 4: Break (Fehm Ul Quran / Prayer Break)
        # Col 5: Slot 4
        # Col 6: Slot 5
        col_to_slot = {1: 1, 2: 2, 3: 3, 5: 4, 6: 5}

        for r_idx in range(2, len(table)):
            row = table[r_idx]
            course_name = (row[0] or "").strip()
            if not course_name:
                continue

            col_idx = 1
            while col_idx < len(row):
                if col_idx == 4:  # Skip Break column
                    col_idx += 1
                    continue

                cell = row[col_idx]
                if cell is not None and cell.strip() and "kaerB" not in cell and "Break" not in cell:
                    # Determine slot span (if subsequent columns in table are None)
                    slot_nums = [col_to_slot.get(col_idx, col_idx)]
                    next_col = col_idx + 1
                    while next_col < len(row):
                        if next_col == 4:  # Cannot span across break
                            break
                        if row[next_col] is None and next_col in col_to_slot:
                            slot_nums.append(col_to_slot[next_col])
                            next_col += 1
                        else:
                            break

                    cell_text = cell.strip()
                    lines = [l.strip() for l in cell_text.split("\n") if l.strip()]
                    parsed_meta = self._parse_cell_lines(lines, course_name)

                    start_time = self.DEFAULT_SLOTS[slot_nums[0]]["start"]
                    end_time = self.DEFAULT_SLOTS[slot_nums[-1]]["end"]

                    # Metadata lookup for Batch and Section
                    meta_info = COURSE_METADATA.get(course_name, {})
                    batch = meta_info.get("batch", "General")
                    section = meta_info.get("section", "BCS")

                    session = Session(
                        day=day,
                        course=course_name,
                        session_type=parsed_meta["session_type"],
                        instructor=parsed_meta["instructor"],
                        department=parsed_meta["department"],
                        room=parsed_meta["room"],
                        capacity=parsed_meta["capacity"],
                        start_time=start_time,
                        end_time=end_time,
                        slots=slot_nums,
                        is_lab=parsed_meta["is_lab"],
                        is_one_hr=parsed_meta["is_one_hr"],
                        raw_text=cell_text,
                        batch=batch,
                        section=section
                    )
                    sessions.append(session)
                    col_idx = next_col
                else:
                    col_idx += 1

        return sessions

    def _parse_cell_lines(self, lines: List[str], expected_course: str) -> Dict[str, Any]:
        if not lines:
            return {
                "instructor": "TBA",
                "department": "CS",
                "room": "TBA",
                "capacity": None,
                "is_lab": False,
                "is_one_hr": False,
                "session_type": "Lecture"
            }

        instructor_raw = lines[0]
        room_raw = lines[-1] if len(lines) > 1 else ""
        full_text = " ".join(lines)

        # Department & Instructor extraction
        meta_info = COURSE_METADATA.get(expected_course, {})
        dept = meta_info.get("default_dept", "CS")
        instructor = instructor_raw

        dept_match = re.match(r'^(EE|MT|CS|SE|HUM|PHY)\s+(.*)', instructor_raw, re.IGNORECASE)
        if dept_match:
            dept = dept_match.group(1).upper()
            instructor = dept_match.group(2)

        # Room and capacity extraction
        room = room_raw
        capacity = None
        cap_match = re.search(r'^(.*?)\s*\(([0-9]+)\)$', room_raw)
        if cap_match:
            room = cap_match.group(1).strip()
            capacity = int(cap_match.group(2))

        # Check session type
        is_lab = bool(re.search(r'\(lab\)', full_text, re.IGNORECASE))
        is_one_hr = bool(re.search(r'\(1\s*hr\)', full_text, re.IGNORECASE))

        if is_lab:
            session_type = "Lab"
        elif is_one_hr:
            session_type = "1-Hour Lecture"
        else:
            session_type = "Lecture"

        return {
            "instructor": instructor.strip(),
            "department": dept,
            "room": room.strip(),
            "capacity": capacity,
            "is_lab": is_lab,
            "is_one_hr": is_one_hr,
            "session_type": session_type
        }

