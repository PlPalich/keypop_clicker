let config = {
    type: Phaser.AUTO,
    width: 1920,
    height: 1080,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 300 },
            debug: false,
        }
    },
    // input: {
    //     activePointers: 2,
    // },
    scene: [
        new preload(),
        new MainScene(),
        new ratingScene(),
        new advertScene(),
    ],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        zoom: 1,
    },
};

var game;

document.fonts.ready.then(() => {
    // Шрифт загружен браузером, теперь можно безопасно стартовать Phaser
    game = new Phaser.Game(config);
});


