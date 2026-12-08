# -*- coding: utf-8 -*-
"""Update ACT-06, SEQ-07, and CLS-01 natively in Visual Paradigm 10 .vpp files.

- ACT-06 & SEQ-07: rebuilt via tools/upgrade_vpp_detailed_seq_act.py so they keep
  the exact same Visual Paradigm 10 swimlane / BCE sequence style as ACT-01..10
  and SEQ-01..10.
- CLS-01: fixes CompanySetting attributes (removes stale workingDays /
  defaultCapacity / locale) and adds the 3 missing native Mongoose models
  (Attachment, WorkloadSnapshot, JobRun) plus clean UML associations so CLS-01
  matches all 15 Mongoose models in server/src/models/.
"""

from __future__ import annotations

import re
import sqlite3
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_vp10_detailed_style import ensure_stereotypes, vp_id
from upgrade_vpp_detailed_seq_act import (
    ACTIVITY_SPECS,
    SEQUENCE_SPECS,
    upgrade_activity_diagram,
    upgrade_sequence_diagram,
)

CLS01_DIAGRAM_ID = "RAJwnKMRc5qMb5l7"
PKG_PARENT_ID = "_UrbGSCGAqAKZg19"
ASSOC_PARENT_ID = "IUk7SByGAqAKbSFl"
ASSOC_ROOT_ID = "wUk7SByGAqAKbSFk"
COMPANY_SETTING_MODEL_ID = "RA4MXZUd2Tm25cnW"
TASK_MODEL_ID = "RAjyvbBVtMaXygOC"
TASK_SHAPE_ID = "RAodOM0b6A05ylRc"
RESOURCE_MODEL_ID = "RAdaFqM0EC_LZnm_"
RESOURCE_SHAPE_ID = "RAdbh4gLuiLt6yAO"
NOW_MS = "1796742000000"


def build_attr_block(seed: str, name: str, typ: str) -> str:
    aid = vp_id(seed)
    return (
        f'\t\t{{{aid}:"{name}":Attribute {{\r\n'
        f"\t\t\tvisibility=66;\r\n"
        f'\t\t\ttype_string="{typ}";\r\n'
        f"\t\t\t_modelEditable=T;\r\n"
        f'\t\t\t_masterViewId="";\r\n'
        f'\t\t\tpmAuthor="ResourceAllocation";\r\n'
        f'\t\t\tpmCreateDateTime="{NOW_MS}";\r\n'
        f"\t\t\t_modelViews=NULL;\r\n"
        f'\t\t\tpmLastModified="{NOW_MS}";\r\n'
        f"\t\t}}}}"
    )


def build_op_block(seed: str, name: str) -> str:
    oid = vp_id(seed)
    return (
        f'\t\t{{{oid}:"{name}":Operation {{\r\n'
        f"\t\t\tvisibility=71;\r\n"
        f"\t\t\t_modelEditable=T;\r\n"
        f'\t\t\t_masterViewId="";\r\n'
        f'\t\t\treturnType_string="";\r\n'
        f'\t\t\tpmAuthor="ResourceAllocation";\r\n'
        f'\t\t\tpmCreateDateTime="{NOW_MS}";\r\n'
        f"\t\t\t_modelViews=NULL;\r\n"
        f'\t\t\tpmLastModified="{NOW_MS}";\r\n'
        f"\t\t}}}}"
    )


def build_class_model_def(
    mid: str,
    sid: str,
    did: str,
    name: str,
    attrs: list[tuple[str, str]],
    ops: list[str],
) -> str:
    mv_id = vp_id(f"cls01:mv:{name}")
    children = [build_attr_block(f"cls01:attr:{name}:{an}", an, at) for an, at in attrs]
    children.extend(build_op_block(f"cls01:op:{name}:{on}", on) for on in ops)
    child_str = ", \r\n".join(children)
    return (
        f'{mid}:"{name}":Class {{\r\n'
        f"\t_modelEditable=T;\r\n"
        f'\t_masterViewId="{sid}";\r\n'
        f'\tpmAuthor="ResourceAllocation";\r\n'
        f'\tpmCreateDateTime="{NOW_MS}";\r\n'
        f"\t_modelViews=(\r\n"
        f'\t\t{{{mv_id}:"View":ModelView {{\r\n'
        f"\t\t\tcontainer=<{did}>;\r\n"
        f'\t\t\tview="{sid}";\r\n'
        f"\t\t}}}}\r\n"
        f"\t);\r\n"
        f'\tdocumentation_plain="Thuộc hệ thống Resource Allocation Optimization";\r\n'
        f"\tChild=(\r\n"
        f"{child_str}\r\n"
        f"\t);\r\n"
        f'\tpmLastModified="{NOW_MS}";\r\n'
        f"}}"
    )


