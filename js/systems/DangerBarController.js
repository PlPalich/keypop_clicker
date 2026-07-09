class DangerBarController {
    constructor(scene, config) {
        this.scene = scene;
        this.config = config;


        this.bg = null;
        this.fill = null;
        this.maskGraphics = null;
        this.mask = null;


        this.topY = 0;
        this.bottomY = 0;


        this.decreaseTween = null;
        this.breathingTween = null;

    }


    create() {
        this.createBackground();
        this.calculateBounds();
        this.createFill();
        this.createMask();
        this.scene.events.on('reward_advert', this.handleReward, this);
    }

    handleReward() {
        this.restart();
        this.scene.time.addEvent({
            delay: 250,
            repeat: 0,
            callback: () => {
                this.scene.audioManager.playSound('refreshDangerBar');
            },
        });
        
    }


    start() {
        this.startDecreaseTween();
    }


    restart() {
        this.stopDecreaseTween();
        this.stopBreathingWarning();
        this.stopDemonAlertSound();


        this.fill.y = this.topY;
        this.fill.clearTint();


        this.startDecreaseTween();
    }


    increaseByPercent(percentDelta) {
        const range = this.bottomY - this.topY;
        const deltaY = range * percentDelta;


        this.stopDecreaseTween();


        this.fill.y = Phaser.Math.Clamp(
            this.fill.y - deltaY,
            this.topY,
            this.bottomY
        );


        this.startDecreaseTween();
    }


    setProgress(percent) {
        const clampedPercent = Phaser.Math.Clamp(percent, 0, 1);
        const range = this.bottomY - this.topY;


        this.stopDecreaseTween();


        this.fill.y = this.topY + range * clampedPercent;


        this.startDecreaseTween();
    }


    getProgress() {
        return (this.fill.y - this.topY) / (this.bottomY - this.topY);
    }


    pause() {
        this.decreaseTween?.pause();
        this.breathingTween?.pause();
    }


    resume() {
        this.decreaseTween?.resume();
        this.breathingTween?.resume();
    }


    destroy() {
        this.stopDecreaseTween();
        this.stopBreathingWarning();
        this.stopDemonAlertSound();


        this.fill?.destroy();
        this.bg?.destroy();
        this.maskGraphics?.destroy();


        this.fill = null;
        this.bg = null;
        this.maskGraphics = null;
        this.mask = null;
    }


    createBackground() {
        this.bg = this.scene.add
            .image(this.config.position.x, this.config.position.y, this.config.textures.background)
            .setDepth(this.config.depth.background);
    }


    calculateBounds() {
        const height = this.bg.height;


        this.topY = this.config.position.y + this.config.offsets.top;
        this.bottomY = this.config.position.y + height - this.config.offsets.bottom;
    }


    createFill() {
        const startY = this.config.startY ?? this.topY;


        this.fill = this.scene.add
            .image(this.config.position.x, startY, this.config.textures.fill)
            .setDepth(this.config.depth.fill);
    }


    createMask() {
        const width = this.bg.width;
        const height = this.bg.height;

        this.maskGraphics = this.scene.add.graphics().setDepth(this.config.depth.mask);
        
        // КРИТИЧЕСКИ ВАЖНО: WebGL требует наличие fillStyle перед рисованием формы маски!
        this.maskGraphics.fillStyle(0xffffff, 0.01);

        // Защищаем радиус от undefined (если его нет в конфиге, ставим 0)
        const radius = (this.config.mask && this.config.mask.radius) ? this.config.mask.radius : 0;

        this.maskGraphics.fillRoundedRect(
            this.config.position.x - width / 2,
            this.config.position.y - height / 2,
            width,
            height,
            radius
        );

        this.mask = this.maskGraphics.createGeometryMask();
        this.fill.setMask(this.mask);
    }


    startDecreaseTween() {
        const currentProgress = this.getProgress();
        const duration = this.config.timing.fullDecreaseDuration * (1 - currentProgress);


        this.stopDecreaseTween();


        this.decreaseTween = this.scene.tweens.add({
            targets: this.fill,
            y: this.bottomY,
            ease: 'Linear',
            duration,
            onUpdate: () => {
                this.handleDecreaseUpdate();
            },
            onComplete: () => {
                this.handleBarEmpty();
            }
        });
    }


    stopDecreaseTween() {
        if (!this.decreaseTween) {
            return;
        }


        this.decreaseTween.destroy();
        this.decreaseTween = null;
    }


    handleDecreaseUpdate() {
        const progress = this.getProgress();


        if (
            progress >= this.config.warning.startFromPercent &&
            !this.breathingTween
        ) {
            this.startBreathingWarning();
            this.startDemonAlertSound();
        }

        this.config.onUpdate?.(progress);
    }

    startDemonAlertSound() {
        this.scene.audioManager.playSound('demonsAlert');
    }

    stopDemonAlertSound() {
        this.scene.audioManager.stopSound('demonsAlert');
    }


    handleBarEmpty() {
        this.stopBreathingWarning();
        this.stopDemonAlertSound();
        this.config.onEmpty?.();
    }


    startBreathingWarning() {
        const fromColor = Phaser.Display.Color.ValueToColor(this.config.warning.fromColor);
        const toColor = Phaser.Display.Color.ValueToColor(this.config.warning.toColor);


        this.breathingTween = this.scene.tweens.addCounter({
            from: 0,
            to: 100,
            duration: this.config.warning.duration,
            ease: 'Linear',
            yoyo: true,
            repeat: -1,
            onUpdate: (tween) => {
                const value = tween.getValue();


                const color = Phaser.Display.Color.Interpolate.ColorWithColor(
                    fromColor,
                    toColor,
                    100,
                    value
                );


                const tint = Phaser.Display.Color.ObjectToColor(color).color;
                this.fill.setTint(tint);
            }
        });
    }


    stopBreathingWarning() {
        if (this.breathingTween) {
            this.breathingTween.destroy();
            this.breathingTween = null;
        }


        this.fill?.clearTint();
    }
}