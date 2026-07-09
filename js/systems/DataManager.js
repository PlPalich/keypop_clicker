class DataManager extends Phaser.Events.EventEmitter {
    constructor(scene, data) {
        super();


        // 1. Информация об игроке
        this.coins = data.coins;
        this.popularity = data.popularity;
        this.scene = scene;
        
        // как будто нужно добавить reward-ы, но не уверен
        this.rewardPerClick = data.rewardPerClick;
        this.rewardPerSec = data.rewardPerSec;


        this.isX2enabled = false;
        this.isX3enabled = false;


        // Словари для хранения информации о том, сколько раз куплен каждый предмет.
        // Ключ — id предмета, Значение — количество покупок.
        this.itemsPurchased = data.itemsPurchased;      // Для 30 обычных покупок
        this.milestonesPurchased = data.milestonesPurchased; // Для 20 milestones
    }

    getCurrentPopularity() {
        return this.popularity;
    }

    getBalance() {
        return this.coins;
    }


    canAfford(item, isMilestone = false) {
        let currentPrice;
        
        if (isMilestone) {
            const purchaseCount = this.milestonesPurchased[item.id] || 0;
            currentPrice = item.price * Math.pow(item.priceMultiplier || 1, purchaseCount);
            // Если покупаем не за coins, а за popularity, нужно сравнивать с this.popularity
            // Допускаем, что пока все покупается за coins
            return this.coins >= currentPrice;
        } else {
            currentPrice = this.getItemPrice(item);
            return this.coins >= currentPrice;
        }
    }

    canAffordDefend() {
        let price = this.getDefendPrice();
        return (this.coins >= price);
    }

    getDefendPrice() {
        let price = Math.max(this.rewardPerClick * 12, this.rewardPerSec * 10)
        return price;
    }

    buyDefend() {
        if (this.canAffordDefend()) {
            this.coins -= this.getDefendPrice();
            this.scene.events.emit('balance_changed', this.coins);
            return true;
        }
        return false;
    }

    decreaseCoinsByDemons() {
        let penalty = Math.max(this.rewardPerClick * 36, this.rewardPerSec * 30);
        if (penalty >= this.coins) {
            let punish = this.coins;
            this.coins = 0;
            this.scene.events.emit('balance_changed', this.coins);
            return punish;
        } else {
            this.coins -= penalty;
            this.scene.events.emit('balance_changed', this.coins);
            return penalty;
        }
    }

    isMilestoneCompleted(item) {
        if (item.milestone) {
            const purchaseCount = this.milestonesPurchased[item.id] || 0;
            if (purchaseCount == 0) {
                return false;
            }
            return true;
        }
    }

    getItemPrice(item) {
        // Узнаем, сколько раз этот предмет уже покупался (если ни разу, то 0)
        if (item.milestone) {
            const purchaseCount = this.milestonesPurchased[item.id] || 0;
            const currentPrice = item.price * Math.pow(item.priceMultiplier, purchaseCount);
            return Math.floor(currentPrice);
        }
        const purchaseCount = this.itemsPurchased[item.id] || 0;
        const currentPrice = item.price * Math.pow(item.priceMultiplier, purchaseCount);
        
        return Math.floor(currentPrice); 
    }


    buyItem(item) {
        if (item.milestone) {
            if (item.last === true) {
                return this.buyMilestone(item, true); 
            } else {
                return this.buyMilestone(item);
            }
        }
        const currentPrice = this.getItemPrice(item);


        // Проверяем, хватает ли денег
        if (this.coins >= currentPrice) {
            // Списываем деньги
            this.coins -= currentPrice;

            if (Object.keys(this.itemsPurchased).length === 0) {
                ym(109490557,'reachGoal','first_upgrade_bought');
            }

            // Добавляем +1 к количеству покупок этого предмета
            this.itemsPurchased[item.id] = (this.itemsPurchased[item.id] || 0) + 1;


            if (item.rewardType == 'per_second') {
                this.rewardPerSec += item.reward;
                this.scene.events.emit('reward_changed', this.rewardPerSec);
            } else if (item.rewardType == 'per_click') {
                this.rewardPerClick += item.reward;
                this.scene.events.emit('reward_changed', this.rewardPerClick);
            }
            
            // Отправляем события в сцену/UI для обновления интерфейса
            this.scene.events.emit('balance_changed', this.coins);
            this.scene.events.emit('item_bought', item, this.itemsPurchased[item.id]);


            return true; // Покупка успешна
        }


        return false; // Недостаточно средств
    }


    buyMilestone(milestone, isLastMilestone = false) {
        const purchaseCount = this.milestonesPurchased[milestone.id] || 0;


        // Если это не 20-й майлстоун, и мы его уже покупали 1 раз — отменяем покупку
        if (!isLastMilestone && purchaseCount >= 1) {
            return false; 
        }


        // Расчет цены для milestone (предполагая, что структура объекта такая же)
        const currentPrice = milestone.price * Math.pow(milestone.priceMultiplier || 1, purchaseCount);


        if (this.coins >= currentPrice) {
            this.coins -= currentPrice;
            this.popularity += milestone.reward;

            if (Object.keys(this.milestonesPurchased).length === 0) {
                ym(109490557,'reachGoal','first_milestone_bought');
                this.scene.events.emit('tutorial_milestone_bought');
            }

            this.milestonesPurchased[milestone.id] = purchaseCount + 1;

            ym(109490557,'reachGoal','milestone_bought', {'buy_milestone': milestone.id});


            this.scene.events.emit('balance_changed', this.coins);
            //this.emit('milestone_bought', milestone, this.milestonesPurchased[milestone.id]);
            this.scene.events.emit('popularity_changed', this.popularity);
            
            if (milestone.specialIconTexture == 'second' && !this.scene.gameData.band[1]) {
                this.scene.gameData.band[1] = true;
                this.scene.uploadCharacter(1);
            } else if (milestone.specialIconTexture == 'third' && !this.scene.gameData.band[2]) {
                this.scene.gameData.band[2] = true;
                this.scene.uploadCharacter(2);
            }
            this.scene.events.emit('item_bought', milestone, this.milestonesPurchased[milestone.id]);
            this.scene.gameData.setNewScore(this.popularity);
            this.scene.gameData.saveData(this);
            
            return true;
        }


        return false;
    }


    addCoins(amount) {
        this.coins += amount;
        //this.emit('balance_changed', this.coins);
        this.scene.events.emit('balance_changed', this.coins);
    }


    addCoinsForClick(multip) {
        let reward = this.rewardPerClick * multip;
        this.coins += reward;
        this.scene.events.emit('balance_changed', this.coins);
        return {reward, multip};
    }


    addCoinsForSec() {
        this.coins += this.rewardPerSec;
        this.scene.events.emit('balance_changed', this.coins);
    }


    addPopularity(amount) {
        this.popularity += amount;
        this.emit('popularity_changed', this.popularity);
    }


    enableX3Multiplier() {
        this.isX3enabled = true;
    }


    disableX3Multiplier() {
        this.isX3enabled = false;
    }
}