def build_class_shape_def(
    sid: str, mid: str, pkg_id: str, name: str, x: int, y: int, width: int, height: int
) -> str:
    return (
        f'{sid}:"{name}":Class {{\r\n'
        f"\tshowOperationType=1;\r\n"
        f"\tforeground=(\r\n\t\t0, \r\n\t\t0, \r\n\t\t0, \r\n\t\t255\r\n\t);\r\n"
        f"\tshowAttributeType=1;\r\n"
        f"\tdisplayAsRobustnessAnalysisIcon=T;\r\n"
        f"\tshowParameterNameInOperationSignature=T;\r\n"
        f"\tconnectToPoint=T;\r\n"
        f"\ty={y};\r\n"
        f"\tx={x};\r\n"
        f"\tmetaModelElement=<{pkg_id}:{mid}>;\r\n"
        f"\tlShCmMl=F;\r\n"
        f"\toverrideAppearanceWithStereotypeIcon=T;\r\n"
        f"\tmSwTpPts=T;\r\n"
        f"\tparentConnectorHeaderLength=40;\r\n"
        f"\tconnectionPointType=0;\r\n"
        f"\tparentConnectorLineLength=10;\r\n"
        f"\theight={height};\r\n"
        f"\twpMbs=F;\r\n"
        f"\tdisplayStereotypeIcon=F;\r\n"
        f"\t_fillColor=(\r\n"
        f"\t\t@gradientStyle=1;, \r\n"
        f"\t\t@transparency=0;, \r\n"
        f"\t\t@type=2;, \r\n"
        f"\t\t@color1=(\r\n\t\t\t122, \r\n\t\t\t207, \r\n\t\t\t245, \r\n\t\t\t255\r\n\t\t);, \r\n"
        f"\t\t@color2=(\r\n\t\t\t122, \r\n\t\t\t207, \r\n\t\t\t245, \r\n\t\t\t255\r\n\t\t);\r\n"
        f"\t);\r\n"
        f"\twidth={width};\r\n"
        f"\tshowOperationSignature=T;\r\n"
        f"\tkSwCsMbSt=F;\r\n"
        f"\tvisibilityStyle=1;\r\n"
        f"\tshowInitialAttributeValue=T;\r\n"
        f"\tbackground=(\r\n\t\t122, \r\n\t\t207, \r\n\t\t245, \r\n\t\t255\r\n\t);\r\n"
        f"\t_elementFont=(\r\n"
        f'\t\t@name="Dialog";, \r\n'
        f"\t\t@color=(\r\n\t\t\t0, \r\n\t\t\t0, \r\n\t\t\t0, \r\n\t\t\t255\r\n\t\t);, \r\n"
        f"\t\t@size=11;, \r\n"
        f"\t\t@style=0;\r\n"
        f"\t);\r\n"
        f"\t_captionUIModel=(\r\n"
        f"\t\t@x=0;, \r\n"
        f"\t\t@y=0;, \r\n"
        f"\t\t@width={width};, \r\n"
        f"\t\t@height=15;, \r\n"
        f"\t\t@side=12;, \r\n"
        f"\t\t@visible=T;, \r\n"
        f"\t\t@internalWidth=-2147483648;, \r\n"
        f"\t\t@internalHeight=-2147483648;\r\n"
        f"\t);\r\n"
        f"\tinterfaceBall=F;\r\n"
        f"\t_lineModel=(\r\n"
        f"\t\t@cap=0;, \r\n"
        f"\t\t@transparency=0;, \r\n"
        f"\t\t@weight=1.0;, \r\n"
        f"\t\t@color=(\r\n\t\t\t0, \r\n\t\t\t0, \r\n\t\t\t0, \r\n\t\t\t255\r\n\t\t);, \r\n"
        f"\t\t@hasStroke=T;\r\n"
        f"\t);\r\n"
        f"}}"
    )


