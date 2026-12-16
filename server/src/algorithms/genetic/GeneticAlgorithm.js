/**
 * Genetic Algorithm - Tối ưu hóa phân bổ nhân sự
 *
 * Multi-objective optimization:
 *   1. Minimize workload variance (cân bằng khối lượng công việc)
 *   2. Maximize skill match (nhân sự phù hợp nhất với task)
 *   3. Minimize cost (tối thiểu chi phí)
 *   4. Avoid overallocation (không vượt quá capacity)
 *
 * Chromosome: Array of resource indices [taskIndex → resourceIndex]
 */

const {
  DEFAULT_WEIGHTS,
  buildSkillMatrix,
  computeMaxCost,
  prepareFitnessContext,
  computeFitness,
  computeMetrics,
  emptyMetrics,
  isResourceAvailableForTask,
  lockedAssigneeIndex,
  projectOf,
} = require('../scoring');

/**
 * Tốc độ hội tụ: thế hệ đầu tiên đạt 90% TỔNG MỨC CẢI THIỆN của cả lần chạy,
 * `best(g) − best(0) ≥ 0.9 · (best(cuối) − best(0))`. Không cải thiện gì thì 0.
 *
 * Không dùng "đạt 90% fitness cuối" theo nghĩa đen: fitness thế hệ 0 thường đã ≥ 0.9
 * lần fitness cuối, nên chỉ số đó gần như luôn bằng 0 và không phân biệt được gì.
 */
function convergenceGenerationOf(bestByGeneration) {
  const first = bestByGeneration[0];
  const gain = bestByGeneration[bestByGeneration.length - 1] - first;
  if (!(gain > 0)) return 0;
  return bestByGeneration.findIndex((f) => f - first >= 0.9 * gain);
}

class GeneticAlgorithm {
  constructor(options = {}) {
    this.populationSize = options.populationSize || 100;
    this.maxGenerations = options.maxGenerations || 500;
    this.crossoverRate = options.crossoverRate || 0.8;
    this.mutationRate = options.mutationRate || 0.1;
    this.elitismRate = options.elitismRate || 0.05;
    this.tournamentSize = options.tournamentSize || 5;
    this.stagnationLimit = options.stagnationLimit || 50;
    this.targetFitness = options.targetFitness || 0.95;

    this.weights = {
      workloadBalance: options.workloadWeight ?? DEFAULT_WEIGHTS.workloadBalance,
      skillMatch: options.skillWeight ?? DEFAULT_WEIGHTS.skillMatch,
      cost: options.costWeight ?? DEFAULT_WEIGHTS.cost,
      overallocation: options.overallocationWeight ?? DEFAULT_WEIGHTS.overallocation,
    };
  }

