import Phaser from "phaser";
import GameScene from "./scenes/GameScene";

import
    {
        CELL_SIZE,
        ROWS,
        COLS,
    } from "./maps/maze";

export const gameConfig = {
    type: Phaser.AUTO,

    width: COLS * CELL_SIZE,
    height: ROWS * CELL_SIZE,

    backgroundColor: "#080d19",

    scene: [GameScene],

    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },

    render: {
        antialias: true,
        roundPixels: true,
    },

    fps: {
        target: 60,
    },

    banner: false,
};