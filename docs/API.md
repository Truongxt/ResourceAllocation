# 🔌 API Documentation

> Base URL: `http://localhost:5000/api`
>
> Mọi endpoint được mô tả ở đây đều đối chiếu trực tiếp với mã nguồn và **kiểm chứng bằng
> request thật** — không viết theo suy đoán từ tên hàm.

> ✅ **Đã phủ hết 154 endpoint trên 14 file route**, chưa kể `GET /api/health` (khai thẳng ở
> `server/app.js`, mục 10). Đếm lại ngày 19/12/2026: lần đếm 19/10 ra 135, còn các endpoint thêm sau đó
> chưa được ghi vào tài liệu cho tới nay (xác thực hai lớp, OTP email, đăng nhập nhanh, tùy chọn email,
> bàn giao vai trò dự án hàng loạt, đổi loại dự án, tách/gộp việc con, đóng/mở nhóm công việc, chi tiết
> phòng ban, xem trước phương án tối ưu), nay đã bổ sung vào bảng:
>
> | Nhóm | Endpoint | Trạng thái |
> |------|---------:|------------|
> | `/api/auth` | 39 | đầy đủ (mục 1.1 – 1.3) |
> | `/api/tasks` | 35 | đầy đủ (mục 3.1 – 3.4) |
> | 12 nhóm còn lại (gồm `jobs` và `internal`) | 80 | đầy đủ |
>
> Đếm lại bất cứ lúc nào — con số phải khớp 154:
>
> ```bash
> grep -rcE "^\s*router\.(get|post|put|patch|delete)\(" server/src/routes/
> ```
>
> Viết tài liệu cho hai nhóm này làm lộ ra bốn lỗi mà không request nào báo đỏ (thông báo
> bị nuốt, danh sách phiên đăng nhập luôn trống). Xem [TESTING.md](./TESTING.md) mục
> "Lỗi tìm ra khi viết tài liệu".

## Chú thích

- 🔓 Public - Không cần authentication
- 🔒 Protected - Cần JWT token (bất kỳ user nào đã đăng nhập)
- 👑 Admin only - Chỉ role `admin`
- 📋 PM+ - `admin` hoặc `project_manager`
- 📁 PM dự án - `admin`/Owner, hoặc người là `manager` của **chính dự án đó** (không xét nhãn vai trò: thành viên
  được đặt làm quản lý — ví dụ App Admin `work` tự tạo dự án — cũng có quyền này). Ở dự án khác — kể cả khi có tên
  trong dự án — PM chỉ có quyền như một thành viên (theo công tắc `permissions` của dự án và vai trò trên từng việc)

---

## Định dạng Response chung

Mọi response thành công đều bọc dữ liệu trong `data` **dưới một key có tên**, không trả mảng/object trần:

```json
// Chi tiết một bản ghi
{ "success": true, "data": { "project": { ... } }, "message": "..." }

// Danh sách (có phân trang)
{
  "success": true,
  "count": 20,              // số bản ghi trong trang hiện tại
  "total": 25,              // tổng số bản ghi khớp filter (NẰM NGOÀI pagination)
  "pagination": { "page": 1, "limit": 20, "pages": 2 },
  "data": { "projects": [ ... ] }
}
```

**Lưu ý:** `total` nằm ở cấp gốc, không nằm trong `pagination`. Key bên trong `data` thay đổi
theo tài nguyên: `projects`, `tasks`, `resources`, `departments`, `users`, `logs`,
`notifications`, `results`, `result`, `project`, `task`, `resource`, `notification`, `department`.

**Tham số `search` (và `skill` ở `/resources`)** khớp chuỗi con **theo nghĩa đen**, không phân
biệt hoa thường. Ký tự đặc biệt của regex như `(`, `[`, `*`, `\` được escape trước khi dựng
truy vấn (`src/utils/escapeRegex.js`) — trước đây chúng làm server trả 500, và một mẫu như
`(a+)+$` có thể làm nghẽn cả tiến trình. Áp dụng cho `/tasks`, `/projects`, `/resources`,
`/departments`, `/activity-logs`, `/auth/users`.

### Response lỗi

```json
{
  "success": false,
  "message": "Mô tả lỗi",
  "errors": [ { "field": "email", "message": "Email không hợp lệ" } ],
  "stack": "... (chỉ ở NODE_ENV=development)"
}
```

`errors[]` chỉ xuất hiện với lỗi validation (express-validator). `message` khi đó là thông báo lỗi **đầu tiên**.

### Tham số phân trang

Các endpoint danh sách nhận `?page=&limit=&sort=`:

| Endpoint | `limit` mặc định | `limit` tối đa |
|----------|------------------|----------------|
| `GET /projects` | 20 | 100 |
| `GET /tasks` | 50 | 100 |
| `GET /resources` | 50 | 100 |
| `GET /activity-logs` | 20 | 100 |
| `GET /notifications` | 20 | 100 |

`sort` mặc định `-createdAt`. `GET /optimization/history` **không phân trang** (cố định 50 bản ghi mới nhất).
Cũng không phân trang: `GET /departments`, `GET /auth/users`, `GET /auth/guests`,
`GET /tasks/reminders`, `GET /tasks/pending-review`, `GET /tasks/:id/subtasks`,
`GET /tasks/reassign-preview`. Các endpoint này trả toàn bộ tập khớp filter kèm `count` hoặc
`total`, nên `?page=` gửi vào bị bỏ qua chứ không báo lỗi.

---

## 1. Authentication (`/api/auth`)

Nhóm này có **39 endpoint**, chia làm ba mảng: cặp token, tài khoản của chính mình,
và quản trị nhân sự.

### 1.1. Token và đăng nhập

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| POST | `/register` | Tạo công ty mới và tài khoản Owner của công ty đó | 🔓 |
| POST | `/login` | Đăng nhập | 🔓 |
| POST | `/refresh` | Đổi refresh token lấy access token mới | 🔓¹ |
| POST | `/logout` | Đăng xuất thiết bị hiện tại | 🔓¹ |
| POST | `/email-otp/verify` | Nhập mã OTP 6 số gửi qua email để hoàn tất đăng ký hoặc đăng nhập | 🔓² |
| POST | `/email-otp/resend` | Gửi lại mã OTP (chờ 60 giây giữa hai lần) | 🔓² |
| POST | `/2fa/verify` | Bước 2 khi đăng nhập: mã TOTP hoặc mã dự phòng | 🔓² |
| POST | `/magic-login` | Đăng nhập một lần từ liên kết trong email cấp tài khoản mới | 🔓 |

¹ Không cần access token vì access token hết hạn chính là lý do gọi tới đây. Xác thực bằng
cookie `rao_refresh`.

² Không cần access token. Xác thực bằng `tempToken` do `/register` hoặc `/login` trả về (xem
"Đăng nhập nhiều bước" bên dưới). Ba endpoint đánh dấu ² và `/magic-login` đều đi qua `authLimiter`.

### 1.2. Tài khoản của chính mình

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/me` | Thông tin user hiện tại | 🔒 |
| PUT | `/profile` | Cập nhật profile (name, department, avatar) | 🔒 |
| PUT | `/password` | Đổi mật khẩu (thu hồi mọi phiên khác) | 🔒 |
| POST | `/logout-all` | Đăng xuất khỏi mọi thiết bị | 🔒 |
| GET | `/sessions` | Các phiên đăng nhập đang hoạt động | 🔒 |
| DELETE | `/sessions/:id` | Thu hồi một phiên cụ thể | 🔒 |
| GET | `/company-managers` | Nhân sự cùng công ty (để chọn quản lý trực tiếp) | 🔒 |
| GET | `/permissions/matrix` | Ma trận phân quyền chuẩn + danh mục phân hệ | 🔒 |
| GET | `/guests` | Danh sách tài khoản khách | 🔒 |
| GET | `/2fa/status` | Đã bật 2FA chưa và còn bao nhiêu mã dự phòng | 🔒 |
| POST | `/2fa/setup` | Bắt đầu bật 2FA: sinh secret tạm và mã QR | 🔒 |
| POST | `/2fa/enable` | Nhập mã TOTP để bật 2FA, nhận 10 mã dự phòng | 🔒 |
| POST | `/2fa/disable` | Tắt 2FA (xác nhận bằng mật khẩu hoặc mã TOTP) | 🔒 |
| POST | `/2fa/regenerate-backup-codes` | Tạo lại 10 mã dự phòng (xác nhận bằng mật khẩu hoặc mã TOTP) | 🔒 |
| GET | `/email-preferences` | Loại thông báo nhận qua email | 🔒 |
| PUT | `/email-preferences` | Cập nhật loại thông báo nhận qua email | 🔒 |
| POST | `/test-email` | Gửi một email thử tới chính mình | 🔒 |

### 1.3. Quản trị nhân sự

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/users` | Nhân sự trong công ty của người gọi | 👑 |
| POST | `/users` | Tạo tài khoản nhân sự | 👑 |
| PUT | `/users/:id/role` | Đổi vai trò | 👑 (Owner nếu đặt `admin`) |
| PUT | `/users/:id/status` | Bật/tắt tài khoản | 👑 |
| PUT | `/users/:id/reset-password` | Đặt lại mật khẩu | 👑 |
| PUT | `/users/:id/manager` | Gán quản lý trực tiếp | 👑 |
| PUT | `/users/:id/profile` | Sửa name/department/phone/jobTitle | 👑 |
| PUT | `/users/:id/app-permissions` | Quyền theo phân hệ | 👑 |
| PUT | `/users/:id/special-grants` | Quyền đặc biệt (🔑) | 👑 + Owner |
| PUT | `/users/:id/app-admin` | Chỉ định App Admin | 👑 + Owner |
| PUT | `/users/:id/owner` | Cấp/hủy quyền Owner | 👑 + Owner |
| PUT | `/users/:id/email` | Đổi email tài khoản | 👑 + Owner **hoặc** 🔑 `can_change_email` |
| PUT | `/users/:id/disable-2fa` | Tắt 2FA của người khác | 👑 + Owner |
| POST | `/guests` | Tạo tài khoản khách | 📋 PM+ |

### Cặp token

| | Access token | Refresh token |
|---|---|---|
| Đi bằng | Header `Authorization: Bearer` | Cookie `rao_refresh` (`httpOnly`, `Path=/api/auth`) |
| Client giữ ở | **Bộ nhớ** (biến module), không phải `localStorage` | Trình duyệt tự giữ |
| Sống | 15 phút (`ACCESS_TOKEN_EXPIRE`) | 7 ngày (`REFRESH_TOKEN_DAYS`) |
| Thu hồi được | **Không** | **Có** |
| Lưu ở server | Không lưu (JWT) | Chỉ lưu bản băm SHA-256 |

Client phải gửi kèm cookie (`withCredentials: true`) khi gọi nhóm `/api/auth`.

Access token bắt buộc có `purpose: 'access'` và dùng thuật toán HS256. Token tạm
`purpose: '2fa_login'` chỉ dùng cho `POST /auth/2fa/verify`, không truy cập được REST
hay Socket.IO. Khi triển khai bản vá, access token cũ thiếu `purpose` bị từ chối;
client làm mới bằng refresh token hiện có hoặc đăng nhập lại.

#### Client không phải trình duyệt

App di động không có kho cookie đáng tin (axios trong React Native giữ `Set-Cookie` khác nhau
giữa iOS và Android), nên nó khai báo header:

```
X-Client-Type: mobile
```

Khi có header này, `login`, `register`, `refresh` và `PUT /auth/password` trả thêm
`data.refreshToken` trong body, và `refresh`/`logout` chấp nhận `{ "refreshToken": "..." }`
trong body thay cho cookie.

Đây là đường **opt-in**: không khai báo header thì body bị bỏ qua hoàn toàn và không nhận
được refresh token — nên web giữ nguyên thế phòng thủ cũ. Client dùng đường này **bắt buộc
phải lưu lại giá trị mới sau mỗi lần làm mới**, vì token cũ chết ngay lúc đó; trình lại nó là
bị xử như tái sử dụng và mất cả chuỗi.

### POST `/api/auth/refresh`
Không có request body với web — token nằm trong cookie. Client di động gửi
`{ "refreshToken": "..." }` kèm header `X-Client-Type: mobile`.

```json
// Response 200 — cookie rao_refresh được thay bằng giá trị MỚI (xoay vòng)
{ "success": true, "data": { "user": { ... }, "token": "eyJhbGciOi..." } }

// Response 401
{ "success": false, "message": "...", "reason": "unknown|expired|revoked|reused" }
```

`reason` phân biệt bốn tình huống, trong đó **`reused`** là nghiêm trọng: có người trình lại
một refresh token đã bị xoay vòng, tức là token đã lọt ra ngoài. Server thu hồi **cả chuỗi**
token của lần đăng nhập đó — kể cả token đang nằm trong tay chủ thật — vì tại thời điểm ấy
không phân biệt được ai là ai. Cả hai bên phải đăng nhập lại.

Ngoại lệ: trong `REFRESH_GRACE_SECONDS` giây đầu sau khi xoay vòng, phát lại được coi là
**đua giữa các tab** chứ không phải tấn công, và vẫn trả 200. Không có ngoại lệ này thì mở
hai tab là đủ để tự đăng xuất chính mình.

### POST `/api/auth/register`
```json
// Request Body
{
  "name": "Nguyễn Văn A",
  "email": "nguyenvana@example.com",
  "password": "password123",
  "companyName": "Công ty mới" // bắt buộc, tối đa 200 ký tự sau khi trim
}

