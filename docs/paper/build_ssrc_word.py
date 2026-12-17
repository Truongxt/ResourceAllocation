import os
from docx import Document
from docx.shared import Cm, Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.enum.section import WD_SECTION_START
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn, nsdecls

OUT_DOCX = r"d:\ResourceAllocation\docs\paper\SSRC2026_RAO_HybridCSPGA_Revised.docx"
FIG_DIR = r"C:\Users\admin\.gemini\antigravity\brain\4e6ad6ea-2b75-4a4b-a8e1-eedb8e6cda02\scratch\paper_figs"
FIG1 = os.path.join(FIG_DIR, "fig1_pipeline.png")
FIG2 = os.path.join(FIG_DIR, "fig2_convergence.png")

FONT = "Times New Roman"


def set_section_columns(section, num_cols, space_cm=0.55):
    sectPr = section._sectPr
    cols = sectPr.find(qn("w:cols"))
    if cols is None:
        cols = OxmlElement("w:cols")
        sectPr.append(cols)
    cols.set(qn("w:num"), str(num_cols))
    cols.set(qn("w:space"), str(int(space_cm * 567)))  # 1 cm ≈ 567 twips


def configure_page(section, num_cols=1):
    section.page_width = Cm(21.0)
    section.page_height = Cm(29.7)
    section.top_margin = Cm(1.9)
    section.bottom_margin = Cm(2.1)
    section.left_margin = Cm(1.6)
    section.right_margin = Cm(1.6)
    set_section_columns(section, num_cols)


def add_continuous_section(doc, num_cols):
    sec = doc.add_section(WD_SECTION_START.CONTINUOUS)
    configure_page(sec, num_cols=num_cols)
    sec.header.is_linked_to_previous = True
    sec.footer.is_linked_to_previous = True
    return sec


def add_page_number_field(run):
    fldChar1 = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls("w"))
    instrText = parse_xml(r'<w:instrText %s xml:space="preserve"> PAGE </w:instrText>' % nsdecls("w"))
    fldChar2 = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls("w"))
    fldChar3 = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls("w"))
    run._r.append(fldChar1)
    run._r.append(instrText)
    run._r.append(fldChar2)
    run._r.append(fldChar3)


def setup_header(section):
    hdr = section.header
    p = hdr.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_after = Pt(2)
    # Add right tab stop at 17.8 cm (21.0 - 3.2)
    tabs = parse_xml(f'<w:tabs {nsdecls("w")}><w:tab w:val="right" w:pos="{int(17.8*567)}"/></w:tabs>')
    p._p.get_or_add_pPr().append(tabs)

    r1 = p.add_run("STUDENT SCIENTIFIC RESEARCH COMMUNICATION, VOLUME II, 2026\t")
    r1.font.name = FONT
    r1.font.size = Pt(8)
    r1.font.color.rgb = RGBColor(0x33, 0x33, 0x33)

    r2 = p.add_run()
    r2.font.name = FONT
    r2.font.size = Pt(8)
    add_page_number_field(r2)


import re

_SUB_RE = re.compile(r'([A-Za-zΣ])_(\{[^}]+\}|[A-Za-z0-9])')


def _emit_run(p, text, size=9.5, bold=False, italic=False, color=None, highlight=False, sub=False, sup=False):
    r = p.add_run(text)
    r.font.name = FONT
    r.font.size = Pt(size)
    r.bold = bold
    r.italic = italic
    r.font.subscript = sub
    r.font.superscript = sup
    if color:
        r.font.color.rgb = color
    if highlight:
        shd = parse_xml(f'<w:highlight {nsdecls("w")} w:val="yellow"/>')
        r._r.get_or_add_rPr().append(shd)
    return r


def add_run(p, text, size=9.5, bold=False, italic=False, color=None, highlight=False, sub=False, sup=False):
    # Skip subscript parsing for filenames/emails/URLs containing underscores
    if "_" in text and not sub and "http" not in text and "@" not in text and ".py" not in text and ".js" not in text:
        pos = 0
        last_r = None
        for m in _SUB_RE.finditer(text):
            if m.start() > pos:
                last_r = _emit_run(p, text[pos:m.start()], size, bold, italic, color, highlight, False, sup)
            base = m.group(1)
            sub_txt = m.group(2)
            if sub_txt.startswith("{") and sub_txt.endswith("}"):
                sub_txt = sub_txt[1:-1]
            _emit_run(p, base, size, bold, italic, color, highlight, False, sup)
            last_r = _emit_run(p, sub_txt, size, bold, italic, color, highlight, True, False)
            pos = m.end()
        if pos < len(text):
            last_r = _emit_run(p, text[pos:], size, bold, italic, color, highlight, False, sup)
        return last_r
    return _emit_run(p, text, size, bold, italic, color, highlight, sub, sup)


def add_body_p(doc, parts, indent_first=True, space_after=3, align=WD_ALIGN_PARAGRAPH.JUSTIFY, size=9.5):
    """parts: list of str or tuple(text, bold, italic)"""
    p = doc.add_paragraph()
    p.alignment = align
    pf = p.paragraph_format
    pf.space_before = Pt(0)
    pf.space_after = Pt(space_after)
    pf.line_spacing = 1.08
    if indent_first:
        pf.first_line_indent = Cm(0.42)
    if isinstance(parts, str):
        add_run(p, parts, size=size)
    else:
        for item in parts:
            if isinstance(item, str):
                add_run(p, item, size=size)
            elif len(item) == 3:
                add_run(p, item[0], size=size, bold=item[1], italic=item[2])
            elif len(item) == 4:
                add_run(p, item[0], size=size, bold=item[1], italic=item[2], highlight=item[3])
    return p


def add_bullet(doc, parts, size=9.5):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    pf = p.paragraph_format
    pf.left_indent = Cm(0.45)
    pf.first_line_indent = Cm(-0.25)
    pf.space_before = Pt(0)
    pf.space_after = Pt(2)
    pf.line_spacing = 1.07
    add_run(p, "• ", size=size)
    if isinstance(parts, str):
        add_run(p, parts, size=size)
    else:
        for item in parts:
            if isinstance(item, str):
                add_run(p, item, size=size)
            else:
                add_run(p, item[0], size=size, bold=item[1], italic=item[2])
    return p


def add_sec_heading(doc, roman, title):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pf = p.paragraph_format
    pf.space_before = Pt(8)
    pf.space_after = Pt(3.5)
    pf.keep_with_next = True
    add_run(p, f"{roman}. {title.upper()}", size=10.0, bold=False)
    return p


def add_sub_heading(doc, letter, title):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    pf = p.paragraph_format
    pf.space_before = Pt(5.5)
    pf.space_after = Pt(2)
    pf.keep_with_next = True
    add_run(p, f"{letter}. {title}", size=9.5, italic=True)
    return p


def add_equation(doc, formula_text, eq_num, col_width_cm=8.62, size=9.0):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    pf = p.paragraph_format
    pf.space_before = Pt(3)
    pf.space_after = Pt(3)
    pf.line_spacing = 1.08
    mid = int((col_width_cm / 2.0) * 567)
    right = int(col_width_cm * 567)
    tabs = parse_xml(
        f'<w:tabs {nsdecls("w")}>'
        f'<w:tab w:val="center" w:pos="{mid}"/>'
        f'<w:tab w:val="right" w:pos="{right}"/>'
        f'</w:tabs>'
    )
    p._p.get_or_add_pPr().append(tabs)
    add_run(p, f"\t{formula_text}\t({eq_num})", size=size, italic=False)
    return p


def style_booktabs_table(table, headers, rows, col_widths_cm, bold_cells=None, aligns=None, font_size=8.2):
    """Apply clean IEEE booktabs horizontal rules (top/mid/bottom only, no vertical grid)."""
    bold_cells = bold_cells or set()
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False

    # Remove all default borders on table level
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        '<w:top w:val="single" w:sz="10" w:space="0" w:color="000000"/>'
        '<w:bottom w:val="single" w:sz="10" w:space="0" w:color="000000"/>'
        '<w:left w:val="none"/><w:right w:val="none"/>'
        '<w:insideH w:val="none"/><w:insideV w:val="none"/>'
        '</w:tblBorders>'
    )
    tblPr.append(borders)

    def set_cell_border(cell, **kwargs):
        tcPr = cell._tc.get_or_add_tcPr()
        tcBorders = tcPr.find(qn("w:tcBorders"))
        if tcBorders is None:
            tcBorders = OxmlElement("w:tcBorders")
            tcPr.append(tcBorders)
        for edge, spec in kwargs.items():
            el = parse_xml(f'<w:{edge} {nsdecls("w")} {spec}/>')
            tcBorders.append(el)

    def set_cell_margins(cell, top=35, bottom=35, left=55, right=55):
        tcPr = cell._tc.get_or_add_tcPr()
        tcMar = parse_xml(
            f'<w:tcMar {nsdecls("w")}>'
            f'<w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/>'
            f'<w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/>'
            f'</w:tcMar>'
        )
        tcPr.append(tcMar)

    # Header row
    hdr_row = table.rows[0]
    trPr = hdr_row._tr.get_or_add_trPr()
    trPr.append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))
    for ci, text in enumerate(headers):
        cell = hdr_row.cells[ci]
        cell.width = Cm(col_widths_cm[ci])
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_margins(cell, top=45, bottom=45, left=50, right=50)
        set_cell_border(cell, bottom='w:val="single" w:sz="6" w:space="0" w:color="000000"')
        p = cell.paragraphs[0]
        p.alignment = aligns[ci] if aligns else WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        add_run(p, text, size=font_size, bold=True)

    # Body rows
    for ri, row_data in enumerate(rows):
        row = table.add_row()
        is_divider_before = row_data == "__MIDRULE__"
        if is_divider_before:
            continue
        for ci, val in enumerate(row_data):
            cell = row.cells[ci]
            cell.width = Cm(col_widths_cm[ci])
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_margins(cell, top=30, bottom=30, left=50, right=50)
            p = cell.paragraphs[0]
            p.alignment = aligns[ci] if aligns else (WD_ALIGN_PARAGRAPH.LEFT if ci < 2 else WD_ALIGN_PARAGRAPH.RIGHT)
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            add_run(p, val, size=font_size, bold=((ri, ci) in bold_cells))

    return table