def build_assoc_model_def(
    mid: str,
    sid: str,
    did: str,
    name: str,
    from_mid: str,
    to_mid: str,
    mult_from: str,
    mult_to: str,
) -> str:
    mv_id = vp_id(f"cls01:amv:{name}")
    fe_id = vp_id(f"cls01:afe:{name}")
    fq_id = vp_id(f"cls01:afq:{name}")
    te_id = vp_id(f"cls01:ate:{name}")
    tq_id = vp_id(f"cls01:atq:{name}")
    return (
        f'{mid}:"{name}":Association {{\r\n'
        f"\t_modelEditable=T;\r\n"
        f'\t_masterViewId="{sid}";\r\n'
        f'\tpmAuthor="ResourceAllocation";\r\n'
        f'\tpmCreateDateTime="{NOW_MS}";\r\n'
        f"\t_modelViews=(\r\n"
        f'\t\t{{{mv_id}:"View":ModelView {{\r\n'
        f"\t\t\tcontainer=<{did}>;\r\n"
        f'\t\t\tview="{sid}";\r\n'
        f"\t\t}}}}\r\n"
        f"\t);\r\n"
        f"\tfrom={{{fe_id}:\"\":AssociationEnd {{\r\n"
        f"\t\tvisibility=65;\r\n"
        f"\t\t_modelEditable=T;\r\n"
        f'\t\t_masterViewId="";\r\n'
        f'\t\tpmAuthor="ResourceAllocation";\r\n'
        f'\t\tpmCreateDateTime="{NOW_MS}";\r\n'
        f"\t\t_modelViews=NULL;\r\n"
        f"\t\tqualifier={{{fq_id}:\"\":Qualifier {{\r\n"
        f"\t\t\tdocumentation_plain=NULL;\r\n"
        f'\t\t\t_masterViewId="";\r\n'
        f'\t\t\tpmLastModified="{NOW_MS}";\r\n'
        f'\t\t\tpmAuthor="ResourceAllocation";\r\n'
        f'\t\t\tpmCreateDateTime="{NOW_MS}";\r\n'
        f"\t\t\t_modelViews=NULL;\r\n"
        f"\t\t\t_modelEditable=T;\r\n"
        f"\t\t}}}};\r\n"
        f'\t\tmultiplicity="{mult_from}";\r\n'
        f"\t\tEndModelElement=<{from_mid}>;\r\n"
        f"\t\tdocumentation_plain=NULL;\r\n"
        f'\t\tpmLastModified="{NOW_MS}";\r\n'
        f"\t\tDirection=0;\r\n"
        f"\t}}}};\r\n"
        f"\tto={{{te_id}:\"\":AssociationEnd {{\r\n"
        f"\t\tvisibility=65;\r\n"
        f"\t\t_modelEditable=T;\r\n"
        f'\t\t_masterViewId="";\r\n'
        f'\t\tpmAuthor="ResourceAllocation";\r\n'
        f'\t\tpmCreateDateTime="{NOW_MS}";\r\n'
        f"\t\t_modelViews=NULL;\r\n"
        f"\t\tqualifier={{{tq_id}:\"\":Qualifier {{\r\n"
        f"\t\t\tdocumentation_plain=NULL;\r\n"
        f'\t\t\t_masterViewId="";\r\n'
        f'\t\t\tpmLastModified="{NOW_MS}";\r\n'
        f'\t\t\tpmAuthor="ResourceAllocation";\r\n'
        f'\t\t\tpmCreateDateTime="{NOW_MS}";\r\n'
        f"\t\t\t_modelViews=NULL;\r\n"
        f"\t\t\t_modelEditable=T;\r\n"
        f"\t\t}}}};\r\n"
        f'\t\tmultiplicity="{mult_to}";\r\n'
        f"\t\tEndModelElement=<{to_mid}>;\r\n"
        f"\t\tdocumentation_plain=NULL;\r\n"
        f'\t\tpmLastModified="{NOW_MS}";\r\n'
        f"\t\tDirection=1;\r\n"
        f"\t}}}};\r\n"
        f"\tdocumentation_plain=NULL;\r\n"
        f'\tpmLastModified="{NOW_MS}";\r\n'
        f"}}"
    )