// Response 201
{
  "success": true,
  "data": {
    "user": { "_id": "...", "name": "...", "email": "...", "role": "admin", "isOwner": true, "companyName": "Công ty mới" },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

Endpoint này **chỉ tạo công ty mới**, không cho tự gia nhập công ty đã có. Tên đã
được giữ hoặc còn dữ liệu công ty cũ trả **409**, kể cả đăng ký đồng thời; tên công
ty mặc định `Công ty Công nghệ RAO` được dành riêng cho dữ liệu cũ. Thiếu/rỗng/sai
kiểu `companyName`, hoặc gửi `role`, trả **400**. Nhân sự trong công ty hiện hữu
được Admin tạo qua `POST /auth/users`; không suy quyền từ chức danh người đăng ký.
Bản ghi `CompanySetting` với chỉ mục unique `companyName` giữ tên công ty trước khi
tạo tài khoản; dữ liệu cũ chưa có settings vẫn được kiểm tra, không cần migrate.

### POST `/api/auth/login`
```json
// Request Body
{ "email": "nguyenvana@example.com", "password": "password123" }

// Response 200
{
  "success": true,
  "data": {
    "user": { "_id": "...", "name": "...", "email": "...", "role": "member" },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Đăng nhập nhiều bước: OTP email và 2FA
`/register` và `/login` không phải lúc nào cũng trả phiên đăng nhập ngay. Tùy tài khoản và cấu hình,
phản hồi là một bước trung gian kèm `tempToken` (JWT ngắn hạn, chỉ dùng được cho đúng bước kế tiếp,
không dùng làm access token được):

| Điều kiện | Phản hồi | `tempToken` sống | Bước kế tiếp |
|-----------|----------|------------------|---------------|
| Tài khoản đã bật 2FA (kiểm trước OTP email) | `{ requires2FA: true, tempToken, email }` | 5 phút | `POST /2fa/verify` |
| Không bật 2FA và `EMAIL_OTP_ENABLED` đang bật | `{ requiresEmailOTP: true, otpPurpose: 'login', tempToken, email, expiresInSeconds, resendCooldownSeconds }` | 10 phút | `POST /email-otp/verify` |
| Đăng ký công ty mới khi OTP email bật | `201 { requiresEmailOTP: true, otpPurpose: 'register', … }` | 10 phút | `POST /email-otp/verify` |

`EMAIL_OTP_ENABLED` bỏ trống thì **bật** ở mọi môi trường trừ `NODE_ENV=test`. Gửi mã thất bại → **503**
(đăng ký thì bản ghi vừa tạo bị dọn đi).

**POST `/email-otp/verify`** — body `{ tempToken, code }` (6 chữ số, khoảng trắng được bỏ qua). Thành công trả
phiên đầy đủ như `/login`: `{ data: { user, token } }` cùng cookie refresh, và đánh dấu `isEmailVerified`.
Mã chỉ lưu dạng băm, hiệu lực 5 phút. Lỗi: sai định dạng hoặc thiếu trường → **400**; `tempToken` hết hạn
hoặc sai mục đích → **401**; mã hết hạn hoặc chưa có mã → **400**; sai mã → **400** kèm số lần còn lại (tối đa
5 lần; lần sai thứ 5 xóa mã, phải gọi `/email-otp/resend` để lấy mã mới).

**POST `/email-otp/resend`** — body `{ tempToken }`. Trong vòng 60 giây từ lần gửi trước trả **429** kèm
`retryAfterSeconds`; còn lại gửi mã mới và trả `{ tempToken, email, otpPurpose, expiresInSeconds,
resendCooldownSeconds }` (token mới thay token cũ).

**POST `/2fa/verify`** — body `{ tempToken, code }`, `code` là mã TOTP 6 số **hoặc** một mã dự phòng chưa dùng.
Dùng mã dự phòng thì mã đó bị đánh dấu đã dùng và phản hồi thêm `usedBackupCode: true` cùng
`remainingBackupCodes`. Sai cả hai → **400**.

**POST `/magic-login`** — body `{ token }`. Liên kết trong email cấp tài khoản mới chỉ dùng được **một lần**
và có hạn: token sai định dạng, đã dùng hoặc hết hạn đều trả **401**. Thành công đăng nhập luôn (không qua
OTP) và đánh dấu email đã xác minh.

### Quản lý 2FA của chính mình
- `GET /2fa/status` → `{ data: { twoFactorEnabled, remainingBackupCodes } }`.
- `POST /2fa/setup` → `{ data: { secret, qrCode, otpauthUri } }`. Secret mới nằm ở trường tạm, chưa có hiệu lực.
  `qrCode` là data URL của ảnh QR để quét bằng ứng dụng xác thực.
- `POST /2fa/enable` — body `{ code }`. Mã đúng thì kích hoạt và trả `{ data: { twoFactorEnabled: true,
  backupCodes: [10 mã] } }`. **Đây là lần duy nhất mã dự phòng hiện ở dạng gốc**, server chỉ giữ bản băm.
  Chưa gọi `setup` → **400**.
- `POST /2fa/disable` — body `{ password }` hoặc `{ code }`. Chưa bật 2FA hoặc sai xác nhận → **400**.
  Tắt xong xóa secret và toàn bộ mã dự phòng.
- `POST /2fa/regenerate-backup-codes` — cùng kiểu xác nhận; tạo 10 mã mới và các mã cũ **hết hiệu lực**.
- Quản trị viên tắt 2FA của người khác bằng `PUT /users/:id/disable-2fa` (bảng 1.3).

### Tùy chọn email và email thử
`GET /email-preferences` trả `{ data: { emailPreferences } }` với mặc định đã trộn sẵn:
`task_assigned`, `task_review`, `task_failed`, `task_deadline`, `optimization_applied`,
`project_member_added` đều `true`; `daily_digest` mặc định `false`. `PUT /email-preferences` nhận
`{ emailPreferences: { … } }` (phải là object, nếu không → **400**) và **trộn** vào giá trị hiện có, nên chỉ cần
gửi khóa muốn đổi.

`POST /test-email` gửi một thư thử tới email của chính người gọi. SMTP chưa cấu hình thì server **mô phỏng**
gửi và trả `{ success: true, simulated: true }`; cấu hình rồi mà gửi lỗi trả **500**.

### PUT `/api/auth/password`
Trả về **access token mới** và cookie refresh mới cho chính thiết bị đang thao tác:
`{ "success": true, "data": { "token": "..." } }`

**Mọi phiên khác bị đăng xuất.** Đổi mật khẩu thường là phản ứng với nghi ngờ bị lộ tài khoản;
để phiên cũ sống tiếp thì thao tác đó gần như vô nghĩa.

### GET `/api/auth/sessions`
```json
{
  "success": true,
  "data": {
    "sessions": [
      {
        "_id": "...",                       // dùng làm :id cho DELETE
        "ipAddress": "::1",
        "userAgent": "Mozilla/5.0 ...",
        "createdAt": "2026-09-22T03:09:15.462Z",
        "expiresAt": "2026-09-29T03:09:15.447Z"
      }
    ]
  }
}
```

Chỉ liệt kê phiên **chưa thu hồi và chưa hết hạn**, mới nhất trước. Một phiên = một
refresh token gốc của lần đăng nhập đó; xoay vòng token không sinh thêm dòng mới.

`DELETE /api/auth/sessions/:id` đặt `revokedAt` với `revokedReason: 'user_revoked'` và trả
`{ success: true, message: "Đã đăng xuất khỏi thiết bị thành công" }`. Phiên của người khác
hoặc id không tồn tại đều trả **404** — cùng một thông báo, để không tiết lộ phiên đó có thật.

### GET `/api/auth/users`
**Không phân trang.** Trả toàn bộ nhân sự cùng `companyName` với người gọi:

```json
{ "success": true, "count": 5, "data": { "users": [ { ..., "manager": { "name": "...", "jobTitle": "..." } } ] } }
```

Query filter: `role`, `department`, `isActive` (`'true'`/`'false'` dạng chuỗi), `search`
(quét `name`, `email`, `phone`, `jobTitle`).

**Phân lập theo công ty áp cho toàn nhóm quản trị**: mọi endpoint `/users/:id/*` trả **403**
nếu tài khoản đích thuộc công ty khác, gồm cả `PUT /users/:id/special-grants` và
`PUT /users/:id/app-admin`. Tài khoản không có `companyName` được coi là thuộc
`Công ty Công nghệ RAO`. `GET /guests` cũng chỉ trả tài khoản khách cùng công ty với người
gọi.

### POST `/api/auth/users`
```json
// Request Body — chỉ `name` và `email` là thực sự cần
{ "name": "Nhân sự mới", "email": "moi@rao.com",
  "password": "...", "role": "member", "department": "Kỹ thuật",
  "jobTitle": "Developer", "phone": "", "manager": "user_id" }
```

Ba tác dụng phụ đáng biết trước khi gọi:

1. **Mật khẩu mặc định là `123456`** nếu không gửi `password`.
2. **Tự tạo kèm một `Resource`** (`employeeId` sinh tự động, `maxCapacity: 40`, `fte: 1.0`).
   Lỗi ở bước này khiến toàn bộ request thất bại: `User` vừa tạo bị xóa lại và trả **500**,
   thay vì âm thầm để lại User không có Resource.
3. **Gửi email chứa mật khẩu** cho người mới. Kết quả nằm ở `data.emailStatus`.

Khi email đang tắt (mặc định, hoặc `NODE_ENV=test`), `emailStatus` trả
`{ sent: false, simulated: true, preview: { email } }` — **đã lọc `plainPassword` khỏi
response**. Mật khẩu khởi tạo chỉ còn hiện ở console log phía server (phục vụ đọc thủ công
khi email đang mô phỏng), không còn trả về client.

### Thang phân quyền: Admin không phải cấp cao nhất

Ba mức, không phải hai: `member` → `project_manager` → `admin`, và **`isOwner`** là một cờ
cộng thêm bên trên `admin`. Bốn thao tác dưới đây admin thường **không** làm được:

| Thao tác | Điều kiện | Mã lỗi nếu thiếu |
|----------|-----------|------------------|
| Đặt ai đó thành `admin` | `req.user.isOwner` | 403 |
| `PUT /users/:id/owner` | `req.user.isOwner` | 403 |
| `PUT /users/:id/app-admin` | `req.user.isOwner` | 403 |
| `PUT /users/:id/disable-2fa` | `req.user.isOwner` | 403 |
| `PUT /users/:id/email` | `isOwner` **hoặc** `specialGrants` chứa `can_change_email` | 403 |

Thêm hai ràng buộc nữa trên `role`: chỉ Owner đổi được vai trò của một Owner khác, và hạ một
Owner xuống dưới `admin` sẽ **tự gỡ cờ `isOwner`**. Ngược lại, cấp `isOwner: true` **tự nâng
`role` lên `admin`** — hai trường này không bao giờ lệch nhau.

Owner cuối cùng của công ty không tự hủy quyền của mình được (**400**). Ràng buộc này chỉ
kiểm khi người gọi tự hủy quyền chính mình.

`role` ngoài ba giá trị hợp lệ trả **400** `Vai trò không hợp lệ`.

### PUT `/api/auth/users/:id/manager`
```json
{ "managerId": "user_id" }   // null hoặc bỏ trống = xóa quản lý trực tiếp
```

Năm ràng buộc, tất cả trả **400** trừ khi ghi khác:

| Trường hợp | Kết quả |
|-----------|---------|
| `managerId` trùng chính người đó | `Không thể chỉ định người dùng làm người quản lý trực tiếp của chính mình` |
| `managerId` không tồn tại | **404** `Không tìm thấy người quản lý được chọn` |
| Quản lý thuộc công ty khác | `Người quản lý trực tiếp phải thuộc cùng công ty` |
| Owner mà quản lý không phải Owner | `... là vị trí quản trị cao nhất ...` |
| `admin` hoặc `project_manager` bị gán quản lý là `member` | `Không thể chỉ định thành viên ... ` |
| Tạo vòng lặp quản lý (kể cả gián tiếp) | `... sẽ tạo thành vòng lặp quản lý ...` |

Chống vòng lặp đi ngược chuỗi `manager` từ người được chọn lên trên, nên bắt được cả trường
hợp A→B→C→A. Không có nó thì cây tổ chức trên giao diện sẽ lặp vô hạn.

### PUT `/api/auth/users/:id/app-permissions`
```json
{ "appPermissions": { "projects": "manage", "tasks": "view", "reports": "none" } }
```

Phải là **object** dạng `{ phân_hệ: quyền }`. Mảng, `null` hay chuỗi đều trả **400**. Field
này khai báo `type: Object` nên Mongoose sẵn sàng nhận một mảng — lưu được thì giao diện đọc
`appPermissions.projects` ra `undefined` và người dùng mất quyền mà không có lỗi nào chỉ ra
vì sao. Ràng buộc nằm ở controller chứ không ở schema. Khóa phân hệ chỉ nhận
`projects`/`tasks`/`calendar`/`optimization`/`reports`; giá trị chỉ nhận
`none`/`view`/`manage` — sai một trong hai trả **400**.

**Có thực thi thật, không chỉ lưu trữ.** Middleware `requireAppPermission(moduleKey)`
(`middleware/auth.js`) gắn vào `router.use()` ngay sau `protect` của ba route:

| Route | `moduleKey` |
|-------|-------------|
| `project.routes.js` (mọi endpoint `/api/projects/*`) | `projects` |
| `task.routes.js` (mọi endpoint `/api/tasks/*`) | `tasks` |
| `analytics.routes.js` (mọi endpoint `/api/analytics/*`, trang Báo cáo) | `reports` |

GET cần tối thiểu `view`; POST/PUT/PATCH/DELETE cần `manage` — thiếu cả hai trả **403**.
Không set giá trị cho `moduleKey` (tài khoản tạo trước khi middleware này tồn tại) được coi
như `manage`, và `isOwner` luôn đi qua bất kể `appPermissions` của chính họ ghi gì.

`calendar` và `optimization` **không** bị gắn middleware này: `calendar` không có route
riêng (dùng chung dữ liệu `/api/tasks`); `optimization` có cửa riêng theo phạm vi tối ưu
(xem mục 6), dựa trên vai trò và `User.appAdmins` chứ không dựa trên field này — set
`appPermissions.optimization` không có tác dụng gì thêm ở server.

### PUT `/api/auth/users/:id/status`
```json
{ "isActive": false }
```
Vô hiệu hóa tài khoản **thu hồi toàn bộ refresh token** của người đó — họ bị đẩy ra trong
vòng một lần làm mới token, không phải chờ hết 7 ngày. Đồng thời **mọi socket đang mở** của họ
bị ngắt ngay, và handshake Socket.IO từ chối tài khoản `isActive: false` — access token còn
sống tới 15 phút nên chỉ verify chữ ký là không đủ.

### PUT `/api/auth/users/:id/reset-password`
```json
{ "newPassword": "..." }     // dưới 6 ký tự → 400
```
Cũng thu hồi mọi phiên và gửi email chứa mật khẩu mới. Response **không** trả `user`, chỉ
`{ success, message }`.

### GET `/api/auth/permissions/matrix`
Dữ liệu tĩnh, không đọc DB — trả bảng đối chiếu để giao diện dựng màn hình phân quyền:

```json
{
  "success": true,
  "data": {
    "matrix": [
      { "id": "acc_create_direct", "module": "account", "moduleName": "Tài khoản",
        "action": "Tạo TK trực tiếp", "description": "...",
        "owner": "yes", "appAdmin": "yes", "admin": "yes", "member": "no" }
    ],
    "catalog": [ ... ]
  }
}
```

Bảng này **mô tả** quyền, không **thi hành** quyền. Nơi thi hành là `middleware/auth.js` và
`middleware/taskAccess.js`. Sửa ở đây không đổi hành vi thật của API.

### POST `/api/auth/guests`
```json
{ "name": "Khách A", "email": "khach.a@doitac.com", "password": "...", "guestCompany": "..." }
```
Thiếu bất kỳ trong ba field đầu → **400**. Email đã dùng → **400**. Tài khoản khách được đặt
cứng `role: 'member'`, `isGuest: true`, `department: 'Đối tác / Khách mời'`,
`jobTitle: 'Khách mời dự án (Guest)'`. Response trả `data.guest` (không phải `data.user`).

**Hai field công ty, hai vai trò khác nhau** — đừng nhầm:

| Field | Nghĩa | Ai đặt |
|-------|-------|--------|
| `companyName` | Công ty **chủ quản** — khóa phân lập tenant, quyết định ai còn nhìn thấy tài khoản này | Server đặt bằng công ty của người gọi, **không** nhận từ body |
| `guestCompany` | Tên tổ chức đối tác, **chỉ để hiển thị** | Lấy từ body, mặc định `Khách hàng đối tác` |

Trước đây tên đối tác bị ghi thẳng vào `companyName`, nên khách không khớp công ty của ai
cả — kể cả công ty vừa tạo ra nó cũng không thấy nó trong `GET /guests`.

---

## 2. Projects (`/api/projects`)

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/stats/summary` | Thống kê dự án (theo status, priority, tổng ngân sách) | 🔒 |
| GET | `/` | Danh sách dự án | 🔒 |
| GET | `/:id` | Chi tiết dự án (kèm tasks + members, tự tính lại progress) | 🔒 |
| POST | `/` | Tạo dự án (người tạo thành `manager`) | 📋 PM+, App Admin `work`, hoặc mọi người khi công ty đặt `createProjectPermission: 'all_members'` |
| PUT | `/:id` | Cập nhật dự án | 📁 PM dự án |
| DELETE | `/:id` | Xóa dự án | 📁 PM dự án |
| POST | `/:id/members` | Thêm thành viên | 📁 PM dự án |
| PUT | `/:id/members/:userId` | Cập nhật vai trò / allocation của thành viên | 📁 PM dự án |
| DELETE | `/:id/members/:userId` | Xóa thành viên | 📁 PM dự án |
| POST | `/:id/archive` | Lưu trữ (409 nếu còn việc mở hoặc việc lặp lại đang bật) | 📁 PM dự án |
| POST | `/:id/unarchive` | Mở lại dự án đã lưu trữ | 📁 PM dự án |
| POST | `/:id/duplicate` | Nhân bản / lưu thành mẫu / tạo từ mẫu (mọi dự án trong công ty) | 📋 PM+ |
| PATCH | `/:id/permissions` | Công tắc quyền thao tác (`permissions`), kèm `failureConfig` và `reviewConfig` | Admin/Owner hoặc PM của dự án |
| PUT | `/:id/custom-fields` | Khai trường dữ liệu tùy chỉnh (xem bên dưới) | Admin/Owner hoặc PM của dự án |
| PATCH | `/:id/quick-edit` | Sửa nhanh `name`, `department`, `status`, `priority`, `manager` | Admin/Owner hoặc PM của dự án |
| PATCH | `/:id/convert-kind` | Chuyển giữa dự án có thời hạn (`project`) và phòng ban vận hành (`team`) | Admin/Owner hoặc PM của dự án |
| GET | `/reassign-preview?fromUserId=` | Xem trước các dự án/phòng ban mà một nhân sự đang quản lý hoặc tham gia | 📋 PM+ |
| POST | `/bulk-reassign` | Bàn giao vai trò của một nhân sự trên nhiều dự án/phòng ban | 📋 PM+ |

**Query filter cho `GET /`**: `status`, `priority`, `manager`, `search` (tìm trong name/code/description),
`startDate`, `endDate` (lọc theo `startDate` của dự án), `page`, `limit`, `sort`. Mặc định chỉ trả dự án
**đang chạy**; `archived=true` trả kho lưu trữ, `templates=true` trả danh sách mẫu. `/stats/summary` cũng chỉ đếm
dự án đang chạy.

### Vòng đời: lưu trữ, nhân bản, mẫu

- **Lưu trữ là chỉ đọc.** Mọi thao tác ghi lên dự án lưu trữ và lên việc của nó (sửa, đổi trạng thái,
  bình luận, xóa…) trả **409** "Dự án đã lưu trữ — mở lại để chỉnh sửa", kể cả với admin/PM. Thêm việc
  vào (tạo, nhập Excel, chuyển, nhân bản việc sang, việc lặp lại) cũng 409/400. Đọc vẫn được. Chỉ
  `unarchive` và `duplicate` đi qua.
- **`POST /:id/duplicate`** nhận `{ name, code?, startDate?, asTemplate? }`. Mọi ngày dời theo `startDate` mới
  (giữ khoảng cách; không gửi thì giữ nguyên). Giữ nhóm việc, việc con, checklist (bỏ dấu đã xong), phụ
  thuộc (trỏ sang bản sao), giờ ước tính, kỹ năng, ưu tiên. Trạng thái về `todo`, tiến độ 0, **không
  người thực hiện, không người theo dõi**. Thành viên dự án chỉ giữ khi nhân bản dự án thường thành dự
  án thường. Gọi trên một mẫu với `asTemplate: false` là "Tạo từ mẫu".
- **Mẫu** nằm ngoài `GET /tasks`, `/tasks/stats/summary`, analytics và tối ưu "Tất cả dự án"; chạy tối ưu
  đích danh một mẫu trả **400**. Tạo hoặc sửa việc trong mẫu với `assignee` trả **400**. Mẫu không lưu
  trữ được.
- `GET /tasks` mặc định không có việc của mẫu và dự án lưu trữ; lọc đích danh `?project=` thì vẫn có.

**Vai trò thành viên** (`role` của `POST`/`PUT /:id/members`): `lead`, `developer`,
`designer`, `tester`, `devops`, `guest` — mặc định `developer`, giá trị khác trả **400**.
Riêng `guest` dành cho tài khoản đối tác: quyền tạo công việc của họ đi theo
`permissions.allowGuestCreateTask` (mặc định `false`) chứ không theo
`permissions.allowMembersCreateTasks` như các vai trò còn lại.

### PATCH `/api/projects/:id/convert-kind`
Body `{ targetKind: 'project' | 'team', startDate?, endDate? }`. Loại đích trùng loại hiện tại → **400**.
- **Sang `team`**: gỡ `endDate` và đặt `progress` về 0.
- **Sang `project`**: bắt buộc có `endDate` (thiếu → **400**), `startDate` lấy từ body, từ dự án hoặc hôm nay,
  và phải trước `endDate`. Tiến độ được tính lại từ các việc gốc chưa `failed`.

Trả `{ data: { project } }` và ghi ActivityLog `CONVERT_PROJECT_KIND`.

### GET `/api/projects/reassign-preview` và POST `/api/projects/bulk-reassign`
Bản dành cho **dự án** của luồng bàn giao hàng loạt (bản dành cho **công việc** ở mục 3.4).

`GET ?fromUserId=<id>` trả `{ data: { managedProjects, memberProjects, total } }`: dự án mà người đó là
`manager`, và dự án mà họ chỉ là thành viên. Thiếu hoặc sai `fromUserId` → **400**. Bản xem trước chỉ lọc theo
công ty, **không** thu hẹp theo dự án PM quản lý; việc ghi mới bị thu hẹp (bên dưới).

`POST` body `{ fromUserId, toUserId?, projectIds: [...], actionType, reason? }`, `actionType` là một trong:

| `actionType` | Tác dụng trên mỗi dự án | Cần `toUserId` |
|--------------|-------------------------|:--------------:|
| `replace_manager` | Người nhận thành `manager` (thêm vào thành viên vai `lead` nếu chưa có) | có |
| `demote_to_member` | Như trên, người cũ hạ xuống thành viên vai `developer` | có |
| `replace_member` | Thay người cũ bằng người nhận trong danh sách thành viên (giữ vai và allocation); nếu người cũ là `manager` thì đổi luôn | có |
| `remove_member` | Gỡ người cũ khỏi thành viên; nếu là `manager` và có `toUserId` thì chuyển cho người đó | tùy |

Người nhận phải cùng công ty và còn hoạt động; `fromUserId` trùng `toUserId` → **400**. Admin/Owner thao tác
trên mọi dự án trong công ty; PM chỉ trên dự án mình là `manager` (id ngoài phạm vi bị bỏ qua, không còn dự án
nào → **400**). Trả `{ data: { affectedCount } }` và ghi ActivityLog `BULK_PROJECT_REASSIGN` kèm `reason`.

### POST `/api/projects`
```json
// Request Body — startDate & endDate BẮT BUỘC, trừ khi kind = 'team'
{
  "name": "Website Redesign",
  "description": "Thiết kế lại giao diện website",
  "code": "WRD",                    // optional, tối đa 10 ký tự, tự uppercase, unique
  "kind": "project",                // optional — 'project' (mặc định) | 'team'
  "priority": "high",
  "startDate": "2026-08-01",
  "endDate": "2026-12-31",
  "budget": 50000,
  "manager": "user_id"              // optional — mặc định là user đang đăng nhập
}

// Response 201
{ "success": true, "data": { "project": { ... } }, "message": "Tạo dự án thành công" }
```

**Phòng ban vận hành (`kind: 'team'`)** chạy vô thời hạn và chứa việc thường ngày (trực hệ
thống, hỗ trợ khách, họp định kỳ):

- Không đòi `startDate`/`endDate`. `startDate` được giữ nếu gửi, còn `endDate` luôn bị bỏ, kể cả
  khi gửi kèm.
- `PUT /api/projects/:id` với `kind: 'team'` sẽ **gỡ hẳn** `endDate` (`$unset`, không gán `null`).
  Chuyển ngược `kind: 'project'` mà bản ghi lẫn body đều không có `endDate` thì nhận **400**.
- Việc trong team **vẫn tính vào tải** (`/analytics/utilization`, `Resource.currentWorkload`),
  vì tải được tính từ ngày của chính task.
- Tối ưu hóa chạy **không** chọn dự án sẽ bỏ việc của team khỏi tập cần phân công. Chúng được
  tính là giờ đã cam kết (`committedTasks`) của người làm. Truyền đích danh `projectId` của team
  thì vẫn tối ưu được việc của nó.

### DELETE `/api/projects/:id`
Nếu dự án còn task, API trả **400** kèm hướng dẫn. Thêm `?force=true` để xóa dự án **và toàn bộ task** của nó.

### PUT `/api/projects/:id/custom-fields` — trường tùy chỉnh

Thay cả danh sách trường tùy chỉnh của dự án. Admin/Owner hoặc quản lý của dự án; dự án lưu trữ → 409.

```json
{ "fields": [
  { "key": "f_k3m9x2ab", "name": "Kênh", "type": "select", "options": ["Facebook", "TikTok"], "required": true },
  { "name": "Ngân sách", "type": "number" }
] }
```

Trường mới thì bỏ `key`, server sinh. Trường đã có thì gửi lại đúng `key` của nó: đổi tên, thứ tự,
lựa chọn, bắt buộc đều được, **đổi `type` thì 400**. Thiếu một `key` cũ trong danh sách là xóa trường
đó, kèm giá trị của nó trên mọi việc; bỏ một lựa chọn thì xóa các giá trị đang là lựa chọn đó. 400 khi
tên trống/trùng (không phân biệt hoa thường), kiểu lạ, chọn một mà không có lựa chọn, quá 20 trường hoặc
50 lựa chọn. Trả về `{ project }` (không populate).

Giá trị đi theo công việc trong `customValues: { [key]: giá trị }` của `POST /api/tasks` và
`PUT /api/tasks/:id`: văn bản ≤ 1000 ký tự, số, ngày `YYYY-MM-DD`, hoặc một lựa chọn. `null`/chuỗi rỗng
là xóa. Thiếu trường bắt buộc khi tạo việc → 400; khi sửa thì chỉ kiểm nếu lần sửa có gửi
`customValues`. Người thực hiện sửa được `customValues` khi dự án bật "sửa tiêu đề/mô tả". Lọc:
`GET /api/tasks?cf_<key>=<lựa chọn>` (`key` sai dạng → 400). Mẫu Excel kèm cột trường của dự án:
`GET /api/tasks/excel/template?project=<id>`; khi nhập, cột thứ 9 trở đi khớp tên trường (bỏ " (*)").

### Danh sách dự án có thêm `taskStats`
Mỗi phần tử trong `GET /` được bổ sung `taskStats: { totalTasks, completedTasks, openTasks }`.
`openTasks` đếm việc `todo`/`in_progress`/`review` — đúng tập tối ưu hóa đọc; trang Tối ưu dùng nó
để chọn sẵn cho PM một dự án chạy được.

---

## 3. Tasks (`/api/tasks`)

Nhóm có **35 endpoint**. Mọi endpoint đều 🔒; cột Auth dưới đây chỉ ghi phần
**chặt hơn** mức đăng nhập.

### 3.1. CRUD và trạng thái

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/` | Danh sách tasks | — |
| GET | `/:id` | Chi tiết task | — |
| POST | `/` | Tạo task | 📁 PM dự án, hoặc thành viên khi dự án bật `allowMembersCreateTasks` (mặc định bật) |
| PUT | `/:id` | Cập nhật task (bao gồm gán `assignee`) | 📁 PM dự án hoặc người được giao¹ |
| PATCH | `/:id/status` | Đổi nhanh status (Kanban drag & drop) | 📁 PM dự án hoặc người được giao |
| DELETE | `/:id` | Xóa task | 📁 PM dự án (người tạo / người được giao khi dự án cho phép) |
| GET | `/stats/summary` | Thống kê task | — |

### 3.2. Vòng đời công việc (Base Wework)

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| PATCH | `/:id/complete` | Người thực hiện báo hoàn thành | người được giao |
| POST | `/:id/review` | Người đánh giá duyệt / trả lại | người đánh giá |
| GET | `/pending-review` | Việc đang chờ chính mình đánh giá | — |
| POST | `/:id/report-result` | Nộp báo cáo kết quả | người được giao |
| PATCH | `/:id/deadline` | Đổi thời hạn kèm lý do | — |
| POST | `/:id/duplicate` | Nhân bản công việc | — |
| POST | `/:id/move` | Chuyển sang dự án / nhóm khác | — |
| GET | `/reminders` | Nhắc việc của chính mình | — |

### 3.3. Bình luận, checklist, người theo dõi, việc con

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| POST | `/:id/comments` | Thêm bình luận | — |
| DELETE | `/:id/comments/:commentId` | Xóa bình luận | tác giả hoặc 👑 |
| POST | `/:id/checklist` | Thêm mục checklist | — |
| PUT | `/:id/checklist/:itemId/toggle` | Đổi trạng thái mục | — |
| DELETE | `/:id/checklist/:itemId` | Xóa mục | — |
| POST | `/:id/followers` | Thêm người theo dõi | — |
| DELETE | `/:id/followers/:userId` | Gỡ người theo dõi | — |
| PATCH | `/:id/promote-subtask` | Tách việc con thành công việc độc lập | người sửa được việc² |
| PATCH | `/:id/demote-to-subtask` | Hạ một công việc độc lập thành việc con của việc khác | người sửa được việc² |

² Cùng điều kiện với `PUT /:id` (middleware `canModifyTask`): PM dự án hoặc người được giao, theo công tắc
quyền của dự án.
| GET | `/:id/subtasks` | Danh sách việc con | — |
| POST | `/:id/subtasks` | Tạo việc con | — |
| GET | `/:id/attachments` | Danh sách tệp, mới nhất trước | — |
| POST | `/:id/attachments` | Tải một tệp lên (multipart, trường `file`) → 201 | — |
| GET | `/:id/attachments/:attachmentId/download` | Nội dung tệp | — |
| DELETE | `/:id/attachments/:attachmentId` | Xóa tệp | người tải lên, quản lý dự án hoặc 👑 |

**Tệp đính kèm.** Quyền như bình luận: cùng công ty là xem và tải về được; tải lên cần quyền sửa ở
phân hệ Công việc; dự án lưu trữ chỉ đọc (409). Mỗi tệp tối đa **10 MB** (413), mỗi việc tối đa
**20 tệp** (400). Chỉ nhận tài liệu văn phòng, PDF, văn bản (`.txt`, `.csv`, `.md`, `.rtf`), ảnh
(`.png`, `.jpg`, `.gif`, `.webp`, `.bmp`) và tệp nén (`.zip`, `.rar`, `.7z`); đuôi khác → 400. Chỉ
xét đuôi cuối, nên `a.pdf.exe` bị từ chối. Tải về luôn có `Content-Disposition: attachment` (tên gốc,
dạng `filename*=UTF-8''…`) và `X-Content-Type-Options: nosniff`. `attachmentId` của việc khác → 404.
Phản hồi không bao giờ có `storageKey`.

### 3.4. Excel và bàn giao hàng loạt

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/excel/template` | Tải file mẫu `.xlsx` | — |
| POST | `/excel/preview` | Xem trước dữ liệu từ file | — |
| POST | `/excel/import` | Nhập hàng loạt vào một dự án | `canCreateTask` |
| GET | `/reassign-preview` | Xem trước tập việc sẽ bàn giao (PM: chỉ việc trong dự án mình quản lý) | 📋 PM+ |
| POST | `/bulk-reassign` | Bàn giao hàng loạt (PM: chỉ việc trong dự án mình quản lý) | 📋 PM+ |

Ba endpoint Excel nhận `multipart/form-data`, field file tên **`file`**.

`/excel/import` nhận thêm field **`projectId`** và chịu cùng các chốt như `POST /tasks`: dự án
không tồn tại → **404**, dự án của công ty khác → **403**, người không được tạo việc trong dự
án đó (theo `canCreateTask`: ngoài dự án, hoặc dự án tắt `allowMembersCreateTasks`) → **403**.
Công việc nhập vào mang `companyName` của dự án. `projectId` đi trong form chứ không trên URL,
nên chốt `router.param('id')` của nhóm task không che được — trước bản vá, công ty khác ghi
được hàng loạt công việc vào dự án chỉ bằng id.

¹ **Người được giao việc** (`assignee`) sửa được task của chính mình, nhưng chỉ ba trường
`status`, `progress`, `actualHours`. Gửi kèm bất kỳ trường nào khác → **403** kèm danh sách
trường bị từ chối. Việc này để họ không tự chuyển việc sang người khác hay đổi phạm vi công việc.
Sửa task của người khác cũng trả 403; task không tồn tại vẫn trả 404.

Quy tắc nằm ở [`middleware/taskAccess.js`](../server/src/middleware/taskAccess.js).

**Query filter cho `GET /`**: `project`, `status`, `priority`, `assignee`, `search` (title/description), `page`, `limit`, `sort`.

`scope=all|my_tasks|assigned_by_me|following|subordinates`, ngày (`from`/`to`) và các
bộ lọc khác luôn giao với phạm vi công ty. `assignee` chỉ thu hẹp phạm vi cá nhân,
không ghi đè người hiện tại/cấp dưới. Kết quả, `total` và `/tasks/stats/summary`
không tính việc thuộc dự án công ty khác, kể cả còn tham chiếu người dùng cũ.

### POST `/api/tasks`
```json
// Request Body
{
  "title": "Thiết kế UI Dashboard",
  "description": "Thiết kế giao diện trang Dashboard",
  "project": "project_id_here",       // BẮT BUỘC
  "priority": "high",
  "status": "todo",                   // 'todo'|'in_progress'|'review'|'done'|'blocked'
  "startDate": "2026-08-05",
  "endDate": "2026-08-15",
  "estimatedHours": 40,
  "assignee": "user_id",              // ObjectId của User (KHÔNG phải Resource)
  "dependencies": ["task_id_1"],      // mảng ObjectId phẳng
  "requiredSkills": [
    { "name": "Figma", "level": 3, "weight": 1 },
    { "name": "React", "level": 2, "weight": 0.5 }
  ]
}
```

**Lưu ý quan trọng về `requiredSkills`**: field tên là `name` (không phải `skill`), kèm `level`
(1-4, mặc định 3) và `weight` (0-1, mặc định 1). Gửi sai tên field sẽ bị Mongoose loại bỏ âm thầm.

Kiểm tra từng phần tử — mọi trường hợp trả **400**:

| Trường hợp | Thông báo |
|-----------|-----------|
| Thiếu `name` | `Tên kỹ năng yêu cầu không được để trống` |
| `level` ngoài 1-4 | `Level kỹ năng yêu cầu phải từ 1 đến 4` |
| `weight` ngoài 0-1 | `Trọng số kỹ năng phải từ 0 đến 1` |

`name` so khớp với `Resource.skills[].name` **không phân biệt hoa thường**, nên tên lệch
một chữ sẽ cho điểm khớp 0 mà không có lỗi nào. `level` dùng chung thang 1-4 với
`Resource.skills[].level` — xem [ALGORITHMS.md](./ALGORITHMS.md) mục 1.3.

**Kiểm tra `dependencies`** (áp dụng cho cả `POST /` và `PUT /:id`) — mọi trường hợp dưới đây
đều trả **400** kèm thông báo tiếng Việt:

| Trường hợp | Thông báo |
|-----------|-----------|
| Phần tử không phải ObjectId hợp lệ | `ID công việc tiền nhiệm không hợp lệ` |
| Task phụ thuộc chính nó | `Công việc không thể phụ thuộc vào chính nó` |
| ID không tồn tại | `Có công việc tiền nhiệm không tồn tại` |
| Tiền nhiệm thuộc dự án khác | `Công việc "..." thuộc dự án khác, không thể làm tiền nhiệm` |
| Tạo thành vòng lặp (trực tiếp hoặc gián tiếp) | `Phụ thuộc này tạo thành vòng lặp giữa các công việc` |

ID trùng trong danh sách được gộp lại trước khi lưu. Ràng buộc vòng lặp là bắt buộc vì
CPM trên sơ đồ Gantt và ràng buộc H4 của CSP đều giả định đồ thị không có chu trình.

**Gửi vào phẳng, đọc ra có cấu trúc.** Request nhận mảng ObjectId, nhưng response trả:

```json
"dependencies": [ { "task": { "_id": "...", "title": "...", "status": "todo" },
                    "type": "finish_to_start" } ]
```

Schema có setter tự bọc mỗi ObjectId thành `{ task, type }` với `type` mặc định
`finish_to_start`. Client đọc `dependencies[i]` như một id sẽ nhận về object.

### Hành vi tự động
- Tạo/sửa/xóa task đều **tính lại `progress` của dự án** (trung bình progress các task, task `done` tính 100).
- **Hai đường đổi trạng thái đi qua cùng một chốt**: `PATCH /:id/status` và `PUT /:id` (form sửa
  công việc luôn gửi kèm `status`). Khi `status` thật sự đổi, cả hai cùng kiểm `validateStatusTransition`
  (đánh giá, Thất bại cần dự án bật và cần lý do) và quyền `failureConfig.allowedRoles`. Cả hai cũng
  ghi cùng các trường: `done` → progress 100 và `completedAt` (giữ mốc lúc nộp nếu đi từ Chờ đánh
  giá); `todo` → progress 0; `failed` → `failureReason`, `failedAt`, `failedBy`. Gửi `status` trùng
  trạng thái hiện tại thì không kiểm gì, để lưu lại form không bị chặn.
- `PUT /:id` **bỏ qua** các trường là vết của luồng trạng thái: `completedAt`, `failedAt`, `failedBy`,
  `reviewRequestedAt`, `reviewedAt`, `reviewedBy`, `reviewDecision`, `reviewComment`. `failureReason`
  chỉ được nhận khi `status` đổi sang `failed`.
- Không cho phép đổi `project` của task qua `PUT`.
- Xóa task sẽ gỡ nó khỏi `dependencies` của mọi task khác.
- Gán `assignee` cho người khác sẽ tạo **notification real-time** qua Socket.IO.

### PATCH `/api/tasks/:id/complete` và POST `/api/tasks/:id/review`

Hai endpoint này là một luồng, và **luồng nào chạy phụ thuộc vào dự án**:

| `project.reviewConfig.enabled` | `PATCH /:id/complete` đưa việc tới |
|--------------------------------|-------------------------------------|
| `false` (hoặc không có) | `done`, `progress: 100` |
| `true` | `review`, `reviewDecision: 'pending'` |

`completedAt` được ghi ở **cả hai** nhánh, ngay tại lúc người làm báo xong — đúng/trễ hạn
tính theo lúc việc thực sự hoàn thành, không theo lúc người đánh giá rảnh tay bấm duyệt.

Gọi `complete` trên việc đã `done` → **400** `Công việc đã hoàn thành`.

```json
// POST /:id/review — request
{ "decision": "approve", "comment": "..." }    // 'approve' | 'reject'
```

| Trường hợp | Kết quả |
|-----------|---------|
| `decision` khác `approve`/`reject` | **400** `Quyết định đánh giá không hợp lệ` |
| Task không ở trạng thái `review` | **400** `Công việc không ở trạng thái Chờ đánh giá` |
| Người gọi không có quyền đánh giá | **403** |
| `reject` mà `comment` trống | **400** `Cần nhập lý do khi trả lại công việc` |

`approve` → `status: 'done'`, `progress: 100`, và nếu đã có báo cáo kết quả thì đóng luôn
`resultReport.approvedBy/approvedAt`. `reject` → `status: 'in_progress'` (không phải `todo`:
việc đã làm dở, không quay về vạch xuất phát).

Bắt buộc có lý do khi trả lại là có chủ ý — trả về mà không nói vì sao thì vòng sau rất dễ
hỏng lại đúng chỗ cũ.

**Ai được đánh giá** (trừ **người thực hiện** của việc — không ai tự duyệt việc mình làm): `admin`, quản lý của dự án (PM ở dự án khác thì **không**), hoặc người có tên trong
`task.reviewers` (thiếu thì lấy `project.reviewConfig.reviewers`).

`GET /pending-review` chỉ trả những việc mà **chính người gọi** được quyền kết luận, kèm ba
field tính thêm:

```json
{ "tasks": [ { ..., "slaHours": 24, "isOverdueReview": false, "waitingHours": 3.5 } ],
  "total": 1, "overdue": 0 }
```

### POST `/api/tasks/:id/report-result`
```json
{
  "summary": "Đã xong phần API",
  "deliverableLinks": [ { "title": "Pull request", "url": "https://..." } ],
  "attachments": [ { "name": "bao-cao.pdf", "url": "https://..." } ],
  "actualHours": 12,
  "markAsDone": true
}
```

`deliverableLinks` và `attachments` là mảng **object**, không phải mảng chuỗi. Gửi
`["https://..."]` trả **400** với thông báo tiếng Việt viết tay
(`"deliverableLinks phải là mảng đối tượng dạng { title, url }"`), chặn trước khi chạm tới
Mongoose — trước đây lọt xuống tận lớp cast và lộ nguyên văn lỗi tiếng Anh của schema.

`markAsDone: true` đi qua đúng luồng đánh giá của dự án như `PATCH /:id/complete`: dự án bật
đánh giá thì việc chỉ tới `review`, không tự nhảy sang `done`. Để nguyên đường vòng cũ thì ai
nộp báo cáo cũng tự tuyên bố việc mình xong và bước duyệt thành hình thức.

### PATCH `/api/tasks/:id/deadline`
```json
{ "newEndDate": "2026-12-01", "reason": "Chờ dữ liệu từ đối tác" }
```

Nhận cả `newEndDate`, `dueDate` hay `endDate` — lấy field nào có trước. Không có field nào →
**400** `Thời hạn mới là bắt buộc`. `reason` để trống thì ghi
`Gia hạn theo yêu cầu công việc`.

Mỗi lần đổi **ghi thêm một dòng** vào `task.deadlineHistory` (`oldEndDate`, `newEndDate`,
`changedBy`, `reason`, `changedAt`), không ghi đè dòng cũ. Response populate `changedBy`.

### POST `/api/tasks/:id/duplicate` và `/:id/move`
```json
// duplicate
{ "newTitle": "...", "targetProjectId": "...", "targetTaskGroupId": "..." }
```

Bản sao **luôn về vạch xuất phát**: `status: 'todo'`, `progress: 0`, `startDate` là hôm nay,
mọi mục checklist `isCompleted: false`. Giữ nguyên `assignee`, `followers`, `priority`,
`estimatedHours`, `endDate`, `requiredSkills`. Không sao chép `comments`, `dependencies`,
`resultReport` hay `deadlineHistory`. Tiêu đề mặc định là `"<tiêu đề gốc> (Bản sao)"`.

**Việc con được nhân bản theo** và trỏ vào bản sao mới, mỗi cái cũng thêm hậu tố `(Bản sao)`.

`POST /:id/move` đổi `project` và/hoặc `taskGroup`, rồi **kéo việc con theo cùng**. Gửi
`targetTaskGroupId: null` để bỏ task ra khỏi nhóm. `targetProjectId` không tồn tại trả 404;
nếu tiền nhiệm hiện có của task sẽ thuộc dự án khác (hoặc tạo tự phụ thuộc/vòng lặp) sau khi
chuyển thì trả 400 — gỡ tiền nhiệm trước khi chuyển dự án. Chiều ngược lại cũng chặn: task
khác **đang phụ thuộc vào** task này mà sẽ ở lại dự án cũ → 400 (việc con đi theo cha nên không
tính).

Dự án và nhóm **đích** đi trong body nên chốt `router.param('id')` không che được; controller
tự kiểm:

| Trường hợp | Kết quả |
|------------|---------|
| `targetProjectId` thuộc công ty khác (áp cả admin/PM) | **403** |
| Người gọi không được tạo việc trong dự án đích — cùng luật với `POST /tasks` (`createDeniedReason`: ngoài dự án, hoặc dự án tắt quyền tạo việc của thành viên/khách) | **403** |
| `targetTaskGroupId` không thuộc dự án mà task sẽ nằm sau khi chuyển | **400** |

### GET `/api/tasks/reminders`
Chỉ lấy việc **giao cho chính người gọi**, có `endDate`, và chưa `done`. Trả bốn tập
cùng lúc — cùng một tập việc, cắt theo bốn mốc thời gian:

| Khóa | Nội dung |
|------|----------|
| `important` | Hạn trong khoảng ±7 ngày so với hôm nay |
| `today` | Hạn trong hôm nay |
| `overdue` | Hạn đã qua, chưa hoàn thành |
| `schedule` | Toàn bộ, kể cả xa hơn 7 ngày |

```json
"counts": { "important": 3, "today": 1, "overdue": 2, "total": 9, "badgeCount": 3 }
```

`badgeCount` bằng `important`, **không** bằng `total` — con số trên chuông là số việc cần để
ý tuần này, không phải tổng số việc còn mở.

### Bình luận và checklist

```json
// POST /:id/comments
{ "content": "Nhờ bạn cập nhật tiến độ" }     // trống hoặc chỉ khoảng trắng → 400

// Response 201 — chỉ trả bình luận vừa thêm, đã populate user
{ "success": true, "data": { "comment": { "_id": "...", "content": "...",
    "user": { "name": "...", "avatar": null }, "createdAt": "..." } } }
```

Bình luận **gửi thông báo** cho `assignee` và toàn bộ `followers`, trừ chính người viết.

`DELETE /:id/comments/:commentId` chỉ cho tác giả hoặc `admin` — người khác nhận **403**
`Bạn chỉ được xóa bình luận của mình`. PM **không** xóa được bình luận của người khác.

Cả hai endpoint đều kiểm **cùng công ty** trước: công việc thuộc công ty khác → **403**, kể cả
với `admin`. Trước bản vá, điều kiện miễn trừ chỉ xét `role === 'admin'` nên admin công ty B
xóa được bình luận trên công việc của công ty A, còn `addComment` thì không kiểm gì cả.

```json
// POST /:id/checklist
{ "title": "Viết unit test", "assignee": "user_id" }   // title trống → 400

// PUT /:id/checklist/:itemId/toggle — response kèm tiến độ đã tính sẵn
{ "success": true, "data": { "item": { ..., "isCompleted": true },
    "checklistProgress": { "total": 4, "completed": 3, "percent": 75 } } }
```

`toggle` **đảo** trạng thái, không nhận giá trị mong muốn — gọi hai lần là về như cũ.
`order` của mục mới bằng số mục đang có; xóa mục **không** đánh lại `order` của các mục sau.

### Người theo dõi

```json
// POST /:id/followers — nhận cả hai dạng
{ "userIds": ["id1", "id2"] }
{ "userId": "id1" }              // dạng đơn, giao diện cũ còn dùng
```

| Trường hợp | Kết quả |
|-----------|---------|
| Không có id nào | **400** `Chưa chọn người theo dõi nào` |
| Không id nào hợp lệ về hình thức | **400** `Danh sách người theo dõi không hợp lệ` |
| Có id không trỏ tới tài khoản nào | **400** `Danh sách có người dùng không tồn tại` |
| Trong danh sách có `assignee` | **400** `Người thực hiện đã nhận thông báo ...` |
| Tất cả đã theo dõi rồi | **400** `Những người này đã theo dõi công việc` |
| Vượt 50 người | **400** `Tối đa 50 người theo dõi trên một công việc` |

Chặn `assignee` làm follower là có chủ ý: họ vốn đã nhận mọi thông báo của công việc, thêm
vào chỉ nhân đôi thông báo và thêm một dòng thừa trong danh sách.

`DELETE /:id/followers/:userId` trả **404** nếu người đó chưa từng theo dõi. Trước đây luôn
trả 200, nên giao diện không phân biệt được "đã gỡ xong" với "gỡ nhầm người".

Người theo dõi **không** sinh khối lượng công việc — họ không vào `currentWorkload` của
Resource. Chỉ `assignee` mới tính.

### Việc con

`POST /:id/subtasks` kế thừa từ việc cha: `project`, `taskGroup`, `companyName`, và
`priority` nếu không gửi. Mặc định `estimatedHours: 2`, `status: 'todo'`. `title` trống →
**400**. Việc cha không tồn tại → **404**.

Việc con là **Task đầy đủ** với `parentTask` trỏ về cha, nên nó cũng vào danh sách
`GET /tasks` và cũng được tính vào `progress` của dự án.

Tạo việc con **gửi thông báo** cho người phụ trách việc cha, trừ khi đó chính là người tạo.

### PATCH `/api/tasks/:id/promote-subtask` và `/demote-to-subtask`
**promote-subtask** không cần body. Việc phải đang là việc con (đã có `parentTask`), nếu không → **400**. Server
xóa `parentTask`, tính lại tiến độ việc cha cũ và dự án, ghi ActivityLog `PROMOTE_SUBTASK`.

**demote-to-subtask** — body `{ targetParentTaskId }`. Các kiểm tra, đều trả **400** (việc cha đích không có → **404**):
- thiếu `targetParentTaskId`, hoặc trùng chính việc đang hạ cấp;
- việc cha đích khác dự án;
- việc cha đích **đã là việc con** (hệ thống chỉ cho 1 cấp việc con);
- việc đang hạ cấp **đang có việc con riêng**;
- khoảng ngày của việc không nằm trong khoảng ngày của việc cha.

Thành công: việc nhận `parentTask` mới (và theo `taskGroup` của việc cha nếu có), tính lại tiến độ cả cha cũ,
cha mới và dự án, ghi `DEMOTE_TO_SUBTASK`. Cả hai trả `{ data: { task } }` với `project`, `assignee`,
`taskGroup` đã populate.

### GET `/api/tasks/reassign-preview` và POST `/api/tasks/bulk-reassign`

```
GET /api/tasks/reassign-preview?fromUserId=<id>&projectId=<id>
```

`fromUserId` thiếu hoặc sai định dạng → **400**. Response:

```json
{
  "tasks": [ { "_id": "...", "title": "...", "status": "in_progress", "estimatedHours": 32,
               "project": { "name": "...", "code": "ECOM-01" } } ],
  "total": 1,
  "totalEstimatedHours": 32,
  "byStatus": { "in_progress": 1 },
  "excludedNote": "Công việc đã Hoàn thành hoặc Thất bại không được bàn giao"
}
```

Việc đã `done` hoặc `failed` **không bao giờ** nằm trong tập bàn giao — đổi người thực hiện
của một việc đã ngã ngũ là viết lại lịch sử ai đã thực sự làm nó. `excludedNote` nói thẳng
điều đó thay vì để người dùng tự đoán vì sao con số nhỏ hơn họ tưởng.

```json
// POST /bulk-reassign
{ "fromUserId": "...", "toUserId": "...", "projectId": "...", "taskIds": [...], "reason": "..." }
```

| Trường hợp | Kết quả |
|-----------|---------|
| `fromUserId` / `toUserId` thiếu hoặc sai | **400** |
| Hai id trùng nhau | **400** `Người bàn giao và người nhận phải khác nhau` |
| Người nhận không tồn tại | **404** |
| Người nhận `isActive: false` | **400** `Không bàn giao được cho tài khoản đã bị vô hiệu hóa` |
| Không việc nào khớp bộ lọc | **400** `Không có công việc nào phù hợp để bàn giao` |

Chỉ đổi `assignee`. **`reviewers` giữ nguyên** kể cả với việc đang chờ đánh giá: người nộp và
người duyệt là hai vai khác nhau, gộp lại thì người mới có thể tự duyệt việc vừa nhận.

Sau khi bàn giao: tính lại `progress` của mọi dự án liên quan, đồng bộ `currentWorkload` của
**cả hai** người, gửi một thông báo cho người nhận, và ghi **một** dòng ActivityLog cho cả lô
— thao tác này là một quyết định duy nhất, tách thành 40 dòng sẽ chôn vùi nhật ký của mọi thứ khác.

```json
"suggestion": { "message": "Nên kiểm tra tải của người nhận sau khi bàn giao",
                "endpoint": "/api/optimization/readiness?projectId=..." }
```

Chỉ là gợi ý, server **không** tự chạy lại tối ưu hóa: đây là thao tác bàn giao, không phải
lệnh phân bổ lại cả dự án.

### GET `/api/tasks/stats/summary`
```json
{
  "totals": { "totalTasks": 5, "averageProgress": 50,
              "totalEstimatedHours": 140, "totalActualHours": 38 },
  "byStatus":   [ { "_id": "done", "count": 2 }, { "_id": "todo", "count": 2 } ],
  "byPriority": [ { "_id": "high", "count": 4 }, { "_id": "critical", "count": 1 } ]
}
```

`byStatus` và `byPriority` là kết quả `$group` thô — **chỉ có** những giá trị thực sự xuất
hiện. Status không có task nào sẽ vắng mặt hoàn toàn chứ không trả `count: 0`, nên giao diện
phải tự điền 0 cho các cột còn lại.

---

## 4. Resources (`/api/resources`)

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/stats/summary` | Thống kê nhân sự (availability, department, utilization) | 🔒 |
| POST | `/recalculate-workload` | Tính lại workload + availability cho toàn bộ nhân sự | 👑 |
| GET | `/me/leaves` | Lịch nghỉ của chính mình (chưa có hồ sơ → mảng rỗng) | 🔒 |
| POST | `/me/leaves` | Tự đăng ký kỳ nghỉ `{ startDate, endDate, reason }`; chưa có hồ sơ thì tạo hồ sơ mặc định | 🔒 |
| DELETE | `/me/leaves/:leaveId` | Hủy một kỳ nghỉ của chính mình | 🔒 |
| GET | `/productivity/summary` | Tải & năng suất theo kỳ, theo người và theo phòng ban — [xem dưới](#get-apiresourcesproductivitysummary) | 📋 PM+ |
| GET | `/me/evaluation` | Hồ sơ đánh giá năng lực của chính mình | 🔒 |
| PUT | `/my-evaluation` | Gửi bản tự đánh giá | 🔒 |
| GET | `/evaluations/pending` | Hàng chờ duyệt năng lực trong phạm vi quản lý | 📋 PM+ |
| GET | `/:id/evaluation` | Hồ sơ đánh giá của một nhân sự trong phạm vi quản lý | 📋 PM+ |
| PUT | `/:id/manager-evaluation` | Duyệt hoặc trả lại bản tự đánh giá | 📋 PM+ |
| GET | `/` | Danh sách nhân sự | 🔒 |
| GET | `/:id` | Chi tiết nhân sự + danh sách task đang được gán | 🔒 |
| POST | `/` | Thêm nhân sự | 📋 PM+ |
| PUT | `/:id` | Cập nhật nhân sự. Gửi kèm `skills` → **400**: năng lực chỉ đổi qua luồng đánh giá & duyệt | 📋 PM+ |
| PUT | `/:id/skills` | Đường cũ, giữ để tương thích: chuyển thành **duyệt** (`manager-evaluation` với `action: 'approve'`), cùng phạm vi quản lý; mảng rỗng → 400 | 📋 PM+ |
| DELETE | `/:id` | Xóa nhân sự | 👑 |

`PUT /:id` cũng bỏ qua `companyName`, `evaluationVersion` và `skillEvaluationHistory` gửi lên: không chuyển được
nhân sự sang công ty khác, và không sửa được lịch sử đánh giá bằng đường sửa hồ sơ thông thường.

**Query filter cho `GET /`**: `department`, `availability`, `skill` (regex theo tên kỹ năng),
`skillLevel` (1-4, lọc `>=`), `isActive`, `search` (position/department/employeeId), `page`, `limit`, `sort`.

### POST `/api/resources`
Cho phép **liên kết tài khoản có sẵn** hoặc **tạo tài khoản mới cùng lúc**:

```json
// Cách 1 — liên kết User đã tồn tại
{ "user": "user_id", "position": "Backend Developer", "department": "Engineering" }

// Cách 2 — tạo User mới kèm theo
{
  "newUser": { "name": "Trần B", "email": "b@rao.com", "password": "123456", "role": "member" },
  "position": "Backend Developer",
  "department": "Engineering",
  "maxCapacity": 40,
  "fte": 1,
  "hourlyRate": 25,
  "skills": [{ "name": "Node.js", "level": 3, "yearsOfExperience": 2 }]
}
```

- `position` và `department` **bắt buộc**. `department` phải trùng tên một Department đang `isActive`,
  nếu không API trả 400 `"Phòng ban không hợp lệ hoặc chưa được tạo"`.
- `employeeId` **do hệ thống tự sinh** (`NV0001`, `NV0002`...). Giá trị client gửi lên bị bỏ qua.
- Nếu tạo User mới thất bại ở bước tạo Resource, User vừa tạo sẽ được rollback.

### Lịch nghỉ — `unavailablePeriods`

Gửi kèm trong `POST /` hoặc `PUT /:id` (giao diện dùng `PUT /:id`, thay toàn bộ danh sách):

```json
{
  "unavailablePeriods": [
    { "startDate": "2026-10-01T00:00:00.000Z", "endDate": "2026-10-05T23:59:59.000Z", "reason": "Nghỉ phép năm" }
  ]
}
```

CSP Solver dùng danh sách này cho ràng buộc **H3**: nhân sự có kỳ nghỉ giao với thời gian
task sẽ bị loại khỏi miền giá trị của task đó. Vì vậy dữ liệu lệch sẽ làm sai kết quả phân
bổ một cách âm thầm, và các trường hợp sau bị chặn ngay với **400**:

| Trường hợp | Thông báo |
|-----------|-----------|
| Không phải mảng | `Lịch nghỉ phải là mảng` |
| Thiếu / sai định dạng ngày | `Kỳ nghỉ thứ N: thiếu hoặc sai định dạng ngày` |
| `endDate` trước `startDate` | `Kỳ nghỉ thứ N: ngày kết thúc trước ngày bắt đầu` |
| `reason` quá 200 ký tự | `Kỳ nghỉ thứ N: lý do không vượt quá 200 ký tự` |
| Hai kỳ nghỉ giao nhau | `Các kỳ nghỉ không được chồng lên nhau` |

Hai kỳ nghỉ liền kề nhưng không giao nhau là hợp lệ.

### GET `/api/resources/:id`
```json
{ "success": true, "data": { "resource": { ... }, "assignments": [ /* task todo/in_progress/review */ ] } }
```

### Đánh giá năng lực hai chiều

Nhân viên tự chấm → quản lý duyệt hoặc trả lại → nhân viên bổ sung rồi gửi lại. Mức **chính thức**
(`skills[].level`, thứ thuật toán đọc) chỉ đổi khi được duyệt; kỹ năng mới tự khai chưa được duyệt thì
không tham gia khớp kỹ năng.

**`PUT /api/resources/my-evaluation`** — người đang đăng nhập gửi bản tự đánh giá của chính mình:

```json
{
  "evaluationVersion": 3,
  "skills": [
    { "name": "React", "selfLevel": 4, "yearsOfExperience": 2, "evidence": "Hoàn thành module A, có test" }
  ]
}
```

- `skills`: 1–50 mục, tên không trùng (không phân biệt hoa thường), `selfLevel` 1–4, `evidence` ≤ 2000 ký tự.
- Kỹ năng chuyển sang `self_assessed`; mức đã duyệt trước đó giữ ở `managerLevel` để so sánh.
- Báo cho mọi Admin/PM có nhân sự này trong phạm vi quản lý (thông báo "Có năng lực đang chờ duyệt").
- Chưa có hồ sơ Resource → **404**.

**`PUT /api/resources/:id/manager-evaluation`** — duyệt (mặc định) hoặc trả lại:

```json
// Duyệt
{ "evaluationVersion": 4, "skills": [{ "name": "React", "level": 3, "managerFeedback": "Đã kiểm" }],
  "performanceRating": 4.5, "performanceNotes": "..." }

