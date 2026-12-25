const out = {};
for (const dbn of ['resource_allocation', 'resource_allocation_demo']) {
  const d = db.getSiblingDB(dbn);
  for (const c of d.getCollectionNames()) {
    const r = d.getCollection(c).aggregate([{ $project: { kv: { $objectToArray: '$$ROOT' } } }, { $unwind: '$kv' }, { $group: { _id: { k: '$kv.k', t: { $type: '$kv.v' } }, n: { $sum: 1 } } }]).toArray();
    out[c] = out[c] || {}; for (const x of r) { (out[c][x._id.k] = out[c][x._id.k] || new Set()).add(x._id.t); }
  }
}
const o = {}; for (const c in out) { o[c] = {}; for (const k in out[c]) o[c][k] = [...out[c][k]]; }
print(JSON.stringify(o));