def build_assoc_shape_def(
    sid: str,
    mid: str,
    did: str,
    name: str,
    from_sid: str,
    to_sid: str,
    points_str: str,
    bx: int,
    by: int,
    bw: int,
    bh: int,
    cap_x: int,
    cap_y: int,
    cap_w: int,
) -> str:
    return (
        f'{sid}:"{name}":Association {{\r\n'
        f"\tforeground=(\r\n\t\t0, \r\n\t\t0, \r\n\t\t0, \r\n\t\t255\r\n\t);\r\n"
        f"\tconnectorStyle=0;\r\n"
        f"\tfromPinType=1;\r\n"
        f"\tmultiplicityBRectangle=(\r\n\t\t-35, \r\n\t\t-22, \r\n\t\t40, \r\n\t\t25\r\n\t);\r\n"
        f'\t_points="{points_str}";\r\n'
        f"\tshowUniqueMultiplicityConstraint=F;\r\n"
        f"\tshowStereotypes=T;\r\n"
        f"\thasMultiplicityAShape=T;\r\n"
        f"\ttoPinType=1;\r\n"
        f"\tshowToRoleName=F;\r\n"
        f"\tuseToShapeCenter=T;\r\n"
        f"\tshowFromRoleVisibility=T;\r\n"
        f"\thasMultiplicityBShape=T;\r\n"
        f"\t_fromShape=<{did}:{from_sid}>;\r\n"
        f"\tshowOrderedMultiplicityConstraint=F;\r\n"
        f"\tuseFromShapeCenter=T;\r\n"
        f"\ty={by};\r\n"
        f"\tx={bx};\r\n"
        f"\tmetaModelElement=<{ASSOC_ROOT_ID}:{ASSOC_PARENT_ID}:{mid}>;\r\n"
        f"\tshowToRoleVisibility=T;\r\n"
        f"\tshowToMultiplicity=T;\r\n"
        f"\tshowFromRoleName=F;\r\n"
        f"\t0SwDr=F;\r\n"
        f"\troleARectangle=(\r\n\t\t0, \r\n\t\t0, \r\n\t\t50, \r\n\t\t20\r\n\t);\r\n"
        f"\theight={bh};\r\n"
        f"\twidth={bw};\r\n"
        f"\tmultiplicityARectangle=(\r\n\t\t8, \r\n\t\t-22, \r\n\t\t40, \r\n\t\t25\r\n\t);\r\n"
        f"\tbackground=(\r\n\t\t255, \r\n\t\t255, \r\n\t\t255, \r\n\t\t255\r\n\t);\r\n"
        f"\t_elementFont=(\r\n"
        f'\t\t@name="Dialog";, \r\n'
        f"\t\t@color=(\r\n\t\t\t0, \r\n\t\t\t0, \r\n\t\t\t0, \r\n\t\t\t255\r\n\t\t);, \r\n"
        f"\t\t@size=11;, \r\n"
        f"\t\t@style=0;\r\n"
        f"\t);\r\n"
        f"\t_captionUIModel=(\r\n"
        f"\t\t@x={cap_x};, \r\n"
        f"\t\t@y={cap_y};, \r\n"
        f"\t\t@width={cap_w};, \r\n"
        f"\t\t@height=15;, \r\n"
        f"\t\t@side=1;, \r\n"
        f"\t\t@visible=T;, \r\n"
        f"\t\t@internalWidth=-2147483648;, \r\n"
        f"\t\t@internalHeight=-2147483648;\r\n"
        f"\t);\r\n"
        f"\t_toShape=<{did}:{to_sid}>;\r\n"
        f"\t_lineModel=(\r\n"
        f"\t\t@cap=0;, \r\n"
        f"\t\t@transparency=0;, \r\n"
        f"\t\t@weight=1.0;, \r\n"
        f"\t\t@color=(\r\n\t\t\t0, \r\n\t\t\t0, \r\n\t\t\t0, \r\n\t\t\t255\r\n\t\t);, \r\n"
        f"\t\t@hasStroke=T;\r\n"
        f"\t);\r\n"
        f"\tshowFromMultiplicity=T;\r\n"
        f"\troleBRectangle=(\r\n\t\t0, \r\n\t\t0, \r\n\t\t60, \r\n\t\t20\r\n\t);\r\n"
        f"\tshowMultiplicityConstraints=F;\r\n"
        f"}}"
    )


