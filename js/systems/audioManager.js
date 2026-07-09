class AudioManager {
    constructor(scene, config) {
        this.scene = scene;
        this.config = config;

        this.mainSong = null;
        this.fadeTimer = null;
        this.fadeTween = null;

        this.scene.events.once('shutdown', this.destroy, this);
        this.scene.events.on('advert_opened', this.stopAll, this);
    }

    stopAll() {
        this.stopAllSFX();
        this.pauseMainSong();
    }

    playSound(soundId) {
        const conf = this.config[soundId];
        
        if (!conf) {
            console.warn(`[AudioManager] Конфиг для звука "${soundId}" не найден!`);
            return;
        }

        const volume = conf.volume !== undefined ? conf.volume : (conf.value !== undefined ? conf.value : 1);
        const loop = conf.loop || false;

        let keyToPlay = conf.key;

        // if (conf.keys && Array.isArray(conf.keys)) {
        //     keyToPlay = Phaser.Math.RND.pick(conf.keys);
        // }

        if (keyToPlay) {
            this.scene.sound.play(keyToPlay, { volume, loop });
        }
    }

    /**
     * Изолированно останавливает конкретный звук по его ID из конфига
     * @param {string} soundId - Ключ объекта из конфига (например, 'demonsAlert')
     */
    stopSound(soundId) {
        const conf = this.config[soundId];
        
        if (!conf) {
            console.warn(`[AudioManager] Попытка остановить неизвестный звук: "${soundId}"`);
            return;
        }

        // Если у звука один конкретный ключ
        if (conf.key) {
            this.scene.sound.stopByKey(conf.key);
        } 
        // Если это группа звуков (как fears), останавливаем каждый возможный
        else if (conf.keys && Array.isArray(conf.keys)) {
            conf.keys.forEach(k => this.scene.sound.stopByKey(k));
        }
    }

    triggerMainSong() {
        const conf = this.config.mainSong;
        const maxVolume = conf.volume !== undefined ? conf.volume : conf.value;

        if (!this.mainSong) {
            this.mainSong = this.scene.sound.add(conf.key, {
                volume: maxVolume,
                loop: conf.loop
            });
        }

        this.clearMainSongTweens();
        this.mainSong.setVolume(maxVolume);

        if (!this.mainSong.isPlaying) {
            if (this.mainSong.isPaused) {
                this.mainSong.resume(); 
            } else {
                this.mainSong.play(); 
            }
        }

        this.fadeTimer = this.scene.time.delayedCall(1000, () => {
            this.fadeTween = this.scene.tweens.add({
                targets: this.mainSong,
                volume: 0,
                duration: 1000,
                ease: 'Linear',
                onComplete: () => {
                    this.mainSong.pause();
                }
            });
        });
    }

    pauseMainSong() {
        if (!this.mainSong) return;

        this.clearMainSongTweens();

        if (this.mainSong.isPlaying) {
            this.mainSong.pause();
        }
    }

    stopAllSFX() {
        // Теперь просто перебираем конфиг и вызываем наш точечный метод
        for (const soundId of Object.keys(this.config)) {
            if (soundId !== 'mainSong') {
                this.stopSound(soundId);
            }
        }
    }

    clearMainSongTweens() {
        if (this.fadeTimer) {
            this.fadeTimer.remove();
            this.fadeTimer = null;
        }
        if (this.fadeTween) {
            this.fadeTween.stop();
            this.fadeTween = null;
        }
    }

    destroy() {
        this.clearMainSongTweens();

        if (this.mainSong) {
            this.mainSong.stop();
            this.mainSong.destroy();
        }

        this.stopAllSFX();
    }
}