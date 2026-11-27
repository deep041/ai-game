import Phaser from "phaser";
import { EventBus } from "../EventBus";
import Enemy from "../entities/Enemy";

import
    {
        MAZE,
        CELL,
        CELL_SIZE,
        findCell,
        isWalkable,
    } from "../maps/maze";

export default class GameScene extends Phaser.Scene
{
    constructor()
    {
        super("GameScene");
    }

    create()
    {
        this.moves = 0;
        this.isMoving = false;
        this.gameOver = false;
        this.gameStarted = false;
        this.playerTween = null;

        this.playerPosition = findCell(CELL.PLAYER);
        this.enemyPosition = findCell(CELL.ENEMY);
        this.exitPosition = findCell(CELL.EXIT);

        this.lastPlayerDirection = null;

        this.drawMaze();
        this.createExit();
        this.createPlayer();
        this.createEnemy();
        this.setupControls();

        this.enemyAI = new Enemy(
            this,
            this.enemy,
            this.enemyPosition
        );

        // Do not start the enemy automatically.

        EventBus.on("start-game", this.startGame, this);
        EventBus.on("restart-game", this.restartGame, this);
        EventBus.on("move-player", this.movePlayer, this);

        EventBus.on(
            "toggle-visualization",
            this.toggleVisualization,
            this
        );

        this.events.once(
            Phaser.Scenes.Events.SHUTDOWN,
            this.cleanup,
            this
        );

        this.events.once(
            Phaser.Scenes.Events.DESTROY,
            this.cleanup,
            this
        );

        EventBus.emit("moves-updated", 0);
        EventBus.emit("game-status", "ready");

        EventBus.emit("ai-stats-updated", {
            algorithm: "BFS",
            nodesExplored: 0,
            pathLength: 0,
            executionTime: 0,
            found: false,
        });

        EventBus.emit("game-ready");
    }

    cleanup()
    {
        EventBus.off("start-game", this.startGame, this);

        EventBus.off(
            "restart-game",
            this.restartGame,
            this
        );

        EventBus.off(
            "move-player",
            this.movePlayer,
            this
        );

        EventBus.off(
            "toggle-visualization",
            this.toggleVisualization,
            this
        );

        this.events.off(
            Phaser.Scenes.Events.SHUTDOWN,
            this.cleanup,
            this
        );

        this.events.off(
            Phaser.Scenes.Events.DESTROY,
            this.cleanup,
            this
        );

        this.enemyAI?.destroy();
        this.enemyAI = null;
    }

    getPixelPosition(row, col)
    {
        return {
            x: col * CELL_SIZE + CELL_SIZE / 2,
            y: row * CELL_SIZE + CELL_SIZE / 2,
        };
    }

    drawMaze()
    {
        const graphics = this.add.graphics();

        MAZE.forEach((row, rowIndex) =>
        {
            row.forEach((cell, colIndex) =>
            {
                const x = colIndex * CELL_SIZE;
                const y = rowIndex * CELL_SIZE;

                const isWall = cell === CELL.WALL;

                graphics.fillStyle(
                    isWall ? 0x233149 : 0x0d1524,
                    1
                );

                graphics.fillRoundedRect(
                    x + 2,
                    y + 2,
                    CELL_SIZE - 4,
                    CELL_SIZE - 4,
                    5
                );

                graphics.lineStyle(
                    1,
                    isWall ? 0x364964 : 0x172235,
                    1
                );

                graphics.strokeRoundedRect(
                    x + 2,
                    y + 2,
                    CELL_SIZE - 4,
                    CELL_SIZE - 4,
                    5
                );

                if (isWall)
                {
                    graphics.fillStyle(0x40516b, 0.4);

                    graphics.fillRoundedRect(
                        x + 6,
                        y + 5,
                        CELL_SIZE - 12,
                        3,
                        2
                    );
                }
            });
        });
    }

    createPlayer()
    {
        const { row, col } = this.playerPosition;
        const { x, y } = this.getPixelPosition(row, col);

        const glow = this.add.circle(
            0, 0, 18, 0x22d3ee, 0.12
        );

        const outer = this.add.circle(
            0, 0, 13, 0x22d3ee, 0.25
        );

        const body = this.add.circle(
            0, 0, 10, 0x22d3ee
        );

        const center = this.add.circle(
            0, 0, 4, 0xcffafe
        );

        this.player = this.add.container(x, y, [
            glow,
            outer,
            body,
            center,
        ]);

        this.player.setDepth(10);

        this.tweens.add({
            targets: glow,
            scale: 1.2,
            alpha: 0.3,
            duration: 800,
            yoyo: true,
            repeat: -1,
        });
    }

    createEnemy()
    {
        const { row, col } = this.enemyPosition;
        const { x, y } = this.getPixelPosition(row, col);

        const glow = this.add.circle(
            0, 0, 18, 0xfb7185, 0.15
        );

        const body = this.add.graphics();

        body.fillStyle(0xfb7185);
        body.fillRoundedRect(-12, -12, 24, 24, 6);

        const leftEye = this.add.circle(
            -5, -2, 2.5, 0xffffff
        );

        const rightEye = this.add.circle(
            5, -2, 2.5, 0xffffff
        );

        this.enemy = this.add.container(x, y, [
            glow,
            body,
            leftEye,
            rightEye,
        ]);

        this.enemy.setDepth(9);

        this.tweens.add({
            targets: glow,
            alpha: 0.35,
            scale: 1.15,
            duration: 600,
            yoyo: true,
            repeat: -1,
        });
    }