def append_child_refs(cur: sqlite3.Cursor, table: str, row_id: str, new_refs: list[str]) -> None:
    row = cur.execute(f"SELECT DEFINITION FROM {table} WHERE ID=?", (row_id,)).fetchone()
    if not row:
        raise ValueError(f"{table} row not found: {row_id}")
    txt = row[0].decode("utf-8")
    m = re.search(r"(?s)\bChild=\((.*?)\);", txt)
    existing = re.findall(r"<[^>]+>", m.group(1)) if m else []
    seen = set(existing)
    for r in new_refs:
        if r not in seen:
            existing.append(r)
            seen.add(r)
    new_block = "Child=(\r\n\t\t" + ", \r\n\t\t".join(existing) + "\r\n\t);"
    if m:
        txt = txt[: m.start()] + new_block + txt[m.end() :]
    else:
        txt = txt.rstrip("}") + "\t" + new_block + "\r\n}"
    cur.execute(f"UPDATE {table} SET DEFINITION=? WHERE ID=?", (txt.encode("utf-8"), row_id))


def update_cls01(cur: sqlite3.Cursor) -> None:
    drow = cur.execute(
        "SELECT ID, NAME FROM DIAGRAM WHERE NAME LIKE 'CLS-01%'"
    ).fetchone()
    if not drow:
        raise ValueError("CLS-01 diagram not found")
    did = drow[0]

    # 1. Fix CompanySetting attributes to match server/src/models/CompanySetting.js
    cs_row = cur.execute(
        "SELECT ID, DEFINITION FROM MODEL_ELEMENT WHERE ID=?",
        (COMPANY_SETTING_MODEL_ID,),
    ).fetchone()
    if cs_row:
        cs_def = build_class_model_def(
            COMPANY_SETTING_MODEL_ID,
            "RAMuDpI8LC_3YbJp",
            did,
            "CompanySetting",
            [
                ("companyName", "String"),
                ("createProjectPermission", "String"),
                ("createDepartmentPermission", "String"),
            ],
            ["getSingleton"],
        )
        cur.execute(
            "UPDATE MODEL_ELEMENT SET DEFINITION=?, LAST_MOD_AT=? WHERE ID=?",
            (cs_def.encode("utf-8"), int(NOW_MS), COMPANY_SETTING_MODEL_ID),
        )

    # 2. Define the 3 missing native Mongoose classes
    new_classes = [
        (
            "Attachment",
            1320,
            1070,
            300,
            215,
            [
                ("task", "ObjectId"),
                ("companyName", "String"),
                ("originalName", "String"),
                ("mimeType", "String"),
                ("size", "Number"),
                ("storageKey", "String"),
                ("uploadedBy", "ObjectId"),
            ],
            ["upload", "download"],
        ),
        (
            "WorkloadSnapshot",
            820,
            1340,
            300,
            245,
            [
                ("date", "Date"),
                ("resource", "ObjectId"),
                ("user", "ObjectId"),
                ("companyName", "String"),
                ("workload", "Number"),
                ("unscheduled", "Number"),
                ("capacity", "Number"),
                ("utilization", "Number"),
                ("openTasks", "Number"),
            ],
            ["captureDaily"],
        ),
        (
            "JobRun",
            20,
            20,
            300,
            200,
            [
                ("name", "String"),
                ("status", "String"),
                ("startedAt", "Date"),
                ("finishedAt", "Date"),
                ("result", "Mixed"),
                ("error", "String"),
            ],
            ["recordRun"],
        ),
    ]

    cls_ids: dict[str, tuple[str, str]] = {}
    new_diag_refs: list[str] = []
    new_pkg_refs: list[str] = []

    for cname, x, y, w, h, attrs, ops in new_classes:
        mid = vp_id(f"cls01:model:{cname}")
        sid = vp_id(f"cls01:shape:{cname}")
        cls_ids[cname] = (mid, sid)

        cur.execute("DELETE FROM DIAGRAM_ELEMENT WHERE ID=?", (sid,))
        cur.execute("DELETE FROM MODEL_ELEMENT WHERE ID=?", (mid,))

        mdef = build_class_model_def(mid, sid, did, cname, attrs, ops)
        sdef = build_class_shape_def(sid, mid, PKG_PARENT_ID, cname, x, y, w, h)

        cur.execute(
            """INSERT INTO MODEL_ELEMENT
               (ID, USER_ID, MODEL_TYPE, PARENT_ID, NAME, MIRROR_SOURCE, AUTHOR, CREATE_AT, LAST_MOD_AT, DEFINITION)
               VALUES (?, NULL, 'Class', ?, ?, NULL, 'ResourceAllocation', 1340346240, ?, ?)""",
            (mid, PKG_PARENT_ID, cname, int(NOW_MS), mdef.encode("utf-8")),
        )
        cur.execute(
            """INSERT INTO DIAGRAM_ELEMENT
               (ID, SHAPE_TYPE, DIAGRAM_ID, MODEL_ELEMENT_ID, COMPOSITE_MODEL_ELEMENT_ADDRESS, REF_MODEL_ELEMENT_ADDRESS, PARENT_ID, DEFINITION)
               VALUES (?, 'Class', ?, ?, NULL, NULL, NULL, ?)""",
            (sid, did, mid, sdef.encode("utf-8")),
        )
        new_diag_refs.append(f"<{did}:{sid}>")
        new_pkg_refs.append(f"<{PKG_PARENT_ID}:{mid}>")

    # 3. Add 2 clean UML associations:
    #    - Task (970,570,300,190) -> Attachment (1320,1070,300,215):
    #      from Task right-bottom (301, 145) -> bend (500, 145) [abs 1470,715] -> Attachment top center (150, -1) [abs 1470,1069]
    #    - Resource (370,1220,300,190) -> WorkloadSnapshot (820,1340,300,245):
    #      straight horizontal from Resource right edge (301, 155) [abs 671,1375] -> WorkloadSnapshot left edge (-1, 35) [abs 819,1375]
    att_mid, att_sid = cls_ids["Attachment"]
    ws_mid, ws_sid = cls_ids["WorkloadSnapshot"]

    assocs = [
        (
            "attachments",
            TASK_MODEL_ID,
            TASK_SHAPE_ID,
            att_mid,
            att_sid,
            "1",
            "0..*",
            "301,145;500,145;150,-1;",
            250,
            95,
            300,
            455,
            205,
            290,
            80,
        ),
        (
            "snapshots",
            RESOURCE_MODEL_ID,
            RESOURCE_SHAPE_ID,
            ws_mid,
            ws_sid,
            "1",
            "0..*",
            "301,155;-1,35;",
            250,
            105,
            250,
            100,
            85,
            28,
            72,
        ),
    ]

    new_assoc_refs: list[str] = []
    for (
        aname,
        f_mid,
        f_sid,
        t_mid,
        t_sid,
        mf,
        mt,
        pts,
        bx,
        by,
        bw,
        bh,
        cx,
        cy,
        cw,
    ) in assocs:
        amid = vp_id(f"cls01:assoc_m:{aname}")
        asid = vp_id(f"cls01:assoc_s:{aname}")
        cur.execute("DELETE FROM DIAGRAM_ELEMENT WHERE ID=?", (asid,))
        cur.execute("DELETE FROM MODEL_ELEMENT WHERE ID=?", (amid,))

        amdef = build_assoc_model_def(amid, asid, did, aname, f_mid, t_mid, mf, mt)
        asdef = build_assoc_shape_def(
            asid, amid, did, aname, f_sid, t_sid, pts, bx, by, bw, bh, cx, cy, cw
        )

        cur.execute(
            """INSERT INTO MODEL_ELEMENT
               (ID, USER_ID, MODEL_TYPE, PARENT_ID, NAME, MIRROR_SOURCE, AUTHOR, CREATE_AT, LAST_MOD_AT, DEFINITION)
               VALUES (?, NULL, 'Association', ?, ?, NULL, 'ResourceAllocation', 1340346240, ?, ?)""",
            (amid, ASSOC_PARENT_ID, aname, int(NOW_MS), amdef.encode("utf-8")),
        )
        cur.execute(
            """INSERT INTO DIAGRAM_ELEMENT
               (ID, SHAPE_TYPE, DIAGRAM_ID, MODEL_ELEMENT_ID, COMPOSITE_MODEL_ELEMENT_ADDRESS, REF_MODEL_ELEMENT_ADDRESS, PARENT_ID, DEFINITION)
               VALUES (?, 'Association', ?, ?, NULL, NULL, NULL, ?)""",
            (asid, did, amid, asdef.encode("utf-8")),
        )
        new_diag_refs.append(f"<{did}:{asid}>")
        new_assoc_refs.append(f"<{ASSOC_ROOT_ID}:{ASSOC_PARENT_ID}:{amid}>")

    append_child_refs(cur, "DIAGRAM", did, new_diag_refs)
    append_child_refs(cur, "MODEL_ELEMENT", PKG_PARENT_ID, new_pkg_refs)
    append_child_refs(cur, "MODEL_ELEMENT", ASSOC_PARENT_ID, new_assoc_refs)


