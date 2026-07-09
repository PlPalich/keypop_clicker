class defendSystem {
    constructor(scene, config, dataManager, dangerBar) {
        this.scene = scene;
        this.config = config;
        this.dataManager = dataManager;
        this.dangerBar = dangerBar;

        // Вводим переменные состояний для UI
        this.isHovered = false;
        this.isAffordable = false;

        this.create();
    }

    create() {
        const { button, text, icon, coinIcon, reward_advert_icon } = this.config;

        // 1. Отрисовка графических элементов с учетом depth
        this.button = this.scene.add.image(button.x, button.y, button.buttonKey)
            .setScale(button.scale)
            .setDepth(button.depth);

        this.icon = this.scene.add.image(icon.x, icon.y, icon.iconKey)
            .setScale(icon.scale)
            .setDepth(icon.depth);

        this.coinIcon = this.scene.add.image(coinIcon.x, coinIcon.y, coinIcon.iconKey)
            .setScale(coinIcon.scale)
            .setDepth(coinIcon.depth);

        // 2. Получение цены и отрисовка текста с учетом depth
        const initialPrice = this.dataManager.getDefendPrice();
        this.text = this.scene.add.text(text.x, text.y, numNormalizer.formatNumber(initialPrice), {
            fontFamily: text.fontFamily,
            fontSize: text.fontSize,
            color: text.color,
            stroke: text.stroke,
            strokeThickness: text.strokeThickness
        })
        .setOrigin(text.origin.x, text.origin.y)
        .setDepth(text.depth);

        // 3. ДОБАВЛЕНИЕ ИКОНКИ РЕКЛАМЫ
        this.rewardIcon = this.scene.add.image(reward_advert_icon.x, reward_advert_icon.y, reward_advert_icon.key)
            .setScale(reward_advert_icon.scale)
            .setDepth(reward_advert_icon.depth)
            .setInteractive({ useHandCursor: true });

        // Создаем прозрачную интерактивную зону поверх ОСНОВНОЙ кнопки
        const maxDepth = Math.max(button.depth, text.depth, icon.depth, coinIcon.depth);
        this.btnZone = this.scene.add.zone(button.x, button.y, this.button.displayWidth, this.button.displayHeight)
            .setDepth(maxDepth)
            .setInteractive({ useHandCursor: true });

        // 4. Первичная проверка состояния
        this.checkAffordability();

        // 5. Подписка на события от сцены и dataManager
        this.scene.events.on('balance_changed', this.checkAffordability, this);
        this.scene.events.on('reward_changed', this.updatePriceText, this);
        this.scene.events.on('demon_penalty_start', this.handleStartPenalty, this);
        this.scene.events.on('demon_penalty_finish', this.handleFinishPenalty, this);

        // 6. Интерактивность ОСНОВНОЙ кнопки
        this.btnZone.on('pointerdown', this.onButtonClick, this);
        this.btnZone.on('pointerover', this.onPointerOver, this);
        this.btnZone.on('pointerout', this.onPointerOut, this);

        // 7. Интерактивность ИКОНКИ РЕКЛАМЫ
        this.rewardIcon.on('pointerdown', this.onRewardIconClick, this);
        this.rewardIcon.on('pointerover', this.onRewardIconOver, this);
        this.rewardIcon.on('pointerout', this.onRewardIconOut, this);

        // Подписываемся на удаление сцены
        this.scene.events.once('shutdown', this.destroy, this);
    }

    handleStartPenalty() {
        // Моментально отключаем кликабельность обеих зон
        this.btnZone.disableInteractive();
        this.rewardIcon.disableInteractive();

        // Сбрасываем состояния hover
        this.isHovered = false;
        this.onRewardIconOut();
        this.updateVisuals();

        if (this.penaltyTween) {
            this.penaltyTween.stop();
        }

        // Плавно скрываем все визуальные элементы, включая rewardIcon
        this.penaltyTween = this.scene.tweens.add({
            targets: [this.button, this.icon, this.coinIcon, this.text, this.rewardIcon],
            alpha: 0,
            duration: 400,
            ease: 'Sine.easeInOut'
        });
    }

    handleFinishPenalty() {
        if (this.penaltyTween) {
            this.penaltyTween.stop();
        }

        // Возвращаем прозрачность всем элементам
        this.penaltyTween = this.scene.tweens.add({
            targets: [this.button, this.icon, this.coinIcon, this.text, this.rewardIcon],
            alpha: 1,
            delay: 5000,   
            duration: 400, 
            ease: 'Sine.easeInOut',
            onComplete: () => {
                // Возвращаем кликабельность
                this.btnZone.setInteractive({ useHandCursor: true });
                this.rewardIcon.setInteractive({ useHandCursor: true });
                
                this.checkAffordability();
            }
        });
    }

    // --- Обработчики ОСНОВНОЙ кнопки ---
    onPointerOver() {
        this.isHovered = true;
        this.updateVisuals();
    }

    onPointerOut() {
        this.isHovered = false;
        this.updateVisuals();
    }

    // --- Обработчики ИКОНКИ РЕКЛАМЫ ---
    onRewardIconOver() {
        // Увеличиваем на 5% и слегка затемняем при наведении
        const hoverScale = 1.05;
        this.rewardIcon.setTint(0xdddddd).setScale(this.config.reward_advert_icon.scale * hoverScale);
    }

    onRewardIconOut() {
        // Возвращаем как было
        this.rewardIcon.clearTint().setScale(this.config.reward_advert_icon.scale);
    }

    onRewardIconClick() {
        this.scene.audioManager.pauseMainSong();
        this.scene.audioManager.stopAllSFX();
        this.scene.gameData.saveData(this.dataManager);
        game.scene.pause('MainScene');
        const mainScene = this.scene;
        this.scene.gameData.ysdk.adv.showRewardedVideo({
            callbacks: {
                onOpen: function() {
    
                },
                onRewarded: function() {
                    ym(109490557,'reachGoal','reward_ad_demons');
                    mainScene.events.emit('reward_advert');
                },
                onClose: function(wasShown) {
                    game.scene.resume('MainScene');
                },
                onError: function(error) {
                    game.scene.resume('MainScene');
                },
            }
        })
    }

    // --- Логика визуалов и покупки ---
    checkAffordability() {
        this.isAffordable = this.dataManager.canAffordDefend();
        this.updateVisuals();
    }

    updateVisuals() {
        const { button, icon, coinIcon } = this.config;
        
        if (!this.isAffordable) {
            this.button.setTint(0x555555).setScale(button.scale);
            this.icon.setTint(0x555555).setScale(icon.scale);
            this.coinIcon.setTint(0x555555).setScale(coinIcon.scale);
            this.text.setScale(1); 
        } else {
            if (this.isHovered) {
                const hoverScale = 1.05;
                this.button.setTint(0xdddddd).setScale(button.scale * hoverScale);
                this.icon.clearTint().setScale(icon.scale * hoverScale);
                this.coinIcon.clearTint().setScale(coinIcon.scale * hoverScale);
                this.text.setScale(hoverScale);
            } else {
                this.button.clearTint().setScale(button.scale);
                this.icon.clearTint().setScale(icon.scale);
                this.coinIcon.clearTint().setScale(coinIcon.scale);
                this.text.setScale(1);
            }
        }
    }

    updatePriceText() {
        const newPrice = this.dataManager.getDefendPrice();
        this.text.setText(numNormalizer.formatNumber(newPrice));
    }

    onButtonClick() {
        const success = this.dataManager.buyDefend();

        if (success) {
            ym(109490557,'reachGoal','buy_demon_defended');
            this.dangerBar.restart();
            this.checkAffordability();
            this.scene.audioManager.playSound('refreshDangerBar');
        } else {
            this.shakeText();
            this.scene.audioManager.playSound('haveNoMoney');
        }
    }

    shakeText() {
        if (this.scene.tweens.getTweensOf(this.text).length > 0) {
            return;
        }

        const originalX = this.config.text.x;

        this.scene.tweens.add({
            targets: this.text,
            x: originalX + 6,
            duration: 40,
            yoyo: true,
            repeat: 3,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                this.text.setX(originalX);
            }
        });
    }

    destroy() {
        if (this.scene && this.scene.events) {
            this.scene.events.off('balance_changed', this.checkAffordability, this);
            this.scene.events.off('reward_changed', this.updatePriceText, this);
            this.scene.events.off('demon_penalty_start', this.handleStartPenalty, this);
            this.scene.events.off('demon_penalty_finish', this.handleFinishPenalty, this);
            this.scene.events.off('shutdown', this.destroy, this);
        }

        if (this.button) this.button.destroy();
        if (this.icon) this.icon.destroy();
        if (this.coinIcon) this.coinIcon.destroy();
        if (this.text) this.text.destroy();
        if (this.rewardIcon) this.rewardIcon.destroy(); // Уничтожаем новую иконку
        if (this.btnZone) this.btnZone.destroy();
    }
}