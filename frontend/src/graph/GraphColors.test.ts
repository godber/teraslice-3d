import { describe, it, expect } from 'vitest';
import { colors, getLinkColor } from './GraphColors.js';
import { GraphLink } from '../types/graph.js';

function link(status: string): GraphLink {
  return {
    source: 'a',
    target: 'b',
    name: 'job',
    workers: 1,
    status: status as GraphLink['status'],
    url: 'http://example.com',
  };
}

describe('getLinkColor', () => {
  it('uses a distinct color for jobs with no execution status', () => {
    expect(getLinkColor(link('unknown'))).toBe(colors.linkUnknown);
    expect(colors.linkUnknown).not.toBe(colors.linkDefault);
  });

  it('falls back to the default color for unrecognized statuses', () => {
    expect(getLinkColor(link('completed'))).toBe(colors.linkDefault);
  });
});
