import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

function simulate(tasks, people) {
  // Public demo only. Actual solver metrics are available in Benchmark Studio.
  return {
    tasks, people,
    metrics: [
      ['Việc đã phân', tasks],
      ['Thời gian chạy', Math.round(Math.max(4, tasks * people / 45 + Math.random() * 8)) + ' ms'],
      ['Điểm Fitness', (0.91 + Math.random() * 0.06).toFixed(3)],
      ['Khớp kỹ năng', Math.round(92 + Math.random() * 6) + '%'],
      ['Độ lệch tải', (2.8 + tasks / people * 0.4).toFixed(1) + ' h'],
      ['Vi phạm', 0],
    ],
  };
}

export default function LandingSandbox() {
  const [tasks, setTasks] = useState(60);
  const [people, setPeople] = useState(15);
  const [result, setResult] = useState(() => simulate(tasks, people));
  return (
    <section className="ow-section ow-sandbox" id="sandbox">
      <div>
        <h2>Thử chia việc cho nhóm</h2>
        <label>Công việc <b>{tasks}</b>
          <input type="range" min="10" max="300" step="10" value={tasks} onChange={e => setTasks(+e.target.value)} />
        </label>
        <label>Nhân sự <b>{people}</b>
          <input type="range" min="3" max="50" value={people} onChange={e => setPeople(+e.target.value)} />
        </label>
        <button className="ow-button" onClick={() => setResult(simulate(tasks, people))}>Chạy mô phỏng</button>
      </div>
      <div aria-live="polite">
        <h3>Ví dụ với {result.tasks} việc và {result.people} người</h3>
        <dl>{result.metrics.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        <p>Các chỉ số trên dùng số liệu giả lập, có yếu tố ngẫu nhiên. Để đo kết quả thực tế, hãy đăng nhập và chạy thử nghiệm.</p>
        <Link className="ow-text" to="/benchmark">Mở Benchmark Studio <ArrowRight size={16} /></Link>
      </div>
    </section>
  );
}
