class TutorialSystem {
    constructor(scene, config, dataManager) {
        this.scene = scene;
        this.config = config;
        this.dataManager = dataManager;
        
        this.finger = null;
        this.clickTween = null;
        this.slideTween = null;

        // Состояния: 0 - ждем денег, 1 - указываем на таб, 2 - скользим, 3 - указываем на кнопку, 4 - завершен
        this.step = 0; 

        this.create();
    }

    create() {
        // 1. Проверяем, пройден ли туториал. Если да — ничего не делаем.
        // Предполагается, что в dataManager есть метод типа isTutorialCompleted()
        if (this.dataManager.isTutorialCompleted()) {
            this.step = 4;
            return;
        }

        // Если не пройден, начинаем слушать баланс
        this.scene.events.on('balance_changed', this.checkBalance, this);

        // Слушаем события от интерфейса (клики игрока)
        this.scene.events.on('tutorial_tab_clicked', this.handleTabClick, this);
        this.scene.events.on('tutorial_milestone_bought', this.handleMilestoneBought, this);

        // Защита от утечек при перезапуске сцены
        this.scene.events.once('shutdown', this.destroy, this);

        // Проверяем баланс сразу при создании (вдруг денег уже хватает)
        this.checkBalance();
    }

    checkBalance() {
        if (this.step !== 0) return;

        const currentBalance = this.scene.dataManager.getBalance();
        if (currentBalance >= this.config.milestonePrice) {
            this.step = 1;
            
            // Денег хватает, отписываемся от проверки баланса
            this.scene.events.off('balance_changed', this.checkBalance, this);
            
            this.showFingerAtTab();
        }
    }

    showFingerAtTab() {
        const { tabPos, fingerKey, depth } = this.config;

        this.finger = this.scene.add.image(tabPos.x, tabPos.y, fingerKey)
            .setDepth(depth || 2000)
            .setOrigin(0.2, 0.1); // Смещение, чтобы палец указывал кончиком на координаты

        this.startClickAnimation();
    }

    startClickAnimation() {
        if (this.clickTween) {
            this.clickTween.stop();
        }
        
        this.finger.setScale(1);

        // Анимация "нажатия" (уменьшение и возврат)
        this.clickTween = this.scene.tweens.add({
            targets: this.finger,
            scale: 0.85,
            duration: 400,
            yoyo: true,
            repeat: -1, // Бесконечно, пока игрок не кликнет
            ease: 'Sine.easeInOut'
        });
    }

    handleTabClick() {
        // Реагируем только если мы на шаге указания на таб
        if (this.step !== 1) return;
        this.step = 2; // Переходим в состояние скольжения

        if (this.clickTween) {
            this.clickTween.stop();
        }
        this.finger.setScale(1);

        const { btnPos } = this.config;

        // Плавное скольжение к кнопке покупки
        this.slideTween = this.scene.tweens.add({
            targets: this.finger,
            x: btnPos.x,
            y: btnPos.y,
            duration: 400,
            ease: 'Cubic.easeInOut',
            onComplete: () => {
                this.step = 3;
                this.startClickAnimation(); // Снова начинаем "кликать"
            }
        });
    }

    handleMilestoneBought() {
        // Реагируем только если мы указывали на кнопку покупки
        if (this.step !== 3) return;
        this.step = 4;

        this.completeTutorial();
    }

    completeTutorial() {
        // Сохраняем в сохранки, что туториал пройден
        this.dataManager.completeTutorial();

        // Плавно скрываем и удаляем палец
        if (this.clickTween) this.clickTween.stop();
        if (this.slideTween) this.slideTween.stop();

        this.scene.tweens.add({
            targets: this.finger,
            alpha: 0,
            duration: 300,
            onComplete: () => {
                this.destroy();
            }
        });
    }

    destroy() {
        if (this.scene && this.scene.events) {
            this.scene.events.off('balance_changed', this.checkBalance, this);
            this.scene.events.off('tutorial_tab_clicked', this.handleTabClick, this);
            this.scene.events.off('tutorial_milestone_bought', this.handleMilestoneBought, this);
            this.scene.events.off('shutdown', this.destroy, this);
        }

        if (this.clickTween) {
            this.clickTween.stop();
            this.clickTween = null;
        }
        if (this.slideTween) {
            this.slideTween.stop();
            this.slideTween = null;
        }

        if (this.finger) {
            this.finger.destroy();
            this.finger = null;
        }
    }
}