// Trả lại
{ "action": "return", "evaluationVersion": 4, "skills": [{ "name": "React", "managerFeedback": "Bổ sung kết quả test" }] }
```

- Duyệt: mỗi kỹ năng cần `level` (hoặc `managerLevel`) 1–4 → ghi vào `level`, trạng thái `approved`.
  `performanceRating` (1–5) và `performanceNotes` chỉ được ghi khi duyệt.
- Trả lại: mỗi kỹ năng **bắt buộc** có `managerFeedback`, và phải đang `self_assessed` → trạng thái `returned`.
- Nhân sự ngoài phạm vi quản lý (không phải cấp dưới, không thuộc dự án mình quản lý) hoặc khác công ty → **403**.

**Phạm vi quản lý** (`reviewScope`): Admin thấy mọi nhân sự đang hoạt động trong công ty; PM thấy cấp dưới trực
tiếp (`User.manager`), thành viên các dự án mình quản lý/tạo, và hồ sơ do mình tạo.

**Chống ghi đè**: mỗi lần gửi/duyệt/trả lại tăng `evaluationVersion`. Gửi kèm phiên bản cũ → **409**
"Bản đánh giá đã thay đổi…". Mọi bước được ghi vào `skillEvaluationHistory` và gửi thông báo cho nhân viên.

**`GET /api/resources/evaluations/pending?page=`** — nhân sự có ít nhất một kỹ năng `self_assessed`, 50 mục một
trang, chờ lâu nhất trước: `{ data: { resources, total }, pagination: { page, pages } }`.

### GET `/api/resources/productivity/summary`

Nguồn dữ liệu của tab **Năng suất & Cân bằng tải** ở trang Nhân sự. Phạm vi theo `getUserAnalyticsScope`.

**Query**: `from`, `to` dạng `YYYY-MM-DD`, phải đi cùng nhau, tối đa 366 ngày, tính theo giờ Việt Nam. Bỏ trống
thì lấy tuần hiện tại (thứ Hai → Chủ nhật). Sai → **400**.

Tải trong kỳ của mỗi người (`workloadInPeriod`):

- Giờ của mỗi việc đang mở (`todo`/`in_progress`/`review`) trải đều theo ngày làm việc trong khoảng của việc; chỉ
  phần rơi vào kỳ được tính. Việc thiếu ngày đi vào `unscheduledWorkload`, không vào tải.
- Capacity = `maxCapacity × fte / 5 ×` số ngày làm việc trong kỳ trừ ngày nghỉ.
- `utilizationRate = workload / capacity × 100`; capacity 0 mà vẫn có việc → `101` (quá tải).

Mỗi người kèm `breakdown` (đóng góp của từng việc), `statusCode` (`red` > 100%, `yellow` < 60% hoặc > 85%,
còn lại `green`), `onTimeRate` (chỉ tính việc hoàn thành có đủ `completedAt` và `endDate`; thiếu thì `null`).
Phòng ban cộng dồn tải/capacity của thành viên và đỏ khi > 100% hoặc ít nhất một nửa thành viên quá tải.

---

## 5. Departments (`/api/departments`)

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/` | Danh sách phòng ban (kèm `resourceCount`) | 🔒 |
| GET | `/:id` | Chi tiết một phòng ban kèm danh sách dự án của phòng ban đó | 🔒 |
| POST | `/` | Tạo phòng ban | 👑, App Admin `work`, hoặc mọi người khi công ty đặt `createDepartmentPermission: 'all_members'` |
| PUT | `/:id` | Cập nhật phòng ban | 📋 PM+ |
| DELETE | `/:id` | Xóa phòng ban | 👑 |

