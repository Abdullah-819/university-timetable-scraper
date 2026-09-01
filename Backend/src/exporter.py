import json
import csv
from datetime import datetime, timedelta, date
from typing import List, Optional
import pandas as pd
from icalendar import Calendar, Event, vRecur

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, landscape
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

from src.models import Timetable, Session

DAY_TO_WEEKDAY = {
    "Monday": 0,
    "Tuesday": 1,
    "Wednesday": 2,
    "Thursday": 3,
    "Friday": 4,
    "Saturday": 5,
    "Sunday": 6,
}

DAY_TO_ICAL_BYDAY = {
    "Monday": "MO",
    "Tuesday": "TU",
    "Wednesday": "WE",
    "Thursday": "TH",
    "Friday": "FR",
    "Saturday": "SA",
    "Sunday": "SU",
}

class TimetableExporter:
    """Exports timetable data to multiple formats."""

    @staticmethod
    def to_json(timetable: Timetable, filepath: str, indent: int = 2):
        with open(filepath, "w", encoding="utf-8") as f:
            json.dump(timetable.to_dict(), f, indent=indent, ensure_ascii=False)

    @staticmethod
    def to_csv(timetable: Timetable, filepath: str):
        sessions = [s.to_dict() for s in timetable.sessions]
        if not sessions:
            return
        fieldnames = [
            "day", "course", "session_type", "instructor", "department",
            "room", "capacity", "start_time", "end_time", "slots", "is_lab", "is_one_hr", "batch", "section"
        ]
        with open(filepath, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
            writer.writeheader()
            for s in sessions:
                s_copy = dict(s)
                s_copy["slots"] = ",".join(map(str, s_copy["slots"]))
                writer.writerow(s_copy)

    @staticmethod
    def to_excel(timetable: Timetable, filepath: str):
        sessions = [s.to_dict() for s in timetable.sessions]
        df = pd.DataFrame(sessions)
        if not df.empty:
            df["slots"] = df["slots"].apply(lambda sl: ",".join(map(str, sl)))
            df.to_excel(filepath, index=False, engine="openpyxl")

    @staticmethod
    def to_pdf(timetable: Timetable, filepath: str, title: Optional[str] = None):
        """Exports timetable to a beautifully formatted PDF document."""
        doc = SimpleDocTemplate(
            filepath,
            pagesize=landscape(letter),
            rightMargin=24,
            leftMargin=24,
            topMargin=24,
            bottomMargin=24
        )
        elements = []
        styles = getSampleStyleSheet()

        title_style = ParagraphStyle(
            'DocTitle',
            parent=styles['Heading1'],
            fontName='Helvetica-Bold',
            fontSize=16,
            textColor=colors.HexColor('#0f172a'),
            spaceAfter=4,
            alignment=1
        )
        subtitle_style = ParagraphStyle(
            'DocSubtitle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=9,
            textColor=colors.HexColor('#475569'),
            spaceAfter=12,
            alignment=1
        )
        cell_style = ParagraphStyle(
            'CellText',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=8,
            leading=10,
            textColor=colors.HexColor('#1e293b')
        )
        cell_bold = ParagraphStyle(
            'CellBold',
            parent=cell_style,
            fontName='Helvetica-Bold'
        )
        header_style = ParagraphStyle(
            'HeaderCell',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=8,
            leading=10,
            textColor=colors.white
        )

        doc_title = title or timetable.title
        elements.append(Paragraph(doc_title, title_style))
        elements.append(Paragraph(
            f"Semester: {timetable.semester} | Generated: {timetable.generation_date or datetime.today().strftime('%d/%m/%Y')} | Total Sessions: {len(timetable.sessions)}",
            subtitle_style
        ))

        table_data = [
            [
                Paragraph("Day", header_style),
                Paragraph("Time / Slots", header_style),
                Paragraph("Course Name", header_style),
                Paragraph("Type", header_style),
                Paragraph("Instructor (Dept)", header_style),
                Paragraph("Room & Capacity", header_style),
            ]
        ]

        day_order = {"Monday": 0, "Tuesday": 1, "Wednesday": 2, "Thursday": 3, "Friday": 4, "Saturday": 5, "Sunday": 6}
        sorted_sessions = sorted(
            timetable.sessions,
            key=lambda s: (day_order.get(s.day, 99), s.start_time, s.course)
        )

        for s in sorted_sessions:
            type_label = f"<font color='{'#b45309' if s.is_lab else '#047857'}'><b>{'[LAB]' if s.is_lab else ('[1-HR]' if s.is_one_hr else '[LEC]')}</b></font>"
            room_cap = f"{s.room}" + (f" (Cap: {s.capacity})" if s.capacity else "")
            slots_str = f"{s.start_time} - {s.end_time}<br/><font color='#64748b' size='7'>Slots: {s.slots}</font>"

            table_data.append([
                Paragraph(s.day, cell_bold),
                Paragraph(slots_str, cell_style),
                Paragraph(f"<b>{s.course}</b>", cell_style),
                Paragraph(type_label, cell_style),
                Paragraph(f"{s.instructor} ({s.department})", cell_style),
                Paragraph(room_cap, cell_style),
            ])

        col_widths = [65, 100, 210, 55, 170, 140]
        t = Table(table_data, colWidths=col_widths, repeatRows=1)
        
        t_style = [
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e293b')),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 6),
            ('TOPPADDING', (0, 0), (-1, 0), 6),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ('TOPPADDING', (0, 1), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 1), (-1, -1), 4),
        ]

        for r_idx in range(1, len(table_data)):
            if r_idx % 2 == 0:
                t_style.append(('BACKGROUND', (0, r_idx), (-1, r_idx), colors.HexColor('#f8fafc')))
            else:
                t_style.append(('BACKGROUND', (0, r_idx), (-1, r_idx), colors.HexColor('#ffffff')))

        t.setStyle(TableStyle(t_style))
        elements.append(t)
        doc.build(elements)


    @staticmethod
    def to_ics(
        timetable: Timetable,
        filepath: str,
        semester_start_date: Optional[date] = None,
        total_weeks: int = 16,
        course_filter: Optional[List[str]] = None,
        teacher_filter: Optional[str] = None,
    ):
        """
        Exports sessions to an iCalendar (.ics) format with recurring weekly rules (RRULE).
        Can be imported directly into Google Calendar, Outlook, and Apple Calendar.
        """
        cal = Calendar()
        cal.add("prodid", "-//University Timetable Scraper//EN")
        cal.add("version", "2.0")
        cal.add("x-wr-calname", f"{timetable.title} ({timetable.semester})")

        # Default semester start to the next coming Monday if not provided
        if not semester_start_date:
            today = date.today()
            days_ahead = (0 - today.weekday()) % 7
            if days_ahead == 0 and today.weekday() != 0:
                days_ahead = 7
            semester_start_date = today + timedelta(days=days_ahead)

        # Calculate semester end date
        semester_end_date = semester_start_date + timedelta(weeks=total_weeks)

        for session in timetable.sessions:
            if course_filter:
                if not any(cf.lower() in session.course.lower() for cf in course_filter):
                    continue
            if teacher_filter:
                if teacher_filter.lower() not in session.instructor.lower():
                    continue

            weekday = DAY_TO_WEEKDAY.get(session.day, 0)
            # Find first occurrence date of this weekday on or after semester_start_date
            day_offset = (weekday - semester_start_date.weekday()) % 7
            first_event_date = semester_start_date + timedelta(days=day_offset)

            start_hour, start_min = map(int, session.start_time.split(":"))
            end_hour, end_min = map(int, session.end_time.split(":"))

            event_start = datetime(
                first_event_date.year, first_event_date.month, first_event_date.day,
                start_hour, start_min
            )
            event_end = datetime(
                first_event_date.year, first_event_date.month, first_event_date.day,
                end_hour, end_min
            )

            event = Event()
            event.add("summary", f"{session.course} ({session.session_type})")
            event.add("dtstart", event_start)
            event.add("dtend", event_end)
            event.add("location", session.room or "TBA")
            
            description = (
                f"Course: {session.course}\n"
                f"Session: {session.session_type}\n"
                f"Instructor: {session.instructor} ({session.department})\n"
                f"Room: {session.room} " + (f"(Cap: {session.capacity})" if session.capacity else "") + "\n"
                f"Time: {session.start_time} - {session.end_time} (Slots: {session.slots})"
            )
            event.add("description", description)

            # Weekly recurrence rule
            ical_day = DAY_TO_ICAL_BYDAY.get(session.day, "MO")
            event.add("rrule", {
                "freq": "weekly",
                "byday": ical_day,
                "until": datetime(semester_end_date.year, semester_end_date.month, semester_end_date.day, 23, 59, 59)
            })

            cal.add_component(event)

        with open(filepath, "wb") as f:
            f.write(cal.to_ical())

    @staticmethod
    def to_html_table(timetable: Timetable, filepath: str, title: str = "University Timetable"):
        """Generates a clean, standalone interactive HTML timetable view."""
        days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
        slots = [
            {"id": 1, "label": "Slot 1 (08:30 - 09:55)"},
            {"id": 2, "label": "Slot 2 (09:55 - 11:20)"},
            {"id": 3, "label": "Slot 3 (11:20 - 12:45)"},
            {"id": "break", "label": "Prayer / Break (12:45 - 13:40)"},
            {"id": 4, "label": "Slot 4 (13:40 - 15:05)"},
            {"id": 5, "label": "Slot 5 (15:05 - 16:30)"},
        ]

        html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title} - {timetable.semester}</title>
    <style>
        :root {{
            --bg-color: #0f172a;
            --card-bg: #1e293b;
            --border-color: #334155;
            --text-main: #f8fafc;
            --text-sub: #94a3b8;
            --primary: #38bdf8;
            --lab-color: #f59e0b;
            --lec-color: #10b981;
        }}
        body {{
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background-color: var(--bg-color);
            color: var(--text-main);
            margin: 0;
            padding: 24px;
        }}
        h1 {{
            margin-bottom: 4px;
            color: var(--primary);
        }}
        .subtitle {{
            color: var(--text-sub);
            margin-bottom: 24px;
        }}
        .controls {{
            display: flex;
            gap: 12px;
            margin-bottom: 20px;
            flex-wrap: wrap;
        }}
        input, select {{
            padding: 10px 14px;
            background: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            color: var(--text-main);
            font-size: 14px;
        }}
        .table-container {{
            overflow-x: auto;
            border-radius: 8px;
            border: 1px solid var(--border-color);
            background: var(--card-bg);
        }}
        table {{
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
        }}
        th, td {{
            border: 1px solid var(--border-color);
            padding: 12px;
            text-align: left;
            vertical-align: top;
        }}
        th {{
            background: #0f172a;
            color: var(--primary);
            position: sticky;
            top: 0;
        }}
        .day-header {{
            font-weight: bold;
            background: #1e293b;
            color: #38bdf8;
            width: 110px;
        }}
        .session-card {{
            background: rgba(255, 255, 255, 0.05);
            border-left: 4px solid var(--lec-color);
            border-radius: 4px;
            padding: 8px 10px;
            margin-bottom: 6px;
        }}
        .session-card.lab {{
            border-left-color: var(--lab-color);
        }}
        .course-title {{
            font-weight: 600;
            color: #fff;
            margin-bottom: 3px;
        }}
        .instructor-name {{
            color: #cbd5e1;
            font-size: 12px;
        }}
        .room-tag {{
            display: inline-block;
            background: rgba(56, 189, 248, 0.2);
            color: var(--primary);
            font-size: 11px;
            padding: 2px 6px;
            border-radius: 4px;
            margin-top: 4px;
        }}
        .badge {{
            font-size: 10px;
            padding: 2px 5px;
            border-radius: 3px;
            margin-left: 4px;
            font-weight: bold;
        }}
        .badge.lab {{ background: rgba(245, 158, 11, 0.2); color: #f59e0b; }}
        .badge.lec {{ background: rgba(16, 185, 129, 0.2); color: #10b981; }}
    </style>
</head>
<body>
    <h1>{timetable.title}</h1>
    <div class="subtitle">Semester: {timetable.semester} | Generated: {timetable.generation_date} | Total Sessions: {len(timetable.sessions)}</div>
    
    <div class="controls">
        <input type="text" id="searchInput" placeholder="Filter by course, teacher, or room..." onkeyup="filterTimetable()" style="width: 300px;">
    </div>

    <div class="table-container">
        <table id="timetable">
            <thead>
                <tr>
                    <th>Day</th>
                    <th>Slot 1<br><small>08:30 - 09:55</small></th>
                    <th>Slot 2<br><small>09:55 - 11:20</small></th>
                    <th>Slot 3<br><small>11:20 - 12:45</small></th>
                    <th>Prayer / Break<br><small>12:45 - 13:40</small></th>
                    <th>Slot 4<br><small>13:40 - 15:05</small></th>
                    <th>Slot 5<br><small>15:05 - 16:30</small></th>
                </tr>
            </thead>
            <tbody>
    """

        for day in days:
            html_content += f"<tr><td class='day-header'>{day}</td>"
            for slot_num in [1, 2, 3]:
                matching_sessions = [s for s in timetable.sessions if s.day == day and slot_num in s.slots]
                html_content += "<td>"
                for s in matching_sessions:
                    badge_class = "lab" if s.is_lab else "lec"
                    badge_label = "LAB" if s.is_lab else ("1-HR" if s.is_one_hr else "LEC")
                    html_content += f"""
                    <div class="session-card {'lab' if s.is_lab else 'lec'}" data-text="{s.course} {s.instructor} {s.room}">
                        <div class="course-title">{s.course} <span class="badge {badge_class}">{badge_label}</span></div>
                        <div class="instructor-name">{s.instructor} ({s.department})</div>
                        <div class="room-tag">{s.room} {f'({s.capacity})' if s.capacity else ''}</div>
                    </div>
                    """
                html_content += "</td>"

            html_content += "<td style='background: rgba(0,0,0,0.2); text-align: center; color: #64748b; font-size: 11px;'>Fehm Ul Quran / Prayer Break</td>"

            for slot_num in [4, 5]:
                matching_sessions = [s for s in timetable.sessions if s.day == day and slot_num in s.slots]
                html_content += "<td>"
                for s in matching_sessions:
                    badge_class = "lab" if s.is_lab else "lec"
                    badge_label = "LAB" if s.is_lab else ("1-HR" if s.is_one_hr else "LEC")
                    html_content += f"""
                    <div class="session-card {'lab' if s.is_lab else 'lec'}" data-text="{s.course} {s.instructor} {s.room}">
                        <div class="course-title">{s.course} <span class="badge {badge_class}">{badge_label}</span></div>
                        <div class="instructor-name">{s.instructor} ({s.department})</div>
                        <div class="room-tag">{s.room} {f'({s.capacity})' if s.capacity else ''}</div>
                    </div>
                    """
                html_content += "</td>"

            html_content += "</tr>"

        html_content += """
            </tbody>
        </table>
    </div>

    <script>
        function filterTimetable() {
            const query = document.getElementById('searchInput').value.toLowerCase();
            const cards = document.querySelectorAll('.session-card');
            cards.forEach(card => {
                const text = card.getAttribute('data-text').toLowerCase();
                if (text.includes(query) || query === '') {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        }
    </script>
</body>
</html>
"""
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(html_content)
