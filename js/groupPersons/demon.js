class demon {
    constructor(scene, demonNumber) {
        this.scene = scene;
        this.demonNumber = demonNumber;

        this.createAnimationIfNeeded();
        this.createSprite();
    }

    createAnimationIfNeeded() {
        if (!this.scene.gameData.isPersonAnimationExist[3]) {
            this.scene.anims.create({
                key: 'demonJump',
                frames: this.scene.anims.generateFrameNumbers('demonJump', { start: 0, end: 15 }),
                frameRate: 10,
                repeat: -1,
            });

            this.scene.gameData.isPersonAnimationExist[3] = true;
        }
    }

    createSprite() {
        const demonConfig = gConfig.demonCoordinates[this.demonNumber];
        const x = demonConfig.x;
        const y = demonConfig.y;
        const scale = demonConfig.scale;

        this.person = this.scene.add
            .sprite(x, y, 'demonJump', 0)
            .setDepth(15)
            .setScale(scale);

        if (scale == 1) {
            this.person.setDepth(6);
        }
    }

    jumpAnimation(num) {
        // Защита от запуска анимации на уничтоженном объекте
        if (!this.person || !this.person.active) return;

        if (num == 1) {
            this.scene.tweens.chain({
                targets: this.person,
                tweens: [
                    {
                        onStart: () => {
                            if (this.person && this.person.active) {
                                this.person.play('demonJump');
                            }
                        },
                        alpha: 0.999,
                        duration: 700,
                        ease: 'Linear'
                    },
                    {
                        // Используем встроенный относительный синтаксис Phaser
                        x: '+=700',
                        y: '-=1000',
                        duration: 300,
                        ease: 'Linear'
                    },
                    {
                        x: '+=300', // Так как x уже сдвинулся на +700, добавляем еще +300 (чтобы в сумме было +1000)
                        y: '+=1000', // Возвращаем Y обратно
                        duration: 300,
                        ease: 'Sine.easeIn' // Squad.easeIn в Phaser пишется как Sine, Quad, Cubic и т.д.
                    },
                ],
                onComplete: () => {
                    // Передаем num дальше, чтобы логика не ломалась!
                    this.jumpAnimation(num); 
                }
            });
        } else {
            this.scene.tweens.chain({
                targets: this.person,
                tweens: [
                    {
                        onStart: () => {
                            if (this.person && this.person.active) {
                                this.person.play('demonJump');
                            }
                        },
                        alpha: 0.999,
                        duration: 700,
                        ease: 'Linear'
                    },
                    {
                        x: '+=500',
                        y: '-=175',
                        duration: 300,
                        ease: 'Linear'
                    },
                    {
                        x: '+=500', 
                        y: '+=175', 
                        duration: 300,
                        ease: 'Sine.easeIn'
                    },
                ],
                onComplete: () => {
                    // Передаем num дальше!
                    this.jumpAnimation(num);
                }
            });
        }
    }

    // Эти методы мы оставляем на случай, если где-то еще в коде они вызываются,
    // хотя в новой версии DemonPenaltySequence маска висит на контейнере.
    setMask(mask) {
        if (this.person) this.person.setMask(mask);
    }

    clearMask() {
        if (this.person) this.person.clearMask();
    }

    // --- ЖИЗНЕННО ВАЖНЫЙ МЕТОД ---
    // Без него твины работали вечно, создавая лаги и утечки памяти
    destroy() {
        if (this.person) {
            // Убиваем все бесконечные анимации и цепочки прыжков
            this.scene.tweens.killTweensOf(this.person);
            
            // Уничтожаем сам спрайт
            this.person.destroy();
            this.person = null;
        }
    }
}