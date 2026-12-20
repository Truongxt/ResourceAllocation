// CLS-05 — Tối ưu hóa phân bổ (UC-12, UC-13, UC-15, UC-32…UC-36)
module.exports = {
  name: 'cls05-toi-uu', title: '', y0: 20,
  classes: [
    { id: 'Report', name: 'Report', minW: 230, color: 'core', at: { x: 20, y: 20 }, attrs: ['- reportType: String', '- period: String', '- generatedAt: Date'], ops: ['+ generateDashboard(): Report', '+ resultsByPerson(user): Report', '+ export(format): File'] },
    { id: 'OptimizationRun', name: 'OptimizationRun', minW: 230, color: 'core', at: { x: 20, y: 196 }, attrs: ['- algorithm: String', '- status: String', '- fitness: Number', '- executionTime: Number', '- isApplied: Boolean', '- isRolledBack: Boolean'], ops: ['+ start(algorithm, params): void', '+ preview(): Assignment[]', '+ compareWith(run): Report', '+ apply(): void', '+ rollback(): void'] },
    { id: 'Assignment', name: 'Assignment', minW: 230, color: 'embedded', at: { x: 20, y: 476 }, attrs: ['- estimatedHours: Number', '- skillMatch: Number'], ops: [] },
    { id: 'Task', name: 'Task', stereo: 'xem CLS-03', color: 'ref', at: { x: 20, y: 630 }, attrs: [], ops: [] },
    { id: 'Resource', name: 'Resource', stereo: 'xem CLS-04', color: 'ref', at: { x: 150, y: 630 }, attrs: [], ops: [] },
    { id: 'BenchmarkRunner', name: 'BenchmarkRunner', minW: 230, color: 'core', at: { x: 316, y: 130 }, attrs: ['- datasetSize: Number'], ops: ['+ generateDataset(): Dataset', '+ runComparison(): Report'] },
    { id: 'OptimizationAlgorithm', name: 'OptimizationAlgorithm', italic: true, minW: 230, color: 'algo', at: { x: 316, y: 268 }, attrs: ['- weights: Object'], ops: ['+ optimize(problem): Solution'] },
    { id: 'GeneticAlgorithm', name: 'GeneticAlgorithm', minW: 230, color: 'algo', at: { x: 316, y: 380 }, attrs: ['- populationSize: Number', '- maxGenerations: Number', '- crossoverRate: Number', '- mutationRate: Number'], ops: ['+ optimize(problem): Solution', '- crossover(): Number[]', '- mutate(): Number[]'] },
    { id: 'CSPSolver', name: 'CSPSolver', minW: 230, color: 'algo', at: { x: 316, y: 572 }, attrs: ['- timeout: Number', '- minSkillMatchThreshold: Number'], ops: ['+ solve(tasks, resources): CSPResult', '+ buildFeasibleDomains(): Domain[]'] },
    { id: 'GreedyAllocator', name: 'GreedyAllocator', minW: 230, color: 'algo', at: { x: 316, y: 716 }, attrs: [], ops: ['+ optimize(problem): Solution'] },
  ],
  columns: [],
  edges: [
    { from: 'OptimizationRun', fs: 'T', to: 'Report', ts: 'B', align: true, kind: 'dep', name: '«so sánh»' },
    { from: 'OptimizationRun', fs: 'B', to: 'Assignment', ts: 'T', align: true, kind: 'comp', name: 'kết quả', sm: '1', tm: '0..*' },
    { from: 'Assignment', fs: 'B', fa: 0.15, to: 'Task', ts: 'T', align: true, kind: 'nav', sm: '*', tm: '1' },
    { from: 'Assignment', fs: 'B', fa: 0.85, to: 'Resource', ts: 'T', align: true, kind: 'nav', sm: '*', tm: '1' },
    { from: 'OptimizationRun', fs: 'R', to: 'OptimizationAlgorithm', ts: 'L', align: true, kind: 'nav', name: 'dùng', sm: '*', tm: '1' },
    { from: 'BenchmarkRunner', fs: 'B', to: 'OptimizationAlgorithm', ts: 'T', align: true, kind: 'dep', name: 'chạy' },
    { from: 'GeneticAlgorithm', fs: 'R', fa: 0.5, to: 'OptimizationAlgorithm', ts: 'R', ta: 0.5, pts: [[570, 456], [570, 304]], kind: 'gen' },
    { from: 'GreedyAllocator', fs: 'R', fa: 0.5, to: 'OptimizationAlgorithm', ts: 'R', ta: 0.5, pts: [[570, 752], [570, 304]], kind: 'gen' },
    { from: 'GeneticAlgorithm', fs: 'B', to: 'CSPSolver', ts: 'T', align: true, kind: 'dep', name: 'miền khả thi (Hybrid)' },
  ],
  notes: [],
};
