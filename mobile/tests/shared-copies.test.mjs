// Các file logic mobile chép nguyên từ web (quyền dùng chung: projectAccess, taskPermissions).
// Chạy: cd mobile && npm test
//
// Logic của chúng đã có bộ test riêng bên client (`client/tests/*.test.mjs`). Ở đây chỉ khóa
// hai bản không lệch nhau: lệch thì điện thoại bày nút mà bấm vào nhận 403, hoặc giấu nút
// người dùng có quyền bấm. Sửa bên nào thì chép sang bên kia.
//
// Nhãn vai trò trong `taskPermissions.js` được bỏ qua khi so: web dịch hai thứ tiếng, còn
// điện thoại chỉ có tiếng Việt. Mọi dòng khác, tức là luật quyền, vẫn phải giống hệt.
//
// `gantt.js` được kiểm riêng trong `gantt.test.mjs`.

import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const normalize = (s) => s.replace(/\r\n/g, '\n');
const read = (...parts) => normalize(readFileSync(path.join(dir, ...parts), 'utf8'))
  .replace("import { t as translate } from 'i18next';\n", '')
  .replace(/roleLabel( = |: )(?:translate\('[^']+'\)|'[^']*')/g, 'roleLabel$1<nhãn>');

// Web dịch nhãn vai trò qua i18next (`roleLabel`), còn mobile chưa có i18n và giữ nhãn tiếng Việt
// (mobile không hiển thị `roleLabel`). Với taskPermissions.js chỉ bỏ qua đúng các dòng nhãn đó và dòng
// import i18next; mọi dòng luật quyền vẫn phải giống hệt.
const LABEL_ONLY = new Set(['taskPermissions.js']);
const withoutLabels = (text) => text
  .split('\n')
  .filter((line) => !/roleLabel|from 'i18next'/.test(line))
  .join('\n');

const COPIES = ['optimizeScope.js', 'attachmentRules.js', 'customFields.js', 'projectAccess.js', 'taskPermissions.js'];

let failed = 0;
console.log('\nBản chép từ web giống hệt bản gốc');
for (const name of COPIES) {
  const pick = LABEL_ONLY.has(name) ? withoutLabels : (text) => text;
  const same = pick(read('..', 'src', 'utils', name)) === pick(read('..', '..', 'client', 'src', 'utils', name));
  if (!same) failed += 1;
  console.log(`  ${same ? '✓' : '✗'} mobile/src/utils/${name} = client/src/utils/${name}${LABEL_ONLY.has(name) ? ' (trừ nhãn vai trò)' : ''}`);
}
console.log(`\n  ${COPIES.length - failed} đạt, ${failed} hỏng`);
process.exit(failed ? 1 : 0);