**Query filter**: `isActive` (boolean), `search` (theo `name`).

**GET `/:id`** trả `{ data: { department: { …, projectCount }, projects } }`; `department.managers` đã populate
(`name`, `email`, `avatar`, `jobTitle`, `department`) và `projects` gồm `name`, `code`, `status`, `priority`,
`progress`, `manager`, `startDate`, `endDate`, `budget`. Vì có cả ngân sách và người quản lý nên endpoint chỉ
đọc được phòng ban **của công ty mình** (phòng ban công ty khác → **403**, không có ngoại lệ cho phòng ban mẫu);
không tìm thấy → **404**.

```json
// POST body
{ "name": "Engineering", "code": "ENG", "description": "...", "managerName": "...", "isActive": true }
```

`name` unique & bắt buộc; `code` unique (sparse), tối đa 12 ký tự, tự uppercase.
**Không xóa được** phòng ban đang có nhân sự `isActive` → trả 400.

---

## 6. Optimization (`/api/optimization`)

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| POST | `/run/genetic` | Chạy Genetic Algorithm | 🔒 |
| POST | `/run/csp` | Chạy CSP Solver | 🔒 |
| POST | `/run/hybrid` | Chạy Hybrid (CSP + GA) | 🔒 |
| GET | `/history` | Lịch sử tối ưu hóa (50 bản ghi mới nhất) | 🔒 |
| GET | `/compare?ids=` | So sánh song song 2–4 phương án | 🔒 |
| GET | `/:id` | Chi tiết một kết quả | 🔒 |
| GET | `/:id/preview` | Xem trước tác động của phương án trước khi áp dụng, kèm `previewToken` | 🔒 |
| GET | `/readiness?projectId=` | Kiểm tra trước khi chạy: số việc, việc chưa giao, tổng giờ so với tổng năng lực, `issues`, cờ `ready` | 🔒 |
| POST | `/benchmark` | Benchmark Studio: chạy Greedy, CSP, GA, Hybrid trên cùng dữ liệu. Body `{ datasetType: 'small'\|'medium'\|'large'\|'custom', customConfig?, useDatabaseData?, projectId? }` | 🔒 |
| POST | `/:id/apply` | Áp dụng kết quả vào hệ thống | 📋 PM+ |
| POST | `/:id/rollback` | Hoàn tác, khôi phục phân công cũ | 📋 PM+ |

