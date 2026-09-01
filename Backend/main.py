import os
import sys
import time
import argparse
from typing import List, Optional, Tuple

# Ensure UTF-8 output on Windows consoles
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

from rich import box
from rich.console import Console
from rich.table import Table
from rich.panel import Panel
from rich.prompt import Prompt
from rich.columns import Columns
from rich.rule import Rule
from rich.text import Text
from rich.align import Align
from rich.progress import (
    Progress,
    SpinnerColumn,
    TextColumn,
    BarColumn,
    TaskProgressColumn,
    TimeElapsedColumn,
)

from src.parser import TimetableParser
from src.exporter import TimetableExporter
from src.models import Timetable, Session

console = Console(highlight=False)


def get_default_pdf_path() -> str:
    """
    Automatically detects timetable PDF files inside the 'target' directory.
    Falls back to workspace root candidates if target is empty.
    """
    # 1. Primary Priority: Search inside the 'target' directory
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

    # 2. Secondary Fallback Candidates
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


def format_file_size(filepath: str) -> str:
    try:
        size = os.path.getsize(filepath)
        if size < 1024:
            return f"{size} B"
        elif size < 1024 * 1024:
            return f"{size / 1024:.1f} KB"
        else:
            return f"{size / (1024 * 1024):.2f} MB"
    except Exception:
        return "0 B"


def print_banner():
    console.clear()
    pdf_path = get_default_pdf_path()
    pdf_status = f"[bold green]● DETECTED:[/] [cyan]{os.path.basename(pdf_path)}[/] ({format_file_size(pdf_path)})" if os.path.exists(pdf_path) else "[bold red]● NO PDF IN TARGET/ FOLDER[/]"

    logo = Text()
    logo.append("  ████████╗██╗███╗   ███╗███████╗████████╗ █████╗ ██████╗ ██╗     ███████╗\n", style="bold cyan")
    logo.append("  ╚══██╔══╝██║████╗ ████║██╔════╝╚══██╔══╝██╔══██╗██╔══██╗██║     ██╔════╝\n", style="bold bright_cyan")
    logo.append("     ██║   ██║██╔████╔██║█████╗     ██║   ███████║██████╔╝██║     █████╗  \n", style="bold blue")
    logo.append("     ██║   ██║██║╚██╔╝██║██╔══╝     ██║   ██╔══██║██╔══██╗██║     ██╔══╝  \n", style="bold magenta")
    logo.append("     ██║   ██║██║ ╚═╝ ██║███████╗   ██║   ██║  ██║██████╔╝███████╗███████╗\n", style="bold bright_magenta")
    logo.append("     ╚═╝   ╚═╝╚═╝     ╚═╝╚══════╝   ╚═╝   ╚═╝  ╚═╝╚═════╝ ╚══════╝╚══════╝\n", style="bold purple")

    banner_panel = Panel(
        Align.center(
            logo +
            Text("\n⚡ HIGH-PERFORMANCE UNIVERSITY TIMETABLE SCRAPER & MANAGER ⚡\n", style="bold yellow") +
            Text(f"Target Directory: target/  |  {pdf_status}\n", style="dim white")
        ),
        box=box.DOUBLE,
        border_style="bright_cyan",
        padding=(0, 2)
    )
    console.print(banner_panel)


