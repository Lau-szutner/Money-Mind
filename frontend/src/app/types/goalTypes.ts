export type GoalContribution = {
  id: number;
  amount: string;
  date: string;
};

export type Goal = {
  id: number;
  title: string;
  target_amount: string;
  saved_amount: string;
  target_date?: string | null;
  contributions: GoalContribution[];
};

export type NewGoalInput = {
  title: string;
  targetAmount: number;
  // targetDate: string;
};

export type GoalDialogMode = 'contribute' | 'delete';
