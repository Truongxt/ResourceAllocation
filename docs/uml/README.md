# Bộ mã sơ đồ UML (draw.io / SVG / PNG)

Mỗi loại sơ đồ có một thư mục riêng. Mã đặc tả và các tệp sinh ra (`.drawio`, `.svg`, `.png`) nằm cùng thư mục.

| Thư mục | Nội dung | Mã nguồn | Dựng lại |
|---|---|---|---|
| `usecase/` | Use case tổng thể, một sơ đồ 155 × 221 mm in trọn trang A4 (Hình 3.1 của báo cáo TheoMau) | `gen-usecase.js` | `node gen-usecase.js` |
| `usecase/chung-minh-usecase.md` | Bảng minh chứng: 75 use case ↔ 154 endpoint ↔ giao diện, kèm tệp:dòng thật | `chung-minh.js` | `node chung-minh.js` (trong `usecase/`; thoát mã 1 nếu có mục không tìm thấy trong mã) |
| `usecase/chay-thu-usecase.md` | Kết quả chạy thử ngày 20/12/2026 trên server thật (214 phép thử, đạt hết). Đánh số theo bản 76 use case: UC-73 cũ (tính lại tải, chỉ có API) đã bỏ khỏi sơ đồ, UC-76 cũ nay là UC-73 | `chay-thu-usecase.mjs` | `node chay-thu-usecase-runner.mjs` (trong `usecase/`; cần MongoDB và đã cài node_modules của server) |
| `usecase/chay-thu-luong/ket-qua.md` | Kết quả chạy thử 14 luồng chi tiết UC-TH01–14 trên server thật (331 phép thử, đạt hết sau khi sửa lỗi 500 ở nhập Excel, kèm các chỗ đặc tả lệch thực tế) | `usecase/chay-thu-luong/*.mjs` | `node usecase/chay-thu-luong/runner.mjs usecase/chay-thu-luong/main.mjs` (cần MongoDB và đã cài node_modules của server) |
| `activity/` | ACT01–ACT10 (Hình 3-4, 3-6, 3-8, 3-10, 3-11, 3-13, 3-15, 3-17, 3-19, 3-21) | `specs.js` | `node ../engine/build.js act` |
| `sequence/` | SEQ01–SEQ10 (SEQ01→Hình 3-5, SEQ02→3-9, SEQ03→3-18, SEQ04→3-12, SEQ05→3-14, SEQ06→3-7, SEQ07→3-20, SEQ08→3-16, SEQ09→3-22, SEQ10→3-23) | `specs.js` | `node ../engine/build.js seq` |
| `architecture/` | Kiến trúc tổng thể (Hình 3-1) | `arch.js` | `node arch.js` |
| `class/` | Sơ đồ lớp `cls00`–`cls05` (đủ ba ngăn: tên, thuộc tính, phương thức) | `cls00.js`…`cls05.js`, `lib.js` | `node build.js` |
| `erd/` | ERD MongoDB (tổng thể, đầy đủ, mức collection) | `erd.js`, `mdb.js`, `mdb_full.js` | `node build.js`, `node build-full.js`, `node build-mdb.js` |
| `drawio/` | Mỗi loại một tệp draw.io nhiều trang (`usecase`, `activity`, `sequence`, `architecture`, `class`, `erd`), mỗi sơ đồ là một trang | `gom-drawio.js` | `node gom-drawio.js` (chạy sau khi dựng các sơ đồ rời) |
| `engine/` | Bộ vẽ dùng chung cho activity, sequence và architecture | `lib.js`, `build.js`, `render.sh` | — |

Mở tệp trong `drawio/` bằng draw.io (File > Open from > Device); các trang hiện ở thanh dưới cùng. Đã kiểm tra trên draw.io web (embed.diagrams.net): 6 tệp, 31 trang đều mở và vẽ được.

Chạy các lệnh trên từ trong thư mục tương ứng (`cd docs/uml/<thư mục>`); không cần cài thêm gói nào.

## Ảnh PNG

- Activity, sequence, architecture: `sh engine/render.sh <activity|sequence|architecture> <tên-sơ-đồ> 2` (chụp từ SVG bằng Edge headless, tham số cuối là hệ số phóng, 2 là nét gấp đôi).
- Class, erd: `sh render.sh <tên> <hệ số>` chạy ngay trong thư mục của loại đó.

## Quy ước

- Activity: hai làn bơi Người dùng – Hệ thống, một điểm kết thúc duy nhất, nhánh lỗi dẫn về điểm kết thúc qua mép phải.
- Sequence: mẫu Visual Paradigm (Actor, `X_GUI` boundary, `X_BUS` control, `X_DAO`, thực thể); số thứ tự 1, 1.1, 1.1.1 do bộ vẽ tự sinh; không vẽ actor ở cuối.
- Thêm sơ đồ mới: thêm một khối `D['tên'] = {...}` vào `specs.js` của loại đó rồi chạy lệnh dựng.
- `erd/` dùng chung bộ vẽ của `class/` (`require('../class/lib')`), nên đổi `class/lib.js` sẽ ảnh hưởng cả hai.

## Lưu ý

`erd/erd-mongodb.svg` và `.drawio` đang commit khác với đầu ra của `node build-mdb.js` (kể cả với mã trước khi gom thư mục); bản đang commit được giữ nguyên vì là bản dùng trong báo cáo. Nếu dựng lại bằng `build-mdb.js`, hãy so lại hình trước khi thay vào báo cáo.
