const dangerBarConfig = {
    position: {
        x: 100,
        y: 525,
    },

    textures: {
        background: 'pBarRedBg',
        fill: 'pBarRedActive'
    },

    depth: {
        background: 1,
        fill: 2,
        mask: 5
    },

    offsets: {
        top: 5,
        bottom: 60
    },

    mask: {
        radius: 30
    },

    timing: {
        fullDecreaseDuration: 60000,
    },

    warning: {
        startFromPercent: 0.92,
        duration: 500,
        fromColor: '#ee1414',
        toColor: '#580c0c'
    },

    startY: null,

    onUpdate: null,
    onEmpty: null
};