class DemonPenaltySequence {
    constructor(scene, config) {
        this.scene = scene;
        this.config = config;

        this.events = [];
        this.demons = [];

        this.maskGraphics = null;
        this.geometryMask = null;
        
        // Контейнеры для оптимизации масок WebGL (batching)
        this.coinsContainer = null;
        this.coinsPool = [];
        this.demonsContainer = null;
    }

    start() {
        this.scene.events.emit('demon_penalty_start');
        this.scene.audioManager.stopSound('demonsAlert');
        this.scene.audioManager.playSound('fear');
        this.scene.audioManager.pauseMainSong();
        this.scene.audioManager.playSound('demonAttackSound');
        
        this.createMask();
        this.initDemonsContainer();
        this.initCoinsPool();

        this.startFear();
        this.spawnDemons();
        
        this.scheduleCoinAnimation();
        this.schedulePenalty();
        this.scheduleFinish();
    }

    destroy() {
        this.clearEvents();
        
        // Уничтожаем демонов, чтобы они почистили свои внутренние таймеры/состояния
        this.demons.forEach(demon => {
            if (demon && typeof demon.destroy === 'function') {
                demon.destroy();
            }
        });
        this.demons = [];

        this.destroyMask();
        
        if (this.demonsContainer) {
            this.demonsContainer.destroy();
            this.demonsContainer = null;
        }

        if (this.coinsContainer) {
            this.coinsContainer.destroy();
            this.coinsContainer = null;
        }
        this.coinsPool = [];
    }

    initDemonsContainer() {
        // Создаем контейнер для демонов и вешаем маску на него один раз
        this.demonsContainer = this.scene.add.container(0, 0).setDepth(900);
        this.applyMask(this.demonsContainer);
    }

    initCoinsPool() {
        const coinsConf = this.config.coins;
        // Ограничиваем пул максимум 25 визуальными монетами для производительности
        const maxCoins = Math.min(coinsConf.count, 25);

        // Создаем контейнер для всех монет и выставляем ему глубину
        this.coinsContainer = this.scene.add.container(0, 0).setDepth(1000);
        
        // Применяем маску к контейнеру один раз
        this.applyMask(this.coinsContainer);

        this.coinsPool = [];

        for (let i = 0; i < maxCoins; i++) {
            const coin = this.scene.add.image(0, 0, coinsConf.key)
                .setScale(coinsConf.scale)
                .setVisible(false) 
                .setActive(false);

            this.coinsContainer.add(coin);
            this.coinsPool.push(coin);
        }
    }

    startFear() {
        this.getActiveBandMembers().forEach((member) => {
            member.startFearing();
        });
    }

    stopFear() {
        this.getActiveBandMembers().forEach((member) => {
            member.stopFearing();
        });
    }

    spawnDemons() {
        for (let i = 0; i < this.config.demonCoordinates.length; i++) {
            const demonInstance = new this.config.demonClass(this.scene, i);

            // Ищем настоящий визуальный объект Phaser внутри класса demon
            let visualObject = null;
            
            if (demonInstance instanceof Phaser.GameObjects.GameObject) {
                visualObject = demonInstance;
            } else if (demonInstance.person) {
                visualObject = demonInstance.person;
            } else if (demonInstance.sprite) {
                visualObject = demonInstance.sprite;
            } else if (demonInstance.image) {
                visualObject = demonInstance.image;
            } else if (demonInstance.container) {
                visualObject = demonInstance.container;
            } else if (demonInstance.view) {
                visualObject = demonInstance.view;
            }

            // Добавляем в контейнер с маской ТОЛЬКО валидный GameObject
            if (visualObject) {
                this.demonsContainer.add(visualObject);
            } else {
                console.warn('Не найден визуальный объект у demonInstance:', demonInstance);
            }

            this.demons[i] = demonInstance;

            // Используем delayedCall вместо addEvent для безопасности в новых версиях Phaser
            const event = this.scene.time.delayedCall(
                i * this.config.timing.demonSpawnStepDelay, 
                () => {
                    if (demonInstance && typeof demonInstance.jumpAnimation === 'function') {
                        demonInstance.jumpAnimation(i);
                    }
                }, 
                [], 
                this
            );

            this.events.push(event);
        }
    }

    scheduleCoinAnimation() {
        const additionalDelay = this.config.coins.startDelayMs ?? 300;
        const totalSpawnTime = (this.config.demonCoordinates.length - 1) * this.config.timing.demonSpawnStepDelay;
        const delayBeforeCoins = totalSpawnTime + additionalDelay;

        const event = this.scene.time.delayedCall(
            delayBeforeCoins,
            () => {
                this.animatePenaltyCoins(delayBeforeCoins);
            },
            [],
            this
        );

        this.events.push(event);
    }

