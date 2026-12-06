import condition1 from './conditions/condition1';
import condition2 from './conditions/condition2';
import condition3 from './conditions/condition3';
import trials from './trials';
import examples from './examples';
import { communication } from './settings';
export const conditions = { 1: condition1, 2: condition2, 3: condition3 };
// Optional condition-specific trial/example lists can be added here.
export const getContent = (id) => ({
  condition: conditions[id],
  trials,
  examples,
  communication
});