> **Ai được dùng** (`services/optimizeScope.js`): Owner, Admin, App Admin của Base Optimize+ dùng trên
> toàn công ty. **PM** (`role: project_manager`) chỉ trên dự án có `Project.manager` là chính họ: chạy
> thuật toán, `/readiness` và benchmark dữ liệu thật phải gửi `projectId` của dự án đó (thiếu hoặc dự án
> khác → 403); `/history` chỉ trả lượt chạy trên dự án họ quản lý (kể cả do admin chạy); `/:id`,
> `/compare`, `/:id/apply`, `/:id/rollback` trả 403 với kết quả ngoài phạm vi, kể cả kết quả chạy trên
> toàn công ty. Benchmark dữ liệu tổng hợp PM chạy tự do. Vai trò khác → 403.
>
> Không có endpoint `POST /run` gộp — mỗi thuật toán một đường dẫn riêng.
> Chi tiết kết quả là `GET /:id`, **không phải** `GET /:id/result`.
> `/compare` khai báo **trước** `/:id` trong router, nếu không Express khớp chuỗi
> `"compare"` vào `:id` và request chết ở tầng validate.

### POST `/api/optimization/run/genetic`
Body **phẳng** (không lồng `parameters`/`weights`), và chỉ nhận **một** `projectId`:

