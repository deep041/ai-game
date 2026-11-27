# AI Game

AI Game is a browser-based maze escape game built with React, Phaser 3 and JavaScript. The player must navigate a maze and reach the exit before an intelligent enemy catches them. The enemy uses Breadth-First Search (BFS), implemented from scratch, to find the shortest path to the player.

The project demonstrates classical AI, graph traversal, real-time game mechanics and integration between React and Phaser.

## Features

- Responsive, full-viewport dark gaming interface with a centered maze.
- Start game, victory, defeat and restart screens.
- Smooth grid-based player and enemy movement with wall collision detection.
- Intelligent enemy chasing the player using BFS and dynamic path recalculation.
- Optional visualization of explored nodes and the shortest path.
- Live statistics: player moves, explored nodes, path length and search execution time.
- Keyboard and on-screen mobile controls.
- No backend, database, API key or external pathfinding library required.

## Tech stack

| Technology | Purpose |
| --- | --- |
| React | User interface and game state display |
| Phaser 3 | Game rendering, input, animations and timers |
| JavaScript (ES modules) | Game logic and BFS implementation |
| Vite | Development server and production build |
| Lucide React | UI icons |
| CSS | Responsive layout and visual styling |

## Getting started

### Prerequisites

- Node.js 22.12+ (or another version supported by the installed Vite release)
- npm
- A modern web browser

### Installation

Clone or download this repository, then open a terminal in the project root (the directory containing `package.json`).

```bash
npm install
npm run dev
```

Open the local URL printed in the terminal, typically `http://localhost:5173`.

If recreating the project from scratch, the original setup used the Vite React JavaScript template and the following additional dependencies:

```bash
npm install phaser@3 lucide-react
```

### Production build

```bash
npm run build
npm run preview
```

Vite generates the production files in `dist/`. The application can be deployed to a static hosting service.

## How to play

1. Click **Start game** to begin.
2. Navigate the maze using the arrow keys, WASD or the on-screen mobile controls.
3. Avoid walls and the enemy, which begins chasing after a short delay.
4. Reach the green exit to win. Contact with the enemy ends the game.
5. Use **Play again** or the restart button to reset the game, then start again.

| Control | Action |
| --- | --- |
| W / ↑ | Move up |
| A / ← | Move left |
| S / ↓ | Move down |
| D / → | Move right |
| AI search | Toggle search visualization |

### Maze legend

| Color | Meaning |
| --- | --- |
| Cyan | Player |
| Red / pink | Enemy |
| Green | Exit |
| Slate | Wall |
| Purple | Explored nodes |
| Yellow | Calculated shortest path |

## How BFS works

Breadth-First Search explores a graph level by level using a First-In, First-Out (FIFO) queue. In MazeAI, each walkable cell is a graph node, and adjacent walkable cells are connected by edges. Movement is restricted to four directions, with an equal cost of one per step.

The enemy's current grid position is the starting node and the player's current grid position is the target.

1. Add the enemy's position to the queue and mark it as visited.
2. Remove the next node from the queue and check whether it is the target.
3. Discover its valid, unvisited neighbors, record their parent nodes and enqueue them.
4. Repeat until the target is found or the queue is exhausted.
5. Reconstruct the path by following parent references from the target back to the starting node.
6. Move the enemy one cell along the path and recalculate as the game progresses.

BFS guarantees a shortest path on this unweighted grid when a path exists. It does not predict the player's future movements.

```mermaid
flowchart TD
    A[Enemy position] --> B[Initialize queue and visited set]
    B --> C{Queue empty?}
    C -->|Yes| D[No path found]
    C -->|No| E[Dequeue next node]
    E --> F{Player position reached?}
    F -->|No| G[Enqueue valid unvisited neighbors]
    G --> C
    F -->|Yes| H[Reconstruct shortest path]
    H --> I[Move enemy one cell]
```

**Complexity:** O(V + E) time and O(V) auxiliary space, where V is the number of walkable cells and E is the number of connections. On a four-directional grid, both are bounded by O(rows × columns).

## Maze representation

The maze is stored as a two-dimensional JavaScript array in `src/game/maps/maze.js`.

| Value | Cell type |
| --- | --- |
| 0 | Walkable path |
| 1 | Wall |
| 2 | Player starting position |
| 3 | Enemy starting position |
| 4 | Exit |

The current maze has 15 columns and 11 rows. Grid coordinates are converted into pixel coordinates for Phaser rendering and tween animations. Wall checks use the matrix rather than a physics engine.

## Architecture

```mermaid
flowchart LR
    A[React UI] <-->|Commands and state events| B[EventBus]
    B <--> C[Phaser GameScene]
    C --> D[Maze and player]
    C --> E[Enemy controller]
    E --> F[BFS algorithm]
    F -->|Path and search statistics| E
```

React manages the interface, overlays and displayed statistics. Phaser manages rendering, keyboard input, movement, collision detection and game timers. The EventBus connects the two without tightly coupling their implementations. The BFS algorithm is independent of both frameworks.

### Project structure

```text
src/
├── components/
│   └── PhaserGame.jsx       # Phaser lifecycle integration
├── game/
│   ├── algorithms/
│   │   └── bfs.js           # Breadth-First Search
│   ├── entities/
│   │   └── Enemy.js         # Enemy movement and search visualization
│   ├── maps/
│   │   └── maze.js          # Maze matrix and grid utilities
│   ├── scenes/
│   │   └── GameScene.js     # Rendering, controls and game lifecycle
│   ├── config.js            # Phaser configuration
│   └── EventBus.js          # React–Phaser communication
├── App.jsx                  # Game interface and HUD
├── App.css                  # Game layout and component styling
├── index.css                # Global styles
└── main.jsx                 # React entry point
```

## Game lifecycle

| State | Behavior |
| --- | --- |
| `ready` | Maze is displayed; movement is disabled until Start game is clicked. |
| `playing` | Player movement and enemy AI are enabled. |
| `won` | Player reaches the exit; gameplay stops. |
| `lost` | Enemy catches the player; gameplay stops. |

Restarting returns the game to the ready state and resets movement, timers and statistics.

## Search statistics

| Metric | Description |
| --- | --- |
| Player moves | Number of completed player steps |
| Nodes explored | Number of nodes processed in the latest BFS search |
| Path length | Number of steps in the latest calculated path |
| Search time | Latest BFS execution time in milliseconds, measured using `performance.now()` |

Search statistics are per search, not cumulative. Execution time varies by browser and hardware. Visualization and movement animation time are not included in the BFS timing.

## Current scope

The current version uses one fixed maze, one enemy and BFS as its only pathfinding algorithm. The focus is on a simple playable game and a clear demonstration of classical AI. Additional levels, procedural maze generation and other algorithms are not part of the current implementation.

## Adaptive Enemy Behaviour

The enemy uses a rule-based next-move prediction mechanism combined with Breadth-First Search (BFS).

The system records the player's last successful movement direction and predicts that the player will continue moving in the same direction. If the predicted cell is walkable and reachable, the enemy attempts to intercept the player using BFS. Otherwise, it falls back to chasing the player's current position.

### Rule-Based Prediction vs Machine Learning

This implementation is a rule-based prediction system, not a trained machine learning model.

Although the enemy adapts its target based on real-time player behaviour, it does not train on historical datasets, learn model parameters, or optimize predictions through a training process.

A trained machine learning model would instead learn movement patterns from collected gameplay data and use those learned patterns to predict future player movements.
