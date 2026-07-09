const demonPenaltySequenceConfig = {
    demonClass: demon,
    demonCoordinates: [
        { x: -300, y: 900, scale: 1.2 },
        { x: -500, y: 800, scale: 1.1 },
        { x: -700, y: 700, scale: 1 },
        { x: -200, y: 800, scale: 1.1 },
        { x: -500, y: 700, scale: 1 },
        { x: -300, y: 900, scale: 1.2 },
        { x: -400, y: 900, scale: 1.2 }
    ],

    timing: {
        demonSpawnStepDelay: 500,
        penaltyDelay: 5000,
        finishDelay: 6700
    },

    penalty: {
        coinsPercent: 0.2
    },

    mask: {
        enabled: true,
        x: 0,
        y: 0,
        width: 1200,
        height: 1080,
        radius: 0,
        depth: 999,

        debug: {
            visible: false,
            color: 0x00ff00,
            alpha: 0.75
        },
    },

    coins: {
        key: 'coin',
        count: 10,
        scale: 1,
        startPosition: {x: 679, y: 107},
        endPosition: {x: 1700, y: 800},
        curveOffsetSpread: 900,  // Максимальное отклонение дуги в пикселях
        startDelayMs: 0        // Задержка в мс после спавна последнего демона до старта монеток
    }
};