```json
{
  "projectId": "project_id",     // optional — bỏ trống = tối ưu toàn hệ thống
  "populationSize": 100,
  "maxGenerations": 500,
  "crossoverRate": 0.8,
  "mutationRate": 0.1,
  "workloadWeight": 0.30,
  "skillWeight": 0.35,
  "costWeight": 0.15,
  "overallocationWeight": 0.20
}
```

Chỉ những task ở trạng thái `todo` / `in_progress` / `review` được đưa vào tối ưu hóa.
Nếu không có task hoặc không có nhân sự → **400**.

### POST `/api/optimization/run/csp`
```json
{ "projectId": "...", "maxIterations": 10000, "timeout": 30000, "minSkillMatchThreshold": 0.5 }
```

### POST `/api/optimization/run/hybrid`
Nhận cùng bộ tham số như GA (`projectId` + các tham số GA).
Response có thêm `cspFeasible` ở cấp `data`.

Pha CSP lọc miền giá trị rồi GA tối ưu **trên miền đã thu hẹp** đó. Kết quả có thêm
`domainReduction` để biết pha CSP đã cắt được bao nhiêu:

```json
"domainReduction": {
  "restricted": true,      // GA có chạy trên miền đã lọc không
  "totalPairs": 240,       // số cặp (công việc × nhân sự) trước khi lọc
  "feasiblePairs": 48,     // còn lại sau khi lọc H2/H3 + capacity
  "tasksReopened": 0       // task có miền rỗng, buộc mở lại toàn bộ nhân sự
}
```

`tasksReopened > 0` nghĩa là có công việc **không nhân sự nào đủ điều kiện**; ràng buộc
được nới riêng cho những công việc đó, nếu không thuật toán sẽ không gán được ai. Giao
diện hiện cảnh báo tương ứng. Chỉ endpoint hybrid mới có trường này.

### Response của cả 3 endpoint run

Trả về **nguyên document `OptimizationResult`**, không phải object rút gọn:

```json
{
  "success": true,
  "data": {
    "result": {
      "_id": "...",
      "algorithm": "genetic",
      "status": "completed",              // 'running' | 'completed' | 'failed'
      "fitness": 0.8734,                  // ở CẤP GỐC, không phải metrics.totalFitness
      "executionTime": 1500,              // ms — không phải executionTimeMs
      "generations": 120,
      "taskCount": 12,
      "resourceCount": 3,
      "assignments": [
        { "task": "...", "taskTitle": "...", "resource": "...",
          "resourceName": "...", "skillMatch": 100, "estimatedHours": 40 }
      ],
      "metrics": {
        "workloadVariance": 2.3,
        "averageSkillMatch": 92,          // THANG 0-100 (%), không phải 0-1
        "totalCost": 12500,
        "overallocatedResources": 0,      // không phải overallocatedCount
        "averageUtilization": 78,
        "resourceUtilization": [
          { "resource": "...", "name": "...", "workload": 32,
            "capacity": 40, "utilization": 80, "isOverloaded": false }
        ]
      },
      "convergenceHistory": [ { "generation": 0, "fitness": 0.74 } ],  // mảng OBJECT
      "constraintReport": {
        "satisfied": 3,
        "violated": 1,
        "details": {
          "satisfied": [
            { "type": "capacity", "subject": "Trần Văn Nam", "detail": "32/40h" }
          ],
          "violated": [
            { "type": "dependency",
              "subject": "Xây dựng REST APIs → Phát triển Giao diện",
              "detail": "công việc sau bắt đầu sớm hơn 6 ngày so với lúc công việc trước kết thúc" }
          ]
        }
      },
      "isApplied": false, "appliedAt": null, "appliedBy": null
    }
  }
}
```

> Cả ba thuật toán đều trả `fitness` và `metrics` theo **cùng một thang đo** (module dùng chung
> `src/algorithms/scoring.js`), nên so sánh trực tiếp được trong lịch sử. Riêng CSP không có
> `convergenceHistory`/`generations` mà có `iterations`.
>
> `constraintReport` chỉ do CSP (và pha CSP của Hybrid) sinh ra. Mục `type: 'dependency'` trong
> `violated` là **lỗi dữ liệu lịch**, không phải lỗi phân công: thuật toán chỉ chọn người chứ
> không đổi được ngày. Xem [ALGORITHMS.md](./ALGORITHMS.md) mục 2.2.
>
> Các bản ghi CSP tạo **trước** thay đổi này vẫn còn `fitness: 0` và `metrics` rỗng trong DB.

### GET `/api/optimization/compare?ids=id1,id2,id3`

Đặt 2–4 phương án cạnh nhau. Nhận danh sách ID ngăn bằng dấu phẩy; ID trùng bị khử
trước khi đếm, nên `?ids=X,X` là **400** chứ không phải "hai phương án".