def print_weekly_table(sessions: List[Session], title: str = "Weekly Timetable"):
    if not sessions:
        console.print("[yellow]No sessions to display in table.[/]")
        return

    days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
    slots = [
        (1, "Slot 1\n08:30-09:55"),
        (2, "Slot 2\n09:55-11:20"),
        (3, "Slot 3\n11:20-12:45"),
        ("break", "Prayer / Break\n12:45-13:40"),
        (4, "Slot 4\n13:40-15:05"),
        (5, "Slot 5\n15:05-16:30"),
    ]

    table = Table(
        title=f"📅 {title}",
        title_style="bold bright_white on dark_blue",
        show_header=True,
        header_style="bold cyan",
        border_style="bright_blue",
        box=box.ROUNDED,
        show_lines=True
    )
    table.add_column("Day", style="bold yellow", width=11, justify="center")

    for slot_id, slot_label in slots:
        table.add_column(slot_label, width=23, justify="left")

    for day in days:
        row_cells = [f"[bold yellow]{day}[/]"]
        for slot_id, _ in slots:
            if slot_id == "break":
                row_cells.append("[dim cyan]🕋 Fehm-ul-Quran\n& Prayer Break[/]")
                continue

            matching = [s for s in sessions if s.day == day and slot_id in s.slots]
            if not matching:
                row_cells.append("[dim]—[/]")
            else:
                cell_strs = []
                for s in matching:
                    if s.is_lab:
                        tag = "[bold black on bright_yellow] LAB [/]"
                    elif s.is_one_hr:
                        tag = "[bold white on magenta] 1-HR [/]"
                    else:
                        tag = "[bold white on dark_green] LEC [/]"

                    room_str = f"[bold cyan]{s.room}[/]" + (f" [dim]({s.capacity})[/]" if s.capacity else "")
                    cell_strs.append(f"{tag} [bold white]{s.course}[/]\n👤 {s.instructor}\n🚪 {room_str}")
                row_cells.append("\n" + "─"*18 + "\n".join(cell_strs))
        table.add_row(*row_cells)

    console.print(table)


