const DIRECTIONS = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
];

function getKey(position)
{
    return `${ position.row },${ position.col }`;
}

function isSamePosition(a, b)
{
    return a.row === b.row && a.col === b.col;
}

function isWalkable(maze, row, col)
{
    return (
        row >= 0 &&
        row < maze.length &&
        col >= 0 &&
        col < maze[row].length &&
        maze[row][col] !== 1
    );
}

function reconstructPath(parents, target)
{
    const path = [];

    let current = target;

    while (current !== null)
    {
        path.push(current);
        current = parents.get(getKey(current)) ?? null;
    }

    return path.reverse();
}

export function bfs(maze, start, target)
{
    const startTime = performance.now();

    const queue = [];
    const visited = new Set();
    const parents = new Map();
    const exploredNodes = [];

    let queueIndex = 0;

    const createResult = (path, found) => ({
        path,
        found,
        exploredNodes,
        nodesExplored: exploredNodes.length,
        pathLength: Math.max(0, path.length - 1),
        executionTime: performance.now() - startTime,
    });

    if (
        !isWalkable(maze, start.row, start.col) ||
        !isWalkable(maze, target.row, target.col)
    )
    {
        return createResult([], false);
    }

    queue.push(start);

    visited.add(getKey(start));
    parents.set(getKey(start), null);

    while (queueIndex < queue.length)
    {
        const current = queue[queueIndex++];

        exploredNodes.push(current);

        if (isSamePosition(current, target))
        {
            const path = reconstructPath(parents, current);

            return createResult(path, true);
        }

        for (const direction of DIRECTIONS)
        {
            const next = {
                row: current.row + direction.row,
                col: current.col + direction.col,
            };

            const key = getKey(next);

            if (
                !isWalkable(maze, next.row, next.col) ||
                visited.has(key)
            )
            {
                continue;
            }

            visited.add(key);

            parents.set(key, current);

            queue.push(next);
        }
    }

    return createResult([], false);
}