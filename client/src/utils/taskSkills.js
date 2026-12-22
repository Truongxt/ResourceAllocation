import resourceService from '../services/resourceService';

// Match the optimizer: a previous manager rating still counts during reassessment.
export const isApprovedSkill = (skill) =>
  skill?.evaluationStatus === 'approved' || Boolean(skill?.managerLevel);

export function approvedSkillOptions(resources) {
  const names = new Map();
  for (const resource of resources) {
    if (resource.isActive === false) continue;
    for (const skill of resource.skills || []) {
      if (!isApprovedSkill(skill)) continue;
      const name = skill.name?.trim();
      if (name && !names.has(name.toLowerCase())) names.set(name.toLowerCase(), name);
    }
  }
  return [...names.values()].sort((a, b) => a.localeCompare(b, 'vi')).map(value => ({ value, label: value }));
}

// The resource API scopes the results to the current user and caps a page at 100.
export async function loadTaskResources(params = {}) {
  const query = { ...params, limit: 100, sort: '-createdAt -_id' };
  const { data } = await resourceService.getAll(query);
  const resources = [...(data.data.resources || [])];
  for (let page = 2; page <= (data.pagination?.pages || 1); page++) {
    const next = await resourceService.getAll({ ...query, page });
    resources.push(...next.data.data.resources);
  }
  return resources;
}