  /**
   * Run the genetic algorithm optimization
   * @param {Array} tasks - [{ _id, estimatedHours, requiredSkills: [{name, level, weight}] }]
   * @param {Array} resources - [{ _id, maxCapacity, fte, hourlyRate, skills: [{name, level}], currentWorkload }]
   * @param {Object} [options]
   * @param {Array<Array<number>>} [options.domains] - miền giá trị cho từng task
   *        (`domains[t] = [resourceIndex, ...]`). Dùng cho Hybrid: GA chỉ sinh và
   *        đột biến gen trong miền đã được CSP lọc. Bỏ qua tham số này thì GA
   *        chọn tự do trên toàn bộ nhân sự như trước.
   * @returns {Object} Best solution
   */
  async optimize(tasks, resources, { domains } = {}) {
    if (!tasks.length || !resources.length) {
      return this._emptyResult('Không có dữ liệu tasks hoặc resources');
    }

    const startTime = Date.now();
    const numTasks = tasks.length;
    const numResources = resources.length;

    const domainReport = this._resolveDomains(domains, numTasks, numResources, tasks, resources);
    this._domains = domainReport.domains;
    const isHybrid = domainReport.domains !== null;
    this._fallbackDomains = tasks.map((task) => {
      const lockedIdx = lockedAssigneeIndex(task, resources);
      if (lockedIdx >= 0) return [lockedIdx];
      const avail = [];
      for (let r = 0; r < numResources; r++) {
        if (isResourceAvailableForTask(resources[r], task)) avail.push(r);
      }
      return avail.length > 0 ? avail : null;
    });

    // Ma trận kiểm tra O(1) xem r có nằm trong domains[t] không (cho 2-opt swap của Hybrid)
    let domainAllowed = null;
    if (isHybrid) {
      domainAllowed = new Uint8Array(numTasks * numResources);
      for (let t = 0; t < numTasks; t++) {
        const offset = t * numResources;
        const dom = this._domains[t];
        for (let k = 0; k < dom.length; k++) {
          domainAllowed[offset + dom[k]] = 1;
        }
      }
    }

    // Precompute skill match matrix: skillMatrix[t][r] = match score 0..1
    const skillMatrix = buildSkillMatrix(tasks, resources);

    // Precompute max values for normalization
    const maxCost = computeMaxCost(tasks, resources);

    // Tiền tính toán cấu trúc tải tuần + khả dụng một lần cho toàn bộ quá trình tiến hóa
    const fitnessCtx = prepareFitnessContext(tasks, resources);

    // Tỷ lệ đột biến thích nghi theo quy mô bài toán: trên bài toán lớn (vd 100 tasks),
    // giữ 10%/gen sẽ phá ~10 gen mỗi cá thể con cùng lúc, ngăn hội tụ; giới hạn ~2 gen/cá thể.
    const baseMutationRate = numTasks > 20
      ? Math.min(this.mutationRate, 2 / numTasks)
      : this.mutationRate;

    // Initialize population (trong miền đã lọc nếu có; Hybrid kèm hạt giống khả thi đa mục tiêu)
    let population = this._initializePopulation(
      numTasks,
      numResources,
      isHybrid ? { tasks, resources, skillMatrix, fitnessCtx } : null
    );
    let fitnesses = population.map((ch) =>
      computeFitness(ch, tasks, resources, skillMatrix, maxCost, this.weights, fitnessCtx)
    );

    let bestIdx = 0;
    for (let i = 1; i < fitnesses.length; i++) {
      if (fitnesses[i] > fitnesses[bestIdx]) bestIdx = i;
    }
    let bestFitness = fitnesses[bestIdx];
    let bestChromosome = [...population[bestIdx]];
    let stagnation = 0;

    const convergenceHistory = [{ generation: 0, fitness: bestFitness }];
    // Fitness tốt nhất của MỌI thế hệ, chỉ để tính tốc độ hội tụ. `convergenceHistory`
    // chỉ lấy mỗi 10 thế hệ cho nhẹ response — tính trên nó thì sai tới 9 thế hệ.
    const bestByGeneration = [bestFitness];
    let lastGeneration = 0;

    // Evolution loop
    for (let gen = 1; gen <= this.maxGenerations; gen++) {
      const newPopulation = [];

      // Elitism: keep top N
      const eliteCount = Math.max(1, Math.floor(this.populationSize * this.elitismRate));
      const sorted = fitnesses
        .map((f, i) => ({ f, i }))
        .sort((a, b) => b.f - a.f);
      for (let i = 0; i < eliteCount; i++) {
        newPopulation.push([...population[sorted[i].i]]);
      }

      // Khi bắt đầu trì trệ, tăng nhẹ tỷ lệ đột biến để thoát cực trị địa phương
      const currentMutationRate = stagnation >= 15
        ? Math.min(this.mutationRate, baseMutationRate * 1.5)
        : baseMutationRate;

      // Fill rest with crossover + mutation
      while (newPopulation.length < this.populationSize) {
        const parent1 = this._tournamentSelection(population, fitnesses);
        const parent2 = this._tournamentSelection(population, fitnesses);

        let child1, child2;
        if (Math.random() < this.crossoverRate) {
          [child1, child2] = this._crossover(parent1, parent2);
        } else {
          child1 = [...parent1];
          child2 = [...parent2];
        }

        this._mutate(child1, numResources, currentMutationRate);
        this._mutate(child2, numResources, currentMutationRate);

        newPopulation.push(child1);
        if (newPopulation.length < this.populationSize) {
          newPopulation.push(child2);
        }
      }

      population = newPopulation;
      fitnesses = population.map((ch) =>
        computeFitness(ch, tasks, resources, skillMatrix, maxCost, this.weights, fitnessCtx)
      );

      let genBestIdx = 0;
      for (let i = 1; i < fitnesses.length; i++) {
        if (fitnesses[i] > fitnesses[genBestIdx]) genBestIdx = i;
      }
      const genBestFitness = fitnesses[genBestIdx];

      if (genBestFitness > bestFitness) {
        bestFitness = genBestFitness;
        bestChromosome = [...population[genBestIdx]];
        stagnation = 0;
      } else {
        stagnation++;
      }

      // Memetic Local Search (chỉ cho Hybrid): tinh chỉnh cục bộ nghiệm ưu tú nhất
      // tuyệt đối bên trong miền CSP (1-opt reassign ưu tiên sửa quá tải + 2-opt swap)
      if (isHybrid && (gen % 10 === 0 || gen === this.maxGenerations)) {
        const refined = this._localSearch(
          bestChromosome,
          bestFitness,
          tasks,
          resources,
          skillMatrix,
          maxCost,
          fitnessCtx,
          domainAllowed
        );
        if (refined.fitness > bestFitness + 1e-7) {
          bestFitness = refined.fitness;
          bestChromosome = refined.chromosome;
          population[0] = [...bestChromosome];
          fitnesses[0] = bestFitness;
          stagnation = 0;
        }
      }

      bestByGeneration.push(bestFitness);
      lastGeneration = gen;

      // Record every 10 generations or last
      if (gen % 10 === 0 || gen === this.maxGenerations) {
        convergenceHistory.push({ generation: gen, fitness: bestFitness });
      }

      // Termination conditions
      if (bestFitness >= this.targetFitness) break;
      if (stagnation >= this.stagnationLimit) break;
    }

    // Dừng sớm (trì trệ, đạt ngưỡng) thì thế hệ cuối không rơi vào mốc ghi ở trên.
    if (convergenceHistory[convergenceHistory.length - 1].generation !== lastGeneration) {
      convergenceHistory.push({ generation: lastGeneration, fitness: bestFitness });
    }

    // Build result
    const assignments = this._buildAssignments(bestChromosome, tasks, resources, skillMatrix);
    const metrics = {
      ...computeMetrics(bestChromosome, tasks, resources, skillMatrix),
      convergenceGeneration: convergenceGenerationOf(bestByGeneration),
    };

    return {
      success: true,
      assignments,
      fitness: Math.round(bestFitness * 10000) / 10000,
      // Thế hệ dừng THẬT. Trước đây lấy mốc ghi lịch sử cuối (bội số của 10), nên dừng
      // ở thế hệ 57 thì báo 50.
      generations: lastGeneration,
      convergenceHistory,
      metrics,
      executionTime: Date.now() - startTime,
      domainReduction: {
        restricted: domainReport.domains !== null,
        totalPairs: numTasks * numResources,
        feasiblePairs: domainReport.feasiblePairs,
        tasksReopened: domainReport.tasksReopened,
      },
      parameters: {
        populationSize: this.populationSize,
        maxGenerations: this.maxGenerations,
        crossoverRate: this.crossoverRate,
        mutationRate: this.mutationRate,
        weights: this.weights,
      },
    };
  }