def add_group_midrule(table, row_idx_in_table):
    """Draw thin horizontal rule above a specific body row index (1-based)."""
    row = table.rows[row_idx_in_table]
    for cell in row.cells:
        tcPr = cell._tc.get_or_add_tcPr()
        tcBorders = tcPr.find(qn("w:tcBorders"))
        if tcBorders is None:
            tcBorders = OxmlElement("w:tcBorders")
            tcPr.append(tcBorders)
        tcBorders.append(parse_xml(f'<w:top {nsdecls("w")} w:val="single" w:sz="4" w:space="0" w:color="666666"/>'))


def add_table_caption(doc, num_roman, caption_text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pf = p.paragraph_format
    pf.space_before = Pt(6)
    pf.space_after = Pt(3)
    pf.keep_with_next = True
    add_run(p, f"BẢNG {num_roman}\n", size=8.5, bold=True)
    # Uppercase prose while preserving lowercase math symbols σ, θ, p
    up = caption_text.upper()
    up = up.replace("Σ LÀ ĐỘ LỆCH", "σ LÀ ĐỘ LỆCH")
    up = up.replace("MIỀN Θ,", "MIỀN θ,")
    up = up.replace("; P LÀ KIỂM ĐỊNH", "; p LÀ KIỂM ĐỊNH")
    add_run(p, up, size=8.0, bold=False)
    return p


def add_algorithm_box(doc):
    tbl = doc.add_table(rows=2, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    tblPr = tbl._tbl.tblPr
    tblPr.append(parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        '<w:top w:val="single" w:sz="10" w:space="0" w:color="000000"/>'
        '<w:bottom w:val="single" w:sz="10" w:space="0" w:color="000000"/>'
        '<w:left w:val="none"/><w:right w:val="none"/>'
        '<w:insideH w:val="single" w:sz="6" w:space="0" w:color="000000"/>'
        '<w:insideV w:val="none"/>'
        '</w:tblBorders>'
    ))
    c0 = tbl.rows[0].cells[0]
    c0.width = Cm(8.5)
    p0 = c0.paragraphs[0]
    p0.paragraph_format.space_before = Pt(2)
    p0.paragraph_format.space_after = Pt(2)
    add_run(p0, "Thuật toán 1: ", size=8.6, bold=True)
    add_run(p0, "Pha thỏa mãn ràng buộc", size=8.6, bold=False)

    c1 = tbl.rows[1].cells[0]
    c1.width = Cm(8.5)
    lines = [
        [("Vào: ", True, False), ("T, R, ngưỡng θ", False, False)],
        [("Ra: ", True, False), ("Miền D_j; phân công x hoặc lý do thất bại", False, False)],
        [("1  ", False, False), ("foreach ", True, False), ("t_j ∈ T ", False, True), ("do", True, False)],
        [("2     D_j ← {r_i : μ(j, i) ≥ θ ∧ H3(i, j)};", False, False)],
        [("3     D_j ← {r_i ∈ D_j : ∀w, d_j(w) + B_i(w) ≤ C_i};", False, False)],
        [("4  ", False, False), ("if ", True, False), ("∃j : D_j = ∅ ", False, False), ("then return ", True, False), ("lý do: việc không có ứng viên;", False, False)],
        [("5  AC-3({D_j}, đồ thị H4);", False, False)],
        [("6  ", False, False), ("if ", True, False), ("∃j : D_j = ∅ ", False, False), ("then return ", True, False), ("lý do: ràng buộc quá chặt;", False, False)],
        [("7  ", False, False), ("return ", True, False), ("{D_j}, QUAYLUI(∅) với MRV và thứ tự (8), kiểm H1 và H4 ở mỗi bước;", False, False)],
    ]
    for idx, segs in enumerate(lines):
        p = c1.paragraphs[0] if idx == 0 else c1.add_paragraph()
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(1.2)
        p.paragraph_format.line_spacing = 1.05
        for txt, b, it in segs:
            add_run(p, txt, size=8.2, bold=b, italic=it)

    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(2)


def main():
    doc = Document()
    normal = doc.styles["Normal"]
    normal.font.name = FONT
    normal.font.size = Pt(9.5)

    # =========================================================================
    # SECTION 1: SINGLE-COLUMN TITLE & AUTHOR HEADER
    # =========================================================================
    sec0 = doc.sections[0]
    configure_page(sec0, num_cols=1)
    setup_header(sec0)

    # Vietnamese Title
    pt = doc.add_paragraph()
    pt.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pt.paragraph_format.space_before = Pt(4)
    pt.paragraph_format.space_after = Pt(4)
    add_run(pt, "Kết hợp thỏa mãn ràng buộc và giải thuật di truyền\ncho bài toán phân bổ nhân sự đa dự án", size=19.0, bold=True)

    # English Title
    pte = doc.add_paragraph()
    pte.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pte.paragraph_format.space_before = Pt(0)
    pte.paragraph_format.space_after = Pt(8)
    add_run(pte, "Combining Constraint Satisfaction and Genetic Algorithm for Multi-Project Resource Allocation", size=11.5, italic=True, color=RGBColor(0x22, 0x22, 0x22))

    # Authors
    pa = doc.add_paragraph()
    pa.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pa.paragraph_format.space_after = Pt(3)
    add_run(pa, "Trần Xuân Trường, Lê Minh Tiến, và Bùi Đình Tiền", size=11.0, bold=False)

    # Affiliation + Emails (Reviewer A #4)
    paf = doc.add_paragraph()
    paf.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paf.paragraph_format.space_after = Pt(2)
    paf.paragraph_format.line_spacing = 1.06
    add_run(paf, "Khoa Công nghệ Thông tin, Trường Đại học Công nghiệp Thành phố Hồ Chí Minh\n", size=9.0, italic=True)
    add_run(paf, "E-mail: truongxt2501@gmail.com; leminhtien2892004@gmail.com; ", size=8.8, italic=True)
    add_run(paf, "[điền_email_GVHD@iuh.edu.vn]", size=8.8, italic=True, highlight=True)
    add_run(paf, "\nBài báo gửi Hội nghị khoa học cấp Khoa SSRC-II’2026 ngày 22/11/2026; bản chỉnh sửa cập nhật ngày 05/12/2026.", size=8.2, italic=True, color=RGBColor(0x44, 0x44, 0x44))

    # =========================================================================
    # SECTION 2: TWO-COLUMN BODY (Abstracts -> Sections I, II, III, IV)
    # =========================================================================
    add_continuous_section(doc, num_cols=2)

    # Vietnamese Abstract
    add_body_p(doc, [
        ("Tóm tắt nội dung—", True, True),
        ("Phân công nhân sự cho nhiều dự án chạy song song là bài toán tổ hợp với các mục tiêu mâu thuẫn: giao việc đúng kỹ năng, cân bằng tải, kiểm soát chi phí và không để ai vượt năng lực làm việc mỗi tuần. Bài báo đề xuất một cách tiếp cận lai hai pha. Pha thứ nhất dùng mô hình thỏa mãn ràng buộc để lọc, với từng công việc, tập nhân sự đạt ngưỡng kỹ năng, còn rảnh và còn đủ năng lực tuần. Pha thứ hai chạy giải thuật di truyền chỉ trong các miền đã lọc. Bài báo cũng chỉ ra rằng năng lực phải được đo theo tải từng tuần thay vì tổng giờ cả kỳ, và phát biểu lại ràng buộc phụ thuộc giữa các công việc thành ràng buộc trên biến phân công. Phương pháp được cài đặt trong một hệ thống quản lý dự án trên nền web và được đánh giá trên dữ liệu sinh có thể tái lập, so với cách gán tham lam, bộ giải ràng buộc thuần và giải thuật di truyền thuần với cùng tham số di truyền. Ở cỡ một trăm công việc và hai mươi nhân sự, cách tiếp cận lai đạt độ thích nghi cao hơn giải thuật di truyền thuần và cách gán tham lam trên toàn bộ ba mươi bộ dữ liệu, bảo đảm 100% công việc đạt ngưỡng kỹ năng, đồng thời giảm mạnh số người quá tải. Phân tích độ nhạy cho thấy ngưỡng kỹ năng dùng để lọc miền nên tăng theo kích thước bài toán: ở cỡ nhỏ, lọc chặt lại làm độ thích nghi giảm.", True, False),
    ], indent_first=False, space_after=3, size=8.8)

    add_body_p(doc, [
        ("Từ khóa—", True, True),
        ("Bài toán thỏa mãn ràng buộc, cân bằng tải công việc, giải thuật di truyền, phân bổ nguồn lực, quản lý dự án.", True, False),
    ], indent_first=False, space_after=5, size=8.8)

    # English Abstract + Index Terms (Reviewer A #4)
    add_body_p(doc, [
        ("Abstract—", True, True),
        ("Assigning personnel across concurrent software projects is a combinatorial optimization problem with conflicting objectives: matching required skills, balancing workloads, controlling labor costs, and preventing weekly capacity overallocation. This paper proposes a two-phase relay hybrid approach. The first phase employs a Constraint Satisfaction Problem (CSP) model to filter each task’s feasible candidate domain based on skill thresholds, leave availability, weekly capacity, and dependency conflicts via AC-3. The second phase executes a Genetic Algorithm (GA) strictly within the filtered domains to optimize a multi-objective fitness function. We also highlight two practical modeling decisions: measuring capacity on a per-week rate basis rather than cumulative project hours, and reformulating finish-to-start dependencies as assignment-variable constraints. Integrated into a web-based project management platform and evaluated on reproducible synthetic benchmarks against Greedy, pure CSP, and pure GA under identical genetic parameters, the hybrid approach outperforms both pure GA and Greedy across all 30 medium-scale (100 tasks, 20 staff) datasets, guarantees 100% skill-threshold feasibility, and substantially reduces peak-week overallocation. Sensitivity analysis further shows that the domain-filtering threshold should scale with problem size, as tight filtering can degrade fitness on small instances.", True, False),
    ], indent_first=False, space_after=3, size=8.8)

    add_body_p(doc, [
        ("Index Terms—", True, True),
        ("Constraint satisfaction problem, genetic algorithm, project management, resource allocation, workload balancing.", True, False),
    ], indent_first=False, space_after=6, size=8.8)

    # I. GIỚI THIỆU
    add_sec_heading(doc, "I", "Giới thiệu")
    add_body_p(doc, "Trong các doanh nghiệp phần mềm, một nhân sự thường cùng lúc tham gia nhiều dự án. Người quản lý dự án phải trả lời liên tục câu hỏi “giao việc này cho ai”, và câu trả lời phổ biến nhất là một quy tắc kinh nghiệm: chọn người giỏi nhất đang còn rảnh. Quy tắc này dễ áp dụng nhưng có hai hệ quả quen thuộc. Thứ nhất, người giỏi nhất nhận việc cho tới khi ngập việc, trong khi người khác còn trống. Thứ hai, mỗi người bị kéo vào ngày càng nhiều dự án, phải chuyển ngữ cảnh liên tục giữa chúng. Khi số công việc lên tới hàng trăm và nhân sự có nhiều cấp độ kỹ năng khác nhau, việc cân nhắc đồng thời kỹ năng, lịch nghỉ, năng lực tuần và chi phí vượt quá khả năng tính nhẩm của con người.")
    add_body_p(doc, "Về mặt hình thức, bài toán là một biến thể của bài toán phân công tổng quát (Generalized Assignment Problem, GAP) [1], có thêm ràng buộc thời gian và kỹ năng gần với họ bài toán lập lịch dự án có ràng buộc nguồn lực (RCPSP) [2]. Cả hai đều là bài toán NP-khó, nên các phương pháp metaheuristic như giải thuật di truyền (Genetic Algorithm, GA) [3], [4] được dùng rộng rãi [5], [6]. Tuy vậy, khi áp dụng GA trực tiếp, phần lớn không gian tìm kiếm là những phương án giao việc cho người thiếu kỹ năng hoặc đang nghỉ; giải thuật phải tốn nhiều thế hệ chỉ để “học” cách tránh các phương án đó. Ngược lại, mô hình thỏa mãn ràng buộc (Constraint Satisfaction Problem, CSP) [7], [8] bảo đảm được ràng buộc cứng nhưng dừng ở lời giải hợp lệ đầu tiên, không tối ưu các mục tiêu mềm, và dễ báo vô nghiệm khi ràng buộc chặt.")
    add_body_p(doc, "Bài báo này kết hợp hai cách tiếp cận theo hướng lai tiếp sức [9]: CSP lọc miền giá trị của từng công việc, sau đó GA tối ưu đa mục tiêu bên trong các miền đó. Các đóng góp chính gồm:")
    add_bullet(doc, [("Một mô hình bài toán trong đó năng lực được đo theo ", False, False), ("tải từng tuần", False, True), (", và ràng buộc phụ thuộc giữa các công việc được phát biểu lại thành ràng buộc trên biến phân công (mục III).", False, False)])
    add_bullet(doc, "Một quy trình lai CSP–GA, trong đó CSP vừa thu hẹp miền vừa giải thích được lý do vô nghiệm; GA chỉ sinh và đột biến gen trong miền (mục IV).")
    add_bullet(doc, "Một đánh giá thực nghiệm có thể tái lập so với ba đường cơ sở: gán tham lam, CSP thuần và GA thuần với cùng tham số di truyền, kèm tỷ lệ khả thi theo từng ràng buộc H1–H4, phân loại lỗi CSP, kiểm định thống kê và phân tích độ nhạy (mục V).")
    add_bullet(doc, "Tích hợp phương pháp vào một hệ thống quản lý dự án trên nền web, có cơ chế xem trước, áp dụng và hoàn tác phương án phân công.")

    # II. CÁC NGHIÊN CỨU LIÊN QUAN
    add_sec_heading(doc, "II", "Các nghiên cứu liên quan")
    add_body_p(doc, [("Lập lịch và phân công nhân sự cho dự án phần mềm. ", False, True), ("Trong kỹ thuật phần mềm dựa trên tìm kiếm, Alba và Chicano [10] phát biểu bài toán lập lịch dự án phần mềm là quyết định “ai làm gì” trong suốt vòng đời dự án, với nhân viên có kỹ năng, mức lương và mức cống hiến tối đa, rồi giải bằng GA trên các bộ dữ liệu sinh tự động. Minku, Sudholt và Yao [11] phân tích thời gian chạy của giải thuật tiến hóa trên bài toán này và từ đó đề xuất cách chuẩn hóa mức cống hiến để nhân viên không làm quá giờ, cùng hàm thích nghi có hướng rõ về vùng khả thi. Shen và cộng sự [12] mở rộng sang môi trường động, dùng giải thuật tiến hóa đa mục tiêu để lập lịch chủ động và điều chỉnh khi có sự kiện bất ngờ; Ge và Xu [13] kết hợp GA với leo đồi để phân công lại nhân sự khi dự án thay đổi. Các nghiên cứu này quyết định cả ", False, False), ("mức cống hiến", False, True), (" (tỷ lệ thời gian mỗi người dành cho mỗi việc) lẫn lịch; bài báo này giải một bài toán hẹp hơn nhưng sát với công việc hằng ngày của người quản lý: lịch đã có, chỉ cần chọn một người thực hiện cho mỗi việc, trong bối cảnh nhiều dự án dùng chung đội ngũ.", False, False)])
    add_body_p(doc, [("Bài toán phân công và lập lịch có ràng buộc nguồn lực. ", False, True), ("Về hình thức, bài toán gần với GAP [1]; Chu và Beasley [5] giải GAP bằng GA với mỗi gen là chỉ số tác tử được giao, kèm cách đánh giá tách riêng độ thích nghi và độ vi phạm ràng buộc. Họ bài toán RCPSP cùng các biến thể được Hartmann và Briskorn tổng hợp [2] và cập nhật [14]. Biến thể đa kỹ năng (MSRCPSP), trong đó hoạt động có yêu cầu kỹ năng và nhân sự có nhiều kỹ năng, được Snauwaert và Vanhoucke [15] phân loại và xây dựng bộ dữ liệu chuẩn, có đối chiếu với dữ liệu thật từ các công ty phần mềm. Với nhiều dự án chạy song song, Gómez Sánchez và cộng sự [16] khảo sát bài toán RCMPSP và phân loại các biến thể của nó.", False, False)])
    add_body_p(doc, [("Thỏa mãn ràng buộc. ", False, True), ("Mackworth [17] đưa ra thuật toán AC-3 cho tính nhất quán cung; Haralick và Elliott [18] phân tích các heuristic chọn biến như “giá trị còn lại ít nhất” (MRV). Với ràng buộc “đôi một khác nhau”, Régin [19] đề xuất bộ lọc dựa trên ghép cặp, mạnh hơn AC-3 khi có nhóm từ ba biến trở lên.", False, False)])
    add_body_p(doc, [("Kết hợp lập trình ràng buộc và metaheuristic. ", False, True), ("Talbi [9] phân loại các phương pháp lai; Blum và Roli [20] cùng Blum và cộng sự [21] tổng quan việc kết hợp metaheuristic với các kỹ thuật chính xác, trong đó có lập trình ràng buộc. Pellerin và cộng sự [22] ghi nhận xu hướng chuyển từ metaheuristic thuần sang phương pháp lai trên RCPSP. Gần nhất với bài báo này về ý tưởng, Ahmeti và Musliu [23] kết hợp một mô hình lập trình ràng buộc đầy đủ với metaheuristic cho bài toán lập lịch nhiều dự án đa chế độ và cải thiện cận trên trên các bộ dữ liệu chuẩn. Khác với họ, bài báo này dùng phần ràng buộc chỉ để ", False, False), ("thu hẹp miền", False, True), (" rồi giao toàn bộ việc tối ưu cho GA; theo phân loại của Talbi, đây là lai mức cao kiểu tiếp sức. Đổi lại sự đơn giản đó, như mục V cho thấy, việc thu hẹp miền có thể làm mất phương án tốt khi bài toán nhỏ.", False, False)])

    # III. MÔ HÌNH BÀI TOÁN
    add_sec_heading(doc, "III", "Mô hình bài toán")
    add_sub_heading(doc, "A", "Dữ liệu và biến quyết định")
    add_body_p(doc, "Cho tập công việc T = {t₁, ..., tₙ} và tập nhân sự R = {r₁, ..., rₘ}. Mỗi công việc tⱼ có số giờ ước lượng eⱼ, ngày bắt đầu sⱼ, ngày kết thúc fⱼ, dự án pⱼ, và tập kỹ năng yêu cầu Qⱼ = {(k, qⱼₖ, ωⱼₖ)} với qⱼₖ ∈ {1, ..., 4} là cấp độ yêu cầu và ωⱼₖ ≥ 0 là trọng số. Mỗi nhân sự rᵢ có cấp độ kỹ năng Sᵢₖ ∈ {0, ..., 4} (bằng 0 nếu không có kỹ năng k), năng lực tuần Cᵢ = maxCapacityᵢ × FTEᵢ (giờ/tuần), đơn giá cᵢ, các khoảng nghỉ Uᵢ, và tập việc đã cam kết ở các dự án khác. Biến quyết định là xⱼ ∈ R: người thực hiện công việc tⱼ. Một lời giải được biểu diễn bằng vectơ x = (x₁, ..., xₙ).")

    add_sub_heading(doc, "B", "Độ khớp kỹ năng")
    add_body_p(doc, "Độ khớp giữa công việc tⱼ và nhân sự rᵢ được định nghĩa là")
    add_equation(doc, "μ(j, i) = [ Σ_{k∈Qⱼ} ωⱼₖ·min(Sᵢₖ, qⱼₖ) ] / [ Σ_{k∈Qⱼ} ωⱼₖ·qⱼₖ ]", 1, size=8.4)
    add_body_p(doc, "với quy ước μ = 1 khi công việc không yêu cầu kỹ năng nào. Tên kỹ năng được so khớp không phân biệt hoa thường. Hai thang cấp độ dùng chung miền 1–4: nếu yêu cầu được phép lên tới 5 trong khi nhân sự tối đa 4, điểm khớp của mọi người ở kỹ năng đó bị chặn trên bởi 0,8, và kỹ năng đó không còn phân biệt được ai hơn ai.", indent_first=False)

    add_sub_heading(doc, "C", "Tải theo tuần")
    add_body_p(doc, "Số giờ eⱼ được trải đều lên các ngày làm việc trong [sⱼ, fⱼ] rồi gom theo tuần; gọi dⱼ(w) là phần giờ của tⱼ rơi vào tuần w. Tải của nhân sự rᵢ trong tuần w là")
    add_equation(doc, "Lᵢ(w) = Σ_{j: xⱼ = rᵢ} dⱼ(w) + Bᵢ(w)", 2)
    add_body_p(doc, "trong đó Bᵢ(w) là tải đã cam kết ở các dự án khác. Công việc chưa có lịch được coi như dồn hết vào một tuần, là mức sàn bảo thủ để việc thiếu ngày không trở thành “miễn phí” đối với thuật toán.", indent_first=False)
    add_body_p(doc, [("Lý do đo theo tuần: Cᵢ là một ", False, False), ("tốc độ", False, True), (" (giờ mỗi tuần). Nếu đem tổng giờ tích lũy của mọi việc đã giao so với Cᵢ, tức là so một lượng với một tốc độ, thì một người không bao giờ nhận nổi quá khoảng 40 giờ cho cả một dự án kéo dài nhiều tháng. Trong phiên bản đầu của hệ thống, trên một bộ thử gồm 30 công việc và 6 nhân sự, cách tính theo tổng giờ báo cả 6/6 người quá tải, trong khi tải tuần cao điểm thực tế của họ chỉ từ 25 đến 40 giờ so với năng lực 40 giờ; cách tính theo tuần báo 0/6. Hệ quả nghiêm trọng hơn là thành phần phạt quá tải trong hàm mục tiêu bị bão hòa ở mọi phương án, nên trọng số của nó trở thành trọng số chết. Việc cộng Bᵢ(w) cũng xuất phát từ dữ liệu thật: nếu mỗi lần tối ưu đều coi đội ngũ đang rảnh hoàn toàn, hai lần tối ưu cho hai dự án có thể cùng giao việc cho một người, và cả hai lần đều báo “không quá tải”.", False, False)])

    add_sub_heading(doc, "D", "Ràng buộc cứng")
    add_equation(doc, "(H1)  Lᵢ(w) ≤ Cᵢ,   ∀i, ∀w", 3)
    add_equation(doc, "(H2)  μ(j, xⱼ) ≥ θ,   ∀j", 4)
    add_equation(doc, "(H3)  [sⱼ, fⱼ] ∩ u = ∅,   ∀j, ∀u ∈ U_{xⱼ}", 5)
    add_equation(doc, "(H4)  xₐ ≠ x_b,   ∀(a, b) ∈ D, [sₐ, fₐ] ∩ [s_b, f_b] ≠ ∅", 6)
    add_body_p(doc, "trong đó θ là ngưỡng kỹ năng (mặc định 0,5) và D là tập cặp công việc có quan hệ phụ thuộc. Ràng buộc H3 dùng biên đóng: kỳ nghỉ kết thúc đúng ngày công việc bắt đầu vẫn tính là bận.", indent_first=False)
    add_body_p(doc, "Cần lưu ý rằng H2 là ràng buộc ngưỡng trên điểm tổng hợp (1), không tương đương với yêu cầu Sᵢₖ ≥ qⱼₖ cho mọi kỹ năng: một người thiếu hẳn một kỹ năng vẫn có thể được giao nếu điểm tổng đạt ngưỡng.")
    add_body_p(doc, [("Phát biểu lại ràng buộc phụ thuộc. ", False, True), ("Dạng quen thuộc của ràng buộc phụ thuộc kết thúc–bắt đầu là fₐ ≤ s_b. Trong bài toán này ngày tháng là dữ liệu đầu vào, không phải biến quyết định, nên đổi người thực hiện bao nhiêu lần cũng không làm điều kiện đó đúng lên; cài đặt nguyên văn sẽ làm mọi bộ dữ liệu có lịch chồng nhau trở nên vô nghiệm mà không nói được lý do. Vì vậy ràng buộc được tách làm hai phần. Phần thứ tự ngày (fₐ > s_b) được coi là lỗi dữ liệu lịch và chỉ được báo cáo, kèm cặp công việc và số ngày lệch. Phần thuộc về phân công là H4: hai việc phụ thuộc nhau mà lịch chồng nhau thì không giao cho cùng một người. Hai việc nối tiếp đúng thứ tự (fₐ = s_b) không bị coi là chồng lịch.", False, False)])

    add_sub_heading(doc, "E", "Hàm mục tiêu")
    add_body_p(doc, "Chất lượng của một lời giải được đo bằng độ thích nghi")
    add_equation(doc, "F(x) = w₁f_W + w₂f_S + w₃f_C + w₄f_O ∈ [0, 1]", 7)
    add_body_p(doc, "với w = (0,30; 0,35; 0,15; 0,20) và:", indent_first=False, space_after=2)
    add_bullet(doc, "f_W = 1 − σ(H)/max(H): cân bằng tải, trong đó Hᵢ là tổng giờ được giao cho rᵢ và σ là độ lệch chuẩn;")
    add_bullet(doc, "f_S = (1/n) Σⱼ μ(j, xⱼ): độ khớp kỹ năng trung bình;")
    add_bullet(doc, "f_C = 1 − Σⱼ c_{xⱼ}eⱼ / (maxᵢ cᵢ · Σⱼ eⱼ): chi phí đã chuẩn hóa;")
    add_bullet(doc, "f_O = 1 − |{i : max_w Lᵢ(w) > Cᵢ}| / m: tỷ lệ nhân sự không quá tải theo tuần cao điểm.")
    add_body_p(doc, "Ngoài ra, số lần chuyển ngữ cảnh CS = Σᵢ max(0, |Pᵢ| − 1), với Pᵢ là tập dự án mà rᵢ tham gia (kể cả việc đã cam kết), được dùng làm chỉ số đánh giá nhưng không đưa vào F.", indent_first=False)

    # IV. PHƯƠNG PHÁP ĐỀ XUẤT
    add_sec_heading(doc, "IV", "Phương pháp đề xuất")
    add_body_p(doc, "Hình 1 tóm tắt quy trình hai pha. Pha CSP nhận toàn bộ công việc và nhân sự, trả về miền khả thi Dⱼ ⊆ R cho từng công việc cùng một báo cáo ràng buộc; pha GA tìm lời giải tốt nhất theo (7) với điều kiện xⱼ ∈ Dⱼ.")

    # Figure 1
    pf1 = doc.add_paragraph()
    pf1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pf1.paragraph_format.space_before = Pt(3)
    pf1.paragraph_format.space_after = Pt(2)
    pf1.paragraph_format.keep_with_next = True
    pf1.add_run().add_picture(FIG1, width=Cm(8.4))
    pc1 = doc.add_paragraph()
    pc1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pc1.paragraph_format.space_after = Pt(5)
    add_run(pc1, "Hình 1. Quy trình lai hai pha CSP–GA.", size=8.3)

    add_sub_heading(doc, "A", "Pha 1: thỏa mãn ràng buộc")
    add_body_p(doc, "Thuật toán 1 mô tả bộ giải. Bước lọc miền chỉ giữ những nhân sự thỏa H2 và H3. Bước nhất quán nút loại những nhân sự mà riêng công việc đang xét đã vượt năng lực ở một tuần nào đó. Bước AC-3 [17] lan truyền ràng buộc nhị phân H4: với ràng buộc xₐ ≠ x_b, một giá trị r ∈ Dₐ chỉ mất chỗ dựa khi D_b = {r}.")
    add_body_p(doc, "AC-3 trên ràng buộc “khác nhau” không suy luận được kiểu chuồng bồ câu; muốn vậy cần bộ lọc của Régin [19]. Tuy nhiên Régin chỉ lọc được nhiều hơn AC-3 khi đồ thị xung đột H4 có nhóm từ ba đỉnh trở lên đôi một nối nhau. Đo trên cơ sở dữ liệu phát triển của hệ thống, nhóm lớn nhất chỉ có hai đỉnh, đúng là ràng buộc nhị phân mà AC-3 đã lọc trọn vẹn. Với phụ thuộc kết thúc–bắt đầu, một nhóm ba đỉnh đòi hỏi ba lỗi lịch xảy ra cùng lúc, nên chúng tôi không cài đặt Régin.")
    add_body_p(doc, "Khi dùng như một bộ giải độc lập, CSP tiếp tục quay lui với heuristic MRV [18]. Vì quay lui trả về lời giải đầu tiên, thứ tự thử ứng viên là nơi các mục tiêu mềm có tác dụng. Ứng viên rᵢ cho công việc tⱼ được xếp theo điểm")
    add_equation(doc, "φ(j, i) = 0,35·μ(j, i) + 0,30·ρᵢ + 0,15·1[pⱼ ∈ Pᵢ]", 8)
    add_body_p(doc, "trong đó ρᵢ = (Cᵢ − max_w Lᵢ(w))/Cᵢ là phần năng lực còn trống ở tuần nặng nhất của rᵢ và 1[pⱼ ∈ Pᵢ] bằng 1 nếu rᵢ đã có việc thuộc cùng dự án. Hai trọng số đầu cùng tỷ lệ với w₂ và w₁ trong (7), để CSP và GA cùng hiểu thế nào là phân công tốt. Trọng số 0,15 của thành phần “cùng dự án” được chọn để thắng chênh lệch về chỗ trống mà một công việc thường gây ra (8/40 × 0,30 = 0,06), nhưng thua chênh lệch kỹ năng rõ rệt (0,5 × 0,35 ≈ 0,175).", indent_first=False)
    add_body_p(doc, "Bộ giải có ngân sách mặc định trên hệ thống web là 10 000 bước và 30 giây; trong toàn bộ các thực nghiệm của bài báo (mục V), giới hạn thời gian được thống nhất ở mức 10 giây cùng trần 10 000 bước (trên thực tế, mọi lần chạy đều kết thúc trong vài chục mili-giây nên ngưỡng chi phối là số bước quay lui). Kết quả thất bại phân biệt rõ hai trường hợp: đã duyệt hết cây tìm kiếm hoặc miền rỗng (thật sự vô nghiệm) và hết ngân sách tìm kiếm (bài toán có thể vẫn có nghiệm). Khi một miền rỗng, bộ giải trả về danh sách công việc không có ứng viên cùng lý do, giúp người quản lý biết cần nới ràng buộc nào.")

    add_algorithm_box(doc)

    add_sub_heading(doc, "B", "Pha 2: giải thuật di truyền trên miền đã lọc")
    add_body_p(doc, [("Mỗi nhiễm sắc thể là vectơ x độ dài n, gen thứ j là chỉ số nhân sự được giao [5]. Quần thể ban đầu được sinh bằng cách chọn ngẫu nhiên xⱼ ", False, False), ("trong", False, True), (" Dⱼ. Chọn lọc dùng giải đấu kích thước 5; lai ghép đều (mỗi gen lấy từ cha hoặc mẹ với xác suất 1/2); đột biến gán lại gen bằng một nhân sự ngẫu nhiên ", False, False), ("trong", False, True), (" Dⱼ; giữ lại 5% cá thể tốt nhất. Lai ghép và giữ cá thể ưu tú không cần sửa, vì chúng chỉ hoán đổi hoặc sao chép những gen vốn đã hợp lệ. Vì vậy mọi cá thể trong quần thể đều thỏa H2 và H3 suốt quá trình tiến hóa. Giải thuật dừng khi đạt số thế hệ tối đa, khi độ thích nghi tốt nhất không cải thiện sau 50 thế hệ liên tiếp, hoặc khi đạt 0,95.", False, False)])
    add_body_p(doc, "Ràng buộc H1 và H4 phụ thuộc vào toàn bộ lời giải nên không đưa được vào miền; H1 được xử lý mềm qua thành phần f_O. Nếu một công việc có miền rỗng, GA không thể sinh gen cho nó; khi đó miền của riêng công việc này được mở lại thành toàn bộ R và số lần mở lại được ghi vào kết quả. Hệ thống hiển thị cảnh báo tương ứng thay vì im lặng trả về một phương án trông có vẻ hợp lệ.")

    add_sub_heading(doc, "C", "Đường cơ sở: gán tham lam")
    add_body_p(doc, "Để có mốc so sánh gần với cách làm thủ công, chúng tôi cài đặt một thuật toán tham lam: xét công việc theo thứ tự số giờ giảm dần, giao mỗi việc cho người có điểm 0,6·μ(j, i) + 0,4·(1 − tảiᵢ/Cᵢ) cao nhất. Đây chính là quy tắc “người hợp kỹ năng nhất, đang rảnh nhất” nêu ở mục I.")

    add_sub_heading(doc, "D", "Tích hợp vào hệ thống")
    add_body_p(doc, [("Phương pháp được cài đặt trong hệ thống ", False, False), ("Resource Allocation Optimization", False, True), (" (RAO), gồm máy chủ Node.js/Express với cơ sở dữ liệu MongoDB, ứng dụng web React và ứng dụng di động React Native dùng chung giao diện lập trình. Người quản lý chọn phạm vi (một dự án hoặc toàn công ty), chạy thuật toán và nhận một bản ", False, False), ("xem trước", False, True), (" liệt kê từng công việc đổi người, kèm tải tuần trước và sau. Chỉ khi bấm áp dụng thì phân công mới được ghi vào cơ sở dữ liệu, đồng thời lưu vết để có thể hoàn tác. Hệ thống từ chối áp dụng một phương án không đổi phân công nào, vì vết hoàn tác khi đó rỗng. Tải đã cam kết Bᵢ(w) được nạp từ các dự án nằm ngoài phạm vi đang tối ưu.", False, False)])

    # V. THỰC NGHIỆM (A & B in 2-col before wide tables)
    add_sec_heading(doc, "V", "Thực nghiệm")
    add_sub_heading(doc, "A", "Dữ liệu và khả năng tái lập")
    add_body_p(doc, [("Dữ liệu được sinh tự động để kiểm soát được cỡ bài toán và tái lập được kết quả. Bộ sinh gắn kỹ năng với ", False, False), ("vai trò", False, True), (": có 9 vai trò (ví dụ kỹ sư fullstack, chuyên viên DevOps, quản trị cơ sở dữ liệu), mỗi vai trò có một cụm 2–4 kỹ năng. Mỗi nhân sự nắm trọn cụm kỹ năng của vai trò mình ở cấp 2–4, cộng 0–2 kỹ năng ngoài cụm ở cấp 1–2, với năng lực 40 giờ/tuần và đơn giá 150–450 nghìn đồng/giờ. Mỗi công việc thuộc vai trò của một nhân sự có thật trong đội, yêu cầu 1–3 kỹ năng của cụm đó ở cấp 1–3 với trọng số 0,5–1,0, cần 4–24 giờ, kéo dài 2–10 ngày và bắt đầu trong vòng 15 ngày kể từ một ngày mốc cố định. Các công việc chia vào ⌈n/10⌉ dự án. Nhờ cách sinh này, mỗi công việc luôn có ít nhất một nhân sự đạt độ khớp từ 2/3 trở lên.", False, False)])
    add_body_p(doc, "Cách gắn kỹ năng theo vai trò là cần thiết. Ở phiên bản đầu, kỹ năng của người và của việc được bốc độc lập từ 15 kỹ năng, khiến khoảng 26% công việc của bộ cỡ nhỏ không có ai đạt ngưỡng θ = 0,5, và CSP giải được 0/30 bộ. Số đo khi đó phản ánh bộ sinh dữ liệu chứ không phản ánh thuật toán.")
    add_body_p(doc, [("Hai cỡ được dùng: ", False, False), ("nhỏ", False, True), (" (20 công việc, 5 nhân sự) và ", False, False), ("vừa", False, True), (" (100 công việc, 20 nhân sự), mỗi cỡ 30 bộ. Cần lưu ý rằng bộ sinh dữ liệu hiện tại không tạo các khoảng nghỉ phép (Uᵢ = ∅) và không tạo quan hệ phụ thuộc giữa các công việc (D = ∅); do đó, các ràng buộc H3, H4 cùng bước lan truyền cung AC-3 chưa được kích hoạt và chưa được kiểm chứng thực nghiệm trên bộ dữ liệu này. Dữ liệu và mọi lần gọi số ngẫu nhiên đều dùng bộ sinh có hạt giống cố định (mulberry32, hạt giống 20261019 cho Bảng I–II) cùng ngày mốc cố định 08/10/2026. Toàn bộ mã nguồn thuật toán, kịch bản thực nghiệm (run-revised-benchmark.js, theta.js, analyze_revised.py) và dữ liệu kết quả gốc được công bố trong thư mục docs/paper/ tại kho mã nguồn https://github.com/Truongxt/ResourceAllocation để bảo đảm khả năng tái lập hoàn toàn.", False, False)])

    add_sub_heading(doc, "B", "Cấu hình")
    add_body_p(doc, [("Cả GA thuần và Hybrid đều dùng ", False, False), ("cùng", False, True), (" bộ tham số di truyền trong mọi bảng so sánh: quần thể 80, tối đa 250 thế hệ, xác suất lai 0,8 và xác suất đột biến 0,1. CSP dùng ngưỡng θ = 0,5 và ngân sách thống nhất 10 000 bước cùng giới hạn thời gian 10 giây (đồng thời chạy kiểm chứng bổ sung với trần 50 000 bước để phân tích độ nhạy ngân sách). Để so hai thuật toán, chúng tôi dùng kiểm định dấu–hạng Wilcoxon hai phía theo cặp trên cùng bộ dữ liệu, mức ý nghĩa 0,05; mọi khác biệt chính được kết luận dưới đây đều có p < 2·10⁻³ trừ khi ghi rõ, nên vẫn giữ ý nghĩa sau hiệu chỉnh Bonferroni trong một bảng. Mọi thí nghiệm chạy trên Node.js (một luồng); cột thời gian phụ thuộc phần cứng, các cột chất lượng và tỷ lệ khả thi tái lập chính xác.", False, False)])

    # =========================================================================
    # SECTION 3: FULL-WIDTH (1-COL) FOR WIDE TABLES I & II
    # =========================================================================
    add_continuous_section(doc, num_cols=1)

    # BẢNG I (Unified GA params 0.8/0.1 + Unified CSP budget 10k/10s)
    add_table_caption(
        doc, "I",
        "So sánh bốn thuật toán với cùng tham số di truyền (quần thể 80, tối đa 250 thế hệ, lai 0,8, đột biến 0,1) và cùng ngân sách CSP (10 000 bước / 10 giây), trung bình ± độ lệch chuẩn trên 30 bộ mỗi cỡ. Fitness theo (7); σ là độ lệch chuẩn tổng giờ giữa các nhân sự; “Quá tải” là số người có tuần cao điểm vượt năng lực; CS là số lần chuyển ngữ cảnh. Chữ đậm: tốt nhất trong cỡ."
    )
    t1_headers = ["Cỡ", "Thuật toán", "Fitness ↑", "Khớp KN (%) ↑", "σ (giờ) ↓", "Quá tải ↓", "CS ↓", "Thời gian (ms)", "Số bộ giải được"]
    t1_rows = [
        ["Nhỏ (20×5)", "Tham lam", "0,772±0,038", "95,3", "16,8±8,0", "0,93±0,68", "3,7", "1", "30/30"],
        ["", "CSP", "0,795±0,028", "93,4", "17,0±6,4", "0,04±0,20", "2,6", "1", "25/30"],
        ["", "GA", "0,824±0,022", "87,6", "3,7±1,8", "0,00±0,00", "4,1", "733", "30/30"],
        ["", "Hybrid", "0,814±0,038", "93,2", "11,4±10,5", "0,17±0,37", "4,1", "427", "30/30"],
        ["Vừa (100×20)", "Tham lam", "0,757±0,020", "98,4", "36,2±8,3", "7,37±1,66", "54,9", "1", "30/30"],
        ["", "CSP", "0,826±0,011", "94,5", "18,9±2,8", "0,00±0,00", "34,6", "7", "13/30"],
        ["", "GA", "0,692±0,018", "60,5", "41,5±12,4", "1,63±0,71", "58,7", "6 202", "30/30"],
        ["", "Hybrid", "0,814±0,012", "92,0", "30,4±12,0", "1,07±0,44", "60,1", "7 369", "30/30"],
    ]
    t1_bold = {(0, 3), (0, 7), (1, 6), (1, 7), (2, 2), (2, 4), (2, 5), (4, 3), (4, 7), (5, 2), (5, 4), (5, 5), (5, 6)}
    t1_widths = [2.1, 1.85, 2.35, 2.0, 2.15, 2.05, 1.35, 1.95, 2.0]
    t1_aligns = [WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.LEFT] + [WD_ALIGN_PARAGRAPH.RIGHT] * 6 + [WD_ALIGN_PARAGRAPH.CENTER]
    tbl1 = doc.add_table(rows=1, cols=9)
    style_booktabs_table(tbl1, t1_headers, t1_rows, t1_widths, bold_cells=t1_bold, aligns=t1_aligns, font_size=8.1)
    add_group_midrule(tbl1, 5)

    # BẢNG II MỚI (Per-constraint feasibility H1-H4 — Reviewer B #1)
    add_table_caption(
        doc, "II",
        "Tỷ lệ khả thi theo từng ràng buộc cứng H1–H4 trên 30 bộ dữ liệu mỗi cỡ (cùng dữ liệu và cấu hình với Bảng I). Với H1 và H2, báo cáo cả tỷ lệ bộ dữ liệu thỏa hoàn toàn (100% nhân sự/công việc) lẫn tỷ lệ trung bình theo từng nhân sự (NS) hoặc công việc (CV). Với CSP, tỷ lệ tính trên cả 30 bộ (trong ngoặc là tỷ lệ trên tập bộ giải được). Dấu “—*” chỉ ràng buộc chưa được kích hoạt vì bộ sinh không tạo lịch nghỉ và quan hệ phụ thuộc."
    )
    t2_headers = ["Cỡ", "Thuật toán", "H1: Năng lực tuần (bộ / NS)", "H2: Kỹ năng ≥ 0,5 (bộ / CV)", "H3: Lịch nghỉ", "H4: Phụ thuộc & AC-3"]
    t2_rows = [
        ["Nhỏ (20×5)", "Tham lam", "30,0% / 82,0%", "93,3% / 99,3%", "—*", "—*"],
        ["", "CSP", "83,3% (100%*)", "83,3% (100%)", "—*", "—*"],
        ["", "GA", "100,0% / 100,0%", "16,7% / 91,8%", "—*", "—*"],
        ["", "Hybrid", "83,3% / 96,7%", "100,0% / 100,0%", "—*", "—*"],
        ["Vừa (100×20)", "Tham lam", "0,0% / 63,3%", "93,3% / 99,9%", "—*", "—*"],
        ["", "CSP", "43,3% (100%)", "43,3% (100%)", "—*", "—*"],
        ["", "GA", "3,3% / 91,8%", "0,0% / 60,7%", "—*", "—*"],
        ["", "Hybrid", "6,7% / 94,7%", "100,0% / 100,0%", "—*", "—*"],
    ]
    t2_bold = {(2, 2), (3, 3), (5, 2), (7, 3)}
    t2_widths = [2.3, 2.0, 4.3, 4.3, 2.2, 2.7]
    t2_aligns = [WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.CENTER]
    tbl2 = doc.add_table(rows=1, cols=6)
    style_booktabs_table(tbl2, t2_headers, t2_rows, t2_widths, bold_cells=t2_bold, aligns=t2_aligns, font_size=8.1)
    add_group_midrule(tbl2, 5)

    # =========================================================================
    # SECTION 4: TWO-COLUMN BODY (V-C, V-D intro)
    # =========================================================================
    add_continuous_section(doc, num_cols=2)

    add_sub_heading(doc, "C", "So sánh tổng hợp, tỷ lệ khả thi H1–H4 và phân loại lỗi CSP")
    add_body_p(doc, "Bảng I trình bày kết quả tổng hợp khi GA thuần và Hybrid dùng cùng bộ tham số di truyền, và Bảng II báo cáo chi tiết tỷ lệ khả thi theo từng ràng buộc cứng H1–H4. Với CSP, các chỉ số trung bình ở Bảng I lấy trên tập các bộ giải được, còn tỷ lệ khả thi ở Bảng II báo cáo trên toàn bộ 30 bộ (kèm giá trị trong ngoặc trên tập giải được).")
    add_body_p(doc, [
        ("Có năm nhận xét chính. ", False, False),
        ("Thứ nhất", False, True),
        (", cách gán tham lam cho độ khớp kỹ năng cao nhất (95,3% ở cỡ nhỏ; 98,4% ở cỡ vừa) nhưng gây quá tải nghiêm trọng: trung bình 0,93 người ở cỡ nhỏ và 7,37 trên 20 người ở cỡ vừa vượt năng lực tuần, khiến tỷ lệ bộ thỏa hoàn toàn H1 ở cỡ vừa bằng 0,0% (chỉ 63,3% nhân sự không quá tải). ", False, False),
        ("Thứ hai", False, True),
        (", với cùng tham số di truyền, Hybrid vượt tham lam ở cả hai cỡ và ở cỡ vừa giảm mạnh số người quá tải từ 7,37 xuống còn 1,07 (94,7% nhân sự thỏa H1). ", False, False),
        ("Thứ ba", False, True),
        (", GA thuần sụp đổ rõ rệt ở cỡ vừa: với 100 công việc, 20 nhân sự và 250 thế hệ, độ khớp kỹ năng rơi xuống 60,5% và không một bộ dữ liệu nào thỏa trọn vẹn H2 (0,0% bộ; chỉ 60,7% công việc đạt μ ≥ 0,5). Ngược lại, pha lọc CSP giúp Hybrid bảo đảm ", False, False),
        ("100,0%", True, False),
        (" bộ dữ liệu và ", False, False),
        ("100,0%", True, False),
        (" công việc thỏa H2 ở cả hai cỡ (với 0 lần phải mở lại miền rỗng), đưa độ khớp kỹ năng cỡ vừa lên 92,0% và giảm độ lệch chuẩn giờ σ từ 41,5 xuống 30,4 giờ. Ở cỡ nhỏ, không gian tìm kiếm đủ hẹp để GA thuần đạt tải rất cân (σ = 3,7 giờ, 100% bộ thỏa H1) bằng cách chấp nhận vi phạm H2 ở một số công việc (chỉ 16,7% bộ thỏa H2); mục V-D phân tích sâu hiện tượng này.", False, False),
    ])
    add_body_p(doc, [
        ("Thứ tư (phân loại lỗi và ngân sách CSP)", False, True),
        (", ở cỡ nhỏ CSP giải được 25/30 bộ (trung bình 1 ms) và cả 5/5 bộ thất bại đều là ", False, False),
        ("vô nghiệm thật", False, True),
        (" (đã duyệt hết cây tìm kiếm theo ràng buộc cứng H1–H2; 1/25 bộ giải được có sai số biên số thực tại đúng ngưỡng 40,0 giờ trong hàm đánh giá nên cột Quá tải ghi nhận 0,04). Ở cỡ vừa, CSP giải được 13/30 bộ (trung bình 7 ms); trong 17 bộ còn lại có đúng ", False, False),
        ("1 bộ vô nghiệm thật", True, False),
        (" và ", False, False),
        ("16 bộ chạm trần ngân sách 10 000 bước", True, False),
        (" (không bộ nào chạm giới hạn 10 giây). Khi thử tăng ngân sách bước gấp 5 lần lên 50 000 bước (vẫn trong 10 giây), kết quả phân loại ở cả hai cỡ hoàn toàn không đổi (nhỏ: 25 giải được / 5 vô nghiệm thật; vừa: 13 giải được / 1 vô nghiệm thật / 16 chạm trần bước). Điều này cho thấy nút thắt của CSP ở cỡ vừa là hiện tượng quay lui sâu trên nhánh bế tắc chứ không phải do chọn ngưỡng 10 000 bước quá chặt. ", False, False),
        ("Thứ năm", False, True),
        (", Bảng II minh bạch rằng H3 và H4 (cùng AC-3) chưa được kích hoạt trên bộ sinh hiện tại; do đó kết quả thực nghiệm chỉ khẳng định hiệu lực của H1 và H2.", False, False),
    ])
    add_body_p(doc, [
        ("Kiểm định thống kê. ", False, True),
        ("Ở cỡ vừa, Hybrid đạt độ thích nghi cao hơn tham lam và cao hơn GA thuần trên cả 30/30 bộ (p = 1,86·10⁻⁹ và p = 1,73·10⁻⁶), đồng thời có số người quá tải thấp hơn có ý nghĩa so với cả tham lam (30/30 bộ, p = 1,55·10⁻⁶) lẫn GA thuần (ít hơn ở 14 bộ, hòa 15, kém 1; p = 1,28·10⁻³). Ở cỡ nhỏ, Hybrid vượt tham lam trên 29/30 bộ (p = 6,15·10⁻⁸) và ít quá tải hơn (p = 7,60·10⁻⁵), nhưng không khác biệt có ý nghĩa thống kê về fitness so với GA thuần (p = 0,053; thắng 13, thua 16, hòa 1). Trên đúng tập bộ CSP giải được, Hybrid cao hơn CSP ở 22/25 bộ cỡ nhỏ (hòa 3, p = 4,77·10⁻⁷) và thấp hơn ở 10/13 bộ cỡ vừa (p = 0,019).", False, False),
    ])

    add_sub_heading(doc, "D", "Tác dụng của việc thu hẹp miền và ngưỡng kỹ năng")
    add_body_p(doc, [("Để tách riêng tác dụng của miền, chúng tôi chạy GA thuần và Hybrid với ", False, False), ("cùng", False, True), (" tham số di truyền trên cùng dữ liệu (30 bộ mỗi cỡ, sinh với hạt giống khác Bảng I), và thay đổi ngưỡng kỹ năng dùng để lọc miền θ ∈ {0; 0,25; 0,5}. “Hội tụ 90%” là thế hệ đầu tiên mà mức cải thiện độ thích nghi tốt nhất so với thế hệ 0 đạt 90% mức cải thiện cuối cùng; định nghĩa theo mức cải thiện thay vì theo “đạt 90% độ thích nghi cuối”, vì độ thích nghi của thế hệ 0 thường đã vượt 90% giá trị cuối. Kết quả ở Bảng III và Hình 2.", False, False)])

    # =========================================================================
    # SECTION 5: FULL-WIDTH (1-COL) FOR WIDE TABLE III (old Table II)
    # =========================================================================
    add_continuous_section(doc, num_cols=1)

    add_table_caption(
        doc, "III",
        "GA thuần và Hybrid với các ngưỡng lọc miền θ, cùng tham số di truyền (quần thể 80, tối đa 250 thế hệ, lai 0,8, đột biến 0,1), 30 bộ mỗi cỡ. “Miền” là tỷ lệ cặp công việc–nhân sự còn lại sau khi lọc; p là kiểm định Wilcoxon theo cặp về fitness so với GA."
    )
    t3_headers = ["Cỡ", "Thuật toán", "Miền (%)", "Fitness", "Khớp KN (%)", "σ (giờ)", "Quá tải", "Hội tụ 90%", "Thế hệ dừng", "p so với GA"]
    t3_rows = [
        ["Nhỏ (20×5)", "GA", "100,0", "0,821±0,024", "85,9", "4,1", "0,07", "27,2", "101,4", "—"],
        ["", "Hybrid, θ = 0", "100,0", "0,823±0,023", "85,8", "3,7", "0,03", "29,5", "114,1", "0,42"],
        ["", "Hybrid, θ = 0,25", "48,1", "0,817±0,034", "90,9", "10,4", "0,20", "16,0", "74,9", "0,84"],
        ["", "Hybrid, θ = 0,5", "36,4", "0,804±0,040", "93,4", "13,8", "0,47", "6,3", "62,1", "0,005"],
        ["Vừa (100×20)", "GA", "100,0", "0,699±0,017", "61,6", "37,1", "1,53", "92,0", "192,3", "—"],
        ["", "Hybrid, θ = 0", "100,0", "0,697±0,018", "60,9", "38,5", "1,67", "87,4", "187,6", "0,50"],
        ["", "Hybrid, θ = 0,25", "42,0", "0,786±0,016", "84,7", "35,8", "1,17", "87,8", "183,2", "< 10⁻⁵"],
        ["", "Hybrid, θ = 0,5", "29,2", "0,816±0,012", "92,4", "28,9", "1,13", "90,7", "196,1", "< 10⁻⁵"],
    ]
    t3_bold = {(1, 3), (1, 5), (1, 6), (3, 4), (3, 7), (3, 8), (6, 8), (7, 3), (7, 4), (7, 5), (7, 6)}
    t3_widths = [1.9, 2.3, 1.4, 2.15, 1.75, 1.4, 1.4, 1.75, 1.85, 1.9]
    t3_aligns = [WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.LEFT] + [WD_ALIGN_PARAGRAPH.RIGHT] * 7 + [WD_ALIGN_PARAGRAPH.CENTER]
    tbl3 = doc.add_table(rows=1, cols=10)
    style_booktabs_table(tbl3, t3_headers, t3_rows, t3_widths, bold_cells=t3_bold, aligns=t3_aligns, font_size=8.0)
    add_group_midrule(tbl3, 5)

    # =========================================================================
    # SECTION 6: TWO-COLUMN BODY (Figure 2, V-D analysis, V-E + Table IV, V-F, VI, References)
    # =========================================================================
    add_continuous_section(doc, num_cols=2)

    # Figure 2
    pf2 = doc.add_paragraph()
    pf2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pf2.paragraph_format.space_before = Pt(4)
    pf2.paragraph_format.space_after = Pt(2)
    pf2.paragraph_format.keep_with_next = True
    pf2.add_run().add_picture(FIG2, width=Cm(8.5))
    pc2 = doc.add_paragraph()
    pc2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pc2.paragraph_format.space_after = Pt(4)
    add_run(pc2, "Hình 2. Độ thích nghi tốt nhất trung bình theo thế hệ trên 30 bộ (lời giải dừng sớm được giữ nguyên giá trị cuối).", size=8.3)

    add_body_p(doc, [
        ("Có ba quan sát. ", False, False),
        ("Thứ nhất", False, True),
        (", với θ = 0 miền không bị thu hẹp (100% cặp còn lại vì dữ liệu không có lịch nghỉ) và Hybrid trùng GA về mọi chỉ số, đúng như mong đợi; đây là phép kiểm tra rằng mọi chênh lệch còn lại là do miền. ", False, False),
        ("Thứ hai", False, True),
        (", ở cỡ vừa, fitness tăng đơn điệu theo θ: từ 0,699 (GA) lên 0,786 (θ = 0,25) và 0,816 (θ = 0,5), cao hơn GA trên cả 30/30 bộ ở cả hai ngưỡng. Hình 2 cho thấy lý do: quần thể khởi tạo trong miền đã lọc có fitness trung bình 0,739 ở thế hệ 0, ", False, False),
        ("cao hơn", False, True),
        (" kết quả cuối cùng của GA sau 250 thế hệ (0,699). Không gian 20¹⁰⁰ phương án quá lớn để GA tự loại các cặp thiếu kỹ năng; pha lọc làm hộ việc đó. Thế hệ hội tụ 90% ở cỡ vừa không khác nhau đáng kể giữa GA và Hybrid, tức là lợi ích nằm ở ", False, False),
        ("điểm xuất phát", False, True),
        (" chứ không ở tốc độ.", False, False),
    ])
    add_body_p(doc, [
        ("Thứ ba", False, True),
        (", ở cỡ nhỏ thì ngược lại: fitness ", False, False),
        ("giảm", False, True),
        (" khi θ tăng, và ở θ = 0,5 Hybrid kém GA một cách có ý nghĩa (p = 0,005; kém ở 19/30 bộ), dù độ khớp kỹ năng cao hơn (93,4% so với 85,9%). Với 5 nhân sự, GA thuần đủ sức tìm phương án đánh đổi một ít độ khớp kỹ năng lấy tải rất cân (σ = 4,1 giờ); miền đã lọc cấm đúng những phương án đó, và đường cong của Hybrid trên Hình 2 gần như nằm ngang từ thế hệ 10 trở đi: quần thể hội tụ sớm ở thế hệ 6,3 và dừng vì không cải thiện ở thế hệ 62,1. Nói cách khác, θ là một ràng buộc ", False, False),
        ("cứng", False, True),
        (" mà hàm mục tiêu (7) không đòi hỏi; khi bài toán đủ nhỏ để tìm kiếm tự do, ràng buộc này làm mất phần tối ưu. Ngưỡng lọc vì vậy nên được chọn theo kích thước bài toán chứ không cố định.", False, False),
    ])

    add_sub_heading(doc, "E", "Tác dụng của thứ tự ứng viên trong CSP")
    add_body_p(doc, [("Trước khi có (8), bộ giải chỉ xếp ứng viên theo chỗ trống còn lại (heuristic LCV). Bảng IV so hai cách xếp trên cùng dữ liệu; vì CSP tất định nên mỗi bộ chỉ chạy một lần, và trung bình lấy trên các bộ mà ", False, False), ("cả hai", False, True), (" bản cùng giải được. Ngưỡng θ = 0 bỏ hẳn bộ lọc kỹ năng, nên chỉ còn thứ tự quyết định người được chọn; đó là nơi thấy rõ nhất tác dụng của thành phần kỹ năng trong (8).", False, False)])

    # BẢNG IV (1-column table — old Table III)
    add_table_caption(
        doc, "IV",
        "CSP với thứ tự ứng viên chỉ theo chỗ trống (trước) và theo (8) (sau). Trung bình trên các bộ cả hai cùng giải được (11, 15, 25 và 29 bộ theo thứ tự các dòng); cột cuối là số bộ giải được trên 30."
    )
    t4_headers = ["Cỡ, θ", "Khớp KN (%)", "CS", "Fitness", "Giải được"]
    t4_rows = [
        ["Vừa, 0,5", "85 → 94", "60,6 → 33,8", "0,796 → 0,820", "15 → 18"],
        ["Nhỏ, 0,5", "92 → 95", "3,9 → 2,9", "0,793 → 0,796", "15 → 15"],
        ["Vừa, 0", "30 → 93", "60,6 → 34,4", "0,604 → 0,820", "25 → 30"],
        ["Nhỏ, 0", "38 → 87", "4,3 → 3,4", "0,619 → 0,784", "29 → 30"],
    ]
    t4_widths = [1.55, 1.7, 1.85, 2.05, 1.4]
    t4_aligns = [WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.RIGHT, WD_ALIGN_PARAGRAPH.RIGHT, WD_ALIGN_PARAGRAPH.RIGHT, WD_ALIGN_PARAGRAPH.RIGHT]
    tbl4 = doc.add_table(rows=1, cols=5)
    style_booktabs_table(tbl4, t4_headers, t4_rows, t4_widths, bold_cells=set(), aligns=t4_aligns, font_size=7.9)

    add_body_p(doc, "Thứ tự mới cải thiện độ khớp kỹ năng, số lần chuyển ngữ cảnh và độ thích nghi ở mọi ô. Cái giá là tải kém cân hơn: σ tăng từ 0,8 đến 3,2 giờ, hệ quả trực tiếp của việc chỗ trống không còn là tiêu chí duy nhất. Ở θ = 0,5, bộ lọc H2 đã loại phần lớn người khớp kém, nên tác dụng chủ yếu là gom việc cùng dự án: số lần chuyển ngữ cảnh ở cỡ vừa giảm gần một nửa.", space_after=3)

    add_sub_heading(doc, "F", "Thảo luận và hạn chế")
    add_body_p(doc, [("Dữ liệu sinh và phạm vi kiểm chứng ràng buộc. ", False, True), ("Mọi kết quả đều đo trên dữ liệu sinh. Bộ sinh gắn kỹ năng theo vai trò để gần với thực tế hơn, nhưng chưa có đánh giá trên dữ liệu doanh nghiệp thật hoặc các bộ chuẩn công bố (như bộ MSRCPSP của Snauwaert và Vanhoucke [15]). Đặc biệt, vì bộ sinh chưa tạo khoảng nghỉ phép và quan hệ phụ thuộc nên ", False, False), ("các ràng buộc H3, H4 và bước lan truyền cung AC-3 mới được kiểm thử ở mức đơn vị trong hệ thống, chưa được thực nghiệm kiểm chứng", False, True), (" trên bộ dữ liệu đánh giá hiệu năng.", False, False)])
    add_body_p(doc, [("Thời gian chạy và quy mô. ", False, True), ("Ở cỡ vừa, GA và Hybrid cần khoảng 5–7 giây trên máy thử nghiệm một luồng, chấp nhận được cho việc lập kế hoạch định kỳ nhưng chưa đủ nhanh cho tương tác tức thời. Quy mô lớn hơn (ví dụ 500 công việc, 60 nhân sự) chưa được đánh giá có hệ thống.", False, False)])
    add_body_p(doc, [("Hàm mục tiêu và đường cơ sở. ", False, True), ("Trong các thực nghiệm của bài báo, thành phần cân tải f_W vẫn đo trên tổng giờ cả kỳ trong khi ràng buộc H1 đo theo tuần; hai thước đo có thể kéo lời giải theo hai hướng khác nhau (việc đồng nhất f_W theo tải tuần cao điểm và kiểm soát lịch nghỉ đã được tích hợp vào phiên bản mới nhất của hệ thống web để tiếp tục đánh giá). Bộ trọng số w được chọn theo kinh nghiệm và chưa có phân tích độ nhạy. Ngoài ra, hai đường cơ sở tham lam và GA thuần hiện ở dạng chuẩn cơ bản, chưa tích hợp toán tử sửa chữa tải tuần hay tìm kiếm cục bộ.", False, False)])
    add_body_p(doc, [("Tính nhất quán dữ liệu giữa các bảng. ", False, True), ("Trong bản cập nhật này, Bảng I và Bảng II đã thống nhất hoàn toàn tham số GA (0,8 và 0,1) và ngân sách CSP (10 000 bước / 10 giây) cùng phân loại lỗi chi tiết. Ba thí nghiệm chính (Bảng I, Bảng III, Bảng IV) dùng các chuỗi hạt giống độc lập để kiểm chứng tính ổn định nên số bộ CSP giải được dao động nhẹ giữa các bảng; riêng trung bình của CSP luôn lấy trên tập bộ giải được nên không so trực tiếp theo nghĩa toàn mẫu với các phương pháp luôn sinh lời giải đầy đủ.", False, False)])

    # VI. KẾT LUẬN
    add_sec_heading(doc, "VI", "Kết luận")
    add_body_p(doc, "Bài báo đã trình bày một cách tiếp cận lai hai pha cho bài toán phân bổ nhân sự đa dự án: pha thỏa mãn ràng buộc lọc miền khả thi và giải thích lý do vô nghiệm, pha giải thuật di truyền tối ưu đa mục tiêu trong các miền đó. Hai chi tiết mô hình hóa tỏ ra quan trọng trong thực tế: đo năng lực theo tải từng tuần thay vì tổng giờ, và phát biểu ràng buộc phụ thuộc trên biến phân công thay vì trên ngày tháng. Thực nghiệm với cùng tham số di truyền cho thấy cách tiếp cận lai vượt cách gán tham lam ở cả hai cỡ, giảm mạnh tình trạng quá tải so với cách phân công theo kinh nghiệm, bảo đảm 100% tỷ lệ khả thi ràng buộc kỹ năng H2, và vượt giải thuật di truyền thuần trên toàn bộ các bộ dữ liệu cỡ vừa. Phân tích độ nhạy cho thấy lợi ích của pha lọc đến từ điểm xuất phát tốt hơn của quần thể và tăng theo kích thước bài toán; ở cỡ nhỏ, lọc với ngưỡng 0,5 lại làm độ thích nghi giảm có ý nghĩa, nên ngưỡng lọc cần được chọn theo kích thước bài toán. Phương pháp đã được tích hợp vào một hệ thống quản lý dự án có cơ chế xem trước, áp dụng và hoàn tác.")
    add_body_p(doc, "Các hướng phát triển gồm: đánh giá trên dữ liệu thật của doanh nghiệp và bộ chuẩn công bố MSRCPSP [15] ở quy mô lớn hơn (kèm lịch nghỉ và đồ thị phụ thuộc để kiểm chứng thực nghiệm H3, H4 và AC-3); thống nhất thành phần cân tải f_W theo tải tuần và phân tích độ nhạy bộ trọng số w; nới ngưỡng θ theo kích thước bài toán, hoặc chỉ dùng miền để khởi tạo quần thể mà vẫn cho đột biến ra ngoài miền; so sánh với các đường cơ sở mạnh hơn và thay hàm mục tiêu tổng có trọng số bằng tối ưu đa mục tiêu Pareto như NSGA-II [24]; đưa toán tử sửa chữa theo năng lực tuần vào GA; và bổ sung bộ lọc “đôi một khác nhau” [19] nếu dữ liệu thật xuất hiện các nhóm công việc phụ thuộc chồng lịch từ ba việc trở lên.")

    # TÀI LIỆU THAM KHẢO (24 IEEE references)
    add_sec_heading(doc, "", "Tài liệu tham khảo")
    # Remove leading ". " from empty roman
    doc.paragraphs[-1].text = "TÀI LIỆU THAM KHẢO"
    for r in doc.paragraphs[-1].runs:
        r.font.name = FONT
        r.font.size = Pt(10.0)

    refs = [
        ('[1] G. T. Ross and R. M. Soland, “A branch and bound algorithm for the generalized assignment problem,” ', 'Math. Program.', ', vol. 8, no. 1, pp. 91–103, 1975.'),
        ('[2] S. Hartmann and D. Briskorn, “A survey of variants and extensions of the resource-constrained project scheduling problem,” ', 'Eur. J. Oper. Res.', ', vol. 207, no. 1, pp. 1–14, 2010.'),
        ('[3] J. H. Holland, ', 'Adaptation in Natural and Artificial Systems', '. Ann Arbor, MI, USA: Univ. Michigan Press, 1975.'),
        ('[4] D. E. Goldberg, ', 'Genetic Algorithms in Search, Optimization, and Machine Learning', '. Reading, MA, USA: Addison-Wesley, 1989.'),
        ('[5] P. C. Chu and J. E. Beasley, “A genetic algorithm for the generalised assignment problem,” ', 'Comput. Oper. Res.', ', vol. 24, no. 1, pp. 17–23, 1997.'),
        ('[6] R. Kolisch and S. Hartmann, “Experimental investigation of heuristics for resource-constrained project scheduling: An update,” ', 'Eur. J. Oper. Res.', ', vol. 174, no. 1, pp. 23–37, 2006.'),
        ('[7] S. Russell and P. Norvig, ', 'Artificial Intelligence: A Modern Approach', ', 4th ed. Hoboken, NJ, USA: Pearson, 2020.'),
        ('[8] F. Rossi, P. van Beek, and T. Walsh, Eds., ', 'Handbook of Constraint Programming', '. Amsterdam, The Netherlands: Elsevier, 2006.'),
        ('[9] E.-G. Talbi, “A taxonomy of hybrid metaheuristics,” ', 'J. Heuristics', ', vol. 8, no. 5, pp. 541–564, 2002.'),
        ('[10] E. Alba and J. F. Chicano, “Software project management with GAs,” ', 'Inf. Sci.', ', vol. 177, no. 11, pp. 2380–2401, 2007, doi: 10.1016/j.ins.2006.12.020.'),
        ('[11] L. L. Minku, D. Sudholt, and X. Yao, “Improved evolutionary algorithm design for the project scheduling problem based on runtime analysis,” ', 'IEEE Trans. Softw. Eng.', ', vol. 40, no. 1, pp. 83–102, 2014, doi: 10.1109/TSE.2013.52.'),
        ('[12] X.-N. Shen, L. L. Minku, R. Bahsoon, and X. Yao, “Dynamic software project scheduling through a proactive-rescheduling method,” ', 'IEEE Trans. Softw. Eng.', ', vol. 42, no. 7, pp. 658–686, 2016, doi: 10.1109/TSE.2015.2512266.'),
        ('[13] Y. Ge and B. Xu, “Dynamic staffing and rescheduling in software project management: A hybrid approach,” ', 'PLoS ONE', ', vol. 11, no. 6, Art. no. e0157104, 2016, doi: 10.1371/journal.pone.0157104.'),
        ('[14] S. Hartmann and D. Briskorn, “An updated survey of variants and extensions of the resource-constrained project scheduling problem,” ', 'Eur. J. Oper. Res.', ', vol. 297, no. 1, pp. 1–14, 2022.'),
        ('[15] J. Snauwaert and M. Vanhoucke, “A classification and new benchmark instances for the multi-skilled resource-constrained project scheduling problem,” ', 'Eur. J. Oper. Res.', ', vol. 307, no. 1, pp. 1–19, 2023, doi: 10.1016/j.ejor.2022.05.049.'),
        ('[16] M. Gómez Sánchez, E. Lalla-Ruiz, A. Fernández Gil, C. Castro, and S. Voß, “Resource-constrained multi-project scheduling problem: A survey,” ', 'Eur. J. Oper. Res.', ', vol. 309, no. 3, pp. 958–976, 2023.'),
        ('[17] A. K. Mackworth, “Consistency in networks of relations,” ', 'Artif. Intell.', ', vol. 8, no. 1, pp. 99–118, 1977.'),
        ('[18] R. M. Haralick and G. L. Elliott, “Increasing tree search efficiency for constraint satisfaction problems,” ', 'Artif. Intell.', ', vol. 14, no. 3, pp. 263–313, 1980.'),
        ('[19] J.-C. Régin, “A filtering algorithm for constraints of difference in CSPs,” in ', 'Proc. 12th Nat. Conf. Artif. Intell. (AAAI)', ', Seattle, WA, USA, 1994, pp. 362–367.'),
        ('[20] C. Blum and A. Roli, “Metaheuristics in combinatorial optimization: Overview and conceptual comparison,” ', 'ACM Comput. Surv.', ', vol. 35, no. 3, pp. 268–308, 2003.'),
        ('[21] C. Blum, J. Puchinger, G. R. Raidl, and A. Roli, “Hybrid metaheuristics in combinatorial optimization: A survey,” ', 'Appl. Soft Comput.', ', vol. 11, no. 6, pp. 4135–4151, 2011.'),
        ('[22] R. Pellerin, N. Perrier, and F. Berthaut, “A survey of hybrid metaheuristics for the resource-constrained project scheduling problem,” ', 'Eur. J. Oper. Res.', ', vol. 280, no. 2, pp. 395–416, 2020, doi: 10.1016/j.ejor.2019.01.063.'),
        ('[23] A. Ahmeti and N. Musliu, “Hybridizing constraint programming and meta-heuristics for multi-mode resource-constrained multiple projects scheduling problem,” ', 'J. Heuristics', ', vol. 31, no. 1, pp. 1–37, 2025, doi: 10.1007/s10732-024-09540-3.'),
        ('[24] K. Deb, A. Pratap, S. Agarwal, and T. Meyarivan, “A fast and elitist multiobjective genetic algorithm: NSGA-II,” ', 'IEEE Trans. Evol. Comput.', ', vol. 6, no. 2, pp. 182–197, 2002.'),
    ]
    for pre, ital, post in refs:
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        pf = p.paragraph_format
        pf.left_indent = Cm(0.55)
        pf.first_line_indent = Cm(-0.55)
        pf.space_before = Pt(0)
        pf.space_after = Pt(1.5)
        pf.line_spacing = 1.04
        add_run(p, pre, size=8.0)
        add_run(p, ital, size=8.0, italic=True)
        add_run(p, post, size=8.0)

    # Balance final two-column page automatically in Word
    add_continuous_section(doc, num_cols=1)

    doc.save(OUT_DOCX)
    print("Saved:", OUT_DOCX)


if __name__ == "__main__":
    main()
