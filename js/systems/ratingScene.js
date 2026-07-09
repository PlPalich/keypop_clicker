class ratingScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ratingScene' });
    }

    init(data) {
        this.gameData = data.gameData;
        this.config = ratingConfig; // Или прокидывай через data.config
    }

    preload() {
        this.load.image('item_bg',      './assets/UI/item_bg.png');
        this.load.image('rating_bg',    './assets/UI/rating_bg.png');
        this.load.image('close_button', './assets/UI/close_button.png');
    }

    create() {
        // 1. Темный оверлей (перехватывает все клики сквозь себя)
        this.overlay = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, this.config.overlayAlpha)
            .setOrigin(0, 0)
            .setInteractive();

        // 2. Фон таблицы
        const bgConf = this.config.bg;
        this.bgImage = this.add.image(bgConf.x, bgConf.y, bgConf.key)
            .setOrigin(bgConf.originX, bgConf.originY)
            .setScale(bgConf.scale);

        // 3. Статичные тексты (в начале пустые/дефолтные, обновятся после ответа от Яндекса)
        this.tableNameText = this.createTextObj(this.config.table_name_text, this.gameData.localeManager.getKeyName('rating_table_name'));
        this.playerScoreText = this.createTextObj(this.config.player_score_text, '');
        
        const globIconConf = this.config.popularity_icon;
        this.globalPopularityIcon = this.add.image(globIconConf.x, globIconConf.y, globIconConf.key)
            .setOrigin(globIconConf.originX, globIconConf.originY)
            .setScale(globIconConf.scale);

        this.playerPositionText = this.createTextObj(this.config.player_position_text, '');

        // 4. Кнопка закрытия
        this.createCloseButton();

        // 5. Инициализация маски и контейнера для скролла
        this.initListContainer();
        this.setupScrolling();

        // 6. Загрузка данных SDK (с учетом кэша)
        this.loadRatingData();
    }

    createTextObj(conf, defaultText) {
        return this.add.text(conf.x, conf.y, defaultText, {
            fontFamily: conf.fontFamily,
            fontSize: conf.fontSize,
            color: conf.color,
            stroke: conf.stroke,
            strokeThickness: conf.strokeThickness
        }).setOrigin(conf.originX, conf.originY);
    }

    createCloseButton() {
        const btnConf = this.config.closeButton;
        this.closeBtn = this.add.image(btnConf.x, btnConf.y, btnConf.key)
            .setOrigin(btnConf.originX, btnConf.originY)
            .setScale(btnConf.scale)
            .setInteractive({ useHandCursor: true });

        // Интерактивность
        this.closeBtn.on('pointerover', () => this.closeBtn.setTint(0xdddddd));
        this.closeBtn.on('pointerout', () => this.closeBtn.clearTint());
        this.closeBtn.on('pointerdown', () => {
            const mainScene = this.scene.get('MainScene');
            this.gameData.ysdk.adv.showFullscreenAdv({
                callbacks: {
                    onOpen: function() {
        
                    },
                    onClose: function(wasShown) {
                        mainScene.events.emit('advert_showed');
                        game.scene.resume('MainScene');
                        game.scene.stop('ratingScene');
                    },
                    onError: function(error) {
                        mainScene.events.emit('advert_showed');
                        game.scene.resume('MainScene');
                        game.scene.stop('ratingScene');
                    },
                }
            });

        });
    }

    initListContainer() {
        const maskConf = this.config.mask;
        
        // Запоминаем геометрию маски для скролла
        this.listX = maskConf.x;
        this.listY = maskConf.y;
        this.listWidth = maskConf.width;
        this.listHeight = maskConf.height;

        this.itemsContainer = this.add.container(this.listX, this.listY);

        // Создаем маску
        const maskGraphics = this.make.graphics();
        maskGraphics.fillStyle(0xffffff);
        maskGraphics.fillRect(this.listX, this.listY, this.listWidth, this.listHeight);
        
        const mask = new Phaser.Display.Masks.GeometryMask(this, maskGraphics);
        this.itemsContainer.setMask(mask);

        // Дебаг маски
        if (maskConf.debug) {
            const debugGraphics = this.add.graphics();
            debugGraphics.lineStyle(4, 0xff0000);
            debugGraphics.strokeRect(this.listX, this.listY, this.listWidth, this.listHeight);
        }
    }

    async loadRatingData() {
        // Узнаем текущий счет игрока (считаем, что у dataManager/gameData есть геттер, замени на свой)
        const currentScore = this.gameData.getPopularity ? this.gameData.getPopularity() : 0;

        // Проверяем кэш
        if (this.gameData.cachedRatingData && this.gameData.cachedRatingScore === currentScore) {
            this.renderLeaderboard(this.gameData.cachedRatingData);
            return;
        }

        try {
            // SDK возвращает Promise, дожидаемся
            const response = await this.gameData.getRatingData();
            
            if (response && response.entries) {
                // Обновляем кэш
                this.gameData.cachedRatingData = response;
                this.gameData.cachedRatingScore = currentScore;
                
                this.renderLeaderboard(response);
            }
        } catch (error) {
            console.error('[RatingScene] Ошибка загрузки лидерборда: ', error);
            this.tableNameText.setText('');
        }
    }

    renderLeaderboard(data) {
        this.itemsContainer.removeAll(true);
        const itemConf = this.config.item;
        
        // Отрисовка личных данных на главной плашке
        if (data.userRank) {
            this.playerPositionText.setText(`${this.gameData.localeManager.getKeyName('rating_position')} ${data.userRank}`);
            const userEntry = data.entries.find(e => e.rank === data.userRank);
            if (userEntry) {
                this.playerScoreText.setText(`${userEntry.score}`);
            }
        }

        let currentY = 0; // Координата Y внутри контейнера

        data.entries.forEach((entry) => {
            const cardX = itemConf.bg_item.firstItemX;
            const cardY = itemConf.bg_item.firstItemY + currentY;
            
            const cardContainer = this.add.container(cardX, cardY);

            // 1. Фон элемента
            const bg = this.add.image(0, 0, itemConf.bg_item.key)
                .setOrigin(itemConf.bg_item.originX, itemConf.bg_item.originY)
                .setScale(itemConf.bg_item.scale);

            // ---> НОВАЯ ЛОГИКА: ВЫДЕЛЕНИЕ КАРТОЧКИ ИГРОКА <---
            if (data.userRank && entry.rank === data.userRank) {
                bg.setTint(itemConf.bg_item.highlightTint);
            } else {
                bg.setTint(itemConf.bg_item.normalTint);
            }

            // 2. Текстовые данные игрока
            const playerName = (entry.player && entry.player.publicName) ? entry.player.publicName : 'Аноним';
            
            const nameText = this.createTextObj(itemConf.player_name_text_item, playerName);
            const scoreText = this.createTextObj(itemConf.player_score_text_item, entry.score.toString());
            const posText = this.createTextObj(itemConf.player_position_text_item, entry.rank.toString());

            // 3. ДОБАВЛЯЕМ ИКОНКУ ПОПУЛЯРНОСТИ ИЗ КОНФИГА
            const iconConf = itemConf.popularity_icon_item;
            const popularityIcon = this.add.image(iconConf.x, iconConf.y, iconConf.key)
                .setOrigin(iconConf.originX, iconConf.originY)
                .setScale(iconConf.scale);

            // Добавляем все элементы в карточку (включая popularityIcon)
            cardContainer.add([bg, nameText, scoreText, posText, popularityIcon]);
            
            // Добавляем саму карточку в скролл-контейнер
            this.itemsContainer.add(cardContainer);

            currentY += bg.displayHeight + itemConf.bg_item.offsetBetweenItems;
        });

        // Вычисляем макс. прокрутку
        this.maxScroll = Math.max(0, currentY - itemConf.bg_item.offsetBetweenItems - this.listHeight + (itemConf.bg_item.firstItemY * 2));
    }

    setupScrolling() {
        let isDragging = false;
        let startY = 0;
        let currentContainerY = 0;
        let lastTime = 0;
        let lastY = 0;

        this.velocityY = 0;
        this.isDecelerating = false;
        
        const FRICTION = 0.95; 
        const BOUNCE = 0.1;    
        const MIN_VELOCITY = 0.1; 

        this.onPointerDown = (pointer) => {
            // Проверка попадания клика ИМЕННО в зону нашей маски
            const isInsideListX = pointer.x >= this.listX && pointer.x <= this.listX + this.listWidth;
            const isInsideListY = pointer.y >= this.listY && pointer.y <= this.listY + this.listHeight;

            if (isInsideListX && isInsideListY) {
                isDragging = true;
                this.isDecelerating = false;
                this.velocityY = 0;
                
                startY = pointer.y;
                currentContainerY = this.itemsContainer.y;
                
                lastY = pointer.y;
                lastTime = this.time.now;
            }
        };
        this.input.on('pointerdown', this.onPointerDown);

        this.onPointerMove = (pointer) => {
            if (!isDragging) return;

            const deltaY = pointer.y - startY;
            let newY = currentContainerY + deltaY;

            // Пружинистый эффект сверху и снизу
            if (newY > this.listY) {
                newY = this.listY + (newY - this.listY) * 0.3; 
            } else if (newY < this.listY - this.maxScroll) {
                const bottomLimit = this.listY - this.maxScroll;
                newY = bottomLimit + (newY - bottomLimit) * 0.3;
            }

            this.itemsContainer.y = newY;

            const now = this.time.now;
            const dt = now - lastTime;
            if (dt > 0) {
                this.velocityY = ((pointer.y - lastY) / dt) * 16; 
            }
            
            lastTime = now;
            lastY = pointer.y;
        };
        this.input.on('pointermove', this.onPointerMove);

        const stopDrag = () => {
            if (isDragging) {
                isDragging = false;
                this.isDecelerating = true;
                if (Math.abs(this.velocityY) < 2) {
                    this.velocityY = 0;
                }
            }
        };
        this.input.on('pointerup', stopDrag);
        this.input.on('pointerupoutside', stopDrag);

        this.onWheel = (pointer, gameObjects, deltaX, deltaY, deltaZ) => {
            const isInsideListX = pointer.x >= this.listX && pointer.x <= this.listX + this.listWidth;
            const isInsideListY = pointer.y >= this.listY && pointer.y <= this.listY + this.listHeight;
            
            if (isInsideListX && isInsideListY) {
                this.isDecelerating = false;
                let newY = this.itemsContainer.y - (deltaY * 0.5);
                newY = Phaser.Math.Clamp(newY, this.listY - this.maxScroll, this.listY);
                this.itemsContainer.y = newY;
            }
        };
        this.input.on('wheel', this.onWheel);
    }

    update() {
        // Логика инерции скролла
        if (!this.itemsContainer || this.isDragging) return;

        let y = this.itemsContainer.y;
        const topLimit = this.listY;
        const bottomLimit = this.listY - this.maxScroll;

        if (y > topLimit) {
            this.velocityY = 0;
            this.itemsContainer.y += (topLimit - y) * 0.1;
        } 
        else if (y < bottomLimit) {
            this.velocityY = 0;
            this.itemsContainer.y += (bottomLimit - y) * 0.1;
        } 
        else if (this.isDecelerating) {
            this.itemsContainer.y += this.velocityY;
            this.velocityY *= 0.95;

            if (Math.abs(this.velocityY) < 0.1) {
                this.velocityY = 0;
                this.isDecelerating = false;
            }
        }
    }
}