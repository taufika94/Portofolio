export function createGameState({ totalIslands = 9, starsPerIsland = 3 } = {}) {
  const state = {
    visited: new Set(["awal"]),
    collectedStars: new Set(),
    totalIslands,
    starsPerIsland,
    audioEnabled: false,
  };

  const listeners = new Set();

  function emit() {
    for (const listener of listeners) {
      listener(snapshot());
    }
  }

  function snapshot() {
    return {
      visitedCount: state.visited.size,
      totalIslands: state.totalIslands,
      collectedCount: state.collectedStars.size,
      totalStars: state.totalIslands * state.starsPerIsland,
      allVisited: state.visited.size === state.totalIslands,
      audioEnabled: state.audioEnabled,
    };
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      listener(snapshot());
      return () => listeners.delete(listener);
    },
    visit(islandId) {
      if (!state.visited.has(islandId)) {
        state.visited.add(islandId);
        emit();
      }
    },
    collectStar(starId) {
      if (!state.collectedStars.has(starId)) {
        state.collectedStars.add(starId);
        emit();
        return true;
      }
      return false;
    },
    hasStar(starId) {
      return state.collectedStars.has(starId);
    },
    hasVisited(islandId) {
      return state.visited.has(islandId);
    },
    setAudio(enabled) {
      state.audioEnabled = enabled;
      emit();
    },
    snapshot,
  };
}
