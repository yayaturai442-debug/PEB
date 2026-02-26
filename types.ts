export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  FAILED = 'FAILED',
}

export interface GameContextProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  resetGame: () => void;
  waterTextVisible: boolean;
  setWaterTextVisible: (visible: boolean) => void;
}