  // ──────────────────────────────────────────────
  // Miền giá trị (Hybrid)
  // ──────────────────────────────────────────────

  /**
   * Chuẩn hóa miền giá trị nhận từ CSP.
   *
   * Task có miền rỗng — không nhân sự nào qua được H2/H3 — sẽ được mở lại toàn bộ
   * nhân sự, vì để rỗng thì GA không sinh nổi gen nào cho task đó. Số lần mở lại
   * được trả về để bên gọi báo cho người dùng thay vì im lặng bỏ qua ràng buộc.
   */
  _resolveDomains(domains, numTasks, numResources) {
    const allResources = Array.from({ length: numResources }, (_, i) => i);
    if (!Array.isArray(domains) || !domains.length) {
      return { domains: null, tasksReopened: 0, feasiblePairs: numTasks * numResources };
    }

    let tasksReopened = 0;
    let feasiblePairs = 0;

    const resolved = Array.from({ length: numTasks }, (_, t) => {
      const domain = domains[t];
      const usable = Array.isArray(domain) && domain.length
        ? domain.filter((r) => r >= 0 && r < numResources)
        : [];

      if (!usable.length) {
        tasksReopened++;
        feasiblePairs += numResources;
        return allResources;
      }
      feasiblePairs += usable.length;
      return usable;
    });

    return { domains: resolved, tasksReopened, feasiblePairs };
  }

