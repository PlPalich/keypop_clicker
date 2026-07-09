class ShopSystem {
    constructor(scene, config, localeManager, dataManager) {
        this.scene = scene;
        this.config = config;
        this.localeManager = localeManager;
        this.dataManager = dataManager;


        this.priceTexts = {};
        this.tabVisuals = {}; 
        
        this.cards = {}; 
        
        this.currentTabId = this.config.layout.tabs[0].id;


        this.mainContainer = this.scene.add.container(config.x, config.y);
        
        this.buildBackground();
        this.initListContainer(); 
        this.buildTabs();        
        this.populateList();      
        this.setupScrolling();


        this.scene.events.on('item_bought', this.onItemBought, this);
        this.scene.events.on('balance_changed', this.updateCardsAvailability, this);
    }


    buildBackground() {
        this.bgImage = this.scene.add.image(0, 0, this.config.background.texture).setOrigin(0, 0);
        this.mainContainer.add(this.bgImage);


        this.shopWidth = this.bgImage.width;
        this.shopHeight = this.bgImage.height;
    }


    initListContainer() {
        const { layout } = this.config;
        this.listY = layout.marginTop;
        this.listHeight = this.shopHeight - layout.marginTop - layout.marginBottom;


        this.itemsContainer = this.scene.add.container(0, this.listY);
        this.mainContainer.add(this.itemsContainer);


        const maskGraphics = this.scene.make.graphics();
        maskGraphics.fillStyle(0xffffff);
        maskGraphics.fillRect(this.config.x, this.config.y + this.listY, this.shopWidth, this.listHeight);
        
        const mask = new Phaser.Display.Masks.GeometryMask(this.scene, maskGraphics);
        this.itemsContainer.setMask(mask);
    }


    buildTabs() {
        const { layout } = this.config;
        
        layout.tabs.forEach(tabConf => {
            const bg = this.scene.add.image(tabConf.x, tabConf.y, layout.tabTexture)
                .setOrigin(tabConf.originX, tabConf.originY)
                .setScale(tabConf.scale || 1);

            const icon = this.scene.add.image(tabConf.x, tabConf.y, tabConf.iconKey)
                .setOrigin(tabConf.originX, tabConf.originY)    
                .setScale(tabConf.iconScale || 1);

            const zone = this.scene.add.zone(tabConf.x, tabConf.y, bg.width, bg.height)
                .setOrigin(tabConf.originX, tabConf.originY)
                .setInteractive({ useHandCursor: true });


            zone.on('pointerdown', () => this.switchTab(tabConf.id));


            this.mainContainer.add([bg, icon, zone]);
            this.tabVisuals[tabConf.id] = { bg, icon };
        });


        this.updateTabsVisuals();
    }


    switchTab(tabId) {
        if (this.currentTabId === tabId) return;

        if (!this.scene.gameData.isTutorialCompleted()) {
            this.scene.events.emit('tutorial_tab_clicked');
        }

        this.scene.audioManager.playSound('clickOnClickZone');
        this.currentTabId = tabId;
        this.updateTabsVisuals();
        this.populateList();
    }


    updateTabsVisuals() {
        Object.keys(this.tabVisuals).forEach(id => {
            const visual = this.tabVisuals[id];
            if (id === this.currentTabId) {
                visual.bg.clearTint();      
                visual.icon.setAlpha(1);
            } else {
                visual.bg.setTint(0x888888); 
                visual.icon.setAlpha(0.6);   
            }
        });
    }


    populateList() {
        this.itemsContainer.removeAll(true);
        this.priceTexts = {};
        this.cards = {};


        const items = this.config.items[this.currentTabId] || [];
        const { layout } = this.config;


        let currentX = layout.firstCardX + layout.padding;
        let currentY = layout.firstCardY; 
        
        items.forEach((item) => {
            const card = this.createCard(item, currentX, currentY);
            this.itemsContainer.add(card);
            currentY += card.height + layout.cardOffset;
        });


        this.maxScroll = Math.max(0, currentY - layout.cardOffset - this.listHeight);


        this.itemsContainer.y = this.listY;
        this.velocityY = 0;
        this.isDecelerating = false;
        
        this.updateCardsAvailability();
    }


    formatRewardText(rewardValue, rewardType) {
        const formattedReward = numNormalizer.formatNumber(rewardValue);
        const localizedSuffix = this.localeManager.getKeyName(rewardType);
        return `+ ${formattedReward} ${localizedSuffix}`;
    }


    createCard(itemData, x, y) {
        const cardContainer = this.scene.add.container(x, y);
        const { layout } = this.config;
        const elements = [];


        // 1. Фон карточки
        const bgImage = this.scene.add.image(0, 0, layout.cardTexture).setOrigin(0, 0);
        const cardWidth = bgImage.width;
        const cardHeight = bgImage.height;
        elements.push(bgImage);


        // 2. Иконка
        const iconConf = layout.icon;
        const itemIcon = this.scene.add.image(iconConf.x, iconConf.y, itemData.id)
            .setOrigin(iconConf.originX, iconConf.originY)
            .setScale(iconConf.scale || 1);
        elements.push(itemIcon);


        const textConf = layout.text;
        const globalFontFamily = textConf.fontFamily || 'Arial';


        // 3. Текст имени
        const localizedName = this.localeManager.getItemName(itemData.id);
        const nameConf = textConf.name;
        
        const nameText = this.scene.add.text(nameConf.x, nameConf.y, localizedName, { 
            fontFamily: nameConf.fontFamily || globalFontFamily,
            fontSize: nameConf.fontSize, 
            color: nameConf.color, 
            fontStyle: 'bold',
            stroke: nameConf.stroke || null,
            strokeThickness: nameConf.strokeThickness || 0
        });
        elements.push(nameText);
        
        // 4. Монетка награды
        const rewardCoinConf = layout.rewardCoin;
        const rewardTexKey = layout.rewardIcons ? (layout.rewardIcons[itemData.rewardType] || layout.rewardIcons.default) : layout.coinTexture;
        
        const rewardCoinImage = this.scene.add.image(rewardCoinConf.x, rewardCoinConf.y, rewardTexKey)
            .setOrigin(rewardCoinConf.originX, rewardCoinConf.originY)
            .setScale(rewardCoinConf.scale || 1);
        elements.push(rewardCoinImage);


        // 5. Награда
        const rewardString = this.formatRewardText(itemData.reward, itemData.rewardType);
        const rewardTextConf = textConf.reward;


        const rewardText = this.scene.add.text(rewardTextConf.x, rewardTextConf.y, rewardString, { 
            fontFamily: rewardTextConf.fontFamily || globalFontFamily,
            fontSize: rewardTextConf.fontSize, 
            color: rewardTextConf.color,
            stroke: rewardTextConf.stroke || null,
            strokeThickness: rewardTextConf.strokeThickness || 0
        }).setOrigin(rewardTextConf.originX || 0, rewardTextConf.originY || 0);
        elements.push(rewardText);


        // --- ЛОГИКА ОТОБРАЖЕНИЯ MILESTONE ---
        if (itemData.milestone && !itemData.last) {
            itemData._isBought = this.dataManager.isMilestoneCompleted(itemData);
        }
        const isMilestoneCompleted = itemData.milestone && !itemData.last && itemData._isBought;


        let btnImage = null;
        let priceCoinImage = null;
        let priceText = null;
        let btnZone = null;


        if (!isMilestoneCompleted) {
            const btnConf = layout.button;
            btnImage = this.scene.add.image(btnConf.x, btnConf.y, layout.buttonTexture)
                .setOrigin(btnConf.originX, btnConf.originY);
            elements.push(btnImage);


            const priceCoinConf = layout.priceCoin;
            priceCoinImage = this.scene.add.image(priceCoinConf.x, priceCoinConf.y, layout.priceCoinTexture || layout.coinTexture)
                .setOrigin(priceCoinConf.originX, priceCoinConf.originY)
                .setScale(priceCoinConf.scale || 1);
            elements.push(priceCoinImage);


            const priceConf = layout.text.price;
            const currentPrice = this.dataManager.getItemPrice(itemData);
            const formattedPrice = numNormalizer.formatNumber(currentPrice);
            
            priceText = this.scene.add.text(priceConf.x, priceConf.y, formattedPrice, {
                fontFamily: priceConf.fontFamily || globalFontFamily,
                fontSize: priceConf.fontSize, 
                color: priceConf.color, 
                fontStyle: 'bold',
                stroke: priceConf.stroke || null,
                strokeThickness: priceConf.strokeThickness || 0
            }).setOrigin(priceConf.originX, priceConf.originY);
            elements.push(priceText);


            this.priceTexts[itemData.id] = priceText;


            btnZone = this.scene.add.zone(btnConf.x, btnConf.y, btnImage.width, btnImage.height)
                .setOrigin(btnConf.originX, btnConf.originY) 
                .setInteractive({ useHandCursor: true });


            let startClickY = 0;
            
            btnZone.on('pointerdown', (pointer) => {
                startClickY = pointer.y;
                const currentItemPrice = this.dataManager.getItemPrice(itemData);
                const canAfford = this.dataManager.coins >= currentItemPrice;
                
                if (canAfford) {
                    btnImage.setTint(0xdddddd); 
                    priceText.setY(priceConf.y + 2);
                }
            });


            btnZone.on('pointerout', () => {
                this.updateSingleCardAvailability(itemData.id); 
                if (priceText) priceText.setY(priceConf.y);
            });


            btnZone.on('pointerup', (pointer) => {
                this.updateSingleCardAvailability(itemData.id);
                if (priceText) priceText.setY(priceConf.y);


                if (Math.abs(pointer.y - startClickY) > 10) return;


                this.handlePurchase(itemData);
            });
            
            elements.push(btnZone);
        }


        if (itemData.specialIconTexture) {
            const specialConf = layout.specialIcon;
            const specialIconImage = this.scene.add.image(specialConf.x, specialConf.y, itemData.specialIconTexture)
                .setOrigin(specialConf.originX, specialConf.originY)
                .setScale(specialConf.scale || 1);
            elements.push(specialIconImage);
        }


        cardContainer.add(elements);
        cardContainer.width = cardWidth;
        cardContainer.height = cardHeight;


        this.cards[itemData.id] = {
            itemData: itemData,
            bgImage: bgImage,
            itemIcon: itemIcon,
            btnImage: btnImage,
            priceText: priceText,
            priceCoinImage: priceCoinImage,
            btnZone: btnZone,
            rewardCoinImage: rewardCoinImage
        };


        return cardContainer;
    }


    // --- ЛОГИКА ДОСТУПНОСТИ ---


    updateCardsAvailability() {
        Object.keys(this.cards).forEach(itemId => {
            this.updateSingleCardAvailability(itemId);
        });
    }


    updateSingleCardAvailability(itemId) {
        const cardObj = this.cards[itemId];
        if (!cardObj) return;


        const { itemData, itemIcon, btnImage, priceText } = cardObj;
        
        // Если это уже купленный майлстоун, кнопок больше нет
        if (itemData.milestone && !itemData.last && itemData._isBought) {
            itemIcon.clearTint().setAlpha(1);
            return;
        }


        const currentPrice = this.dataManager.getItemPrice(itemData);
        const canBuy = this.dataManager.coins >= currentPrice; 


        // ВАЖНО: добавлена проверка if (btnImage) перед действиями
        if (canBuy) {
            if (btnImage) btnImage.clearTint();
            if (itemIcon) itemIcon.clearTint().setAlpha(1);
            if (priceText) priceText.setColor(this.config.layout.text.price.color); 
        } else {
            const disabledTint = 0x555555;
            if (btnImage) btnImage.setTint(disabledTint);
            if (itemIcon) itemIcon.setTint(0x000000).setAlpha(0.7);
            if (priceText) priceText.setColor('#ff6666'); 
        }
    }


    // --- ЛОГИКА ПОКУПКИ ---


    onItemBought(purchasedItem) {
        // Достаем ID (на случай, если DataManager передал весь свой внутренний DTO объект или просто строку)
        const itemId = purchasedItem.id || purchasedItem;
        
        const cardObj = this.cards[itemId];
        if (!cardObj) return;


        // БЕРЕМ ДАННЫЕ ИЗ НАШЕГО КОНФИГА. Это самое важное исправление.
        const itemConfig = cardObj.itemData;

        if (itemConfig.milestone) {
            this.playMilestoneAnimation(cardObj);
        }

        // Проверяем milestone у оригинального конфига, а не у пришедшего DTO
        if (itemConfig.milestone && !itemConfig.last) {
            itemConfig._isBought = true;

            this.scene.audioManager.playSound('buyMilestone');

            // Уничтожаем все элементы цены и кнопку
            if (cardObj.btnImage) cardObj.btnImage.destroy();
            if (cardObj.priceCoinImage) cardObj.priceCoinImage.destroy();
            if (cardObj.priceText) cardObj.priceText.destroy();
            if (cardObj.btnZone) cardObj.btnZone.destroy();


            // Чистим ссылки
            cardObj.btnImage = null;
            cardObj.priceCoinImage = null;
            cardObj.priceText = null;
            cardObj.btnZone = null;
            
            delete this.priceTexts[itemId];
            
            this.updateSingleCardAvailability(itemId);
            return;
        } else if (itemConfig.milestone && itemConfig.last) {
            this.scene.audioManager.playSound('buyMilestone');
            const newPrice = this.dataManager.getItemPrice(itemConfig);
            const formattedPrice = numNormalizer.formatNumber(newPrice);
            this.priceTexts[itemId].setText(formattedPrice);
            
            this.scene.tweens.add({ targets: this.priceTexts[itemId], scale: 1.2, yoyo: true, duration: 100 });
            
            this.updateSingleCardAvailability(itemId);
            return;
        }


        // Обычная логика для повторяемых покупок
        if (this.priceTexts[itemId]) {
            this.scene.audioManager.playSound('buyItem');
            const newPrice = this.dataManager.getItemPrice(itemConfig);
            const formattedPrice = numNormalizer.formatNumber(newPrice);
            this.priceTexts[itemId].setText(formattedPrice);
            
            this.scene.tweens.add({ targets: this.priceTexts[itemId], scale: 1.2, yoyo: true, duration: 100 });
            
            this.updateSingleCardAvailability(itemId);
        }
    }

    playMilestoneAnimation(cardObj) {
        const { rewardCoinImage } = cardObj;
        if (!rewardCoinImage) return;

        // 1. Получаем глобальные (экранные) координаты иконки с учетом всех контейнеров и скролла
        const matrix = rewardCoinImage.getWorldTransformMatrix();
        const startX = matrix.tx;
        const startY = matrix.ty;

        // 2. Достаем целевые координаты из конфига
        const targetX = this.config.layout.milestoneTarget.x;
        const targetY = this.config.layout.milestoneTarget.y;

        // Запускаем 3 иконки
        for (let i = 0; i < 3; i++) {
            // Спавним новую иконку популярности прямо на сцене (вне контейнеров), чтобы она летела поверх всего
            const flyingIcon = this.scene.add.image(startX, startY, 'popularityIcon')
                .setDepth(1000) // Гарантированно поверх всего магазина
                .setScale(rewardCoinImage.scaleX);

            // 3. Вычисляем контрольную точку Безье для создания дуги (кривой)
            // Добавляем разный офсет (randomOffset), чтобы каждая иконка летела по своей уникальной дуге
            const offsetSign = i % 2 === 0 ? 1 : -1;
            const randomOffset = Phaser.Math.Between(50, 150) * offsetSign;
            
            // Точка изгиба будет где-то посередине по X, но сильно задрана вверх по Y
            const controlPointX = startX + (targetX - startX) * 0.5 + randomOffset;
            const controlPointY = Math.min(startY, targetY) - Phaser.Math.Between(100, 250);

            // Создаем кривую Безье
            const path = new Phaser.Curves.QuadraticBezier(
                new Phaser.Math.Vector2(startX, startY),
                new Phaser.Math.Vector2(controlPointX, controlPointY),
                new Phaser.Math.Vector2(targetX, targetY)
            );

            // Виртуальный объект для твина (твиним значение t от 0 до 1)
            const pathFollower = { t: 0, vec: new Phaser.Math.Vector2() };

            this.scene.tweens.add({
                targets: pathFollower,
                t: 1, // Проходим путь от 0 до 100%
                ease: 'Sine.easeInOut',
                duration: Phaser.Math.Between(800, 1100), // Небольшая разница в скорости
                delay: i * 150, // Спавнятся друг за другом с задержкой 150мс
                onUpdate: () => {
                    // На каждом кадре вычисляем новую точку на кривой и ставим туда иконку
                    path.getPoint(pathFollower.t, pathFollower.vec);
                    flyingIcon.setPosition(pathFollower.vec.x, pathFollower.vec.y);
                },
                onComplete: () => {
                    // Когда иконка долетела - делаем микро-вспышку (scale) и исчезновение (alpha)
                    this.scene.tweens.add({
                        targets: flyingIcon,
                        scale: flyingIcon.scaleX * 1.5,
                        alpha: 0,
                        duration: 150,
                        onComplete: () => {
                            flyingIcon.destroy();
                            
                            // Опционально: тут можно диспатчить событие в UI бар, 
                            // чтобы он дернулся (отреагировал на прилет иконки)
                            // this.scene.events.emit('popularity_icon_arrived');
                        }
                    });
                }
            });
        }
    }


    handlePurchase(itemData) {
        const isSuccess = this.dataManager.buyItem(itemData);

        if (!isSuccess) {
            const priceText = this.priceTexts[itemData.id];
            this.scene.audioManager.playSound('haveNoMoney');
            
            if (priceText) {
                // 1. ЗАЩИТА: Если текст уже трясется, игнорируем новые клики
                if (this.scene.tweens.getTweensOf(priceText).length > 0) {
                    return;
                }

                // 2. Берем оригинальный X из конфига (локальная координата внутри карточки)
                const originalX = this.config.layout.text.price.x;

                this.scene.tweens.add({
                    targets: priceText,
                    x: originalX + 5, // Сдвиг всегда считаем от оригинала
                    yoyo: true,
                    repeat: 3,
                    duration: 50,
                    onComplete: () => {
                        // 3. ГАРАНТИЯ: Жестко ставим на место, чтобы исключить баги с плавающей точкой
                        priceText.setX(originalX);
                    }
                });
            }
        } else {
            this.onItemBought(itemData);
        }
    }


    // --- ЛОГИКА СКРОЛЛА ОСТАЛАСЬ БЕЗ ИЗМЕНЕНИЙ ---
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
            const isInsideShopX = pointer.x >= this.config.x && pointer.x <= this.config.x + this.shopWidth;
            const isInsideShopY = pointer.y >= this.config.y + this.listY && pointer.y <= this.config.y + this.listY + this.listHeight;


            if (isInsideShopX && isInsideShopY) {
                isDragging = true;
                this.isDecelerating = false;
                this.velocityY = 0;
                
                startY = pointer.y;
                currentContainerY = this.itemsContainer.y;
                
                lastY = pointer.y;
                lastTime = this.scene.time.now;
            }
        };
        this.scene.input.on('pointerdown', this.onPointerDown);


        this.onPointerMove = (pointer) => {
            if (!isDragging) return;


            const deltaY = pointer.y - startY;
            let newY = currentContainerY + deltaY;


            if (newY > this.listY) {
                newY = this.listY + (newY - this.listY) * 0.3; 
            } else if (newY < this.listY - this.maxScroll) {
                const bottomLimit = this.listY - this.maxScroll;
                newY = bottomLimit + (newY - bottomLimit) * 0.3;
            }


            this.itemsContainer.y = newY;


            const now = this.scene.time.now;
            const dt = now - lastTime;
            if (dt > 0) {
                this.velocityY = ((pointer.y - lastY) / dt) * 16; 
            }
            
            lastTime = now;
            lastY = pointer.y;
        };
        this.scene.input.on('pointermove', this.onPointerMove);


        const stopDrag = () => {
            if (isDragging) {
                isDragging = false;
                this.isDecelerating = true;
                
                if (Math.abs(this.velocityY) < 2) {
                    this.velocityY = 0;
                }
            }
        };
        this.onPointerUp = stopDrag;
        this.onPointerUpOutside = stopDrag;
        this.scene.input.on('pointerup', this.onPointerUp);
        this.scene.input.on('pointerupoutside', this.onPointerUpOutside);


        this.onWheel = (pointer, gameObjects, deltaX, deltaY, deltaZ) => {
            const isInsideShopX = pointer.x >= this.config.x && pointer.x <= this.config.x + this.shopWidth;
            const isInsideShopY = pointer.y >= this.config.y + this.listY && pointer.y <= this.config.y + this.listY + this.listHeight;
            
            if (isInsideShopX && isInsideShopY) {
                this.isDecelerating = false;
                let newY = this.itemsContainer.y - (deltaY * 0.5);
                newY = Phaser.Math.Clamp(newY, this.listY - this.maxScroll, this.listY);
                this.itemsContainer.y = newY;
            }
        };
        this.scene.input.on('wheel', this.onWheel);


        this.updateCallback = () => {
            if (isDragging) return;


            let y = this.itemsContainer.y;
            const topLimit = this.listY;
            const bottomLimit = this.listY - this.maxScroll;


            if (y > topLimit) {
                this.velocityY = 0;
                this.itemsContainer.y += (topLimit - y) * BOUNCE;
            } 
            else if (y < bottomLimit) {
                this.velocityY = 0;
                this.itemsContainer.y += (bottomLimit - y) * BOUNCE;
            } 
            else if (this.isDecelerating) {
                this.itemsContainer.y += this.velocityY;
                this.velocityY *= FRICTION;


                if (Math.abs(this.velocityY) < MIN_VELOCITY) {
                    this.velocityY = 0;
                    this.isDecelerating = false;
                }
            }
        };


        this.scene.events.on('update', this.updateCallback);
    }


    destroy() {
        if (this.updateCallback) {
            this.scene.events.off('update', this.updateCallback);
        }


        if (this.dataManager) {
            this.dataManager.off('item_bought', this.onItemBought, this);
            this.dataManager.off('balance_changed', this.updateCardsAvailability, this);
        }
        
        this.mainContainer.destroy();
    }
}