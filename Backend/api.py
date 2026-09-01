import os
import sys
import shutil
from typing import List, Optional
from datetime import date
from contextlib import asynccontextmanager


# Ensure UTF-8 output on Windows
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

from fastapi import FastAPI, Query, UploadFile, File, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse

from src.parser import TimetableParser
from src.exporter import TimetableExporter
from src.models import Timetable, Session

import json

# Global in-memory cache for ultra-fast (<10ms) responses
CACHED_TIMETABLE: Optional[Timetable] = None
CACHED_SOURCE: str = "timetable.json"


def load_from_json(json_path: str = "timetable.json") -> Optional[Timetable]:
    """Loads timetable from pre-parsed JSON file."""
    if not os.path.exists(json_path):
        json_path = os.path.join(os.path.dirname(__file__), "timetable.json")
    
    if os.path.exists(json_path):
        try:
            with open(json_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            tt = Timetable(
                title=data.get("title", "COMSATS University Timetable"),
                semester=data.get("semester", "SU26"),
                generation_date=data.get("generation_date", ""),
                sessions=[Session.from_dict(s) for s in data.get("sessions", [])]
            )
            return tt
        except Exception as e:
            print(f"Warning loading timetable.json: {e}")
    return None


def get_pdf_path() -> str:
    """Finds the timetable PDF in the target folder or fallback locations."""
    target_dirs = [
        "target",
        os.path.join(os.path.dirname(__file__), "target"),
        os.path.join("..", "target"),
        r"E:\MAD\timetable_scraper\target",
        r"E:\MAD\target"
    ]
    for td in target_dirs:
        if os.path.exists(td) and os.path.isdir(td):
            pdf_files = [
                os.path.join(td, f) for f in os.listdir(td)
                if f.lower().endswith(".pdf")
            ]
            if pdf_files:
                pdf_files.sort(key=lambda x: os.path.getmtime(x), reverse=True)
                return os.path.abspath(pdf_files[0])

    candidates = [
        "CS.pdf",
        os.path.join("..", "CS.pdf"),
        os.path.join(os.path.dirname(__file__), "CS.pdf"),
        os.path.join(os.path.dirname(__file__), "..", "CS.pdf"),
        r"E:\MAD\CS.pdf"
    ]
    for c in candidates:
        if os.path.exists(c):
            return os.path.abspath(c)

    return os.path.abspath(os.path.join("target", "CS.pdf"))


def reload_timetable(pdf_path: Optional[str] = None) -> Timetable:
    global CACHED_TIMETABLE, CACHED_SOURCE
    
    # 1. First priority: Load from single static timetable.json
    tt = load_from_json()
    if tt and tt.sessions and not pdf_path:
        CACHED_TIMETABLE = tt
        CACHED_SOURCE = "timetable.json"
        return CACHED_TIMETABLE

    # 2. Fallback to parsing PDF and writing timetable.json
    if not pdf_path or not os.path.exists(pdf_path):
        pdf_path = get_pdf_path()

    if not os.path.exists(pdf_path):
        raise FileNotFoundError(f"No timetable PDF or JSON found at '{pdf_path}'.")

    parser = TimetableParser(pdf_path)
    CACHED_TIMETABLE = parser.parse()
    CACHED_SOURCE = os.path.basename(pdf_path)

    # Save to timetable.json for permanent fast single source
    try:
        json_data = {
            "title": CACHED_TIMETABLE.title,
            "semester": CACHED_TIMETABLE.semester,
            "generation_date": CACHED_TIMETABLE.generation_date,
            "total_sessions": len(CACHED_TIMETABLE.sessions),
            "sessions": [s.to_dict() for s in CACHED_TIMETABLE.sessions]
        }
        with open("timetable.json", "w", encoding="utf-8") as f:
            json.dump(json_data, f, indent=2, ensure_ascii=False)
    except Exception as e:
        print(f"Notice saving timetable.json: {e}")

    return CACHED_TIMETABLE


def get_active_timetable() -> Timetable:
    global CACHED_TIMETABLE
    if CACHED_TIMETABLE is None:
        reload_timetable()
    return CACHED_TIMETABLE



@asynccontextmanager
async def lifespan(app: FastAPI):
    """Pre-loads timetable data into memory on server startup."""
    try:
        tt = reload_timetable()
        print(f"Backend Ready: Loaded {len(tt.sessions)} sessions from '{CACHED_SOURCE}'")
    except Exception as e:
        print(f"Startup Notice: Timetable not yet loaded: {e}")
    yield


app = FastAPI(
    title="University Timetable REST API",
    description="High-performance backend service powering mobile applications (Flutter, React Native, Kotlin) and web schedule viewers.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for mobile apps, web clients, and localhost
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




@app.get("/", tags=["Health & Info"])
async def root():
    """API Health check and metadata summary."""
    try:
        tt = get_active_timetable()
        return {
            "status": "online",
            "service": "University Timetable Mobile API",
            "version": "1.0.0",
            "semester": tt.semester,
            "title": tt.title,
            "total_sessions": len(tt.sessions),
            "source": CACHED_SOURCE,
            "docs_url": "/docs"
        }
    except Exception as e:
        return {
            "status": "degraded",
            "message": f"Waiting for timetable data: {str(e)}",
            "docs_url": "/docs"
        }



@app.get("/api/schedule", tags=["Schedule Queries"])
async def get_schedule(
    dept: Optional[str] = Query(None, description="Filter by department (e.g. CS, EE, MT, HUM)"),
    section: Optional[str] = Query(None, description="Filter by section (e.g. BCS-1A, BCS-3A, BCS-5A, BCS-7A)"),
    batch: Optional[str] = Query(None, description="Filter by batch (e.g. 2024, 2023, 2022, 2021, FA24, FA23)"),
    day: Optional[str] = Query(None, description="Filter by day (Monday to Friday)"),
    room: Optional[str] = Query(None, description="Filter by classroom / lab name"),
    instructor: Optional[str] = Query(None, description="Filter by instructor name"),
    is_lab: Optional[bool] = Query(None, description="Filter for lab sessions only")
):
    """
    Returns timetable sessions matching any combination of filters.
    If no filters are provided, returns the entire semester schedule.
    """
    tt = get_active_timetable()
    sessions = tt.sessions

    # Helper alias resolver for batch/section
    def resolve_batch_key(query_str: str) -> Optional[str]:
        q = query_str.lower()
        if "2024" in q or "fa24" in q or "sp24" in q or "bcs-1" in q or "bcs-2" in q:
            return "Batch 2024"
        if "2023" in q or "fa23" in q or "sp23" in q or "bcs-3" in q or "bcs-4" in q:
            return "Batch 2023"
        if "2022" in q or "fa22" in q or "sp22" in q or "bcs-5" in q or "bcs-6" in q:
            return "Batch 2022"
        if "2021" in q or "fa21" in q or "sp21" in q or "bcs-7" in q or "bcs-8" in q:
            return "Batch 2021"
        return None

    if dept:
        dept_clean = dept.strip().upper()
        sessions = [
            s for s in sessions
            if dept_clean in s.department.upper() or (dept_clean == "CS" and s.department in ["CS", "SE", "IT"])
        ]

    if batch:
        target_b = resolve_batch_key(batch)
        if target_b:
            sessions = [s for s in sessions if s.batch == target_b]
        else:
            b_clean = batch.strip().lower()
            sessions = [s for s in sessions if b_clean in s.batch.lower()]

    if section:
        target_b = resolve_batch_key(section)
        sec_clean = section.strip().lower()
        if target_b:
            sessions = [s for s in sessions if s.batch == target_b or sec_clean in s.section.lower()]
        else:
            sessions = [s for s in sessions if sec_clean in s.section.lower()]

    if day:
        day_clean = day.strip().lower()
        sessions = [s for s in sessions if s.day.lower() == day_clean]

    if room:
        room_clean = room.strip().lower()
        sessions = [s for s in sessions if room_clean in s.room.lower()]

    if instructor:
        ins_clean = instructor.strip().lower()
        sessions = [s for s in sessions if ins_clean in s.instructor.lower()]

    if is_lab is not None:
        sessions = [s for s in sessions if s.is_lab == is_lab]

    # Sort strictly by slot number then start time
    sessions.sort(key=lambda s: (s.slots[0] if s.slots else 99, s.start_time))

    return {
        "title": tt.title,
        "semester": tt.semester,
        "total_results": len(sessions),
        "sessions": [s.to_dict() for s in sessions]
    }



@app.get("/api/my-schedule", tags=["Schedule Queries"])
async def get_my_schedule(
    courses: str = Query(..., description="Comma-separated course names (e.g. 'Data Structures,Mobile Application Development,Linear Algebra')")
):
    """
    Returns personalized schedule tailored for a student's enrolled course list.
    """
    tt = get_active_timetable()
    course_list = [c.strip() for c in courses.split(",") if c.strip()]

    if not course_list:
        raise HTTPException(status_code=400, detail="Please provide at least one course name.")

    filtered = [
        s for s in tt.sessions
        if any(c.lower() in s.course.lower() for c in course_list)
    ]

    return {
        "requested_courses": course_list,
        "total_sessions": len(filtered),
        "sessions": [s.to_dict() for s in filtered]
    }


@app.get("/api/courses", tags=["Metadata"])
async def get_courses():
    """Returns a list of all distinct courses with metadata and weekly session counts."""
    tt = get_active_timetable()
    courses_map = {}

    for s in tt.sessions:
        if s.course not in courses_map:
            courses_map[s.course] = {
                "course_name": s.course,
                "department": s.department,
                "batch": s.batch,
                "section": s.section,
                "total_weekly_sessions": 0,
                "has_lab": False,
                "instructors": set()
            }
        courses_map[s.course]["total_weekly_sessions"] += 1
        if s.is_lab:
            courses_map[s.course]["has_lab"] = True
        if s.instructor:
            courses_map[s.course]["instructors"].add(s.instructor)

    # Convert sets to lists
    result = []
    for c_info in courses_map.values():
        c_info["instructors"] = sorted(list(c_info["instructors"]))
        result.append(c_info)

    result.sort(key=lambda x: x["course_name"])
    return {
        "total_courses": len(result),
        "courses": result
    }


@app.get("/api/teachers", tags=["Metadata"])
async def get_teachers():
    """Returns a list of all faculty members with total assigned sessions."""
    tt = get_active_timetable()
    teachers_map = {}

    for s in tt.sessions:
        if not s.instructor or s.instructor == "TBA":
            continue
        if s.instructor not in teachers_map:
            teachers_map[s.instructor] = {
                "name": s.instructor,
                "department": s.department,
                "total_sessions": 0,
                "courses_taught": set(),
                "rooms_used": set()
            }
        teachers_map[s.instructor]["total_sessions"] += 1
        teachers_map[s.instructor]["courses_taught"].add(s.course)
        if s.room:
            teachers_map[s.instructor]["rooms_used"].add(s.room)

    result = []
    for t_info in teachers_map.values():
        t_info["courses_taught"] = sorted(list(t_info["courses_taught"]))
        t_info["rooms_used"] = sorted(list(t_info["rooms_used"]))
        result.append(t_info)

    result.sort(key=lambda x: x["name"])
    return {
        "total_teachers": len(result),
        "teachers": result
    }


@app.get("/api/teachers/{teacher_name}", tags=["Schedule Queries"])
async def get_teacher_schedule(teacher_name: str):
    """Returns the weekly schedule for a specific teacher."""
    tt = get_active_timetable()
    query = teacher_name.strip().lower()
    matching = [s for s in tt.sessions if query in s.instructor.lower()]

    if not matching:
        raise HTTPException(status_code=404, detail=f"No sessions found for teacher '{teacher_name}'")

    return {
        "instructor": matching[0].instructor,
        "department": matching[0].department,
        "total_sessions": len(matching),
        "sessions": [s.to_dict() for s in matching]
    }


@app.get("/api/rooms", tags=["Metadata"])
async def get_rooms():
    """Returns a list of all unique classrooms and laboratories."""
    tt = get_active_timetable()
    rooms_set = set(s.room for s in tt.sessions if s.room and s.room != "TBA")
    return {
        "total_rooms": len(rooms_set),
        "rooms": sorted(list(rooms_set))
    }


@app.get("/api/free-rooms", tags=["Schedule Queries"])
async def get_free_rooms(
    day: str = Query("Monday", description="Day of the week (e.g. Monday, Tuesday, Wednesday, Thursday, Friday)"),
    slot: int = Query(1, ge=1, le=5, description="Slot number (1 to 5)")
):
    """
    Finds classrooms and labs that are completely unoccupied for a given day and slot.
    """
    tt = get_active_timetable()
    all_rooms = sorted(list(set(s.room for s in tt.sessions if s.room and s.room != "TBA")))
    
    occupied = set(
        s.room for s in tt.sessions
        if s.day.lower() == day.strip().lower() and slot in s.slots
    )
    free_rooms = [r for r in all_rooms if r not in occupied]

    return {
        "day": day.capitalize(),
        "slot": slot,
        "total_available": len(free_rooms),
        "free_rooms": free_rooms,
        "occupied_rooms": sorted(list(occupied))
    }


@app.get("/api/departments", tags=["Metadata"])
async def get_departments():
    """Returns list of available departments with session counts."""
    tt = get_active_timetable()
    depts = {}
    for s in tt.sessions:
        depts[s.department] = depts.get(s.department, 0) + 1
    return {"departments": depts}


@app.get("/api/batches", tags=["Metadata"])
async def get_batches():
    """Returns list of batches and student counts."""
    tt = get_active_timetable()
    batches = {}
    for s in tt.sessions:
        b = s.batch or "General"
        batches[b] = batches.get(b, 0) + 1
    return {"batches": batches}


@app.get("/api/sections", tags=["Metadata"])
async def get_sections():
    """Returns list of class sections."""
    tt = get_active_timetable()
    sections = {}
    for s in tt.sessions:
        sec = s.section or "General"
        sections[sec] = sections.get(sec, 0) + 1
    return {"sections": sections}


@app.get("/api/export/ics", tags=["Exports & Calendar Sync"])
async def export_ics(
    courses: Optional[str] = Query(None, description="Optional comma-separated course names for personal schedule calendar"),
    dept: Optional[str] = Query(None, description="Optional department filter")
):
    """
    Generates and downloads an iCalendar (.ics) file directly to the mobile device.
    """
    tt = get_active_timetable()
    out_dir = os.path.join("output", "ICS")
    os.makedirs(out_dir, exist_ok=True)
    
    course_list = [c.strip() for c in courses.split(",")] if courses else None
    temp_ics = os.path.join(out_dir, "calendar_export.ics")
    
    TimetableExporter.to_ics(tt, temp_ics, course_filter=course_list)
    
    return FileResponse(
        temp_ics,
        media_type="text/calendar",
        filename="university_schedule.ics"
    )


@app.get("/api/export/pdf", tags=["Exports & Calendar Sync"])
async def export_pdf():
    """Generates and downloads a formatted PDF timetable."""
    tt = get_active_timetable()
    out_dir = os.path.join("output", "PDF")
    os.makedirs(out_dir, exist_ok=True)
    
    temp_pdf = os.path.join(out_dir, "timetable_export.pdf")
    TimetableExporter.to_pdf(tt, temp_pdf)
    
    return FileResponse(
        temp_pdf,
        media_type="application/pdf",
        filename="university_timetable.pdf"
    )


@app.post("/api/admin/upload-pdf", tags=["Admin"])
async def upload_new_timetable(file: UploadFile = File(...)):
    """
    Uploads a new timetable PDF into target/ and immediately refreshes the API cache.
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only .pdf files are accepted.")

    target_dir = "target"
    os.makedirs(target_dir, exist_ok=True)
    save_path = os.path.join(target_dir, file.filename)

    with open(save_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Immediately reload cache with new PDF
    new_tt = reload_timetable(save_path)

    return {
        "status": "success",
        "message": f"Successfully uploaded and parsed '{file.filename}'",
        "total_sessions": len(new_tt.sessions),
        "semester": new_tt.semester
    }


if __name__ == "__main__":
    import uvicorn
    # Default local dev port 8000
    uvicorn.run("api:app", host="0.0.0.0", port=8000, reload=True)