  /** Một resource index ngẫu nhiên hợp lệ cho task `t`. */
  _randomResourceFor(t, numResources) {
    const domain = this._domains?.[t] || this._fallbackDomains?.[t];
    if (domain?.length) return domain[Math.floor(Math.random() * domain.length)];
    return Math.floor(Math.random() * numResources);
  }

  // ──────────────────────────────────────────────
  // Population
  // ──────────────────────────────────────────────
  _initializePopulation(numTasks, numResources, seedCtx = null) {
    const pop = [];

    // Hybrid (Memetic CSP → GA): gieo 3 hạt giống khả thi đa mục tiêu (cân bằng,
    // tối ưu chi phí, giảm chuyển ngữ cảnh S3) tuyệt đối nằm trong domains[t].
    // Phần còn lại vẫn khởi tạo ngẫu nhiên để giữ đa dạng di truyền.
    if (seedCtx && this.populationSize >= 6 && numTasks >= 2) {
      const profiles = ['balanced', 'cost', 'continuity'];
      for (const profile of profiles) {
        pop.push(this._buildConstructiveSeed(seedCtx, profile));
      }
    }

    while (pop.length < this.populationSize) {
      const chromosome = new Array(numTasks);
      for (let t = 0; t < numTasks; t++) {
        chromosome[t] = this._randomResourceFor(t, numResources);
      }
      pop.push(chromosome);
    }
    return pop;
  }

