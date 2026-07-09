class localeManager {
    constructor(lang, data) {
        this.lang = lang; // 'ru' или 'en'
        this.data = data;
    }

    // Главный метод получения строки
    getItemName(key) {
        return this.data[this.lang].items[key] || key;
    }

    getKeyName(key) {
        return this.data[this.lang][key] || key;
    }
}