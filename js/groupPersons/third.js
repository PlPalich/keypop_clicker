class Person2 {
    constructor(scene) {
        this.scene = scene;

        if (!this.scene.gameData.isPersonAnimationExist[2]) {
            this.scene.anims.create({
                key: '2sing',
                frames: this.scene.anims.generateFrameNumbers('2sing', { start: 0, end: 15 }),
                frameRate: 10,
                repeat: -1,
            });
            this.scene.anims.create({
                key: '2fear',
                frames: this.scene.anims.generateFrameNumbers('2fear', { start: 0, end: 15 }),
                frameRate: 10,
                repeat: 0,
            });
            this.scene.anims.create({
                key: '2idle',
                frames: this.scene.anims.generateFrameNumbers('2idle', { start: 0, end: 15 }),
                frameRate: 9,
                repeat: -1,
            });
            this.scene.anims.create({
                key: '2fearing',
                frames: this.scene.anims.generateFrameNumbers('2fear', { start: 10, end: 15 }),
                frameRate: 10,
                repeat: -1,
            });
            this.scene.gameData.isPersonAnimationExist[2] = true;
        }

        let x = gConfig.personCoordinates[2].x;
        let y = gConfig.personCoordinates[2].y;

        this.person = this.scene.add.sprite(x, y, '2sing', 0).setDepth(6).setScale(1.8);

        if (!scene.gameData.band[2]) {
            this.person.setAlpha(0);
        }

        this.isSinging = false;
        this.isFearing = false;

        this.person.play('2idle');
        
    }

    openCharacter() {
        this.person.setAlpha(1);
    }

    singFor2Seconds() {
        if (this.isSinging) {
            this.currentAnimationTimer.destroy();
        } else {
            this.person.play('2sing');
            this.isSinging = true;
        }
        this.currentAnimationTimer = this.scene.time.addEvent({
            delay: 1500,
            repeat: 0,
            callback: () => {
                this.person.stop('2sing');
                this.isSinging = false;
                this.person.play('2idle');
            },
        });
        
    }

    startFearing() {
        if (this.isSinging) {
            this.currentAnimationTimer.destroy();
            this.isSinging = false;
        }
        this.person.play('2fear');
        this.scene.time.addEvent({
            delay: 1500,
            repeat: 0,
            callback: () => {
                this.person.stop('2fear');
                this.person.play('2fearing');
            },
        });
    }

    stopFearing() {
        this.person.stop('2fearing');
        this.person.play('2idle');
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