// Nhập công việc từ Excel: tệp hỏng hoặc rỗng là lỗi do dữ liệu người dùng gửi lên.
//
// Trước đây `parseTaskExcelBuffer` ném `Error` thường nên tệp rỗng, chỉ có dòng tiêu đề hoặc
// không phải Excel đều ra HTTP 500 (nhánh lỗi máy chủ). Bộ này khóa: các trường hợp đó trả 400
// kèm thông báo, không tạo việc nào; tệp hợp lệ vẫn xem trước và nhập được.
import { createRequire } from 'module';
import { API, call, login, ok, section, summary } from './helpers.mjs';

const XLSX = createRequire(import.meta.url)('xlsx');
const pm = await login('pm@rao.com');
const stamp = Date.now();

const book = (rows) => {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Tasks');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
};
const send = async (path, bytes, projectId) => {
  const form = new FormData();
  if (bytes) form.append('file', new Blob([bytes]), 'cong-viec.xlsx');
  if (projectId) form.append('projectId', projectId);
  const res = await fetch(`${API}/tasks/excel/${path}`, { method: 'POST', headers: { Authorization: `Bearer ${pm}` }, body: form });
  return { status: res.status, ...(await res.json().catch(() => ({}))) };
};

section('Chuẩn bị');
const created = await call('POST', '/projects', { token: pm, body: { name: `Excel ${stamp}`, code: `X${String(stamp).slice(-9)}`, startDate: '2026-01-01', endDate: '2027-01-01' } });
const projectId = created.data?.project?._id;
ok(created.status === 201 && projectId, 'Tạo dự án nhận việc', `status=${created.status}`);

const HEAD = ['Tên công việc', 'Người thực hiện (email)', 'Người theo dõi', 'Ưu tiên', 'Bắt đầu', 'Kết thúc', 'Giờ ước tính', 'Mô tả'];
const bad = {
  'chỉ có dòng tiêu đề': book([HEAD]),
  'không phải Excel': Buffer.from('không phải excel'),
  'rỗng 0 byte': Buffer.alloc(0),
};

section('Tệp hỏng hoặc rỗng → 400, không phải 500');
for (const [label, bytes] of Object.entries(bad)) {
  for (const path of ['preview', 'import']) {
    const r = await send(path, bytes, projectId);
    ok(r.status === 400, `${path}: tệp ${label} → 400`, `status=${r.status} ${r.message || ''}`);
    ok(/Excel/.test(r.message || ''), `${path}: tệp ${label} có thông báo rõ ràng`, r.message);
  }
}
const noFile = await send('preview', null, projectId);
ok(noFile.status === 400, 'Thiếu tệp → 400', `status=${noFile.status}`);

section('Tệp hợp lệ vẫn dùng được');
const good = book([HEAD, ['Việc nhập thử', '', '', 'low', '2026-03-02', '2026-03-03', 4, '']]);
const pre = await send('preview', good, projectId);
ok(pre.status === 200 && pre.data?.count === 1, 'Xem trước tệp hợp lệ → 200, 1 dòng', `status=${pre.status}`);
const imp = await send('import', good, projectId);
ok(imp.status === 200 && imp.data?.totalImported === 1, 'Nhập tệp hợp lệ → 200, 1 việc', `status=${imp.status} ${imp.message || ''}`);

process.exit(summary() ? 1 : 0);