    schedulePenalty() {
        const event = this.scene.time.delayedCall(
            this.config.timing.penaltyDelay,
            () => {
                this.applyPenalty();
            },
            [],
            this
        );

        this.events.push(event);
    }

    scheduleFinish() {
        const event = this.scene.time.delayedCall(
            this.config.timing.finishDelay,
            () => {
                this.finish();
            },
            [],
            this
        );

        this.events.push(event);
    }

    applyPenalty() {
        const minusCoins = numNormalizer.formatNumber(this.scene.dataManager.decreaseCoinsByDemons());
        this.scene.audioManager.playSound('demonStolenCoin');

        this.config.onPenaltyApplied?.({
            minusCoins
        });
    }

    animatePenaltyCoins(delayBeforeStart) {
        const coinsConf = this.config.coins;
        
        const startPoint = new Phaser.Math.Vector2(coinsConf.startPosition.x, coinsConf.startPosition.y);
        const endPoint = new Phaser.Math.Vector2(coinsConf.endPosition.x, coinsConf.endPosition.y);

        const visualCoinsCount = this.coinsPool.length;
        const timeAvailable = this.config.timing.finishDelay - delayBeforeStart;
        const delayBetweenCoins = Math.max(10, (timeAvailable - 800) / visualCoinsCount);

        for (let i = 0; i < visualCoinsCount; i++) {
            const coin = this.coinsPool[i];

            // Подготавливаем монету из пула
            coin.setPosition(startPoint.x, startPoint.y);
            coin.setScale(coinsConf.scale);
            coin.setAlpha(1);
            coin.setVisible(true);
            coin.setActive(true);

            // Анимируем полет по дуге с помощью Easing-функций (очень быстро для CPU)
            this.scene.tweens.add({
                targets: coin,
                x: { value: endPoint.x, ease: 'Linear' },
                y: { value: endPoint.y, ease: 'Cubic.easeIn' },
                duration: Phaser.Math.Between(500, 800),
                delay: i * delayBetweenCoins,
                onComplete: () => {
                    this.scene.tweens.add({
                        targets: coin,
                        scale: 0,
                        alpha: 0,
                        duration: 100,
                        onComplete: () => {
                            // Прячем монету обратно в пул
                            coin.setVisible(false);
                            coin.setActive(false);
                        }
                    });
                }
            });
        }
    }

    finish() {
        this.stopFear();

        this.config.clickZone.setInteractive();
        if (this.config.ratingButton) {
            this.config.ratingButton.setInteractive();
        }

        this.config.dangerBar.restart();
        this.config.onComplete?.();

        this.clearEvents();
        this.destroyMask();

        this.scene.events.emit('demon_penalty_finish');
    }

    createMask() {
        if (!this.config.mask || this.config.mask.enabled !== true) {
            return;
        }

        const maskConfig = this.config.mask;
        const debugConfig = maskConfig.debug || {};

        this.maskGraphics = this.scene.add.graphics().setDepth(maskConfig.depth || 900);

        this.maskGraphics.fillStyle(
            debugConfig.color ?? 0xffffff,
            debugConfig.alpha ?? 1
        );

        // Безопасное получение координат с фоллбэком на нули
        const x = maskConfig.x || 0;
        const y = maskConfig.y || 0;
        const width = maskConfig.width || this.scene.scale.width;
        const height = maskConfig.height || this.scene.scale.height;
        const radius = maskConfig.radius || 0;

        if (radius > 0) {
            this.maskGraphics.fillRoundedRect(x, y, width, height, radius);
        } else {
            this.maskGraphics.fillRect(x, y, width, height);
        }

        this.geometryMask = this.maskGraphics.createGeometryMask();
        this.maskGraphics.setVisible(debugConfig.visible === true);
    }

    applyMask(target) {
        if (!this.geometryMask || !target || typeof target.setMask !== 'function') {
            return;
        }

        target.setMask(this.geometryMask);
    }

    destroyMask() {
        if (this.maskGraphics) {
            this.maskGraphics.destroy();
            this.maskGraphics = null;
        }

        this.geometryMask = null;
    }

    getActiveBandMembers() {
        return this.config.bandMembers.filter((member, index) => {
            return this.config.gameData.band[index];
        });
    }

    clearEvents() {
        if (this.events && this.events.length > 0) {
            this.events.forEach((event) => {
                // Безопасное удаление таймера в Phaser 3.88.2
                if (event && !event.hasDispatched) {
                    event.remove(); 
                }
            });
            this.events = [];
        }
    }
}