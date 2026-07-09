class numNormalizer {
    static SUFFIXES = [
        { value: 1e30, symbol: 'Q' },
        { value: 1e27, symbol: 'R' },
        { value: 1e24, symbol: 'Y' },
        { value: 1e21, symbol: 'Z' },
        { value: 1e18, symbol: 'E' },
        { value: 1e15, symbol: 'P' },
        { value: 1e12, symbol: 'T' },
        { value: 1e9,  symbol: 'G' },
        { value: 1e6,  symbol: 'M' },
        { value: 1e3,  symbol: 'k' },
    ];

    static formatNumber(value, decimals = 1) {
        if (value < 1000) return Math.floor(value).toString();

        const unit = this.SUFFIXES.find(s => value >= s.value);
        
        if (unit) {
            const normalized = value / unit.value;
            return parseFloat(normalized.toFixed(decimals)) + unit.symbol;
        }

        return value.toString();
    }
}