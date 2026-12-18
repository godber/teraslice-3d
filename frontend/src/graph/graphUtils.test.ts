import { describe, it, expect } from 'vitest';
import { countUnknownJobs, endpointId } from './graphUtils.js';
import { GraphLink } from '../types/graph.js';

describe('endpointId', () => {
  it('returns a string endpoint unchanged', () => {
    expect(endpointId('kafka:topicA')).toBe('kafka:topicA');
  });

  it('reads the id off a resolved node object', () => {
    expect(endpointId({ id: 'kafka:topicA', connector_type: 'KAFKA' })).toBe('kafka:topicA');
  });
});

describe('countUnknownJobs', () => {
  const link = (job_id: string, status: string) => ({
    source: 'a',
    target: 'b',
    name: job_id,
    job_id,
    workers: 1,
    status: status as GraphLink['status'],
    url: 'http://example.com',
  });

  it('returns 0 when no jobs have unknown status', () => {
    expect(countUnknownJobs([link('j1', 'running'), link('j2', 'stopped')])).toBe(0);
  });

  it('counts distinct jobs, not links', () => {
    // j1 is a routed_sender-style job with two destination links.
    const links = [link('j1', 'unknown'), link('j1', 'unknown'), link('j2', 'unknown'), link('j3', 'running')];
    expect(countUnknownJobs(links)).toBe(2);
  });
});
