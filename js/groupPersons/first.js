class Person0 {
    constructor(scene) {
        this.scene = scene;

        if (!this.scene.gameData.isPersonAnimationExist[0]) {
            this.scene.anims.create({
                key: '0sing',
                frames: this.scene.anims.generateFrameNumbers('0sing', { start: 0, end: 15 }),
                frameRate: 10,
                repeat: -1,
            });
            this.scene.anims.create({
                key: '0fear',
                frames: this.scene.anims.generateFrameNumbers('0fear', { start: 0, end: 11 }),
                frameRate: 9,
                repeat: 0,
            });
            this.scene.anims.create({
                key: '0idle',
                frames: this.scene.anims.generateFrameNumbers('0idle', { start: 0, end: 15 }),
                frameRate: 9,
                repeat: -1,
            });
            this.scene.anims.create({
                key: '0fearing',
                frames: this.scene.anims.generateFrameNumbers('0fear', { start: 5, end: 10 }),
                frameRate: 10,
                repeat: -1,
            });
            this.scene.gameData.isPersonAnimationExist[0] = true;
        }

        let x = gConfig.personCoordinates[0].x;
        let y = gConfig.personCoordinates[0].y;

        this.person = this.scene.add.sprite(x, y, '0sing', 0).setDepth(7).setScale(2);

        this.isSinging = false;
        this.isFearing = false;

        this.person.play('0idle');
        
    }

    singFor2Seconds() {
        if (this.isSinging) {
            this.currentAnimationTimer.destroy();
        } else {
            this.person.play('0sing');
            this.isSinging = true;
        }
        this.currentAnimationTimer = this.scene.time.addEvent({
            delay: 1500,
            repeat: 0,
            callback: () => {
                this.person.stop('0sing');
                this.isSinging = false;
                this.person.play('0idle');
            },
        });
        
    }

    startFearing() {
        if (this.isSinging) {
            this.currentAnimationTimer.destroy();
            this.isSinging = false;
        }
        this.person.play('0fear');
        this.scene.time.addEvent({
            delay: 1500,
            repeat: 0,
            callback: () => {
                this.person.stop('0fear');
                this.person.play('0fearing');
            },
        });
        
    }

    stopFearing() {
        this.person.stop('0fearing');
        this.person.play('0idle');
    }


    wakeUp_fromBed_toCoin_toTable(coinObj) {
        this.scene.tweens.chain({
            targets: this.pet,
            tweens: [
                { 
                    onStart: () => {
                        //почему то смещается по y координате при запуске анимации просыпания
                        this.pet.y -= 55;
                        this.pet.x += 10;
                        this.pet.setScale(1);
                        this.pet.play('wakeUp_labubu');
                        this.isSleeping = false;
                    },
                    alpha: 0.999,
                    duration: 400, 
                    ease: 'Linear',
                    onComplete: () => {
                    },
                },
                { 
                    onStart: () => {
                        this.pet.play('jump_labubu');
                    },
                    alpha: 1,
                    duration: 350, 
                    ease: 'Linear'
                },
                { 
                    x: coinObj.x,
                    y: coinObj.y,
                    duration: 350, 
                    ease: 'Linear',
                    onComplete: () => {
                        coinObj.coin.destroy();
                        this.scene.getCoinSound.play();
                        // добавить floating text с наградой
                        
                        this.scene.updateProgressBar();
                    }
                },
                { 
                    x: this.scene.table.x,
                    y: this.scene.table.y - 200,
                    duration: 350, 
                    ease: 'squad.easeIn'
                },
                { 
                    onStart: () => {
                        this.pet.setFlipX(true);
                    },
                    alpha: 0.999,
                    duration: 200, 
                    ease: 'Linear'
                },
            ],
            onComplete: () => {
                this.checkQueueWhileMoving();
            }
        });
    }

    
}