  /**
   * Tạo một cá thể hạt giống hợp lệ hoàn toàn bên trong miền CSP (`this._domains`).
   * Xếp task cố định (miền 1 phần tử) trước, sau đó xếp task nặng trước + ưu tiên miền hẹp (MRV),
   * theo dõi tải tuần cao điểm thời gian thực để tránh quá tải ngay từ thế hệ 0.
   */
  _buildConstructiveSeed({ tasks, resources, skillMatrix, fitnessCtx }, profile) {
    const {
      numTasks,
      numResources,
      numWeeks,
      taskWeekIdx,
      taskWeekHrs,
      taskUnsched,
      taskEfforts,
      baseWeekLoads,
      baseUnsched,
      capacities,
      rates,
      availMatrix,
    } = fitnessCtx;

    const chromosome = new Array(numTasks);
    const weekLoads = new Float64Array(baseWeekLoads);
    const unsched = new Float64Array(baseUnsched);
    const currentPeak = new Float64Array(numResources);
    const totalHours = new Float64Array(numResources);

    let maxRate = 1;
    for (let r = 0; r < numResources; r++) {
      if (rates[r] > maxRate) maxRate = rates[r];
      let peak = unsched[r];
      const offset = r * numWeeks;
      for (let w = 0; w < numWeeks; w++) {
        if (weekLoads[offset + w] > peak) peak = weekLoads[offset + w];
      }
      currentPeak[r] = peak;
    }

    let totalTaskEffort = 0;
    for (let t = 0; t < numTasks; t++) totalTaskEffort += taskEfforts[t];
    const targetAvgHours = Math.max(1, totalTaskEffort / numResources);

    const resourceProjects = profile === 'continuity'
      ? resources.map((r) => new Set(((r && r.committedTasks) || []).map(projectOf).filter(Boolean)))
      : null;

    const order = Array.from({ length: numTasks }, (_, i) => i).sort((a, b) => {
      const lenA = this._domains[a].length;
      const lenB = this._domains[b].length;
      if (lenA === 1 && lenB !== 1) return -1;
      if (lenB === 1 && lenA !== 1) return 1;
      if (taskEfforts[b] !== taskEfforts[a]) return taskEfforts[b] - taskEfforts[a];
      return lenA - lenB;
    });

    for (let idx = 0; idx < order.length; idx++) {
      const t = order[idx];
      const dom = this._domains[t];
      const wIdxs = taskWeekIdx[t];
      const wHrs = taskWeekHrs[t];
      const u = taskUnsched[t];
      const effort = taskEfforts[t];
      const taskProj = resourceProjects ? projectOf(tasks[t]) : null;

      let bestR = dom[0];
      if (dom.length > 1) {
        let bestScore = -Infinity;
        const availRow = t * numResources;

        for (let d = 0; d < dom.length; d++) {
          const r = dom[d];
          let projectedPeak = currentPeak[r];
          const offset = r * numWeeks;
          for (let k = 0; k < wIdxs.length; k++) {
            const nextLoad = weekLoads[offset + wIdxs[k]] + wHrs[k];
            if (nextLoad > projectedPeak) projectedPeak = nextLoad;
          }
          if (u > 0) {
            const nextU = unsched[r] + u;
            if (nextU > projectedPeak) projectedPeak = nextU;
          }

          const cap = capacities[r];
          const headroom = cap > 0 ? Math.max(-1, 1 - projectedPeak / cap) : -1;
          const hoursBalance = Math.max(-1, 1 - (totalHours[r] + effort) / (targetAvgHours * 1.5));
          const overloadPenalty = projectedPeak > cap
            ? 1.5 + (projectedPeak - cap) / Math.max(cap, 1)
            : 0;
          const unavailPenalty = availMatrix[availRow + r] ? 0 : 2.0;
          const skill = skillMatrix[t][r];
          const costNorm = 1 - rates[r] / maxRate;

          let score;
          if (profile === 'cost') {
            score = 0.42 * skill + 0.28 * costNorm + 0.30 * headroom - overloadPenalty - unavailPenalty;
          } else if (profile === 'continuity') {
            const sameProj = taskProj && resourceProjects[r].has(taskProj) ? 1 : 0;
            score =
              0.42 * skill +
              0.33 * (0.7 * headroom + 0.3 * hoursBalance) +
              0.15 * sameProj +
              0.10 * costNorm -
              overloadPenalty -
              unavailPenalty;
          } else {
            score =
              this.weights.skillMatch * skill +
              this.weights.workloadBalance * (0.75 * headroom + 0.25 * hoursBalance) +
              this.weights.cost * costNorm -
              overloadPenalty -
              unavailPenalty;
          }

          if (score > bestScore) {
            bestScore = score;
            bestR = r;
          }
        }
      }

      chromosome[t] = bestR;
      const offset = bestR * numWeeks;
      for (let k = 0; k < wIdxs.length; k++) {
        const nextLoad = weekLoads[offset + wIdxs[k]] + wHrs[k];
        weekLoads[offset + wIdxs[k]] = nextLoad;
        if (nextLoad > currentPeak[bestR]) currentPeak[bestR] = nextLoad;
      }
      if (u > 0) {
        unsched[bestR] += u;
        if (unsched[bestR] > currentPeak[bestR]) currentPeak[bestR] = unsched[bestR];
      }
      totalHours[bestR] += effort;
      if (taskProj && resourceProjects) resourceProjects[bestR].add(taskProj);
    }

    return chromosome;
  }

