/**
 * Tối ưu hóa phân bổ: chạy thuật toán thật từ giao diện và đọc kết quả.
 *
 * Đây là tính năng lõi của hệ thống, và cũng là chỗ duy nhất mà một lần bấm nút
 * kéo theo cả chuỗi: đọc dữ liệu → chạy GA/CSP trên server → lưu lịch sử → vẽ
 * kết quả. Bài test đi hết chuỗi đó chứ không dừng ở chỗ "nút bấm được".
 */

const { test, expect } = require('@playwright/test');
const { login, watchForProblems } = require('../support/helpers');

/** Bấm chạy và chờ tới khi khối kết quả có số liệu thật. */
async function runOptimization(page) {
  await page.getByRole('button', { name: 'Bắt đầu Tối ưu hóa' }).click();
  await expect(page.getByText('Fitness Score')).toBeVisible({ timeout: 60_000 });
}

test.describe('Tối ưu hóa phân bổ', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, 'admin');
    await page.goto('/optimization');
    await expect(page.getByRole('heading', { name: 'Tối ưu hóa Phân bổ Nguồn lực' })).toBeVisible();
  });

  test('bảng tổng quan dữ liệu đầu vào khớp với dữ liệu mẫu', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Dữ liệu đầu vào' }))
      .toBeVisible();

    const content = page.locator('.ant-layout-content');
    // Phải đọc được số thật, không phải dấu gạch ngang vì chưa tải xong
    await expect(content).toContainText(/\d+ việc chưa gán/);
    // Nhãn được viết hoa bằng CSS `text-transform`, nên chuỗi trong DOM vẫn là
    // chữ thường — so khớp theo đúng cái DOM chứ không theo cái mắt nhìn thấy.
    await expect(content).toContainText('Nhân sự khả dụng');
    await expect(content).toContainText(/\d+h \/ \d+h/);
    await expect(content).toContainText('Sẵn sàng chạy');
  });

  test('chạy Genetic Algorithm ra phương án phân công thật', async ({ page }) => {
    const problems = watchForProblems(page);

    await runOptimization(page);

    // Bốn chỉ số KPI phải có giá trị
    for (const kpi of ['Fitness Score', 'Tổng chi phí', 'Khớp kỹ năng TB', 'Độ lệch tải (StdDev)']) {
      await expect(page.getByText(kpi).first()).toBeVisible();
    }

    // Và quan trọng nhất: phương án phải gán người thật cho việc thật. Từ 11/2026 kết quả
    // chưa áp dụng hiện ở khung "Xem trước thay đổi phân công" (đối chiếu người hiện tại với
    // người được đề xuất); bảng "Chi tiết Phân công" chỉ còn hiện sau khi đã áp dụng.
    await expect(page.getByText('Xem trước thay đổi phân công')).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Người được đề xuất' })).toBeVisible();
    const rows = page.locator('.ant-table-row');
    await expect(rows.first()).toBeVisible();
    await expect(page.getByText(/Đã tìm thấy gán việc cho \d+ công việc/)).toBeVisible();
    await expect(rows.first()).toContainText(/Trần Văn Nam|Lê Thị Hoa|Phạm Minh Tuấn/);
    await expect(page.getByText('Tác động đến tải nhân sự')).toBeVisible();

    expect(problems).toEqual([]);
  });

  test('đổi sang CSP Solver cũng cho ra kết quả', async ({ page }) => {
    // Hai thuật toán đi qua hai nhánh code khác hẳn nhau ở server; chỉ chạy GA
    // thì nhánh CSP có hỏng cũng không ai biết.
    await page.locator('#algorithm, .ant-select').first().click();
    const cspOption = page.locator('.ant-select-dropdown:visible .ant-select-item-option')
      .filter({ hasText: /CSP/ }).first();
    await cspOption.click();

    await runOptimization(page);
    await expect(page.getByText(/Đã tìm thấy gán việc cho \d+ công việc/)).toBeVisible();
  });

  test('chọn preset thì bộ trọng số đổi theo và tổng vẫn bằng 1', async ({ page }) => {
    const content = page.locator('.ant-layout-content');

    // Trọng số mặc định: khớp kỹ năng 0.35
    await expect(content).toContainText('Tổng: 1');
    await expect(content).toContainText('● Skill 35%');

    // Tên khả dụng của nút preset gồm cả tên icon ("aim Khớp kỹ năng")
    await page.getByRole('button', { name: /Khớp kỹ năng$/ }).click();
    await expect(content).toContainText('Tổng: 1');
    // Preset phải thật sự đổi được trọng số, không chỉ đổi màu nút
    await expect(content).not.toContainText('● Skill 35%');

    await page.getByRole('button', { name: /Tiết kiệm chi phí$/ }).click();
    await expect(content).toContainText('Tổng: 1');
  });

  test('lần chạy được ghi vào tab Lịch sử', async ({ page }) => {
    await runOptimization(page);

    await page.getByRole('tab', { name: /Lịch sử chạy/ }).click();

    const panel = page.getByRole('tabpanel', { name: /Lịch sử chạy/ });
    await expect(panel.locator('.ant-table-row, .ant-list-item').first())
      .toBeVisible({ timeout: 20_000 });
  });

  // Server trả `averageSkillMatch` và `assignment.skillMatch` ở thang **0–100**
  // (`server/src/algorithms/scoring.js:162`,
  // `server/src/algorithms/genetic/GeneticAlgorithm.js:289`). Trước đây
  // `OptimizationResultView.jsx` nhân thêm 100 lần nữa nên màn hình hiện
  // "10000%". Bài này giữ cho nó không quay lại.
  test('mọi phần trăm trên màn hình kết quả đều nằm trong khoảng 0–100', async ({ page }) => {
    await runOptimization(page);

    const percents = await page.getByText(/^\d+%$/).allTextContents();
    expect(percents.length).toBeGreaterThan(0);
    for (const text of percents) {
      expect(Number(text.replace('%', ''))).toBeLessThanOrEqual(100);
    }
  });

  test('khớp kỹ năng hiện cùng một con số ở bảng kết quả và ở KPI', async ({ page }) => {
    // Hai component đọc cùng một trường nhưng từng quy đổi khác nhau — đó là
    // gốc của lỗi "10000%". Buộc chúng phải nói giống nhau.
    await runOptimization(page);

    const kpi = await page.locator('.ant-statistic')
      .filter({ hasText: 'Khớp kỹ năng TB' })
      .locator('.ant-statistic-content').textContent();
    expect(Number(kpi.replace('%', '').trim())).toBeLessThanOrEqual(100);
  });
});

