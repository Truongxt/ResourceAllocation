const rows = [
  ['Phân công', 'Gợi ý bằng GA và CSP', 'Giao việc trong dự án', 'Gán thành viên vào thẻ'],
  ['Tiến độ', 'Gantt và đường găng', 'Timeline và sprint', 'Bảng và danh sách'],
  ['Nguồn lực', 'Kỹ năng và định mức tuần', 'Lập kế hoạch theo nhóm', 'Thành viên và hạn chót'],
];

export default function LandingComparison() {
  return (
    <section id="comparison" className="ow-section">
      <h2>So sánh cách quản lý công việc</h2>
      <div className="ow-comparison" tabIndex={0} role="region" aria-label="So sánh OptiWork, Jira và Trello">
        <table>
          <thead><tr><th>Quy trình</th><th>OptiWork</th><th>Jira</th><th>Trello</th></tr></thead>
          <tbody>{rows.map(([label, ...values]) => (
            <tr key={label}><th scope="row">{label}</th>{values.map(value => <td key={value}>{value}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
      <p>Với OptiWork, quản lý có thể lập kế hoạch trên web và thành viên theo dõi công việc trên ứng dụng di động.</p>
    </section>
  );
}
