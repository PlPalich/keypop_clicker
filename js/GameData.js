class GameData {
    constructor() {
        this.playerYandex = null;
        this.userLang = 'en';
        this.ysdk = null;
        this.isAuthorized = false;
        this.isNewUser = false;
        this.isTutorialComplete = false;

        // это дальше будет передано в DataManager
        this.coins = 0;
        this.rewardPerClick = 1;
        this.rewardPerSec = 0;
        this.popularity = 0;

        this.itemsPurchased = {};      // Для 30 обычных покупок
        this.milestonesPurchased = {}; // Для 20 milestones


        this.band = [true, false, false];
        this.isPersonAnimationExist = [false, false, false, false];

        this.isGameReady = false;
    }

    completeTutorial() {
        this.isTutorialComplete = true;
    }

    isTutorialCompleted() {
        return this.isTutorialComplete;
    }

    setPopularity(popularity) {
        this.popularity = popularity;
    }

    getPopularity() {
        return this.popularity;
    }

    getRatingData() {
        if ( !this.isPlayerAuthorized() ) {
            return
        }

        let options = {
            includeUser: true,
            quantityAround: 10,
        }
        let entries = this.ysdk.leaderboards.getEntries('ratingPopularity', options);
        //console.log(entries);
        return entries;
    }

    setNewScore(popularity) {
        if ( !this.isPlayerAuthorized() ) {
            return
        }
        this.ysdk.leaderboards.setScore('ratingPopularity', popularity);
    }

    isPlayerAuthorized() {
        return this.isAuthorized;
    }

    saveData(dataManager) {
        this.playerYandex.setData({
            coins:                  dataManager.coins,
            rewardPerClick:         dataManager.rewardPerClick,
            rewardPerSec:           dataManager.rewardPerSec,
            popularity:             dataManager.popularity,
            itemsPurchased:         dataManager.itemsPurchased,
            milestonesPurchased:    dataManager.milestonesPurchased,
            band:                   this.band,
            isTutorialCompleted:    this.isTutorialComplete
        });
    }

    initNewPlayer() {
        this.playerYandex.setData({
            coins:                  this.coins,
            rewardPerClick:         this.rewardPerClick,
            rewardPerSec:           this.rewardPerSec,
            popularity:             this.popularity,
            itemsPurchased:         this.itemsPurchased,
            milestonesPurchased:    this.milestonesPurchased,
            band:                   this.band,
            isTutorialCompleted:    this.isTutorialComplete
        });
        this.isNewUser = true;
    }

    loadSavedData(data) {
        this.coins = data.coins;
        this.rewardPerClick = data.rewardPerClick;
        this.rewardPerSec = data.rewardPerSec;
        this.popularity = data.popularity;
        this.itemsPurchased = data.itemsPurchased;
        this.milestonesPurchased = data.milestonesPurchased;
        this.band = data.band;
        this.isTutorialComplete = data.isTutorialCompleted;
    }

    resetUserData() {
        this.playerYandex.setData({
            coins:                  undefined,
            rewardPerClick:         undefined,
            rewardPerSec:           undefined,
            popularity:             undefined,
            itemsPurchased:         undefined,
            milestonesPurchased:    undefined,
            band:                   undefined,
            isTutorialCompleted:    undefined,
        });
    }

    gameReady() {
        if (!this.isGameReady) {
            this.ysdk.features.LoadingAPI.ready();
            this.isGameReady = true;
            if (this.isNewUser) {
                ym(109490557,'reachGoal','game_start_new_user');
            }
            ym(109490557,'reachGoal','game_start');
        }
    }
}