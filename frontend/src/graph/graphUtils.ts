import { GraphLink, GraphNode } from '../types/graph.js';

/**
 * Resolve a link endpoint to its node id.
 *
 * Links arrive from the API with `source`/`target` as id strings, but
 * 3d-force-graph replaces them with the resolved GraphNode objects once the
 * data is loaded. Callers that only need the id should go through here rather
 * than open-coding the check.
 */
export function endpointId(endpoint: string | GraphNode): string {
  return typeof endpoint === 'object' ? endpoint.id : endpoint;
}

/**
 * Count distinct jobs whose status is 'unknown' (active in Teraslice but with
 * no execution). A job can produce several links (e.g. routed_sender), so
 * links are de-duplicated by job_id, falling back to the job name.
 */
export function countUnknownJobs(links: GraphLink[]): number {
  const jobs = new Set<string>();
  for (const link of links) {
    if (link.status === 'unknown') jobs.add(link.job_id ?? link.name);
  }
  return jobs.size;
}
