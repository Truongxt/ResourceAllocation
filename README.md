# 🚀 Resource Allocation Optimization

> Hệ thống quản lý luồng công việc đa dự án và tự động tối ưu hóa phân bổ nhân sự

## Giới thiệu

Web App hỗ trợ quản lý phân công công việc cho các dự án chạy song song, tích hợp thuật toán tối ưu hóa (CSP / Genetic Algorithm) để tự động cân bằng khối lượng công việc và đề xuất nhân sự phù hợp.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 5 |
| Mobile | Expo 57 + React Native 0.86 + React 19 (client thứ hai, cùng API) |
| UI Library | Ant Design 6 + @ant-design/icons |
| Backend | Node.js + Express 4 |
| Database | MongoDB 6 (docker-compose) / 7 (thử nghiệm) + Mongoose 8 |
| Realtime | Socket.IO 4 (server + client) |
| Algorithm | Genetic Algorithm, CSP Solver |
| Auth | JWT + bcryptjs |
| Testing | node thuần + vitest (client) · runner riêng (server) · Playwright (giao diện) |

## Cài đặt

```bash
# Clone repository
git clone <repo-url>
cd resource-allocation-optimization

# Cài đặt tất cả dependencies
npm run install:all

# Copy file env
cp .env.example .env
# Chỉnh sửa .env theo môi trường của bạn — BẮT BUỘC đặt JWT_SECRET

# Tạo dữ liệu mẫu (cần MongoDB đang chạy)
npm run seed --prefix server

# Chạy development
npm run dev
```

Muốn chạy kiểm thử giao diện thì cần tải trình duyệt cho Playwright một lần:

```bash
npm run test:e2e:install
```

Yêu cầu: **Node.js ≥ 20** và **MongoDB** đang chạy ở `localhost:27017`.

> Cấu hình an toàn **mặc định là chặt**; chỉ nới khi `NODE_ENV` ghi rõ `development` hoặc `test`.
> Với `NODE_ENV=development`, bỏ trống `JWT_SECRET` thì hệ thống vẫn chạy (ghi cảnh báo và dùng khóa tạm).
> Mọi giá trị khác — `production`, bỏ trống, gõ sai — thì thiếu `JWT_SECRET` server **từ chối khởi động**,
> cookie refresh bật `secure` (cần HTTPS; chạy HTTP nội bộ thì đặt `COOKIE_SECURE=false`), và giới hạn
> đăng nhập sai là 10 lần / 15 phút.

### Tài khoản mẫu sau khi seed

| Email | Mật khẩu | Role |
|-------|----------|------|
| `admin@rao.com` | `password123` | admin |
| `pm@rao.com` | `password123` | project_manager |
| `nam.tran@rao.com` | `password123` | member |

## Scripts

| Command | Vị trí | Mô tả |
|---------|--------|-------|
| `npm run install:all` | gốc | Cài dependencies cho cả 3 package |
| `npm run dev` | gốc | Chạy cả client và server |
| `npm run dev:client` | gốc | Chỉ chạy client (port 5173) |
| `npm run dev:server` | gốc | Chỉ chạy server (port 5000) |
| `npm run build` | gốc | Build client cho production |
| `npm start` | `server/` | Chạy server không auto-reload |
| `npm run seed` | `server/` | Tạo dữ liệu mẫu (xóa sạch cả 15 collection, rồi đồng bộ workload). Từ chối chạy khi `NODE_ENV=production` hoặc database không nằm trên máy này; thêm `-- --force` để ép |
| `npm run cleanup` | `server/` | Liệt kê dữ liệu mồ côi trong DB đang chạy; thêm `-- --apply` để xóa thật |
| `npm run migrate:skill-level` | `server/` | Hạ `requiredSkills.level` cũ từ 5 về 4; thêm `-- --apply` để sửa thật |
| `npm run migrate:dependencies` | `server/` | Chuyển `dependencies` cũ sang dạng `{ task, type }`; thêm `-- --apply` để sửa thật |
| `npm run migrate:guest-company` | `server/` | Đưa tài khoản khách tạo trước khi có `guestCompany` về đúng công ty (suy từ dự án họ thuộc); thêm `-- --apply` để sửa thật |
| `npm test` | `server/` | Kiểm thử API + Socket.IO trên DB + cổng riêng ([chi tiết](./server/tests/README.md)) |
| `npm test` | `client/` | Logic thuần bằng node + kiểm thử render component bằng vitest ([chi tiết](./client/tests/README.md)) |
| `npm test` | `mobile/` | Logic thuần (quyền, Gantt) và test giao diện jest-expo — cần `npm install` trong `mobile/` |
| `npm start` | `mobile/` | Chạy app Expo (cần `npm install` trong `mobile/` trước) |
| `npm run test:e2e` | gốc | Kiểm thử giao diện bằng Chromium thật, tự khởi động client + server ([chi tiết](./e2e/README.md)) |
| `npm run test:e2e:install` | gốc | Tải trình duyệt cho Playwright — chạy một lần trước lần test đầu tiên |
| `npm run test:e2e:ui` | gốc | Chế độ gỡ lỗi tương tác của Playwright |
| `npm run test:e2e:report` | gốc | Mở báo cáo HTML của lần chạy e2e gần nhất |
| `npm run preview` | `client/` | Xem thử bản build production |

## Lưu ý triển khai bản vá bảo mật

- Đăng ký công khai bắt buộc có `companyName` và chỉ tạo **công ty mới**. Công ty đã có
  (kể cả dữ liệu cũ chưa có cấu hình) trả 409; nhân sự trong công ty do Admin tạo qua
  `POST /api/auth/users`. Không gửi `role` khi đăng ký. Web và mobile đều dùng hợp đồng này.