| Trường hợp | Mã |
|---|---|
| Dưới 2 ID khác nhau | 400 |
| Quá 4 ID | 400 |
| ID sai định dạng ObjectId | 400 |
| Có ID không tồn tại | 404 |

```json
{
  "success": true,
  "data": {
    "comparison": {
      "results": [ /* bản rút gọn của từng phương án, GIỮ ĐÚNG THỨ TỰ trong ?ids */ ],
      "metrics": [
        { "key": "fitness", "digits": 4,
          "higherIsBetter": true, "values": [0.8734, 0.8102, 0.8734], "bestIndex": null }
      ],
      "assignments": {
        "total": 12, "comparable": 12, "agreed": 8, "agreementRate": 67,
        "rows": [
          { "task": "...", "taskTitle": "...", "comparable": true, "agreed": false,
            "cells": [ { "resource": "...", "resourceName": "...", "skillMatch": 100 }, null ] }
        ]
      },
      "warnings": [{ "code": "mixedTaskCount", "counts": [12, 8] }]
    }
  }
}
```

9 chỉ số: `fitness`, `assignedCount`, `averageSkillMatch`, `workloadVariance`,
`overallocatedResources`, `totalCost`, `averageUtilization`, `violatedConstraints`,
`executionTime`.

`metrics[].key` và `warnings[].code` là **mã, không phải câu chữ** — client tra nhãn và
đơn vị theo ngôn ngữ đang chọn. Ba mã cảnh báo: `mixedScope`, `mixedTaskCount` (kèm
`counts`), `unfinished` (kèm `count`).

**Quy ước quan trọng khi đọc kết quả:**

- `bestIndex` là `null` khi **không có bên thắng rõ ràng**: chỉ số vô hướng
  (`higherIsBetter: null`, ví dụ `averageUtilization` — 40% là để phí người, 100% là vắt
  kiệt), dưới hai phương án có số liệu, hoặc **nhiều phương án cùng đạt giá trị tốt nhất**.
  Không trao giải cho phương án đứng trước chỉ vì nó đứng trước.
- Giá trị `null` trong `values` nghĩa là **phương án đó không sinh ra chỉ số này**, khác hẳn
  0. GA không kiểm tra ràng buộc nên `violatedConstraints` của nó là `null`, không phải
  "0 vi phạm"; `constraintReport` của nó cũng là `null`.
- `workloadVariance` giữ nguyên tên field vì dữ liệu cũ đã lưu vậy, nhưng giá trị thực tế là
  **độ lệch chuẩn** (`scoring.js` lấy căn bậc hai của phương sai) — client gọi đúng tên đó.
- Một công việc chỉ tính vào `agreed`/`comparable` khi **mọi** phương án đều phân công nó.
  Công việc có phương án bỏ trống bị loại khỏi mẫu số thay vì bị tính là bất đồng, nên
  `agreementRate` có thể là `null` nếu không công việc nào so được.
- `rows` sắp xếp **chỗ khác nhau lên trước**.
- `warnings` cảnh báo khi các phương án không thực sự so được: khác phạm vi dự án, khác số
  công việc đầu vào (chỉ số cộng dồn như `totalCost` sẽ lệch theo quy mô chứ không theo chất
  lượng lời giải), hoặc có phương án chưa `completed`.

Response cố tình **không kèm** `metrics.resourceUtilization` và `constraintReport.details` —
bảng so sánh không dùng tới, mà 4 phương án kèm đủ hai mảng đó là payload rất nặng.

### GET `/api/optimization/:id/preview`
Không ghi gì. Trả `{ data: { assignments, workloads, changedCount, blockedCount, unchangedCount,
recurringLockedCount, recurringCoverCount, canApply, previewToken } }`:
- `assignments[]`: mỗi dòng có `taskId`, `title`, `currentName`, `proposedName`, `estimatedHours`, `skillMatch` và
  `change` ∈ `assigned` (chưa có người), `reassigned` (đổi người), `unchanged`, `invalid`. Dòng `invalid` có `issue` ∈
  `task_missing`, `task_closed`, `resource_unavailable`, `current_resource_missing`, `duplicate_task`.
- `workloads[]`: với mỗi nhân sự bị ảnh hưởng, tải **trước/sau** của tuần này và tuần sau (`periods[].before/after`).
- `canApply` chỉ `true` khi kết quả `completed`, chưa áp dụng, có dòng, **không** dòng `invalid` và có ít nhất một
  thay đổi thật.
- `previewToken` là SHA-256 của dữ liệu nguồn (người được giao, ước lượng giờ, lịch, kỹ năng, năng lực, nghỉ phép
  của những người và việc liên quan). Gửi lại token này trong body của `POST /:id/apply`; dữ liệu đã đổi từ lúc xem
  thì apply trả **409**.

Kiểm phạm vi: chỉ kiểm kết quả có thuộc **công ty** của người gọi hay không (khác công ty → **403**). Khác với
`GET /:id`, `/apply` và `/rollback`, endpoint này **chưa** thu hẹp theo dự án mà PM quản lý.

### POST `/api/optimization/:id/apply`
Ghi `assignee` cho từng task theo `assignments`, dùng `resource.user` (User ID) làm giá trị.
Chỉ áp dụng được kết quả `status === 'completed'` và chưa từng `isApplied`.
Gửi notification real-time cho toàn hệ thống và ghi ActivityLog.

```json
{ "success": true, "data": { "result": {...}, "appliedCount": 12 }, "message": "..." }
```

---

