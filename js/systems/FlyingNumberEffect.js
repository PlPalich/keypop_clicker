class FlyingNumberEffect {
    constructor(scene, config) {
        this.scene = scene;
        this.config = config;
    }


    show(value, options = {}) {
        const variantName =
            options.variant ||
            (options.isX2 ? 'x2' : this.config.defaultVariant);


        const textConfig =
            this.config.textVariants[variantName] ||
            this.config.textVariants[this.config.defaultVariant];


        const startPoint = this.resolveStartPoint(options);


        if (!startPoint) {
            return;
        }


        const startX = startPoint.x;
        const startY = startPoint.y + this.config.animation.offsetY;


        const flyingText = this.scene.add.text(
            startX,
            startY,
            this.resolveText(value, options),
            {
                fontSize: textConfig.fontSize,
                fontFamily: textConfig.fontFamily,
                color: textConfig.color,
                stroke: textConfig.stroke,
                strokeThickness: textConfig.strokeThickness
            }
        );


        flyingText
            .setOrigin(
                textConfig.origin?.x ?? 0.5,
                textConfig.origin?.y ?? 0.5
            )
            .setDepth(this.config.depth)
            .setAlpha(this.config.animation.startAlpha ?? 1);


        this.scene.tweens.add({
            targets: flyingText,
            y: startY - this.config.animation.distance,
            alpha: this.config.animation.endAlpha ?? 0,
            duration: this.config.animation.duration,
            ease: this.config.animation.ease,
            onComplete: () => {
                flyingText.destroy();
            }
        });
    }


    resolveStartPoint(options) {
        const hasCustomX = typeof options.x === 'number';
        const hasCustomY = typeof options.y === 'number';


        if (hasCustomX && hasCustomY) {
            return {
                x: options.x,
                y: options.y
            };
        }


        const pointer = options.pointer || this.scene.input.activePointer;


        if (!pointer) {
            return null;
        }


        if (pointer.camera) {
            pointer.updateWorldPoint(pointer.camera);
        }


        return {
            x: pointer.worldX,
            y: pointer.worldY
        };
    }


    resolveText(value, options) {
        if (typeof options.formatValue === 'function') {
            return options.formatValue(value);
        }


        if (typeof this.config.formatValue === 'function') {
            return this.config.formatValue(value);
        }


        return String(value);
    }
}