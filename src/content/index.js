import condition1 from './conditions/condition1';
import condition2 from './conditions/condition2';
import condition3 from './conditions/condition3';
import examples from './examples';
import forcedChoice from './forcedChoice';

export const conditions = {
  1: condition1,
  2: condition2,
  3: condition3
};

export const getContent = (id) => ({
  condition: conditions[id],
  examples,
  forcedChoice
});