## 7. Analytics (`/api/analytics`)

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/dashboard` | Tổng quan dashboard (projects/tasks/resources + hoạt động gần đây) | 🔒 |
| GET | `/utilization` | Utilization từng nhân sự + theo phòng ban + burnout risk | 🔒 |
| GET | `/tasks` | Phân bố task theo status/priority/project + tỉ lệ giờ | 🔒 |
| GET | `/workload-trend` | Chuỗi thời gian khối lượng vs năng lực | 🔒 |
| GET | `/performance` | Kết quả theo người: đúng hạn, trễ, thất bại, quá hạn, gia hạn | 🔒 |
| GET | `/workload-history` | Tải **đã ghi nhận** theo ngày (từ job `workload-snapshot`) | 🔒 |
| GET | `/optimization-comparison/:id` | So sánh trạng thái hiện tại vs kết quả tối ưu hóa | 🔒 |

### GET `/api/analytics/utilization`
```json
{
  "success": true,
  "data": {
    "resources": [
      { "_id": "...", "name": "...", "department": "...", "position": "...",
        "capacity": 40, "workload": 32, "utilization": 80, "taskCount": 3,
        "unscheduledWorkload": 6,    // giờ đã giao nhưng chưa có ngày — KHÔNG nằm trong workload
        "availability": "available", "isOverloaded": false,
        "burnoutRisk": "low",        // >120% = 'high', >90% = 'medium', còn lại 'low'
        "skillCount": 5 }
    ],
    "departments": [ { "name": "...", "totalCapacity": 120, "totalWorkload": 90, "count": 3, "utilization": 75 } ],
    "summary": { "totalResources": 3, "overloaded": 0, "highBurnout": 0, "avgUtilization": 62 }
  }
}
```
> Field là `summary.highBurnout` (không phải `highBurnoutRisk`).
>
> `workload` là giờ của **tuần cao điểm**, cùng đơn vị với `capacity` (giờ/tuần) — không phải
> tổng giờ cả kỳ. `department` là **chuỗi**, không phải object.
>
> `unscheduledWorkload` tách riêng vì việc chưa có ngày không rơi vào tuần nào. Bỏ qua nó thì
> phần việc đó biến mất khỏi báo cáo và tải trông nhẹ hơn thực tế.

### GET `/api/analytics/workload-trend`

| Query | Mặc định | Ghi chú |
|---|---|---|
| `from`, `to` | trọn khoảng các công việc chiếm | ISO date; sai định dạng → **400** |
| `granularity` | `day` | `day` \| `week`; tuần bắt đầu từ thứ Hai |
| `projectId` | tất cả | sai định dạng ObjectId → **400** |

```json
{
  "success": true,
  "data": {
    "trend": {
      "granularity": "week",          // có thể KHÁC tham số gửi lên, xem bên dưới
      "from": "2026-03-02T00:00:00.000Z",
      "to": "2026-03-13T00:00:00.000Z",
      "truncated": false,
      "buckets": [ { "key": "2026-03-02", "start": "...", "end": "..." } ],
      "totals": [ { "load": 40, "capacity": 40, "utilization": 100, "overloaded": 0 } ],
      "resources": [
        { "_id": "...", "name": "...", "position": "...",
          "load": [40, 32], "capacity": [40, 40],
          "peakUtilization": 100, "worksWhileUnavailable": false }
      ],
      "excluded": { "unscheduledTasks": 2, "unscheduledHours": 17,
                    "unassignedTasks": 1, "unassignedHours": 8 }
    }
  }
}
```

**Đây là dữ liệu suy ra, không phải dữ liệu ghi nhận.** Tải đã ghi nhận theo ngày nằm ở
`GET /analytics/workload-history` (từ 08/10, xem bên dưới). Endpoint trải `estimatedHours` của mỗi công việc đều lên các **ngày làm việc**
trong khoảng `startDate`–`endDate` của nó rồi cộng theo từng người. Nó trả lời "khối lượng đã
cam kết rơi vào lúc nào", **không** trả lời "tháng trước ai đã thực sự làm bao nhiêu".

Các quy ước cần biết để không đọc sai:

- `load` và `capacity` là hai mảng **song song với `buckets`**, cùng độ dài, index khớp nhau.
- Mốc chỉ mang `key`, `start`, `end` — **không có nhãn dựng sẵn**. "Tuần 02/03" hay
  "Week 02/03" là chuyện hiển thị, client dựng từ `start` và `granularity`.
- Capacity ngày = `maxCapacity × fte / 5` (`maxCapacity` là giờ mỗi **tuần**). Bằng **0** vào
  cuối tuần và trong `unavailablePeriods`.
- `Resource.availability` **cố tình không được dùng**: đó là trạng thái hiện tại, không gắn
  với ngày nào, nên áp nó lên cả trục thời gian sẽ bóp méo cả quá khứ lẫn tương lai.
- `utilization` là `null` khi capacity bằng 0 — không có mẫu số thì không có tỉ lệ, và 0%
  sẽ là một lời nói dối. Cùng lý do, `peakUtilization` chỉ tính trên các mốc có capacity;
  trường hợp "có việc nhưng không có ngày làm việc nào" được báo bằng cờ
  `worksWhileUnavailable` chứ không quy thành một con số phần trăm.
- Công việc nằm **trọn trong cuối tuần** không có ngày làm việc nào để chia; khi đó giờ được
  chia đều cho ngày lịch, để số giờ không bốc hơi khỏi biểu đồ.
- Capacity được cộng cho **mọi** nhân sự đang hoạt động, kể cả người chưa được giao việc gì.
  Thiếu họ thì đường capacity tổng bị hụt và cả đội trông như đang quá tải.
- `excluded` đếm số giờ **không đặt được lên trục thời gian** (thiếu ngày, ngày kết thúc
  trước ngày bắt đầu, chưa giao người, hoặc người được giao không còn là nhân sự hoạt động).
  Chúng không nằm trong biểu đồ, nên phải được báo lại thay vì im lặng biến mất.
- Khoảng quá dài mà vẽ theo ngày sẽ tự **hạ xuống tuần** — vì vậy `granularity` trong response
  mới là nguồn đúng, không phải tham số đã gửi. Vượt trần số mốc thì cắt bớt và bật `truncated`.

### GET `/api/analytics/performance`

| Query | Mặc định | Ghi chú |
|---|---|---|
| `scope` | `me` | `me` \| `subordinates` (người có `User.manager` là mình) \| `all` (chỉ **Owner/Admin**, người khác nhận **403**). Giá trị lạ → **400** |
| `from`, `to` | tháng hiện tại | `YYYY-MM-DD` hiểu theo giờ server, `to` tính tới cuối ngày. Sai định dạng hoặc `from > to` → **400** |

```json
{
  "success": true,
  "data": {
    "scope": "subordinates",
    "from": "...", "to": "...",
    "people": [
      { "user": { "_id": "...", "name": "...", "email": "...", "avatar": "..." }, "department": "...",
        "total": 4, "done": 2, "onTime": 1, "late": 1, "doneNoTimestamp": 0,
        "failed": 1, "pendingReview": 0, "overdue": 0, "open": 1,
        "extensions": 1, "onTimeRate": 50 }
    ],
    "totals": { "total": 4, "...": "cùng các trường như một dòng" },
    "excluded": { "noDeadline": 1 }
  }
}
```

- Một việc thuộc kỳ khi **deadline (`endDate`) nằm trong `[from, to]`**. Việc không có deadline
  thì không xếp được vào kỳ nào. Nếu việc đó còn mở, nó được đếm vào `excluded.noDeadline`.
- Đúng hạn và trễ hạn đo bằng `completedAt` (lúc người làm bấm Hoàn thành), **không** bằng
  `reviewedAt`. Việc `done` không có `completedAt` (từ trước khi có luồng đánh giá) vào
  `doneNoTimestamp` và không được tính là đúng hạn.
- Mỗi việc rơi vào đúng một nhóm: `total = done + failed + pendingReview + overdue + open`, và
  `done = onTime + late + doneNoTimestamp`. `overdue` và `open` gồm `todo`, `in_progress` và
  `blocked`, phân biệt bằng việc deadline đã qua hay chưa. Việc chờ duyệt chưa xét hạn, vì còn
  có thể bị trả lại.
- `onTimeRate = onTime / (onTime + late)`. Giá trị là `null` khi chưa có việc nào đo được.
  `totals.onTimeRate` được tính lại từ số đếm, không phải trung bình các tỉ lệ.
- `extensions` đếm số lần **lùi** deadline ra sau trong `deadlineHistory`.
- Ai trong phạm vi cũng có một dòng, kể cả người không có việc nào, vì quản lý cần thấy cả
  người không làm gì. `all` bỏ tài khoản khách.

### GET `/api/analytics/optimization-comparison/:id`
```json
{
  "success": true,
  "data": {
    "metrics": {
      "before": { "stdDev": 28.28, "overloadedCount": 1, "avgUtilization": 50 },
      "after":  { "stdDev": 14.24, "overloadedCount": 0, "avgUtilization": 50, "avgSkillMatch": 100 }
    },
    "resources": [
      { "resourceId": "...", "resourceName": "Trần Văn Nam", "position": "Senior Fullstack Developer",
        "capacity": 40,
        "beforeWorkload": 60, "beforeUtilization": 150,
        "afterWorkload": 32,  "afterUtilization": 80 }
    ],
    "current":   [ { "name": "...", "workload": 60, "capacity": 40, "utilization": 150 } ],
    "optimized": [ { "name": "...", "workload": 32, "capacity": 40, "utilization": 80 } ],
    "improvement": { "fitness": 0.87, "skillMatch": 100, "workloadVariance": 14.24 }
  }
}
```

- Chỉ nhận `id` của kết quả `status === 'completed'`, ngược lại trả 404.
- Kết quả của **công ty khác → 403** (cùng quy ước `resultBelongsTo` của `/optimization/*`: bản
  ghi thiếu `companyName` thuộc công ty mặc định). `resources` và giờ của task đang mở chỉ lấy
  trong công ty người gọi — trước bản vá, bảng liệt kê nhân sự của mọi công ty.
- **`before`** được tính từ **task đang mở** (`todo`/`in_progress`/`review`) gộp theo `assignee`,
  cùng cách với `GET /analytics/utilization` — không đọc `Resource.currentWorkload` (field đó chỉ
  làm mới khi admin gọi `recalculate-workload` nên thường đã cũ). Nếu một nhân sự không có task
  nào đang mở thì mới lấy `currentWorkload` làm giá trị dự phòng.
- **`after`** lấy từ `metrics.resourceUtilization` của kết quả tối ưu hóa, ghép theo **resource ID**
  (không ghép theo tên để tránh sai khi trùng tên).
- `metrics.after.stdDev` chính là `metrics.workloadVariance` của kết quả — giá trị này vốn đã là
  độ lệch chuẩn σ.
- `current` / `optimized` giữ lại từ phiên bản trước để tương thích ngược.

---

## 8. Notifications (`/api/notifications`)

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/` | Thông báo của user hiện tại | 🔒 |
| PATCH | `/read-all` | Đánh dấu tất cả đã đọc | 🔒 |
| PATCH | `/:id/read` | Đánh dấu một thông báo đã đọc | 🔒 |

**Query**: `unread=true` để chỉ lấy chưa đọc, `page`, `limit`.
Response `GET /` có thêm `unreadCount` ở cấp gốc.

Những loại thông báo về công việc mà người thực hiện **và** người theo dõi cùng nhận (trừ chính
người thao tác):

| `type` | Khi nào | Nội dung có |
|--------|---------|-------------|
| `task_comment` | Có bình luận mới | Tên người bình luận |
| `task_failed` | Việc bị đánh dấu Thất bại (`PATCH /tasks/:id/status` hoặc `PUT /tasks/:id`) | Lý do thất bại. Thay cho `task_status_changed`, nên người thực hiện không nhận hai lần |
| `task_deadline_changed` | Đổi hạn qua `PATCH /tasks/:id/deadline`, hoặc `PUT /tasks/:id` với `endDate` **khác** ngày cũ | Ngày cũ → ngày mới (`dd/mm/yyyy`), và lý do nếu có |

### Sự kiện Socket.IO
Client kết nối tới `http://localhost:5000` với `auth: { token }`. Server đưa socket vào room `user:<userId>`.

| Event | Hướng | Payload |
|-------|-------|---------|
| `notification:new` | Server → Client | Document Notification đã populate `actor` |
| `notification:read` | Server → Client | `{ id }` |
| `notification:read-all` | Server → Client | `{}` |

---

## 9. Activity Logs (`/api/activity-logs`)

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/` | Danh sách nhật ký hoạt động | 🔒 |
| GET | `/stats` | Thống kê (tổng, hôm nay, theo entityType, top 5 user) | 🔒 |
| DELETE | `/` | Xóa toàn bộ nhật ký | 👑 |

**Query filter cho `GET /`**: `entityType`, `action`, `user`, `search` (description/entityTitle/userName),
`startDate` + `endDate` (phải có cả hai), `page`, `limit`.

Các `action` đang được ghi: `CREATE_PROJECT`, `UPDATE_PROJECT`, `DELETE_PROJECT`,
`CREATE_TASK`, `UPDATE_TASK`, `UPDATE_TASK_STATUS`, `DELETE_TASK`, `APPLY_OPTIMIZATION`.

---

## 10. Health Check

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/api/health` | Kiểm tra server status | 🔓 |

```json
{ "status": "ok", "message": "Resource Allocation Optimization API is running", "timestamp": "2026-08-18T12:20:38.360Z" }
```

---

## 11. Task Groups (`/api/task-groups`)

Nhóm công việc trong một dự án — các cột của bảng Kanban.

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/:projectId` | Nhóm của một dự án, sắp theo `order` | 🔒 |
| POST | `/` | Tạo nhóm | Admin/Owner hoặc PM của dự án |
| PUT | `/reorder` | Đổi thứ tự nhiều nhóm một lượt (403 nếu có nhóm thuộc dự án không quản lý) | Admin/Owner hoặc PM của dự án |
| PUT | `/:id` | Sửa nhóm | Admin/Owner hoặc PM của dự án |
| PATCH | `/:id/toggle-open` | Đóng hoặc mở nhóm | Admin/Owner hoặc PM của dự án |
| DELETE | `/:id` | Xóa nhóm | Admin/Owner hoặc PM của dự án |

`PUT /reorder` khai báo **trước** `PUT /:id` trong router — đảo lại thì `/reorder` bị hiểu là
một `:id` và không bao giờ chạy tới.

**POST /** — body: `{ name, project, color?, order? }`. Trả `201`:

```json
{
  "success": true,
  "data": { "group": { "_id": "…", "name": "Backlog", "project": "…", "color": "#64748b",
                        "order": 0, "isOpen": true, "companyName": "Công ty Công nghệ RAO",
                        "createdBy": "…", "createdAt": "…", "updatedAt": "…" } },
  "message": "Đã tạo nhóm công việc"
}
```

**PUT /reorder** — body `{ orderedIds: [id1, id2, …] }`; `order` được gán bằng **chỉ số trong
mảng**, nên chỉ cần gửi đúng thứ tự mong muốn, không cần tự tính số. Sai kiểu thì trả `400`
`"orderedIds phải là mảng"`. Response chỉ có `message`, không kèm dữ liệu:

```json
{ "success": true, "message": "Đã cập nhật thứ tự nhóm" }
```

**GET /:projectId** trả `{ data: { groups: [...] } }` với `createdBy` đã populate
(`_id`, `name`, `avatar`). **PUT /:id** nhận `{ name?, color?, order?, isOpen? }`.
`isOpen: false` là nhóm đã đóng, không nhận việc mới.

**PATCH /:id/toggle-open** — body tùy chọn `{ isOpen }`: có thì đặt đúng giá trị đó, không có thì **đảo**
giá trị hiện tại. Trả `{ data: { group }, message: 'Đã mở nhóm công việc' | 'Đã tạm đóng nhóm công việc' }`.
Không tìm thấy nhóm trong công ty → **404**; không quản lý dự án của nhóm → **403**.

---

## 12. Recurring Tasks (`/api/recurring-tasks`)

**Khuôn mẫu** sinh ra `Task`, không phải bản thân công việc. Xem
[DATABASE.md](./DATABASE.md#10-recurringtasks-collection) cho ý nghĩa từng field chu kỳ.

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/` | Danh sách khuôn | 🔒 |
| POST | `/preview` | Xem trước các mốc ngày sẽ sinh — **không** ghi gì | 🔒 |
| POST | `/` | Tạo khuôn | 📁 PM dự án |
| PUT | `/:id` | Sửa khuôn | 📁 PM dự án |
| DELETE | `/:id` | Xóa khuôn | 📁 PM dự án |
| POST | `/:id/run-now` | Sinh ngay một Task từ khuôn, không chờ tới hạn | 📁 PM dự án |

**POST /preview** — body `{ frequency, interval?, daysOfWeek?, dayOfMonth?, startDate, durationHours? }`.
Trả về 10 mốc kế tiếp. Đây là endpoint **chỉ đọc**, dùng để người dùng kiểm lại cấu hình
trước khi lưu:

```json
{
  "success": true,
  "data": { "dates": ["2026-10-01T00:00:00.000Z", "2026-10-05T00:00:00.000Z", "…"] }
}
```

Ví dụ trên là `frequency: 'weekly'`, `daysOfWeek: [1, 4]` (thứ Hai và thứ Năm) từ 01/10/2026.

**POST /** — body tối thiểu `{ title, project, startDate, frequency }`. Trả `201` với
`recurringTask` đã populate `project` (`_id`, `name`, `code`) và `assignee`
(`_id`, `name`, `email`, `avatar`).

**POST /:id/run-now** trả `201` kèm `{ data: { task } }` — một document `Task` mới, đã sao
`priority`, `estimatedHours`, `checklist`, `subtasks` từ khuôn. `endDate` tính bằng
`startDate + durationHours`. Task sinh ra là bản ghi **độc lập**, không giữ ref về khuôn.

**GET /** trả `{ success, count, data: { recurringTasks } }`.

---

## 13. Company Settings (`/api/company-settings`)

Cấu hình cấp công ty. Một bản ghi cho mỗi `companyName`; bản ghi được tạo tự động lúc seed.

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/` | Cấu hình của công ty người dùng đang thuộc | 🔒 |
| PUT | `/` | Cập nhật | 🔒 |

**PUT /** — body `{ createProjectPermission?, createDepartmentPermission? }`, mỗi field nhận
`'only_admin'` hoặc `'all_members'`.

```json
{
  "success": true,
  "data": { "settings": { "companyName": "Công ty Công nghệ RAO",
                          "createProjectPermission": "all_members",
                          "createDepartmentPermission": "only_admin" } },
  "message": "Cập nhật phân quyền tạo phòng ban / dự án thành công"
}
```

Hai cờ này quyết định **giao diện có hiện nút "Tạo dự án" / "Tạo Department"** hay không.
Chúng không thay thế kiểm tra ở server: route tạo dự án vẫn tự kiểm quyền, nên đặt
`all_members` rồi gọi API bằng tài khoản không đủ quyền vẫn bị chặn.

---

## 14. Job định kỳ

Server không tự hẹn giờ; cron bên ngoài gọi endpoint nội bộ. Cấu hình xem README mục "Job định kỳ".

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| POST | `/api/internal/jobs/:name` | Chạy một job: `recurring-tasks`, `workload-snapshot`, `daily-digest` | header `X-Job-Secret` |
| GET | `/api/jobs/status` | Lần chạy gần nhất và cờ `stale` của từng job | Owner/Admin |

- `/api/internal/jobs/:name`: thiếu hoặc sai `X-Job-Secret` → **401** (token đăng nhập, kể cả admin, không thay được);
  server không đặt `JOB_SECRET` → **503**; tên lạ → **404**. Response `{ data: { job, result } }`, ví dụ
  `{ generated: 3 }`, `{ date, snapshots: 12 }` hay `{ processed: 5, sent: 3 }`.
- `recurring-tasks` và `workload-snapshot` chạy lại an toàn. `recurring-tasks`: mỗi cấu hình được nhận bằng `findOneAndUpdate` có điều kiện
  trên `nextRunDate` cũ trước khi sinh việc, nên gọi trùng không sinh trùng. Lỡ nhiều lượt (cron ngừng) thì
  một lần gọi sinh bù **mọi** lượt đã đến hạn, mỗi việc mang đúng ngày của lượt đó, tối đa 31 lượt mỗi cấu
  hình; phần vượt trần được sinh nốt ở lần gọi sau. `workload-snapshot`: upsert theo `(resource, ngày)`.
- `daily-digest` gửi email tổng hợp đầu ngày (việc đến hạn hôm nay, việc quá hạn, việc đang chờ duyệt mà người nhận
  được quyền duyệt; mỗi nhóm tối đa 10 việc) cho người dùng đang hoạt động đã bật `emailPreferences.daily_digest`.
  Người không có việc nào cần chú ý thì bị bỏ qua. Job này **không idempotent**: gọi trùng trong ngày sẽ gửi
  email trùng, nên cron chỉ nên gọi một lần mỗi sáng và không tự gọi lại khi timeout. Khi chưa cấu hình gửi mail,
  job trả `{ sent: 0, reason, skipped: true }` và vẫn được ghi là một lần chạy thành công. Có cấu hình thì trả
  `{ processed, sent }`: số người dùng đã bật tùy chọn và số email gửi đi. Lỗi gửi cho một người chỉ được ghi log,
  không làm job thất bại.
- `/api/jobs/status` → `{ jobs: [{ name, schedule, staleAfterHours, lastRunAt, lastStatus, lastError, lastSuccessAt, stale }] }`.
  `stale` = chưa từng chạy thành công, hoặc lần thành công gần nhất cũ hơn `staleAfterHours` (3 giờ cho
  `recurring-tasks`, 30 giờ cho `workload-snapshot` và `daily-digest`).

### GET `/api/analytics/workload-history?from&to`

Mặc định 30 ngày gần nhất; `YYYY-MM-DD` theo giờ server. Phạm vi nhân sự giống các báo cáo analytics khác.

```json
{ "history": {
    "from": "...", "to": "...",
    "resources": [ { "_id": "...", "name": "...",
                     "points": [ { "date": "...", "workload": 32, "capacity": 40, "utilization": 80, "openTasks": 3 } ] } ],
    "totals": [ { "date": "...", "workload": 210.5, "capacity": 400 } ] } }
```

`workload` là đúng con số trang Utilization hiện **tại thời điểm chụp** (giờ của tuần cao điểm, việc đang mở).
Ngày job không chạy thì không có điểm: không nội suy, để khoảng trống lộ ra là job đã không chạy.

---

## Phụ lục: các endpoint KHÔNG tồn tại

Những đường dẫn sau từng xuất hiện ở bản tài liệu cũ nhưng **không có trong code** (đã kiểm chứng: trả 404):

| Đường dẫn cũ (sai) | Thay bằng |
|--------------------|-----------|
| `PUT /api/tasks/:id/assign` | `PUT /api/tasks/:id` với field `assignee` |
| `PUT /api/tasks/:id/status` | `PATCH /api/tasks/:id/status` |
| `GET /api/resources/:id/skills` | `GET /api/resources/:id` (skills nằm trong resource) |
| `GET /api/resources/:id/workload` | `GET /api/analytics/utilization` |
| `POST /api/optimization/run` | `POST /api/optimization/run/genetic\|csp\|hybrid` |
| `GET /api/optimization/:id/result` | `GET /api/optimization/:id` |