def update_vpp(vpp_path: Path) -> None:
    conn = sqlite3.connect(vpp_path)
    cur = conn.cursor()
    stereo_ids = ensure_stereotypes(cur)

    # 1. Update SEQ-07
    upgrade_sequence_diagram(cur, "SEQ-07", SEQUENCE_SPECS["SEQ-07"], stereo_ids)

    # 2. Update ACT-06
    upgrade_activity_diagram(cur, "ACT-06", ACTIVITY_SPECS["ACT-06"])

    # 3. Refresh Frame Child list for CombinedFragments
    frame_id = "81N2lSCGAqAKZh1v"
    cf_ids = [
        r[0]
        for r in cur.execute(
            "SELECT ID FROM MODEL_ELEMENT WHERE MODEL_TYPE='CombinedFragment' AND PARENT_ID=?",
            (frame_id,),
        ).fetchall()
    ]
    frow = cur.execute("SELECT DEFINITION FROM MODEL_ELEMENT WHERE ID=?", (frame_id,)).fetchone()
    if frow and cf_ids:
        ftext = frow[0].decode("utf-8")
        f_refs = [f"<{frame_id}:{cid}>" for cid in cf_ids]
        ftext = re.sub(
            r"Child=\(\s*(?:<[^>]+>\s*,?\s*)*\);",
            "Child=(\r\n\t\t" + ", \r\n\t\t".join(f_refs) + "\r\n\t);",
            ftext,
        )
        cur.execute("UPDATE MODEL_ELEMENT SET DEFINITION=? WHERE ID=?", (ftext.encode("utf-8"), frame_id))

    # 4. Update CLS-01
    update_cls01(cur)

    conn.commit()
    integrity = conn.execute("PRAGMA integrity_check").fetchone()[0]
    total_shapes = conn.execute("SELECT COUNT(*) FROM DIAGRAM_ELEMENT").fetchone()[0]
    cls01_classes = conn.execute(
        "SELECT COUNT(*) FROM DIAGRAM_ELEMENT WHERE DIAGRAM_ID=? AND SHAPE_TYPE='Class'",
        (CLS01_DIAGRAM_ID,),
    ).fetchone()[0]
    conn.close()
    print(
        f"Updated {vpp_path.name}: integrity={integrity}, "
        f"total_native_shapes={total_shapes}, CLS-01_classes={cls01_classes}"
    )


if __name__ == "__main__":
    targets = (
        [Path(arg) for arg in sys.argv[1:]]
        if len(sys.argv) > 1
        else [Path(r"D:\ResourceAllocation\docs\ResourceAllocation_UML_MotKhung.vpp")]
    )
    for t in targets:
        update_vpp(t)
