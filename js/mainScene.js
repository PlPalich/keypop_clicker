class MainScene extends Phaser.Scene {

    constructor ()
    {
        super('MainScene');
    }

    init(data) {
        this.gameData = data.gameData;
    }

    preload () {    

    }

    create ()
    {
        this.gameData.gameReady();

        this.checkOffline();


        this.initUI();
        this.initializeMainCharacters();

        this.dataManager = new DataManager(this, this.gameData);
        this.balancePanel = new BalancePanel(this, gConfig, this.dataManager);
        this.shopSystem = new ShopSystem(this, shopConfig, this.gameData.localeManager, this.dataManager);
        this.audioManager = new AudioManager(this, audioConfig);
        this.flyingNumberEffect = new FlyingNumberEffect(this, flyingNumberEffectConfig);
        this.clickZone = new ClickZone(this, clickZoneConfig);


        this.clickZone.on('zone_clicked', () => {
            if (this.gameData.band[0]) this.firstPerson.singFor2Seconds();
            if (this.gameData.band[1]) this.secondPerson.singFor2Seconds();
            if (this.gameData.band[2]) this.thirdPerson.singFor2Seconds();

            this.audioManager.playSound('clickOnClickZone');

            const multiply = this.isX2enable ? 2 : 1;
            
            this.audioManager.triggerMainSong();

            let {reward, multip} = this.dataManager.addCoinsForClick(multiply);

            this.balancePanel.updateScoreText(this.dataManager.coins);

            this.flyingNumberEffect.show(reward, {
                variant: this.isX2enable ? 'x2' : 'default'
            });
            
            this.comboBar.increase();
        });

        this.initRewardPerSec();
        this.initDangerBar();
        this.initComboBar();
        this.initDemonPenaltySequence();

        this.defendSystem = new defendSystem(this, defendConfig, this.dataManager, this.dangerBar);

        this.createBackgroundParticles();

        const tutorialConfig = {
            fingerKey: 'finger_icon', // Ключ картинки в Phaser
            depth: 3000,                       // Палец должен быть поверх всего UI
            milestonePrice: shopConfig.items.oneTime[0].price,               // Цена первого milestone
            tabPos: { x: 1752, y: 960 },        // Координаты таба магазина
            btnPos: { x: 1773, y: 151 }         // Координаты кнопки покупки
        };

        this.tutorial = new TutorialSystem(this, tutorialConfig, this.gameData);

        this.autoSave();
        this.startAdvertTimer();

        this.events.on('advert_showed', this.startAdvertTimer, this);
    }

    checkOffline() {
        this.game.events.on('hidden', () => {
            this.audioManager.stopAll(); 
        }, this);
    }

    initRewardPerSec() {
        this.time.addEvent({
            delay: 1000,
            repeat: -1,
            callback: () => {
                this.dataManager.addCoinsForSec();
            }
        });
    }

    initDangerBar() {
        this.dangerBar = new DangerBarController(this, {
            ...dangerBarConfig,
            onEmpty: () => {
                this.handleDangerBarEmpty();
            }
        });

        this.dangerBar.create();
        this.dangerBar.start();
    }

    initComboBar() {
        this.comboBar = new ComboBarController(this, {
            ...comboBarConfig,
            onStateChange: ({ isX2Enabled }) => {
                this.isX2enable = isX2Enabled;
            }
        }, this.DataManager);

        this.comboBar.create();
    }

    initDemonPenaltySequence() {
        this.demonPenaltySequence = new DemonPenaltySequence(this, {
            ...demonPenaltySequenceConfig,
            gameData: this.gameData,
            bandMembers: [
                this.firstPerson,
                this.secondPerson,
                this.thirdPerson
            ],
            balancePanel: this.balancePanel,
            clickZone: this.clickZone,
            ratingButton: this.UI.ratingBtn,
            dangerBar: this.dangerBar,
            onPenaltyApplied: ({ minusCoins }) => {
                this.flyingNumberEffect.show(minusCoins, {
                    variant: 'danger',
                    x: this.balancePanel.elements.scoreBg.x - 100,
                    y: this.balancePanel.elements.scoreBg.y + 100,
                    formatValue: (value) => `-${value}`
                });
            }
        });
    }

    handleDangerBarEmpty() {
        ym(109490557,'reachGoal','demon_attack');

        this.clickZone.disableInteractive();

        if (this.UI.ratingBtn) {
            this.UI.ratingBtn.disableInteractive();
        }

        this.demonPenaltySequence.start();
    }


    initializeMainCharacters() {
        this.firstPerson = new Person0(this);
        this.secondPerson = new Person1(this);
        this.thirdPerson = new Person2(this);
    }

    uploadCharacter(number) {
        if (number == 1) {
            this.secondPerson.openCharacter();
        } else if (number == 2) {
            this.thirdPerson.openCharacter();
        }
    }

    initUI() {
        this.UI = {};
        this.UI.background = this.add.image(gConfig.game.width / 2, gConfig.game.height / 2, 'background').setDepth(0);
        this.initRatingBtn();
    }


    initRatingBtn() {
        if ( !this.gameData.isPlayerAuthorized() ) {
            return
        }
        this.UI.ratingBtn = this.add.image(gConfig.ratingBtnCoordinates.x, gConfig.ratingBtnCoordinates.y, 'ratingBtn').setDepth(1);
        this.UI.ratingBtn.setInteractive();
        this.UI.ratingBtn.on('pointerover', () => {
            this.UI.ratingBtn.setScale(1.05);
        });
        this.UI.ratingBtn.on('pointerout', () => {
            this.UI.ratingBtn.setScale(1);
        });
        this.UI.ratingBtn.on('pointerdown', () => {
            ym(109490557,'reachGoal','rating_opened');
            this.audioManager.playSound('clickOnClickZone');
            this.gameData.setPopularity( this.dataManager.getCurrentPopularity() ); 
            this.audioManager.pauseMainSong();
            this.audioManager.stopAllSFX();
            this.gameData.saveData(this.dataManager);
            game.scene.start('ratingScene', { gameData: this.gameData} );
            game.scene.pause('MainScene');
            //возможно нужно добавить выключение всех аудио
        });
    }

    createBackgroundParticles() {
        const particleCount = 50;
        
        this.backgroundParticles = [];
        
        for (let i = 0; i < particleCount; i++) {
            const particle = this.add.circle(
                Math.random() * this.scale.width,
                Math.random() * this.scale.height,
                10 + Math.random() * 10,
                0xFFFFFF,
                0.3
            );
            particle.setDepth(40);
            
            this.tweens.add({
                targets: particle,
                x: Math.random() * this.scale.width,
                y: Math.random() * this.scale.height,
                alpha: 0.1 + Math.random() * 0.4,
                duration: 5000 + Math.random() * 3000,
                repeat: -1,
                yoyo: true,
                ease: 'Sine.easeInOut'
            });
            
            this.backgroundParticles.push(particle);
        }
    }

    autoSave() {
        this.time.addEvent({
            delay: 5000,
            repeat: -1,
            callback: () => {
                this.gameData.saveData(this.dataManager);
            },
        });
    }

    startAdvertTimer() {
        if (this.currentAdvertTimer) {
            this.currentAdvertTimer.destroy();
        }

        this.currentAdvertTimer = this.time.addEvent({
            delay: 61000,
            repeat: 0,
            callback: () => {
                this.audioManager.pauseMainSong();
                this.audioManager.stopAllSFX();
                this.gameData.saveData(this.dataManager);
                this.scene.launch('advertScene');
                this.scene.pause('MainScene');
            },
        });
    }

    update ()
    {

    }
}