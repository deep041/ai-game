import { bfs } from "../algorithms/bfs";
import { EventBus } from "../EventBus";

import
    {
        MAZE,
        CELL_SIZE,
        isWalkable,
    } from "../maps/maze";

export default class Enemy
{
    constructor(scene, sprite, position)
    {
        this.scene = scene;
        this.sprite = sprite;
        this.position = { ...position };

        this.path = [];
        this.isMoving = false;
        this.active = false;

        this.movementDuration = 220;
        this.movementInterval = 350;
        this.startDelay = 2000;

        this.showVisualization = true;

        this.graphics = scene.add.graphics();
        this.graphics.setDepth(2);

        this.lastResult = null;

        this.startTimer = null;
        this.moveTimer = null;
        this.movementTween = null;
    }

    start()
    {
        this.startTimer = this.scene.time.delayedCall(
            this.startDelay,
            () =>
            {
                if (this.scene.gameOver) return;

                this.active = true;

                this.moveTimer = this.scene.time.addEvent({
                    delay: this.movementInterval,
                    callback: () => this.move(),
                    loop: true,
                });

                this.move();
            }
        );
    }

    calculatePath()
    {
        if (this.scene.gameOver) return;

        const player = { ...this.scene.playerPosition };

        let target = this.getPredictedPosition();

        let result = bfs(MAZE, this.position, target);

        // Fall back to normal chase if the prediction
        // is unreachable or the enemy is already there.
        if (!result.found || result.path.length <= 1)
        {
            target = player;

            result = bfs(MAZE, this.position, target);
        }

        this.lastResult = result;
        this.path = result.path;

        EventBus.emit("ai-stats-updated", {
            algorithm: "BFS",
            nodesExplored: result.nodesExplored,
            pathLength: result.pathLength,
            executionTime: result.executionTime,
            found: result.found,
        });

        this.drawVisualization(result);

        return result;
    }

    move()
    {
        if (
            !this.active ||
            this.isMoving ||
            this.scene.gameOver
        )
        {
            return;
        }

        const result = this.calculatePath();

        if (!result?.found) return;

        if (result.path.length <= 1)
        {
            this.scene.checkGameStatus();
            return;
        }

        // path[0] is the enemy's current position.
        // path[1] is the next cell.
        const nextPosition = result.path[1];

        const { x, y } = this.scene.getPixelPosition(
            nextPosition.row,
            nextPosition.col
        );

        this.isMoving = true;

        this.movementTween = this.scene.tweens.add({
            targets: this.sprite,
            x,
            y,
            duration: this.movementDuration,
            ease: "Sine.easeInOut",

            onComplete: () =>
            {
                this.position = { ...nextPosition };

                this.scene.enemyPosition = {
                    ...nextPosition,
                };

                this.isMoving = false;
                this.movementTween = null;

                this.scene.checkGameStatus();

                if (!this.scene.gameOver)
                {
                    this.calculatePath();
                }
            },
        });
    }

    drawVisualization(result)
    {
        this.graphics.clear();

        if (!this.showVisualization) return;

        // Draw explored nodes.
        this.graphics.fillStyle(0x8b5cf6, 0.18);

        for (const node of result.exploredNodes)
        {
            const x = node.col * CELL_SIZE;
            const y = node.row * CELL_SIZE;

            this.graphics.fillRoundedRect(
                x + 4,
                y + 4,
                CELL_SIZE - 8,
                CELL_SIZE - 8,
                4
            );
        }

        // Draw shortest path.
        this.graphics.fillStyle(0xfbbf24, 0.85);

        for (const node of result.path)
        {
            const { x, y } = this.scene.getPixelPosition(
                node.row,
                node.col
            );

            this.graphics.fillCircle(x, y, 3);
        }
    }

    setVisualization(enabled)
    {
        this.showVisualization = enabled;

        this.graphics.clear();

        if (enabled && this.lastResult)
        {
            this.drawVisualization(this.lastResult);
        }
    }

    stop()
    {
        this.active = false;

        this.startTimer?.remove(false);
        this.moveTimer?.remove(false);
        this.movementTween?.stop();

        this.startTimer = null;
        this.moveTimer = null;
        this.movementTween = null;

        this.isMoving = false;
    }

    destroy()
    {
        this.stop();
        this.graphics?.destroy();
    }

    getPredictedPosition()
    {
        const player = this.scene.playerPosition;
        const direction = this.scene.lastPlayerDirection;

        const directions = {
            up: { row: -1, col: 0 },
            down: { row: 1, col: 0 },
            left: { row: 0, col: -1 },
            right: { row: 0, col: 1 },
        };

        const offset = directions[direction];

        if (!offset)
        {
            return { ...player };
        }

        const predicted = {
            row: player.row + offset.row,
            col: player.col + offset.col,
        };

        if (isWalkable(predicted.row, predicted.col))
        {
            return predicted;
        }

        return { ...player };
    }
}