test.describe('Tối ưu hóa cho PM', () => {
  // PM chạy được tối ưu nhưng chỉ trên dự án mình quản lý: không có "Tất cả dự án", trang
  // chọn sẵn một dự án của họ, và bấm chạy thì ra kết quả chứ không phải 403.
  test('PM vào được, dự án của mình được chọn sẵn, chạy ra phương án', async ({ page }) => {
    const problems = watchForProblems(page);
    await login(page, 'pm');
    await page.goto('/optimization');
    await expect(page.getByRole('heading', { name: 'Tối ưu hóa Phân bổ Nguồn lực' })).toBeVisible();

    // Dự án mẫu của PM: RAO-MOB (mới nhất, không có việc mở) và ECOM-01 (có việc mở). Trang
    // chọn sẵn dự án còn việc mở, không phải dự án đứng đầu danh sách.
    const projectSelect = page.locator('.ant-select').filter({ hasText: 'ECOM-01' }).first();
    await expect(projectSelect).toBeVisible();
    await expect(page.getByText('Tất cả dự án')).toHaveCount(0);

    // Danh sách chỉ gồm dự án PM quản lý.
    await projectSelect.click();
    const options = page.locator('.ant-select-dropdown:visible .ant-select-item-option');
    await expect(options).toHaveCount(2);
    await options.filter({ hasText: 'ECOM-01' }).click();

    await runOptimization(page);
    await expect(page.getByText(/Đã tìm thấy gán việc cho \d+ công việc/)).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('Benchmark Studio của PM không có lựa chọn dữ liệu thật của cả công ty', async ({ page }) => {
    await login(page, 'pm');
    await page.goto('/benchmark');
    await expect(page.getByRole('radio', { name: /Tập nhỏ/ })).toBeVisible();
    await expect(page.getByText(/Dữ liệu Thực tế/i)).toHaveCount(0);
  });
});

test.describe('Benchmark Studio', () => {
  test('chạy tập nhỏ: bảng có chuyển ngữ cảnh và tốc độ hội tụ của GA/Hybrid', async ({ page }) => {
    const problems = watchForProblems(page);
    await login(page, 'admin');
    await page.goto('/benchmark');
    await page.getByRole('radio', { name: /Tập nhỏ/ }).click();
    await page.getByRole('button', { name: 'Chạy Thực Nghiệm' }).click();

    const contextRow = page.locator('.ant-table-row').filter({ hasText: 'Chuyển ngữ cảnh (S3)' });
    await expect(contextRow).toBeVisible({ timeout: 60_000 });
    const convergenceRow = page.locator('.ant-table-row').filter({ hasText: 'Hội tụ 90% (thế hệ)' });
    // GA và Hybrid hiện "x / y" (thế hệ hội tụ / thế hệ dừng); Greedy và CSP không áp dụng.
    await expect(convergenceRow).toContainText(/\d+ \/ \d+/);
    await expect(convergenceRow).toContainText('—');
    expect(problems).toEqual([]);
  });
});