  /**
   * Tính tổng số giờ vượt ngưỡng capacity và số người quá tải từ `fitnessCtx.peakBuf`
   * (sau khi vừa gọi `computeFitness(..., fitnessCtx)`).
   */
  _overflowStats(fitnessCtx) {
    const { peakBuf, capacities, numResources } = fitnessCtx;
    let overCount = 0;
    let totalExcess = 0;
    for (let r = 0; r < numResources; r++) {
      const excess = peakBuf[r] - capacities[r];
      if (excess > 0) {
        overCount++;
        totalExcess += excess;
      }
    }
    return { overCount, totalExcess };
  }

  /**
   * Memetic Local Search (tinh chỉnh cục bộ trong miền CSP cho Hybrid):
   *   1. 1-opt Reassignment: ưu tiên chuyển task khỏi nhân sự quá tải hoặc cải thiện trực tiếp Fitness.
   *   2. 2-opt Pairwise Swap: hoán đổi cặp task (t1, t2) khi cả hai đều hợp lệ trong miền của nhau.
   *   Ràng buộc an toàn: không bao giờ dồn thêm giờ lên nhân sự đang quá tải trừ khi giảm số người quá tải.
   */
  _localSearch(chromosome, currentFitness, tasks, resources, skillMatrix, maxCost, fitnessCtx, domainAllowed) {
    const numTasks = chromosome.length;
    const numResources = resources.length;
    const cand = [...chromosome];
    let bestFit = currentFitness;

    // Đảm bảo peakBuf của fitnessCtx phản ánh đúng nghiệm hiện tại
    computeFitness(cand, tasks, resources, skillMatrix, maxCost, this.weights, fitnessCtx);
    let { overCount: bestOverCount, totalExcess: bestExcess } = this._overflowStats(fitnessCtx);

    const isAcceptableMove = (nextFit) => {
      if (nextFit <= bestFit + 1e-7) return false;
      const stats = this._overflowStats(fitnessCtx);
      // Chặn hiệu ứng "dồn rác": không tăng tổng giờ quá tải nếu không giảm được số người quá tải
      if (stats.overCount >= bestOverCount && stats.totalExcess > bestExcess + 1e-6) {
        return false;
      }
      bestFit = nextFit;
      bestOverCount = stats.overCount;
      bestExcess = stats.totalExcess;
      return true;
    };

    // Pha 1: 1-opt Reassignment (tối đa 2 lượt quét, dừng sớm khi không còn cải thiện)
    const { peakBuf, capacities, taskEfforts } = fitnessCtx;
    const taskOrder = Array.from({ length: numTasks }, (_, i) => i).sort((a, b) => {
      const overA = peakBuf[cand[a]] > capacities[cand[a]] ? 1 : 0;
      const overB = peakBuf[cand[b]] > capacities[cand[b]] ? 1 : 0;
      if (overB !== overA) return overB - overA;
      return taskEfforts[b] - taskEfforts[a];
    });

    for (let pass = 0; pass < 2; pass++) {
      let improved = false;
      for (let idx = 0; idx < numTasks; idx++) {
        const t = taskOrder[idx];
        const dom = this._domains[t];
        if (!dom || dom.length <= 1) continue;

        const origR = cand[t];
        let bestR = origR;
        for (let d = 0; d < dom.length; d++) {
          const r = dom[d];
          if (r === origR) continue;
          cand[t] = r;
          const f = computeFitness(cand, tasks, resources, skillMatrix, maxCost, this.weights, fitnessCtx);
          if (isAcceptableMove(f)) {
            bestR = r;
            improved = true;
          }
        }
        cand[t] = bestR;
      }
      if (!improved) break;
    }

    // Pha 2: 2-opt Pairwise Swap giới hạn ngân sách trên nhóm task có đòn bẩy cao nhất
    if (domainAllowed && numTasks >= 2) {
      computeFitness(cand, tasks, resources, skillMatrix, maxCost, this.weights, fitnessCtx);
      ({ overCount: bestOverCount, totalExcess: bestExcess } = this._overflowStats(fitnessCtx));
      const hotLimit = Math.min(numTasks, 28);
      const hotTasks = Array.from({ length: numTasks }, (_, t) => ({
        t,
        priority:
          (peakBuf[cand[t]] > capacities[cand[t]] ? 10 : 0) +
          (capacities[cand[t]] > 0 ? peakBuf[cand[t]] / capacities[cand[t]] : 0) +
          (1 - skillMatrix[t][cand[t]]),
      }))
        .sort((a, b) => b.priority - a.priority)
        .slice(0, hotLimit)
        .map((x) => x.t);

      let evals = 0;
      const maxSwapEvals = 180;
      outer: for (let a = 0; a < hotTasks.length; a++) {
        const t1 = hotTasks[a];
        if (this._domains[t1].length <= 1) continue;
        for (let b = a + 1; b < hotTasks.length; b++) {
          if (evals >= maxSwapEvals) break outer;
          const t2 = hotTasks[b];
          const r1 = cand[t1];
          const r2 = cand[t2];
          if (r1 === r2) continue;
          if (!domainAllowed[t1 * numResources + r2] || !domainAllowed[t2 * numResources + r1]) {
            continue;
          }

          cand[t1] = r2;
          cand[t2] = r1;
          const f = computeFitness(cand, tasks, resources, skillMatrix, maxCost, this.weights, fitnessCtx);
          evals++;
          if (!isAcceptableMove(f)) {
            cand[t1] = r1;
            cand[t2] = r2;
          }
        }
      }
    }

    return { chromosome: cand, fitness: bestFit };
  }

