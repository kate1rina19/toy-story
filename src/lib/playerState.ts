export type Reaction = { text: string; next: string };
export type PlayerState = { current: string; visited: string[]; reaction: Reaction | null };
export type PlayerAction =
  | { type: 'advance'; next: string }
  | { type: 'react'; reaction: Reaction }
  | { type: 'finishReaction' };

export function initialPlayerState(first: string): PlayerState {
  return { current: first, visited: [first], reaction: null };
}

export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  function advance(next: string): PlayerState {
    return {
      current: next,
      visited: next === 'ending' ? state.visited : [...state.visited, next],
      reaction: null,
    };
  }

  switch (action.type) {
    case 'advance': return advance(action.next);
    case 'react': return { ...state, reaction: action.reaction };
    case 'finishReaction': return state.reaction ? advance(state.reaction.next) : state;
  }
}