    createExit()
    {
        const { row, col } = this.exitPosition;
        const { x, y } = this.getPixelPosition(row, col);

        const glow = this.add.circle(
            x, y, 19, 0x34d399, 0.15
        );

        const door = this.add.graphics();

        door.fillStyle(0x064e3b);
        door.fillRoundedRect(
            x - 14, y - 14, 28, 28, 5
        );

        door.lineStyle(2, 0x34d399);
        door.strokeRoundedRect(
            x - 14, y - 14, 28, 28, 5
        );

        this.add
            .text(x, y, "EXIT", {
                fontSize: "9px",
                fontFamily: "Arial",
                fontStyle: "bold",
                color: "#6ee7b7",
            })
            .setOrigin(0.5);

        this.tweens.add({
            targets: glow,
            alpha: 0.4,
            duration: 700,
            yoyo: true,
            repeat: -1,
        });
    }

    setupControls()
    {
        const keyboard = this.input.keyboard;

        keyboard.enabled = true;

        this.cursors = keyboard.createCursorKeys();

        this.keys = keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
        });

        keyboard.addCapture([
            Phaser.Input.Keyboard.KeyCodes.UP,
            Phaser.Input.Keyboard.KeyCodes.DOWN,
            Phaser.Input.Keyboard.KeyCodes.LEFT,
            Phaser.Input.Keyboard.KeyCodes.RIGHT,
            Phaser.Input.Keyboard.KeyCodes.W,
            Phaser.Input.Keyboard.KeyCodes.A,
            Phaser.Input.Keyboard.KeyCodes.S,
            Phaser.Input.Keyboard.KeyCodes.D,
        ]);
    }

    update()
    {
        if (!this.gameStarted || this.gameOver) return;

        this.checkEntityCollision();

        if (this.gameOver || this.isMoving) return;

        if (!this.cursors || !this.keys) return;

        if (
            this.cursors.left.isDown ||
            this.keys.left.isDown
        )
        {
            this.movePlayer("left");
        } else if (
            this.cursors.right.isDown ||
            this.keys.right.isDown
        )
        {
            this.movePlayer("right");
        } else if (
            this.cursors.up.isDown ||
            this.keys.up.isDown
        )
        {
            this.movePlayer("up");
        } else if (
            this.cursors.down.isDown ||
            this.keys.down.isDown
        )
        {
            this.movePlayer("down");
        }
    }

    movePlayer(direction)
    {
        if (
            !this.gameStarted ||
            this.isMoving ||
            this.gameOver
        )
        {
            return;
        }

        const directions = {
            up: { row: -1, col: 0 },
            down: { row: 1, col: 0 },
            left: { row: 0, col: -1 },
            right: { row: 0, col: 1 },
        };

        const offset = directions[direction];

        if (!offset) return;

        const nextRow =
            this.playerPosition.row + offset.row;

        const nextCol =
            this.playerPosition.col + offset.col;

        if (!isWalkable(nextRow, nextCol)) return;

        this.isMoving = true;

        const { x, y } = this.getPixelPosition(
            nextRow,
            nextCol
        );

        this.playerTween = this.tweens.add({
            targets: this.player,
            x,
            y,
            duration: 130,
            ease: "Sine.easeInOut",

            onComplete: () =>
            {
                this.playerPosition = {
                    row: nextRow,
                    col: nextCol,
                };

                this.moves++;
                this.isMoving = false;
                this.playerTween = null;

                EventBus.emit("moves-updated", this.moves);

                EventBus.emit("player-moved", {
                    ...this.playerPosition,
                });

                this.checkGameStatus();

                if (
                    !this.gameOver &&
                    this.enemyAI?.active &&
                    !this.enemyAI.isMoving
                )
                {
                    this.enemyAI.calculatePath();
                }

                this.lastPlayerDirection = direction;
            },
        });
    }

    checkGameStatus()
    {
        if (this.gameOver) return;

        this.checkEntityCollision();

        if (this.gameOver) return;

        const { row, col } = this.playerPosition;

        if (
            row === this.exitPosition.row &&
            col === this.exitPosition.col
        )
        {
            this.finishGame("won");
        }
    }

    finishGame(status)
    {
        if (this.gameOver) return;

        this.gameOver = true;
        this.gameStarted = false;

        this.enemyAI?.stop();

        this.playerTween?.stop();
        this.playerTween = null;

        this.isMoving = false;

        EventBus.emit("game-status", status);
    }

    restartGame()
    {
        this.scene.restart();
    }

    checkEntityCollision()
    {
        if (!this.player || !this.enemy) return;

        const distance = Phaser.Math.Distance.Between(
            this.player.x,
            this.player.y,
            this.enemy.x,
            this.enemy.y
        );

        if (distance < 22)
        {
            this.finishGame("lost");
        }
    }

    toggleVisualization(enabled)
    {
        this.enemyAI?.setVisualization(enabled);
    }

    startGame()
    {
        if (this.gameStarted || this.gameOver) return;

        this.gameStarted = true;

        this.input.keyboard.resetKeys();

        this.enemyAI.start();

        EventBus.emit("game-status", "playing");
    }
}