class ClickZone extends Phaser.GameObjects.Rectangle {
    constructor(scene, config) {
        const { x, y } = config.coordinates;
        const { width, height } = config.sizes;
        const color = config.color;


        super(scene, x, y, width, height, color, 0.01);
        scene.add.existing(this);


        this.setDepth(20)
            .setOrigin(0, 0)
            .setInteractive();


        // При клике просто эммитим кастомное событие
        this.on('pointerdown', () => {
            this.emit('zone_clicked');
        });
    }
}
