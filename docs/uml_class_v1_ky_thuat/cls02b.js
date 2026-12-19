// CLS-02B — Tầng nghiệp vụ (server): bộ tối ưu hóa phân bổ nhân sự
module.exports = {
  name: 'cls02b-tang-nghiep-vu-toi-uu',
  title: '',
  bottom: 90,
  frames: [
    { label: 'Điều phối tối ưu hóa', ids: ['OptimizeScope', 'OptimizationController', 'OptimizationPreviewService', 'BenchmarkRunner'], fill: '#f0fdf4' },
    { label: 'Bộ giải', ids: ['CSPSolver', 'GeneticAlgorithm', 'GreedyAllocator', 'Scoring'], fill: '#fdf2f8' },
  ],
  classes: [
    { id: 'OptimizeScope', name: 'OptimizeScope', stereo: 'service', color: 'service', at: { x: 20, y: 60 }, attrs: [], ops: ['resolveOptimizeScope(): Promise<Scope>', 'projectScopeError(): String', 'resultScopeError(): String'] },
    { id: 'OptimizationController', name: 'OptimizationController', stereo: 'controller', color: 'controller', at: { x: 380, y: 60 }, attrs: [], ops: ['runGeneticAlgorithm(): Promise<void>', 'runCSPSolver(): Promise<void>', 'runHybrid(): Promise<void>', 'getResultPreview(): Promise<void>', 'applyResult(): Promise<void>', 'rollbackResult(): Promise<void>', 'runBenchmark(): Promise<void>', 'getOptimizationReadiness(): Promise<void>'] },
    { id: 'OptimizationPreviewService', name: 'OptimizationPreviewService', stereo: 'service', color: 'service', at: { x: 760, y: 60 }, attrs: [], ops: ['buildOptimizationPreview(): Object', 'loadOptimizationPreview(): Promise<Object>'] },
    { id: 'BenchmarkRunner', name: 'BenchmarkRunner', stereo: 'service', color: 'service', at: { x: 760, y: 190 }, attrs: [], ops: ['runComparativeBenchmark(): Promise<Object>', 'generateBenchmarkDataset(): Object'] },
    { id: 'CSPSolver', name: 'CSPSolver', stereo: 'algorithm', color: 'algo', at: { x: 20, y: 430 }, attrs: ['maxIterations: Number', 'timeout: Number', 'minSkillMatchThreshold: Number', 'weights: Object'], ops: ['solve(tasks, resources): Promise<Result>', 'buildFeasibleDomains(): Number[][]', '- nodeConsistency(): void', '- arcConsistency(): Boolean', '- backtrack(): Boolean', '- orderCandidates(): Number[]'] },
    { id: 'GeneticAlgorithm', name: 'GeneticAlgorithm', stereo: 'algorithm', color: 'algo', at: { x: 400, y: 430 }, attrs: ['populationSize: Number', 'maxGenerations: Number', 'crossoverRate: Number', 'mutationRate: Number', 'elitismRate: Number', 'tournamentSize: Number', 'stagnationLimit: Number'], ops: ['optimize(tasks, resources, opts): Promise<Result>', '- tournamentSelection(): Number[]', '- crossover(): Number[]', '- mutate(): Number[]', '- localSearch(): Number[]'] },
    { id: 'GreedyAllocator', name: 'GreedyAllocator', stereo: 'algorithm', color: 'algo', at: { x: 820, y: 430 }, attrs: ['weights: Object'], ops: ['optimize(tasks, resources): Result'] },
    { id: 'Scoring', name: 'Scoring', stereo: 'module', color: 'algo', at: { x: 400, y: 790 }, attrs: ['DEFAULT_WEIGHTS: Object'], ops: ['buildSkillMatrix(): Number[][]', 'computeSkillMatch(): Number', 'computeWorkloads(): Number[]', 'prepareFitnessContext(): Object', 'isResourceAvailableForTask(): Boolean'] },
  ],
  columns: [],
  edges: [
    { from: 'OptimizationController', fs: 'L', fa: 0.12, to: 'OptimizeScope', ts: 'R', ta: 0.2, kind: 'dep', name: 'phạm vi' },
    { from: 'OptimizationController', fs: 'R', fa: 0.12, to: 'OptimizationPreviewService', ts: 'L', ta: 0.2, kind: 'dep', name: 'xem trước' },
    { from: 'OptimizationController', fs: 'R', fa: 0.6, to: 'BenchmarkRunner', ts: 'L', ta: 0.5, kind: 'dep', name: 'đối sánh' },
    { from: 'OptimizationController', fs: 'B', fa: 0.12, to: 'CSPSolver', ts: 'T', align: true, kind: 'dep', my: 400 },
    { from: 'OptimizationController', fs: 'B', fa: 0.5, to: 'GeneticAlgorithm', ts: 'T', align: true, kind: 'dep', name: 'GA / Hybrid' },
    { from: 'OptimizationController', fs: 'B', fa: 0.88, to: 'GreedyAllocator', ts: 'T', align: true, kind: 'dep', my: 400 },
    { from: 'CSPSolver', fs: 'R', fa: 0.3, to: 'GeneticAlgorithm', ts: 'L', ta: 0.3, kind: 'dep', name: 'miền khả thi (Hybrid)' },
    { from: 'GeneticAlgorithm', fs: 'B', to: 'Scoring', ts: 'T', align: true, kind: 'dep', name: 'chấm điểm' },
    { from: 'CSPSolver', fs: 'B', fa: 0.5, to: 'Scoring', ts: 'L', ta: 0.4, kind: 'dep' },
    { from: 'GreedyAllocator', fs: 'B', fa: 0.5, to: 'Scoring', ts: 'R', ta: 0.4, kind: 'dep' },
  ],
  notes: [{ x: 20, y: 1030, text: 'Ký hiệu: + public · - private (hàm nội bộ có tiền tố _ trong mã nguồn).' }, { x: 20, y: 1010, text: 'Hybrid CSP→GA: CSPSolver.buildFeasibleDomains() tạo miền khả thi rồi truyền cho GeneticAlgorithm.optimize(…, {domains}). BenchmarkRunner chạy cả bốn thuật toán (Greedy, CSP, GA, Hybrid) trên cùng một bộ dữ liệu.' }],
};