def run_scraping_workflow(filter_type: str, filter_value: str, export_format: str, pdf_path: Optional[str] = None):
    if not pdf_path or not os.path.exists(pdf_path):
        pdf_path = get_default_pdf_path()

    if not os.path.exists(pdf_path):
        console.print(Panel(
            f"[bold red]❌ Error: No timetable PDF found![/]\n\n"
            f"Please place your timetable PDF file inside the [cyan]target/[/cyan] directory:\n"
            f"  📁 [bold white]E:\\MAD\\timetable_scraper\\target\\<your_timetable>.pdf[/]",
            title="[bold red]Missing Timetable PDF[/]",
            border_style="red",
            box=box.HEAVY
        ))
        return

    out_dir = "output"
    os.makedirs(out_dir, exist_ok=True)

    console.print()
    console.print(Panel(
        f"  📄 [bold white]Source File:[/]   [cyan]{pdf_path}[/] ([yellow]{format_file_size(pdf_path)}[/])\n"
        f"  🎯 [bold white]Filter Scope:[/]  [bold green]{filter_type}[/] ➔ [bold yellow]{filter_value}[/]\n"
        f"  📦 [bold white]Export Format:[/] [bold magenta]{export_format}[/] ➔ [dim cyan]Saved in output/<FORMAT>/[/]",
        title="[bold bright_yellow]🚀 EXECUTING SCRAPER PIPELINE[/]",
        border_style="bright_cyan",
        box=box.ROUNDED
    ))
    console.print()

    # Rich Animated Multi-Stage Progress Bar
    with Progress(
        SpinnerColumn("dots12", style="bold bright_cyan"),
        TextColumn("[bold bright_white]{task.description}"),
        BarColumn(bar_width=38, style="dim white", complete_style="bold green", finished_style="bold bright_green"),
        TaskProgressColumn(),
        TimeElapsedColumn(),
        TextColumn("[dim cyan]{task.fields[status]}"),
        console=console
    ) as progress:

        # Stage 1: Document Inspection & Initialization
        task_init = progress.add_task("[1/4] 🔍 Initializing PDF Parser...", total=100, status="Inspecting PDF...")
        for i in range(1, 101, 20):
            time.sleep(0.03)
            progress.update(task_init, completed=i)
        progress.update(task_init, completed=100, status="[bold green]Ready[/]")

        # Stage 2: Page-by-Page PDF Grid Extraction
        task_pages = progress.add_task("[2/4] 📑 Extracting Timetable Grids...", total=10, status="Reading pages...")

        def on_page_parsed(curr_page: int, total_pages: int, day_name: str, extracted_count: int):
            time.sleep(0.05)
            progress.update(
                task_pages,
                total=total_pages,
                completed=curr_page,
                status=f"Page {curr_page}/{total_pages} ({day_name}) ➔ {extracted_count} sessions"
            )

        parser = TimetableParser(pdf_path)
        full_timetable = parser.parse(progress_callback=on_page_parsed)
        progress.update(task_pages, completed=10, status=f"[bold green]{len(full_timetable.sessions)} sessions extracted[/]")

        # Stage 3: Filtering & Reconciliation
        task_filter = progress.add_task("[3/4] ⚡ Resolving slots & applying filters...", total=100, status="Applying filter rules...")
        for i in range(1, 101, 25):
            time.sleep(0.03)
            progress.update(task_filter, completed=i)

        if filter_type == "All":
            filtered_timetable = full_timetable
        elif filter_type == "Department":
            filtered_timetable = full_timetable.filter_by_department(filter_value)
        elif filter_type == "Section":
            filtered_timetable = full_timetable.filter_by_section(filter_value)
        elif filter_type == "Batch":
            filtered_timetable = full_timetable.filter_by_batch(filter_value)
        else:
            filtered_timetable = full_timetable

        progress.update(task_filter, completed=100, status=f"[bold green]{len(filtered_timetable.sessions)} sessions matched[/]")

        # Stage 4: Serializing and Exporting
        task_export = progress.add_task(f"[4/4] 💾 Exporting to {export_format}...", total=100, status="Writing output files...")
        generated_files = []

        format_dirs = {
            "JSON": os.path.join(out_dir, "JSON"),
            "CSV": os.path.join(out_dir, "CSV"),
            "PDF": os.path.join(out_dir, "PDF"),
            "ICS": os.path.join(out_dir, "ICS"),
            "XLSX": os.path.join(out_dir, "XLSX"),
            "HTML": os.path.join(out_dir, "HTML"),
        }
        for d in format_dirs.values():
            os.makedirs(d, exist_ok=True)

        prefix = f"timetable_{filter_type.lower()}_{filter_value.lower().replace(' ', '_')}" if filter_type != "All" else "timetable"

        if export_format in ["JSON", "ALL"]:
            p = os.path.join(format_dirs["JSON"], f"{prefix}.json")
            TimetableExporter.to_json(filtered_timetable, p)
            generated_files.append(("JSON", p))

        if export_format in ["CSV", "ALL"]:
            p = os.path.join(format_dirs["CSV"], f"{prefix}.csv")
            TimetableExporter.to_csv(filtered_timetable, p)
            generated_files.append(("CSV", p))

        if export_format in ["PDF", "ALL"]:
            p = os.path.join(format_dirs["PDF"], f"{prefix}.pdf")
            TimetableExporter.to_pdf(filtered_timetable, p, title=f"Timetable ({filter_type}: {filter_value})")
            generated_files.append(("PDF Document", p))

        if export_format in ["ICS", "ALL"]:
            p = os.path.join(format_dirs["ICS"], f"{prefix}.ics")
            TimetableExporter.to_ics(filtered_timetable, p)
            generated_files.append(("iCalendar (.ics)", p))

        if export_format == "ALL":
            p_xlsx = os.path.join(format_dirs["XLSX"], f"{prefix}.xlsx")
            TimetableExporter.to_excel(filtered_timetable, p_xlsx)
            generated_files.append(("Excel (.xlsx)", p_xlsx))

            p_html = os.path.join(format_dirs["HTML"], f"{prefix}.html")
            TimetableExporter.to_html_table(filtered_timetable, p_html, title=f"Timetable ({filter_type}: {filter_value})")
            generated_files.append(("Web Viewer (.html)", p_html))

        for i in range(1, 101, 20):
            time.sleep(0.03)
            progress.update(task_export, completed=i)
        progress.update(task_export, completed=100, status="[bold green]Complete![/]")

    # Statistics cards
    unique_courses = len(set(s.course for s in filtered_timetable.sessions))
    unique_teachers = len(set(s.instructor for s in filtered_timetable.sessions if s.instructor))
    unique_rooms = len(set(s.room for s in filtered_timetable.sessions if s.room and s.room != "TBA"))

    stat_card1 = Panel(f"[bold cyan]{len(full_timetable.sessions)}[/]\n[dim]Total Parsed[/]", title="📊 Sessions", border_style="blue", box=box.ROUNDED)
    stat_card2 = Panel(f"[bold green]{len(filtered_timetable.sessions)}[/]\n[dim]Filtered Matches[/]", title="🎯 Matched", border_style="green", box=box.ROUNDED)
    stat_card3 = Panel(f"[bold yellow]{unique_courses}[/]\n[dim]Unique Courses[/]", title="📚 Courses", border_style="yellow", box=box.ROUNDED)
    stat_card4 = Panel(f"[bold magenta]{unique_teachers}[/]\n[dim]Instructors[/]", title="👨‍🏫 Faculty", border_style="magenta", box=box.ROUNDED)
    stat_card5 = Panel(f"[bold bright_cyan]{unique_rooms}[/]\n[dim]Rooms/Labs[/]", title="🚪 Rooms", border_style="cyan", box=box.ROUNDED)

    console.print()
    console.print(Columns([stat_card1, stat_card2, stat_card3, stat_card4, stat_card5]))

    # Exported Files Table
    files_table = Table(
        title="📁 Generated Output Files",
        title_style="bold bright_green",
        box=box.ROUNDED,
        header_style="bold cyan",
        border_style="green"
    )
    files_table.add_column("Format", style="bold yellow", width=20)
    files_table.add_column("Destination Path", style="bold white", width=55)
    files_table.add_column("Size", justify="right", style="cyan", width=12)

    for fmt, p in generated_files:
        files_table.add_row(f"✓ {fmt}", f"[underline cyan]{p}[/]", format_file_size(p))

    console.print(files_table)

    # Weekly schedule table preview
    if filtered_timetable.sessions:
        console.print()
        print_weekly_table(
            filtered_timetable.sessions,
            title=f"Weekly Timetable Preview: {filter_type} — {filter_value} ({len(filtered_timetable.sessions)} sessions)"
        )
    else:
        console.print(f"\n[bold yellow]⚠️ No sessions found for {filter_type} '{filter_value}'.[/]")


