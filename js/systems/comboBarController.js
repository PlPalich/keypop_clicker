class ComboBarController {
    constructor(scene, config, dataManager) {
        this.scene = scene;
        this.config = config;
        this.dataManager = dataManager;


        this.bg = null;
        this.fill = null;
        this.thresholdLine = null;
        this.x2Icon = null;
        this.maskGraphics = null;
        this.mask = null;


        this.decreaseDelayTimer = null;
        this.decreaseTween = null;
        this.breathingTween = null;


        this.isX2Enabled = false;
    }


    create() {
        this.createBackground();
        this.createFill();
        this.createThresholdLine();
        this.createX2Icon();
        this.createMask();
        this.updateX2State();
    }


    increase() {
        this.increaseFill();
        this.updateX2State();
        this.restartDecreaseFlow();
    }


    resetImmediately() {
        this.stopDecreaseDelayTimer();
        this.stopDecreaseTween();
        this.disableX2();


        this.fill.x = this.config.fill.startX;
    }


    decreaseImmediately() {
        this.stopDecreaseDelayTimer();
        this.stopDecreaseTween();


        this.decreaseTween = this.scene.tweens.add({
            targets: this.fill,
            x: this.config.fill.startX,
            ease: 'Linear',
            duration: this.config.timing.instantDecreaseDuration,
            onUpdate: () => {
                this.updateX2State();
            },
            onComplete: () => {
                this.stopDecreaseTween();
            }
        });
    }


    isX2Active() {
        return this.isX2Enabled;
    }


    destroy() {
        this.stopDecreaseDelayTimer();
        this.stopDecreaseTween();
        this.stopBreathing();


        this.bg?.destroy();
        this.fill?.destroy();
        this.thresholdLine?.destroy();
        this.x2Icon?.destroy();
        this.maskGraphics?.destroy();


        this.bg = null;
        this.fill = null;
        this.thresholdLine = null;
        this.x2Icon = null;
        this.maskGraphics = null;
        this.mask = null;
    }


    createBackground() {
        this.bg = this.scene.add
            .image(this.config.position.x, this.config.position.y, this.config.textures.background)
            .setDepth(this.config.depth.background);
    }


    createFill() {
        this.fill = this.scene.add
            .image(this.config.fill.startX, this.config.position.y, this.config.textures.fill)
            .setDepth(this.config.depth.fill);
    }


    createThresholdLine() {
        this.thresholdLine = this.scene.add
            .image(
                this.config.line.position.x,
                this.config.line.position.y,
                this.config.textures.line
            )
            .setDepth(this.config.depth.line);
    }


    createX2Icon() {
        this.x2Icon = this.scene.add
            .image(
                this.config.icon.position.x,
                this.config.icon.position.y,
                this.config.textures.icon
            )
            .setDepth(this.config.depth.icon);
    }


    createMask() {
        const width = this.bg.width;
        const height = this.bg.height;


        this.maskGraphics = this.scene.add.graphics().setDepth(this.config.depth.mask);
        this.maskGraphics.fillRoundedRect(
            this.config.position.x - width / 2,
            this.config.position.y - height / 2,
            width,
            height,
            this.config.mask.radius
        );


        this.mask = this.maskGraphics.createGeometryMask();
        this.fill.setMask(this.mask);
    }


    increaseFill() {
        if (this.fill.x < this.config.fill.maxX) {
            this.fill.x += this.config.fill.stepPerClick;
        }


        if (this.fill.x > this.config.fill.maxX) {
            this.fill.x = this.config.fill.maxX;
        }
    }


    restartDecreaseFlow() {
        this.stopDecreaseDelayTimer();
        this.stopDecreaseTween();
        this.scheduleDecrease();
    }


    scheduleDecrease() {
        this.decreaseDelayTimer = this.scene.time.addEvent({
            delay: this.config.timing.delayBeforeDecrease,
            repeat: 0,
            callback: () => {
                this.startDecreaseTween();
            }
        });
    }


    startDecreaseTween() {
        const distanceFromStart = this.fill.x - this.config.fill.startX;
        const normalizedProgress = distanceFromStart / this.fill.width;
        const duration = this.config.timing.fullDecreaseDuration * normalizedProgress;


        this.decreaseTween = this.scene.tweens.add({
            targets: this.fill,
            x: this.config.fill.startX,
            ease: 'Linear',
            duration,
            repeat: 0,
            onUpdate: () => {
                this.updateX2State();
            },
            onComplete: () => {
                this.stopDecreaseTween();
                this.stopDecreaseDelayTimer();
            }
        });
    }


    updateX2State() {
        const fillRightEdge = this.fill.x + this.fill.width / 2;
        const shouldEnableX2 = fillRightEdge >= this.thresholdLine.x;


        if (shouldEnableX2) {
            this.enableX2();
        } else {
            this.disableX2();
        }
    }


    enableX2() {
        this.isX2Enabled = true;

        ym(109490557,'reachGoal','multiplier_x2_activated');


        if (!this.breathingTween) {
            this.startBreathing();
        }


        this.config.onStateChange?.({
            isX2Enabled: true
        });
    }


    disableX2() {
        this.isX2Enabled = false;


        if (this.breathingTween) {
            this.stopBreathing();
        }


        this.config.onStateChange?.({
            isX2Enabled: false
        });
    }


    startBreathing() {
        const fromColor = Phaser.Display.Color.ValueToColor(this.config.breathing.fromColor);
        const toColor = Phaser.Display.Color.ValueToColor(this.config.breathing.toColor);


        this.breathingTween = this.scene.tweens.addCounter({
            from: 0,
            to: 100,
            duration: this.config.breathing.duration,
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


    stopBreathing() {
        if (this.breathingTween) {
            this.breathingTween.destroy();
            this.breathingTween = null;
        }


        this.fill?.clearTint();
    }


    stopDecreaseDelayTimer() {
        if (this.decreaseDelayTimer) {
            this.decreaseDelayTimer.destroy();
            this.decreaseDelayTimer = null;
        }
    }


    stopDecreaseTween() {
        if (this.decreaseTween) {
            this.decreaseTween.destroy();
            this.decreaseTween = null;
        }
    }
}