  // Fitness và metrics dùng chung với CSP — xem ../scoring.js

  // ──────────────────────────────────────────────
  // Selection: Tournament
  // ──────────────────────────────────────────────
  _tournamentSelection(population, fitnesses) {
    let bestIdx = Math.floor(Math.random() * population.length);
    for (let i = 1; i < this.tournamentSize; i++) {
      const idx = Math.floor(Math.random() * population.length);
      if (fitnesses[idx] > fitnesses[bestIdx]) {
        bestIdx = idx;
      }
    }
    return [...population[bestIdx]];
  }

  // ──────────────────────────────────────────────
  // Crossover: Uniform
  //
  // Chỉ hoán đổi gen giữa hai cha mẹ tại cùng vị trí, mà gen tại vị trí t của cả
  // hai đều đã nằm trong domains[t], nên con sinh ra luôn hợp lệ — không cần sửa lại.
  // ──────────────────────────────────────────────
  _crossover(parent1, parent2) {
    const child1 = [];
    const child2 = [];
    for (let i = 0; i < parent1.length; i++) {
      if (Math.random() < 0.5) {
        child1.push(parent1[i]);
        child2.push(parent2[i]);
      } else {
        child1.push(parent2[i]);
        child2.push(parent1[i]);
      }
    }
    return [child1, child2];
  }

  // ──────────────────────────────────────────────
  // Mutation: Random Reassignment (trong miền của task đó)
  // ──────────────────────────────────────────────
  _mutate(chromosome, numResources, rate = this.mutationRate) {
    for (let i = 0; i < chromosome.length; i++) {
      const domain = this._domains?.[i] || this._fallbackDomains?.[i];
      if (domain && domain.length <= 1) continue;
      if (Math.random() < rate) {
        chromosome[i] = this._randomResourceFor(i, numResources);
      }
    }
  }

  // ──────────────────────────────────────────────
  // Build result assignments
  // ──────────────────────────────────────────────
  _buildAssignments(chromosome, tasks, resources, skillMatrix) {
    return chromosome.map((rIdx, tIdx) => ({
      task: tasks[tIdx]._id,
      taskTitle: tasks[tIdx].title,
      resource: resources[rIdx]._id,
      resourceName: resources[rIdx].userName || resources[rIdx].position,
      skillMatch: Math.round(skillMatrix[tIdx][rIdx] * 100),
      estimatedHours: tasks[tIdx].estimatedHours || 0,
    }));
  }

  _emptyResult(message) {
    return {
      success: false,
      message,
      assignments: [],
      fitness: 0,
      generations: 0,
      convergenceHistory: [],
      metrics: emptyMetrics(),
      executionTime: 0,
    };
  }
}

module.exports = GeneticAlgorithm;