def interactive_menu():
    while True:
        print_banner()

        # Main Options Menu Table
        menu_table = Table(
            show_header=True,
            header_style="bold bright_white on blue",
            box=box.ROUNDED,
            border_style="bright_blue",
            expand=True
        )
        menu_table.add_column("Key", style="bold yellow", width=6, justify="center")
        menu_table.add_column("Scraping Option", style="bold white", width=28)
        menu_table.add_column("Description", style="dim white")

        menu_table.add_row("[bold cyan][1][/]", "[bold bright_white]🌐  Scrap All Timetable[/]", "Extract entire semester timetable across all departments & courses")
        menu_table.add_row("[bold cyan][2][/]", "[bold bright_white]🏛️   Scrap By Department[/]", "Filter by department (Computer Science, Electrical Engg, Mathematics, HUM)")
        menu_table.add_row("[bold cyan][3][/]", "[bold bright_white]👥  Scrap By Section[/]", "Filter by class sections (BCS-1A, BCS-3A, BCS-5A, BCS-7A, etc.)")
        menu_table.add_row("[bold cyan][4][/]", "[bold bright_white]🎓  Scrap By Batch No[/]", "Filter by academic year / batch (Batch 2024, Batch 2023, 2022, 2021)")
        menu_table.add_row("[bold red][5][/]", "[bold red]🚪  Exit Scraper[/]", "Terminate session and close application")

        console.print(menu_table)
        console.print()

        choice = Prompt.ask("[bold bright_green]⚡ Select an option[/]", choices=["1", "2", "3", "4", "5"], default="1")

        if choice == "5":
            console.print(Panel("[bold bright_cyan]👋 Thank you for using TimeTable Scraper! Have a great semester.[/]", border_style="cyan", box=box.ROUNDED))
            sys.exit(0)

        filter_type = "All"
        filter_value = "All Courses"

        if choice == "1":
            filter_type = "All"
            filter_value = "All Courses"

        elif choice == "2":
            dept_table = Table(
                title="🏛️ Select University Department",
                title_style="bold cyan",
                box=box.ROUNDED,
                header_style="bold yellow",
                border_style="cyan",
                expand=True
            )
            dept_table.add_column("Key", justify="center", width=6)
            dept_table.add_column("Department Code", style="bold white", width=22)
            dept_table.add_column("Description / Covered Courses", style="dim")

            dept_table.add_row("1", "CS  - Computer Science", "Data Structures, MAD, Web Dev, COAL, PF, ML, Compiler, InfoSec")
            dept_table.add_row("2", "EE  - Electrical Engineering", "Applied Physics, Fundamentals Digital Logic Design")
            dept_table.add_row("3", "MT  - Mathematics", "Linear Algebra, Calculus & Analytic Geometry, Multivariable Calculus")
            dept_table.add_row("4", "HUM - Management & Humanities", "Human Resource Management")
            dept_table.add_row("5", "Custom Department Code", "Enter any department prefix (e.g. SE, IT, PHY)")

            console.print()
            console.print(dept_table)
            dept_choice = Prompt.ask("\n[bold green]Choose Department[/]", choices=["1", "2", "3", "4", "5"], default="1")
            
            dept_map = {"1": "CS", "2": "EE", "3": "MT", "4": "HUM"}
            if dept_choice in dept_map:
                filter_type = "Department"
                filter_value = dept_map[dept_choice]
            else:
                custom_dept = Prompt.ask("[bold yellow]Enter Department Code[/] (e.g. CS, EE, MT, SE)")
                filter_type = "Department"
                filter_value = custom_dept.strip()

        elif choice == "3":
            sec_table = Table(
                title="👥 Select Student Class Section",
                title_style="bold cyan",
                box=box.ROUNDED,
                header_style="bold yellow",
                border_style="cyan",
                expand=True
            )
            sec_table.add_column("Key", justify="center", width=6)
            sec_table.add_column("Section / Semester", style="bold white", width=24)
            sec_table.add_column("Enrolled Semester Courses", style="dim")

            sec_table.add_row("1", "BCS-1A (1st Semester)", "Programming Fundamentals, Calculus & Analytic Geometry, Applied Physics")
            sec_table.add_row("2", "BCS-3A (3rd Semester)", "Data Structures, COAL, Digital Logic Design, Linear Algebra")
            sec_table.add_row("3", "BCS-5A (5th Semester)", "Mobile App Dev, Web Development, Multivariable Calculus, HRM")
            sec_table.add_row("4", "BCS-7A (7th Semester)", "Machine Learning, Compiler Construction, Information Security")
            sec_table.add_row("5", "Custom Section / Course", "Enter custom section name or individual course name")

            console.print()
            console.print(sec_table)
            sec_choice = Prompt.ask("\n[bold green]Choose Section[/]", choices=["1", "2", "3", "4", "5"], default="1")

            sec_map = {"1": "BCS-1A", "2": "BCS-3A", "3": "BCS-5A", "4": "BCS-7A"}
            if sec_choice in sec_map:
                filter_type = "Section"
                filter_value = sec_map[sec_choice]
            else:
                custom_sec = Prompt.ask("[bold yellow]Enter Section or Course Name[/] (e.g. BCS-3A or Data Structures)")
                filter_type = "Section"
                filter_value = custom_sec.strip()

        elif choice == "4":
            batch_table = Table(
                title="🎓 Select Academic Batch / Year",
                title_style="bold cyan",
                box=box.ROUNDED,
                header_style="bold yellow",
                border_style="cyan",
                expand=True
            )
            batch_table.add_column("Key", justify="center", width=6)
            batch_table.add_column("Batch / Year", style="bold white", width=24)
            batch_table.add_column("Academic Level & Curriculum", style="dim")

            batch_table.add_row("1", "Batch 2024 / FA24", "1st Year (Freshmen) — PF, Calculus, Applied Physics")
            batch_table.add_row("2", "Batch 2023 / FA23", "2nd Year (Sophomore) — Data Structures, COAL, DLD, Linear Algebra")
            batch_table.add_row("3", "Batch 2022 / FA22", "3rd Year (Junior) — Mobile App Dev, Web Dev, Multivariable Calculus, HRM")
            batch_table.add_row("4", "Batch 2021 / FA21", "4th Year (Senior) — Machine Learning, Compiler, Information Security")
            batch_table.add_row("5", "Custom Batch No", "Enter specific batch year or code (e.g. 2023, FA22, SP24)")

            console.print()
            console.print(batch_table)
            batch_choice = Prompt.ask("\n[bold green]Choose Batch[/]", choices=["1", "2", "3", "4", "5"], default="1")

            batch_map = {"1": "Batch 2024", "2": "Batch 2023", "3": "Batch 2022", "4": "Batch 2021"}
            if batch_choice in batch_map:
                filter_type = "Batch"
                filter_value = batch_map[batch_choice]
            else:
                custom_batch = Prompt.ask("[bold yellow]Enter Batch Number[/] (e.g. 2023, FA23, SP24)")
                filter_type = "Batch"
                filter_value = custom_batch.strip()

        # Step 2: Export Format Selection
        export_table = Table(
            title="📦 Select Target Export Format",
            title_style="bold bright_white on dark_green",
            box=box.ROUNDED,
            header_style="bold cyan",
            border_style="green",
            expand=True
        )
        export_table.add_column("Key", justify="center", width=6, style="bold yellow")
        export_table.add_column("Format", style="bold white", width=20)
        export_table.add_column("Destination Subdirectory", style="cyan", width=28)
        export_table.add_column("Use Case", style="dim")

        export_table.add_row("[1]", "📋 JSON", "output/JSON/", "Machine-readable data for APIs & web integration")
        export_table.add_row("[2]", "📊 CSV", "output/CSV/", "Spreadsheet data compatible with Excel & Google Sheets")
        export_table.add_row("[3]", "📄 PDF Document", "output/PDF/", "Print-ready formatted document with colored headers")
        export_table.add_row("[4]", "📅 ICS (iCalendar)", "output/ICS/", "Sync with Google Calendar, Apple Calendar, Outlook")
        export_table.add_row("[5]", "🚀 ALL FORMATS", "output/* (All Folders)", "Export JSON, CSV, PDF, ICS, Excel (.xlsx), Web (.html)")

        console.print()
        console.print(export_table)
        console.print()

        export_choice = Prompt.ask("[bold bright_green]Choose Export Format[/]", choices=["1", "2", "3", "4", "5"], default="5")
        export_map = {
            "1": "JSON",
            "2": "CSV",
            "3": "PDF",
            "4": "ICS",
            "5": "ALL"
        }
        export_format = export_map[export_choice]

        # Step 3: Run the scraper with impressive progress bar
        run_scraping_workflow(filter_type, filter_value, export_format)

        # Ask to continue
        console.print()
        console.print(Rule(style="dim cyan"))
        again = Prompt.ask("[bold yellow]✨ Would you like to run another scrape?[/]", choices=["y", "n"], default="y")
        if again.lower() != "y":
            console.print(Panel("[bold bright_cyan]👋 Thank you for using TimeTable Scraper! Goodbye.[/]", border_style="cyan", box=box.ROUNDED))
            break


