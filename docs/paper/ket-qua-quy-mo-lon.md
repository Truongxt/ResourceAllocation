# Thực nghiệm ở quy mô lớn (đo ngày 20/12/2026)

Máy đo: Windows 11, Intel Core i5-13500H (12 nhân, 16 luồng), RAM 15,6 GB, Node.js 20.19, MongoDB cục bộ. Nội dung này là bản đầy đủ của mục 4.6.3 trong báo cáo; số liệu hiện hành nằm ở báo cáo, tệp này giữ lệnh chạy và số thô để đối chiếu.

## 1. Thuật toán (Greedy, CSP, GA, Hybrid)

```
node docs/paper/run-scale-benchmark.js 500x100 10          # <việc>x<người> <số bộ>, GA 80/250 như báo cáo
GA_PROFILE=default node docs/paper/run-scale-benchmark.js 500x100 5   # GA 100/500 như mặc định của API
node docs/paper/run-scale-benchmark.js --analyze            # bảng tổng hợp từ docs/paper/scale-results/
```

Dữ liệu sinh bởi `server/src/algorithms/benchmark/datasetGenerator.js`, seed cố định. Mỗi cỡ 10 bộ (cỡ 1.000 × 100 chỉ 6 bộ; hồ sơ GA mặc định chỉ 4 đến 5 bộ). Kết quả thô: `docs/paper/scale-results/out-<việc>x<người>.json`, hồ sơ mặc định là `out-default-*.json`.

Tỉ lệ 5 việc mỗi người (fitness trung bình; CSP chỉ tính bộ giải được):

| Cỡ | Greedy | CSP | GA | Hybrid | Thời gian Hybrid |
|---|---|---|---|---|---|
| 100 × 20 | 0,865 | 0,845 (6/10) | 0,821 | 0,881 | 0,19 s |
| 250 × 50 | 0,883 | 0,856 (8/10) | 0,799 | 0,892 | 1,0 s |
| 500 × 100 | 0,888 | 0,864 (7/10) | 0,755 | 0,897 | 5,5 s |
| 750 × 150 | 0,890 | 0,868 (9/10) | 0,732 | 0,899 | 18 s |
| 1.000 × 200 | 0,892 | 0,871 (8/10) | 0,711 | 0,900 | 49 s |

Hybrid thỏa H2 ở 10/10 bộ mọi cỡ và H1 ở 9 đến 10 bộ; GA không bộ nào thỏa H2 và từ 250 × 50 không bộ nào thỏa H1. Greedy chỉ kém Hybrid khoảng 0,01 fitness ở cỡ lớn nhưng nhanh gấp khoảng 115 lần.

Dữ liệu quá tải (hơn sức chứa tuần): 500 × 60 (8,3 việc mỗi người) và 1.000 × 100 (10 việc mỗi người) khiến không phương pháp nào thỏa H1 và CSP không giải được; đó là mật độ việc chứ không phải quy mô.

## 2. Toàn hệ thống qua API

Cần MongoDB và database có tên kết thúc bằng `_test`. Từ thư mục `server/`, sau khi seed và bật server trên cổng `TEST_PORT`:

```
node tests/load-scale.mjs 200 1000 20            # <nhân sự> <việc> <dự án>
node tests/load-scale.mjs 200 1000 20 --probe    # đo độ trễ /api/health trong lúc GA đang chạy
```

Script nạp dữ liệu tổng hợp thẳng vào database test (5 việc mỗi người, mỗi người 3 kỹ năng, mỗi việc 1 đến 2 kỹ năng), rồi gọi các API chính và in thời gian. Không nằm trong `npm test`. Mốc 200 × 1.000: danh sách phân trang 90 đến 240 ms; Hybrid 99 s (107 s với tham số mặc định); xem trước 1,4 s; áp dụng 12 s; hoàn tác 7 s. Với `--probe`: năm yêu cầu `/api/health` gửi trong lúc GA chạy 3,4 s đều chỉ được trả lời vào khoảng giây thứ 3,3.

## 3. Hạn chế

Một máy; 10 bộ mỗi cỡ; API đo một lần mỗi mốc; dữ liệu tổng hợp; không có nhiều người dùng đồng thời; chưa đo trực tiếp việc server bị treo khi chạy Hybrid (chỉ đo với GA).
