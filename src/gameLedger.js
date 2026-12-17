// Reconstruct from recorded transactions: tokens persist across rounds, never reset per grid.
export const ledger = rows => {
  const help = rows.filter(r => r.trial_type === 'help_use');
  const submissions = rows.filter(r => r.trial_type === 'game_submission');
  return {
    score: submissions.reduce((sum, r) => sum + Number(r.points_earned), 0) -
      help.reduce((sum, r) => sum + Number(r.help_cost), 0),
    testUses: help.filter(r => r.help_type === 'test').length,
    rulesUses: help.filter(r => r.help_type === 'rules').length
  };
};