def main():
    parser = argparse.ArgumentParser(description="University Timetable PDF Parser & Schedule Manager")
    subparsers = parser.add_subparsers(dest="command")

    # CLI parse command
    p_parse = subparsers.add_parser("parse", help="Parse PDF and export all formats")
    p_parse.add_argument("--pdf", help="Path to PDF timetable file")
    p_parse.add_argument("-o", "--output-dir", default="output", help="Output directory")

    # CLI my-schedule
    p_my = subparsers.add_parser("my-schedule", help="Show personal schedule for enrolled courses")
    p_my.add_argument("-c", "--courses", required=True, help="Comma-separated course names")
    p_my.add_argument("--pdf", help="Path to PDF timetable file")
    p_my.add_argument("--export-ics", help="Optional output .ics path")

    # CLI teacher
    p_teacher = subparsers.add_parser("teacher", help="Show schedule for a specific teacher")
    p_teacher.add_argument("-n", "--name", required=True, help="Instructor name")
    p_teacher.add_argument("--pdf", help="Path to PDF timetable file")

    # CLI room
    p_room = subparsers.add_parser("room", help="Search room schedule or free rooms")
    p_room.add_argument("-r", "--room", help="Room name")
    p_room.add_argument("--free", action="store_true", help="Find free rooms")
    p_room.add_argument("--day", help="Day of week (Monday-Friday)")
    p_room.add_argument("--slot", type=int, help="Slot number (1-5)")
    p_room.add_argument("--pdf", help="Path to PDF timetable file")

    args = parser.parse_args()

    if not args.command:
        interactive_menu()
    elif args.command == "parse":
        pdf_path = args.pdf or get_default_pdf_path()
        run_scraping_workflow("All", "All Courses", "ALL", pdf_path)
    elif args.command == "my-schedule":
        pdf_path = args.pdf or get_default_pdf_path()
        p = TimetableParser(pdf_path)
        tt = p.parse()
        courses = [c.strip() for c in args.courses.split(",") if c.strip()]
        filtered = [s for s in tt.sessions if any(c.lower() in s.course.lower() for c in courses)]
        print_weekly_table(filtered, title=f"My Schedule: {', '.join(courses)}")
        if args.export_ics:
            TimetableExporter.to_ics(tt, args.export_ics, course_filter=courses)
            console.print(f"[bold green][OK] Exported schedule to:[/] [cyan]{args.export_ics}[/]")
    elif args.command == "teacher":
        pdf_path = args.pdf or get_default_pdf_path()
        p = TimetableParser(pdf_path)
        tt = p.parse()
        query = args.name.lower()
        filtered = [s for s in tt.sessions if query in s.instructor.lower()]
        if filtered:
            print_weekly_table(filtered, title=f"Instructor Schedule: {filtered[0].instructor}")
        else:
            console.print(f"[yellow]No sessions found for {args.name}[/]")
    elif args.command == "room":
        pdf_path = args.pdf or get_default_pdf_path()
        p = TimetableParser(pdf_path)
        tt = p.parse()
        if args.free:
            day = args.day or "Monday"
            slot = int(args.slot or 1)
            all_rooms = sorted(list(set(s.room for s in tt.sessions if s.room and s.room != "TBA")))
            occupied = set(s.room for s in tt.sessions if s.day == day and slot in s.slots)
            free = [r for r in all_rooms if r not in occupied]
            table = Table(title=f"Free Classrooms & Labs on {day} in Slot {slot}", header_style="bold green", box=box.ROUNDED)
            table.add_column("Free Room / Lab", style="cyan")
            for r in free:
                table.add_row(r)
            console.print(table)
        else:
            query = (args.room or "").lower()
            filtered = [s for s in tt.sessions if query in s.room.lower()]
            if filtered:
                print_weekly_table(filtered, title=f"Room Schedule: {args.room}")
            else:
                console.print(f"[yellow]No sessions found for room {args.room}[/]")


if __name__ == "__main__":
    try:
        main()
    except (KeyboardInterrupt, EOFError):
        console.print("\n[bold yellow]⚡ Operation cancelled by user. Exiting cleanly... Goodbye![/]\n")
        try:
            sys.exit(0)
        except SystemExit:
            pass

