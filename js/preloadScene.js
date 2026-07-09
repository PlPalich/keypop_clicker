class preload extends Phaser.Scene {

    constructor ()
    {
        super('preload');
    }

    preload ()
    {
        this.load.audio('click_sound', './assets/sounds/click.mp3');
        this.load.audio('buy_item', './assets/sounds/buy_item.mp3');
        this.load.audio('buy_milestone', './assets/sounds/buy_milestone.mp3');
        this.load.audio('demon_coin', './assets/sounds/demon_coin.mp3');
        this.load.audio('demons_attack', './assets/sounds/demons_attack.mp3');
        this.load.audio('demons_alert', './assets/sounds/demons_alert.mp3');
        this.load.audio('fear1', './assets/sounds/fear1.mp3');
        this.load.audio('fear2', './assets/sounds/fear2.mp3');
        this.load.audio('fear3', './assets/sounds/fear3.mp3');
        this.load.audio('no_money', './assets/sounds/no_money.mp3');
        this.load.audio('refresh_bar', './assets/sounds/refresh_bar.mp3');
        this.load.audio('main_song', './assets/sounds/main_song.mp3');

        this.load.image('background', './assets/UI/background.png');
        this.load.image('scoreBg', './assets/UI/scoreBg.png');
        this.load.image('secRewardBg', './assets/UI/secRewardBg.png');
        this.load.image('popularityBg', './assets/UI/popularityBg.png');
        this.load.image('popularityIcon', './assets/UI/popularityIcon.png');
        this.load.image('ratingBtn', './assets/UI/ratingBtn.png');
        this.load.image('pBarRedBg', './assets/UI/pBarRedBg.png');
        this.load.image('pBarRedActive', './assets/UI/pBarRedActive.png');
        this.load.image('pBarYellowBg', './assets/UI/pBarYellowBg.png');
        this.load.image('pBarYellowActive', './assets/UI/pBarYellowActive.png');
        this.load.image('coin', './assets/UI/coin.png');
        this.load.image('pBarYellowLine', './assets/UI/pBarYellowLine.png');
        this.load.image('multip2CoinIcon', './assets/UI/multip2Coin.png');
        this.load.image('shopBg', './assets/UI/shopBg.png');
        this.load.image('shopItemBg', './assets/UI/shopItemBg.png');
        this.load.image(shopConfig.layout.buttonTexture, './assets/UI/buyButton.png');
        this.load.image('second', './assets/UI/second.png');
        this.load.image('third', './assets/UI/third.png');
        this.load.image('btn_tab', './assets/UI/btn.png');
        this.load.image('defend_button', './assets/UI/defendButton.png');
        this.load.image('shield_up', './assets/UI/shieldUpIcon.png');
        this.load.image('reward_advert', './assets/UI/reward_advert.png'); 
        this.load.image('finger_icon', './assets/UI/finger_icon.png');

        //shopItems
        for (let i = 0; i < shopConfig.items.upgrades.length; i++) {
            let id = shopConfig.items.upgrades[i].id;
            let imageFormat = '.png';

            if (shopConfig.items.upgrades[i].rewardType == 'per_click') {
                this.load.image(id, CLICK_DIRECTORY + id + imageFormat);
            } else if (shopConfig.items.upgrades[i].rewardType == 'per_second') {
                this.load.image(id, SECOND_DIRECTORY + id + imageFormat);
            }
        }
        for (let i = 0; i < shopConfig.items.oneTime.length; i++) {
            let id = shopConfig.items.oneTime[i].id;
            let imageFormat = '.png';

            this.load.image(id, MILESTONE_DIRECTORY + id + imageFormat);
        }

        this.load.spritesheet('0sing', './assets/animations/0sing.png', { frameWidth: 512, frameHeight: 512 });
        this.load.spritesheet('0fear', './assets/animations/0fear.png', { frameWidth: 512, frameHeight: 512 });
        this.load.spritesheet('0idle', './assets/animations/0idle.png', { frameWidth: 512, frameHeight: 512 });

        this.load.spritesheet('1sing', './assets/animations/1sing.png', { frameWidth: 512, frameHeight: 512 });
        this.load.spritesheet('1fear', './assets/animations/1fear.png', { frameWidth: 512, frameHeight: 512 });
        this.load.spritesheet('1idle', './assets/animations/1idle.png', { frameWidth: 512, frameHeight: 512 });

        this.load.spritesheet('2sing', './assets/animations/2sing.png', { frameWidth: 512, frameHeight: 512 });
        this.load.spritesheet('2fear', './assets/animations/2fear.png', { frameWidth: 512, frameHeight: 512 });
        this.load.spritesheet('2idle', './assets/animations/2idle.png', { frameWidth: 512, frameHeight: 512 });

        this.load.spritesheet('demonJump', './assets/animations/demonJump.png', { frameWidth: 512, frameHeight: 512 });

    }

    create()
    {
        
        this.gameData = new GameData();
        let gameData = this.gameData;

        YaGames.init().then(_ysdk => {
            console.log('Yandex SDK initialized');
            gameData.ysdk = _ysdk;
            let userLang = _ysdk.environment.i18n.lang;
        
            if (userLang === 'ru' || userLang === 'be' || userLang === 'kk' || userLang === 'uk' || userLang === 'uz') {
                gameData.userLang = 'ru';
            } else {
                gameData.userLang = 'en';
            }

            gameData.localeManager = new localeManager(gameData.userLang, LOCALES);

            gameData.ysdk.getPlayer({ scopes: false }).then(_player => {
                gameData.playerYandex = _player;

                gameData.isAuthorized = gameData.playerYandex.isAuthorized();

                gameData.playerYandex.getData().then(res => {

                    // this.gameData.resetUserData();

                    if (res.coins === undefined) {
                        this.gameData.initNewPlayer();
                    } else {
                        this.gameData.loadSavedData(res);
                    }

                    game.scene.start('MainScene', { gameData: this.gameData} );
                    const mainScene = this.scene.get('MainScene');

                    gameData.ysdk.adv.showFullscreenAdv({
                        callbacks: {
                            onOpen: function() {
                                mainScene.events.emit('advert_opened');
                                game.scene.stop('preload');
                                game.scene.pause('MainScene');
                            },
                            onClose: function(wasShown) {
                                game.scene.resume('MainScene');
                                game.scene.stop('preload');
                            },
                            onError: function(error) {
                                game.scene.resume('MainScene');
                                game.scene.stop('preload');
                                console.log(error);
                            },
                        }
                    });
                }).catch(err => {
                    console.log(err);
                });
            }).catch(err => {
                console.log(err);
            });
        });
    }
}