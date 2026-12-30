import { describe, expect, it } from 'vitest';
import { stepStage } from './creatorStore';

describe('creator pipeline', () => {
  it('moves between stages without leaving the pipeline', () => {
    expect(stepStage('Idea', 1)).toBe('Script');
    expect(stepStage('Idea', -1)).toBe('Idea');
    expect(stepStage('Posted', 1)).toBe('Posted');
  });
});
