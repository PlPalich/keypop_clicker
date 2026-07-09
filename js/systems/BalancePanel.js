class BalancePanel {
    constructor(scene, config, dataManager) {
        this.scene = scene;
        this.config = config;
        this.gameData = dataManager;


        this.elements = {};
        this.create();


        this.scene.events.on('balance_changed', this.handleBalanceChanged, this);
        this.scene.events.on('reward_changed', this.updatePerSecReward, this);
        this.scene.events.on('popularity_changed', this.updatePopularityText, this);
    }


    updatePopularityText() {
        let value = this.gameData.popularity;
        this.elements.popularityText.setText(numNormalizer.formatNumber(value));
    }


    updatePerSecReward() {
        let value = this.gameData.rewardPerSec;
        this.elements.rewPerSecText.setText(numNormalizer.formatNumber(value));
    }


    handleBalanceChanged(newCoinsValue) {
        // Вызываем уже существующий метод обновления текста
        this.updateScoreText(numNormalizer.formatNumber(newCoinsValue));
    }


    create() {
        this.elements.scoreBg = this.scene.add
            .image(this.config.scoreBgCoordinates.x, this.config.scoreBgCoordinates.y, 'scoreBg')
            .setDepth(1);


        this.elements.secRewardBg = this.scene.add
            .image(this.config.secRewardBgCoordinates.x, this.config.secRewardBgCoordinates.y, 'secRewardBg')
            .setDepth(1);


        this.elements.popularityBg = this.scene.add
            .image(this.config.popularityBgCoordinates.x, this.config.popularityBgCoordinates.y, 'popularityBg')
            .setDepth(1);


        this.elements.popularityIcon = this.scene.add
            .image(
                this.elements.popularityBg.x + 70,
                this.elements.popularityBg.y,
                'popularityIcon'
            )
            .setDepth(2);


        this.elements.coinsText = this.scene.add.text(
            this.elements.scoreBg.x,
            this.elements.scoreBg.y,
            numNormalizer.formatNumber(this.gameData.coins),
            {
                fontSize: '50px',
                fontFamily: 'Benbow_Regular',
                color: '#4C042F',
                stroke: '#2507252b',
                strokeThickness: 4,
                fontStyle: 'bold'
            }
        )
            .setDepth(20)
            .setOrigin(0.5, 0.5);


        this.elements.coinIconScore = this.scene.add
            .image(this.elements.scoreBg.x + 140, this.elements.scoreBg.y, 'coin')
            .setDepth(5)
            .setScale(1);


        this.elements.rewPerSecText = this.scene.add.text(
            this.elements.secRewardBg.x,
            this.elements.secRewardBg.y,
            numNormalizer.formatNumber(this.gameData.rewardPerSec),
            {
                fontSize: '30px',
                fontFamily: 'Benbow_Regular',
                color: '#4C042F',
                stroke: '#2507252b',
                strokeThickness: 1,
                fontStyle: 'bold'
            }
        )
            .setDepth(20)
            .setOrigin(1, 0.5);


        this.elements.coinIconPerSecRew = this.scene.add
            .image(this.elements.secRewardBg.x + 20, this.elements.secRewardBg.y, 'coin')
            .setDepth(5)
            .setScale(0.6);


        this.elements.perSecText = this.scene.add.text(
            this.elements.secRewardBg.x + 70,
            this.elements.secRewardBg.y,
            this.scene.gameData.localeManager.getKeyName('per_second'),
            {
                fontSize: '25px',
                fontFamily: 'Benbow_Regular',
                color: '#4C042F',
                stroke: '#2507252b',
                strokeThickness: 1,
                fontStyle: 'bold'
            }
        )
            .setDepth(20)
            .setOrigin(0.5, 0.5);



        this.elements.popularityText = this.scene.add.text(
            gConfig.popularityBgCoordinates.x - 20,
            gConfig.popularityBgCoordinates.y,
            numNormalizer.formatNumber(this.gameData.popularity),
            {
                fontSize: '50px',
                fontFamily: 'Benbow_Regular',
                color: '#4C042F',
                stroke: '#2507252b',
                strokeThickness: 4,
                fontStyle: 'bold'
            }
        )
            .setDepth(20)
            .setOrigin(0.5, 0.5);



    }


    updateScoreText(value) {
        this.shakeNumber(this.elements.coinsText);
        this.elements.coinsText.setText(numNormalizer.formatNumber(value));
    }


    updateRewardPerSecText(value) {
        this.elements.rewPerSecText.setText(numNormalizer.formatNumber(value));
    }


    shakeNumber(target) {
        this.scene.tweens.add({
            targets: target,
            angle: -10,
            duration: 50,
            yoyo: true,
            repeat: 0,
            ease: 'Linear',
            onComplete: () => {
                target.angle = 0;
            }
        });
    }


    getCoinsText() {
        return this.elements.coinsText;
    }


    destroy() {
        this.scene.events.off('balance_changed', this.handleBalanceChanged, this);


        this.scene.events.off('reward_changed', this.updatePerSecReward, this);


        this.scene.events.off('popularity_changed', this.updatePopularityText, this);
        // ... удаление остальных элементов
    }
}