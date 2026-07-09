class advertScene extends Phaser.Scene {
    constructor() {
        super({ key: 'advertScene' });
    }

    init() {
        // Начальное значение таймера
        this.timeLeft = 2;
    }

    preload() {
        // Если нужны картинки для фона или иконок — загружаем их тут
    }

    create() {
        // 1. Черный квадрат на весь экран с alpha = 0.7
        // setInteractive() блокирует клики по основной сцене, пока висит предупреждение
        this.overlay = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, 0.85)
            .setOrigin(0, 0)
            .setInteractive();

        // Получаем центр экрана для удобного позиционирования
        const centerX = this.scale.width / 2;
        const centerY = this.scale.height / 2;

        const mainScene = this.scene.get('MainScene');
        // 2. Текст "Реклама через.."
        this.titleText = this.add.text(centerX - 70, centerY, mainScene.gameData.localeManager.getKeyName('advert'), {
            fontFamily: 'Benbow_Regular', // Можешь заменить на свой кастомный шрифт
            fontSize: '70px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5, 0.5);

        // 3. Текст самого таймера (начинается с this.timeLeft, то есть с 2)
        this.timerText = this.add.text(centerX + 300, centerY, this.timeLeft.toString(), {
            fontFamily: 'Benbow_Regular',
            fontSize: '80px',
            color: '#f7e49b', // Выделяем цифры цветом
            stroke: '#000000',
            strokeThickness: 6,
            fontStyle: 'bold'
        }).setOrigin(0.5, 0.5);

        // 4. Запускаем таймер, который срабатывает каждую секунду (1000 мс)
        this.countdownEvent = this.time.addEvent({
            delay: 1000,
            repeat: 2, // Повторить 2 раза (итого 3 срабатывания: для 2->1, 1->0, 0->End)
            callback: this.onTimerTick,
            callbackScope: this
        });
    }

    onTimerTick() {
        this.timeLeft--;

        if (this.timeLeft >= 1) {
            // Обновляем текст на экране (пока не ушли в минус)
            this.timerText.setText(this.timeLeft.toString());
            
            // Можно добавить небольшую анимацию пульсации цифры для красоты
            this.tweens.add({
                targets: this.timerText,
                scale: 1.2,
                duration: 150,
                yoyo: true
            });
        } else if (this.timeLeft == 0) {
            // Когда timeLeft стал -1 (таймер завершился)
            this.onComplete();
        }
    }

    onComplete() {
        const mainScene = this.scene.get('MainScene');
        mainScene.gameData.ysdk.adv.showFullscreenAdv({
            callbacks: {
                onOpen: () => {
                    
                },
                onClose: (wasShown) => {
                    mainScene.events.emit('advert_showed');
                    
                    // Снимаем MainScene с паузы
                    this.scene.resume('MainScene');
                    
                    // Останавливаем и уничтожаем саму сцену рекламы
                    this.scene.stop();
                },
                onError: (error) => {
                    // То же самое со стрелочной функцией
                    mainScene.events.emit('advert_showed');
                    this.scene.resume('MainScene');
                    this.scene.stop();
                }
            }
        });
    }

    update() {

    }
}