- `CompanySetting.companyName` với chỉ mục unique được dùng giữ tên nguyên tử khi đăng ký;
  không cần đổi schema hoặc chuyển dữ liệu công ty cũ. Nếu khởi tạo chỉ mục thất bại,
  đăng ký không được tiếp tục.
- Access token mới có `purpose: 'access'`. Token cũ thiếu trường này bị từ chối ở REST
  và Socket.IO; client dùng refresh token hiện có để lấy token mới, hoặc đăng nhập lại.
  Triển khai các thay đổi server cùng nhau.
- Bản vá không tự thu hồi các tài khoản/phiên được tạo trước đó. Nếu ứng dụng từng mở
  đăng ký công khai, hãy rà soát Owner/Admin và thu hồi tài khoản/phiên đáng ngờ.

## Job định kỳ

Server **không tự hẹn giờ**. Ba job phải được một cron bên ngoài (cron của hệ điều hành, Cloud
Scheduler, GitHub Actions…) gọi vào endpoint nội bộ, khóa bằng `JOB_SECRET` trong `.env`:

| Job | Gọi | Việc làm |
|-----|-----|----------|
| `recurring-tasks` | mỗi giờ | Sinh công việc từ các cấu hình "Việc lặp lại" đã đến hạn |
| `workload-snapshot` | mỗi ngày | Chụp tải của mọi nhân sự, làm lịch sử cho báo cáo |
| `daily-digest` | mỗi sáng, một lần | Gửi email tổng hợp đầu ngày cho người dùng đã bật tùy chọn |

```bash
# crontab -e
0 * * * *  curl -fsS -X POST -H "X-Job-Secret: $JOB_SECRET" https://<host>/api/internal/jobs/recurring-tasks
5 0 * * *  curl -fsS -X POST -H "X-Job-Secret: $JOB_SECRET" https://<host>/api/internal/jobs/workload-snapshot
0 8 * * *  curl -fsS -X POST -H "X-Job-Secret: $JOB_SECRET" https://<host>/api/internal/jobs/daily-digest
```

Hai job `recurring-tasks` và `workload-snapshot` **chạy lại an toàn**: gọi trùng hoặc gọi lại khi timeout
không sinh việc trùng, chụp lại trong ngày thì ghi đè. Riêng `daily-digest` **không** idempotent: gọi trùng
sẽ gửi email trùng, nên chỉ gọi một lần mỗi sáng và đừng tự động gọi lại khi timeout. Thiếu `JOB_SECRET` thì endpoint trả 503. Quên cấu hình cron thì không có lỗi
nào nổ ra, nên hãy kiểm `GET /api/jobs/status` (Owner/Admin): job chưa từng chạy, hoặc quá hạn, có
`stale: true`.

## Tệp đính kèm

Tệp người dùng tải lên công việc nằm trên đĩa server, trong `UPLOAD_DIR` (mặc định `server/uploads`,
đã có trong `.gitignore`). Khi triển khai, đặt `UPLOAD_DIR` vào một thư mục **được sao lưu** và
**không bị xóa khi deploy lại** (volume riêng nếu chạy container). Database chỉ giữ siêu dữ liệu, nên
sao lưu database mà thiếu thư mục này thì danh sách tệp còn nhưng tải về báo "Tệp không còn trên máy
chủ". Muốn chuyển sang S3 thì chỉ thay `server/src/services/fileStorage.js`.

## Giới hạn triển khai

**Chạy đúng một instance server.** Ba thứ nằm trong bộ nhớ hoặc trên đĩa của chính tiến trình đó, nên
chạy từ hai instance trở lên sau load balancer thì hỏng âm thầm, không có lỗi nào nổ ra:

| Thứ | Nằm ở đâu | Chạy nhiều instance thì |
|-----|-----------|-------------------------|
| Giới hạn tần suất | Bộ nhớ tiến trình | Mỗi instance đếm riêng: hạn mức thực tế nhân theo số instance |
| Socket.IO (thông báo tức thì) | Bộ nhớ tiến trình | Thông báo chỉ tới người đang nối vào đúng instance phát ra nó |
| Tệp đính kèm | Đĩa của server (`UPLOAD_DIR`) | Tệp tải lên instance này, instance kia báo "Tệp không còn trên máy chủ" |

Muốn nhân bản thì cần cả ba: store Redis cho `express-rate-limit`, Redis adapter cho Socket.IO (kèm
sticky session ở load balancer), và lưu tệp ở nơi dùng chung (S3 hoặc volume mạng).

Chạy sau reverse proxy (Nginx, load balancer, CDN) thì **phải** đặt `TRUST_PROXY` — xem `.env.example`.
Thiếu nó, mọi khách hàng chung một IP và chia nhau một hạn mức.

## Tài liệu

- [Tổng quan dự án](./docs/README.md)
- [Danh sách tính năng](./docs/FEATURES.md)
- [So sánh với Jira](./docs/COMPARISON_JIRA.md) — RAO mạnh/yếu ở đâu so với Jira Software Cloud
- [So sánh với Base Wework](./docs/COMPARISON_BASE_WEWORK.md) — còn học được gì từ Base Wework, và ba chỗ nên cải thiện trước
- [API Documentation](./docs/API.md) — 14 file route, mô tả đủ 154 endpoint
- [Database Schema](./docs/DATABASE.md) — 15 collection
- [Thuật toán](./docs/ALGORITHMS.md)
- [Chiến lược kiểm thử](./docs/TESTING.md) — bốn lớp test và danh sách lỗi đang được test theo dõi
- [Thiết kế hệ thống](./docs/architecture/SYSTEM_DESIGN.md)
- [Changelog](./docs/CHANGELOG.md)

## License

MIT
